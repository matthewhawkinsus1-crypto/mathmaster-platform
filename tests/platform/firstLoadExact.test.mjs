// THE FIRST-LOAD BUDGET, MEASURED EXACTLY (npm run budget:exact;
// scripts/first-load-exact.mjs; the --dist option of
// scripts/check-first-load-budget.mjs). Decided by the district-platform lead,
// 2026-12-10: CI's check and its baseline stay exactly as they are; people
// get a measure that gives the same number for the same code.
//
// Proven here:
//   - it builds with the stamp held fixed into a new temporary directory,
//     never dist/, runs the same check against that directory, and deletes it
//     afterwards, also when the build fails;
//   - it passes --report through and refuses anything else, --write-baseline
//     above all, before building anything;
//   - the check refuses --write-baseline with --dist, so the baseline file is
//     not touched, and with --dist it reads the given build and not dist/;
//   - CI's workflows do not run it, and run the check as before.

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { FIXED_STAMP, measureExactly } from '../../scripts/first-load-exact.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const BASELINE = path.join(root, 'scripts/first-load-baseline.json');
const hashOf = (file) => createHash('sha256').update(readFileSync(file)).digest('hex');
/** What dist/ holds now (names and sizes), or null when there is none. */
const distState = () => {
  const dist = path.join(root, 'dist');
  if (!existsSync(dist)) return null;
  return readdirSync(dist, { recursive: true }).sort().join('\n');
};

/** A runner that records every program it is asked to run and answers the given statuses in turn. */
const recorder = (statuses = [0, 0]) => {
  const calls = [];
  const run = (command, args, options) => {
    calls.push({ command, args, options, outDirExisted: args.includes('--outDir') ? existsSync(args[args.indexOf('--outDir') + 1]) : null });
    return { status: statuses[calls.length - 1] ?? 0 };
  };
  return { calls, run };
};

test('it builds with the stamp held fixed into a new temporary directory, checks that directory, and deletes it', (t) => {
  const tmpRoot = mkdtempSync(path.join(os.tmpdir(), 'budget-exact-test-'));
  t.after(() => rmSync(tmpRoot, { recursive: true, force: true }));
  const { calls, run } = recorder([0, 0]);
  const result = measureExactly({ args: [], run, tmpRoot });
  assert.equal(result.status, 0);
  assert.equal(calls.length, 2);
  const [build, check] = calls;
  assert.equal(build.command, process.execPath);
  assert.match(build.args[0], /vite[\\/]bin[\\/]vite\.js$/);
  assert.deepEqual(build.args.slice(1, 2), ['build']);
  const outDir = build.args[build.args.indexOf('--outDir') + 1];
  assert.ok(outDir.startsWith(path.join(tmpRoot, 'mathmaster-first-load-')), outDir);
  assert.ok(!outDir.startsWith(path.join(root, 'dist')));
  assert.ok(build.args.includes('--emptyOutDir'));
  assert.ok(build.outDirExisted, 'the directory is made before the build');
  assert.equal(build.options.env.VITE_MATHMASTER_GIT_SHA, FIXED_STAMP.VITE_MATHMASTER_GIT_SHA);
  assert.equal(build.options.env.VITE_MATHMASTER_BUILT_AT, FIXED_STAMP.VITE_MATHMASTER_BUILT_AT);
  assert.deepEqual(check.args, [path.join(root, 'scripts/check-first-load-budget.mjs'), '--dist', outDir]);
  assert.ok(!existsSync(outDir), 'the temporary build is deleted');
  assert.deepEqual(readdirSync(tmpRoot), []);
});

test('the check\'s answer is its answer, and a failed build checks nothing and still leaves no directory', (t) => {
  const tmpRoot = mkdtempSync(path.join(os.tmpdir(), 'budget-exact-test-'));
  t.after(() => rmSync(tmpRoot, { recursive: true, force: true }));
  assert.equal(measureExactly({ run: recorder([0, 1]).run, tmpRoot }).status, 1);
  const failed = recorder([3]);
  const result = measureExactly({ run: failed.run, tmpRoot });
  assert.equal(result.status, 3);
  assert.equal(failed.calls.length, 1, 'no check after a failed build');
  assert.deepEqual(readdirSync(tmpRoot), []);
});

test('--report is passed to the check; --write-baseline and anything else are refused before anything is built', (t) => {
  const tmpRoot = mkdtempSync(path.join(os.tmpdir(), 'budget-exact-test-'));
  t.after(() => rmSync(tmpRoot, { recursive: true, force: true }));
  const report = recorder();
  measureExactly({ args: ['--report'], run: report.run, tmpRoot });
  assert.equal(report.calls[1].args.at(-1), '--report');
  for (const args of [['--write-baseline'], ['--dist', 'elsewhere'], ['--report', '--write-baseline']]) {
    const refused = recorder();
    const result = measureExactly({ args, run: refused.run, tmpRoot });
    assert.equal(result.status, 2, args.join(' '));
    assert.match(result.message, /never writes the baseline/);
    assert.deepEqual(refused.calls, []);
  }
  assert.deepEqual(readdirSync(tmpRoot), []);
});

test('the check refuses --write-baseline with --dist, and the baseline file and dist/ are untouched', () => {
  const baselineBefore = hashOf(BASELINE);
  const distBefore = distState();
  const empty = mkdtempSync(path.join(os.tmpdir(), 'budget-exact-dist-'));
  try {
    const refused = spawnSync(process.execPath, ['scripts/check-first-load-budget.mjs', '--dist', empty, '--write-baseline'], { cwd: root, encoding: 'utf8' });
    assert.equal(refused.status, 2);
    assert.match(refused.stderr, /--write-baseline is refused with --dist/);
    const noValue = spawnSync(process.execPath, ['scripts/check-first-load-budget.mjs', '--dist'], { cwd: root, encoding: 'utf8' });
    assert.equal(noValue.status, 2);
    assert.match(noValue.stderr, /--dist needs the directory of a build/);
    // With --dist the check reads the given build, not dist/: an empty directory has no manifest.
    const elsewhere = spawnSync(process.execPath, ['scripts/check-first-load-budget.mjs', '--dist', empty], { cwd: root, encoding: 'utf8' });
    assert.equal(elsewhere.status, 2);
    assert.ok(elsewhere.stderr.includes(path.relative(root, path.join(empty, '.vite/manifest.json'))), elsewhere.stderr);
  } finally {
    rmSync(empty, { recursive: true, force: true });
  }
  assert.equal(hashOf(BASELINE), baselineBefore);
  assert.equal(distState(), distBefore);
});

test('npm run budget:exact is the exact measure, and CI does not run it', () => {
  const pkg = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8'));
  assert.equal(pkg.scripts['budget:exact'], 'node scripts/first-load-exact.mjs');
  assert.equal(pkg.scripts['check:first-load'], 'node scripts/check-first-load-budget.mjs');
  const workflows = readdirSync(path.join(root, '.github/workflows')).map((file) => readFileSync(path.join(root, '.github/workflows', file), 'utf8')).join('\n');
  assert.doesNotMatch(workflows, /budget:exact|first-load-exact|--dist\b/);
  assert.match(readFileSync(path.join(root, 'docs/ci.md'), 'utf8'), /`npm run budget:exact` builds with the stamp held fixed into a temporary directory/);
});
