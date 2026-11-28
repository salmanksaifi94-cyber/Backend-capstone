import { Router } from 'express';
import { createRequest, deleteRequest, getRequest, listRequests, updateRequest, updateRequestStatus } from '../controllers/requestController.js';
import { protect } from '../middleware/authMiddleware.js';
import { allowRoles } from '../middleware/roleMiddleware.js';

const router = Router();
router.use(protect);
router.get('/', listRequests);
router.post('/', allowRoles('customer'), createRequest);
router.get('/:id', getRequest);
router.patch('/:id', allowRoles('customer'), updateRequest);
router.delete('/:id', allowRoles('customer'), deleteRequest);
router.patch('/:id/status', allowRoles('provider', 'admin'), updateRequestStatus);
export default router;
