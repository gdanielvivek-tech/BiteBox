import crypto from 'crypto';
import { Order, ORDER_STAGES } from '../models/Order.js';
import { Cart } from '../models/Cart.js';
import { Food } from '../models/Food.js';
import { Coupon } from '../models/Coupon.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import {
  resolveItemPricing,
  calculateCartTotals,
  roundMoney,
  generateOrderNumber,
} from '../utils/pricing.js';
import { env } from '../config/env.js';

export const createOrder = asyncHandler(async (req, res) => {
  const {
    customerDetails,
    deliveryAddress,
    deliveryInstructions = '',
    paymentMethod = 'COD',
    couponCode = '',
    razorpayOrderId = '',
    razorpayPaymentId = '',
    razorpaySignature = '',
  } = req.body;

  if (
    !customerDetails?.name?.trim() ||
    !customerDetails?.phone?.trim() ||
    !deliveryAddress?.street?.trim() ||
    !deliveryAddress?.city?.trim() ||
    !deliveryAddress?.postalCode?.trim()
  ) {
    return res.status(400).json({
      success: false,
      message: 'Please fill in all required customer and delivery address details.',
    });
  }

  const cart = await Cart.findOne({ user: req.user._id }).populate('items.food');
  if (!cart || cart.items.length === 0) {
    return res.status(400).json({ success: false, message: 'Your cart is empty.' });
  }

  const validItems = cart.items.filter((i) => i.food);
  if (validItems.length === 0) {
    return res.status(400).json({ success: false, message: 'No valid dishes found in cart.' });
  }

  const unavailable = validItems.find((i) => !i.food.isAvailable);
  if (unavailable) {
    return res.status(400).json({
      success: false,
      message: `${unavailable.food.name} is currently unavailable. Please remove it from your cart.`,
    });
  }

  // Build authoritative order item snapshots with server-side price recalculation
  const orderItems = validItems.map((item) => {
    const pricing = resolveItemPricing(item.food, item.selectedOptions, item.selectedAddOns);
    const lineTotal = roundMoney(pricing.unitPrice * item.quantity);
    return {
      food: item.food._id,
      name: item.food.name,
      image: item.food.image,
      isVeg: item.food.isVeg,
      basePrice: pricing.basePrice,
      unitPrice: pricing.unitPrice,
      quantity: item.quantity,
      lineTotal,
      selectedOptions: pricing.selectedOptions,
      selectedAddOns: pricing.selectedAddOns,
      specialInstructions: item.specialInstructions || '',
    };
  });

  const codeToUse = (couponCode || cart.couponCode || '').trim().toUpperCase();
  const totals = await calculateCartTotals(orderItems, codeToUse);

  let paymentStatus = 'Pending';
  if (paymentMethod === 'RAZORPAY') {
    if (env.razorpay.keySecret && razorpayOrderId && razorpayPaymentId && razorpaySignature) {
      const expected = crypto
        .createHmac('sha256', env.razorpay.keySecret)
        .update(`${razorpayOrderId}|${razorpayPaymentId}`)
        .digest('hex');
      if (expected !== razorpaySignature) {
        return res.status(400).json({ success: false, message: 'Payment signature verification failed.' });
      }
      paymentStatus = 'Paid';
    } else if (!env.razorpay.keySecret && razorpayPaymentId) {
      paymentStatus = 'Paid';
    } else {
      return res.status(400).json({ success: false, message: 'Online payment could not be verified.' });
    }
  }

  const order = await Order.create({
    orderNumber: generateOrderNumber(),
    user: req.user._id,
    items: orderItems,
    customerDetails: {
      name: customerDetails.name.trim(),
      email: (customerDetails.email || req.user.email).trim(),
      phone: customerDetails.phone.trim(),
    },
    deliveryAddress: {
      street: deliveryAddress.street.trim(),
      landmark: (deliveryAddress.landmark || '').trim(),
      city: deliveryAddress.city.trim(),
      state: (deliveryAddress.state || '').trim(),
      postalCode: deliveryAddress.postalCode.trim(),
    },
    deliveryInstructions: deliveryInstructions.trim(),
    pricing: {
      subtotal: totals.subtotal,
      deliveryFee: totals.deliveryFee,
      tax: totals.tax,
      discount: totals.discount,
      total: totals.total,
    },
    couponCode: totals.coupon ? totals.coupon.code : '',
    payment: {
      method: paymentMethod === 'RAZORPAY' ? 'RAZORPAY' : 'COD',
      status: paymentStatus,
      razorpayOrderId,
      razorpayPaymentId,
      ...(paymentStatus === 'Paid' ? { paidAt: new Date() } : {}),
    },
    status: 'Order placed',
    statusHistory: [
      {
        status: 'Order placed',
        note: 'Order received by BiteBox kitchen.',
        updatedAt: new Date(),
      },
    ],
  });

  // Increment order counts & coupon usage
  await Promise.all([
    ...orderItems.map((item) =>
      Food.findByIdAndUpdate(item.food, { $inc: { orderCount: item.quantity } })
    ),
    totals.coupon
      ? Coupon.findOneAndUpdate({ code: totals.coupon.code }, { $inc: { usedCount: 1 } })
      : Promise.resolve(),
    Cart.findOneAndUpdate({ user: req.user._id }, { items: [], couponCode: '' }),
  ]);

  res.status(201).json({
    success: true,
    message: 'Order placed successfully.',
    order,
  });
});

