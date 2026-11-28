import { Router } from 'express';
import { createReview, featuredReviews, myReviews, providerReviews, reportReview } from '../controllers/reviewController.js';
import { protect } from '../middleware/authMiddleware.js';
import { allowRoles } from '../middleware/roleMiddleware.js';

const router = Router();
router.get('/featured', featuredReviews);
router.get('/mine', protect, allowRoles('customer'), myReviews);
router.post('/', protect, allowRoles('customer'), createReview);
router.post('/:id/report', protect, reportReview);
router.get('/provider/:providerId', providerReviews);
export default router;
