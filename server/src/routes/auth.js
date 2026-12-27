import { Router } from 'express';
import crypto from 'node:crypto';
import { promisify } from 'node:util';
import User from '../models/User.js';
import Session from '../models/Session.js';
import { hashToken, cookieValue, requireAuth } from '../middleware/auth.js';
import { sendAccountEmail } from '../services/email.js';
import Category from '../models/Category.js';
import Habit from '../models/Habit.js';

const router = Router();
const scrypt = promisify(crypto.scrypt);
const fail = (message, status = 400) => Object.assign(new Error(message), { status });
const makeToken = () => crypto.randomBytes(32).toString('base64url');
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const secure = process.env.NODE_ENV === 'production';
const emailConfigured = () => Boolean(process.env.RESEND_API_KEY && process.env.MAIL_FROM);
const showDevelopmentLink = () => process.env.NODE_ENV !== 'production' && !emailConfigured();
const attempts = new Map();
function rateLimit(limit = 8, windowMs = 15 * 60 * 1000) {
  return (req, res, next) => {
    const key = `${req.path}:${req.ip}`; const now = Date.now(); const current = attempts.get(key);
    if (!current || current.startedAt <= now - windowMs) attempts.set(key, { startedAt: now, count: 1 });
    else if (++current.count > limit) return res.status(429).json({ error: 'Too many attempts. Wait a little and try again.' });
    next();
  };
}
const setCookie = (res, name, value, httpOnly, maxAge) => res.append('Set-Cookie', `${name}=${encodeURIComponent(value)}; Path=/; SameSite=Strict; Max-Age=${maxAge}${httpOnly ? '; HttpOnly' : ''}${secure ? '; Secure' : ''}`);
const clearCookies = (res) => { for (const name of ['life_session', 'life_csrf']) res.append('Set-Cookie', `${name}=; Path=/; SameSite=Strict; Max-Age=0; HttpOnly${secure ? '; Secure' : ''}`); };
async function passwordHash(password, salt = crypto.randomBytes(16).toString('hex')) {
  const derived = await scrypt(password, salt, 64);
  return `${salt}:${derived.toString('hex')}`;
}
async function passwordMatches(password, value) {
  const [salt, expected] = String(value).split(':');
  if (!salt || !expected) return false;
  const actual = await scrypt(password, salt, 64);
  return crypto.timingSafeEqual(actual, Buffer.from(expected, 'hex'));
}
async function startSession(user, res) {
  const raw = makeToken();
  const csrf = makeToken();
  await Session.create({ tokenHash: hashToken(raw), userId: user._id, expiresAt: new Date(Date.now() + 7 * 86400000) });
  setCookie(res, 'life_session', raw, true, 7 * 86400);
  setCookie(res, 'life_csrf', csrf, false, 7 * 86400);
  res.json({ user: publicUser(user), csrfToken: csrf });
}
const publicUser = (user) => ({ id: String(user._id), name: user.name, email: user.email, emailVerified: Boolean(user.emailVerifiedAt), settings: user.settings });
async function seedPersonalHabits(user) {
  if (!process.env.PRAYER_OWNER_EMAIL || user.email !== process.env.PRAYER_OWNER_EMAIL.trim().toLowerCase()) return;
  for (const name of ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha']) {
    await Habit.updateOne({ ownerId: user._id, name }, { $set: { folder: 'Prayers' }, $setOnInsert: { ownerId: user._id, name } }, { upsert: true });
  }
}

