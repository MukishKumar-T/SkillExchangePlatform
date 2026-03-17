import express from 'express';
const router = express.Router();
import {
  getSkills,
  createSkill,
} from '../controllers/skillController.js';
import { protect } from '../middleware/authMiddleware.js';

router.route('/').get(getSkills).post(protect, createSkill);

export default router;
