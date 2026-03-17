import express from 'express';
const router = express.Router();
import {
  createReview,
  getUserReviews,
} from '../controllers/reviewController.js';
import { protect } from '../middleware/authMiddleware.js';

router.route('/').post(protect, createReview);
router.route('/:userId').get(getUserReviews);

export default router;
