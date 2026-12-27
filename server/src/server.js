import 'dotenv/config';
import 'express-async-errors';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import api from './routes/api.js';
import { errorHandler, notFound } from './middleware/errors.js';

const app = express();
if (process.env.NODE_ENV === 'production') app.set('trust proxy', 1);
const clientOrigin = process.env.CLIENT_ORIGIN;
app.use(cors({
  origin: (origin, callback) => {
    const localDevOrigin = /^http:\/\/(localhost|127\.0\.0\.1):517[3-9]$/.test(origin || '');
    if (!origin || origin === clientOrigin || (process.env.NODE_ENV !== 'production' && localDevOrigin)) return callback(null, true);
    return callback(new Error('This origin is not allowed by CORS.'));
  },
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use('/api', api);
if (process.env.NODE_ENV === 'production') {
  const clientDist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../client/dist');
  app.use(express.static(clientDist, { index: false }));
  app.get('*', (req, res, next) => {
    if (req.path === '/api' || req.path.startsWith('/api/')) return next();
    res.sendFile(path.join(clientDist, 'index.html'), (error) => error && next(error));
  });
}
app.use(notFound);
app.use(errorHandler);

const port = Number(process.env.PORT || 4001);
try {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/personal_life_finance');
  app.listen(port, () => console.log(`Finance API listening on http://localhost:${port}`));
} catch (error) {
  console.error('Could not connect to MongoDB:', error.message);
  process.exitCode = 1;
}
