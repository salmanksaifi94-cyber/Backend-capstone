import User from '../models/User.js';
import Provider from '../models/Provider.js';
import ServiceRequest from '../models/ServiceRequest.js';
import Review from '../models/Review.js';
import { asyncHandler } from '../middleware/errorMiddleware.js';

export const dashboard = asyncHandler(async (_req, res) => {
  const [users, customers, providers, requests, completedJobs, reviews] = await Promise.all([
    User.countDocuments(), User.countDocuments({ role: 'customer' }), Provider.countDocuments(),
    ServiceRequest.countDocuments(), ServiceRequest.countDocuments({ status: 'completed' }), Review.countDocuments()
  ]);
  res.json({ users, customers, providers, requests, completedJobs, reviews });
});

export const listUsers = asyncHandler(async (_req, res) => {
  const users = await User.find().select('name email phone role active createdAt').sort('-createdAt').limit(200);
  res.json(users);
});

export const setUserActive = asyncHandler(async (req, res) => {
  if (String(req.user._id) === req.params.id) return res.status(400).json({ message: 'You cannot deactivate your own account' });
  if (typeof req.body.active !== 'boolean') return res.status(400).json({ message: 'Active status must be true or false' });
  const user = await User.findByIdAndUpdate(req.params.id, { active: req.body.active }, { new: true })
    .select('name email role active');
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json(user);
});

export const listAllRequests = asyncHandler(async (_req, res) => {
  res.json(await ServiceRequest.find().populate('customer', 'name').populate({ path: 'provider', populate: { path: 'user', select: 'name' } }).sort('-createdAt').limit(200));
});
