import mongoose from 'mongoose';

const selectedOptionSchema = new mongoose.Schema(
  {
    group: { type: String, required: true, trim: true },
    choice: { type: String, required: true, trim: true },
    priceDelta: { type: Number, default: 0, min: 0 },
  },
  { _id: false }
);

const selectedAddOnSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const cartItemSchema = new mongoose.Schema(
  {
    food: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Food',
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
      max: 25,
    },
    selectedOptions: [selectedOptionSchema],
    selectedAddOns: [selectedAddOnSchema],
    specialInstructions: {
      type: String,
      trim: true,
      default: '',
      maxlength: 250,
    },
    itemKey: {
      type: String,
      required: true,
    },
  },
  { _id: true }
);

const cartSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    items: [cartItemSchema],
    couponCode: {
      type: String,
      trim: true,
      uppercase: true,
      default: '',
    },
  },
  { timestamps: true }
);

export const Cart = mongoose.model('Cart', cartSchema);
