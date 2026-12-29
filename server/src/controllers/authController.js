import { User } from '../models/User.js';
import { Order } from '../models/Order.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { signToken } from '../utils/tokens.js';

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone = '' } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ success: false, message: 'Name, email, and password are required.' });
  }
  if (password.length < 6) {
    return res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });
  }

  const existing = await User.findOne({ email: email.toLowerCase().trim() });
  if (existing) {
    return res.status(409).json({ success: false, message: 'An account with this email already exists.' });
  }

  const user = await User.create({
    name: name.trim(),
    email: email.toLowerCase().trim(),
    password,
    phone: phone.trim(),
    role: 'customer',
  });

  const token = signToken(user);
  res.status(201).json({
    success: true,
    message: 'Account created successfully.',
    token,
    user: user.toJSON(),
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email and password are required.' });
  }

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
  if (!user || !user.isActive) {
    return res.status(401).json({ success: false, message: 'Invalid email or password.' });
  }

  const match = await user.comparePassword(password);
  if (!match) {
    return res.status(401).json({ success: false, message: 'Invalid email or password.' });
  }

  const token = signToken(user);
  res.json({
    success: true,
    message: 'Signed in successfully.',
    token,
    user: user.toJSON(),
  });
});

export const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate({
    path: 'wishlist',
    populate: { path: 'category', select: 'name slug' },
  });
  res.json({ success: true, user });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone } = req.body;
  const user = await User.findById(req.user._id);

  if (name !== undefined && name.trim().length >= 2) {
    user.name = name.trim();
  }
  if (phone !== undefined) {
    user.phone = phone.trim();
  }

  await user.save();
  res.json({ success: true, message: 'Profile updated.', user });
});

export const addAddress = asyncHandler(async (req, res) => {
  const { label, fullName, phone, street, landmark = '', city, state = '', postalCode, isDefault = false } =
    req.body;

  if (!fullName || !phone || !street || !city || !postalCode) {
    return res.status(400).json({
      success: false,
      message: 'Full name, phone, street address, city, and postal code are required.',
    });
  }

  const user = await User.findById(req.user._id);
  if (isDefault || user.addresses.length === 0) {
    user.addresses.forEach((a) => {
      a.isDefault = false;
    });
  }

  user.addresses.push({
    label: label || 'Home',
    fullName: fullName.trim(),
    phone: phone.trim(),
    street: street.trim(),
    landmark: landmark.trim(),
    city: city.trim(),
    state: state.trim(),
    postalCode: postalCode.trim(),
    isDefault: isDefault || user.addresses.length === 0,
  });

  await user.save();
  res.status(201).json({ success: true, message: 'Address saved.', addresses: user.addresses });
});

export const updateAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const address = user.addresses.id(req.params.addressId);
  if (!address) {
    return res.status(404).json({ success: false, message: 'Address not found.' });
  }

  const fields = ['label', 'fullName', 'phone', 'street', 'landmark', 'city', 'state', 'postalCode'];
  fields.forEach((field) => {
    if (req.body[field] !== undefined) address[field] = String(req.body[field]).trim();
  });

  if (req.body.isDefault) {
    user.addresses.forEach((a) => {
      a.isDefault = a._id.equals(address._id);
    });
  }

  await user.save();
  res.json({ success: true, message: 'Address updated.', addresses: user.addresses });
});

export const deleteAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const address = user.addresses.id(req.params.addressId);
  if (!address) {
    return res.status(404).json({ success: false, message: 'Address not found.' });
  }
  const wasDefault = address.isDefault;
  address.deleteOne();
  if (wasDefault && user.addresses.length > 0) {
    user.addresses[0].isDefault = true;
  }
  await user.save();
  res.json({ success: true, message: 'Address removed.', addresses: user.addresses });
});

export const toggleWishlist = asyncHandler(async (req, res) => {
  const { foodId } = req.params;
  const user = await User.findById(req.user._id);
  const idx = user.wishlist.findIndex((id) => id.toString() === foodId);
  let saved = false;
  if (idx >= 0) {
    user.wishlist.splice(idx, 1);
  } else {
    user.wishlist.push(foodId);
    saved = true;
  }
  await user.save();
  res.json({
    success: true,
    saved,
    wishlist: user.wishlist,
    message: saved ? 'Saved to wishlist.' : 'Removed from wishlist.',
  });
});

export const getMyStats = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id });
  const totalOrders = orders.length;
  const totalSpent = orders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + o.pricing.total, 0);
  res.json({ success: true, stats: { totalOrders, totalSpent } });
});