export const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json({ success: true, orders });
});

export const getOrderById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const query = id.match(/^[0-9a-fA-F]{24}$/) ? { _id: id } : { orderNumber: id.toUpperCase() };
  const order = await Order.findOne(query).populate('user', 'name email phone');

  if (!order) {
    return res.status(404).json({ success: false, message: 'Order not found.' });
  }

  const isOwner = order.user?._id?.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'You do not have access to this order.' });
  }

  res.json({ success: true, order });
});

export const reorderToCart = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order || order.user.toString() !== req.user._id.toString()) {
    return res.status(404).json({ success: false, message: 'Order not found.' });
  }

  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    cart = new Cart({ user: req.user._id, items: [] });
  }

  let addedCount = 0;
  for (const item of order.items) {
    const food = await Food.findById(item.food);
    if (!food || !food.isAvailable) continue;
    const itemKey = `${food._id.toString()}::reorder::${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
    cart.items.push({
      food: food._id,
      quantity: item.quantity,
      selectedOptions: item.selectedOptions || [],
      selectedAddOns: item.selectedAddOns || [],
      specialInstructions: item.specialInstructions || '',
      itemKey,
    });
    addedCount += 1;
  }

  await cart.save();
  res.json({
    success: true,
    addedCount,
    message:
      addedCount > 0
        ? `Added ${addedCount} item${addedCount > 1 ? 's' : ''} back to your cart.`
        : 'Those dishes are currently unavailable.',
  });
});

export const cancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    return res.status(404).json({ success: false, message: 'Order not found.' });
  }

  const isOwner = order.user.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Not authorized to cancel this order.' });
  }

  if (['Out for delivery', 'Delivered', 'Cancelled'].includes(order.status)) {
    return res.status(400).json({
      success: false,
      message: `Orders in "${order.status}" state cannot be cancelled.`,
    });
  }

  order.status = 'Cancelled';
  order.cancellationReason = (req.body.reason || 'Cancelled by customer').trim();
  if (order.payment.status === 'Paid') {
    order.payment.status = 'Refunded';
  }
  order.statusHistory.push({
    status: 'Cancelled',
    note: order.cancellationReason,
    updatedAt: new Date(),
  });
  await order.save();

  res.json({ success: true, message: 'Order cancelled.', order });
});

export const getAllOrdersAdmin = asyncHandler(async (req, res) => {
  const { status, search } = req.query;
  const filter = {};
  if (status && status !== 'all') {
    filter.status = status;
  }
  if (search && search.trim()) {
    const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [
      { orderNumber: { $regex: escaped, $options: 'i' } },
      { 'customerDetails.name': { $regex: escaped, $options: 'i' } },
      { 'customerDetails.email': { $regex: escaped, $options: 'i' } },
      { 'customerDetails.phone': { $regex: escaped, $options: 'i' } },
    ];
  }

  const orders = await Order.find(filter)
    .populate('user', 'name email phone')
    .sort({ createdAt: -1 })
    .limit(200);

  res.json({ success: true, orders });
});

export const updateOrderStatusAdmin = asyncHandler(async (req, res) => {
  const { status, note = '' } = req.body;
  if (!ORDER_STAGES.includes(status)) {
    return res.status(400).json({ success: false, message: 'Invalid order status.' });
  }

  const order = await Order.findById(req.params.id);
  if (!order) {
    return res.status(404).json({ success: false, message: 'Order not found.' });
  }

  order.status = status;
  if (status === 'Delivered' && order.payment.method === 'COD') {
    order.payment.status = 'Paid';
    order.payment.paidAt = new Date();
  }
  if (status === 'Cancelled' && order.payment.status === 'Paid') {
    order.payment.status = 'Refunded';
  }
  order.statusHistory.push({
    status,
    note: note.trim() || `Status updated to ${status}`,
    updatedAt: new Date(),
  });
  await order.save();

  res.json({ success: true, message: `Order updated to ${status}.`, order });
});
