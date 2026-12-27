import mongoose from 'mongoose';

const dailyNoteSchema = new mongoose.Schema({
  ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
  title: { type: String, trim: true, maxlength: 160, default: '' },
  content: { type: String, maxlength: 30000, default: '' }
}, { timestamps: true });
dailyNoteSchema.index({ ownerId: 1, date: -1 });
dailyNoteSchema.index({ ownerId: 1, title: 'text', content: 'text' });
export default mongoose.model('DailyNote', dailyNoteSchema);
