import mongoose from 'mongoose';

const goldAssetSchema = new mongoose.Schema({
  ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  grams: { type: Number, required: true, min: 0.001, max: 100000 },
  karat: { type: Number, required: true, enum: [24, 22, 21, 18, 14, 12, 10, 9] },
  purchaseDate: { type: String, match: /^\d{4}-\d{2}-\d{2}$/ },
  purchaseTime: { type: String, match: /^(?:[01]\d|2[0-3]):[0-5]\d$/ },
  purchasePriceEgp: { type: Number, min: 0.01, max: 100000000 }
}, { timestamps: true });

goldAssetSchema.index({ ownerId: 1, createdAt: -1 });
export default mongoose.model('GoldAsset', goldAssetSchema);
