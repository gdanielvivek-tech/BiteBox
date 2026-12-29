import { Coupon } from '../models/Coupon.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { validateCouponForSubtotal } from '../utils/pricing.js';

export const getActiveCoupons = asyncHandler(async (_req, res) => {
  const coupons = await Coupon.find({
    isActive: true,
    expiryDate: { $gt: new Date() },
  })
    .select('code description discountType discountValue minOrderValue maxDiscountAmount expiryDate')
    .sort({ minOrderValue: 1 });

  res.json({ success: true, coupons });
});

export const validateCoupon = asyncHandler(async (req, res) => {
  const { code, subtotal = 0 } = req.body;
  const result = await validateCouponForSubtotal(code, Number(subtotal) || 0);
  if (!result.valid) {
    return res.status(400).json({ success: false, message: result.message });
  }
  res.json({
    success: true,
    message: result.message,
    discount: result.discount,
    coupon: {
      code: result.coupon.code,
      description: result.coupon.description,
      discountType: result.coupon.discountType,
      discountValue: result.coupon.discountValue,
    },
  });
});

export const getAllCouponsAdmin = asyncHandler(async (_req, res) => {
  const coupons = await Coupon.find().sort({ createdAt: -1 });
  res.json({ success: true, coupons });
});

export const createCoupon = asyncHandler(async (req, res) => {
  const {
    code,
    description = '',
    discountType = 'percentage',
    discountValue,
    minOrderValue = 0,
    maxDiscountAmount = 0,
    expiryDate,
    usageLimit = 100,
    isActive = true,
  } = req.body;

  if (!code || !discountValue || !expiryDate) {
    return res.status(400).json({
      success: false,
      message: 'Coupon code, discount value, and expiry date are required.',
    });
  }

  const coupon = await Coupon.create({
    code: code.trim().toUpperCase(),
    description: description.trim(),
    discountType,
    discountValue: Number(discountValue),
    minOrderValue: Number(minOrderValue) || 0,
    maxDiscountAmount: Number(maxDiscountAmount) || 0,
    expiryDate: new Date(expiryDate),
    usageLimit: Number(usageLimit) || 100,
    isActive: Boolean(isActive),
  });

  res.status(201).json({ success: true, message: 'Coupon created.', coupon });
});

export const updateCoupon = asyncHandler(async (req, res) => {
  const updates = { ...req.body };
  if (updates.code) updates.code = updates.code.trim().toUpperCase();
  if (updates.expiryDate) updates.expiryDate = new Date(updates.expiryDate);

  const coupon = await Coupon.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  });
  if (!coupon) {
    return res.status(404).json({ success: false, message: 'Coupon not found.' });
  }
  res.json({ success: true, message: 'Coupon updated.', coupon });
});

export const deleteCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findByIdAndDelete(req.params.id);
  if (!coupon) {
    return res.status(404).json({ success: false, message: 'Coupon not found.' });
  }
  res.json({ success: true, message: 'Coupon deleted.' });
});
