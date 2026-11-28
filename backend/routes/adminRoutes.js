import { Router } from 'express';
import { dashboard, listAllRequests, listUsers, setUserActive } from '../controllers/adminController.js';
import { protect } from '../middleware/authMiddleware.js';
import { allowRoles } from '../middleware/roleMiddleware.js';
import { listReportedReviews, resolveReport } from '../controllers/reviewController.js';

const router = Router();
router.use(protect, allowRoles('admin'));
router.get('/stats', dashboard);
router.get('/users', listUsers);
router.patch('/users/:id', setUserActive);
router.get('/requests', listAllRequests);
router.get('/reviews/reported', listReportedReviews);
router.patch('/reviews/:id', resolveReport);
export default router;
