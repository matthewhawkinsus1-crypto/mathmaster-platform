#!/usr/bin/env node
/*
 * Re-run the "off means off" ledger in one command (for merge day).
 *
 *   node scripts/switch-ledger.mjs                 # check this branch against origin/main
 *   node scripts/switch-ledger.mjs --base <ref> --head <ref>
 *   node scripts/switch-ledger.mjs --table         # also print the ledger's "Per file" table
 *   node scripts/switch-ledger.mjs --write-pending # add each hunk without a box to the record, box null
 *   node scripts/switch-ledger.mjs --prune         # with --write-pending: drop recorded hunks that are gone
 *
 * What it does, as the ledger's "How the hunks were counted" says: every file
 * under functions/ and src/ that differs between the merge base of <base> and
 * <head>, and <head>; both texts with the district stamp call and the request
 * wrapper taken out (withoutDistrictWiring); `git diff --no-index -U0`; one
 * hunk per @@, a new file one hunk. Each hunk is looked up in
 * docs/plans/switch-ledger-classes.json by what it says, so moved lines keep
 * their box.
 *
 * Exit 0: every hunk has a box and none is (e). Exit 1: a hunk has no box
 * (printed, with where it is), or a hunk is (e). Exit 2: git could not answer.
 * Nothing in the repository is changed unless --write-pending is given.
 */
import './lib/operatorLoadGuard.mjs';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { BOX_NAMES, LEDGER_BOXES, classifyHunks, hunksOfDiff, perFileTable, recordWithPending } from './lib/switchLedgerHunks.mjs';
import { withoutDistrictWiring } from '../tests/platform/helpers/functionsBackendSource.mjs';

const RECORD = 'docs/plans/switch-ledger-classes.json';
const SCOPE = ['functions', 'src'];
const repo = process.cwd();

const args = process.argv.slice(2);
const option = (name, fallback) => {
  const index = args.indexOf(name);
  return index === -1 ? fallback : args[index + 1];
};
const flag = (name) => args.includes(name);
const baseRef = option('--base', 'origin/main');
const headRef = option('--head', 'HEAD');

const git = (gitArgs, { allowFail = false } = {}) => {
  const run = spawnSync('git', gitArgs, { cwd: repo, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
  if (run.status !== 0 && !allowFail) {
    console.error(`git ${gitArgs.join(' ')} failed:\n${run.stderr}`);
    process.exit(2);
  }
  return run;
};

const head = git(['rev-parse', '--short', headRef]).stdout.trim();
const base = git(['merge-base', baseRef, headRef]).stdout.trim();
const baseShort = git(['rev-parse', '--short', base]).stdout.trim();

const stripped = (file, text) => {
  if (!/\.(c?js|mjs|jsx)$/.test(file)) return text;
  try {
    return withoutDistrictWiring(text);
  } catch {
    return text;
  }
};

const changed = git(['diff', '--no-renames', '--name-status', base, head, '--', ...SCOPE]).stdout
  .split('\n').filter(Boolean).map((line) => {
    const [status, file] = line.split('\t');
    return { status: status[0], file };
  });

const work = mkdtempSync(path.join(os.tmpdir(), 'switch-ledger-'));
const filesAndHunks = [];
try {
  for (const { status, file } of changed) {
    const mainText = status === 'A' ? '' : git(['show', `${base}:${file}`]).stdout;
    const headText = status === 'D' ? '' : git(['show', `${head}:${file}`]).stdout;
    const mainPath = path.join(work, 'main');
    const headPath = path.join(work, 'head');
    writeFileSync(mainPath, stripped(file, mainText));
    writeFileSync(headPath, stripped(file, headText));
    const diff = git(['diff', '--no-index', '--no-color', '-U0', mainPath, headPath], { allowFail: true });
    if (diff.status > 1) {
      console.error(`git diff failed on ${file}:\n${diff.stderr}`);
      process.exit(2);
    }
    filesAndHunks.push({ file, status, hunks: hunksOfDiff(file, diff.stdout, status) });
  }
} finally {
  rmSync(work, { recursive: true, force: true });
}

const record = JSON.parse(readFileSync(path.join(repo, RECORD), 'utf8'));
const result = classifyHunks(filesAndHunks, record);
const hunkTotal = filesAndHunks.reduce((sum, entry) => sum + entry.hunks.length, 0);

console.log(`Off-means-off ledger: ${head} against the merge base ${baseShort} (${baseRef}), stamp call and request wrapper taken out.`);
console.log(`${changed.length} files, ${hunkTotal} hunks.`);
for (const box of LEDGER_BOXES) console.log(`  (${box}) ${BOX_NAMES[box]}: ${result.counts[box]}`);
console.log(`  without a box: ${result.unclassified.length}`);
if (result.stale.length) console.log(`${result.stale.length} recorded hunks are no longer in the diff (undone or rewritten); --write-pending --prune drops them.`);
if (flag('--table')) console.log(`\n${perFileTable(result.perFile)}\n`);

for (const hunk of result.unclassified) {
  console.error(`NO BOX: ${hunk.file} ${hunk.at} [${hunk.key}]`);
  for (const line of hunk.lines.slice(0, 6)) console.error(`    ${line.slice(0, 160)}`);
  if (hunk.lines.length > 6) console.error(`    … ${hunk.lines.length - 6} more lines`);
}
for (const { hunk } of result.classified.filter(({ entry }) => entry.box === 'e')) console.error(`UNEXPLAINED (e): ${hunk.file} ${hunk.at} [${hunk.key}]`);

if (flag('--write-pending')) {
  const next = recordWithPending(record, result.unclassified, { prune: flag('--prune'), stale: result.stale });
  writeFileSync(path.join(repo, RECORD), `${JSON.stringify({ ...next, head, base: baseShort }, null, 1)}\n`);
  console.log(`Wrote ${RECORD}: ${result.unclassified.length} hunks added with box null${flag('--prune') ? `, ${result.stale.length} stale hunks dropped` : ''}.`);
}

if (result.unclassified.length || result.counts.e) {
  console.error(result.unclassified.length
    ? `${result.unclassified.length} hunks have no box. Classify each in ${RECORD} (and the ledger's appendix), then run this again.`
    : `${result.counts.e} hunks are unexplained (e).`);
  process.exit(1);
}
console.log('Every hunk has a box, and none is unexplained.');
