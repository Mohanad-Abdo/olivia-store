import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import mongoose from 'mongoose';
import { env } from './config/env.js';
import authRoutes from './routes/auth.js';
import fileRoutes from './routes/files.js';
import categoryRoutes from './routes/categories.js';
import productRoutes from './routes/products.js';
import discountRoutes from './routes/discounts.js';
import orderRoutes from './routes/orders.js';
import settingsRoutes from './routes/settings.js';
import adminRoutes from './routes/admin.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

app.set('trust proxy', 1);

app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

const allowedOrigins = [
  ...env.clientOrigin.split(',').map((s) => s.trim()),
  process.env.RENDER_EXTERNAL_URL?.trim() || '',
  process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL.trim()}` : '',
  process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL.trim()}`
    : '',
].filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);

app.use(express.json({ limit: '4mb' }));
app.use(cookieParser());

const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api', apiLimiter);

let connectPromise: Promise<void> | null = null;

async function connectOnce(): Promise<void> {
  if (mongoose.connection.readyState === 1) return;
  if (mongoose.connection.readyState === 2) {
    await mongoose.connection.asPromise();
    return;
  }
  await mongoose.connect(env.mongoUri, {
    serverSelectionTimeoutMS: 12000,
    connectTimeoutMS: 12000,
    socketTimeoutMS: 20000,
    maxPoolSize: 5,
  });
}

export async function ensureDbConnected(): Promise<void> {
  if (mongoose.connection.readyState === 1) return;
  if (!connectPromise) {
    connectPromise = (async () => {
      for (let attempt = 0; attempt < 2; attempt += 1) {
        try {
          await connectOnce();
          if (mongoose.connection.readyState === 1) return;
        } catch (err) {
          if (attempt === 1) throw err;
          await new Promise((r) => setTimeout(r, 300));
        }
      }
    })().finally(() => {
      connectPromise = null;
    });
  }
  await connectPromise;
}

app.get('/api/health', async (_req, res) => {
  try {
    await ensureDbConnected();
  } catch {
    // Health endpoint returns dbReady status below
  }
  res.json({
    ok: true,
    dbReady: mongoose.connection.readyState === 1,
    brand: 'Olivia',
  });
});

// Ensure MongoDB connection (handles both serverless cold starts and local/Render servers)
app.use('/api', async (req, res, next) => {
  if (req.path === '/health') return next();
  try {
    await ensureDbConnected();
  } catch (err) {
    console.error('[Olivia DB] Connection failed:', (err as Error).message);
  }
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      error: 'Database is not connected yet. Configure MONGO_URI in environment variables.',
    });
  }
  next();
});

app.use('/api/auth', authRoutes);
app.use('/api/files', fileRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/products', productRoutes);
app.use('/api/discounts', discountRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/admin', adminRoutes);

// Serve built Vite frontend when running as a single-origin Node server (e.g. Render / local preview)
if (!process.env.VERCEL) {
  const clientDistDir = path.resolve(__dirname, '../../dist');
  const clientIndexHtml = path.join(clientDistDir, 'index.html');
  if (fs.existsSync(clientIndexHtml)) {
    app.use(express.static(clientDistDir));
    app.get(/^(?!\/api).*/, (_req, res) => {
      res.sendFile(clientIndexHtml);
    });
  }
}

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('[Olivia API Error]', err);
  res.status(500).json({ error: err.message || 'Internal server error' });
});

async function connectWithRetry() {
  if (mongoose.connection.readyState === 1 || mongoose.connection.readyState === 2) {
    return;
  }
  try {
    await ensureDbConnected();
    console.log('[Olivia DB] Connected to MongoDB');
  } catch (err) {
    console.error('[Olivia DB] MongoDB connection warning:', (err as Error).message);
    setTimeout(connectWithRetry, 5000);
  }
}

if (!process.env.VERCEL) {
  app.listen(env.port, () => {
    console.log(`[Olivia Server] Running on http://localhost:${env.port}`);
  });
  connectWithRetry();
}

export { app };
export default app;
