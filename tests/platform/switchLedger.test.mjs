// EVERY SWITCH HAS A ROW IN THE "OFF MEANS OFF" LEDGER
// (docs/plans/2026-12-11-what-changes-with-every-switch-off.md, "The switches").
//
// The ledger is how the owner and the coordinator see that, with every switch
// as shipped, today's district gets main's behaviour apart from the approved
// visible items. It is only true while it lists every switch. This test
// finds the switches in the code, not in a list of its own:
//
//   - every object named DISTRICT_TENANCY or ending in _SWITCHES that a file
//     under functions/shared or functions/lib declares with Object.freeze
//     (so a new one, such as the connectors lane's OUTSIDE_ID_SWITCHES, is
//     found the day it is written);
//   - every district feature switch (DISTRICT_FEATURES), whose value as
//     shipped is the current district's.
//
//   - every top-level true/false constant (`const NAME = true;` or `false;`)
//     in functions/ and src/: a switch held in code, such as
//     SEAL_TEACHER_TOKENS. Its value is read from the text, so a browser
//     file need not be loaded.
//
// Each must have a row whose "As shipped" says what the code ships, and the
// ledger may not list a switch the code no longer has.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { DISTRICT_FEATURE_IDS, currentDistrictFeatures } from '../../functions/shared/districtFeatures.mjs';
import { executableSource } from './helpers/sourceContract.mjs';
import { LEDGER_BOXES, classifyHunks, hunksOfDiff, recordWithPending } from '../../scripts/lib/switchLedgerHunks.mjs';
import {
  RECORD_DIR, blockMarkers, formatRecordFile, listRecordFiles, readLiveRecord, recordCounts, recordPathFor, withGeneratedBlocks, writeLiveRecord,
} from '../../scripts/lib/switchLedgerRecords.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const LEDGER = 'docs/plans/2026-12-11-what-changes-with-every-switch-off.md';
const SWITCH_OBJECT = /\b(?:export\s+)?const\s+(DISTRICT_TENANCY|[A-Z][A-Z0-9_]*_SWITCHES)\s*=\s*Object\.freeze\(/g;
const BOOLEAN_CONSTANT = /^\s*(?:export\s+)?const\s+([A-Z][A-Z0-9_]+)\s*=\s*(true|false)\s*;/gm;
const functionsRequire = createRequire(path.join(repoRoot, 'functions/index.js'));

const codeFilesUnder = (dir, found = []) => {
  for (const entry of readdirSync(path.join(repoRoot, dir), { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name.startsWith('.')) continue;
    const relative = `${dir}/${entry.name}`;
    if (entry.isDirectory()) codeFilesUnder(relative, found);
    else if (/\.(c?js|mjs|jsx)$/.test(entry.name)) found.push(relative);
  }
  return found;
};

/** The true/false constants the code declares: { name -> 'on' | 'off' }. */
export const declaredBooleanSwitches = (texts) => {
  const found = new Map();
  for (const [file, text] of texts) {
    for (const match of executableSource(text).matchAll(BOOLEAN_CONSTANT)) {
      assert.ok(!found.has(match[1]), `${match[1]} is declared once (again in ${file})`);
      found.set(match[1], match[2] === 'true' ? 'on' : 'off');
    }
  }
  return found;
};

/** The switch objects the code declares: [{ object, file }]. */
export const declaredSwitchObjects = (root = repoRoot) => {
  const found = [];
  for (const dir of ['functions/shared', 'functions/lib']) {
    for (const name of readdirSync(path.join(root, dir)).sort()) {
      if (!/\.(c?js|mjs)$/.test(name)) continue;
      const file = `${dir}/${name}`;
      const code = executableSource(readFileSync(path.join(root, file), 'utf8'));
      for (const match of code.matchAll(SWITCH_OBJECT)) found.push({ object: match[1], file });
    }
  }
  return found;
};

const loadObject = async ({ object, file }) => {
  const full = path.join(repoRoot, file);
  const module = file.endsWith('.mjs') ? await import(pathToFileURL(full).href) : functionsRequire(full);
  return module[object];
};

/** The ledger's switch table: { name -> as shipped } from the rows of the section "The switches". */
export const ledgerSwitchRows = (markdown) => {
  const start = markdown.indexOf('\n## The switches');
  assert.ok(start >= 0, `${LEDGER} has a section "## The switches"`);
  const end = markdown.indexOf('\n## ', start + 5);
  const rows = new Map();
  for (const line of markdown.slice(start, end < 0 ? undefined : end).split('\n')) {
    const cells = line.split('|').map((cell) => cell.trim());
    const name = /^`([A-Za-z0-9_.]+)`$/.exec(cells[1] || '')?.[1];
    if (name) rows.set(name, (cells[3] || '').replace(/\*/g, '').trim().toLowerCase());
  }
  return rows;
};

/** Every switch the code ships, as { name -> 'on' | 'off' }; a switch object's keys are named `OBJECT.key`. */
export const shippedSwitches = async (objects) => {
  const shipped = new Map();
  for (const entry of objects) {
    const value = await loadObject(entry);
    assert.ok(value && typeof value === 'object', `${entry.file} exports ${entry.object}`);
    for (const [key, on] of Object.entries(value)) {
      assert.equal(typeof on, 'boolean', `${entry.object}.${key} is a switch (true or false)`);
      shipped.set(`${entry.object}.${key}`, on ? 'on' : 'off');
    }
  }
  const texts = ['functions', 'src'].flatMap((dir) => codeFilesUnder(dir)).map((file) => [file, readFileSync(path.join(repoRoot, file), 'utf8')]);
  for (const [name, state] of declaredBooleanSwitches(texts)) shipped.set(name, state);
  const features = currentDistrictFeatures();
  for (const id of DISTRICT_FEATURE_IDS) shipped.set(`DISTRICT_FEATURES.${id}`, features[id] === true ? 'on' : 'off');
  return shipped;
};

const compare = (shipped, rows) => {
  const missing = [...shipped.keys()].filter((name) => !rows.has(name));
  const wrong = [...shipped].filter(([name, state]) => rows.has(name) && !rows.get(name).startsWith(state)).map(([name, state]) => `${name} ships ${state}, the ledger says "${rows.get(name)}"`);
  const stale = [...rows.keys()].filter((name) => !shipped.has(name));
  return { missing, wrong, stale };
};

test('every switch the code ships has a row in the ledger, saying how it ships; the ledger lists no switch the code does not have', async () => {
  const objects = declaredSwitchObjects();
  assert.ok(objects.some(({ object }) => object === 'DISTRICT_TENANCY'), 'the tenancy switches are found where they are declared');
  const shipped = await shippedSwitches(objects);
  const result = compare(shipped, ledgerSwitchRows(readFileSync(path.join(repoRoot, LEDGER), 'utf8')));
  assert.deepEqual(result.missing, [], `a switch with no row in ${LEDGER}: add one (what it does on, and the test that proves off changes nothing)`);
  assert.deepEqual(result.wrong, [], 'a row that says the wrong state');
  assert.deepEqual(result.stale, [], 'a row for a switch the code no longer has');
});

test('the finder catches a new switch object, and the comparison catches each kind of gap', () => {
  // A switch object declared the way a lane would declare one, in a comment-free text.
  const text = 'export const OUTSIDE_ID_SWITCHES = Object.freeze({ readOutsideIds: false });\nconst GRADE_ROUNDING = Object.freeze({ halfUp: true });';
  assert.deepEqual([...executableSource(text).matchAll(SWITCH_OBJECT)].map((match) => match[1]), ['OUTSIDE_ID_SWITCHES'], 'a *_SWITCHES object is found; a setting that is not one is not');
  assert.deepEqual([...declaredBooleanSwitches([['x.js', 'const SEAL_THINGS = false;\nexport const READY = true;\nconst notOne = false;\nconst LIMIT = 3;\n// const IN_A_COMMENT = true;']])], [['SEAL_THINGS', 'off'], ['READY', 'on']], 'a true/false constant is found, with its value; a number or a comment is not');
  const shipped = new Map([['A_SWITCHES.x', 'off'], ['A_SWITCHES.y', 'on']]);
  assert.deepEqual(compare(shipped, new Map([['A_SWITCHES.x', 'off']])).missing, ['A_SWITCHES.y']);
  assert.equal(compare(shipped, new Map([['A_SWITCHES.x', 'on — wrong'], ['A_SWITCHES.y', 'on']])).wrong.length, 1);
  assert.deepEqual(compare(shipped, new Map([['A_SWITCHES.x', 'off'], ['A_SWITCHES.y', 'on'], ['A_SWITCHES.z', 'off']])).stale, ['A_SWITCHES.z']);
  const rows = ledgerSwitchRows('# x\n\n## The switches\n\n| Switch | Where | As shipped |\n| --- | --- | --- |\n| `A_SWITCHES.x` | here | **Off** |\n\n## Next\n| `B_SWITCHES.q` | there | on |\n');
  assert.deepEqual([...rows], [['A_SWITCHES.x', 'off']], 'rows are read from that section only, bold or not');
});

// THE RECORDS BEHIND THE COUNTS (docs/plans/switch-ledger/<source file>.json,
// scripts/lib/switchLedgerRecords.mjs).
//
// `npm run ledger:switches` diffs the branch against main and looks each hunk
// up in its source file's record by what it says. These tests need no git: the
// records are well formed (each names a source file of this checkout, sorted,
// one entry per line, every entry boxed, none (e), no key twice), and the
// document's two generated blocks are exactly what the records generate.
// Records of pull requests already on main (on-main/) are history, never counted.

test('every record names a source file, is written one entry per line in key order, and every entry has a box that is not (e)', () => {
  const records = listRecordFiles(repoRoot);
  const keys = new Map();
  for (const { recordPath, sourceFile } of records) {
    assert.match(sourceFile, /^(functions|src)\//, `${recordPath}: a record is for a file under functions/ or src/`);
    const text = readFileSync(path.join(repoRoot, recordPath), 'utf8');
    const entries = JSON.parse(text);
    assert.ok(Array.isArray(entries) && entries.length, `${recordPath}: a JSON array with at least one entry (an empty record is removed)`);
    assert.equal(text, formatRecordFile(entries), `${recordPath}: one entry per line, sorted by key, as --write-pending writes it`);
    const removed = entries.every((entry) => entry.at === '(removed)');
    assert.ok(removed || existsSync(path.join(repoRoot, sourceFile)), `${recordPath}: ${sourceFile} exists (or every entry is a removed file)`);
    for (const entry of entries) {
      assert.ok(LEDGER_BOXES.includes(entry.box), `${recordPath} ${entry.at}: a recorded hunk without a box: classify it`);
      assert.notEqual(entry.box, 'e', `${recordPath} ${entry.at}: no hunk is unexplained`);
      assert.ok(!keys.has(entry.key), `hunk ${entry.key} is recorded once (also in ${keys.get(entry.key)})`);
      keys.set(entry.key, recordPath);
    }
  }
  assert.ok(existsSync(path.join(repoRoot, RECORD_DIR, 'on-main')), 'the history of pull requests already on main is kept');
});

// HISTORY IS NOT EDITED. The records of pull requests already on main are
// what was true when each merged; a merge (git's rename detection once carried a
// lane's edits of the old single record into on-main/pr778.json) must not change
// them unnoticed. A new pull request's record is added here with its hash.
const ON_MAIN_SHA256 = Object.freeze({
  'pr777.json': 'e7800b615836ff4ee79b31d11530d1dce8b4817cffd3ce4d884df4f948b16aa4',
  'pr778.json': '775873bf38820c0b5d820005492b00c838c919c1255a4bd4eae1939054354506',
});

test('the records of pull requests already on main are byte for byte what was recorded when each merged', () => {
  const dir = path.join(repoRoot, RECORD_DIR, 'on-main');
  assert.deepEqual(readdirSync(dir).sort(), Object.keys(ON_MAIN_SHA256).sort(), 'every history record has its hash here, and every hash its record');
  for (const [name, sha256] of Object.entries(ON_MAIN_SHA256)) {
    assert.equal(createHash('sha256').update(readFileSync(path.join(dir, name))).digest('hex'), sha256, `${RECORD_DIR}/on-main/${name} was changed: history is not edited (restore it from the commit that added it)`);
  }
});

test('the document\'s generated blocks are what the records generate, byte for byte', () => {
  const markdown = readFileSync(path.join(repoRoot, LEDGER), 'utf8');
  assert.equal(markdown, withGeneratedBlocks(markdown, readLiveRecord(repoRoot)),
    `${LEDGER}: run \`npm run ledger:switches -- --write\` (after a merge conflict in a generated block: take either side, then --write)`);
});

test('the generator catches a hand-edited count, a missing or doubled block, and keeps records apart by file', () => {
  const record = { files: { 'functions/x.js': [{ key: 'b2', at: '+9', box: 'b', what: 'two' }, { key: 'a1', at: '+3', box: 'd', what: 'one' }], 'src/y.jsx': [{ key: 'c3', at: '+1', box: 'a', what: 'three' }] } };
  const { open, close } = blockMarkers('answer');
  const perFile = blockMarkers('per-file');
  const skeleton = `# x\n\n${open}\nold\n${close}\n\n${perFile.open}\nold\n${perFile.close}\n`;
  const written = withGeneratedBlocks(skeleton, record);
  assert.match(written, /\| \(a\) owner-approved visible change \| 1 \|/);
  assert.match(written, /\| \(d\) a fix \| 1 \|/);
  assert.match(written, /\| Total, `functions\/` and `src\/` \| 3 \|/);
  assert.match(written, /\*\*3 hunks in 2 files under `functions\/` and `src\/` are not yet on `main`, and none is unexplained\.\*\*/, 'the sentence above the table is generated too');
  assert.match(written, /\| `functions\/x\.js` \|  \| 1 \|  \| 1 \|  \|/);
  assert.equal(withGeneratedBlocks(written, record), written, 'generating twice changes nothing');
  assert.notEqual(withGeneratedBlocks(written.replace('| Total, `functions/` and `src/` | 3 |', '| Total, `functions/` and `src/` | 4 |'), record),
    written.replace('| Total, `functions/` and `src/` | 3 |', '| Total, `functions/` and `src/` | 4 |'), 'a hand-edited count is put back, so the byte-for-byte test fails on it');
  assert.throws(() => withGeneratedBlocks(skeleton.replace(close, ''), record), /must hold the "answer" block once/);
  assert.throws(() => withGeneratedBlocks(`${skeleton}${open}\n${close}\n`, record), /must hold the "answer" block once/);
  assert.match(withGeneratedBlocks(skeleton, { files: {} }), /No file has a recorded hunk/);
  assert.equal(formatRecordFile(record.files['functions/x.js']), '[\n{"key":"a1","at":"+3","box":"d","what":"one"},\n{"key":"b2","at":"+9","box":"b","what":"two"}\n]\n', 'sorted by key, one entry per line, fields in order');
  assert.equal(recordPathFor('functions/lib/a.js'), `${RECORD_DIR}/functions/lib/a.js.json`);

  const scratch = mkdtempSync(path.join(os.tmpdir(), 'switch-ledger-records-'));
  try {
    mkdirSync(path.join(scratch, RECORD_DIR, 'on-main'), { recursive: true });
    writeFileSync(path.join(scratch, RECORD_DIR, 'on-main', 'pr1.json'), '{"files":{"functions/x.js":[{"key":"zz","box":"a"}]}}\n');
    writeLiveRecord(scratch, record);
    assert.deepEqual(listRecordFiles(scratch).map((entry) => entry.sourceFile), ['functions/x.js', 'src/y.jsx'], 'on-main/ is history, not a record');
    assert.deepEqual(recordCounts(readLiveRecord(scratch)).totals, { a: 1, b: 1, c: 0, d: 1, e: 0, total: 3 });
    writeLiveRecord(scratch, { files: { 'src/y.jsx': record.files['src/y.jsx'] } });
    assert.deepEqual(listRecordFiles(scratch).map((entry) => entry.sourceFile), ['src/y.jsx'], 'a record left with no entry is removed');
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
});

test('a hunk keeps its key when lines only move, a changed hunk gets a new one, and a new file is one hunk', () => {
  const diff = (at) => `@@ -10,0 +${at},2 @@\n+const one = 1;\n+const two = 2;\n@@ -40 +${at + 30} @@\n-old();\n+next();\n@@ -90,0 +${at + 80},2 @@\n+const one = 1;\n+const two = 2;\n`;
  const before = hunksOfDiff('functions/x.js', diff(11));
  const moved = hunksOfDiff('functions/x.js', diff(57));
  assert.equal(before.length, 3);
  assert.deepEqual(moved.map((hunk) => hunk.key), before.map((hunk) => hunk.key), 'moved lines keep their keys');
  assert.equal(before[2].key, `${before[0].key}#2`, 'the same change twice in a file is told apart by its order');
  assert.equal(before[0].at, '+11,2');
  assert.equal(before[1].at, '+41');
  const rewritten = hunksOfDiff('functions/x.js', diff(11).replace('next();', 'later();'));
  assert.notEqual(rewritten[1].key, before[1].key, 'a hunk whose text changed needs a box again');
  assert.notEqual(hunksOfDiff('functions/y.js', diff(11))[0].key, before[0].key, 'the same change in another file is another hunk');
  const added = hunksOfDiff('src/new.js', '@@ -0,0 +1,3 @@\n+a\n+b\n+c\n', 'A');
  assert.deepEqual(added.map((hunk) => hunk.at), ['+1,3 (added)']);

  const record = { files: { 'functions/x.js': [{ key: before[0].key, box: 'c' }, { key: before[1].key, box: 'a' }, { key: 'gone', box: 'b' }] } };
  const result = classifyHunks([{ file: 'functions/x.js', status: 'M', hunks: moved }], record);
  assert.deepEqual(result.counts, { a: 1, b: 0, c: 1, d: 0, e: 0, total: 2 });
  assert.deepEqual(result.unclassified.map((hunk) => hunk.at), ['+137,2'], 'a hunk not in the record has no box');
  assert.deepEqual(result.stale.map((entry) => entry.key), ['gone'], 'a recorded hunk no longer in the diff is reported');
  const pending = recordWithPending(record, result.unclassified, { prune: true, stale: result.stale });
  assert.deepEqual(pending.files['functions/x.js'].map((entry) => entry.box), ['c', 'a', null], 'pending hunks are added with box null; stale ones pruned');
  const nullBox = classifyHunks([{ file: 'functions/x.js', status: 'M', hunks: moved }], pending);
  assert.equal(nullBox.unclassified.length, 1, 'box null is still no box');
});
