import mongoose from 'mongoose';

const campCheckInSchema = new mongoose.Schema({
  campId: { type: mongoose.Schema.Types.ObjectId, ref: 'Camp', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
  createdAt: { type: Date, default: Date.now }
});
campCheckInSchema.index({ campId: 1, userId: 1, date: 1 }, { unique: true });
export default mongoose.model('CampCheckIn', campCheckInSchema);
