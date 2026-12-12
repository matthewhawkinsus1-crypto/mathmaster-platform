#!/usr/bin/env node
/*
 * Re-run the "off means off" ledger in one command (for merge day).
 *
 *   node scripts/switch-ledger.mjs                 # check this branch against origin/main
 *   node scripts/switch-ledger.mjs --base <ref> --head <ref>
 *   node scripts/switch-ledger.mjs --table         # also print the per-file counts of the hunks found
 *   node scripts/switch-ledger.mjs --write-pending # add each hunk without a box to its source file's record, box null
 *   node scripts/switch-ledger.mjs --prune         # with --write-pending: drop recorded hunks that are gone
 *   node scripts/switch-ledger.mjs --write         # regenerate the document's counts and per-file blocks from the records
 *
 * What it does, as the ledger's "How the hunks were counted" says: every file
 * under functions/ and src/ that differs between the merge base of <base> and
 * <head>, and <head>; both texts with the district stamp call and the request
 * wrapper taken out (withoutDistrictWiring); `git diff --no-index -U0`; one
 * hunk per @@, a new file one hunk. Each hunk is looked up in its source
 * file's record, docs/plans/switch-ledger/<source file>.json
 * (scripts/lib/switchLedgerRecords.mjs), by what it says, so moved lines keep
 * their box.
 *
 * Exit 0: every hunk has a box, none is (e), no recorded hunk is gone, and the
 * document's generated blocks are what the records generate. Exit 1: any of
 * those is not so (printed, with what to run). Exit 2: git could not answer.
 * Nothing in the repository is changed unless --write-pending or --write is given.
 *
 * Two lanes that both ran --write conflict only in the generated blocks: take
 * either side and run --write again (AGENTS.md, "The switch ledger").
 */
import './lib/operatorLoadGuard.mjs';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { BOX_NAMES, LEDGER_BOXES, classifyHunks, hunksOfDiff, perFileTable, recordWithPending } from './lib/switchLedgerHunks.mjs';
import { LEDGER_DOCUMENT, RECORD_DIR, readLiveRecord, withGeneratedBlocks, writeLiveRecord } from './lib/switchLedgerRecords.mjs';
import { withoutDistrictWiring } from '../tests/platform/helpers/functionsBackendSource.mjs';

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

const record = readLiveRecord(repo);
const result = classifyHunks(filesAndHunks, record);
const hunkTotal = filesAndHunks.reduce((sum, entry) => sum + entry.hunks.length, 0);

console.log(`Off-means-off ledger: ${head} against the merge base ${baseShort} (${baseRef}), stamp call and request wrapper taken out.`);
console.log(`${changed.length} files, ${hunkTotal} hunks.`);
for (const box of LEDGER_BOXES) console.log(`  (${box}) ${BOX_NAMES[box]}: ${result.counts[box]}`);
console.log(`  without a box: ${result.unclassified.length}`);
for (const entry of result.stale) console.error(`GONE: ${entry.file} ${entry.at} [${entry.key}] is recorded but no longer in the diff (undone, rewritten, or on main).`);
if (flag('--table')) console.log(`\n${perFileTable(result.perFile)}\n`);

for (const hunk of result.unclassified) {
  console.error(`NO BOX: ${hunk.file} ${hunk.at} [${hunk.key}]`);
  for (const line of hunk.lines.slice(0, 6)) console.error(`    ${line.slice(0, 160)}`);
  if (hunk.lines.length > 6) console.error(`    … ${hunk.lines.length - 6} more lines`);
}
for (const { hunk } of result.classified.filter(({ entry }) => entry.box === 'e')) console.error(`UNEXPLAINED (e): ${hunk.file} ${hunk.at} [${hunk.key}]`);

const pruned = flag('--write-pending') && flag('--prune');
if (flag('--write-pending')) {
  const next = recordWithPending(record, result.unclassified, { prune: flag('--prune'), stale: result.stale });
  writeLiveRecord(repo, next);
  console.log(`Wrote ${RECORD_DIR}/: ${result.unclassified.length} hunks added with box null${pruned ? `, ${result.stale.length} gone hunks dropped` : ''}.`);
}

const documentPath = path.join(repo, LEDGER_DOCUMENT);
const document = readFileSync(documentPath, 'utf8');
const generated = withGeneratedBlocks(document, readLiveRecord(repo));
if (flag('--write') && generated !== document) {
  writeFileSync(documentPath, generated);
  console.log(`Wrote the generated blocks of ${LEDGER_DOCUMENT}.`);
}
const documentStale = !flag('--write') && generated !== document;

const problems = [];
if (result.unclassified.length) problems.push(`${result.unclassified.length} hunks have no box. Run --write-pending, give each a box in its file under ${RECORD_DIR}/ (and say why in your lane's notes, ${RECORD_DIR}/notes/), then run --write and this again.`);
if (result.counts.e) problems.push(`${result.counts.e} hunks are unexplained (e).`);
if (result.stale.length && !pruned) problems.push(`${result.stale.length} recorded hunks are gone. Run --write-pending --prune (a hunk now on main goes to ${RECORD_DIR}/on-main/ as history), then --write.`);
if (documentStale) problems.push(`The generated blocks of ${LEDGER_DOCUMENT} are not what the records generate. Run --write. (After a merge conflict in them: take either side, then --write.)`);
if (problems.length) {
  for (const problem of problems) console.error(problem);
  process.exit(1);
}
console.log('Every hunk has a box, none is unexplained, and the document is what the records generate.');
