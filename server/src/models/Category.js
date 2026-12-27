import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema({
  ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  name: { type: String, required: true, trim: true, maxlength: 60 }
}, { timestamps: true });
categorySchema.index({ ownerId: 1, name: 1 }, { unique: true });
export default mongoose.model('Category', categorySchema);
