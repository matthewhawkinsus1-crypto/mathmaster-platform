// THE INVENTORY OF THE CROSS-DISTRICT LANE, MADE BY PROGRAM.
//
//   node slice-patches/cross-district-attack/inventory/build-inventory.mjs [--write]
//
// One row for every deployed function of both codebases (as the Firebase CLI reads them:
// scripts/lib/functionsInventory.mjs), every `match` of firestore.rules and storage.rules with its full
// path, and the Realtime Database rules file. Nothing is typed by hand here, so nothing is missed by hand.
// The second codebase's functions are read from its source (its packages need not be installed).
// What holds each row is kept beside this file (held-by.json) and joined in.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../..');
const read = (file) => readFileSync(path.join(repo, file), 'utf8');

/** Every `match` of a rules file, nested ones with their full path: [{ path, line }]. */
export const rulesMatches = (source) => {
  const rows = [];
  const stack = [];
  let depth = 0;
  let inBlockComment = false;
  source.split('\n').forEach((raw, index) => {
    let line = raw;
    if (inBlockComment) {
      const end = line.indexOf('*/');
      if (end === -1) return;
      line = line.slice(end + 2);
      inBlockComment = false;
    }
    line = line.replace(/\/\*.*?\*\//g, '');
    const open = line.indexOf('/*');
    if (open !== -1) { line = line.slice(0, open); inBlockComment = true; }
    line = line.replace(/\/\/.*$/, '');
    const found = line.match(/^\s*match\s+(\/\S+)\s*\{/);
    if (found) {
      const parent = stack.length ? stack[stack.length - 1].path : '';
      const full = `${parent}${found[1]}`;
      stack.push({ path: full, depth });
      rows.push({ path: full, line: index + 1 });
    }
    // Braces outside strings and path captures ({name} inside a match path is not a block).
    const code = line.replace(/^\s*match\s+\/\S+/, 'match').replace(/'[^']*'|"[^"]*"/g, '').replace(/\$\([^)]*\)/g, '');
    for (const char of code) {
      if (char === '{') depth += 1;
      if (char === '}') {
        depth -= 1;
        if (stack.length && stack[stack.length - 1].depth === depth) stack.pop();
      }
    }
  });
  return rows;
};

const SERVICE_ROOTS = ['/databases/{database}/documents', '/b/{bucket}/o'];
const shorten = (full) => SERVICE_ROOTS.reduce((text, root) => (text.startsWith(root) ? text.slice(root.length) || '/' : text), full);

const deployed = (codebase) => JSON.parse(execFileSync(process.execPath, ['scripts/lib/functionsInventory.mjs', codebase, '--json'], { cwd: repo, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })).functions;

/** The second codebase, from its source: `exports.NAME = onCall(` and its like. */
const fromSource = (file) => [...read(file).matchAll(/^exports\.(\w+)\s*=\s*(onCall|onRequest|onSchedule|onDocument\w+)\(/gm)]
  .map(([, name, maker]) => ({ name, trigger: maker === 'onCall' ? 'callable' : maker === 'onRequest' ? 'https' : maker === 'onSchedule' ? 'schedule' : 'event' }));

const moduleOf = (() => {
  const modules = ['entry.js', 'platformEntry.js', 'classroomSectionEntry.js', 'classroomSectionForceEntry.js',
    ...[...read('functions/index.js').matchAll(/require\("\.\/(\w+)"\)/g)].map(([, name]) => `${name}.js`).filter((name) => name.endsWith('Functions.js'))];
  const owner = new Map();
  for (const file of modules) {
    if (!existsSync(path.join(repo, 'functions', file))) continue;
    for (const [, name] of read(`functions/${file}`).matchAll(/^exports\.(\w+)\s*=/gm)) if (!owner.has(name)) owner.set(name, `functions/${file}`);
  }
  return (name) => owner.get(name) ?? 'functions/ (entry chain)';
})();

export const buildInventory = () => {
  const rows = [];
  for (const fn of deployed('functions')) rows.push({ id: `function:default:${fn.name}`, kind: fn.trigger, name: fn.name, where: moduleOf(fn.name), ...(fn.schedule ? { schedule: fn.schedule } : {}) });
  for (const fn of fromSource('functions-path-admin/index.js')) rows.push({ id: `function:path-admin:${fn.name}`, kind: fn.trigger, name: fn.name, where: 'functions-path-admin/index.js' });
  for (const match of rulesMatches(read('firestore.rules'))) {
    if (SERVICE_ROOTS.includes(match.path)) continue;
    rows.push({ id: `firestore-rule:${shorten(match.path)}`, kind: 'firestore rule', name: shorten(match.path), where: `firestore.rules:${match.line}` });
  }
  for (const match of rulesMatches(read('storage.rules'))) {
    if (SERVICE_ROOTS.includes(match.path)) continue;
    rows.push({ id: `storage-rule:${shorten(match.path)}`, kind: 'storage rule', name: shorten(match.path), where: `storage.rules:${match.line}` });
  }
  rows.push({ id: 'database-rule:/', kind: 'realtime database rule', name: '/', where: 'database.rules.json' });
  return rows;
};

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const rows = buildInventory();
  const heldFile = path.join(here, 'held-by.json');
  const held = existsSync(heldFile) ? JSON.parse(readFileSync(heldFile, 'utf8')) : {};
  const joined = rows.map((row) => ({ ...row, ...(held[row.id] ?? { state: 'not yet judged', heldBy: '' }) }));
  const counts = {};
  for (const row of joined) counts[row.kind] = (counts[row.kind] ?? 0) + 1;
  const unknown = Object.keys(held).filter((id) => !rows.some((row) => row.id === id));
  const cell = (text) => String(text ?? '').replace(/\|/g, '\\|');
  const page = [
    '# The inventory: every function, rule, trigger and job, one row each',
    '',
    'Made by program (`node slice-patches/cross-district-attack/inventory/build-inventory.mjs --write`), from the deployed functions of both codebases and the rules files as they are on this tree. Emulators and made-up districts only.',
    '',
    `Rows: ${joined.length}. ${Object.entries(counts).map(([kind, n]) => `${kind}: ${n}`).join('; ')}.`,
    '',
    '| Kind | Name | Where | State | Held by |',
    '| --- | --- | --- | --- | --- |',
    ...joined.map((row) => `| ${row.kind} | \`${cell(row.name)}\` | ${row.where} | ${cell(row.state)} | ${cell(row.heldBy)} |`),
    '',
  ].join('\n');
  if (unknown.length) { console.error(`held-by.json names rows the inventory does not have: ${unknown.join(', ')}`); process.exitCode = 1; }
  if (process.argv.includes('--write')) {
    writeFileSync(path.join(here, 'inventory.json'), `${JSON.stringify(joined, null, 1)}\n`);
    writeFileSync(path.join(here, 'inventory.md'), page);
  }
  console.log(`Rows: ${joined.length}. ${JSON.stringify(counts)}. Not yet judged: ${joined.filter((row) => row.state === 'not yet judged').length}.`);
}
