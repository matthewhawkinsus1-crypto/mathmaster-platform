// THE CLASS MIGRATION HANDS THE STAMP EACH ROSTER RECORD IT STORES (the lead,
// 2026-12-11; piece 4 of docs/plans/2026-12-11-callers-district-design.md).
//
// migrateClassesFromPeriods (functions/accountsFunctions.js) reads the whole
// roster once, with `district` among the fields it asks for, and hands each
// record it rewrites with a merge to the stamp as the record it stores. With
// stamping on, a roster record that names another district is refused, and one
// with no district is stamped with the current district. With stamping off,
// nothing is checked.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

import { DISTRICT_FIELD, standInDistrictTenancyForTest } from '../../functions/shared/districtTenancy.mjs';
import { resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import { executableSource } from './helpers/sourceContract.mjs';
import { CALLERS, TEACHER, stateAfter } from './helpers/wrappedFunctionsProof.mjs';

const A = resolveDistrictProfile().id;
const SPEC = { file: 'accountsFunctions.js', nowMs: Date.parse('2026-12-04T15:00:00.000Z'), fresh: true, users: {} };
const ROOT = CALLERS['root administrator'];
// A class for period 1, and a student on period 1 with no class and another teacher's name: the migration puts the
// student in the class, a merge write over the student's roster record.
const seedWith = (student) => ({
  'classes/c1': { name: 'Period 1', period: '1', teacherOfRecord: TEACHER, course: 'algebra1' },
  'grades/legacy1': { classPeriod: '1', firstName: 'Cy', lastName: 'Old', assignedTeacherEmail: 'someone.else@school.example', ...student },
});
const migrate = (seed) => stateAfter(SPEC, 'migrateClassesFromPeriods', { data: { dryRun: false }, auth: ROOT, rawRequest: { headers: {} } }, seed);
// Stamping is on as shipped (release R1); each case still names the switch it runs with, so the off case
// (the undo: a release with stamping off) stays proven whatever ships.
const withStampNewWrites = (stampNewWrites) => async (run) => {
  // claimRequired (on as shipped since release R5) is stood in as off: the administrator here carries no district
  // label and has no staff record in these databases, and the case is the stamp, not the claim.
  const restore = standInDistrictTenancyForTest({ stampNewWrites, claimRequired: false });
  try {
    return await run();
  } finally {
    restore();
  }
};
const withStamping = withStampNewWrites(true);
const withoutStamping = withStampNewWrites(false);

test('the roster query asks for `district` (the fake database answers every field, so this is read from the code)', () => {
  const code = executableSource(fs.readFileSync('functions/accountsFunctions.js', 'utf8'));
  const start = code.indexOf('exports.migrateClassesFromPeriods');
  const body = code.slice(start, code.indexOf('\nexports.', start + 1));
  assert.match(body, /collection\("grades"\)\.select\([^)]*"district"[^)]*\)\.get\(\)/);
  assert.match(body, /stamp\("grades", \{[\s\S]*?\}, \{ stored: storedStudent \}\)/);
});

test('stamping on: a roster record of another district is refused, and nothing is moved', async () => {
  const ran = await withStamping(() => migrate(seedWith({ [DISTRICT_FIELD]: 'another-district' })));
  assert.equal(ran.outcome.answered, undefined, JSON.stringify(ran.outcome));
  assert.match(JSON.stringify(ran.outcome.failed), /That record belongs to another district/);
  assert.equal(ran.seed['grades/legacy1'].classId, undefined, 'the student was not moved');
  assert.equal(ran.seed['grades/legacy1'][DISTRICT_FIELD], 'another-district');
});

test('stamping on: a roster record with no district, or of this district, is moved and stamped with this district', async () => {
  for (const student of [{}, { [DISTRICT_FIELD]: A }]) {
    const ran = await withStamping(() => migrate(seedWith(student)));
    assert.ok(ran.outcome.answered, JSON.stringify(ran.outcome.failed ?? null));
    assert.equal(ran.seed['grades/legacy1'].classId, 'c1', 'moved into period 1\'s class');
    assert.equal(ran.seed['grades/legacy1'][DISTRICT_FIELD], A);
  }
});

test('stamping off: nothing is checked; a record of another district is moved as today, its district untouched', async () => {
  const ran = await withoutStamping(() => migrate(seedWith({ [DISTRICT_FIELD]: 'another-district' })));
  assert.ok(ran.outcome.answered, JSON.stringify(ran.outcome.failed ?? null));
  assert.equal(ran.seed['grades/legacy1'].classId, 'c1');
  assert.equal(ran.seed['grades/legacy1'][DISTRICT_FIELD], 'another-district');
});
