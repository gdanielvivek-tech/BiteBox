import { Router } from 'express';
import { getFeaturedReviews, upsertReview } from '../controllers/reviewController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.get('/featured', getFeaturedReviews);
router.post('/', authenticate, upsertReview);

export default router;
