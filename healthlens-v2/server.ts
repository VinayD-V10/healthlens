import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { initDatabase, usingExternalPostgres } from './src/db/index.ts';
import { createApi, errorHandler } from './src/server/app.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const isProduction = process.env.NODE_ENV === 'production' || process.argv.includes('--production');

async function startServer() {
  const PORT = Number(process.env.PORT) || 3000;

  // Create tables and load the starter health library before accepting traffic.
  await initDatabase();

  const app = createApi();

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

  app.use(errorHandler);

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`\n  HealthLens is running → http://localhost:${PORT}`);
    console.log(`  Mode: ${isProduction ? 'production' : 'development'} · Database: ${usingExternalPostgres ? 'PostgreSQL' : 'embedded (./.data)'}\n`);
  });
}

startServer().catch((err) => {
  console.error('HealthLens failed to start:', err);
  process.exit(1);
});
