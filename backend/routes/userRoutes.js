import express from 'express';
const router = express.Router();
import {
  getUserProfile,
  updateUserProfile,
  getUserMatches,
} from '../controllers/userController.js';
import { protect } from '../middleware/authMiddleware.js';

router
  .route('/profile')
  .get(protect, getUserProfile)
  .put(protect, updateUserProfile);

router.route('/match').get(protect, getUserMatches);

export default router;
