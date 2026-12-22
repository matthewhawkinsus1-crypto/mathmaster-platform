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
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { DISTRICT_FEATURE_IDS, currentDistrictFeatures } from '../../functions/shared/districtFeatures.mjs';
import { SERVER_ONLY_FEATURE_IDS } from '../../functions/shared/districtServerFeatures.mjs';
import { resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import { executableSource } from './helpers/sourceContract.mjs';
import { LEDGER_BOXES, classifyHunks, hunksOfDiff, recordWithPending } from '../../scripts/lib/switchLedgerHunks.mjs';
import {
  RECORD_DIR, formatRecordFile, generatedBlocks, listRecordFiles, readLiveRecord, recordCounts, recordPathFor, splitAtBase, withInherited, writeLiveRecord,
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
  // The switches only the server reads (districtServerFeatures.mjs): the same, read from the current district's profile (off unless it says true).
  for (const id of SERVER_ONLY_FEATURE_IDS) shipped.set(`SERVER_ONLY_FEATURES.${id}`, resolveDistrictProfile().features[id] === true ? 'on' : 'off');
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
  'pr784.json': 'ea11258bc2d6d0a59a4b4d6d6c8b7825cfe32e0e05901f33cec27ebed115f1ff',
  'pr785.json': 'd93680243ae1f4786fa9ca175be3b78f59dfa8834c3bbcdba48f65cc34f2838f',
  'pr786.json': '0f821f6f48c9105c65718b81d3c45dc5cb504214db20f41e96e166b22355ee6c',
  'pr787.json': '92b4a114c0b433d9ec2960d4df2f79b39a04abde2e00cbae8abe251138ddc448',
  'pr788.json': 'fa49d845c3d88f8afbee7a144882ac5a5129c861582bc54523dd121dcc27e502',
  'pr789.json': 'd0f481fc4791a26be63992a216e386b9b30c29a456bab00a393916d4cfd8bf88',
  'pr791.json': 'ecafbdc60315da06d3102c800cd774b41d84c781549ec608584e8c7f6d4eb3be',
  'pr792.json': '6b7c43988795faba3d906646b8abaa992561c983cd9805b2d1e687e6acbcdbc5',
  'pr795.json': '4b184c59caeefd742050bd168e390890b3052f6d3c441248f7138c8b2d6a0e34',
  'pr798.json': 'b607d0ec8536a3612b55c5d34e076fc5d60c236e07606e9b5ca585245c2cd4eb',
  'pr799.json': '6972b4c867b40717e5b21f0f1154291223300f95a1d81f10eeb072dee43a4b99',
  'pr805.json': 'aa691dd65501ed4802c1e073820f7e05648c536c4f2f843df1e06e2ee6585e48',
  'pr806.json': '4ab082c677c5f3cf7b00de7c0cc941014442cef54293dedf4b22f4ec61ee5561',
  'pr807.json': '4de3d36ab2a1a451e54f940fc934f99ecc91fab72f500ee90191b3c3ff6ff8b1',
  'pr808.json': '72dd016d04bd7edc4ecade7547e6252faa9fdb6a598219e7427453c0dff41601',
  'pr810.json': '0fedfc8e0771b12cbc302c183e9fd8d242626220fe3bdc0100923c1b47702e00',
  'pr812.json': 'e9381eadd0feffe3fed4bf92cb16bb4eeeaea57bcc70bdff55beed5d379d2916',
  'pr814.json': '00980e5bcb3551535c3c6f5c5f391f579ec9c0192a1c5ef01f40b1acbb38e7c2',
  'pr816.json': 'a5dcbc5ec15ba3b562d44c732282e25612ef7c859000be918fcc5c798097482a',
  'pr818.json': '4b413d8ca272d806a3062ea13aeb1881612a03a9adce8d816952080398b03d2a',
  'pr819.json': '5a3629d3a44e8e0ef644c9164da2e38b5ccaaf1a45fc2a850c98217d2547fa6f',
  'pr821.json': 'a502b1fbd6ce358f5f6c898f56154561a1b06b2e7689cdd830bdc074d6386eff',
  'pr822.json': '28af6b86ec1336aa37b1799ae57c1feed7723263b5f4340c99b26a66b9f585fa',
  'pr823.json': '8b595043ff48cea64f1ab3e4bdb175958f3a3a5bdc598c9d941f32cfac5039ad',
  'pr824.json': '19b2c67778e0f81ce3f610ba78de5dd93a66b022dd97d91aee6742dc614855ed',
  'pr825.json': '1486a2618248c7a9d24655c7711030e11bb4d2d92659b23c19f52be2bcf92563',
  'pr826.json': '780c1fe1c89d0165dca3db322420054661fd27a09a3217cb5c36bc760e4630cd',
  'pr827.json': 'd205c9b68c4661bec202e6d27dc9794ec61c62b42b290e452b12be66dd5ed8c0',
  'pr828.json': 'd5daab4b5c51ccf871a432a441ac4071ded8de0a9020cbc4dcee833c3cfd876e',
  'pr829.json': 'b0753466c09d0bff83708ff478a4d457b245dabdf0201b7e8c99e7a25e9e28c7',
  'pr831.json': '5ccf50d547936397e269da54d7df7efbeb217e0933e2a80731bd70248565e439',
  'pr832.json': 'b9dd4da74e078451cb42e5c6c2a57e88936cce9b6effa6340a21382b6e1e7986',
  'pr833.json': 'f84574906264262ae34a06fa2d4ee6ab03fa0efdcf2cc44cff589893c4075281',
  'pr835.json': 'b76be51746916c7d039f63467b931692ff0ee448957d49acbffd20b17c450907',
  'pr837.json': 'b7d1f980643238a105272749a214fcdd4666a5490edebcaa4c70142f00b43e5d',
  'pr839.json': '970ee6dbc3ff058e4eeb2a7aef33cee6ca68b7c2c71c3fd711e91dbf78e85226',
  'pr842.json': '83cf28d35ac2e872d6ad1901805badd95cf449f0533e53d9c7dc120e10723842',
  'pr843.json': 'f6bacea3a9a6108b0282de382abdcbb1cd02a8e3d66683b6f5d65bfd931745af',
  'pr848.json': 'b73269dc18c47aef33d242d054b0976821c6f7c3f764898ae9bca95a4899156f',
  'pr849.json': '50a3bbce287246c691d2b107b303a4c75ee275bb2eb2b0261800a044f7f9d3c5',
  'pr850.json': 'c90cd592416d55ed69804bf3c0455dade1231ba1df8c09c4957193a673646c5a',
  'pr851.json': '34f1a75d5e9a8f91f1a30f00f00881480c8886a7924cb1df6d8e56f1a0b1a454',
  'pr852.json': '28343c9e7244607fe030b5bfc435d5daa5d251c66219b1bb2930d1f6dd837434',
  'pr854.json': '03afe8cd59f223c74321c6ef07489c1b766d3a896fbaf44ae5458bfbcb2d79cc',
  'pr856.json': '4712104dfe776a2f4ce149df9216c9188121362309a61d034cba2f84b34a48fa',
  'pr858.json': 'd9a2e48053759e751544686aeffce6cc9750f5ead6907150a823d018ab5073a0',
  'pr859.json': '0610093e5b9fd58575d0915c6f81fc93376c800bca2efa799fe9d60727eb2d55',
  'pr860.json': '2b7693cc8c7519ce6a5e1b0b5d62464765be4bb5aa0910b0f160d07415b39805',
  'pr861.json': '6722e343adfc009cdc942428f586f2385108ef5d62d71a64bdc3dfd3260df11e',
  'pr857.json': '97df90b6bc067e8e3fcfef772bf272b9a5e56bc03a94ec76ea8e501a86e5fee6',
  'pr864.json': '92b722816e216c5ca962e2a075d8895ef81647800f30189122f94dd292a3a5a2',
  'pr867.json': 'e7cecec5d593c29ed8d39cf0e81ca82691c9cac7a64b742fc967e2d5af90e4f5',
  'pr866.json': 'c64fbde55ce22604b96cf5aed18d0f30a3fb0c06cf32d1f304a159cadd98cc34',
  'pr862.json': 'cd64a3258abd7b4a675b3e3f5ec1ad4807e1ac0210dc3147f828b9192b92524c',
  'pr875.json': 'c993b8e9a516497354493cee4a64ad1cf67726ea3a07b9ed8ff93becfe17cfc4',
  'pr876.json': 'fd51079b4b41e1672b4197433ad52b00a8b829255409cb380eb81fe490c82ed2',
  'pr878.json': '041bc66176fd97f0a40142afc36579c140b27f4fab81c0efdfb1944533a06744',
  'pr879.json': '647db7ee589f339360328d0899cbd7febdfcf580ec4e728c9abf7f1eb7123462',
});

