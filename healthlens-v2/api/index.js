/** Runs the HealthLens API as a Vercel Function. Without a database, the website uses its built-in library. */
const hasDatabase = Boolean((process.env.DATABASE_URL || process.env.HEALTHLENS_DATABASE_URL || process.env.POSTGRES_URL || '').trim());
const ready = hasDatabase ? import('../server-dist/app.js').then((m) => m.createApi()) : null;

export default async function handler(req, res) {
  if (!ready) return res.status(503).json({ ok: false, error: 'The database is not connected yet.' });
  return (await ready)(req, res);
}
