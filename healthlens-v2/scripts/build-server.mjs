// Packs the server and its libraries into server-dist/app.js, which api/index.js runs on Vercel.
// Packing the libraries too avoids a loading error in the Google sign-in library there.
import { build } from 'esbuild';

await build({
  entryPoints: ['src/server/app.ts'],
  outfile: 'server-dist/app.js',
  bundle: true,
  external: ['@electric-sql/pglite', 'pg-native'],
  banner: { js: "import { createRequire as hlRequire } from 'module'; const require = hlRequire(import.meta.url);" },
  platform: 'node',
  format: 'esm',
  target: 'node22',
  logLevel: 'error',
});
