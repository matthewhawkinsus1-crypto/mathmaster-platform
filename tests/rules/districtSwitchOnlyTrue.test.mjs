import test, { before } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

import { TENANCY_COLLECTIONS } from '../platform/tenancy/tenancyInventory.mjs';
import { buildIsolationMatrix, parseTable } from './helpers/districtIsolationMatrix.mjs';
import { runIsolationMatrix } from './helpers/districtIsolationRunner.mjs';
import { ISOLATION_SEEDS, WORLD } from './helpers/districtIsolationSeeds.mjs';

// ONLY THE BOOLEAN `true` TURNS THE RULES' DISTRICT SWITCH ON, through the
// real Security Rules in the Firestore emulator (`npm run test:rules`; the
// rules promotion's proposal, section 4).
//
// firestore.rules enforce districts only when platformFlags/districtTenancy
// holds `enforced` exactly true (`get('enforced', false) == true`). The two
// whole-matrix suites pin the extremes: the document absent
// (districtIsolationMatrix.test.mjs) and `enforced: false`
// (districtIsolationMatrixFlagOff.test.mjs) give today's table; `true`
// (districtIsolationMatrixEnforced.test.mjs) the enforced one. This pins the
// values between: the string "true", the number 1, null, and a document
// without the field each decide exactly as today, on a handful of
// collections whose cells the switch moves (a top-level record, a record
// under a roster row, and the roster row itself), and `true` decides as the
// enforced table on the same cells.
//
// Synthetic identities only. Own projectIds: rules suites run in parallel
// against one emulator.

const PROJECT = 'mathmaster-district-switch-only-true';
// Each has cells that differ between today's table and the enforced one (district B's, and on grades district A's).
const PATHS = Object.freeze(['askTeacherQuestions', 'classes', 'grades', 'grades/supportEvidence']);

let rulesText;
let matrix;
let today;
let enforced;

const only = (table) => Object.fromEntries(PATHS.map((path) => [path, table.collections[path]]));
// A table's collection, its operations only (the measured one and the checked-in one both carry its scope beside them).
const withoutScope = (collections) => Object.fromEntries(Object.entries(collections).map(([path, cells]) => [path, Object.fromEntries(Object.entries(cells).filter(([key]) => key !== 'scope'))]));

before(async () => {
  rulesText = await readFile(new URL('../../firestore.rules', import.meta.url), 'utf8');
  const whole = buildIsolationMatrix({ collections: TENANCY_COLLECTIONS, rulesText, seeds: ISOLATION_SEEDS, world: WORLD });
  assert.deepEqual(whole.problems, []);
  matrix = { ...whole, collections: whole.collections.filter(({ path }) => PATHS.includes(path)) };
  today = withoutScope(only(parseTable(await readFile(new URL('./districtIsolationMatrix.expected.json', import.meta.url), 'utf8'))));
  enforced = withoutScope(only(parseTable(await readFile(new URL('./districtIsolationMatrix.enforced.expected.json', import.meta.url), 'utf8'))));
});

const measure = async (name, options) => withoutScope(only((await runIsolationMatrix({
  matrix, world: WORLD, rulesText, projectId: `${PROJECT}-${name}`, stampProbe: false, ...options,
}))));

test('the chosen cells are ones the switch moves: today\'s and the enforced table differ on every collection', () => {
  // The whole matrix, cut to these collections.
  assert.deepEqual(matrix.collections.map(({ path }) => path).sort(), [...PATHS].sort());
  for (const path of PATHS) assert.notDeepEqual(today[path], enforced[path], path);
});

for (const [name, flagDocument] of [
  ['the string "true"', { enforced: 'true' }],
  ['the number 1', { enforced: 1 }],
  ['null', { enforced: null }],
  ['a document without the field', { note: 'no enforced field' }],
]) {
  test(`enforced as ${name}: every chosen cell is today's`, async () => {
    const measured = await measure(name.replace(/[^a-z0-9]+/gi, '-').toLowerCase(), { flagDocument });
    assert.deepEqual(measured, today);
  });
}

test('enforced as the boolean true: every chosen cell is the enforced table\'s', async () => {
  // As the enforced table was measured: a list of a district's top-level records asks by district.
  const measured = await measure('boolean-true', { flag: true, listByDistrict: true });
  assert.deepEqual(measured, enforced);
});
