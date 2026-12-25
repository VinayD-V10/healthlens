/**
 * Prepares the hosted database during the build: creates the tables, loads the library, and makes the
 * account in ADMIN_EMAIL an admin. It is safe to run again, and does nothing when no database is connected.
 */
import 'dotenv/config';

if (process.env.DATABASE_URL?.trim() || process.env.HEALTHLENS_DATABASE_URL?.trim() || process.env.POSTGRES_URL?.trim() || process.env.SQL_HOST?.trim()) {
  const { createPool, initDatabase } = await import('../src/db/index.ts');
  const { promoteToAdmin } = await import('../src/db/users.ts');
  try {
    await initDatabase();
    const email = process.env.ADMIN_EMAIL?.trim();
    if (email) console.log((await promoteToAdmin(email)) ? '[db] The ADMIN_EMAIL account is an admin.' : '[db] Nobody has signed up with ADMIN_EMAIL yet.');
    console.log('[db] The database is ready.');
  } catch (err) {
    // The public guides must stay online even if the database is down.
    console.error('[db] The database could not be prepared:', (err as Error).message);
  }
  await createPool().end();
} else {
  console.log('[db] No hosted database is connected, so there is nothing to prepare.');
}
