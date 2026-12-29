import Razorpay from 'razorpay';
import { Cart } from '../models/Cart.js';
import { env } from '../config/env.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { resolveItemPricing, calculateCartTotals, roundMoney } from '../utils/pricing.js';

const razorpayConfigured = Boolean(env.razorpay.keyId && env.razorpay.keySecret);

export const getPaymentConfig = asyncHandler(async (_req, res) => {
  res.json({
    success: true,
    razorpayEnabled: razorpayConfigured,
    razorpayKeyId: razorpayConfigured ? env.razorpay.keyId : null,
    codEnabled: true,
  });
});

export const createRazorpayOrder = asyncHandler(async (req, res) => {
  if (!razorpayConfigured) {
    return res.status(400).json({
      success: false,
      message: 'Razorpay keys are not configured on the server. Use Cash on Delivery or configure test keys.',
    });
  }

  const cart = await Cart.findOne({ user: req.user._id }).populate('items.food');
  if (!cart || cart.items.length === 0) {
    return res.status(400).json({ success: false, message: 'Cart is empty.' });
  }

  const items = cart.items
    .filter((i) => i.food)
    .map((item) => {
      const p = resolveItemPricing(item.food, item.selectedOptions, item.selectedAddOns);
      return { lineTotal: roundMoney(p.unitPrice * item.quantity) };
    });

  const totals = await calculateCartTotals(items, cart.couponCode);
  const instance = new Razorpay({
    key_id: env.razorpay.keyId,
    key_secret: env.razorpay.keySecret,
  });

  const order = await instance.orders.create({
    amount: Math.round(totals.total * 100),
    currency: 'INR',
    receipt: `rcpt_${Date.now()}`,
  });

  res.json({
    success: true,
    orderId: order.id,
    amount: order.amount,
    currency: order.currency,
    keyId: env.razorpay.keyId,
  });
});
