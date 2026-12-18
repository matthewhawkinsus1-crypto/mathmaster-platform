#!/usr/bin/env node
/*
 * Tests affected by this change.
 *
 *   node scripts/tests-affected.mjs                       # against origin/main, this branch and the working tree
 *   node scripts/tests-affected.mjs --base <ref>          # against another base
 *   node scripts/tests-affected.mjs --files a.js,b.jsx    # named files instead of git
 *   node scripts/tests-affected.mjs --run                 # run the list (node --test)
 *   node scripts/tests-affected.mjs --why                 # say why each test is on the list
 *   node scripts/tests-affected.mjs --direct              # only tests that import, name or ARE a changed file (not folder scans)
 *   node scripts/tests-affected.mjs --json
 *
 * It reads the changed files and the import graph and named paths of every
 * test (scripts/lib/testsAffected.mjs) and prints the platform test files the
 * change can reach, erring toward more. It says plainly when the change is too
 * wide for that (functions/shared, rules, build configuration, package files,
 * CI) and the whole suite is required. It NEVER replaces
 * `npm run test:platform` before a head is named: it is for a first look, an
 * audit's quick read, and the lead's own checks.
 */
import './lib/operatorLoadGuard.mjs';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { affectedBy, buildReach } from './lib/testsAffected.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const option = (name, fallback = null) => { const i = args.indexOf(name); return i === -1 ? fallback : args[i + 1]; };
const flag = (name) => args.includes(name);

const git = (gitArgs) => {
  const run = spawnSync('git', gitArgs, { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  if (run.status !== 0) { console.error(`git ${gitArgs.join(' ')} failed:\n${run.stderr}`); process.exit(2); }
  return run.stdout.split('\n').filter(Boolean);
};

const changedFiles = () => {
  if (option('--files')) return option('--files').split(',').map((file) => file.trim()).filter(Boolean);
  const base = option('--base', 'origin/main');
  const committed = git(['diff', '--name-only', '--no-renames', `${base}...HEAD`]);
  const working = git(['diff', '--name-only', '--no-renames', 'HEAD']);
  const untracked = git(['ls-files', '--others', '--exclude-standard']);
  return [...new Set([...committed, ...working, ...untracked])];
};

const result = affectedBy(root, changedFiles(), buildReach(root));
if (flag('--json')) {
  console.log(JSON.stringify({ changed: result.changed, wide: result.wide, direct: result.direct, affected: result.affected, wholeSuiteRequired: result.wide.length > 0 }, null, 2));
} else {
  console.log(`${result.changed.length} changed file(s); ${result.affected.length} test file(s) can reach them: ${result.direct.length} import, name or are a changed file; ${result.affected.length - result.direct.length} more only scan a folder that holds one.`);
  if (result.wide.length) {
    console.log('\nWHOLE SUITE REQUIRED: this change is too wide for a short list.');
    result.wide.slice(0, 8).forEach(({ file, why }) => console.log(`  ${file}: ${why}`));
    console.log('The list below is only the minimum. Run `npm run test:platform`.');
  }
  if (result.reachesNothing.length) {
    console.log(`\nNo test reaches: ${result.reachesNothing.slice(0, 12).join(', ')}${result.reachesNothing.length > 12 ? ', …' : ''}`);
    console.log('(That is a statement about these tests, not a promise: a change no test reads is still checked by the whole suite.)');
  }
  const show = (test) => console.log(flag('--why') ? `${test}  <- ${result.reasons.get(test).join('; ')}` : test);
  console.log('\nDirect:');
  result.direct.forEach(show);
  if (!flag('--direct')) {
    console.log('\nFolder scans (a test that walks a folder reaches every file under it):');
    result.affected.filter((test) => !result.direct.includes(test)).forEach(show);
  }
  console.log('\nThis never replaces the whole-suite gate (`npm run test:platform`) before a head is named.');
}
const toRun = flag('--direct') ? result.direct : result.affected;
if (flag('--run') && toRun.length) {
  const run = spawnSync(process.execPath, ['--test', ...toRun], { cwd: root, stdio: 'inherit' });
  process.exitCode = run.status ?? 1;
}
