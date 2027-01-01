import mongoose from 'mongoose';

const campSuccessSchema = new mongoose.Schema({
  campId: { type: mongoose.Schema.Types.ObjectId, ref: 'Camp', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  message: { type: String, required: true, trim: true, maxlength: 500 }
}, { timestamps: true });
campSuccessSchema.index({ campId: 1, createdAt: -1 });
export default mongoose.model('CampSuccess', campSuccessSchema);