router.get('/me', requireAuth, async (req, res) => {
  const user = await User.findById(req.userId).select('name email emailVerifiedAt settings');
  if (!user) return res.status(401).json({ error: 'Account not found.' });
  res.json({ user: publicUser(user), csrfToken: cookieValue(req, 'life_csrf') });
});
router.post('/register', rateLimit(5), async (req, res) => {
  const name = String(req.body.name || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  if (name.length < 1 || name.length > 100 || !emailPattern.test(email) || email.length > 254) throw fail('Enter a valid name and email address.');
  if (password.length < 10 || password.length > 200) throw fail('Password must be 10 to 200 characters.');
  if (await User.exists({ email })) throw fail('An account with this email already exists.', 409);
  const token = makeToken();
  const user = await User.create({ name, email, passwordHash: await passwordHash(password), verificationTokenHash: hashToken(token), verificationExpiresAt: new Date(Date.now() + 86400000) });
  const link = `${process.env.CLIENT_ORIGIN || 'http://localhost:5174'}/verify-email?token=${encodeURIComponent(token)}`;
  if (emailConfigured()) {
    try { await sendAccountEmail(email, 'Verify your account', `Hello ${name},\n\nVerify your email address using this link (expires in 24 hours):\n${link}`); }
    catch (error) { await User.deleteOne({ _id: user._id, emailVerifiedAt: null }); throw error; }
    return res.status(201).json({ message: 'Check your email for the verification link.' });
  }
  if (showDevelopmentLink()) return res.status(201).json({ message: 'Development mode: use this one-time link to verify your email.', verificationUrl: link });
  res.status(201).json({ message: 'Check your email for the verification link.' });
});
router.post('/verify-email', rateLimit(10), async (req, res) => {
  const token = String(req.body.token || '');
  if (!token) throw fail('Verification token is required.');
  const user = await User.findOneAndUpdate({ verificationTokenHash: hashToken(token), verificationExpiresAt: { $gt: new Date() } }, { $set: { emailVerifiedAt: new Date() }, $unset: { verificationTokenHash: 1, verificationExpiresAt: 1 } }, { new: true });
  if (!user) throw fail('This verification link is invalid or expired.');
  await Promise.all(['Transportation', 'Daily Food'].map((name) => Category.updateOne({ ownerId: user._id, name }, { $setOnInsert: { ownerId: user._id, name } }, { upsert: true })));
  await seedPersonalHabits(user);
  await startSession(user, res);
});
router.post('/resend-verification', rateLimit(5), async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const user = await User.findOne({ email, emailVerifiedAt: null, passwordHash: { $ne: '' } });
  if (user) {
    const token = makeToken(); user.verificationTokenHash = hashToken(token); user.verificationExpiresAt = new Date(Date.now() + 86400000); await user.save();
    const link = `${process.env.CLIENT_ORIGIN || 'http://localhost:5174'}/verify-email?token=${encodeURIComponent(token)}`;
    if (emailConfigured()) await sendAccountEmail(email, 'Verify your account', `Verify your email address using this link (expires in 24 hours):\n${link}`);
    else if (showDevelopmentLink()) return res.json({ message: 'Development mode: use this one-time link to verify your email.', verificationUrl: link });
  }
  res.json({ message: 'If that account needs verification, a new link has been sent.' });
});
router.post('/login', rateLimit(10), async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const user = await User.findOne({ email });
  if (!user || !await passwordMatches(String(req.body.password || ''), user.passwordHash)) throw fail('Email or password is incorrect.', 401);
  if (!user.emailVerifiedAt) {
    const token = makeToken();
    user.verificationTokenHash = hashToken(token);
    user.verificationExpiresAt = new Date(Date.now() + 86400000);
    await user.save();
    const link = `${process.env.CLIENT_ORIGIN || 'http://localhost:5174'}/verify-email?token=${encodeURIComponent(token)}`;
    if (emailConfigured()) {
      await sendAccountEmail(email, 'Verify your account', `Verify your email address using this link (expires in 24 hours):\n${link}`);
      return res.status(403).json({ error: 'Verify your email before signing in. A new verification link was sent.' });
    }
    if (showDevelopmentLink()) return res.status(403).json({ error: 'Verify your email before signing in.', verificationUrl: link });
    return res.status(403).json({ error: 'Verify your email before signing in. A verification link will be sent when email delivery is configured.' });
  }
  await startSession(user, res);
});
router.post('/forgot-password', rateLimit(5), async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const user = await User.findOne({ email, emailVerifiedAt: { $ne: null } });
  if (user) {
    const token = makeToken();
    user.resetTokenHash = hashToken(token); user.resetExpiresAt = new Date(Date.now() + 3600000); await user.save();
    const link = `${process.env.CLIENT_ORIGIN || 'http://localhost:5174'}/reset-password?token=${encodeURIComponent(token)}`;
    if (emailConfigured()) await sendAccountEmail(email, 'Reset your password', `Use this password reset link within one hour:\n${link}`);
    else if (showDevelopmentLink()) return res.json({ message: 'Development mode: use this one-time password reset link.', resetUrl: link });
  }
  res.json({ message: 'If that account exists, a password reset email has been sent.' });
});
router.post('/reset-password', rateLimit(5), async (req, res) => {
  const token = String(req.body.token || ''); const password = String(req.body.password || '');
  if (password.length < 10 || password.length > 200) throw fail('Password must be 10 to 200 characters.');
  const user = await User.findOne({ resetTokenHash: hashToken(token), resetExpiresAt: { $gt: new Date() } });
  if (!user) throw fail('This reset link is invalid or expired.');
  user.passwordHash = await passwordHash(password); user.resetTokenHash = ''; user.resetExpiresAt = null; await user.save();
  await Session.deleteMany({ userId: user._id }); clearCookies(res); res.json({ message: 'Password updated. Please sign in again.' });
});
router.post('/logout', requireAuth, async (req, res) => {
  const token = cookieValue(req, 'life_session');
  await Session.deleteOne({ tokenHash: hashToken(token), userId: req.userId }); clearCookies(res); res.status(204).end();
});

