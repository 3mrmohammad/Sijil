import 'dotenv/config';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Category from '../models/Category.js';
import Transaction from '../models/Transaction.js';

const legacyOwnerId = process.env.LEGACY_OWNER_ID;
const email = String(process.env.TARGET_USER_EMAIL || '').trim().toLowerCase();
if (!legacyOwnerId || !email) throw new Error('Set LEGACY_OWNER_ID and TARGET_USER_EMAIL before running this migration.');
await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/personal_life_finance');
try {
  const user = await User.findOne({ email, emailVerifiedAt: { $ne: null } }).select('_id email');
  if (!user) throw new Error(`No verified account found for ${email}.`);
  const oldCategories = await Category.collection.find({ ownerId: legacyOwnerId }).toArray();
  const conflicts = [];
  for (const category of oldCategories) {
    if (await Category.collection.findOne({ ownerId: user._id, name: category.name })) conflicts.push(category.name);
  }
  if (conflicts.length) throw new Error(`Migration stopped before changing data: target account already has these category names: ${[...new Set(conflicts)].join(', ')}. Rename one side and retry.`);
  const transactionResult = await Transaction.collection.updateMany({ ownerId: legacyOwnerId }, { $set: { ownerId: user._id } });
  const categoryResult = await Category.collection.updateMany({ ownerId: legacyOwnerId }, { $set: { ownerId: user._id } });
  console.log(`Assigned ${transactionResult.modifiedCount} transactions and ${categoryResult.modifiedCount} categories to ${user.email}.`);
} finally {
  await mongoose.disconnect();
}
