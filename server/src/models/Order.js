import mongoose from 'mongoose';

export const ORDER_STAGES = [
  'Order placed',
  'Order confirmed',
  'Preparing food',
  'Out for delivery',
  'Delivered',
  'Cancelled',
];

const orderItemSnapshotSchema = new mongoose.Schema(
  {
    food: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Food',
      required: true,
    },
    name: { type: String, required: true },
    image: { type: String, default: '' },
    isVeg: { type: Boolean, default: true },
    basePrice: { type: Number, required: true, min: 0 },
    unitPrice: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    lineTotal: { type: Number, required: true, min: 0 },
    selectedOptions: [
      {
        group: String,
        choice: String,
        priceDelta: Number,
      },
    ],
    selectedAddOns: [
      {
        name: String,
        price: Number,
      },
    ],
    specialInstructions: { type: String, default: '' },
  },
  { _id: false }
);

const statusHistorySchema = new mongoose.Schema(
  {
    status: { type: String, enum: ORDER_STAGES, required: true },
    note: { type: String, default: '' },
    updatedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    items: {
      type: [orderItemSnapshotSchema],
      validate: [(v) => v.length > 0, 'Order must contain at least one item'],
    },
    customerDetails: {
      name: { type: String, required: true, trim: true },
      email: { type: String, required: true, trim: true },
      phone: { type: String, required: true, trim: true },
    },
    deliveryAddress: {
      street: { type: String, required: true, trim: true },
      landmark: { type: String, trim: true, default: '' },
      city: { type: String, required: true, trim: true },
      state: { type: String, trim: true, default: '' },
      postalCode: { type: String, required: true, trim: true },
    },
    deliveryInstructions: {
      type: String,
      trim: true,
      default: '',
      maxlength: 300,
    },
    pricing: {
      subtotal: { type: Number, required: true, min: 0 },
      deliveryFee: { type: Number, required: true, min: 0 },
      tax: { type: Number, required: true, min: 0 },
      discount: { type: Number, default: 0, min: 0 },
      total: { type: Number, required: true, min: 0 },
    },
    couponCode: {
      type: String,
      default: '',
      uppercase: true,
      trim: true,
    },
    payment: {
      method: {
        type: String,
        enum: ['COD', 'RAZORPAY'],
        required: true,
        default: 'COD',
      },
      status: {
        type: String,
        enum: ['Pending', 'Paid', 'Failed', 'Refunded'],
        default: 'Pending',
      },
      razorpayOrderId: { type: String, default: '' },
      razorpayPaymentId: { type: String, default: '' },
      paidAt: { type: Date },
    },
    status: {
      type: String,
      enum: ORDER_STAGES,
      default: 'Order placed',
      index: true,
    },
    statusHistory: [statusHistorySchema],
    cancellationReason: {
      type: String,
      default: '',
      maxlength: 250,
    },
  },
  { timestamps: true }
);

orderSchema.index({ createdAt: -1 });
orderSchema.index({ user: 1, createdAt: -1 });

export const Order = mongoose.model('Order', orderSchema);
