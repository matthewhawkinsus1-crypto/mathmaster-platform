// listClasses IN THE CALLER'S DISTRICT (the two-district rehearsal's finding
// 4a, measured again by the break rehearsal as KG15 (5)).
//
// listClasses gave a second district's teacher every class of the first. With
// requestDistrictFromAccount on (one district per request), it now lists only
// the classes of the request's district, by a where on `district` (never an
// in-memory skip, so another district's classes are not read). A class with
// no district is not listed then. While one district is known it is that
// district's, and listed (functions/lib/oneKnownDistrict.js).
// Off (as shipped before release R2; stood in as off here): every class, read
// exactly as before. As shipped since R2 the switch is on: with one district,
// a teacher is listed that district's classes and those that name none.

import { ROOT_ADMIN_EMAIL } from '../support/standInAdministrator.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';

import { withSecondDistrict } from './helpers/knownDistricts.mjs';
import { FakeFirestore, fakeAdminAuth, runServerCallable, teacherRequest } from './helpers/serverCallableHarness.mjs';
import { CURRENT_DISTRICT_ID, DISTRICT_PROFILE_DATA } from '../../functions/shared/districtProfileData.mjs';
import { DISTRICT_FIELD, standInDistrictProfilesForTest, standInDistrictTenancyForTest } from '../../functions/shared/districtTenancy.mjs';

const A = CURRENT_DISTRICT_ID;
const B = 'rehearsal-district-b';
const A_TEACHER = 'teacher.a@school.example';
const B_TEACHER = 'teacher.b@otherschool.example';
const ONE_PER_REQUEST = { requestDistrictFromAccount: true, stampNewWrites: true, issueDistrictClaim: true };

const withSwitches = async (switches, run) => {
  const restore = standInDistrictTenancyForTest(switches);
  const restoreProfiles = standInDistrictProfilesForTest({ [B]: { ...DISTRICT_PROFILE_DATA[A], name: 'Rehearsal District B', shortName: 'Rehearsal B' } });
  try { return await withSecondDistrict(run); } finally { restoreProfiles(); restore(); }
};

const twoDistricts = () => new FakeFirestore({
  teacherDirectory: {
    [A_TEACHER]: { email: A_TEACHER, active: true, [DISTRICT_FIELD]: A },
    [B_TEACHER]: { email: B_TEACHER, active: true, [DISTRICT_FIELD]: B },
  },
  classes: {
    'a-alg1-p2': { name: 'Algebra 1', period: 'Period 2', teacherOfRecord: A_TEACHER, status: 'active', [DISTRICT_FIELD]: A },
    'a-geo-p4': { name: 'Geometry', period: 'Period 4', teacherOfRecord: A_TEACHER, status: 'active', [DISTRICT_FIELD]: A },
    'b-alg1-p1': { name: 'Algebra 1', period: 'Period 1', teacherOfRecord: B_TEACHER, status: 'active', [DISTRICT_FIELD]: B },
    'never-stamped': { name: 'Old class', period: 'Period 6', teacherOfRecord: A_TEACHER, status: 'active' },
  },
});

const as = (email, district, extra = {}) => {
  const request = teacherRequest(email, {}, extra);
  if (district !== undefined) request.auth.token[DISTRICT_FIELD] = district;
  return request;
};
const listed = async (db, request) => (await runServerCallable('listClasses', { db, auth: fakeAdminAuth(), request })).classes.map((entry) => entry.classId);
const classReads = (db) => db.reads.filter((entry) => entry.collection === 'classes').map(({ via, filters }) => ({ via, filters }));

test('4a, off (as shipped before release R2, stood in): every teacher is listed every class, read whole, exactly as before', async () => {
  // Only the tenancy switches are stood in (the two R2 turned on, as off), not the second district's profile: as
  // the case was before R2.
  const restore = standInDistrictTenancyForTest({ requestDistrictFromAccount: false, issueDistrictClaim: false });
  try {
    for (const request of [as(A_TEACHER), as(B_TEACHER, B), as(ROOT_ADMIN_EMAIL, undefined, { rootAdmin: true })]) {
      const db = twoDistricts();
      assert.deepEqual((await listed(db, request)).sort(), ['a-alg1-p2', 'a-geo-p4', 'b-alg1-p1', 'never-stamped']);
      assert.deepEqual(classReads(db), [{ via: 'query.get', filters: [] }]);
    }
  } finally {
    restore();
  }
});

