import mongoose from 'mongoose';

const settingSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      unique: true,
      default: 'store_settings',
    },
    restaurantName: { type: String, default: 'BiteBox' },
    tagline: { type: String, default: 'Good food, made memorable.' },
    contactEmail: { type: String, default: 'hello@bitebox.in' },
    contactPhone: { type: String, default: '+91 80 4512 8890' },
    address: { type: String, default: '42 Indiranagar 100 Feet Road, Bengaluru, Karnataka 560038' },
    openingHours: { type: String, default: 'Daily, 11:00 AM – 11:00 PM' },
    isOpen: { type: Boolean, default: true },
    deliveryFee: { type: Number, default: 40, min: 0 },
    freeDeliveryThreshold: { type: Number, default: 599, min: 0 },
    taxRatePercent: { type: Number, default: 5, min: 0, max: 30 },
    estimatedDeliveryMinutes: { type: Number, default: 35, min: 10, max: 120 },
    deliveryRadiusKm: { type: Number, default: 12, min: 1, max: 50 },
    announcementText: { type: String, default: 'Complimentary delivery on orders above ₹599.' },
  },
  { timestamps: true }
);

export const Setting = mongoose.model('Setting', settingSchema);
