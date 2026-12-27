import crypto from 'node:crypto';
import Session from '../models/Session.js';

export const hashToken = (value) => crypto.createHash('sha256').update(value).digest('hex');
export function cookieValue(req, name) {
  const part = (req.headers.cookie || '').split(';').map((item) => item.trim()).find((item) => item.startsWith(`${name}=`));
  return part ? decodeURIComponent(part.slice(name.length + 1)) : '';
}
export async function requireAuth(req, res, next) {
  try {
    const token = cookieValue(req, 'life_session');
    if (!token) return res.status(401).json({ error: 'Sign in to continue.' });
    const session = await Session.findOne({ tokenHash: hashToken(token), expiresAt: { $gt: new Date() } }).select('userId').lean();
    if (!session) return res.status(401).json({ error: 'Your session has expired. Sign in again.' });
    req.userId = session.userId;
    next();
  } catch (error) { next(error); }
}
export function requireCsrf(req, res, next) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  const cookie = cookieValue(req, 'life_csrf');
  const header = req.get('x-csrf-token') || '';
  const cookieBytes = Buffer.from(cookie);
  const headerBytes = Buffer.from(header);
  if (!cookie || !header || cookieBytes.length !== headerBytes.length || !crypto.timingSafeEqual(cookieBytes, headerBytes)) {
    return res.status(403).json({ error: 'Security token missing or invalid. Refresh the page and try again.' });
  }
  next();
}
