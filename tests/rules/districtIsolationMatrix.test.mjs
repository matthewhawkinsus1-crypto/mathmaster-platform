import test, { before } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

import { TENANCY_COLLECTIONS } from '../platform/tenancy/tenancyInventory.mjs';
import {
  OPERATIONS, OUTCOMES, PERSON_KINDS, buildIsolationMatrix, parseTable, summarizeTable, summaryLines, tableDifferences,
} from './helpers/districtIsolationMatrix.mjs';
import { runIsolationMatrix } from './helpers/districtIsolationRunner.mjs';
import { ISOLATION_SEEDS, WORLD } from './helpers/districtIsolationSeeds.mjs';

// THE DISTRICT ISOLATION MATRIX, RUN AGAINST TODAY'S RULES in the Firestore
// emulator (`npm run test:rules`). docs/plans/2026-12-10-district-rules-enforcement-design.md
// calls it "the matrix"; docs/plans/2026-12-10-rules-isolation-today.md says
// what it found.
//
// For every collection path the tenancy inventory lists and firestore.rules
// matches, a record seeded as district A's, and every kind of person (a
// student, a teacher, an administrator, the root administrator, signed out),
// once signed in to district A and once to district B, trying get, list,
// create, update and delete. The district B person is the same sign-in with
// `district: district-b` on the token: the only difference is the district.
//
// Today's rules do not look at the district, so every district B cell equals
// its district A cell, and many are "allowed". That is the known state, not a
// failure. What this test holds is the TABLE: districtIsolationMatrix.expected.json,
// beside it, checked in. It fails when the rules decide any cell differently,
// in either direction:
//
//   - a rule that opens (a server-only path a browser can now reach) turns a
//     "refused" into "allowed";
//   - the district check, the day it is added, turns district B's "allowed"
//     into "refused". That is the change the table exists to measure: every
//     district B "allowed" on a district's collection must flip, no district A
//     cell may change except the creates and updates the record's own stamp
//     blocks today (`refusedOnlyForTheStamp`, which must open), and the table
//     is then regenerated in the same change:
//       npx firebase emulators:exec --only firestore --project demo-isolation-matrix \
//         "node scripts/generate-district-isolation-matrix.mjs --write"
//     (without --write it prints the differences and changes nothing).
//
// Synthetic identities only. Own projectId: rules suites run in parallel
// against one emulator.

const PROJECT = 'mathmaster-district-isolation-matrix-rules';
const TABLE = new URL('./districtIsolationMatrix.expected.json', import.meta.url);

let matrix;
let expected;
let measured;

before(async () => {
  const rulesText = await readFile(new URL('../../firestore.rules', import.meta.url), 'utf8');
  matrix = buildIsolationMatrix({ collections: TENANCY_COLLECTIONS, rulesText, seeds: ISOLATION_SEEDS, world: WORLD });
  expected = parseTable(await readFile(TABLE, 'utf8'));
  measured = await runIsolationMatrix({ matrix, world: WORLD, rulesText, projectId: PROJECT });
});

test('the matrix is generated for every collection path, with no gap', () => {
  assert.deepEqual(matrix.problems, [], 'the generator has a gap');
  assert.ok(matrix.collections.length > 150, 'the matrix covers the inventory');
  const cases = Object.keys(expected.collections).length * OPERATIONS.length * PERSON_KINDS.length;
  assert.equal(cases, matrix.collections.length * 25, 'the table holds every case of the matrix');
});

test('today\'s rules decide every case exactly as the checked-in table says, in both directions', () => {
  assert.ok(measured, 'the matrix ran');
  const differences = tableDifferences(expected, measured);
  assert.deepEqual(differences, [], `${differences.length} cells differ from tests/rules/districtIsolationMatrix.expected.json. `
    + 'If a rule changed on purpose, regenerate the table in the same change (the command is at the top of this file) and say why in the commit.');
});

test('today the district on the sign-in changes nothing: each district B cell equals its district A cell', () => {
  // The day the district check lands, this test is turned round: on a
  // district's collection every district B "allowed" must be "refused".
  const disagree = [];
  for (const [path, ops] of Object.entries(measured.collections)) {
    for (const op of OPERATIONS) {
      for (const kind of PERSON_KINDS) {
        if (ops[op][kind].districtA !== ops[op][kind].districtB) disagree.push(`${path} ${op} ${kind}`);
      }
    }
  }
  assert.deepEqual(disagree, []);
});

test('the summary: what a district B person could do to a district A record today', () => {
  const summary = summarizeTable({ ...measured, scopes: expected.scopes });
  console.log(summaryLines(summary).join('\n'));
  assert.equal(summary.districtBAllowed, Object.values(measured.collections)
    .flatMap((ops) => OPERATIONS.flatMap((op) => PERSON_KINDS.map((kind) => ops[op][kind].districtB)))
    .filter((outcome) => outcome !== OUTCOMES.REFUSED).length);
  assert.ok(summary.refusedForEveryone > 0 && summary.districtBAllowed > 0);
});
