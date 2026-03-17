import express from 'express';
const router = express.Router();
import {
  createExchangeRequest,
  getMyRequests,
  acceptRequest,
  rejectRequest,
  scheduleRequest
} from '../controllers/exchangeController.js';
import { protect } from '../middleware/authMiddleware.js';

router.route('/').post(protect, createExchangeRequest);
router.route('/my').get(protect, getMyRequests);
router.route('/:id/accept').put(protect, acceptRequest);
router.route('/:id/reject').put(protect, rejectRequest);
router.route('/:id/schedule').put(protect, scheduleRequest);

export default router;
