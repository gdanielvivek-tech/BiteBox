import { Coupon } from '../models/Coupon.js';
import { Setting } from '../models/Setting.js';

export async function getStoreSettings() {
  let settings = await Setting.findOne({ key: 'store_settings' });
  if (!settings) {
    settings = await Setting.create({ key: 'store_settings' });
  }
  return settings;
}

export function buildItemKey(foodId, selectedOptions = [], selectedAddOns = [], specialInstructions = '') {
  const opts = [...selectedOptions]
    .sort((a, b) => `${a.group}:${a.choice}`.localeCompare(`${b.group}:${b.choice}`))
    .map((o) => `${o.group}=${o.choice}`)
    .join('|');
  const addons = [...selectedAddOns]
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((a) => a.name)
    .join('|');
  const note = (specialInstructions || '').trim().toLowerCase();
  return `${foodId}::${opts}::${addons}::${note}`;
}

/**
 * Re-validates options & add-ons strictly against authoritative Food documents
 * so clients cannot spoof prices.
 */
export function resolveItemPricing(foodDoc, selectedOptions = [], selectedAddOns = []) {
  const validOptions = [];
  let optionsTotal = 0;

  for (const group of foodDoc.customizations || []) {
    const match = selectedOptions.find((o) => o.group === group.title);
    if (match) {
      const option = (group.options || []).find((opt) => opt.name === match.choice);
      if (option) {
        validOptions.push({
          group: group.title,
          choice: option.name,
          priceDelta: Number(option.priceDelta) || 0,
        });
        optionsTotal += Number(option.priceDelta) || 0;
      }
    } else if (group.required && group.options?.length) {
      const first = group.options[0];
      validOptions.push({
        group: group.title,
        choice: first.name,
        priceDelta: Number(first.priceDelta) || 0,
      });
      optionsTotal += Number(first.priceDelta) || 0;
    }
  }

  const validAddOns = [];
  let addOnsTotal = 0;
  for (const reqAddOn of selectedAddOns || []) {
    const match = (foodDoc.addOns || []).find((a) => a.name === reqAddOn.name);
    if (match) {
      validAddOns.push({
        name: match.name,
        price: Number(match.price) || 0,
      });
      addOnsTotal += Number(match.price) || 0;
    }
  }

  const basePrice = Number(foodDoc.price) || 0;
  const unitPrice = roundMoney(basePrice + optionsTotal + addOnsTotal);

  return {
    basePrice,
    unitPrice,
    selectedOptions: validOptions,
    selectedAddOns: validAddOns,
  };
}

export async function validateCouponForSubtotal(code, subtotal) {
  if (!code || !code.trim()) {
    return { valid: false, coupon: null, discount: 0, message: '' };
  }
  const normalized = code.trim().toUpperCase();
  const coupon = await Coupon.findOne({ code: normalized });
  if (!coupon || !coupon.isActive) {
    return { valid: false, coupon: null, discount: 0, message: 'Invalid or inactive coupon code.' };
  }
  if (new Date(coupon.expiryDate) < new Date()) {
    return { valid: false, coupon: null, discount: 0, message: 'This coupon has expired.' };
  }
  if (coupon.usedCount >= coupon.usageLimit) {
    return { valid: false, coupon: null, discount: 0, message: 'This coupon has reached its usage limit.' };
  }
  if (subtotal < coupon.minOrderValue) {
    return {
      valid: false,
      coupon: null,
      discount: 0,
      message: `Minimum order value of ₹${coupon.minOrderValue} required for ${coupon.code}.`,
    };
  }

  let discount = 0;
  if (coupon.discountType === 'percentage') {
    discount = (subtotal * coupon.discountValue) / 100;
    if (coupon.maxDiscountAmount > 0) {
      discount = Math.min(discount, coupon.maxDiscountAmount);
    }
  } else {
    discount = coupon.discountValue;
  }

  discount = roundMoney(Math.min(discount, subtotal));
  return { valid: true, coupon, discount, message: `Coupon ${coupon.code} applied.` };
}

export async function calculateCartTotals(items, couponCode = '') {
  const subtotal = roundMoney(items.reduce((sum, item) => sum + Number(item.lineTotal || 0), 0));
  const settings = await getStoreSettings();

  let couponResult = { valid: false, coupon: null, discount: 0, message: '' };
  if (couponCode && subtotal > 0) {
    couponResult = await validateCouponForSubtotal(couponCode, subtotal);
  }

  const discount = couponResult.valid ? couponResult.discount : 0;
  const discountedSubtotal = Math.max(0, roundMoney(subtotal - discount));
  const deliveryFee =
    subtotal === 0 || discountedSubtotal >= settings.freeDeliveryThreshold
      ? 0
      : Number(settings.deliveryFee) || 0;
  const tax = roundMoney((discountedSubtotal * (Number(settings.taxRatePercent) || 0)) / 100);
  const total = roundMoney(discountedSubtotal + deliveryFee + tax);

  return {
    subtotal,
    discount,
    deliveryFee,
    tax,
    taxRatePercent: settings.taxRatePercent,
    freeDeliveryThreshold: settings.freeDeliveryThreshold,
    total,
    coupon: couponResult.valid
      ? {
          code: couponResult.coupon.code,
          description: couponResult.coupon.description,
          discountType: couponResult.coupon.discountType,
          discountValue: couponResult.coupon.discountValue,
        }
      : null,
    couponMessage: couponCode ? couponResult.message : '',
    couponValid: couponResult.valid,
  };
}

export function roundMoney(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

export function generateOrderNumber() {
  const now = new Date();
  const y = now.getFullYear().toString().slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `BB-${y}${m}${d}-${rand}`;
}
