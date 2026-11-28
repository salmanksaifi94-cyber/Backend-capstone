import mongoose from 'mongoose';

const providerSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  bio: { type: String, trim: true, maxlength: 1000, default: '' },
  skills: [{ type: String, trim: true }],
  serviceArea: { type: String, trim: true, maxlength: 120, default: '' },
  rate: { type: Number, min: 0, default: 0 },
  rateType: { type: String, enum: ['hourly', 'fixed'], default: 'hourly' },
  experience: { type: Number, min: 0, default: 0 },
  photoUrl: { type: String, default: '', validate: { validator: (value) => !value || /^https?:\/\/\S+$/i.test(value), message: 'Photo URL must use http or https' } },
  available: { type: Boolean, default: true }
}, { timestamps: true });

export default mongoose.model('Provider', providerSchema);
