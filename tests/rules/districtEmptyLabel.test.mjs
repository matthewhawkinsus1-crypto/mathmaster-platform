import test, { before } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

import { DISTRICT_FIELD } from '../../functions/shared/districtTenancy.mjs';
import { TENANCY_COLLECTIONS } from '../platform/tenancy/tenancyInventory.mjs';
import { ASKERS, DISTRICT_A, OUTCOMES, buildIsolationMatrix } from './helpers/districtIsolationMatrix.mjs';
import { runIsolationMatrix } from './helpers/districtIsolationRunner.mjs';
import { ISOLATION_SEEDS, WORLD } from './helpers/districtIsolationSeeds.mjs';

// AN EMPTY DISTRICT LABEL IS NO DISTRICT, in the rules as on the server
// (functions/shared/districtTenancy.mjs namesNoDistrict), through the real
// Security Rules in the Firestore emulator, for every collection whose
// records carry the label and whose rules let anybody in.
//
//   - the switch off: a record whose `district` is an empty text is read,
//     listed and deleted as one with none, whether or not the person's
//     sign-in carries a district; a save that carries the person's own
//     district is taken as for one with none;
//   - the switch on: it is closed to everybody, as one with none is
//     (districtUnlabelledRecords.test.mjs). Both are labelled first: they hold
//     back readiness line 3, which the switch waits for.
//
// Synthetic identities only. Own projectIds: rules suites run in parallel
// against one emulator.

const OWN = ASKERS.filter(({ column }) => column === 'districtA');
// A save that keeps the empty text, under a rule that lists the record's keys, is refused on main too: a browser
// never writes that value itself. A save of the person's own district over it is taken (the second test).
const REFUSED_AS_BEFORE = [
  'helpAcknowledgements update teacher', 'liveSpotlightFrames update student', 'presence update student', 'teacherPreferences update teacher',
];
let rulesText;
let runs = 0;

const outcomes = async ({ stored, writesDistrict = false, claim = true, flag = false }) => {
  const whole = buildIsolationMatrix({ collections: TENANCY_COLLECTIONS, rulesText, seeds: ISOLATION_SEEDS, world: WORLD });
  assert.deepEqual(whole.problems, []);
  const collections = whole.collections.filter(({ stamped, grants }) => stamped && grants).map((entry) => ({
    ...entry,
    seed: (ctx) => ({ ...entry.seed(ctx, { unstamped: true }), ...(stored === undefined ? {} : { [DISTRICT_FIELD]: stored }) }),
    update: (ctx, who) => ({ ...entry.update(ctx, who), ...(writesDistrict ? { [DISTRICT_FIELD]: DISTRICT_A } : {}) }),
  }));
  assert.ok(collections.length > 40, `${collections.length} collections`);
  runs += 1;
  const table = await runIsolationMatrix({
    matrix: { ...whole, collections }, world: WORLD, rulesText, projectId: `mathmaster-district-empty-${runs}`, flag, stampProbe: false,
    askers: claim ? OWN : OWN.map((asker) => ({ ...asker, district: undefined })),
  });
  return Object.fromEntries(Object.entries(table.collections).flatMap(([path, byOp]) => ['get', 'list', 'update', 'delete']
    .flatMap((op) => Object.entries(byOp[op]).map(([kind, { districtA }]) => [`${path} ${op} ${kind}`, districtA]))));
};
const allowed = (table) => Object.values(table).filter((outcome) => outcome === OUTCOMES.ALLOWED).length;
const different = (a, b) => Object.keys(a).filter((cell) => a[cell] !== b[cell]).sort();

before(async () => { rulesText = await readFile(new URL('../../firestore.rules', import.meta.url), 'utf8'); });

for (const claim of [true, false]) {
  test(`the switch off, a sign-in with ${claim ? 'its' : 'no'} district: an empty label is decided as none`, async () => {
    const [none, empty] = await Promise.all([outcomes({ stored: undefined, claim }), outcomes({ stored: '', claim })]);
    assert.ok(allowed(none) > 200, `${allowed(none)} allowed`);
    assert.deepEqual(different(none, empty), REFUSED_AS_BEFORE);
  });
}

test('the switch off: a save that carries the person\'s own district over an empty label is taken wherever it is over none', async () => {
  const [none, empty] = await Promise.all([outcomes({ stored: undefined, writesDistrict: true }), outcomes({ stored: '', writesDistrict: true })]);
  assert.ok(Object.entries(none).filter(([cell, outcome]) => cell.includes(' update ') && outcome === OUTCOMES.ALLOWED).length > 20);
  assert.deepEqual(different(none, empty), []);
});

test('the switch on: nobody opens, changes or deletes a record with an empty label', async () => {
  const table = await outcomes({ stored: '', flag: true });
  assert.deepEqual(Object.entries(table).filter(([cell, outcome]) => !cell.includes(' list ') && outcome !== OUTCOMES.REFUSED).map(([cell]) => cell), []);
});
