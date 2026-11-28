import User from '../models/User.js';
import Provider from '../models/Provider.js';
import ServiceRequest from '../models/ServiceRequest.js';
import Review from '../models/Review.js';
import { asyncHandler } from '../middleware/errorMiddleware.js';

export const overview = asyncHandler(async (_req, res) => {
  const activeProviderUsers = await User.find({ role: 'provider', active: true }).distinct('_id');
  const [professionals, completedJobs, reviews, neighborhoods] = await Promise.all([
    Provider.countDocuments({ available: true, user: { $in: activeProviderUsers } }),
    ServiceRequest.countDocuments({ status: 'completed' }),
    Review.countDocuments({ reported: false }),
    User.countDocuments({ active: true })
  ]);
  res.json({ professionals, completedJobs, reviews, neighbors: neighborhoods });
});
