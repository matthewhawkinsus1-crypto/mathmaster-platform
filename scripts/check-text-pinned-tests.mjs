#!/usr/bin/env node
/*
 * THE STANDING CHECK OF TESTS THAT FIND BACKEND CODE BY ITS TEXT
 * (docs/plans/2026-12-10-text-pinned-tests-audit.md, "The standing check").
 * A tool for people and for a release condition; not part of the required gate.
 *
 *   node scripts/check-text-pinned-tests.mjs [--tree <checkout>] [--baseline <file>] [--backend <dir,…>] [--jobs <n>] [--only <test,…>] [--json]
 *   node scripts/check-text-pinned-tests.mjs --write-baseline [--tree <checkout>] [--baseline <file>]
 *
 * Runs every test under <checkout>/tests that may read backend text
 * (scripts/lib/textPinnedRun.mjs), each with the instrument, and fails (exit 1)
 * when, compared with the baseline:
 *   - a test cuts a piece that starts at a top-level declaration and runs on
 *     into the next one ("swallow"), or
 *   - a test's search of backend text for something naming a function the
 *     district request wrapper wraps found nothing, finds it with the wrapper
 *     taken out, and is not read as an absence by the test ("unmatched"),
 * that the baseline does not hold; or when a test fails or leaves no record
 * ("unmeasured": it cannot be judged). Findings the baseline holds and no
 * longer occur are reported; lower the baseline with --write-baseline.
 *
 * The baseline may only go down: --write-baseline refuses to add a finding to
 * an existing baseline. It writes a new one only where none exists.
 *
 * Defaults: --tree is this checkout, --baseline is
 * scripts/text-pinned-baseline.json in this checkout, --backend is
 * functions,functions-path-admin (the folders whose text is the backend's, read
 * as written; a vendor/ folder, a copy made at deploy, is skipped), --jobs is
 * the number of processors. Exit 2 on a usage error.
 */
import './lib/operatorLoadGuard.mjs';
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { measureTree, testsThatMayReadBackend } from './lib/textPinnedRun.mjs';
import { againstBaseline, findingsOf, withoutWrapper, wrappedNamesIn } from './lib/textPinnedFindings.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const option = (name, fallback = null) => {
  const at = args.indexOf(name);
  return at === -1 ? fallback : args[at + 1];
};
const usage = (message) => {
  process.stderr.write(`${message}\nUsage: node scripts/check-text-pinned-tests.mjs [--tree <checkout>] [--baseline <file>] [--backend <dir,…>] [--jobs <n>] [--only <test,…>] [--json] [--write-baseline]\n`);
  process.exit(2);
};

const tree = path.resolve(option('--tree', ROOT));
const baselineFile = path.resolve(option('--baseline', path.join(ROOT, 'scripts', 'text-pinned-baseline.json')));
const jobs = Number(option('--jobs', os.availableParallelism?.() ?? os.cpus().length));
const backend = String(option('--backend', 'functions,functions-path-admin')).split(',').map((dir) => dir.trim()).filter(Boolean);
if (!existsSync(path.join(tree, 'functions'))) usage(`${tree} has no functions/`);
if (!Number.isInteger(jobs) || jobs < 1) usage('--jobs takes a whole number, 1 or more');
if (!backend.length) usage('--backend names at least one folder');

/** The source of every backend file in the tree, as written. */
const backendText = (dir) => readdirSync(dir, { withFileTypes: true }).map((entry) => {
  if (entry.name === 'node_modules' || entry.name === 'vendor' || entry.name.startsWith('.')) return '';
  const full = path.join(dir, entry.name);
  if (entry.isDirectory()) return backendText(full);
  return /\.(?:js|mjs|cjs)$/.test(entry.name) ? readFileSync(full, 'utf8') : '';
}).join('\n');

const readBaseline = () => {
  if (!existsSync(baselineFile)) return null;
  const parsed = JSON.parse(readFileSync(baselineFile, 'utf8'));
  if (!Array.isArray(parsed.findings)) throw new Error(`${baselineFile} has no "findings" list`);
  return parsed.findings;
};

const only = option('--only');
const tests = only ? only.split(',').filter(Boolean) : testsThatMayReadBackend(tree);
const written = backend.filter((dir) => existsSync(path.join(tree, dir))).map((dir) => backendText(path.join(tree, dir))).join('\n');
const wrappedNames = wrappedNamesIn(written);
const unwrappedText = withoutWrapper(written);
const results = await measureTree({ tree, tests, jobs, env: { TEXT_PINNED_BACKEND: backend.join(',') }, onProgress: flag('--json') ? () => {} : (done, all) => { if (done % 50 === 0 || done === all) process.stderr.write(`${done}/${all}\n`); } });
const testSource = (file) => {
  try { return readFileSync(path.join(tree, file), 'utf8'); } catch { return null; }
};
const findings = findingsOf(results, { wrappedNames, unwrappedText, testSource });
const baseline = readBaseline();

if (flag('--write-baseline')) {
  const { added, unmeasured } = againstBaseline(findings, baseline ?? []);
  if (unmeasured.length) {
    process.stderr.write(`Not written: ${unmeasured.length} test(s) could not be judged:\n${unmeasured.map((finding) => `  ${finding.test}: ${finding.detail}`).join('\n')}\n`);
    process.exit(1);
  }
  if (baseline && added.length) {
    process.stderr.write(`Not written: the baseline may only go down, and these are new:\n${added.map((finding) => `  ${finding.key}`).join('\n')}\n`);
    process.exit(1);
  }
  const keys = findings.map((finding) => finding.key); // none is unmeasured: refused above
  writeFileSync(baselineFile, `${JSON.stringify({
    about: 'Findings of scripts/check-text-pinned-tests.mjs that are known and not yet fixed. May only go down.',
    findings: keys,
  }, null, 2)}\n`);
  process.stdout.write(`Wrote ${keys.length} finding(s) to ${path.relative(process.cwd(), baselineFile) || baselineFile} (was ${baseline ? baseline.length : 'none'}).\n`);
  process.exit(0);
}

const verdict = againstBaseline(findings, baseline ?? []);
if (flag('--json')) {
  process.stdout.write(`${JSON.stringify({ tests: results.length, wrapped: wrappedNames.size, findings, ...verdict }, null, 2)}\n`);
} else {
  const lines = [`${results.length} test file(s) run in ${tree}; ${wrappedNames.size} wrapped function(s); ${findings.length} finding(s), ${baseline ? baseline.length : 0} in the baseline.`];
  for (const finding of verdict.added) lines.push(`NEW ${finding.kind}: ${finding.test} (${finding.site}): ${finding.detail}`);
  for (const finding of verdict.unmeasured) lines.push(`UNMEASURED: ${finding.test}: ${finding.detail}`);
  for (const key of verdict.removed) lines.push(`gone (lower the baseline with --write-baseline): ${key}`);
  lines.push(verdict.ok ? 'OK: nothing beyond the baseline.' : 'FAILED.');
  process.stdout.write(`${lines.join('\n')}\n`);
}
process.exit(verdict.ok ? 0 : 1);
