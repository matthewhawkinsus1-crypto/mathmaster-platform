// THE REPOSITORY'S storage.rules REFUSES EVERY BROWSER, AND IS THE ONE firebase.json DEPLOYS
// (docs/plans/2026-12-19-lesson-import-storage-rules.md). The emulator test (tests/integration/storageRules) holds the
// behaviour; this holds, without the emulator, that the file says only that, so an edit that opens a path is caught
// by every run of the suite and not only by the emulator one.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const rules = readFileSync(path.join(repoRoot, 'storage.rules'), 'utf8');
const code = rules.replace(/\/\/.*$/gm, '');

test('storage.rules has one match, for every path, and its only permission is `if false`', () => {
  const allows = [...code.matchAll(/\ballow\s+([^:;]+?)\s*:\s*if\s+([^;]+);/g)].map(([, what, condition]) => [what.trim(), condition.trim()]);
  assert.deepEqual(allows, [['read, write', 'false']]);
  const matches = [...code.matchAll(/\bmatch\s+(\S+)\s*\{/g)].map(([, pattern]) => pattern);
  assert.deepEqual(matches, ['/b/{bucket}/o', '/{allPaths=**}']);
  assert.doesNotMatch(code, /request\.auth|request\.resource|resource\.|token|if\s+true|\bcreate\b|\bget\b|\blist\b|\bupdate\b|\bdelete\b/, 'no condition, no per-operation rule');
  assert.match(code, /rules_version\s*=\s*'2'/);
  assert.match(code, /service\s+firebase\.storage/);
});

test('firebase.json deploys that file as the storage target, and says nothing else about storage', () => {
  const config = JSON.parse(readFileSync(path.join(repoRoot, 'firebase.json'), 'utf8'));
  assert.deepEqual(config.storage, { rules: 'storage.rules' });
});

test('the comment says plainly that it replaces the bucket\'s rules, and that the switch waits for it', () => {
  assert.match(rules, /TAKES EFFECT ONLY WHEN THE OWNER DEPLOYS IT/);
  assert.match(rules, /REPLACES the\s+\/\/\s*bucket's current rules/);
  assert.match(rules, /aiLessonImport must not go on in any district\s+\/\/\s*until this is deployed/);
  const readme = readFileSync(path.join(repoRoot, 'docs/plans/2026-12-19-lesson-import-storage-rules.md'), 'utf8');
  assert.match(readme, /must not go on in any district until this is deployed/i);
});

test('no page of the app uses the browser\'s Storage SDK, so closing the bucket to browsers takes nothing from it', () => {
  const found = [];
  const walk = (dir) => {
    for (const entry of readdirSync(path.join(repoRoot, dir), { withFileTypes: true })) {
      const full = `${dir}/${entry.name}`;
      if (entry.isDirectory()) walk(full);
      else if (/\.(jsx?|mjs|ts|tsx)$/.test(entry.name) && /firebase\/storage|getStorage\(|uploadBytes|getDownloadURL|firebasestorage\.googleapis/.test(readFileSync(path.join(repoRoot, full), 'utf8'))) found.push(full);
    }
  };
  walk('src');
  assert.deepEqual(found, []);
});
