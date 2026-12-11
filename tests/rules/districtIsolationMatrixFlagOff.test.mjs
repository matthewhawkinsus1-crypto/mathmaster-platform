import test, { before } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

import { TENANCY_COLLECTIONS } from '../platform/tenancy/tenancyInventory.mjs';
import { buildIsolationMatrix, parseTable, tableDifferences } from './helpers/districtIsolationMatrix.mjs';
import { runIsolationMatrix } from './helpers/districtIsolationRunner.mjs';
import { ISOLATION_SEEDS, WORLD } from './helpers/districtIsolationSeeds.mjs';

// THE RULES' DISTRICT SWITCH, PRESENT AND OFF, CHANGES NOTHING, through the
// real Security Rules in the Firestore emulator (`npm run test:rules`).
//
// firestore.rules reads platformFlags/districtTenancy.enforced before any
// district check (the design's option A). districtIsolationMatrix.test.mjs
// runs the whole isolation matrix with that document absent, as it is today;
// this runs it with the document written and `enforced: false`, the state
// the switch is in after it has been turned off again. Both must equal the
// one checked-in table, districtIsolationMatrix.expected.json, cell for cell:
// that is the proof that deploying the rules, and turning the switch back
// off, changes no decision for anyone.
//
// Synthetic identities only. Own projectId: rules suites run in parallel
// against one emulator.

const PROJECT = 'mathmaster-district-isolation-matrix-flag-off';

let matrix;
let expected;
let measured;

before(async () => {
  const rulesText = await readFile(new URL('../../docs/plans/drafts/firestore.rules.district-draft', import.meta.url), 'utf8');
  matrix = buildIsolationMatrix({ collections: TENANCY_COLLECTIONS, rulesText, seeds: ISOLATION_SEEDS, world: WORLD });
  expected = parseTable(await readFile(new URL('./districtIsolationMatrix.expected.json', import.meta.url), 'utf8'));
  measured = await runIsolationMatrix({ matrix, world: WORLD, rulesText, projectId: PROJECT, flag: false });
});

test('with platformFlags/districtTenancy written and enforced false, every cell is today\'s', () => {
  assert.deepEqual(matrix.problems, []);
  const differences = tableDifferences(expected, measured);
  assert.deepEqual(differences, [], `${differences.length} cells differ from today's table with the switch off: the switch must change nothing until it is on.`);
});
