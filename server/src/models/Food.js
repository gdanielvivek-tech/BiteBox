import mongoose from 'mongoose';

const optionItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
    priceDelta: { type: Number, default: 0, min: 0 },
  },
  { _id: false }
);

const customizationGroupSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 60 },
    required: { type: Boolean, default: false },
    options: [optionItemSchema],
  },
  { _id: false }
);

const addOnSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
    price: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const foodSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Food name is required'],
      trim: true,
      maxlength: 100,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: 800,
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [1, 'Price must be greater than 0'],
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Category is required'],
      index: true,
    },
    image: {
      type: String,
      required: [true, 'Image is required'],
    },
    imagePublicId: {
      type: String,
      default: '',
    },
    isVeg: {
      type: Boolean,
      default: true,
      index: true,
    },
    isAvailable: {
      type: Boolean,
      default: true,
      index: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
      index: true,
    },
    isSeasonal: {
      type: Boolean,
      default: false,
      index: true,
    },
    preparationTime: {
      type: Number,
      default: 25,
      min: 5,
      max: 120,
    },
    servingSize: {
      type: String,
      trim: true,
      default: 'Serves 1',
      maxlength: 40,
    },
    spiceLevel: {
      type: String,
      enum: ['None', 'Mild', 'Medium', 'Hot'],
      default: 'Mild',
    },
    customizations: [customizationGroupSchema],
    addOns: [addOnSchema],
    ratingAverage: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    ratingCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    orderCount: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true }
);

foodSchema.index({ name: 'text', description: 'text' });
foodSchema.index({ price: 1, isAvailable: 1 });
foodSchema.index({ orderCount: -1 });

foodSchema.pre('validate', function generateSlug(next) {
  if (this.name && !this.slug) {
    this.slug = `${this.name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')}-${Date.now().toString(36).slice(-4)}`;
  }
  next();
});

export const Food = mongoose.model('Food', foodSchema);
