import Provider from '../models/Provider.js';
import Review from '../models/Review.js';
import ServiceRequest from '../models/ServiceRequest.js';
import { asyncHandler } from '../middleware/errorMiddleware.js';

export const createRequest = asyncHandler(async (req, res) => {
  const { providerId, service, description, location, preferredDate } = req.body;
  const provider = await Provider.findOne({ _id: providerId, available: true })
    .populate({ path: 'user', match: { active: true }, select: '_id' });
  if (!provider || !provider.user) return res.status(404).json({ message: 'This professional is not accepting requests' });
  if (!service || !description || !location) return res.status(400).json({ message: 'Service, description, and location are required' });
  if (preferredDate && (!Number.isFinite(Date.parse(preferredDate)) || Date.parse(preferredDate) < new Date(new Date().toDateString()).getTime())) {
    return res.status(400).json({ message: 'Preferred date must be today or later' });
  }
  const request = await ServiceRequest.create({ customer: req.user._id, provider: provider._id, service, description, location, preferredDate });
  res.status(201).json(request);
});

export const listRequests = asyncHandler(async (req, res) => {
  let filter = {};
  if (req.user.role === 'customer') filter = { customer: req.user._id };
  if (req.user.role === 'provider') {
    const providerIds = await Provider.find({ user: req.user._id }).distinct('_id');
    filter = { provider: { $in: providerIds } };
  }
  const requests = await ServiceRequest.find(filter)
    .populate('customer', 'name phone').populate({ path: 'provider', populate: { path: 'user', select: 'name phone' } })
    .sort('-createdAt');
  const reviewedIds = new Set((await Review.find({ request: { $in: requests.map((r) => r._id) } }).distinct('request')).map(String));
  res.json(requests.map((request) => ({ ...request.toObject(), reviewed: reviewedIds.has(String(request._id)) })));
});

export const getRequest = asyncHandler(async (req, res) => {
  const request = await ServiceRequest.findById(req.params.id)
    .populate('customer', 'name phone')
    .populate({ path: 'provider', populate: { path: 'user', select: 'name phone' } });
  if (!request) return res.status(404).json({ message: 'Request not found' });
  const providerIds = req.user.role === 'provider' ? await Provider.find({ user: req.user._id }).distinct('_id') : [];
  const allowed = req.user.role === 'admin'
    || String(request.customer._id) === String(req.user._id)
    || providerIds.some((id) => String(id) === String(request.provider._id));
  if (!allowed) return res.status(403).json({ message: 'You do not have access to this request' });
  res.json(request);
});

export const updateRequest = asyncHandler(async (req, res) => {
  const request = await ServiceRequest.findOne({ _id: req.params.id, customer: req.user._id, status: 'requested' });
  if (!request) return res.status(404).json({ message: 'An editable request was not found' });
  const { service, description, location, preferredDate } = req.body || {};
  if (service !== undefined) request.service = service;
  if (description !== undefined) request.description = description;
  if (location !== undefined) request.location = location;
  if (preferredDate !== undefined) {
    if (preferredDate && (!Number.isFinite(Date.parse(preferredDate)) || Date.parse(preferredDate) < new Date(new Date().toDateString()).getTime())) {
      return res.status(400).json({ message: 'Preferred date must be today or later' });
    }
    request.preferredDate = preferredDate || undefined;
  }
  await request.save();
  res.json(request);
});

export const deleteRequest = asyncHandler(async (req, res) => {
  const request = await ServiceRequest.findOneAndDelete({ _id: req.params.id, customer: req.user._id, status: 'requested' });
  if (!request) return res.status(404).json({ message: 'Only your unaccepted requests can be cancelled' });
  res.status(204).end();
});

export const updateRequestStatus = asyncHandler(async (req, res) => {
  const request = await ServiceRequest.findById(req.params.id);
  if (!request) return res.status(404).json({ message: 'Request not found' });
  const provider = await Provider.findOne({ user: req.user._id });
  if (req.user.role !== 'admin' && (!provider || String(request.provider) !== String(provider._id))) {
    return res.status(403).json({ message: 'Only the assigned professional can update this request' });
  }
  const nextStatus = req.body.status;
  const allowed = { requested: ['accepted', 'rejected'], accepted: ['completed'] };
  if (!allowed[request.status]?.includes(nextStatus)) {
    return res.status(400).json({ message: 'That status change is not allowed' });
  }
  request.status = nextStatus;
  await request.save();
  res.json(request);
});
