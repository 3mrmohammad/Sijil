import { Router } from 'express';
import mongoose from 'mongoose';
import Transaction from '../models/Transaction.js';
import Category from '../models/Category.js';
import { analyticsFor, summaryFor } from '../services/finance.js';
import auth from './auth.js';
import { requireAuth, requireCsrf } from '../middleware/auth.js';
import Habit from '../models/Habit.js';
import HabitEntry from '../models/HabitEntry.js';
import DailyNote from '../models/DailyNote.js';
import Planner from '../models/Planner.js';
import User from '../models/User.js';
import HealthProfile from '../models/HealthProfile.js';
import HealthLog from '../models/HealthLog.js';
import FinanceGoal from '../models/FinanceGoal.js';
import GoldAsset from '../models/GoldAsset.js';
import Camp from '../models/Camp.js';
import CampMember from '../models/CampMember.js';
import CampCheckIn from '../models/CampCheckIn.js';
import CampSuccess from '../models/CampSuccess.js';
import { commitLoopHistory, previewLoopHistory } from '../services/loopHistory.js';
import { getGoldPortfolioPerformance, getGoldPriceSnapshot, getGoldPurchaseQuote, isFutureGoldPurchaseDate } from '../services/goldPrice.js';

const router = Router();
router.use('/auth', auth);
router.use(requireAuth, requireCsrf);
const ownerId = (req) => req.userId;
const badRequest = (message) => Object.assign(new Error(message), { status: 400 });
const validId = (id) => mongoose.isValidObjectId(id);
const validDate = (value) => !value || (/^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00.000Z`)) && new Date(`${value}T00:00:00.000Z`).toISOString().slice(0, 10) === value);
const validateRange = (startDate, endDate) => {
  if (!validDate(startDate) || !validDate(endDate)) throw badRequest('Dates must use the YYYY-MM-DD format.');
  if (startDate && endDate && startDate > endDate) throw badRequest('Start date must be on or before end date.');
};
const campAdminEmails = () => String(process.env.CAMP_ADMIN_EMAILS || '').split(',').map((email) => email.trim().toLowerCase()).filter(Boolean);
const isCampAdmin = async (req) => {
  const emails = campAdminEmails();
  return emails.length > 0 && Boolean(await User.exists({ _id: ownerId(req), email: { $in: emails } }));
};
const requireCampAdmin = async (req, res, next) => {
  try {
    if (!await isCampAdmin(req)) return res.status(403).json({ error: 'Camp management is only available to configured Sijil management accounts.' });
    next();
  } catch (error) { next(error); }
};
const requireCampMember = async (req, res, next) => {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ error: 'Invalid camp ID.' });
    if (!await CampMember.exists({ campId: req.params.id, userId: ownerId(req) })) return res.status(403).json({ error: 'Join this camp to view and share its success stories.' });
    next();
  } catch (error) { next(error); }
};

router.get('/health', (_req, res) => res.json({ ok: true }));
router.get('/camps', async (req, res) => {
  const isAdmin = await isCampAdmin(req);
  const camps = await Camp.find(isAdmin ? {} : { active: true }).sort({ createdAt: -1 }).lean();
  const ids = camps.map((camp) => camp._id);
  const todayDate = new Date().toISOString().slice(0, 10);
  const [members, checkins] = await Promise.all([
    CampMember.find({ campId: { $in: ids } }).select('campId userId').lean(),
    CampCheckIn.find({ campId: { $in: ids }, userId: ownerId(req), date: todayDate }).select('campId').lean()
  ]);
  const memberCounts = new Map();
  const joinedIds = new Set();
  for (const member of members) {
    const id = String(member.campId);
    memberCounts.set(id, (memberCounts.get(id) || 0) + 1);
    if (String(member.userId) === String(ownerId(req))) joinedIds.add(id);
  }
  const checkedIds = new Set(checkins.map((checkin) => String(checkin.campId)));
  res.json({ isAdmin, camps: camps.map((camp) => ({ ...camp, memberCount: memberCounts.get(String(camp._id)) || 0, joined: joinedIds.has(String(camp._id)), checkedToday: checkedIds.has(String(camp._id)) })) });
});
router.post('/camps', requireCampAdmin, async (req, res) => {
  const title = String(req.body.title || '').trim();
  const category = String(req.body.category || '').trim();
  const description = String(req.body.description || '').trim();
  const durationDays = Number(req.body.durationDays);
  const cadence = req.body.cadence || 'Daily';
  if (!title || title.length > 70 || !category || category.length > 50 || !description || description.length > 500) throw badRequest('Enter a camp title, category, and description within the listed limits.');
  if (!Number.isInteger(durationDays) || durationDays < 1 || durationDays > 365) throw badRequest('Camp length must be between 1 and 365 days.');
  if (!['Daily', 'Weekdays', 'Weekly'].includes(cadence)) throw badRequest('Choose a valid check-in rhythm.');
  res.status(201).json(await Camp.create({ title, category, description, durationDays, cadence, createdBy: ownerId(req) }));
});
router.put('/camps/:id', requireCampAdmin, async (req, res) => {
  if (!validId(req.params.id)) throw badRequest('Invalid camp ID.');
  const camp = await Camp.findById(req.params.id);
  if (!camp) return res.status(404).json({ error: 'Camp not found.' });
  if (req.body.title !== undefined) {
    const title = String(req.body.title).trim();
    if (!title || title.length > 70) throw badRequest('Camp title must be 1 to 70 characters.');
    camp.title = title;
  }
  if (req.body.category !== undefined) {
    const category = String(req.body.category).trim();
    if (!category || category.length > 50) throw badRequest('Camp category must be 1 to 50 characters.');
    camp.category = category;
  }
  if (req.body.description !== undefined) {
    const description = String(req.body.description).trim();
    if (!description || description.length > 500) throw badRequest('Camp description must be 1 to 500 characters.');
    camp.description = description;
  }
  if (req.body.durationDays !== undefined) {
    if (!Number.isInteger(req.body.durationDays) || req.body.durationDays < 1 || req.body.durationDays > 365) throw badRequest('Camp length must be between 1 and 365 days.');
    camp.durationDays = req.body.durationDays;
  }
  if (req.body.cadence !== undefined) {
    if (!['Daily', 'Weekdays', 'Weekly'].includes(req.body.cadence)) throw badRequest('Choose a valid check-in rhythm.');
    camp.cadence = req.body.cadence;
  }
  if (req.body.active !== undefined) {
    if (typeof req.body.active !== 'boolean') throw badRequest('Camp active status must be true or false.');
    camp.active = req.body.active;
  }
  await camp.save(); res.json(camp);
});
router.post('/camps/:id/join', async (req, res) => {
  if (!validId(req.params.id)) throw badRequest('Invalid camp ID.');
  if (!await Camp.exists({ _id: req.params.id, active: true })) return res.status(404).json({ error: 'This camp is not available.' });
  try { await CampMember.updateOne({ campId: req.params.id, userId: ownerId(req) }, { $setOnInsert: { joinedAt: new Date() } }, { upsert: true }); }
  catch (error) { if (error.code !== 11000) throw error; }
  res.json({ joined: true });
});
router.post('/camps/:id/check-in', async (req, res) => {
  if (!validId(req.params.id)) throw badRequest('Invalid camp ID.');
  if (!await CampMember.exists({ campId: req.params.id, userId: ownerId(req) })) return res.status(403).json({ error: 'Join this camp before checking in.' });
  const date = new Date().toISOString().slice(0, 10);
  try { await CampCheckIn.create({ campId: req.params.id, userId: ownerId(req), date }); }
  catch (error) { if (error.code !== 11000) throw error; }
  res.json({ checkedToday: true, date });
});
router.get('/camps/:id/successes', requireCampMember, async (req, res) => {
  res.json(await CampSuccess.find({ campId: req.params.id }).sort({ createdAt: -1 }).limit(100).populate('userId', 'name').lean());
});
router.post('/camps/:id/successes', requireCampMember, async (req, res) => {
  const message = String(req.body.message || '').trim();
  if (!message || message.length > 500) throw badRequest('Write a success update between 1 and 500 characters.');
  const success = await CampSuccess.create({ campId: req.params.id, userId: ownerId(req), message });
  res.status(201).json(await success.populate('userId', 'name'));
});
router.get('/settings', async (req, res) => {
  const user = await User.findById(ownerId(req)).select('settings').lean();
  if (!user) return res.status(404).json({ error: 'Account not found.' });
  res.json(user.settings);
});
router.put('/settings', async (req, res) => {
  if (req.body.theme && !['light', 'dark'].includes(req.body.theme)) throw badRequest('Theme must be light or dark.');
  if (req.body.currency && !/^[A-Z]{3}$/.test(req.body.currency)) throw badRequest('Currency must be a three-letter code.');
  if (req.body.language && !['en', 'ar'].includes(req.body.language)) throw badRequest('Language must be English or Arabic.');
  if (req.body.fontFamily && !['Nunito', 'Roboto', 'Cairo'].includes(req.body.fontFamily)) throw badRequest('Font must be Nunito, Roboto, or Cairo.');
  if (Object.prototype.hasOwnProperty.call(req.body, 'primaryColor') && (typeof req.body.primaryColor !== 'string' || !/^#[\da-fA-F]{6}$/.test(req.body.primaryColor))) throw badRequest('Primary color must be a six-digit hex color.');
  const update = {};
  if (req.body.theme) update['settings.theme'] = req.body.theme;
  if (req.body.currency) update['settings.currency'] = req.body.currency;
  if (req.body.language) update['settings.language'] = req.body.language;
  if (req.body.fontFamily) update['settings.fontFamily'] = req.body.fontFamily;
  if (req.body.primaryColor) update['settings.primaryColor'] = req.body.primaryColor.toLowerCase();
  const user = await User.findByIdAndUpdate(ownerId(req), { $set: update }, { new: true }).select('settings');
  res.json(user.settings);
});

router.get('/categories', async (req, res) => {
  res.json(await Category.find({ ownerId: ownerId(req) }).sort({ name: 1 }).lean());
});
router.post('/categories', async (req, res) => {
  const name = String(req.body.name || '').trim();
  if (!name || name.length > 60) throw badRequest('Category name must be 1 to 60 characters.');
  res.status(201).json(await Category.create({ ownerId: ownerId(req), name }));
});
router.put('/categories/:id', async (req, res) => {
  if (!validId(req.params.id)) throw badRequest('Invalid category ID.');
  const name = String(req.body.name || '').trim();
  if (!name || name.length > 60) throw badRequest('Category name must be 1 to 60 characters.');
  const category = await Category.findOneAndUpdate({ _id: req.params.id, ownerId: ownerId(req) }, { name }, { new: true, runValidators: true });
  if (!category) return res.status(404).json({ error: 'Category not found.' });
  res.json(category);
});
router.delete('/categories/:id', async (req, res) => {
  if (!validId(req.params.id)) throw badRequest('Invalid category ID.');
  const category = await Category.findOne({ _id: req.params.id, ownerId: ownerId(req) });
  if (!category) return res.status(404).json({ error: 'Category not found.' });
  if (await Transaction.exists({ ownerId: ownerId(req), categoryId: category._id })) {
    throw Object.assign(new Error('This category is used by an expense. Reassign or delete those expenses first.'), { status: 409 });
  }
  await category.deleteOne();
  res.status(204).end();
});

router.get('/transactions', async (req, res) => {
  const { startDate, endDate, type, categoryId, search, sort = 'newest', page = '1', limit = '20' } = req.query;
  validateRange(startDate, endDate);
  if (type && !['income', 'expense'].includes(type)) throw badRequest('Type must be income or expense.');
  if (!['newest', 'oldest'].includes(sort)) throw badRequest('Sort must be newest or oldest.');
  if (categoryId && !validId(categoryId)) throw badRequest('Invalid category ID.');
  const safePage = Math.max(1, Number.parseInt(page, 10) || 1);
  const safeLimit = Math.min(100, Math.max(1, Number.parseInt(limit, 10) || 20));
  const query = { ownerId: ownerId(req) };
  if (startDate || endDate) query.date = {};
  if (startDate) query.date.$gte = new Date(`${startDate}T00:00:00.000Z`);
  if (endDate) query.date.$lte = new Date(`${endDate}T23:59:59.999Z`);
  if (type) query.type = type;
  if (categoryId) query.categoryId = categoryId;
  if (search?.trim()) {
    const escapedSearch = search.trim().slice(0, 80).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const expression = { $regex: escapedSearch, $options: 'i' };
    query.$or = [{ title: expression }, { description: expression }, { source: expression }];
  }
  const [items, total] = await Promise.all([
    Transaction.find(query).populate('categoryId', 'name').sort({ date: sort === 'oldest' ? 1 : -1, createdAt: -1 }).skip((safePage - 1) * safeLimit).limit(safeLimit).lean(),
    Transaction.countDocuments(query)
  ]);
  res.json({ items, total, page: safePage, pages: Math.max(1, Math.ceil(total / safeLimit)) });
});
router.post('/transactions', async (req, res) => {
  const { type, amount, title, categoryId, source, date, description } = req.body;
  const cents = Number(amount);
  if (!['income', 'expense'].includes(type)) throw badRequest('Choose income or expense.');
  if (!Number.isFinite(cents) || cents <= 0 || Math.round(cents * 100) > Number.MAX_SAFE_INTEGER) throw badRequest('Amount must be greater than zero.');
  if (!String(title || '').trim() || String(title).trim().length > 120) throw badRequest('Title must be 1 to 120 characters.');
  if (type === 'income' && !String(source || '').trim()) throw badRequest('Income source is required.');
  if (!validDate(date)) throw badRequest('Enter a valid date.');
  if (type === 'expense') {
    if (!categoryId || !validId(categoryId) || !await Category.exists({ _id: categoryId, ownerId: ownerId(req) })) throw badRequest('Choose one of your expense categories.');
  }
  const transaction = await Transaction.create({ ownerId: ownerId(req), type, amount: Math.round(cents * 100), title: String(title).trim(), categoryId: type === 'expense' ? categoryId : null, source: type === 'income' ? String(source || '').trim().slice(0, 120) : '', date: new Date(`${date}T12:00:00.000Z`), description: String(description || '').trim().slice(0, 1000) });
  res.status(201).json(await transaction.populate('categoryId', 'name'));
});
router.get('/transactions/:id', async (req, res) => {
  if (!validId(req.params.id)) throw badRequest('Invalid transaction ID.');
  const transaction = await Transaction.findOne({ _id: req.params.id, ownerId: ownerId(req) }).populate('categoryId', 'name');
  if (!transaction) return res.status(404).json({ error: 'Transaction not found.' });
  res.json(transaction);
});
router.put('/transactions/:id', async (req, res) => {
  if (!validId(req.params.id)) throw badRequest('Invalid transaction ID.');
  const current = await Transaction.findOne({ _id: req.params.id, ownerId: ownerId(req) });
  if (!current) return res.status(404).json({ error: 'Transaction not found.' });
  const merged = { ...current.toObject(), ...req.body };
  const cents = Number(merged.amount);
  if (!['income', 'expense'].includes(merged.type) || !Number.isFinite(cents) || cents <= 0 || Math.round(cents * 100) > Number.MAX_SAFE_INTEGER) throw badRequest('Choose a valid type and amount greater than zero.');
  if (!String(merged.title || '').trim() || String(merged.title).trim().length > 120 || !validDate(merged.date)) throw badRequest('Enter a valid title and date.');
  if (merged.type === 'income' && !String(merged.source || '').trim()) throw badRequest('Income source is required.');
  if (merged.type === 'expense' && (!validId(merged.categoryId) || !await Category.exists({ _id: merged.categoryId, ownerId: ownerId(req) }))) throw badRequest('Choose one of your expense categories.');
  current.type = merged.type; current.amount = Math.round(cents * 100); current.title = String(merged.title).trim();
  current.categoryId = merged.type === 'expense' ? merged.categoryId : null;
  current.source = merged.type === 'income' ? String(merged.source || '').trim().slice(0, 120) : '';
  current.date = new Date(`${String(merged.date).slice(0, 10)}T12:00:00.000Z`);
  current.description = String(merged.description || '').trim().slice(0, 1000);
  await current.save();
  res.json(await current.populate('categoryId', 'name'));
});
router.delete('/transactions/:id', async (req, res) => {
  if (!validId(req.params.id)) throw badRequest('Invalid transaction ID.');
  const result = await Transaction.deleteOne({ _id: req.params.id, ownerId: ownerId(req) });
  if (!result.deletedCount) return res.status(404).json({ error: 'Transaction not found.' });
  res.status(204).end();
});
router.get('/finance/summary', async (req, res) => {
  validateRange(req.query.startDate, req.query.endDate);
  res.json(await summaryFor(ownerId(req), req.query.startDate, req.query.endDate));
});
router.get('/finance/analytics', async (req, res) => {
  validateRange(req.query.startDate, req.query.endDate);
  res.json(await analyticsFor(ownerId(req), req.query.startDate, req.query.endDate));
});

const validDay = (value) => typeof value === 'string' && validDate(value) && value.length === 10;
const goalAmount = (value, allowZero = false) => {
  const amount = Number(value);
  const cents = Math.round(amount * 100);
  if (!Number.isFinite(amount) || amount < (allowZero ? 0 : 0.01) || !Number.isSafeInteger(cents)) throw badRequest(allowZero ? 'Saved amount must be zero or more.' : 'Goal amount must be greater than zero.');
  return cents;
};
const validGoldKarat = (value) => [24, 22, 21, 18, 14, 12, 10, 9].includes(Number(value));
const validGoldPurchaseTime = (value) => /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value);
const goldPurchasePrice = (value) => {
  if (value === undefined || value === null || value === '') return null;
  const price = Number(value);
  if (!Number.isFinite(price) || price < 0.01 || price > 100000000) {
    throw badRequest('Purchase price per gram must be between EGP 0.01 and EGP 100,000,000.');
  }
  return price;
};
const goldPurchaseDetails = (body) => {
  const date = String(body.purchaseDate || '');
  const time = String(body.purchaseTime || '');
  const priceEgp = goldPurchasePrice(body.purchasePriceEgp);
  if (date && !validDay(date)) throw badRequest('Choose a valid purchase date.');
  if (date && isFutureGoldPurchaseDate(date)) throw badRequest('Purchase date cannot be in the future.');
  if (time && !validGoldPurchaseTime(time)) throw badRequest('Choose a valid purchase time.');
  if (!date && (time || priceEgp !== null)) throw badRequest('A purchase date is required for purchase time and price.');
  if (date && priceEgp !== null && !time) throw badRequest('Purchase time is required when recording the actual purchase price.');
  return { date, time, priceEgp };
};
const goldGrams = (value) => {
  const grams = Number(value);
  if (!Number.isFinite(grams) || grams < 0.001 || grams > 100000) throw badRequest('Gold weight must be between 0.001 and 100,000 grams.');
  return grams;
};
router.get('/finance/goals', async (req, res) => {
  res.json(await FinanceGoal.find({ ownerId: ownerId(req) }).sort({ createdAt: -1 }).lean());
});
router.post('/finance/goals', async (req, res) => {
  const title = String(req.body.title || '').trim();
  const targetAmount = goalAmount(req.body.targetAmount);
  const savedAmount = req.body.savedAmount === undefined ? 0 : goalAmount(req.body.savedAmount, true);
  const targetDate = String(req.body.targetDate || '');
  if (!title || title.length > 100) throw badRequest('Goal name must be 1 to 100 characters.');
  if (targetDate && !validDay(targetDate)) throw badRequest('Goal date must use YYYY-MM-DD.');
  res.status(201).json(await FinanceGoal.create({ ownerId: ownerId(req), title, targetAmount, savedAmount, targetDate }));
});
router.put('/finance/goals/:id', async (req, res) => {
  if (!validId(req.params.id)) throw badRequest('Invalid goal ID.');
  const title = String(req.body.title || '').trim();
  const targetAmount = goalAmount(req.body.targetAmount);
  const savedAmount = goalAmount(req.body.savedAmount, true);
  const targetDate = String(req.body.targetDate || '');
  if (!title || title.length > 100) throw badRequest('Goal name must be 1 to 100 characters.');
  if (targetDate && !validDay(targetDate)) throw badRequest('Goal date must use YYYY-MM-DD.');
  const goal = await FinanceGoal.findOneAndUpdate(
    { _id: req.params.id, ownerId: ownerId(req) },
    { $set: { title, targetAmount, savedAmount, targetDate } },
    { new: true, runValidators: true }
  );
  if (!goal) return res.status(404).json({ error: 'Financial goal not found.' });
  res.json(goal);
});
router.post('/finance/goals/:id/contributions', async (req, res) => {
  if (!validId(req.params.id)) throw badRequest('Invalid goal ID.');
  const amount = goalAmount(req.body.amount);
  const goal = await FinanceGoal.findOneAndUpdate(
    { _id: req.params.id, ownerId: ownerId(req) },
    { $inc: { savedAmount: amount } },
    { new: true, runValidators: true }
  );
  if (!goal) return res.status(404).json({ error: 'Financial goal not found.' });
  res.json(goal);
});
router.delete('/finance/goals/:id', async (req, res) => {
  if (!validId(req.params.id)) throw badRequest('Invalid goal ID.');
  const result = await FinanceGoal.deleteOne({ _id: req.params.id, ownerId: ownerId(req) });
  if (!result.deletedCount) return res.status(404).json({ error: 'Financial goal not found.' });
  res.status(204).end();
});
router.get('/assets/gold', async (req, res) => {
  res.json(await GoldAsset.find({ ownerId: ownerId(req) }).sort({ createdAt: -1 }).lean());
});
router.get('/assets/gold/price', async (_req, res) => {
  res.json(await getGoldPriceSnapshot());
});
router.get('/assets/gold/purchase-price', async (req, res) => {
  const date = String(req.query.date || '');
  const karat = Number(req.query.karat);
  if (!validDay(date)) throw badRequest('Choose a valid purchase date.');
  if (!validGoldKarat(karat)) throw badRequest('Choose a supported gold purity.');
  res.json(await getGoldPurchaseQuote(date, karat));
});
router.get('/assets/gold/performance', async (req, res) => {
  const period = String(req.query.period || '7days');
  if (!['7days', '30days', '90days', 'year'].includes(period)) throw badRequest('Choose a supported gold performance period.');
  const assets = await GoldAsset.find({ ownerId: ownerId(req) }).select('grams karat purchasePriceEgp').lean();
  res.json(await getGoldPortfolioPerformance(assets, period));
});
router.post('/assets/gold', async (req, res) => {
  const grams = goldGrams(req.body.grams);
  const karat = Number(req.body.karat);
  const { date: purchaseDate, time: purchaseTime, priceEgp } = goldPurchaseDetails(req.body);
  if (!validGoldKarat(karat)) throw badRequest('Choose a supported gold purity.');
  const purchaseQuote = purchaseDate && priceEgp === null ? await getGoldPurchaseQuote(purchaseDate, karat) : null;
  res.status(201).json(await GoldAsset.create({
    ownerId: ownerId(req),
    grams,
    karat,
    ...(purchaseDate ? {
      purchaseDate,
      ...(purchaseTime ? { purchaseTime } : {}),
      purchasePriceEgp: priceEgp ?? purchaseQuote.buyEgp
    } : {})
  }));
});
router.put('/assets/gold/:id', async (req, res) => {
  if (!validId(req.params.id)) throw badRequest('Invalid gold asset ID.');
  const grams = goldGrams(req.body.grams);
  const karat = Number(req.body.karat);
  const hasPurchaseDetails = ['purchaseDate', 'purchaseTime', 'purchasePriceEgp'].some((key) => Object.prototype.hasOwnProperty.call(req.body, key));
  const { date: purchaseDate, time: purchaseTime, priceEgp } = goldPurchaseDetails(req.body);
  if (!validGoldKarat(karat)) throw badRequest('Choose a supported gold purity.');
  const purchaseQuote = hasPurchaseDetails && purchaseDate && priceEgp === null ? await getGoldPurchaseQuote(purchaseDate, karat) : null;
  const update = { $set: { grams, karat } };
  if (hasPurchaseDetails && purchaseDate) {
    update.$set.purchaseDate = purchaseDate;
    update.$set.purchasePriceEgp = priceEgp ?? purchaseQuote.buyEgp;
    if (purchaseTime) update.$set.purchaseTime = purchaseTime;
    else update.$unset = { purchaseTime: 1 };
  } else if (hasPurchaseDetails) {
    update.$unset = { purchaseDate: 1, purchaseTime: 1, purchasePriceEgp: 1 };
  }
  const asset = await GoldAsset.findOneAndUpdate(
    { _id: req.params.id, ownerId: ownerId(req) },
    update,
    { new: true, runValidators: true }
  );
  if (!asset) return res.status(404).json({ error: 'Gold asset not found.' });
  res.json(asset);
});
router.delete('/assets/gold/:id', async (req, res) => {
  if (!validId(req.params.id)) throw badRequest('Invalid gold asset ID.');
  const result = await GoldAsset.deleteOne({ _id: req.params.id, ownerId: ownerId(req) });
  if (!result.deletedCount) return res.status(404).json({ error: 'Gold asset not found.' });
  res.status(204).end();
});
const ownedHabit = async (req, id, includeArchived = false) => {
  if (!validId(id)) throw badRequest('Invalid habit ID.');
  return Habit.findOne({ _id: id, ownerId: ownerId(req), ...(includeArchived ? {} : { archivedAt: null }) });
};
router.get('/habits', async (req, res) => {
  if (req.query.date && !validDay(req.query.date)) throw badRequest('Date must use YYYY-MM-DD.');
  const habits = await Habit.find({ ownerId: ownerId(req), ...(req.query.archived === 'true' ? { archivedAt: { $ne: null } } : { archivedAt: null }) }).sort({ createdAt: 1 }).lean();
  const entryQuery = { ownerId: ownerId(req), habitId: { $in: habits.map((h) => h._id) }, ...(req.query.date ? { date: req.query.date } : {}) };
  const entries = await HabitEntry.find(entryQuery).sort({ date: 1 }).lean();
  const ownerEmail = String(process.env.PRAYER_OWNER_EMAIL || '').trim().toLowerCase();
  const canImportLoop = Boolean(ownerEmail && await User.exists({ _id: ownerId(req), email: ownerEmail }));
  res.json({ habits, entries, canImportLoop });
});
router.get('/habits/:id', async (req, res) => {
  const habit = await ownedHabit(req, req.params.id);
  if (!habit) return res.status(404).json({ error: 'Habit not found.' });
  const entries = await HabitEntry.find({ ownerId: ownerId(req), habitId: habit._id }).sort({ date: 1 }).lean();
  res.json({ habit, entries });
});
router.post('/habits', async (req, res) => {
  const name = String(req.body.name || '').trim();
  if (!name || name.length > 100) throw badRequest('Habit name must be 1 to 100 characters.');
  const color = /^#[0-9a-fA-F]{6}$/.test(req.body.color || '') ? req.body.color : '#5483ec';
  const measurable = Boolean(req.body.measurable); const targetMinutes = Number(req.body.targetMinutes || 60);
  if (measurable && (!Number.isInteger(targetMinutes) || targetMinutes < 1 || targetMinutes > 1440)) throw badRequest('Daily target must be between 1 and 1,440 minutes.');
  res.status(201).json(await Habit.create({ ownerId: ownerId(req), name, folder: String(req.body.folder || 'General').trim().slice(0, 80) || 'General', description: String(req.body.description || '').trim().slice(0, 500), color, measurable, targetMinutes }));
});
router.put('/habits/:id', async (req, res) => {
  const habit = await ownedHabit(req, req.params.id);
  if (!habit) return res.status(404).json({ error: 'Habit not found.' });
  const name = String(req.body.name || '').trim();
  if (!name || name.length > 100) throw badRequest('Habit name must be 1 to 100 characters.');
  const color = req.body.color === undefined ? habit.color : String(req.body.color);
  const measurable = req.body.measurable === undefined ? habit.measurable : Boolean(req.body.measurable);
  const targetMinutes = req.body.targetMinutes === undefined ? habit.targetMinutes : Number(req.body.targetMinutes);
  if (!/^#[0-9a-fA-F]{6}$/.test(color) || (measurable && (!Number.isInteger(targetMinutes) || targetMinutes < 1 || targetMinutes > 1440))) throw badRequest('Choose a valid color and daily target (1 to 1,440 minutes).');
  habit.name = name; habit.folder = String(req.body.folder || habit.folder || 'General').trim().slice(0, 80) || 'General'; habit.description = String(req.body.description || '').trim().slice(0, 500); habit.color = color; habit.measurable = measurable; habit.targetMinutes = targetMinutes; await habit.save(); res.json(habit);
});
router.delete('/habits/:id', async (req, res) => {
  const habit = await ownedHabit(req, req.params.id);
  if (!habit) return res.status(404).json({ error: 'Habit not found.' });
  habit.archivedAt = new Date(); await habit.save(); res.status(204).end();
});
router.put('/habits/:id/entries/:date', async (req, res) => {
  const habit = await ownedHabit(req, req.params.id);
  if (!habit) return res.status(404).json({ error: 'Habit not found.' });
  const { date } = req.params; const status = req.body.status;
  if (!validDay(date) || !['completed', 'missed', 'skipped', 'partial', 'not-recorded'].includes(status)) throw badRequest('Choose a valid day and one of the available statuses.');
  if (req.body.note !== undefined && (typeof req.body.note !== 'string' || req.body.note.length > 2000)) throw badRequest('Day notes must be 2,000 characters or fewer.');
  if (req.body.minutes !== undefined && (!Number.isInteger(req.body.minutes) || req.body.minutes < 0 || req.body.minutes > 1440)) throw badRequest('Study time must be between 0 and 1,440 minutes.');
  if (status === 'not-recorded') {
    await HabitEntry.deleteOne({ ownerId: ownerId(req), habitId: habit._id, date });
    return res.status(204).end();
  }
  const update = { status, source: 'manual' };
  if (req.body.note !== undefined) update.note = req.body.note;
  if (req.body.minutes !== undefined) update.minutes = req.body.minutes;
  const entry = await HabitEntry.findOneAndUpdate({ ownerId: ownerId(req), habitId: habit._id, date }, { $set: update }, { upsert: true, new: true, runValidators: true });
  res.json(entry);
});
router.get('/health', async (req, res) => {
  const [profile, logs] = await Promise.all([
    HealthProfile.findOne({ ownerId: ownerId(req) }).lean(),
    HealthLog.find({ ownerId: ownerId(req) }).sort({ date: 1 }).lean()
  ]);
  res.json({ profile, logs: logs.map(({ photoData, ...log }) => ({ ...log, hasPhoto: Boolean(photoData) })) });
});
router.put('/health/profile', async (req, res) => {
  const startingWeightKg = Number(req.body.startingWeightKg);
  const targetWeightKg = Number(req.body.targetWeightKg);
  const goalStartDate = String(req.body.goalStartDate || '');
  if (!Number.isFinite(startingWeightKg) || !Number.isFinite(targetWeightKg) || startingWeightKg < 1 || startingWeightKg > 500 || targetWeightKg < 1 || targetWeightKg > 500 || startingWeightKg === targetWeightKg) {
    throw badRequest('Enter a starting and target weight between 1 and 500 kg. They must be different.');
  }
  if (!validDay(goalStartDate)) throw badRequest('Choose a valid goal start date.');
  const profile = await HealthProfile.findOneAndUpdate(
    { ownerId: ownerId(req) },
    { $set: { startingWeightKg, targetWeightKg, goalStartDate } },
    { new: true, upsert: true, runValidators: true }
  );
  res.json(profile);
});
router.get('/health/logs/:date/photo', async (req, res) => {
  const { date } = req.params;
  if (!validDay(date)) throw badRequest('Date must use YYYY-MM-DD.');
  const log = await HealthLog.findOne({ ownerId: ownerId(req), date }).select('photoData').lean();
  if (!log?.photoData) return res.status(404).json({ error: 'No progress photo for this day.' });
  res.json({ photoData: log.photoData });
});
router.put('/health/logs/:date', async (req, res) => {
  const { date } = req.params;
  if (!validDay(date)) throw badRequest('Date must use YYYY-MM-DD.');
  const hasWeight = Object.prototype.hasOwnProperty.call(req.body, 'weightKg');
  const hasCalories = Object.prototype.hasOwnProperty.call(req.body, 'calories');
  const weightKg = hasWeight && req.body.weightKg !== '' && req.body.weightKg !== null ? Number(req.body.weightKg) : null;
  const calories = hasCalories && req.body.calories !== '' && req.body.calories !== null ? Number(req.body.calories) : null;
  if (hasWeight && weightKg !== null && (!Number.isFinite(weightKg) || weightKg < 1 || weightKg > 500)) throw badRequest('Weight must be between 1 and 500 kg.');
  if (hasCalories && calories !== null && (!Number.isInteger(calories) || calories < 0 || calories > 20000)) throw badRequest('Calories must be a whole number between 0 and 20,000.');
  if (req.body.removePhoto !== undefined && typeof req.body.removePhoto !== 'boolean') throw badRequest('Photo removal must be true or false.');
  const photoData = req.body.photoData;
  if (photoData !== undefined && (typeof photoData !== 'string' || photoData.length > 700000 || !/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(photoData))) {
    throw badRequest('Choose a valid JPEG, PNG, or WebP photo under 500 KB.');
  }
  const existing = await HealthLog.findOne({ ownerId: ownerId(req), date }).select('weightKg calories photoData').lean();
  const nextWeight = hasWeight ? weightKg : existing?.weightKg;
  const nextCalories = hasCalories ? calories : existing?.calories;
  const nextPhoto = req.body.removePhoto ? false : Boolean(photoData || existing?.photoData);
  if (nextWeight == null && nextCalories == null && !nextPhoto) {
    if (!existing) throw badRequest('Add a weight, calories, or progress photo before saving.');
    await HealthLog.deleteOne({ ownerId: ownerId(req), date });
    return res.status(204).end();
  }
  const set = {};
  const unset = {};
  if (hasWeight) weightKg === null ? unset.weightKg = 1 : set.weightKg = weightKg;
  if (hasCalories) calories === null ? unset.calories = 1 : set.calories = calories;
  if (photoData !== undefined) set.photoData = photoData;
  if (req.body.removePhoto) unset.photoData = 1;
  const update = {};
  if (Object.keys(set).length) update.$set = set;
  if (Object.keys(unset).length) update.$unset = unset;
  const log = await HealthLog.findOneAndUpdate(
    { ownerId: ownerId(req), date },
    update,
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
  );
  const { photoData: savedPhoto, ...publicLog } = log.toObject();
  res.json({ ...publicLog, hasPhoto: Boolean(savedPhoto) });
});
router.delete('/health/logs/:date', async (req, res) => {
  const { date } = req.params;
  if (!validDay(date)) throw badRequest('Date must use YYYY-MM-DD.');
  const result = await HealthLog.deleteOne({ ownerId: ownerId(req), date });
  if (!result.deletedCount) return res.status(404).json({ error: 'Health log not found.' });
  res.status(204).end();
});
const requireLoopOwner = async (req, res, next) => {
  const ownerEmail = String(process.env.PRAYER_OWNER_EMAIL || '').trim().toLowerCase();
  if (!ownerEmail || !await User.exists({ _id: ownerId(req), email: ownerEmail })) return res.status(403).json({ error: 'Loop history import is only available to the configured owner account.' });
  next();
};
router.post('/habits/import/loop/preview', requireLoopOwner, async (req, res) => {
  res.json(await previewLoopHistory(ownerId(req), req.body));
});
router.post('/habits/import/loop/commit', requireLoopOwner, async (req, res) => {
  if (req.body.confirm !== true) throw badRequest('Confirm the reviewed import summary before importing.');
  res.json(await commitLoopHistory(ownerId(req), req.body));
});
router.get('/notes', async (req, res) => {
  const query = { ownerId: ownerId(req) };
  if (req.query.date) { if (!validDay(req.query.date)) throw badRequest('Date must use YYYY-MM-DD.'); query.date = req.query.date; }
  if (req.query.search?.trim()) { const safe = req.query.search.trim().slice(0, 100).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); query.$or = [{ title: { $regex: safe, $options: 'i' } }, { content: { $regex: safe, $options: 'i' } }]; }
  res.json(await DailyNote.find(query).sort({ date: -1, updatedAt: -1 }).limit(500).lean());
});
router.post('/notes', async (req, res) => {
  const { date, title = '', content = '' } = req.body;
  if (!validDay(date) || String(title).length > 160 || String(content).length > 30000) throw badRequest('Enter a valid date, title, and note content.');
  res.status(201).json(await DailyNote.create({ ownerId: ownerId(req), date, title: String(title).trim(), content: String(content) }));
});
router.put('/notes/:id', async (req, res) => {
  if (!validId(req.params.id)) throw badRequest('Invalid note ID.');
  const note = await DailyNote.findOne({ _id: req.params.id, ownerId: ownerId(req) });
  if (!note) return res.status(404).json({ error: 'Note not found.' });
  const { date, title = '', content = '' } = req.body;
  if (!validDay(date) || String(title).length > 160 || String(content).length > 30000) throw badRequest('Enter a valid date, title, and note content.');
  note.date = date; note.title = String(title).trim(); note.content = String(content); await note.save(); res.json(note);
});
router.delete('/notes/:id', async (req, res) => {
  if (!validId(req.params.id)) throw badRequest('Invalid note ID.');
  const result = await DailyNote.deleteOne({ _id: req.params.id, ownerId: ownerId(req) });
  if (!result.deletedCount) return res.status(404).json({ error: 'Note not found.' });
  res.status(204).end();
});
router.get('/planner/:period/:key', async (req, res) => {
  const { period, key } = req.params;
  if (!['week', 'month', 'quarter', 'year'].includes(period) || !/^[\w-]{1,20}$/.test(key)) throw badRequest('Choose a valid planning period.');
  res.json(await Planner.findOne({ ownerId: ownerId(req), period, key }).lean() || { period, key, title: '', focus: '', tasks: [] });
});
router.put('/planner/:period/:key', async (req, res) => {
  const { period, key } = req.params;
  if (!['week', 'month', 'quarter', 'year'].includes(period) || !/^[\w-]{1,20}$/.test(key)) throw badRequest('Choose a valid planning period.');
  const { title = '', focus = '', tasks = [] } = req.body;
  if (String(title).length > 160 || String(focus).length > 10000 || !Array.isArray(tasks) || tasks.length > 200) throw badRequest('Planner content is too large.');
  const safeTasks = tasks.map((task) => ({ id: String(task.id || '').slice(0, 80), text: String(task.text || '').trim(), day: String(task.day || '').slice(0, 10), done: Boolean(task.done) }));
  if (safeTasks.some((task) => !task.id || !task.text || task.text.length > 300)) throw badRequest('Each task needs text (up to 300 characters).');
  const planner = await Planner.findOneAndUpdate({ ownerId: ownerId(req), period, key }, { $set: { title: String(title), focus: String(focus), tasks: safeTasks } }, { new: true, upsert: true, runValidators: true });
  res.json(planner);
});
router.get('/backup/export', async (req, res) => {
  const id = ownerId(req);
  const [transactions, categories, habits, habitEntries, notes, planner, healthProfile, healthLogs, financeGoals, goldAssets, user] = await Promise.all([
    Transaction.find({ ownerId: id }).lean(), Category.find({ ownerId: id }).lean(), Habit.find({ ownerId: id }).lean(), HabitEntry.find({ ownerId: id }).lean(), DailyNote.find({ ownerId: id }).lean(), Planner.find({ ownerId: id }).lean(), HealthProfile.findOne({ ownerId: id }).lean(), HealthLog.find({ ownerId: id, $or: [{ weightKg: { $exists: true } }, { calories: { $exists: true } }] }).select('-photoData').lean(), FinanceGoal.find({ ownerId: id }).lean(), GoldAsset.find({ ownerId: id }).lean(), User.findById(id).select('settings').lean()
  ]);
  res.json({ format: 'life-manager-backup', version: 1, exportedAt: new Date().toISOString(), settings: user?.settings || {}, transactions, categories, habits, habitEntries, notes, planner, healthProfile, healthLogs, financeGoals, goldAssets });
});
router.post('/backup/import', async (req, res) => {
  const data = req.body;
  if (!data || data.format !== 'life-manager-backup' || data.version !== 1 || !Array.isArray(data.transactions) || !Array.isArray(data.categories) || !Array.isArray(data.habits) || !Array.isArray(data.habitEntries) || !Array.isArray(data.notes) || (data.planner !== undefined && !Array.isArray(data.planner)) || (data.healthLogs !== undefined && !Array.isArray(data.healthLogs)) || (data.financeGoals !== undefined && !Array.isArray(data.financeGoals)) || (data.goldAssets !== undefined && !Array.isArray(data.goldAssets))) throw badRequest('Unsupported or invalid personal backup file.');
  if (JSON.stringify(data).length > 8_000_000) throw badRequest('Backup file is too large.');
  if (data.transactions.length > 10000 || data.categories.length > 500 || data.habits.length > 500 || data.habitEntries.length > 100000 || data.notes.length > 10000 || (data.healthLogs?.length || 0) > 10000 || (data.financeGoals?.length || 0) > 1000 || (data.goldAssets?.length || 0) > 1000) throw badRequest('Backup contains too many records.');
  const id = ownerId(req); const mapped = new Map(); let imported = { categories: 0, transactions: 0, habits: 0, habitEntries: 0, notes: 0, healthProfile: 0, healthLogs: 0, financeGoals: 0, goldAssets: 0 }; const issues = [];
  for (const row of data.categories) {
    const name = String(row?.name || '').trim(); if (!name || name.length > 60) { issues.push('Skipped a category with an invalid name.'); continue; }
    let item = await Category.findOne({ ownerId: id, name });
    if (!item) { item = await Category.create({ ownerId: id, name }); imported.categories++; }
    mapped.set(String(row._id), item._id);
  }
  for (const row of data.habits) {
    const name = String(row?.name || '').trim(); if (!name || name.length > 100) { issues.push('Skipped a habit with an invalid name.'); continue; }
    let item = row._id && validId(row._id) ? await Habit.findOne({ _id: row._id, ownerId: id }) : null;
    if (!item) item = await Habit.findOne({ ownerId: id, name, description: String(row.description || '').slice(0, 500) });
    if (!item) item = await Habit.create({ ownerId: id, name, folder: String(row.folder || 'General').slice(0, 80), description: String(row.description || '').slice(0, 500), color: /^#[0-9a-fA-F]{6}$/.test(row.color || '') ? row.color : '#5483ec', measurable: Boolean(row.measurable), targetMinutes: Number.isInteger(row.targetMinutes) && row.targetMinutes > 0 && row.targetMinutes <= 1440 ? row.targetMinutes : 60, archivedAt: row.archivedAt || null });
    mapped.set(String(row._id), item._id); imported.habits++;
  }
  for (const row of data.transactions) {
    if (!['income', 'expense'].includes(row?.type) || !Number.isSafeInteger(row.amount) || row.amount <= 0 || !validDay(String(row.date || '').slice(0, 10)) || !String(row.title || '').trim()) { issues.push('Skipped an invalid transaction.'); continue; }
    const categoryId = mapped.get(String(row.categoryId?._id || row.categoryId)) || null;
    if (row.type === 'expense' && !categoryId) { issues.push('Skipped an expense whose category was not in the backup.'); continue; }
    const date = new Date(row.date); const exists = await Transaction.exists({ ownerId: id, type: row.type, amount: row.amount, title: String(row.title).trim(), date, categoryId, source: String(row.source || '') });
    if (!exists) { await Transaction.create({ ownerId: id, type: row.type, amount: row.amount, title: String(row.title).trim().slice(0, 120), date, categoryId: row.type === 'expense' ? categoryId : null, source: String(row.source || '').slice(0, 120), description: String(row.description || '').slice(0, 1000) }); imported.transactions++; }
  }
  for (const row of data.habitEntries) {
    const habitId = mapped.get(String(row?.habitId)); if (!habitId || !validDay(row?.date) || !['completed', 'missed', 'skipped', 'partial', 'not-recorded'].includes(row?.status)) { issues.push('Skipped an invalid habit history record.'); continue; }
    const result = await HabitEntry.updateOne({ ownerId: id, habitId, date: row.date }, { $setOnInsert: { ownerId: id, habitId, date: row.date, status: row.status, note: String(row.note || '').slice(0, 2000), minutes: Number.isInteger(row.minutes) ? Math.min(1440, Math.max(0, row.minutes)) : 0, source: 'import' } }, { upsert: true }); if (result.upsertedCount) imported.habitEntries++;
  }
  for (const row of data.notes) {
    if (!validDay(row?.date) || String(row.title || '').length > 160 || String(row.content || '').length > 30000) { issues.push('Skipped an invalid daily note.'); continue; }
    const exists = await DailyNote.exists({ ownerId: id, date: row.date, title: String(row.title || '').trim(), content: String(row.content || '') });
    if (!exists) { await DailyNote.create({ ownerId: id, date: row.date, title: String(row.title || '').trim(), content: String(row.content || '') }); imported.notes++; }
  }
  for (const row of data.planner || []) {
    if (!['week', 'month', 'quarter', 'year'].includes(row?.period) || !/^[\w-]{1,20}$/.test(String(row.key || '')) || String(row.focus || '').length > 10000 || !Array.isArray(row.tasks)) { issues.push('Skipped an invalid planner period.'); continue; }
    const tasks = row.tasks.filter((task) => task && String(task.id || '') && String(task.text || '').trim() && String(task.text).length <= 300).slice(0, 200).map((task) => ({ id: String(task.id).slice(0, 80), text: String(task.text).trim(), day: String(task.day || '').slice(0, 10), done: Boolean(task.done) }));
    const result = await Planner.updateOne({ ownerId: id, period: row.period, key: row.key }, { $setOnInsert: { ownerId: id, period: row.period, key: row.key, title: String(row.title || '').slice(0, 160), focus: String(row.focus || ''), tasks } }, { upsert: true });
    if (result.upsertedCount) imported.planner = (imported.planner || 0) + 1;
  }
  const profile = data.healthProfile;
  if (profile) {
    const startingWeightKg = Number(profile?.startingWeightKg);
    const targetWeightKg = Number(profile?.targetWeightKg);
    const goalStartDate = validDay(profile?.goalStartDate) ? profile.goalStartDate : new Date().toISOString().slice(0, 10);
    if (!Number.isFinite(startingWeightKg) || !Number.isFinite(targetWeightKg) || startingWeightKg < 1 || startingWeightKg > 500 || targetWeightKg < 1 || targetWeightKg > 500 || startingWeightKg === targetWeightKg) {
      issues.push('Skipped an invalid health goal.');
    } else {
      await HealthProfile.findOneAndUpdate({ ownerId: id }, { $set: { startingWeightKg, targetWeightKg, goalStartDate } }, { upsert: true, runValidators: true });
      imported.healthProfile = 1;
    }
  }
  for (const row of data.healthLogs || []) {
    const validWeight = row?.weightKg === undefined || (Number.isFinite(row.weightKg) && row.weightKg >= 1 && row.weightKg <= 500);
    const validCalories = row?.calories === undefined || (Number.isInteger(row.calories) && row.calories >= 0 && row.calories <= 20000);
    if (!validDay(row?.date) || !validWeight || !validCalories || (row.weightKg === undefined && row.calories === undefined)) {
      issues.push('Skipped an invalid health log.');
      continue;
    }
    const result = await HealthLog.updateOne({ ownerId: id, date: row.date }, { $setOnInsert: { ownerId: id, date: row.date, ...(row.weightKg !== undefined ? { weightKg: row.weightKg } : {}), ...(row.calories !== undefined ? { calories: row.calories } : {}) } }, { upsert: true, runValidators: true });
    if (result.upsertedCount) imported.healthLogs++;
  }
  for (const row of data.financeGoals || []) {
    if (!String(row?.title || '').trim() || String(row.title).length > 100 || !Number.isSafeInteger(row.targetAmount) || row.targetAmount < 1 || !Number.isSafeInteger(row.savedAmount) || row.savedAmount < 0 || (row.targetDate && !validDay(row.targetDate))) {
      issues.push('Skipped an invalid financial goal.');
      continue;
    }
    const exists = await FinanceGoal.exists({ ownerId: id, title: String(row.title).trim(), targetAmount: row.targetAmount, savedAmount: row.savedAmount, targetDate: row.targetDate || '' });
    if (!exists) {
      await FinanceGoal.create({ ownerId: id, title: String(row.title).trim(), targetAmount: row.targetAmount, savedAmount: row.savedAmount, targetDate: row.targetDate || '' });
      imported.financeGoals++;
    }
  }
  for (const row of data.goldAssets || []) {
    const purchaseDate = String(row?.purchaseDate || '');
    const purchaseTime = String(row?.purchaseTime || '');
    const hasPurchaseDetails = Boolean(purchaseDate);
    const validPurchaseDetails = hasPurchaseDetails
      ? validDay(purchaseDate) && !isFutureGoldPurchaseDate(purchaseDate) && (!purchaseTime || validGoldPurchaseTime(purchaseTime)) && Number.isFinite(row.purchasePriceEgp) && row.purchasePriceEgp >= 0.01 && row.purchasePriceEgp <= 100000000
      : !purchaseTime && (row?.purchasePriceEgp === undefined || row.purchasePriceEgp === null);
    if (!Number.isFinite(row?.grams) || row.grams < 0.001 || row.grams > 100000 || !validGoldKarat(row.karat) || !validPurchaseDetails) {
      issues.push('Skipped an invalid gold asset.');
      continue;
    }
    const exists = row.createdAt && await GoldAsset.exists({
      ownerId: id,
      grams: row.grams,
      karat: Number(row.karat),
      createdAt: new Date(row.createdAt),
      purchaseDate: purchaseDate || { $exists: false },
      purchaseTime: purchaseTime || { $exists: false },
      purchasePriceEgp: hasPurchaseDetails ? row.purchasePriceEgp : { $exists: false }
    });
    if (!exists) {
      await GoldAsset.create({
        ownerId: id,
        grams: row.grams,
        karat: Number(row.karat),
        ...(hasPurchaseDetails ? { purchaseDate, ...(purchaseTime ? { purchaseTime } : {}), purchasePriceEgp: row.purchasePriceEgp } : {})
      });
      imported.goldAssets++;
    }
  }
  const settings = {};
  if (data.settings?.theme && ['light', 'dark'].includes(data.settings.theme)) settings['settings.theme'] = data.settings.theme;
  if (data.settings?.currency && /^[A-Z]{3}$/.test(data.settings.currency)) settings['settings.currency'] = data.settings.currency;
  if (data.settings?.language && ['en', 'ar'].includes(data.settings.language)) settings['settings.language'] = data.settings.language;
  if (data.settings?.fontFamily && ['Nunito', 'Roboto', 'Cairo'].includes(data.settings.fontFamily)) settings['settings.fontFamily'] = data.settings.fontFamily;
  if (typeof data.settings?.primaryColor === 'string' && /^#[\da-fA-F]{6}$/.test(data.settings.primaryColor)) settings['settings.primaryColor'] = data.settings.primaryColor.toLowerCase();
  if (Object.keys(settings).length) await User.updateOne({ _id: id }, { $set: settings });
  res.json({ imported, issues });
});

// Express 4 does not forward rejected async handlers automatically.
router.use((req, res, next) => next());
export default router;
