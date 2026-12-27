import mongoose from 'mongoose';

const habitEntrySchema = new mongoose.Schema({
  ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  habitId: { type: mongoose.Schema.Types.ObjectId, ref: 'Habit', required: true },
  date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
  status: { type: String, enum: ['completed', 'missed', 'skipped', 'partial', 'not-recorded'], required: true },
  note: { type: String, maxlength: 2000, default: '' },
  minutes: { type: Number, min: 0, max: 1440, default: 0 },
  source: { type: String, enum: ['manual', 'import'], default: 'manual' }
}, { timestamps: true });
habitEntrySchema.index({ ownerId: 1, habitId: 1, date: 1 }, { unique: true });
export default mongoose.model('HabitEntry', habitEntrySchema);
