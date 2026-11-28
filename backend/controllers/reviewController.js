import Provider from '../models/Provider.js';
import Review from '../models/Review.js';
import ServiceRequest from '../models/ServiceRequest.js';
import { asyncHandler } from '../middleware/errorMiddleware.js';

export const createReview = asyncHandler(async (req, res) => {
  const { requestId, rating, comment = '' } = req.body;
  if (!Number.isInteger(Number(rating)) || Number(rating) < 1 || Number(rating) > 5) {
    return res.status(400).json({ message: 'Rating must be between 1 and 5' });
  }
  const request = await ServiceRequest.findOne({ _id: requestId, customer: req.user._id, status: 'completed' });
  if (!request) return res.status(404).json({ message: 'A completed job from your account is required to leave a review' });
  const review = await Review.create({ request: request._id, customer: req.user._id, provider: request.provider, rating: Number(rating), comment });
  res.status(201).json(review);
});

export const providerReviews = asyncHandler(async (req, res) => {
  const provider = await Provider.findById(req.params.providerId);
  if (!provider) return res.status(404).json({ message: 'Professional not found' });
  res.json(await Review.find({ provider: provider._id, reported: false }).populate('customer', 'name').sort('-createdAt'));
});

export const featuredReviews = asyncHandler(async (_req, res) => {
  const reviews = await Review.find({ reported: false, comment: { $ne: '' } })
    .populate('customer', 'name').populate({ path: 'provider', populate: { path: 'user', select: 'name' } })
    .sort('-createdAt').limit(3);
  res.json(reviews);
});

export const myReviews = asyncHandler(async (req, res) => {
  res.json(await Review.find({ customer: req.user._id })
    .populate({ path: 'provider', populate: { path: 'user', select: 'name' } })
    .sort('-createdAt'));
});

export const reportReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) return res.status(404).json({ message: 'Review not found' });
  review.reported = true;
  review.reportReason = String(req.body.reason || 'Reported by customer').slice(0, 300);
  await review.save();
  res.json({ message: 'Review sent to FixNear for review' });
});

export const listReportedReviews = asyncHandler(async (_req, res) => {
  res.json(await Review.find({ reported: true })
    .populate('customer', 'name email').populate({ path: 'provider', populate: { path: 'user', select: 'name' } })
    .sort('-updatedAt').limit(200));
});

export const resolveReport = asyncHandler(async (req, res) => {
  if (!['remove', 'dismiss'].includes(req.body.action)) return res.status(400).json({ message: 'Action must be remove or dismiss' });
  const review = await Review.findById(req.params.id);
  if (!review) return res.status(404).json({ message: 'Review not found' });
  if (req.body.action === 'remove') await review.deleteOne();
  else {
    review.reported = false;
    review.reportReason = '';
    await review.save();
  }
  res.json({ message: req.body.action === 'remove' ? 'Review removed' : 'Report dismissed' });
});
