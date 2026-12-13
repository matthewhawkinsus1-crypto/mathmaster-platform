// SIGNING IN ONCE THE DISTRICT CLAIM IS REQUIRED (the break rehearsal's KG13
// and KG14; docs/plans/2026-12-13-break-rehearsal-findings.md on the
// rehearsal lane).
//
// With claimRequired on, a sign-in whose district cannot be decided from a
// SERVER record is refused. What is held here:
//
//   KG13: the root administrator signs in. resolveSignedInRole reads their
//   staff record like any teacher's, so the claims it would write carry the
//   district that record names. With no staff record, or one that names
//   another district than the claim they carry, they stay refused.
//
// Every switch is off as shipped; the first test holds that nothing here
// changes then.

import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

import { FakeFirestore, fakeAdminAuth, runServerCallable } from './helpers/serverCallableHarness.mjs';
import { ROOT_ADMIN_EMAIL } from '../../functions/shared/rolePolicy.mjs';
import { CURRENT_DISTRICT_ID, DISTRICT_PROFILE_DATA } from '../../functions/shared/districtProfileData.mjs';
import { DISTRICT_FIELD, standInDistrictProfilesForTest, standInDistrictTenancyForTest } from '../../functions/shared/districtTenancy.mjs';

const require = createRequire(import.meta.url);
const { standInAccountRecordReaderForTest } = require('../../functions/lib/districtRequest.js');

const HERE = CURRENT_DISTRICT_ID;
const OTHER = 'rehearsal-district-b';
// Every switch the break plan has on by 19 January.
const CLAIM_REQUIRED = { issueDistrictClaim: true, claimRequired: true, requestDistrictFromAccount: true, stampNewWrites: true };

// The request wrapper reads a caller's own record (a sign-in with no district) from `db`, as the server does.
const withSwitches = async (switches, db, run) => {
  const restore = standInDistrictTenancyForTest(switches);
  const restoreProfiles = standInDistrictProfilesForTest({ [OTHER]: { ...DISTRICT_PROFILE_DATA[HERE], name: 'Rehearsal District B', shortName: 'Rehearsal B' } });
  const restoreReader = standInAccountRecordReaderForTest(async (place) => {
    const [collection, id] = place.split('/');
    const found = db().docsOf(collection)?.get(id);
    return found ? structuredClone(found) : null;
  });
  try { return await run(); } finally { restoreReader(); restoreProfiles(); restore(); }
};

const ROOT_TOKEN = { email: ROOT_ADMIN_EMAIL, email_verified: true, role: 'teacher', admin: true, rootAdmin: true };
const resolve = (db, auth, uid, token) => runServerCallable('resolveSignedInRole', { db, auth, request: { auth: { uid, token }, data: {} } });
const refusal = async (promise) => {
  try { await promise; return null; } catch (error) { return `${error.code}: ${error.message}`; }
};
const NOT_ASSIGNED = 'permission-denied: This account is not assigned to a district.';
const ANOTHER = 'permission-denied: That record belongs to another district.';

const schoolWithAdmin = (adminRecord) => new FakeFirestore({
  teacherDirectory: adminRecord ? { [ROOT_ADMIN_EMAIL]: { email: ROOT_ADMIN_EMAIL, active: true, accessLevel: 'rootAdmin', ...adminRecord } } : {},
});

test('KG13, off as shipped: the administrator\'s sign-in writes what it always wrote', async () => {
  for (const adminRecord of [null, {}, { assignmentRepairer: true }]) {
    const db = schoolWithAdmin(adminRecord);
    const auth = fakeAdminAuth();
    const answer = await resolve(db, auth, 'uid-root', { email: ROOT_ADMIN_EMAIL, email_verified: true });
    assert.deepEqual(answer, { role: 'teacher', email: ROOT_ADMIN_EMAIL, accessLevel: 'rootAdmin', rootAdmin: true, assignmentRepairer: false });
    assert.deepEqual(auth.claims.get('uid-root'), { role: 'teacher', admin: true, rootAdmin: true }, 'an administrator is never given assignmentRepairer from their record');
    const written = db.docsOf('teacherDirectory').get(ROOT_ADMIN_EMAIL);
    assert.equal(written.accessLevel, 'rootAdmin');
    assert.equal(Object.hasOwn(written, DISTRICT_FIELD), false, 'no district is written with the switches off');
  }
});

test('KG13: under claim required, the administrator carrying their district signs in, from their own staff record', async () => {
  const db = schoolWithAdmin({ [DISTRICT_FIELD]: HERE });
  await withSwitches(CLAIM_REQUIRED, () => db, async () => {
    const auth = fakeAdminAuth();
    const answer = await resolve(db, auth, 'uid-root', { ...ROOT_TOKEN, [DISTRICT_FIELD]: HERE });
    assert.equal(answer.rootAdmin, true);
    assert.equal(auth.claims.has('uid-root'), false, 'their claims are already right: nothing is written');

    // Carrying no district yet (before the claims tool): the record gives it.
    const fresh = fakeAdminAuth();
    const before = await refusal(resolve(db, fresh, 'uid-root', { ...ROOT_TOKEN }));
    assert.equal(before, null);
    assert.deepEqual(fresh.claims.get('uid-root'), { role: 'teacher', admin: true, rootAdmin: true, [DISTRICT_FIELD]: HERE });
  });
});

test('KG13: the administrator stays refused with no staff record, a record with no district, or one naming another district', async () => {
  let db = null;
  await withSwitches(CLAIM_REQUIRED, () => db, async () => {
    for (const [adminRecord, expected] of [[null, NOT_ASSIGNED], [{}, NOT_ASSIGNED], [{ [DISTRICT_FIELD]: OTHER }, ANOTHER], [{ [DISTRICT_FIELD]: 'no-such-district' }, NOT_ASSIGNED]]) {
      db = schoolWithAdmin(adminRecord);
      const auth = fakeAdminAuth();
      assert.equal(await refusal(resolve(db, auth, 'uid-root', { ...ROOT_TOKEN, [DISTRICT_FIELD]: HERE })), expected, JSON.stringify(adminRecord));
      assert.equal(auth.claims.has('uid-root'), false, 'and no claims were written');
    }
  });
});
