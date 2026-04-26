import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { createServer } from 'http';
import rateLimit from 'express-rate-limit';

import authRoutes     from './routes/auth.routes';
import userRoutes     from './routes/users.routes';
import listingRoutes  from './routes/listings.routes';
import matchRoutes    from './routes/matches.routes';
import messageRoutes  from './routes/messages.routes';
import reviewRoutes   from './routes/reviews.routes';

dotenv.config();

const app = express();
const httpServer = createServer(app);

const limiter     = rateLimit({ windowMs: 15 * 60 * 1000, max: 200 });
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 20 });

app.use(helmet());
app.use(cors({
  origin: [
    process.env.FRONTEND_URL || 'http://localhost:3000',
    'http://localhost:3000',
    /\.vercel\.app$/,
  ],
  credentials: true,
}));
app.use(express.json());
app.use(cookieParser());
app.use(morgan('dev'));
app.use('/api', limiter);

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', message: '🚀 MyDesiKonnect API is running!', version: '1.0.0' });
});

app.use('/api/auth',     authLimiter, authRoutes);
app.use('/api/users',    userRoutes);
app.use('/api/listings', listingRoutes);
app.use('/api/matches',  matchRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/reviews',  reviewRoutes);

app.use('*', (_req, res) => res.status(404).json({ error: 'Route not found' }));

const PORT = process.env.PORT || 5000;
httpServer.listen(PORT, () => {
  console.log('\n========================================');
  console.log('  🌏  MyDesiKonnect API');
  console.log('========================================');
  console.log(`  Running at:   http://localhost:${PORT}`);
  console.log(`  Health check: http://localhost:${PORT}/health`);
  console.log('========================================\n');
});

export { httpServer };
