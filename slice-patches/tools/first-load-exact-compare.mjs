// THE FIRST LOAD OF TWO TREES, COMPARED BYTE FOR BYTE (housekeeping lane, 2026-12-20).
// Each tree is built with the fixed stamp of scripts/first-load-exact.mjs; each first-load page (scripts/lib/firstLoadBudget.mjs criticalPaths)
// is measured raw and gzip (level 9), and every file is compared with the content hash in every asset name (file name and references) normalised.
// node flexact.mjs <baseRoot> <patchRoot> <outDirPrefix>
import { spawnSync } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { gzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
const [,, baseRoot, patchRoot, prefix] = process.argv;
const build = (root, out) => {
  if (!existsSync(path.join(out, '.vite/manifest.json'))) {
    const { FIXED_STAMP } = { FIXED_STAMP: { VITE_MATHMASTER_GIT_SHA: '000000000000', VITE_MATHMASTER_BUILT_AT: '2026-01-01T00:00:00.000Z' } };
    const r = spawnSync(process.execPath, [path.join(root, 'node_modules/vite/bin/vite.js'), 'build', '--outDir', out, '--emptyOutDir'], { cwd: root, env: { ...process.env, ...FIXED_STAMP }, stdio: 'ignore' });
    if (r.status !== 0) throw new Error(`build failed in ${root}`);
  }
  return out;
};
const read = async (root, dist) => {
  const { criticalPaths } = await import(path.join(root, 'scripts/lib/firstLoadBudget.mjs'));
  const manifest = JSON.parse(readFileSync(path.join(dist, '.vite/manifest.json'), 'utf8'));
  const paths = criticalPaths(manifest);
  const allFiles = new Set(Object.values(manifest).flatMap((c) => [c.file, ...(c.css || [])]).filter(Boolean));
  // hashed name -> normalised name
  const norm = (f) => f.replace(/-[A-Za-z0-9_-]{8}(\.(?:js|css))$/, '-HASH$1');
  const names = [...allFiles].map((f) => [path.basename(f), path.basename(norm(f))]).sort((a, b) => b[0].length - a[0].length);
  const normalise = (text) => { let t = text; for (const [a, b] of names) t = t.split(a).join(b); return t; };
  const out = {};
  for (const [page, files] of Object.entries(paths)) {
    out[page] = { raw: 0, gzip: 0, normRaw: 0, files: {} };
    for (const f of files) {
      const buf = readFileSync(path.join(dist, f)); const n = Buffer.from(normalise(buf.toString('utf8')));
      const g = gzipSync(buf, { level: 9 }).length;
      out[page].raw += buf.length; out[page].gzip += g; out[page].normRaw += n.length;
      const key = norm(f); const prev = out[page].files[key];
      const sha = createHash('sha256').update(n).digest('hex').slice(0, 12);
      out[page].files[key] = prev ? { raw: prev.raw + buf.length, gzip: prev.gzip + g, sha: [prev.sha, sha].sort().join('+'), copies: (prev.copies || 1) + 1 } : { raw: buf.length, gzip: g, sha };
    }
  }
  return out;
};
const a = await read(baseRoot, build(baseRoot, `${prefix}-base`));
const b = await read(patchRoot, build(patchRoot, `${prefix}-patch`));
for (const page of Object.keys(a)) {
  const fa = a[page].files, fb = b[page].files;
  const changed = [...new Set([...Object.keys(fa), ...Object.keys(fb)])].filter((f) => fa[f]?.sha !== fb[f]?.sha).sort();
  console.log(`${page}: files ${Object.values(fa).reduce((n, x) => n + (x.copies || 1), 0)} → ${Object.values(fb).reduce((n, x) => n + (x.copies || 1), 0)}; raw ${a[page].raw} → ${b[page].raw} (${b[page].raw - a[page].raw >= 0 ? '+' : ''}${b[page].raw - a[page].raw}); gzip ${a[page].gzip} → ${b[page].gzip} (${b[page].gzip - a[page].gzip >= 0 ? '+' : ''}${b[page].gzip - a[page].gzip}); files whose content (names normalised) differs: ${changed.length}`);
  for (const f of changed) console.log(`   ${f}: raw ${fa[f]?.raw ?? '—'} → ${fb[f]?.raw ?? '—'}, gzip ${fa[f]?.gzip ?? '—'} → ${fb[f]?.gzip ?? '—'}`);
}
