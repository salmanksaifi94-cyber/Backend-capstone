import mongoose from 'mongoose';

const requestSchema = new mongoose.Schema({
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  provider: { type: mongoose.Schema.Types.ObjectId, ref: 'Provider', required: true },
  service: { type: String, required: true, trim: true, maxlength: 80 },
  description: { type: String, required: true, trim: true, maxlength: 1500 },
  location: { type: String, required: true, trim: true, maxlength: 200 },
  preferredDate: { type: Date },
  status: { type: String, enum: ['requested', 'accepted', 'rejected', 'completed'], default: 'requested' }
}, { timestamps: true });

export default mongoose.model('ServiceRequest', requestSchema);
