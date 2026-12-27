import mongoose from 'mongoose';

const transactionSchema = new mongoose.Schema({
  ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  type: { type: String, enum: ['income', 'expense'], required: true },
  amount: { type: Number, required: true, min: 1 }, // integer piastres
  title: { type: String, required: true, trim: true, maxlength: 120 },
  categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', default: null },
  source: { type: String, trim: true, maxlength: 120, default: '' },
  date: { type: Date, required: true, index: true },
  description: { type: String, trim: true, maxlength: 1000, default: '' }
}, { timestamps: true });

transactionSchema.index({ ownerId: 1, date: -1 });
export default mongoose.model('Transaction', transactionSchema);
