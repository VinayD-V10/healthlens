import { defineConfig } from 'drizzle-kit';

// Used only to regenerate SQL migrations after editing src/db/schema.ts:
//   npm run db:generate
// Tables are created automatically when the server starts.
export default defineConfig({
  schema: './src/db/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
});
