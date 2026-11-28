import { Router } from 'express';
import { getProvider, listProviders, updateMyProvider } from '../controllers/providerController.js';
import { protect } from '../middleware/authMiddleware.js';
import { allowRoles } from '../middleware/roleMiddleware.js';
import Provider from '../models/Provider.js';

const router = Router();
router.get('/', listProviders);
router.get('/me', protect, allowRoles('provider'), async (req, res, next) => {
  try {
    const provider = await Provider.findOne({ user: req.user._id });
    if (!provider) return res.status(404).json({ message: 'Provider profile not found' });
    const { default: ServiceRequest } = await import('../models/ServiceRequest.js');
    const { default: Review } = await import('../models/Review.js');
    const [completedJobs, ratings] = await Promise.all([
      ServiceRequest.countDocuments({ provider: provider._id, status: 'completed' }),
      Review.aggregate([{ $match: { provider: provider._id } }, { $group: { _id: null, rating: { $avg: '$rating' }, reviews: { $sum: 1 } } }])
    ]);
    res.json({ ...provider.toObject(), trust: { rating: Number((ratings[0]?.rating || 0).toFixed(1)), reviews: ratings[0]?.reviews || 0, completedJobs } });
  } catch (error) { next(error); }
});
router.patch('/me', protect, allowRoles('provider'), updateMyProvider);
router.get('/:id', getProvider);
export default router;