const googleKeys = { expires: 0, keys: null };
async function verifyGoogleToken(token) {
  const parts = String(token || '').split('.');
  if (parts.length !== 3) throw fail('Invalid Google credential.');
  const header = JSON.parse(Buffer.from(parts[0], 'base64url').toString());
  const claims = JSON.parse(Buffer.from(parts[1], 'base64url').toString());
  if (header.alg !== 'RS256' || !header.kid) throw fail('Invalid Google credential.');
  if (!googleKeys.keys || googleKeys.expires < Date.now()) {
    const response = await fetch('https://www.googleapis.com/oauth2/v3/certs');
    if (!response.ok) throw fail('Google sign-in is temporarily unavailable.', 503);
    googleKeys.keys = (await response.json()).keys;
    const cache = response.headers.get('cache-control')?.match(/max-age=(\d+)/);
    googleKeys.expires = Date.now() + Number(cache?.[1] || 300) * 1000;
  }
  const key = googleKeys.keys.find((item) => item.kid === header.kid);
  const valid = key && crypto.verify('RSA-SHA256', Buffer.from(`${parts[0]}.${parts[1]}`), crypto.createPublicKey({ key, format: 'jwk' }), Buffer.from(parts[2], 'base64url'));
  const audience = process.env.GOOGLE_CLIENT_ID;
  if (!valid || !audience || claims.aud !== audience || !['accounts.google.com', 'https://accounts.google.com'].includes(claims.iss) || claims.exp * 1000 <= Date.now() || claims.iat * 1000 > Date.now() + 60000 || claims.email_verified !== true || !claims.sub || !emailPattern.test(claims.email || '')) throw fail('Google credential could not be verified.', 401);
  return claims;
}
router.post('/google', rateLimit(10), async (req, res) => {
  const claims = await verifyGoogleToken(req.body.credential);
  let user = await User.findOne({ googleSub: claims.sub });
  if (!user) {
    if (await User.exists({ email: claims.email.toLowerCase() })) throw fail('An account already uses this email. Sign in with that method first; accounts are not linked automatically.', 409);
    user = await User.create({ googleSub: claims.sub, email: claims.email.toLowerCase(), name: String(claims.name || claims.email).slice(0, 100), emailVerifiedAt: new Date() });
    await Promise.all(['Transportation', 'Daily Food'].map((name) => Category.updateOne({ ownerId: user._id, name }, { $setOnInsert: { ownerId: user._id, name } }, { upsert: true })));
    await seedPersonalHabits(user);
  }
  await startSession(user, res);
});
export default router;
