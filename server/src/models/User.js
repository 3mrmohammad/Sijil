import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, lowercase: true, trim: true, maxlength: 254 },
  name: { type: String, required: true, trim: true, maxlength: 100 },
  passwordHash: { type: String, default: '' },
  googleSub: { type: String },
  emailVerifiedAt: { type: Date, default: null },
  verificationTokenHash: { type: String, default: '' },
  verificationExpiresAt: { type: Date, default: null },
  resetTokenHash: { type: String, default: '' },
  resetExpiresAt: { type: Date, default: null },
  settings: { theme: { type: String, enum: ['light', 'dark'], default: 'light' }, currency: { type: String, default: 'EGP' }, language: { type: String, enum: ['en', 'ar'], default: 'en' }, fontFamily: { type: String, enum: ['Nunito', 'Roboto', 'Cairo'], default: 'Nunito' }, primaryColor: { type: String, match: /^#[\da-fA-F]{6}$/, default: '#5583e8' } }
}, { timestamps: true });
userSchema.index({ email: 1 }, { unique: true });
userSchema.index({ googleSub: 1 }, { unique: true, sparse: true });
export default mongoose.model('User', userSchema);
