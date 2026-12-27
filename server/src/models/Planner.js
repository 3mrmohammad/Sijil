import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema({
  id: { type: String, required: true },
  text: { type: String, required: true, maxlength: 300 },
  day: { type: String, default: '' },
  done: { type: Boolean, default: false }
}, { _id: false });

const plannerSchema = new mongoose.Schema({
  ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  period: { type: String, enum: ['week', 'month', 'quarter', 'year'], required: true },
  key: { type: String, required: true, maxlength: 20 },
  title: { type: String, maxlength: 160, default: '' },
  focus: { type: String, maxlength: 10000, default: '' },
  tasks: { type: [taskSchema], default: [] }
}, { timestamps: true });
plannerSchema.index({ ownerId: 1, period: 1, key: 1 }, { unique: true });
export default mongoose.model('Planner', plannerSchema);
