import mongoose from 'mongoose';

const healthProfileSchema = new mongoose.Schema({
  ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  startingWeightKg: { type: Number, required: true, min: 1, max: 500 },
  targetWeightKg: { type: Number, required: true, min: 1, max: 500 },
  goalStartDate: { type: String, required: true }
}, { timestamps: true });

export default mongoose.model('HealthProfile', healthProfileSchema);
