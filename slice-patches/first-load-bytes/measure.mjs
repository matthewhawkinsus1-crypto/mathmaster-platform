// First-load gzip bytes (sign-in / student Home / teacher Home) without the build's own noise. A measuring tool for
// lanes; no release needs it.
//
// How to run, from the repository root, once for each commit you compare (same command, another --outDir):
//   VITE_MATHMASTER_GIT_SHA=000000000000 VITE_MATHMASTER_BUILT_AT=2026-01-01T00:00:00.000Z npx vite build --outDir /tmp/before
// then: node slice-patches/first-load-bytes/measure.mjs /tmp/before /tmp/after
//
// Why: a build stamps its commit and time, the stamp changes chunk names, and names hold random letters that do not
// compress, so two builds of the same code differ by many bytes. Here the stamp is fixed by the command above, and
// each chunk's hash is replaced by one made from its source name.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { gzipSync } from 'node:zlib';
import { criticalPaths, measurePaths } from '../../scripts/lib/firstLoadBudget.mjs';

const HASHED = /-([A-Za-z0-9_-]{8})\.(js|css)$/;
const FIXED_STAMP = '2026-01-01T00:00:00.000Z';

const measure = (dir) => {
  const read = (file) => readFileSync(path.join(dir, file), 'utf8');
  const manifest = JSON.parse(read('.vite/manifest.json'));
  const files = new Map();
  for (const [key, entry] of Object.entries(manifest)) {
    // A shared chunk's own key carries its hash ("_name-HASH.js"): its name stands for it.
    const source = key.startsWith('_') ? `shared:${entry.name || path.basename(entry.file).replace(HASHED, '')}` : key;
    files.set(entry.file, files.get(entry.file) || source);
    (entry.css || []).forEach((file, at) => files.set(file, files.get(file) || `${source}:css${at}`));
  }
  // Two chunks of one name are told apart by their size, smallest first.
  const seen = new Map();
  const steady = new Map();
  for (const [file, source] of [...files].sort(([a], [b]) => read(a).length - read(b).length || (a < b ? -1 : 1))) {
    if (!HASHED.test(file)) continue;
    const nth = (seen.get(source) || 0) + 1;
    seen.set(source, nth);
    const hash = createHash('sha256').update(`${source} ${nth}`).digest('base64url').slice(0, 8);
    steady.set(path.basename(file), path.basename(file).replace(HASHED, `-${hash}.$2`));
  }
  const stamped = Object.keys(manifest).some((key) => read(manifest[key].file).includes(FIXED_STAMP));
  if (!stamped) throw new Error(`${dir} was not built with the fixed stamp; see how to run, at the top of this file.`);
  const bytes = (file) => gzipSync(read(file).replace(/[A-Za-z0-9_.-]+-[A-Za-z0-9_-]{8}\.(?:js|css)/g, (name) => steady.get(name) || name), { level: 9 }).length;
  return Object.values(measurePaths(criticalPaths(manifest), bytes)).map((entry) => entry.bytes);
};

const results = process.argv.slice(2).map((dir) => ({ dir, sizes: measure(dir) }));
if (!results.length) throw new Error('Name one or more built folders.');
console.log('sign-in / student Home / teacher Home, gzip bytes');
for (const { dir, sizes } of results) {
  const change = sizes.map((size, at) => size - results[0].sizes[at]).map((n) => (n > 0 ? `+${n}` : `${n}`));
  console.log(`${sizes.join(' / ')}   change ${change.join(' / ')}   ${dir}`);
}
