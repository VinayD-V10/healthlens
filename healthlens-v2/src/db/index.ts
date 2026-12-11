import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { sql } from 'drizzle-orm';
import { drizzle as drizzlePg, type NodePgDatabase } from 'drizzle-orm/node-postgres';
import { drizzle as drizzlePglite } from 'drizzle-orm/pglite';
import { PGlite } from '@electric-sql/pglite';
import { Pool } from 'pg';
import * as schema from './schema.ts';

/**
 * HealthLens database
 *
 * - If SQL_HOST (or DATABASE_URL) is set, HealthLens connects to that PostgreSQL server.
 * - Otherwise it runs an embedded PostgreSQL (PGlite) stored in ./.data/pglite, so the
 *   whole site works out of the box with `npm install && npm run dev` — no setup needed.
 */

declare global {
  var _postgresPool: Pool | undefined;
  var _pglite: PGlite | undefined;
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const PROJECT_ROOT = path.resolve(__dirname, '..', '..');
export const DATA_DIR = path.resolve(process.env.DATA_DIR || path.join(PROJECT_ROOT, '.data'));
const MIGRATIONS_FOLDER = path.join(PROJECT_ROOT, 'drizzle');

export const usingExternalPostgres = Boolean(process.env.DATABASE_URL?.trim() || process.env.SQL_HOST?.trim());

export const createPool = () => {
  if (!global._postgresPool) {
    const connectionString = process.env.DATABASE_URL?.trim();
    global._postgresPool = connectionString
      ? new Pool({ connectionString, max: 10, connectionTimeoutMillis: 15000 })
      : new Pool({
          host: process.env.SQL_HOST,
          user: process.env.SQL_USER,
          password: process.env.SQL_PASSWORD,
          database: process.env.SQL_DB_NAME,
          max: 10,
          connectionTimeoutMillis: 15000,
        });

    global._postgresPool.on('error', (err) => {
      console.error('Unexpected error on idle SQL pool client:', err);
    });
  }
  return global._postgresPool;
};

function createEmbedded() {
  if (!global._pglite) {
    const dir = path.join(DATA_DIR, 'pglite');
    fs.mkdirSync(dir, { recursive: true });
    global._pglite = new PGlite(dir);
  }
  return global._pglite;
}

// Both drivers expose the same Drizzle query builder; we type it as the node-postgres flavour.
export const db: NodePgDatabase<typeof schema> = usingExternalPostgres
  ? drizzlePg(createPool(), { schema })
  : (drizzlePglite(createEmbedded(), { schema }) as unknown as NodePgDatabase<typeof schema>);

let initPromise: Promise<void> | null = null;

/** Creates tables (if missing) and loads the starter health library (if empty). */
export function initDatabase(): Promise<void> {
  if (!initPromise) {
    initPromise = (async () => {
      if (usingExternalPostgres) {
        const result = await db.execute(sql`select to_regclass('public.diseases') as t`);
        const exists = Boolean((result as unknown as { rows: Array<{ t: string | null }> }).rows?.[0]?.t);
        if (!exists) {
          const { migrate } = await import('drizzle-orm/node-postgres/migrator');
          await migrate(db, { migrationsFolder: MIGRATIONS_FOLDER });
          console.log('[db] Created HealthLens tables on external PostgreSQL.');
        }
      } else {
        const { migrate } = await import('drizzle-orm/pglite/migrator');
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        await migrate(db as any, { migrationsFolder: MIGRATIONS_FOLDER });
      }

      const { seedDatabase } = await import('./seed.ts');
      await seedDatabase();
    })();
  }
  return initPromise;
}
