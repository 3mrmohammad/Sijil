import mongoose from 'mongoose';

const healthLogSchema = new mongoose.Schema({
  ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  date: { type: String, required: true },
  weightKg: { type: Number, min: 1, max: 500 },
  calories: { type: Number, min: 0, max: 20000 },
  photoData: { type: String, maxlength: 700000 }
}, { timestamps: true });

healthLogSchema.index({ ownerId: 1, date: 1 }, { unique: true });
export default mongoose.model('HealthLog', healthLogSchema);
