import mongoose from 'mongoose';

const campMemberSchema = new mongoose.Schema({
  campId: { type: mongoose.Schema.Types.ObjectId, ref: 'Camp', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  joinedAt: { type: Date, default: Date.now }
});
campMemberSchema.index({ campId: 1, userId: 1 }, { unique: true });
export default mongoose.model('CampMember', campMemberSchema);
