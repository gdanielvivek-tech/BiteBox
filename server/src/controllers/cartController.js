import { Cart } from '../models/Cart.js';
import { Food } from '../models/Food.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import {
  buildItemKey,
  resolveItemPricing,
  calculateCartTotals,
  roundMoney,
} from '../utils/pricing.js';

async function buildHydratedCartResponse(userId) {
  let cart = await Cart.findOne({ user: userId }).populate({
    path: 'items.food',
    populate: { path: 'category', select: 'name slug' },
  });

  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
  }

  // Drop items whose food documents were deleted
  const validItems = cart.items.filter((item) => item.food);
  if (validItems.length !== cart.items.length) {
    cart.items = validItems;
    await cart.save();
  }

  const enrichedItems = validItems.map((item) => {
    const pricing = resolveItemPricing(item.food, item.selectedOptions, item.selectedAddOns);
    const lineTotal = roundMoney(pricing.unitPrice * item.quantity);
    return {
      _id: item._id,
      food: item.food,
      quantity: item.quantity,
      selectedOptions: pricing.selectedOptions,
      selectedAddOns: pricing.selectedAddOns,
      specialInstructions: item.specialInstructions,
      basePrice: pricing.basePrice,
      unitPrice: pricing.unitPrice,
      lineTotal,
    };
  });

  const summary = await calculateCartTotals(enrichedItems, cart.couponCode);

  return {
    items: enrichedItems,
    itemCount: enrichedItems.reduce((sum, i) => sum + i.quantity, 0),
    couponCode: summary.coupon ? summary.coupon.code : '',
    summary,
  };
}

export const getCart = asyncHandler(async (req, res) => {
  const data = await buildHydratedCartResponse(req.user._id);
  res.json({ success: true, cart: data });
});

export const addToCart = asyncHandler(async (req, res) => {
  const { foodId, quantity = 1, selectedOptions = [], selectedAddOns = [], specialInstructions = '' } =
    req.body;

  const food = await Food.findById(foodId);
  if (!food) {
    return res.status(404).json({ success: false, message: 'Dish not found.' });
  }
  if (!food.isAvailable) {
    return res.status(400).json({ success: false, message: `${food.name} is currently unavailable.` });
  }

  const qty = Math.min(25, Math.max(1, Number(quantity) || 1));
  const pricing = resolveItemPricing(food, selectedOptions, selectedAddOns);
  const itemKey = buildItemKey(food._id.toString(), pricing.selectedOptions, pricing.selectedAddOns, specialInstructions);

  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    cart = new Cart({ user: req.user._id, items: [] });
  }

  const existing = cart.items.find((i) => i.itemKey === itemKey);
  if (existing) {
    existing.quantity = Math.min(25, existing.quantity + qty);
  } else {
    cart.items.push({
      food: food._id,
      quantity: qty,
      selectedOptions: pricing.selectedOptions,
      selectedAddOns: pricing.selectedAddOns,
      specialInstructions: specialInstructions.trim(),
      itemKey,
    });
  }

  await cart.save();
  const data = await buildHydratedCartResponse(req.user._id);
  res.status(201).json({ success: true, message: `${food.name} added to cart.`, cart: data });
});

export const updateCartItem = asyncHandler(async (req, res) => {
  const { itemId } = req.params;
  const { quantity } = req.body;

  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    return res.status(404).json({ success: false, message: 'Cart not found.' });
  }

  const item = cart.items.id(itemId);
  if (!item) {
    return res.status(404).json({ success: false, message: 'Cart item not found.' });
  }

  const qty = Number(quantity);
  if (!Number.isFinite(qty) || qty < 1) {
    item.deleteOne();
  } else {
    item.quantity = Math.min(25, Math.floor(qty));
  }

  await cart.save();
  const data = await buildHydratedCartResponse(req.user._id);
  res.json({ success: true, cart: data });
});

export const removeCartItem = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    return res.status(404).json({ success: false, message: 'Cart not found.' });
  }
  const item = cart.items.id(req.params.itemId);
  if (item) {
    item.deleteOne();
    await cart.save();
  }
  const data = await buildHydratedCartResponse(req.user._id);
  res.json({ success: true, message: 'Item removed from cart.', cart: data });
});

export const clearCart = asyncHandler(async (req, res) => {
  await Cart.findOneAndUpdate(
    { user: req.user._id },
    { items: [], couponCode: '' },
    { upsert: true }
  );
  const data = await buildHydratedCartResponse(req.user._id);
  res.json({ success: true, message: 'Cart cleared.', cart: data });
});

export const applyCouponToCart = asyncHandler(async (req, res) => {
  const { code = '' } = req.body;
  const cart = await Cart.findOne({ user: req.user._id }).populate('items.food');
  if (!cart || cart.items.length === 0) {
    return res.status(400).json({ success: false, message: 'Your cart is empty.' });
  }

  const normalized = code.trim().toUpperCase();
  if (!normalized) {
    cart.couponCode = '';
    await cart.save();
    const data = await buildHydratedCartResponse(req.user._id);
    return res.json({ success: true, message: 'Coupon removed.', cart: data });
  }

  const tempItems = cart.items
    .filter((i) => i.food)
    .map((item) => {
      const p = resolveItemPricing(item.food, item.selectedOptions, item.selectedAddOns);
      return { lineTotal: roundMoney(p.unitPrice * item.quantity) };
    });

  const check = await calculateCartTotals(tempItems, normalized);
  if (!check.couponValid) {
    return res.status(400).json({ success: false, message: check.couponMessage });
  }

  cart.couponCode = normalized;
  await cart.save();
  const data = await buildHydratedCartResponse(req.user._id);
  res.json({ success: true, message: check.couponMessage, cart: data });
});

export const removeCouponFromCart = asyncHandler(async (req, res) => {
  await Cart.findOneAndUpdate({ user: req.user._id }, { couponCode: '' });
  const data = await buildHydratedCartResponse(req.user._id);
  res.json({ success: true, message: 'Coupon removed.', cart: data });
});