test('the records of pull requests already on main are byte for byte what was recorded when each merged', () => {
  const dir = path.join(repoRoot, RECORD_DIR, 'on-main');
  assert.deepEqual(readdirSync(dir).sort(), Object.keys(ON_MAIN_SHA256).sort(), 'every history record has its hash here, and every hash its record');
  for (const [name, sha256] of Object.entries(ON_MAIN_SHA256)) {
    assert.equal(createHash('sha256').update(readFileSync(path.join(dir, name))).digest('hex'), sha256, `${RECORD_DIR}/on-main/${name} was changed: history is not edited (restore it from the commit that added it)`);
  }
});

// The answer for a branch is printed by the command, not kept in the document:
// it describes a branch against its merge base, and on main it would be wrong
// the moment a pull request merged. The document says where to find it.
test('the document keeps no generated answer, and says where the answer for a branch is printed', () => {
  const markdown = readFileSync(path.join(repoRoot, LEDGER), 'utf8');
  assert.doesNotMatch(markdown, /<!-- \/?ledger:/, `${LEDGER}: the answer is printed by \`npm run ledger:switches\`, not kept here`);
  assert.match(markdown, /`npm run ledger:switches`[^\n]*prints/, `${LEDGER}: says that the command prints the answer`);
});

test('the answer counts each box and each file from the records, and keeps records apart by file', () => {
  const record = { files: { 'functions/x.js': [{ key: 'b2', at: '+9', box: 'b', what: 'two' }, { key: 'a1', at: '+3', box: 'd', what: 'one' }], 'src/y.jsx': [{ key: 'c3', at: '+1', box: 'a', what: 'three' }] } };
  const written = generatedBlocks(record);
  assert.match(written.answer, /\| \(a\) owner-approved visible change \| 1 \|/);
  assert.match(written.answer, /\| \(d\) a fix \| 1 \|/);
  assert.match(written.answer, /\| Total, `functions\/` and `src\/` \| 3 \|/);
  assert.match(written.answer, /\*\*3 hunks in 2 files under `functions\/` and `src\/` are not yet on `main`, and none is unexplained\.\*\*/, 'the sentence above the table is generated too');
  assert.match(written['per-file'], /\| `functions\/x\.js` \|  \| 1 \|  \| 1 \|  \|/);
  assert.deepEqual(generatedBlocks(record), written, 'generating twice gives the same answer');
  assert.match(generatedBlocks({ files: {} })['per-file'], /No file has a recorded hunk/);
  assert.match(generatedBlocks({ files: {} }).answer, /Nothing under `functions\/` or `src\/` is beyond `main`/);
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

// THE CHECK ITSELF, RUN ON MADE-UP REPOSITORIES.
//
// Each case below is a throwaway git repository: a `main` with a file under
// functions/, a pull request branch on it, and `scripts/switch-ledger.mjs`
// run there exactly as CI runs it (`--base main`). What is held is the exit
// code and what it names, not the script's text.
//
// The rule these cases exist for: only the branch's own entries count. An
// entry whose line is byte for byte in the same record file at the merge base
// is the base's (a pull request already merged, whose records have not yet
// moved to on-main/). It boxes nothing on the branch and it is never "gone".
// An entry the branch changed is the branch's own.
const LEDGER_SCRIPT = path.join(repoRoot, 'scripts/switch-ledger.mjs');
const CODE = 'functions/lib/sample.js';
const RECORD = recordPathFor(CODE);

const madeUpRepository = () => {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'switch-ledger-check-'));
  const git = (...args) => {
    const run = spawnSync('git', args, { cwd: dir, encoding: 'utf8' });
    assert.equal(run.status, 0, `git ${args.join(' ')}: ${run.stderr}`);
    return run.stdout;
  };
  const write = (file, text) => {
    mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
    writeFileSync(path.join(dir, file), text);
  };
  const read = (file) => readFileSync(path.join(dir, file), 'utf8');
  const remove = (file) => rmSync(path.join(dir, file));
  const commit = (message) => {
    git('add', '-A');
    git('-c', 'user.name=t', '-c', 'user.email=t@example.invalid', 'commit', '-q', '--allow-empty', '-m', message);
  };
  const ledger = (...args) => {
    const summary = path.join(dir, '.summary.md');
    rmSync(summary, { force: true });
    const env = { ...process.env, GITHUB_STEP_SUMMARY: summary };
    const run = spawnSync(process.execPath, [LEDGER_SCRIPT, '--base', 'main', ...args], { cwd: dir, encoding: 'utf8', env });
    return { status: run.status, out: run.stdout, err: run.stderr, summary: existsSync(summary) ? readFileSync(summary, 'utf8') : '' };
  };
  /** Box every entry of the record: the boxes a person gives after --write-pending. */
  const box = (letter) => write(RECORD, read(RECORD).replaceAll('"box":null', `"box":"${letter}"`));
  git('init', '-q', '-b', 'main');
  write('.gitignore', '.summary.md\n');
  write(CODE, 'export const one = 1;\n');
  write(`${RECORD_DIR}/on-main/.keep`, '');
  commit('main');
  return { dir, git, write, read, remove, commit, ledger, box, done: () => rmSync(dir, { recursive: true, force: true }) };
};

