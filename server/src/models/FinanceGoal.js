import mongoose from 'mongoose';

const financeGoalSchema = new mongoose.Schema({
  ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true, trim: true, maxlength: 100 },
  targetAmount: { type: Number, required: true, min: 1 },
  savedAmount: { type: Number, required: true, min: 0, default: 0 },
  targetDate: { type: String, default: '' }
}, { timestamps: true });

financeGoalSchema.index({ ownerId: 1, createdAt: -1 });
export default mongoose.model('FinanceGoal', financeGoalSchema);
