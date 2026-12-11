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
import { readdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { DISTRICT_FEATURE_IDS, currentDistrictFeatures } from '../../functions/shared/districtFeatures.mjs';
import { executableSource } from './helpers/sourceContract.mjs';
import { LEDGER_BOXES, classifyHunks, hunksOfDiff, recordWithPending } from '../../scripts/lib/switchLedgerHunks.mjs';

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

// THE RECORD BEHIND THE COUNTS (docs/plans/switch-ledger-classes.json).
//
// `node scripts/switch-ledger.mjs` re-runs the ledger on merge day: it diffs
// the branch against main and looks each hunk up in the record by what it
// says. These tests need no git: the record and the ledger's own tables must
// agree, every recorded hunk has a box, none is (e), and the hunk keys stay
// put when lines only move.
const RECORD = 'docs/plans/switch-ledger-classes.json';

/** The ledger's "Per file" rows: { file -> { a..e } } (blank cells are 0). */
export const ledgerPerFileRows = (markdown) => {
  const start = markdown.indexOf('\n## Per file');
  assert.ok(start >= 0, `${LEDGER} has a section "## Per file"`);
  const end = markdown.indexOf('\n## ', start + 5);
  const rows = new Map();
  for (const line of markdown.slice(start, end < 0 ? undefined : end).split('\n')) {
    const cells = line.split('|').map((cell) => cell.trim());
    const file = /^`([^`]+)`$/.exec(cells[1] || '')?.[1];
    if (file) rows.set(file, Object.fromEntries(LEDGER_BOXES.map((box, index) => [box, Number(cells[3 + index] || 0)])));
  }
  return rows;
};

/** The ledger's answer table: { a..e, total }. */
export const ledgerAnswerCounts = (markdown) => {
  const start = markdown.indexOf('\n## The answer');
  assert.ok(start >= 0, `${LEDGER} has a section "## The answer"`);
  const section = markdown.slice(start, markdown.indexOf('\n## ', start + 5));
  const counts = {};
  for (const line of section.split('\n')) {
    const cells = line.split('|').map((cell) => cell.replace(/\*/g, '').trim());
    const box = /^\(([a-e])\)/.exec(cells[1] || '')?.[1];
    if (box) counts[box] = Number(cells[2]);
    if ((cells[1] || '').startsWith('Total')) counts.total = Number(cells[2]);
  }
  return counts;
};

test('the record behind the counts agrees with the ledger: every hunk has a box, none is (e), and each file and the total match', () => {
  const record = JSON.parse(readFileSync(path.join(repoRoot, RECORD), 'utf8'));
  const markdown = readFileSync(path.join(repoRoot, LEDGER), 'utf8');
  const totals = Object.fromEntries([...LEDGER_BOXES, 'total'].map((box) => [box, 0]));
  const perFile = new Map();
  const noBox = [];
  for (const [file, entries] of Object.entries(record.files)) {
    const row = Object.fromEntries(LEDGER_BOXES.map((box) => [box, 0]));
    const keys = new Set();
    for (const entry of entries) {
      assert.ok(!keys.has(entry.key), `${file}: hunk ${entry.key} is recorded once`);
      keys.add(entry.key);
      if (!LEDGER_BOXES.includes(entry.box)) {
        noBox.push(`${file} ${entry.at}`);
        continue;
      }
      row[entry.box] += 1;
      totals[entry.box] += 1;
      totals.total += 1;
    }
    perFile.set(file, row);
  }
  assert.deepEqual(noBox, [], 'a recorded hunk without a box: classify it');
  assert.equal(totals.e, 0, 'no hunk is unexplained');
  assert.deepEqual(ledgerAnswerCounts(markdown), totals, `"The answer" in ${LEDGER} gives the record's counts`);
  const rows = ledgerPerFileRows(markdown);
  const empty = Object.fromEntries(LEDGER_BOXES.map((box) => [box, 0]));
  for (const [file, row] of perFile) assert.deepEqual(rows.get(file), row, `${file}: the ledger's "Per file" row gives the record's counts`);
  for (const [file, row] of rows) if (!perFile.has(file)) assert.deepEqual(row, empty, `${file}: the ledger counts hunks the record does not have`);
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