test('4a, as shipped (releases R2 and R5, no stand-in), one district: a teacher is listed the district\'s classes and those that name none, never one that names another', async () => {
  const oneDistrict = () => {
    const db = twoDistricts();
    db.docsOf('teacherDirectory').delete(B_TEACHER);
    return db;
  };
  // The administrator here has no staff record and carries no label. As shipped since release R5 (claimRequired
  // on) such a caller is the one known district's while one is known, and refused once a second is; with a staff
  // record that names the district they are listed like the teacher.
  const administrator = as(ROOT_ADMIN_EMAIL, undefined, { rootAdmin: true });
  const withStaffRecord = () => {
    const db = oneDistrict();
    db.docsOf('teacherDirectory').set(ROOT_ADMIN_EMAIL, { email: ROOT_ADMIN_EMAIL, active: true, accessLevel: 'rootAdmin', [DISTRICT_FIELD]: A });
    return db;
  };
  for (const [request, makeDb] of [[as(A_TEACHER), oneDistrict], [as(A_TEACHER, A), oneDistrict], [administrator, withStaffRecord], [as(ROOT_ADMIN_EMAIL, A, { rootAdmin: true }), oneDistrict]]) {
    const db = makeDb();
    // While one district is known, a class the backfill missed is not dropped from the list (functions/lib/
    // oneKnownDistrict.js, the integrator's ruling of 2026-12-27); one naming a district not known still is.
    assert.deepEqual((await listed(db, request)).sort(), ['a-alg1-p2', 'a-geo-p4', 'never-stamped'], request.auth.token.email);
    assert.deepEqual(classReads(db), [{ via: 'query.get', filters: [] }]);
    // Once a second is known: the district's classes only, by a where.
    const beside = makeDb();
    assert.deepEqual((await withSecondDistrict(() => listed(beside, request))).sort(), ['a-alg1-p2', 'a-geo-p4']);
    assert.deepEqual(classReads(beside), [{ via: 'query.get', filters: [{ field: DISTRICT_FIELD, op: '==', value: A }] }]);
  }
  // One district known: the administrator with no record is listed what a teacher is.
  const alone = oneDistrict();
  assert.deepEqual((await listed(alone, administrator)).sort(), ['a-alg1-p2', 'a-geo-p4', 'never-stamped']);
  assert.deepEqual(classReads(alone), [{ via: 'query.get', filters: [] }]);
  const bare = oneDistrict();
  await assert.rejects(withSecondDistrict(() => listed(bare, administrator)), (error) => error.code === 'permission-denied' && error.message === 'This account is not assigned to a district.');
  assert.deepEqual(classReads(bare), [], 'refused before the classes are read');
  // With R5 off (what shipped from R2 until R5): that administrator is the current district's, and is listed.
  const restore = standInDistrictTenancyForTest({ claimRequired: false });
  try {
    const db = oneDistrict();
    assert.deepEqual((await listed(db, administrator)).sort(), ['a-alg1-p2', 'a-geo-p4', 'never-stamped']);
    assert.deepEqual(classReads(db), [{ via: 'query.get', filters: [] }]);
  } finally {
    restore();
  }
});

test('4a: with one district per request, a teacher is listed only their own district\'s classes, by a where on the district', async () => {
  await withSwitches(ONE_PER_REQUEST, async () => {
    for (const [request, expected, district] of [
      [as(A_TEACHER, A), ['a-alg1-p2', 'a-geo-p4'], A],
      [as(B_TEACHER, B), ['b-alg1-p1'], B],
      [as(ROOT_ADMIN_EMAIL, A, { rootAdmin: true }), ['a-alg1-p2', 'a-geo-p4'], A],
      // No label yet: the teacher's own staff record decides (the request wrapper reads it).
      [as(B_TEACHER), ['b-alg1-p1'], B],
    ]) {
      const db = twoDistricts();
      // The wrapper reads a caller's own record through firebase-admin; here, from this database.
      const { standInAccountRecordReaderForTest } = await import('../../functions/lib/districtRequest.js');
      const restore = standInAccountRecordReaderForTest(async (place) => {
        const [collection, id] = place.split('/');
        return structuredClone(db.docsOf(collection).get(id) ?? null);
      });
      try {
        assert.deepEqual((await listed(db, request)).sort(), expected, request.auth.token.email);
      } finally { restore(); }
      assert.deepEqual(classReads(db), [{ via: 'query.get', filters: [{ field: DISTRICT_FIELD, op: '==', value: district }] }], 'one read, of that district only');
    }
  });
});

test('4a: a teacher whose sign-in names a district the platform does not know is refused, and no class is read', async () => {
  await withSwitches(ONE_PER_REQUEST, async () => {
    const db = twoDistricts();
    await assert.rejects(listed(db, as(A_TEACHER, 'no-such-district')), (error) => error.code === 'permission-denied' && /not assigned to a district/.test(error.message));
    assert.deepEqual(classReads(db), []);
  });
});
