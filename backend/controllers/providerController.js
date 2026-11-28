import Provider from '../models/Provider.js';
import Review from '../models/Review.js';
import ServiceRequest from '../models/ServiceRequest.js';
import User from '../models/User.js';
import { asyncHandler } from '../middleware/errorMiddleware.js';

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const listProviders = asyncHandler(async (req, res) => {
  const activeProviderUsers = await User.find({ role: 'provider', active: true }).distinct('_id');
  const filter = { available: true, user: { $in: activeProviderUsers } };
  if (req.query.area) filter.serviceArea = { $regex: escapeRegex(String(req.query.area).slice(0, 100)), $options: 'i' };
  if (req.query.service) {
    const term = String(req.query.service).slice(0, 80).trim();
    const servicePattern = /^(electrical|electrician)$/i.test(term) ? 'electric'
      : /^(plumbing|plumber)$/i.test(term) ? 'plumb'
        : /^(air conditioning|hvac)$/i.test(term) ? '(air conditioning|hvac|ac repair)'
          : /^(carpentry|carpenter)$/i.test(term) ? 'carpent'
            : /^(tutoring|tutor)$/i.test(term) ? 'tutor'
              : escapeRegex(term);
    filter.skills = { $elemMatch: { $regex: servicePattern, $options: 'i' } };
  }
  if (req.query.maxRate !== undefined && req.query.maxRate !== '') {
    const maxRate = Number(req.query.maxRate);
    if (!Number.isFinite(maxRate) || maxRate < 0) return res.status(400).json({ message: 'Maximum rate must be a non-negative number' });
    filter.rate = { $lte: maxRate };
  }
  const minRating = req.query.minRating ? Number(req.query.minRating) : 0;
  if (!Number.isFinite(minRating) || minRating < 0 || minRating > 5) return res.status(400).json({ message: 'Minimum rating must be between 0 and 5' });
  const providers = await Provider.find(filter).populate('user', 'name').limit(100);
  const ids = providers.map((p) => p._id);
  const [ratings, jobs] = await Promise.all([
    Review.aggregate([{ $match: { provider: { $in: ids }, reported: false } }, { $group: { _id: '$provider', average: { $avg: '$rating' }, count: { $sum: 1 } } }]),
    ServiceRequest.aggregate([{ $match: { provider: { $in: ids }, status: 'completed' } }, { $group: { _id: '$provider', count: { $sum: 1 } } }])
  ]);
  const ratingMap = new Map(ratings.map((row) => [String(row._id), row]));
  const jobMap = new Map(jobs.map((row) => [String(row._id), row.count]));
  const result = providers.map((provider) => {
    const rating = ratingMap.get(String(provider._id));
    const completedJobs = jobMap.get(String(provider._id)) || 0;
    return {
      ...provider.toObject(),
      trust: { rating: rating ? Number(rating.average.toFixed(1)) : 0, reviews: rating?.count || 0, completedJobs }
    };
  }).filter((provider) => provider.trust.rating >= minRating);
  res.json(result);
});

export const getProvider = asyncHandler(async (req, res) => {
  const provider = await Provider.findById(req.params.id).populate({ path: 'user', match: { active: true }, select: 'name' });
  if (!provider || !provider.user) return res.status(404).json({ message: 'Professional not found' });
  const [trust, reviews] = await Promise.all([
    Review.aggregate([{ $match: { provider: provider._id, reported: false } }, { $group: { _id: null, rating: { $avg: '$rating' }, reviews: { $sum: 1 } } }]),
    Review.find({ provider: provider._id, reported: false }).populate('customer', 'name').sort('-createdAt').limit(20)
  ]);
  const completedJobs = await ServiceRequest.countDocuments({ provider: provider._id, status: 'completed' });
  res.json({ ...provider.toObject(), trust: { rating: Number((trust[0]?.rating || 0).toFixed(1)), reviews: trust[0]?.reviews || 0, completedJobs }, reviews });
});

export const updateMyProvider = asyncHandler(async (req, res) => {
  const allowed = ['bio', 'skills', 'serviceArea', 'rate', 'rateType', 'experience', 'photoUrl', 'available'];
  const updates = Object.fromEntries(Object.entries(req.body || {}).filter(([key]) => allowed.includes(key)));
  if (typeof updates.skills === 'string') updates.skills = updates.skills.split(',').map((skill) => skill.trim()).filter(Boolean);
  if (Array.isArray(updates.skills) && (updates.skills.length > 20 || updates.skills.some((skill) => skill.length > 60))) {
    return res.status(400).json({ message: 'Add up to 20 skills, with up to 60 characters each' });
  }
  if (updates.available !== undefined && typeof updates.available !== 'boolean') return res.status(400).json({ message: 'Availability must be true or false' });
  const provider = await Provider.findOneAndUpdate({ user: req.user._id }, updates, { new: true, runValidators: true });
  if (!provider) return res.status(404).json({ message: 'Provider profile not found' });
  res.json(provider);
});
