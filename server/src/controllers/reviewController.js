import mongoose from 'mongoose';
import { Review } from '../models/Review.js';
import { Food } from '../models/Food.js';
import { asyncHandler } from '../middleware/errorHandler.js';

async function recomputeFoodRating(foodId) {
  const stats = await Review.aggregate([
    { $match: { food: new mongoose.Types.ObjectId(foodId), isApproved: true } },
    {
      $group: {
        _id: '$food',
        avg: { $avg: '$rating' },
        count: { $sum: 1 },
      },
    },
  ]);

  if (stats.length > 0) {
    await Food.findByIdAndUpdate(foodId, {
      ratingAverage: Math.round(stats[0].avg * 10) / 10,
      ratingCount: stats[0].count,
    });
  } else {
    await Food.findByIdAndUpdate(foodId, { ratingAverage: 0, ratingCount: 0 });
  }
}

export const getFeaturedReviews = asyncHandler(async (_req, res) => {
  const reviews = await Review.find({ isApproved: true, isFeaturedOnHome: true })
    .populate('user', 'name')
    .populate('food', 'name slug image')
    .sort({ createdAt: -1 })
    .limit(6);

  res.json({ success: true, reviews });
});

export const upsertReview = asyncHandler(async (req, res) => {
  const { foodId, rating, comment } = req.body;
  if (!foodId || !rating || !comment?.trim()) {
    return res.status(400).json({ success: false, message: 'Rating and comment are required.' });
  }

  const food = await Food.findById(foodId);
  if (!food) {
    return res.status(404).json({ success: false, message: 'Dish not found.' });
  }

  const review = await Review.findOneAndUpdate(
    { user: req.user._id, food: foodId },
    { rating: Number(rating), comment: comment.trim(), isApproved: true },
    { upsert: true, new: true, runValidators: true }
  ).populate('user', 'name');

  await recomputeFoodRating(foodId);
  res.status(201).json({ success: true, message: 'Thank you for your review.', review });
});

export const getAllReviewsAdmin = asyncHandler(async (_req, res) => {
  const reviews = await Review.find()
    .populate('user', 'name email')
    .populate('food', 'name image')
    .sort({ createdAt: -1 });
  res.json({ success: true, reviews });
});

export const updateReviewAdmin = asyncHandler(async (req, res) => {
  const { isApproved, isFeaturedOnHome } = req.body;
  const review = await Review.findById(req.params.id);
  if (!review) {
    return res.status(404).json({ success: false, message: 'Review not found.' });
  }
  if (typeof isApproved === 'boolean') review.isApproved = isApproved;
  if (typeof isFeaturedOnHome === 'boolean') review.isFeaturedOnHome = isFeaturedOnHome;
  await review.save();
  await recomputeFoodRating(review.food);
  res.json({ success: true, review });
});

export const deleteReviewAdmin = asyncHandler(async (req, res) => {
  const review = await Review.findByIdAndDelete(req.params.id);
  if (!review) {
    return res.status(404).json({ success: false, message: 'Review not found.' });
  }
  await recomputeFoodRating(review.food);
  res.json({ success: true, message: 'Review deleted.' });
});
