// A STAFF RECORD IS NOT STAMPED FROM A DISTRICT DECIDED BY ITS OWN ABSENCE
// (finding A2 of the export lane's real-shape sweep).
//
// With claimRequired off, an account whose record names no district is the
// current district's only because it names none. resolveSignedInRole writes
// the teacher's staff record at every sign-in; through the plain stamp, a
// staff record of a later district not yet stamped would be stamped the
// current district's for good. Held here, on a staff record written by the
// real writer (setTeacherAccess, as the root administrator):
//   - stamping off (the undo of R1), one district: what is written is what
//     was written before;
//   - stampNewWrites on, claimRequired off (what shipped from R1 until R5,
//     and R5's undo): a staff record
//     naming no district is written as given; one that names its district
//     keeps it;
//   - the option itself (districtStampFor's storedDecides): it stamps from
//     the stored record, the record written, or claimRequired, and from
//     nothing else. As shipped since R5 (claimRequired on), that is every
//     case: the caller it stamps for has a district, or was refused first
//     (tests/platform/signInUnderClaimRequired.test.mjs holds the refusals).

import { ROOT_ADMIN_EMAIL } from '../support/standInAdministrator.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

import { FakeFirestore, fakeAdminAuth, runServerCallable, teacherRequest } from './helpers/serverCallableHarness.mjs';
import { CURRENT_DISTRICT_ID } from '../../functions/shared/districtProfileData.mjs';
import { DISTRICT_FIELD, standInDistrictTenancyForTest } from '../../functions/shared/districtTenancy.mjs';

const require = createRequire(import.meta.url);
const { districtStampFor } = require('../../functions/lib/districtStamp.js');

const HERE = CURRENT_DISTRICT_ID;
const TEACHER = 'later.teacher@school.example';

/** R2's two switches (on as shipped since release R2), named off: every case here is as before R2. */
const BEFORE_R2 = { issueDistrictClaim: false, requestDistrictFromAccount: false, claimRequired: false };
const withSwitches = async (switches, run) => {
  const restore = standInDistrictTenancyForTest(switches);
  try { return await run(); } finally { restore(); }
};

/**
 * A school whose administrator added TEACHER with setTeacherAccess (the real writer) before R1, with stamping
 * off: no district on it. With stamping on, the same writer stamps a new staff record, so a record with none is
 * one written before the switch went on.
 */
const schoolWithAddedTeacher = async () => {
  const db = new FakeFirestore({ teacherDirectory: {} });
  await withSwitches({ ...BEFORE_R2, stampNewWrites: false }, () => runServerCallable('setTeacherAccess', { db, auth: fakeAdminAuth(), request: teacherRequest(ROOT_ADMIN_EMAIL, { email: TEACHER, active: true }, { rootAdmin: true }) }));
  const added = db.docsOf('teacherDirectory').get(TEACHER);
  assert.deepEqual(Object.keys(added).sort(), ['accessLevel', 'active', 'email', 'updatedAt', 'updatedBy'], 'the real writer\'s shape');
  assert.equal(Object.hasOwn(added, DISTRICT_FIELD), false);
  return db;
};
const signIn = (db) => runServerCallable('resolveSignedInRole', { db, auth: fakeAdminAuth(), request: { auth: { uid: 'uid-later', token: { email: TEACHER, email_verified: true } }, data: {} } });
const staffRecord = (db) => db.docsOf('teacherDirectory').get(TEACHER);
const withoutTimes = (record) => Object.fromEntries(Object.entries(record).filter(([key]) => !['lastSignInAt', 'updatedAt'].includes(key)));

test('with stamping off, one district: the sign-in writes the staff record as it always did, with no district', async () => {
  const db = await schoolWithAddedTeacher();
  await withSwitches({ ...BEFORE_R2, stampNewWrites: false }, async () => {
    const answer = await signIn(db);
    assert.deepEqual(answer, { role: 'teacher', email: TEACHER, accessLevel: 'teacher', rootAdmin: false, assignmentRepairer: false });
    assert.deepEqual(withoutTimes(staffRecord(db)), { email: TEACHER, active: true, accessLevel: 'teacher', updatedBy: `uid-${ROOT_ADMIN_EMAIL}`, uid: 'uid-later' });
  });
});

test('stampNewWrites on, claimRequired off (R5\'s undo): a staff record naming no district is not stamped the current district\'s at sign-in', async () => {
  const db = await schoolWithAddedTeacher();
  await withSwitches({ ...BEFORE_R2, stampNewWrites: true }, async () => {
    await signIn(db);
    assert.equal(Object.hasOwn(staffRecord(db), DISTRICT_FIELD), false, 'its district is not decided by its absence');
    // A second sign-in still decides nothing.
    await signIn(db);
    assert.equal(Object.hasOwn(staffRecord(db), DISTRICT_FIELD), false);
  });
});

test('stampNewWrites on: a staff record that names its district keeps it, stamped as before', async () => {
  const db = await schoolWithAddedTeacher();
  db.docsOf('teacherDirectory').set(TEACHER, { ...staffRecord(db), [DISTRICT_FIELD]: HERE });
  await withSwitches({ ...BEFORE_R2, stampNewWrites: true }, async () => {
    await signIn(db);
    assert.equal(staffRecord(db)[DISTRICT_FIELD], HERE);
  });
});

test('the option: a record is stamped from the stored record, the record written or claimRequired, and from nothing else', async () => {
  const outcomes = {};
  const modes = [
    ['stamping off', { stampNewWrites: false }],
    ['shipped', null],
    ['stamping, claim not required', { stampNewWrites: true, claimRequired: false }],
    ['claim required', { stampNewWrites: true, claimRequired: true }],
  ];
  for (const [mode, switches] of modes) {
    // eslint-disable-next-line no-await-in-loop
    await withSwitches(switches, async () => {
      // A caller carrying the current district's claim (with claimRequired on, one with none is refused first).
      const stamp = await districtStampFor({ uid: 'uid-later', token: { email: TEACHER, [DISTRICT_FIELD]: HERE } }, { storedDecides: true });
      const place = 'teacherDirectory';
      outcomes[mode] = {
        nothing: stamp(place, { a: 1 })[DISTRICT_FIELD] ?? 'none',
        missingStored: stamp(place, { a: 1 }, { stored: { exists: false, data: () => undefined } })[DISTRICT_FIELD] ?? 'none',
        storedNone: stamp(place, { a: 1 }, { stored: { exists: true, data: () => ({ a: 0 }) } })[DISTRICT_FIELD] ?? 'none',
        storedHere: stamp(place, { a: 1 }, { stored: { exists: true, data: () => ({ [DISTRICT_FIELD]: HERE }) } })[DISTRICT_FIELD] ?? 'none',
        writtenHere: stamp(place, { a: 1, [DISTRICT_FIELD]: HERE })[DISTRICT_FIELD] ?? 'none',
      };
    });
  }
  assert.deepEqual(outcomes, {
    'stamping off': { nothing: 'none', missingStored: 'none', storedNone: 'none', storedHere: 'none', writtenHere: HERE },
    // As shipped since R5, stamping and claimRequired are both on: the same as 'claim required' below.
    shipped: { nothing: HERE, missingStored: HERE, storedNone: HERE, storedHere: HERE, writtenHere: HERE },
    // What shipped from R1 until R5 (R5's undo): stamping on with claimRequired off.
    'stamping, claim not required': { nothing: 'none', missingStored: 'none', storedNone: 'none', storedHere: HERE, writtenHere: HERE },
    'claim required': { nothing: HERE, missingStored: HERE, storedNone: HERE, storedHere: HERE, writtenHere: HERE },
  });
});
