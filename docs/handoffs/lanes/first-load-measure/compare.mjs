/*
 * WHAT A CHANGE REALLY ADDS TO THE FIRST LOAD.
 *
 *   node compare.mjs <main checkout> <main's build folder> <the change's build folder>
 *
 * Build both with the same commit and build time
 * (VITE_MATHMASTER_GIT_SHA and VITE_MATHMASTER_BUILT_AT set to fixed values).
 *
 * "as built" is the plain gzip sum. It moves by a few dozen bytes, up or down,
 * whenever any file of the site changes: the file gets a new name, first-load
 * files list the names of files loaded later, and the new letters compress a
 * little better or worse. "names held still" writes every file name the same
 * way first, so what is left is content.
 */
import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const [main, before, after] = process.argv.slice(2);
const { criticalPaths } = await import(pathToFileURL(path.resolve(main, 'scripts/lib/firstLoadBudget.mjs')).href);
const still = (text) => text.replace(/-[\w-]{8}(?=\.(?:js|css|woff2?|svg|png|wasm)\b)/g, '-HASHHASH');
const gzip = (text) => gzipSync(Buffer.from(text), { level: 9 }).length;
const load = (dist) => Object.fromEntries(Object.entries(criticalPaths(JSON.parse(readFileSync(path.join(dist, '.vite/manifest.json'), 'utf8'))))
  .map(([name, files]) => [name, [...files].map((file) => ({ file, text: readFileSync(path.join(dist, file), 'utf8') }))]));
const sum = (files, size) => files.reduce((total, entry) => total + size(entry.text), 0);
const signed = (value) => (value > 0 ? `+${value}` : String(value));
const [A, B] = [load(before), load(after)];
for (const name of Object.keys(A)) {
  const line = (size) => { const [a, b] = [sum(A[name], size), sum(B[name], size)]; return `${a} -> ${b} (${signed(b - a)})`; };
  const held = new Set(A[name].map((entry) => still(entry.file) + still(entry.text)));
  const changed = B[name].filter((entry) => !held.has(still(entry.file) + still(entry.text))).map((entry) => entry.file);
  console.log(`${name}\n  raw               ${line((text) => Buffer.byteLength(text))}\n  gzip, as built    ${line(gzip)}\n  gzip, names still ${line((text) => gzip(still(text)))}\n  content changed   ${changed.join(', ') || 'no file'}`);
}
