import express from 'express';
import { sql } from 'drizzle-orm';
import { db, usingExternalPostgres } from '../db/index.ts';
import authRoutes from './routes/authRoutes.ts';
import healthRoutes from './routes/healthRoutes.ts';
import userRoutes from './routes/userRoutes.ts';
import adminRoutes from './routes/adminRoutes.ts';
import aiHandler from '../../api/ai.js';

/** The HealthLens API. server.ts runs it on a computer; api/index.js runs it on Vercel. */
export function createApi() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true }));

  // Basic security headers compatible with iframe embedding
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });
  app.use('/api', (_req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    next();
  });

  // The website calls this first. If the database is not ready, it uses its built-in library instead.
  app.get('/api/health', async (_req, res) => {
    try {
      await db.execute(sql`select version from library_meta where id = 1`);
    } catch (err) {
      console.error('Database is not ready:', (err as Error).message);
      return res.status(503).json({ ok: false });
    }
    return res.json({
      ok: true,
      database: usingExternalPostgres ? 'postgres' : 'embedded',
      ai: Boolean(process.env.GEMINI_API_KEY?.trim() && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'),
    });
  });

  app.all('/api/ai', aiHandler);

  app.use('/api/auth', authRoutes);
  app.use('/api/user', userRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api', healthRoutes);

  // API 404 handler
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'The requested information could not be found.' });
  });
  app.use('/api', errorHandler);
  return app;
}

export const errorHandler: express.ErrorRequestHandler = (err, _req, res, _next) => {
  const status = Number(err?.status) || 500;
  if (status >= 500) console.error('Unhandled server error:', err);
  res.status(status).json({ error: status < 500 ? 'That request could not be read.' : 'Something went wrong. Please try again.' });
};
