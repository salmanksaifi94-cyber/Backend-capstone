import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema({
  request: { type: mongoose.Schema.Types.ObjectId, ref: 'ServiceRequest', required: true, unique: true },
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  provider: { type: mongoose.Schema.Types.ObjectId, ref: 'Provider', required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, trim: true, maxlength: 1000, default: '' },
  reported: { type: Boolean, default: false },
  reportReason: { type: String, trim: true, maxlength: 300, default: '' }
}, { timestamps: true });

export default mongoose.model('Review', reviewSchema);
