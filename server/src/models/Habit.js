import mongoose from 'mongoose';

const habitSchema = new mongoose.Schema({
  ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true, trim: true, maxlength: 100 },
  folder: { type: String, trim: true, maxlength: 80, default: 'General' },
  description: { type: String, trim: true, maxlength: 500, default: '' },
  color: { type: String, match: /^#[0-9a-fA-F]{6}$/, default: '#5483ec' },
  measurable: { type: Boolean, default: false },
  targetMinutes: { type: Number, min: 1, max: 1440, default: 60 },
  archivedAt: { type: Date, default: null }
}, { timestamps: true });
habitSchema.index({ ownerId: 1, archivedAt: 1, name: 1 });
export default mongoose.model('Habit', habitSchema);
