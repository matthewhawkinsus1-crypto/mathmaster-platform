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