const ADDED_LINE = 'export const one = 1;\nexport const two = 2;\n';

/** A pull request that adds one line, and its record as --write-pending writes it then boxed c. */
const boxedRecordText = () => {
  const repo = madeUpRepository();
  try {
    repo.git('checkout', '-q', '-b', 'scratch');
    repo.write(CODE, ADDED_LINE);
    repo.commit('scratch');
    assert.equal(repo.ledger('--write-pending').status, 1, 'box null is still no box');
    repo.box('c');
    return repo.read(RECORD);
  } finally {
    repo.done();
  }
};

test('the check: a hunk the branch boxes itself passes, and its answer is printed and put in the CI summary', () => {
  const repo = madeUpRepository();
  try {
    repo.git('checkout', '-q', '-b', 'pr');
    repo.write(CODE, ADDED_LINE);
    repo.commit('pr');
    const unboxed = repo.ledger();
    assert.equal(unboxed.status, 1, 'a hunk without a box fails');
    assert.match(unboxed.err, /NO BOX: functions\/lib\/sample\.js/);
    const pending = repo.ledger('--write-pending');
    assert.equal(pending.status, 1, '--write-pending writes box null, which is still no box');
    assert.match(repo.read(RECORD), /"box":null/);
    repo.box('c');
    repo.commit('boxed');
    const boxed = repo.ledger();
    assert.equal(boxed.status, 0, boxed.err);
    assert.match(boxed.out, /\| \(c\) no behaviour change for today's district \| 1 \|/);
    assert.match(boxed.summary, /### The answer/, 'the answer goes to the CI job summary');
    assert.match(boxed.summary, /\| `functions\/lib\/sample\.js` \|  \|  \| 1 \|  \|  \|/);
    repo.write(RECORD, repo.read(RECORD).replaceAll('"box":"c"', '"box":"e"'));
    repo.commit('unexplained');
    const unexplained = repo.ledger();
    assert.equal(unexplained.status, 1, 'an (e) fails');
    assert.match(unexplained.err, /UNEXPLAINED \(e\): functions\/lib\/sample\.js/);
  } finally {
    repo.done();
  }
});

test('the check: an entry the branch added for a hunk that is not there fails as gone, and --prune drops it', () => {
  const record = boxedRecordText();
  const repo = madeUpRepository();
  try {
    repo.git('checkout', '-q', '-b', 'pr');
    repo.write(RECORD, record);
    repo.commit('a record with no hunk');
    const gone = repo.ledger();
    assert.equal(gone.status, 1, "the branch's own gone entry fails");
    assert.match(gone.err, /GONE: functions\/lib\/sample\.js/);
    assert.equal(repo.ledger('--write-pending', '--prune').status, 0, 'pruned in the same run');
    assert.ok(!existsSync(path.join(repo.dir, RECORD)), 'the record left with no entry is removed');
  } finally {
    repo.done();
  }
});

test("the check: the merge base's entry for a hunk already on main is not gone, and is listed to move", () => {
  const record = boxedRecordText();
  const repo = madeUpRepository();
  try {
    // main after a pull request merged: its code and its record, not yet moved to on-main/.
    repo.write(CODE, ADDED_LINE);
    repo.write(RECORD, record);
    repo.commit('a pull request merged');
    const onMain = repo.ledger();
    assert.equal(onMain.status, 0, `main itself passes: ${onMain.err}`);
    assert.match(onMain.out, /ON THE BASE: functions\/lib\/sample\.js/);
    repo.git('checkout', '-q', '-b', 'pr');
    repo.write('functions/lib/other.js', 'export const other = 1;\n');
    repo.commit('another pull request');
    assert.equal(repo.ledger('--write-pending').status, 1);
    repo.write(recordPathFor('functions/lib/other.js'), repo.read(recordPathFor('functions/lib/other.js')).replaceAll('"box":null', '"box":"b"'));
    repo.commit('boxed');
    const next = repo.ledger();
    assert.equal(next.status, 0, `the next pull request does not inherit the merged one's records as gone: ${next.err}`);
    assert.doesNotMatch(next.err, /GONE/);
    assert.match(next.out, /ON THE BASE: functions\/lib\/sample\.js/);
    assert.match(next.out, /\| Total, `functions\/` and `src\/` \| 1 \|/, "only the branch's own hunk is counted");
    assert.equal(repo.read(RECORD), record, "--write-pending leaves the base's entries as they were");
  } finally {
    repo.done();
  }
});

test("the check: the merge base's entry boxes nothing on the branch; a hunk it matches has no box", () => {
  const record = boxedRecordText();
  const repo = madeUpRepository();
  try {
    // main holds an entry (never moved) whose hunk is not on main: the branch adds that same hunk.
    repo.write(RECORD, record);
    repo.commit('a leftover entry on main');
    repo.git('checkout', '-q', '-b', 'pr');
    repo.write(CODE, ADDED_LINE);
    repo.commit('pr adds the hunk');
    const riding = repo.ledger();
    assert.equal(riding.status, 1, "a branch cannot box its hunk with the base's entry");
    assert.match(riding.err, /NO BOX: functions\/lib\/sample\.js/);
    // Deleting the base's entry does not box the hunk either.
    repo.remove(RECORD);
    repo.commit('pr deletes the entry');
    assert.equal(repo.ledger().status, 1, 'deleting the entry leaves the hunk with no box');
    // An entry the branch writes itself, so its line is not the base's, boxes it.
    repo.write(RECORD, record.replace('"box":"c"', '"box":"d"'));
    repo.commit('pr boxes its hunk with its own entry');
    const own = repo.ledger();
    assert.equal(own.status, 0, own.err);
    assert.match(own.out, /\| \(d\) a fix \| 1 \|/);
  } finally {
    repo.done();
  }
});

test("the check: an entry of the base the branch changed is the branch's own, so its gone hunk fails", () => {
  const record = boxedRecordText();
  const repo = madeUpRepository();
  try {
    repo.write(CODE, ADDED_LINE);
    repo.write(RECORD, record);
    repo.commit('a pull request merged');
    repo.git('checkout', '-q', '-b', 'pr');
    repo.write(RECORD, record.replace('"box":"c"', '"box":"a"'));
    repo.commit('pr changes the entry');
    const changed = repo.ledger();
    assert.equal(changed.status, 1, 'a changed entry is not byte for byte the base\'s');
    assert.match(changed.err, /GONE: functions\/lib\/sample\.js/);
    // Written other than one entry per line, every entry is the branch's own.
    repo.write(RECORD, `${JSON.stringify(JSON.parse(record))}\n`);
    repo.commit('pr rewrites the file on one line');
    assert.equal(repo.ledger().status, 1, 'a reformatted record is the branch\'s own whole');
  } finally {
    repo.done();
  }
});

test('the check: git that cannot answer exits 2', () => {
  const repo = madeUpRepository();
  try {
    const run = spawnSync(process.execPath, [LEDGER_SCRIPT, '--base', 'no-such-ref'], { cwd: repo.dir, encoding: 'utf8' });
    assert.equal(run.status, 2, run.stderr);
  } finally {
    repo.done();
  }
});

test("splitAtBase: a line is the base's only byte for byte, in the same source file", () => {
  const line = '{"key":"k1","at":"+2","box":"c","what":"w"}';
  const text = `[\n${line}\n]\n`;
  assert.deepEqual(splitAtBase({ 'functions/x.js': text }, { 'functions/x.js': text }).inherited.map((entry) => entry.key), ['k1']);
  assert.deepEqual(splitAtBase({ 'functions/x.js': text }, { 'functions/y.js': text }).own.files['functions/x.js'].map((entry) => entry.key), ['k1'], 'another file\'s line is not this file\'s');
  assert.deepEqual(Object.keys(splitAtBase({ 'functions/x.js': text.replace('"w"', '"w "') }, { 'functions/x.js': text }).own.files), ['functions/x.js'], 'one byte changed is the branch\'s own');
  assert.deepEqual(Object.keys(splitAtBase({ 'functions/x.js': text }, {}).own.files), ['functions/x.js']);
  const { own, inherited } = splitAtBase({ 'functions/x.js': text }, { 'functions/x.js': text });
  assert.deepEqual(withInherited(own, inherited).files['functions/x.js'].map((entry) => entry.key), ['k1'], 'put back as it was');
  assert.deepEqual(withInherited({ files: { 'functions/x.js': [{ key: 'k1', box: null }] } }, inherited).files['functions/x.js'], [{ key: 'k1', box: null }], 'the branch\'s entry with the same key wins');
});
