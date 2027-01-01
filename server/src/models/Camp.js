import mongoose from 'mongoose';

const campSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 70 },
  category: { type: String, required: true, trim: true, maxlength: 50 },
  description: { type: String, required: true, trim: true, maxlength: 500 },
  durationDays: { type: Number, required: true, min: 1, max: 365 },
  cadence: { type: String, enum: ['Daily', 'Weekdays', 'Weekly'], default: 'Daily' },
  active: { type: Boolean, default: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });
campSchema.index({ active: 1, createdAt: -1 });
export default mongoose.model('Camp', campSchema);
