import asyncHandler from 'express-async-handler';
import Review from '../models/Review.js';
import User from '../models/User.js';

// @desc    Create new review
// @route   POST /api/reviews
// @access  Private
const createReview = asyncHandler(async (req, res) => {
  const { revieweeId, rating, comment, exchangeId } = req.body;

  if (revieweeId === req.user._id.toString()) {
     res.status(400);
     throw new Error('You cannot review yourself');
  }

  const review = new Review({
    reviewer: req.user._id,
    reviewee: revieweeId,
    rating: Number(rating),
    comment,
    exchangeId
  });

  const createdReview = await review.save();

  // Update user's average rating
  const reviewee = await User.findById(revieweeId);
  const userReviews = await Review.find({ reviewee: revieweeId });
  
  if (reviewee && userReviews.length > 0) {
    reviewee.totalReviews = userReviews.length;
    reviewee.rating = userReviews.reduce((acc, item) => item.rating + acc, 0) / userReviews.length;
    
    await reviewee.save();
  }

  res.status(201).json(createdReview);
});

// @desc    Get user reviews
// @route   GET /api/reviews/:userId
// @access  Public
const getUserReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ reviewee: req.params.userId })
     .populate('reviewer', 'name profileImage')
     .sort({ createdAt: -1 });

  res.json(reviews);
});

export { createReview, getUserReviews };
