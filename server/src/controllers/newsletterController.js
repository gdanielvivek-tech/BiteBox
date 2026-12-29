import { Newsletter } from '../models/Newsletter.js';
import { asyncHandler } from '../middleware/errorHandler.js';

export const subscribe = asyncHandler(async (req, res) => {
  const { email } = req.body;
  if (!email || !/^\S+@\S+\.\S+$/.test(email.trim())) {
    return res.status(400).json({ success: false, message: 'Please enter a valid email address.' });
  }
  const normalized = email.trim().toLowerCase();
  const existing = await Newsletter.findOne({ email: normalized });
  if (existing) {
    return res.json({ success: true, message: 'You are already subscribed to BiteBox updates.' });
  }
  await Newsletter.create({ email: normalized });
  res.status(201).json({ success: true, message: 'Thank you for subscribing to our seasonal notes.' });
});
