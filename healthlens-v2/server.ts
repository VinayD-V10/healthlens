import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { initDatabase, usingExternalPostgres } from './src/db/index.ts';
import authRoutes from './src/server/routes/authRoutes.ts';
import healthRoutes from './src/server/routes/healthRoutes.ts';
import userRoutes from './src/server/routes/userRoutes.ts';
import adminRoutes from './src/server/routes/adminRoutes.ts';
import aiHandler from './api/ai.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const isProduction = process.env.NODE_ENV === 'production' || process.argv.includes('--production');

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  // Create tables and load the starter health library before accepting traffic.
  await initDatabase();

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

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, database: usingExternalPostgres ? 'postgres' : 'embedded', ai: Boolean(process.env.GEMINI_API_KEY?.trim() && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY') });
  });

  app.all('/api/ai', aiHandler);

  // Mount HealthLens REST APIs
  app.use('/api/auth', authRoutes);
  app.use('/api/user', userRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api', healthRoutes);

  // API 404 handler
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'The requested information could not be found.' });
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (!fs.existsSync(path.join(distDir, 'index.html'))) {
      console.error('No production build found. Run "npm run build" first.');
      process.exit(1);
    }
    app.use(express.static(distDir, { maxAge: '7d', index: false }));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  // Global error handler
  app.use(
    (
      err: Error,
      _req: express.Request,
      res: express.Response,
      _next: express.NextFunction
    ) => {
      console.error('Unhandled server error:', err);
      res.status(500).json({ error: 'Something went wrong. Please try again.' });
    }
  );

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`\n  HealthLens is running → http://localhost:${PORT}`);
    console.log(`  Mode: ${isProduction ? 'production' : 'development'} · Database: ${usingExternalPostgres ? 'PostgreSQL' : 'embedded (./.data)'}\n`);
  });
}

startServer().catch((err) => {
  console.error('HealthLens failed to start:', err);
  process.exit(1);
});
