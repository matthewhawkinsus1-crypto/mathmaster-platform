#!/usr/bin/env node
/*
 * DO THE TESTS THAT READ THE BACKEND AS TEXT SEE THROUGH THE REQUEST WRAPPER?
 *
 * A function under the district request wrapper (functions/lib/districtRequest.js)
 * reads `onCall(withCallerDistrict("name", handler))` and closes `}));`. A test
 * that cuts a function at its `\n});\n`, or matches `onCall(async (request)`,
 * would run on into the next function or stop seeing it, and still pass while
 * holding nothing (eight did; 2fab09e6). Text contracts read the backend
 * through tests/platform/helpers/functionsBackendSource.mjs, which takes the
 * wrapper out; a test that reads a module by name does not.
 *
 * This runs the tests (by default every test under tests/platform and
 * tests/tools that names a backend file or the helper) with a preload
 * (scripts/lib/wrapperBlindSearchProbe.mjs) that repeats each of their text
 * searches on the text with the wrapper taken out, and lists every search that
 * finds a different place. Run it after wrapping a module:
 *
 *   node scripts/check-wrapper-blind-text-contracts.mjs [test files...]
 *   WRAP_PROBE_SEEN=1 node scripts/...   also lists every place a test searches
 *                                        wrapped text, disturbed or not
 *
 * Exit 1 when a cut or a scan the wrapper disturbs is found. Not part of the
 * test suite: it runs about a thousand files under a patched String.
 */
import './lib/operatorLoadGuard.mjs';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const probe = path.join(repoRoot, 'scripts/lib/wrapperBlindSearchProbe.mjs');
const READS_BACKEND = /functions\/|functionsBackendSource|functionsDeclaration|functionsModuleDefining|Functions\.js|Entry\.js|entry\.js/;

const testFilesUnder = (directory, found = []) => {
  for (const entry of readdirSync(directory)) {
    const full = path.join(directory, entry);
    if (statSync(full).isDirectory()) testFilesUnder(full, found);
    else if (entry.endsWith('.test.mjs') && READS_BACKEND.test(readFileSync(full, 'utf8'))) found.push(path.relative(repoRoot, full));
  }
  return found;
};

const files = process.argv.slice(2).length
  ? process.argv.slice(2)
  : [...testFilesUnder(path.join(repoRoot, 'tests/platform')), ...testFilesUnder(path.join(repoRoot, 'tests/tools'))].sort();
const scratch = mkdtempSync(path.join(tmpdir(), 'wrapper-blind-'));
const out = path.join(scratch, 'records.jsonl');
console.log(`Running ${files.length} test files with the wrapper-blind search probe...`);
const run = spawnSync(process.execPath, ['--test', '--test-concurrency=3', ...files], {
  cwd: repoRoot,
  env: { ...process.env, WRAP_PROBE_OUT: out, NODE_OPTIONS: `${process.env.NODE_OPTIONS || ''} --import ${probe}`.trim() },
  encoding: 'utf8',
  maxBuffer: 1 << 30,
});
const summary = (run.stdout.match(/^# (?:tests|pass|fail) \d+$/gm) || []).join(', ');
let records = [];
try {
  records = readFileSync(out, 'utf8').split('\n').filter(Boolean).map((line) => JSON.parse(line));
} catch {
  // no record at all: nothing the wrapper disturbed
}
rmSync(scratch, { recursive: true, force: true });

// What each record is. A line split is how topLevelDeclaration works (its end,
// the last closing line at column 0, is the statement's own end, wrapper or
// not) and how a by-name scan of a module walks it: listed, for reading. The
// parser's line index (scripts/lib/functionsImportGraph.mjs) counts the line of
// the require of the wrapper: not a cut.
const where = (record) => `${path.relative(repoRoot, record.file)} — ${record.at.replace(/^at /, '').replace(`file://${repoRoot}/`, '')}`;
const kindOf = (record) => {
  if (record.kind.startsWith('seen ')) return 'seen';
  if (record.kind === 'split-lines') return 'line scan';
  if (record.needle === '\n' && /functionsImportGraph\.mjs/.test(record.at)) return 'parser line index';
  return 'disturbed';
};
const groups = new Map();
for (const record of records) {
  const kind = kindOf(record);
  const key = `${kind}\u0000${where(record)}\u0000${record.kind} ${JSON.stringify(record.needle)}`;
  groups.set(key, (groups.get(key) || 0) + 1);
}
const listed = (kind) => [...groups].filter(([key]) => key.startsWith(`${kind}\u0000`)).map(([key, count]) => {
  const [, at, search] = key.split('\u0000');
  return `  ${at}\n      ${search}${count > 1 ? ` (${count} times)` : ''}`;
});
console.log(`Tests: ${summary || 'no summary'} (exit ${run.status}).`);
if (process.env.WRAP_PROBE_SEEN === '1') {
  const lines = listed('seen');
  console.log(`\nEvery place a test searches wrapped backend text: ${lines.length}`);
  lines.forEach((line) => console.log(line));
}
for (const kind of ['disturbed', 'line scan', 'parser line index']) {
  const lines = listed(kind);
  console.log(`\n${kind === 'disturbed' ? 'SEARCHES THE WRAPPER DISTURBS' : kind === 'line scan' ? 'Line scans of wrapped text (read each)' : 'The parser\'s line index (not a cut)'}: ${lines.length}`);
  lines.forEach((line) => console.log(line));
}
process.exitCode = listed('disturbed').length ? 1 : 0;
