// Packs the server into server-dist/app.js, which api/index.js runs on Vercel.
import { build } from 'esbuild';

await build({
  entryPoints: ['src/server/app.ts'],
  outfile: 'server-dist/app.js',
  bundle: true,
  packages: 'external',
  platform: 'node',
  format: 'esm',
  target: 'node22',
  logLevel: 'warning',
});
