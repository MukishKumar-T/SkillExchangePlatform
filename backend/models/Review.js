import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema({
  reviewer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  reviewee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  rating: {
    type: Number,
    required: true,
    min: 1,
    max: 5,
  },
  comment: {
    type: String,
  },
  exchangeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ExchangeRequest',
  }
}, {
  timestamps: true,
});

const Review = mongoose.model('Review', reviewSchema);
export default Review;
