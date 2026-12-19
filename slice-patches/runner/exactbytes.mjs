// exactbytes.mjs <dist>...: each first-load path's gzip bytes and file count, as check-first-load-budget measures them.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { gzipSync } from 'node:zlib';
import { criticalPaths, measurePaths } from '../../scripts/lib/firstLoadBudget.mjs';
for (const dist of process.argv.slice(2)) {
  const manifest = JSON.parse(readFileSync(path.join(dist, '.vite/manifest.json'), 'utf8'));
  const paths = criticalPaths(manifest);
  const measured = measurePaths(paths, (file) => gzipSync(readFileSync(path.join(dist, file)), { level: 9 }).length);
  console.log(path.basename(dist), JSON.stringify(Object.fromEntries(Object.entries(measured).map(([k, v]) => [k, typeof v === 'object' ? v : v]))));
}
