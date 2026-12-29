import { Setting } from '../models/Setting.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { getStoreSettings } from '../utils/pricing.js';

export const getSettings = asyncHandler(async (_req, res) => {
  const settings = await getStoreSettings();
  res.json({ success: true, settings });
});

export const updateSettings = asyncHandler(async (req, res) => {
  const allowed = [
    'restaurantName',
    'tagline',
    'contactEmail',
    'contactPhone',
    'address',
    'openingHours',
    'isOpen',
    'deliveryFee',
    'freeDeliveryThreshold',
    'taxRatePercent',
    'estimatedDeliveryMinutes',
    'deliveryRadiusKm',
    'announcementText',
  ];
  const updates = {};
  allowed.forEach((key) => {
    if (req.body[key] !== undefined) updates[key] = req.body[key];
  });

  const settings = await Setting.findOneAndUpdate(
    { key: 'store_settings' },
    { $set: updates },
    { new: true, upsert: true, runValidators: true }
  );
  res.json({ success: true, message: 'Settings updated.', settings });
});
