// SIGNING IN ONCE THE DISTRICT CLAIM IS REQUIRED (the break rehearsal's KG13
// and KG14; docs/plans/2026-12-13-break-rehearsal-findings.md on the
// rehearsal lane).
//
// With claimRequired on and a second district known, a sign-in whose district
// cannot be decided from a SERVER record is refused. While one district is
// known, a sign-in or record that names none is that district's (one naming a
// district the platform does not have is refused either way). What is held here:
//
//   KG13: the root administrator signs in. resolveSignedInRole reads their
//   staff record like any teacher's, so the claims it would write carry the
//   district that record names. With no staff record, or one that names
//   another district than the claim they carry, they stay refused.
//
//   KG14: a first sign-in (a teacher the administrator added, a student
//   signing in with Google: no role and no district on the token yet) is
//   served. For exactly two callables, resolveSignedInRole and
//   linkGoogleAccount, the request wrapper leaves such a sign-in "awaiting its
//   district": it can stamp nothing until the handler settles it from a
//   SERVER record (the staff record; the roster row the link names). An
//   account with neither stays refused; a record of another district than the
//   claim a caller carries stays refused; a third callable never awaits.
//
// As shipped, stamping is on since R1, the district claim and the request's
// district from the account since R2, and claimRequired since R5. "Off" below
// is every switch off, those four included (SWITCHES_OFF, the undo of R1, R2
// and R5), pinned so; the first test holds that nothing here changes then.
// "R5 off" (BEFORE_R5) is R5's own undo: what shipped from R2 until R5, with
// only claimRequired off. As shipped (no stand-in at all) is the last test.

import { withSecondDistrict } from './helpers/knownDistricts.mjs';
import { ROOT_ADMIN_EMAIL } from '../support/standInAdministrator.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

import { FakeFirestore, fakeAdminAuth, runServerCallable } from './helpers/serverCallableHarness.mjs';
import { CURRENT_DISTRICT_ID, DISTRICT_PROFILE_DATA } from '../../functions/shared/districtProfileData.mjs';
import { DISTRICT_FIELD, accountRecordPathFor, standInDistrictProfilesForTest, standInDistrictTenancyForTest } from '../../functions/shared/districtTenancy.mjs';

const require = createRequire(import.meta.url);
const {
  FIRST_SIGN_IN_CALLABLES, INACTIVE_DISTRICT_REFUSAL, STUDENT_CLASS_HAS_NO_DISTRICT, STUDENT_IN_NO_CLASS, standInActiveRecordIdsForTest, currentDistrictRequest, settleFirstSignInFromRecord,
  standInAccountRecordReaderForTest, standInDistrictAnswerReaderForTest, withCallerDistrict,
} = require('../../functions/lib/districtRequest.js');
const { districtStampFor } = require('../../functions/lib/districtStamp.js');

const HERE = CURRENT_DISTRICT_ID;
const OTHER = 'rehearsal-district-b';
// Every switch the break plan has on by 19 January.
const CLAIM_REQUIRED = { issueDistrictClaim: true, claimRequired: true, requestDistrictFromAccount: true, stampNewWrites: true };
// Every switch off: the others are off as shipped, and stamping (on as shipped since R1), the district claim and the
// request's district from the account (on as shipped since R2) are turned off.
const SWITCHES_OFF = { stampNewWrites: false, issueDistrictClaim: false, requestDistrictFromAccount: false, claimRequired: false };
// R5's undo: everything else as shipped, claimRequired off (what shipped from R2 until R5).
const BEFORE_R5 = { claimRequired: false };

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
// A student whose class names no district (studentRecordFromClass, the lead's ruling on R2: a student's district is
// their class's, never their roster row's own).
const CLASS_HAS_NONE = `permission-denied: ${STUDENT_CLASS_HAS_NO_DISTRICT}`;
const IN_NO_CLASS = `permission-denied: ${STUDENT_IN_NO_CLASS}`;
const ANOTHER = 'permission-denied: That record belongs to another district.';

const schoolWithAdmin = (adminRecord) => new FakeFirestore({
  teacherDirectory: adminRecord ? { [ROOT_ADMIN_EMAIL]: { email: ROOT_ADMIN_EMAIL, active: true, accessLevel: 'rootAdmin', ...adminRecord } } : {},
});

test('KG13, every switch off, and with R5 off: the administrator\'s sign-in writes what it always wrote', async () => {
  // With R5 off, stamping is on with claimRequired off: a staff record naming no district is written as given.
  // Since release R2 the claims carry the district (the record names none: the current district).
  for (const [label, switches, district] of [['switches off', SWITCHES_OFF, {}], ['R5 off', BEFORE_R5, { [DISTRICT_FIELD]: HERE }]]) {
    for (const adminRecord of [null, {}, { assignmentRepairer: true }]) {
      const db = schoolWithAdmin(adminRecord);
      // eslint-disable-next-line no-await-in-loop
      await withSwitches(switches, () => db, async () => {
        const auth = fakeAdminAuth();
        const answer = await resolve(db, auth, 'uid-root', { email: ROOT_ADMIN_EMAIL, email_verified: true });
        assert.deepEqual(answer, { role: 'teacher', email: ROOT_ADMIN_EMAIL, accessLevel: 'rootAdmin', rootAdmin: true, assignmentRepairer: false });
        assert.deepEqual(auth.claims.get('uid-root'), { role: 'teacher', admin: true, rootAdmin: true, ...district }, `an administrator is never given assignmentRepairer from their record, ${label}`);
        const written = db.docsOf('teacherDirectory').get(ROOT_ADMIN_EMAIL);
        assert.equal(written.accessLevel, 'rootAdmin');
        assert.equal(Object.hasOwn(written, DISTRICT_FIELD), false, `no district is written, ${label}`);
      });
    }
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

test('KG13: once a second district is known, the administrator stays refused with no staff record, a record with no district, or one naming another district; while one is known, a record that names none is that district\'s', async () => {
  let db = null;
  await withSwitches(CLAIM_REQUIRED, () => db, () => withSecondDistrict(async () => {
    for (const [adminRecord, expected] of [[null, NOT_ASSIGNED], [{}, NOT_ASSIGNED], [{ [DISTRICT_FIELD]: OTHER }, ANOTHER], [{ [DISTRICT_FIELD]: 'no-such-district' }, NOT_ASSIGNED]]) {
      db = schoolWithAdmin(adminRecord);
      const auth = fakeAdminAuth();
      assert.equal(await refusal(resolve(db, auth, 'uid-root', { ...ROOT_TOKEN, [DISTRICT_FIELD]: HERE })), expected, JSON.stringify(adminRecord));
      assert.equal(auth.claims.has('uid-root'), false, 'and no claims were written');
    }
  }));
  await withSwitches(CLAIM_REQUIRED, () => db, async () => {
    for (const adminRecord of [null, {}]) {
      db = schoolWithAdmin(adminRecord);
      const auth = fakeAdminAuth();
      const answer = await resolve(db, auth, 'uid-root', { ...ROOT_TOKEN, [DISTRICT_FIELD]: HERE });
      assert.equal(answer.rootAdmin, true, JSON.stringify(adminRecord));
      assert.equal(auth.claims.has('uid-root'), false, 'their claims are already right: nothing is written');
    }
    for (const [adminRecord, expected] of [[{ [DISTRICT_FIELD]: OTHER }, ANOTHER], [{ [DISTRICT_FIELD]: 'no-such-district' }, NOT_ASSIGNED]]) {
      db = schoolWithAdmin(adminRecord);
      const auth = fakeAdminAuth();
      assert.equal(await refusal(resolve(db, auth, 'uid-root', { ...ROOT_TOKEN, [DISTRICT_FIELD]: HERE })), expected, JSON.stringify(adminRecord));
      assert.equal(auth.claims.has('uid-root'), false, 'and no claims were written');
    }
  });
});

// --- KG14: first sign-ins -------------------------------------------------------------------------------

const NEW_TEACHER = 'new.teacher@school.example';
const NEW_STUDENT = '555002';
const NEW_STUDENT_EMAIL = 'new.student@students.example';
const JOIN = 'ALG1P2';

/** A school where the administrator added a teacher and a student in January, each carrying `district` (null: none). */
const january = ({ teacherDistrict = HERE, studentDistrict = HERE, classDistrict = studentDistrict } = {}) => {
  const mark = (value) => (value === null ? {} : { [DISTRICT_FIELD]: value });
  return new FakeFirestore({
    teacherDirectory: { [NEW_TEACHER]: { email: NEW_TEACHER, active: true, ...mark(teacherDistrict) } },
    classes: { 'class-1': { name: 'Algebra 1', period: 'Period 2', teacherOfRecord: NEW_TEACHER, status: 'active', ...mark(classDistrict) } },
    classJoinCodes: { [JOIN]: { classId: 'class-1', classPeriod: 'Period 2', active: true, ...mark(classDistrict) } },
    // The row names its class's teacher, as the server writes it (classModel membershipFieldsFor): a class taught by
    // another than the row names gives no district (studentDistrictFromClass.test.mjs).
    grades: { [NEW_STUDENT]: { firstName: 'Bo', lastName: 'Newcomb', classId: 'class-1', classPeriod: 'Period 2', assignedTeacherEmail: NEW_TEACHER, status: 'active', ...mark(studentDistrict) } },
  });
};
const firstTeacherToken = { email: NEW_TEACHER, email_verified: true };
const firstStudentToken = { email: NEW_STUDENT_EMAIL, email_verified: true };
const link = (db, auth, token, studentId = NEW_STUDENT) => runServerCallable('linkGoogleAccount', {
  db, auth, request: { auth: { uid: 'google-uid-bo', token }, data: { studentId, classCode: JOIN } },
});
const districtsWritten = (db) => db.writes.map((entry) => `${entry.collection}/${entry.id}`).sort()
  .map((place) => [place, db.docsOf(place.split('/')[0]).get(place.split('/')[1])?.[DISTRICT_FIELD] ?? null]);

test('KG14, every switch off: a first sign-in of a teacher and of a Google student writes what it always wrote, and reads nothing more', async () => {
  // `district`: what the claims carry besides (nothing with the switches off; as shipped since release R2, the district).
  // `rosterReads`: how often the link reads the student's roster row outside its transaction (see the as-shipped run below).
  const firstSignIns = async (db, district = {}, rosterReads = 1) => {
    const auth = fakeAdminAuth();
    await resolve(db, auth, 'uid-new-teacher', firstTeacherToken);
    assert.deepEqual(auth.claims.get('uid-new-teacher'), { role: 'teacher', assignmentRepairer: false, ...district });
    assert.deepEqual(await resolve(db, auth, 'google-uid-bo', firstStudentToken), { role: null, needsLink: true, email: NEW_STUDENT_EMAIL });
    const readsBefore = db.reads.length;
    await link(db, auth, firstStudentToken);
    assert.deepEqual(auth.claims.get('google-uid-bo'), { role: 'student', studentId: NEW_STUDENT, ...district });
    // The plain reads of the roster row (`rosterReads`), and the one inside the transaction that writes the
    // alias, the directory entry and the row (LINK-GOOGLE-DELETED: a student deleted, or being deleted, since
    // the plain read gets none of them). Not a read of KG14's.
    const rowReads = db.reads.slice(readsBefore).filter((entry) => entry.collection === 'grades' && entry.id === NEW_STUDENT).map((entry) => entry.via);
    assert.equal(rowReads.filter((via) => !String(via).startsWith('transaction.')).length, rosterReads, 'the link\'s plain reads of the roster row');
    assert.deepEqual(rowReads.filter((via) => String(via).startsWith('transaction.')), ['transaction.getAll'], 'and once in the transaction that writes it');
  };
  const db = january({ teacherDistrict: null, studentDistrict: null });
  await withSwitches(SWITCHES_OFF, () => db, () => firstSignIns(db));
  assert.deepEqual(districtsWritten(db).filter(([, district]) => district !== null), [], 'no district is written with the switches off');
  // With R5 off (stamping on, claimRequired off): the same answers and reads; what the link writes is the
  // current district's, and the staff record, naming no district, is written as given. Since release R2 the
  // claims written carry the current district too, and the link reads the roster row twice: with
  // requestDistrictFromAccount on, linkGoogleAccount (functions/classroomFunctions.js) first reads the typed id's
  // row to answer another district's row as an id not on the roster (the audit's SI2: recordOfAnotherDistrict),
  // then reads it again as before to link it. Both are the handler's own reads; the wrapper's read of a caller's
  // record goes through the harness's reader, which is not counted.
  // The student's class names the current district (the backfill's, readiness line 3; the roster row names none):
  // a student's district is their class's (studentRecordFromClass).
  const shipped = january({ teacherDistrict: null, studentDistrict: null, classDistrict: HERE });
  await withSwitches(BEFORE_R5, () => shipped, () => firstSignIns(shipped, { [DISTRICT_FIELD]: HERE }, 2));
  assert.deepEqual(districtsWritten(shipped).filter(([, district]) => district !== null).map(([place, district]) => [place.replace(/^(adminAuditLog)\/.*/, '$1'), district]), [
    // The administrators' log says when a student's Google account was linked.
    ['adminAuditLog', HERE],
    ['grades/555002', HERE], ['studentAliases/555002', HERE], [`studentDirectory/${NEW_STUDENT_EMAIL}`, HERE],
  ]);
  assert.equal(Object.hasOwn(shipped.docsOf('teacherDirectory').get(NEW_TEACHER), DISTRICT_FIELD), false);
  // As shipped, with the class naming no district too: the same while one district is known (the integrator's ruling of
  // 2026-12-27).
  const alone = january({ teacherDistrict: null, studentDistrict: null });
  await withSwitches({}, () => alone, () => firstSignIns(alone, { [DISTRICT_FIELD]: HERE }, 2));
  // Once a second is, the link is refused, before anything but the guess throttle is written, and no claims are given.
  const unstamped = january({ teacherDistrict: null, studentDistrict: null });
  await withSwitches({}, () => unstamped, () => withSecondDistrict(async () => {
    const auth = fakeAdminAuth();
    assert.equal(await refusal(link(unstamped, auth, firstStudentToken)), CLASS_HAS_NONE);
    assert.equal(auth.claims.has('google-uid-bo'), false);
    assert.deepEqual(unstamped.writes.filter((entry) => !String(entry.collection).startsWith('authThrottle')), []);
  }));
});

test('KG14: under claim required, a new teacher\'s first sign-in is served, in the district of their staff record', async () => {
  for (const district of [HERE, OTHER]) {
    const db = january({ teacherDistrict: district });
    await withSwitches(CLAIM_REQUIRED, () => db, async () => {
      const auth = fakeAdminAuth();
      const answer = await resolve(db, auth, 'uid-new-teacher', firstTeacherToken);
      assert.equal(answer.role, 'teacher');
      assert.deepEqual(auth.claims.get('uid-new-teacher'), { role: 'teacher', assignmentRepairer: false, [DISTRICT_FIELD]: district }, district);
      assert.equal(db.docsOf('teacherDirectory').get(NEW_TEACHER)[DISTRICT_FIELD], district, 'the staff record is written in its own district');
    });
  }
});

test('KG14: under claim required, a new Google student is asked to link, then linked, in the district of the roster row', async () => {
  for (const district of [HERE, OTHER]) {
    const db = january({ studentDistrict: district });
    await withSwitches(CLAIM_REQUIRED, () => db, async () => {
      const auth = fakeAdminAuth();
      assert.deepEqual(await resolve(db, auth, 'google-uid-bo', firstStudentToken), { role: null, needsLink: true, email: NEW_STUDENT_EMAIL });
      assert.equal(db.writes.length, 0, 'asking to link writes nothing');
      const linked = await link(db, auth, firstStudentToken);
      assert.equal(linked.studentId, NEW_STUDENT);
      assert.deepEqual(auth.claims.get('google-uid-bo'), { role: 'student', studentId: NEW_STUDENT, [DISTRICT_FIELD]: district }, district);
      for (const [place, written] of districtsWritten(db).filter(([place]) => !place.startsWith('authThrottle'))) {
        assert.equal(written, district, `${place} is written in the roster row's district`);
      }
      // And the next sign-in, now linked and carrying the claim, is the ordinary one.
      auth.claims.clear();
      await resolve(db, auth, 'google-uid-bo', { ...firstStudentToken, role: 'student', studentId: NEW_STUDENT, [DISTRICT_FIELD]: district });
      assert.equal(auth.claims.size, 0);
    });
  }
});

test('KG14: an account with no staff record and no roster row stays refused, and nothing is written for it', async () => {
  const db = january();
  await withSwitches(CLAIM_REQUIRED, () => db, async () => {
    const auth = fakeAdminAuth();
    const stranger = { email: 'stranger@elsewhere.example', email_verified: true };
    assert.deepEqual(await resolve(db, auth, 'uid-stranger', stranger), { role: null, needsLink: true, email: 'stranger@elsewhere.example' }, 'no role: the same answer as with the switches off');
    assert.match(await refusal(runServerCallable('linkGoogleAccount', { db, auth, request: { auth: { uid: 'uid-stranger', token: stranger }, data: { studentId: '999999', classCode: JOIN } } })), /^failed-precondition: That student ID is not on the MathMaster roster yet/);
    assert.equal(auth.claims.size, 0, 'no claims');
    assert.deepEqual(db.writes.filter((entry) => !String(entry.collection).startsWith('authThrottle')), [], 'nothing but the guess throttle is written');
    assert.equal(await refusal(runServerCallable('listClasses', { db, auth, request: { auth: { uid: 'uid-stranger', token: stranger }, data: {} } })) !== null, true, 'and every other callable refuses it');
  });
});

test('KG14: once a second district is known, a first sign-in whose record has no district, or one the platform does not know, stays refused before anything is written; while one is known, a record naming none is that district\'s', async () => {
  for (const district of [null, 'no-such-district']) {
    const teacherDb = january({ teacherDistrict: district });
    await withSwitches(CLAIM_REQUIRED, () => teacherDb, () => withSecondDistrict(async () => {
      const auth = fakeAdminAuth();
      assert.equal(await refusal(resolve(teacherDb, auth, 'uid-new-teacher', firstTeacherToken)), NOT_ASSIGNED, `teacher ${district}`);
      assert.equal(auth.claims.size, 0);
      assert.deepEqual(teacherDb.writes, []);
    }));
    const aloneDb = january({ teacherDistrict: district });
    await withSwitches(CLAIM_REQUIRED, () => aloneDb, async () => {
      const auth = fakeAdminAuth();
      if (district === null) {
        assert.equal((await resolve(aloneDb, auth, 'uid-new-teacher', firstTeacherToken)).role, 'teacher');
        assert.deepEqual(auth.claims.get('uid-new-teacher'), { role: 'teacher', assignmentRepairer: false, [DISTRICT_FIELD]: HERE });
      } else {
        assert.equal(await refusal(resolve(aloneDb, auth, 'uid-new-teacher', firstTeacherToken)), NOT_ASSIGNED, `teacher ${district}, one district known`);
        assert.equal(auth.claims.size, 0);
        assert.deepEqual(aloneDb.writes, []);
      }
    });
    const studentDb = january({ studentDistrict: district, classDistrict: HERE });
    await withSwitches(CLAIM_REQUIRED, () => studentDb, async () => {
      const auth = fakeAdminAuth();
      // A row naming a district the platform does not know, typed with this district's class code, is answered as
      // an id not on the roster, as for a caller who has a district (the audit's SI2b), and counted. A row naming
      // no district in a class that names one is in the class's district (studentRecordFromClass, the lead's ruling
      // on R2: before it, the row's own "none" reached the settle, which refused it): linked, in HERE.
      if (district === null) {
        assert.equal((await link(studentDb, auth, firstStudentToken)).studentId, NEW_STUDENT, 'student, the row naming none');
        assert.deepEqual(auth.claims.get('google-uid-bo'), { role: 'student', studentId: NEW_STUDENT, [DISTRICT_FIELD]: HERE });
        return;
      }
      assert.equal(await refusal(link(studentDb, auth, firstStudentToken)), 'failed-precondition: That student ID is not on the MathMaster roster yet. Ask your teacher to add your district student ID before linking Google.', `student ${district}`);
      assert.equal(auth.claims.size, 0);
      assert.deepEqual(studentDb.writes.filter((entry) => !String(entry.collection).startsWith('authThrottle')), []);
    });
    // For a student, the record that decides is the class: once a second district is known, one naming no district, or one the platform does not
    // know, refuses the first sign-in before anything is written (the code carries the same). A class naming none
    // in studentRecordFromClass's words; one naming a district the platform does not know as any record naming
    // one is, NOT_ASSIGNED.
    const classDb = january({ studentDistrict: null, classDistrict: district });
    await withSwitches(CLAIM_REQUIRED, () => classDb, () => withSecondDistrict(async () => {
      const auth = fakeAdminAuth();
      assert.equal(await refusal(link(classDb, auth, firstStudentToken)), district === null ? CLASS_HAS_NONE : NOT_ASSIGNED, `class ${district}`);
      assert.equal(auth.claims.size, 0);
      assert.deepEqual(classDb.writes.filter((entry) => !String(entry.collection).startsWith('authThrottle')), []);
    }));
    const aloneClassDb = january({ studentDistrict: null, classDistrict: district });
    await withSwitches(CLAIM_REQUIRED, () => aloneClassDb, async () => {
      const auth = fakeAdminAuth();
      if (district === null) {
        assert.equal((await link(aloneClassDb, auth, firstStudentToken)).studentId, NEW_STUDENT, 'class naming none, one district known');
        assert.deepEqual(auth.claims.get('google-uid-bo'), { role: 'student', studentId: NEW_STUDENT, [DISTRICT_FIELD]: HERE });
      } else {
        assert.equal(await refusal(link(aloneClassDb, auth, firstStudentToken)), NOT_ASSIGNED, `class ${district}, one district known`);
        assert.equal(auth.claims.size, 0);
        assert.deepEqual(aloneClassDb.writes.filter((entry) => !String(entry.collection).startsWith('authThrottle')), []);
      }
    });
  }
});

test('KG14: a record of another district than the claim the caller carries stays refused, before anything is written', async () => {
  const db = january({ studentDistrict: OTHER });
  await withSwitches(CLAIM_REQUIRED, () => db, async () => {
    const auth = fakeAdminAuth();
    // Answered as an id not on the roster (the audit's SI2): the row's district is not told.
    assert.match(await refusal(link(db, auth, { ...firstStudentToken, [DISTRICT_FIELD]: HERE })), /^failed-precondition: That student ID is not on the MathMaster roster yet/);
    assert.equal(auth.claims.size, 0);
    assert.deepEqual(db.writes.filter((entry) => !String(entry.collection).startsWith('authThrottle')), []);
  });
  const linked = january({ studentDistrict: OTHER });
  linked.docsOf('studentDirectory').set(NEW_STUDENT_EMAIL, { email: NEW_STUDENT_EMAIL, studentId: NEW_STUDENT });
  await withSwitches(CLAIM_REQUIRED, () => linked, async () => {
    const auth = fakeAdminAuth();
    assert.equal(await refusal(resolve(linked, auth, 'google-uid-bo', { ...firstStudentToken, [DISTRICT_FIELD]: HERE })), ANOTHER, 'a linked Google student is not moved');
    assert.equal(auth.claims.size, 0);
  });
});

test('KG14: a first sign-in into a district whose record says it is not active is refused before anything is written', async () => {
  const restore = standInDistrictAnswerReaderForTest(async (district) => ({ code: district === OTHER ? 'suspended' : 'active' }));
  try {
    for (const run of ['teacher', 'student']) {
      const db = january({ teacherDistrict: OTHER, studentDistrict: OTHER });
      // eslint-disable-next-line no-await-in-loop
      await withSwitches({ ...CLAIM_REQUIRED, refuseInactiveDistrict: true }, () => db, async () => {
        const auth = fakeAdminAuth();
        const attempt = run === 'teacher' ? resolve(db, auth, 'uid-new-teacher', firstTeacherToken) : link(db, auth, firstStudentToken);
        assert.equal(await refusal(attempt), `permission-denied: ${INACTIVE_DISTRICT_REFUSAL}`, run);
        assert.equal(auth.claims.size, 0);
        assert.deepEqual(db.writes.filter((entry) => !String(entry.collection).startsWith('authThrottle')), [], run);
      });
    }
  } finally { restore(); }
});

const signedInFirst = { uid: 'uid-first', token: { email: NEW_TEACHER, email_verified: true } };
const inRequest = (name, auth, work) => withCallerDistrict(name, async () => work())({ auth, data: {} });

test('KG14: a request awaiting its district stamps nothing until it is settled from a record', async () => {
  await withSwitches(CLAIM_REQUIRED, () => january(), async () => {
    await inRequest('resolveSignedInRole', signedInFirst, async () => {
      assert.deepEqual(currentDistrictRequest(), { district: null, name: 'resolveSignedInRole', unknownDistrict: false, awaitingDistrict: true });
      const early = await districtStampFor(signedInFirst);
      assert.throws(() => early('assignments', {}), (error) => `${error.code}: ${error.message}` === NOT_ASSIGNED, 'no stamp before it is settled');
      await settleFirstSignInFromRecord({ [DISTRICT_FIELD]: OTHER });
      assert.equal(early('assignments', {})[DISTRICT_FIELD], OTHER, 'the stamp taken early is decided when it is used');
      assert.deepEqual(currentDistrictRequest(), { district: OTHER, name: 'resolveSignedInRole', unknownDistrict: false });
      const stamp = await districtStampFor(signedInFirst);
      assert.equal(stamp('assignments', {})[DISTRICT_FIELD], OTHER);
      await settleFirstSignInFromRecord({ [DISTRICT_FIELD]: HERE }).then(() => assert.fail('settled twice'), (error) => assert.equal(`${error.code}: ${error.message}`, ANOTHER));
    });
  });
  // Claim not required: still awaiting, so even the current district is not assumed before the record says it.
  await withSwitches({ ...CLAIM_REQUIRED, claimRequired: false }, () => january(), async () => {
    await inRequest('linkGoogleAccount', signedInFirst, async () => {
      assert.equal(currentDistrictRequest().awaitingDistrict, true);
      const early = await districtStampFor(signedInFirst);
      assert.throws(() => early('assignments', {}), (error) => `${error.code}: ${error.message}` === NOT_ASSIGNED);
    });
  });
});

test('KG14: exactly two callables may await their district; no other, and none with the switch off or a role or a district on the sign-in', async () => {
  assert.deepEqual([...FIRST_SIGN_IN_CALLABLES], ['resolveSignedInRole', 'linkGoogleAccount']);
  assert.equal(Object.isFrozen(FIRST_SIGN_IN_CALLABLES), true);
  const awaited = async (switches, name, auth) => withSwitches(switches, () => january(), () => inRequest(name, auth, async () => currentDistrictRequest().awaitingDistrict === true));
  for (const name of FIRST_SIGN_IN_CALLABLES) assert.equal(await awaited(CLAIM_REQUIRED, name, signedInFirst), true, name);
  for (const name of ['listClasses', 'studentSignIn', 'setTeacherAccess', 'resolveSignedInRoles', '']) {
    assert.equal(await awaited(CLAIM_REQUIRED, name, signedInFirst), false, `a third callable: ${name}`);
  }
  for (const name of FIRST_SIGN_IN_CALLABLES) {
    assert.equal(await awaited({ ...CLAIM_REQUIRED, requestDistrictFromAccount: false }, name, signedInFirst), false, 'switch off');
    assert.equal(await awaited(SWITCHES_OFF, name, signedInFirst), false, 'every switch off');
    // What release R2 changes: the request's district from the account is on as shipped, so a first sign-in to
    // these two awaits its district (claimRequired off or on), and the handler settles it from the server's record.
    assert.equal(await awaited({}, name, signedInFirst), true, 'as shipped (release R2)');
    assert.equal(await awaited(CLAIM_REQUIRED, name, { uid: 'u', token: { ...signedInFirst.token, role: 'teacher' } }), false, 'a role: its own record decides');
    assert.equal(await awaited(CLAIM_REQUIRED, name, { uid: 'u', token: { ...signedInFirst.token, [DISTRICT_FIELD]: HERE } }), false, 'a district on the sign-in decides');
    assert.equal(await awaited(CLAIM_REQUIRED, name, null), false, 'no sign-in');
  }
  // The third callable, under claim required, is refused as before once a second district is known: the sign-in has
  // no district.
  const third = () => withSwitches(CLAIM_REQUIRED, () => january(), () => inRequest('listClasses', signedInFirst, async () => currentDistrictRequest()));
  assert.equal((await withSecondDistrict(third)).unknownDistrict, true);
  // While one district is known it is in that district.
  assert.deepEqual(await third(), { district: HERE, name: 'listClasses', unknownDistrict: false });
});

// --- The audit's security pass on the first sign-ins (SI1–SI4, K13b) ------------------------------------

const WRONG_JOIN = 'ZZZ999';
const guess = (db, auth, token, { studentId = NEW_STUDENT, classCode = WRONG_JOIN } = {}) => refusal(runServerCallable('linkGoogleAccount', {
  db, auth, request: { auth: { uid: 'google-uid-bo', token }, data: { studentId, classCode } },
}));
const LOCKED = /^resource-exhausted: Too many incorrect PINs\. Try again in \d+ minutes?, or ask your teacher to reset it\.$/;

test('SI1: a first sign-in guessing class codes is locked out after eight wrong codes, under the switch as with it off', async () => {
  const answers = async (switches) => {
    const db = january({ studentDistrict: OTHER });
    return withSwitches(switches, () => db, async () => {
      const auth = fakeAdminAuth();
      const seen = [];
      // eslint-disable-next-line no-await-in-loop
      for (let attempt = 0; attempt < 9; attempt += 1) seen.push(await guess(db, auth, firstStudentToken));
      // Locked: even the right code is refused now.
      seen.push(await guess(db, auth, firstStudentToken, { classCode: JOIN }));
      assert.equal(auth.claims.size, 0);
      return { seen, throttle: db.docsOf('authThrottle').get('googleLink_google-uid-bo') ?? null };
    });
  };
  const off = await answers(SWITCHES_OFF);
  const on = await answers(CLAIM_REQUIRED);
  assert.deepEqual((await answers({})).seen, off.seen, 'the same answers as shipped');
  assert.deepEqual(off.seen.slice(0, 8), Array(8).fill('permission-denied: That class code is not valid. Ask your teacher for the current one.'));
  assert.match(off.seen[8], LOCKED);
  assert.match(off.seen[9], LOCKED);
  assert.deepEqual(on.seen, off.seen, 'the same answers, the lock included, under the switch');
  assert.notEqual(on.throttle, null, 'the guesses were counted');
  assert.equal(Object.hasOwn(on.throttle, DISTRICT_FIELD), false, 'the counter is the account\'s own: nothing says its district yet, and none is written');
  // A caller whose district is decided counts its guesses in that district, as every write it makes.
  const decided = january();
  await withSwitches(CLAIM_REQUIRED, () => decided, async () => {
    assert.match(await guess(decided, fakeAdminAuth(), { ...firstStudentToken, [DISTRICT_FIELD]: HERE }), /^permission-denied: That class code is not valid/);
    assert.equal(decided.docsOf('authThrottle').get('googleLink_google-uid-bo')[DISTRICT_FIELD], HERE);
  });
});

test('SI2: a student id of another district is answered exactly as an id not on the roster, and counted', async () => {
  const NOT_ON_ROSTER = 'failed-precondition: That student ID is not on the MathMaster roster yet. Ask your teacher to add your district student ID before linking Google.';
  const decidedToken = { ...firstStudentToken, [DISTRICT_FIELD]: HERE };
  const db = january({ studentDistrict: OTHER, classDistrict: HERE });
  await withSwitches(CLAIM_REQUIRED, () => db, async () => {
    const auth = fakeAdminAuth();
    const answers = [];
    // Four ids of another district and four not on the roster at all, the right class code each time.
    for (let attempt = 0; attempt < 4; attempt += 1) {
      // eslint-disable-next-line no-await-in-loop
      answers.push(await guess(db, auth, decidedToken, { classCode: JOIN }));
      // eslint-disable-next-line no-await-in-loop
      answers.push(await guess(db, auth, decidedToken, { studentId: `99990${attempt}`, classCode: JOIN }));
    }
    assert.deepEqual(answers, Array(8).fill(NOT_ON_ROSTER), 'the same code and words for both');
    assert.match(await guess(db, auth, decidedToken, { classCode: JOIN }), LOCKED, 'every one was counted: the ninth try is locked out');
    assert.equal(auth.claims.size, 0);
    assert.deepEqual(db.writes.filter((entry) => entry.collection !== 'authThrottle'), [], 'nothing but the counter is written');
  });
  // A row naming a district the platform does not know is not the caller's either.
  const unknown = january({ studentDistrict: 'no-such-district', classDistrict: HERE });
  await withSwitches(CLAIM_REQUIRED, () => unknown, async () => {
    assert.equal(await guess(unknown, fakeAdminAuth(), decidedToken, { classCode: JOIN }), NOT_ON_ROSTER);
    assert.equal(unknown.docsOf('authThrottle').get('googleLink_google-uid-bo').failures, 1);
  });
  // Every switch off: an id not on the roster is answered as today and not counted.
  const off = january();
  await withSwitches(SWITCHES_OFF, () => off, async () => {
    const auth = fakeAdminAuth();
    for (let attempt = 0; attempt < 9; attempt += 1) {
      // eslint-disable-next-line no-await-in-loop
      assert.equal(await guess(off, auth, firstStudentToken, { studentId: '999999', classCode: JOIN }), NOT_ON_ROSTER);
    }
  });
  assert.equal(off.docsOf('authThrottle')?.get('googleLink_google-uid-bo') ?? null, null);
});

test('SI2b: a first sign-in learns nothing of another district\'s ids, linked or not, and every such answer is counted', async () => {
  const NOT_ON_ROSTER = 'failed-precondition: That student ID is not on the MathMaster roster yet. Ask your teacher to add your district student ID before linking Google.';
  const ALREADY_LINKED = 'already-exists: That student ID is already linked to a different Google account. Ask your teacher to unlink it.';
  // B's student, in B's class, already linked to a Google account; A's class code is the one typed.
  const school = () => {
    const db = january({ studentDistrict: OTHER, classDistrict: HERE });
    db.docsOf('classes').set('class-b', { name: 'Algebra 1', period: 'Period 5', teacherOfRecord: 'teacher.b@district-b.test', status: 'active', [DISTRICT_FIELD]: OTHER });
    db.docsOf('grades').set(NEW_STUDENT, { ...db.docsOf('grades').get(NEW_STUDENT), classId: 'class-b', classPeriod: 'Period 5', assignedTeacherEmail: 'teacher.b@district-b.test' });
    db.docsOf('studentDirectory').set('linked.b@students.example', { email: 'linked.b@students.example', studentId: NEW_STUDENT });
    return db;
  };
  // The audit's case: a new account (no district, no role), the claim required.
  const db = school();
  await withSwitches(CLAIM_REQUIRED, () => db, async () => {
    const auth = fakeAdminAuth();
    const answers = [];
    const reads = [];
    for (let attempt = 0; attempt < 4; attempt += 1) {
      for (const studentId of [NEW_STUDENT, `99990${attempt}`]) {
        const before = db.reads.length;
        // eslint-disable-next-line no-await-in-loop
        answers.push(await guess(db, auth, firstStudentToken, { studentId, classCode: JOIN }));
        reads.push(db.reads.slice(before).map((read) => `${read.collection}:${read.via}`).join(' '));
      }
    }
    assert.deepEqual(answers, Array(8).fill(NOT_ON_ROSTER), 'B\'s linked id and an id nowhere: the same code and words');
    for (let pair = 0; pair < reads.length; pair += 2) assert.equal(reads[pair], reads[pair + 1], `the same reads, of the same collections, for both (try ${pair + 1})`);
    assert.match(await guess(db, auth, firstStudentToken, { studentId: NEW_STUDENT, classCode: JOIN }), LOCKED, 'every one was counted: the ninth try is locked out');
    assert.equal(auth.claims.size, 0);
    assert.deepEqual(db.writes.filter((entry) => entry.collection !== 'authThrottle'), [], 'nothing but the counter is written');
  });
  // A row of B in A's class (moved, or a code shared by mistake): the code names A, the row B: not on the roster, counted.
  const sameClass = january({ studentDistrict: OTHER, classDistrict: HERE });
  await withSwitches(CLAIM_REQUIRED, () => sameClass, async () => {
    assert.equal(await guess(sameClass, fakeAdminAuth(), firstStudentToken, { classCode: JOIN }), NOT_ON_ROSTER);
    assert.equal(sameClass.docsOf('authThrottle').get('googleLink_google-uid-bo').failures, 1);
  });
  // Every switch off: today's order and today's words (the already-linked answer before the class code is
  // compared), with the one change that the already-linked answer is counted.
  const off = school();
  await withSwitches(SWITCHES_OFF, () => off, async () => {
    const offAuth = fakeAdminAuth();
    assert.equal(await guess(off, offAuth, firstStudentToken, { classCode: JOIN }), ALREADY_LINKED, 'the wrong class: today\'s words');
    off.docsOf('grades').set(NEW_STUDENT, { ...off.docsOf('grades').get(NEW_STUDENT), classId: 'class-1', classPeriod: 'Period 2' });
    assert.equal(await guess(off, offAuth, firstStudentToken, { classCode: JOIN }), ALREADY_LINKED, 'the student\'s own class: the same words as today');
    assert.equal(off.docsOf('authThrottle').get('googleLink_google-uid-bo').failures, 2, 'both counted');
    for (let attempt = 0; attempt < 6; attempt += 1) {
      // eslint-disable-next-line no-await-in-loop
      assert.equal(await guess(off, offAuth, firstStudentToken, { classCode: JOIN }), ALREADY_LINKED);
    }
    assert.match(await guess(off, offAuth, firstStudentToken, { classCode: JOIN }), LOCKED, 'a linked id cannot be asked about without limit');
  });
});

test('SI2b: what a link is answered, and whether it is counted: today\'s order with the switch off, the class code proved first with it on', async (t) => {
  const NOT_ON_ROSTER = 'failed-precondition: That student ID is not on the MathMaster roster yet. Ask your teacher to add your district student ID before linking Google.';
  const ALREADY_LINKED = 'already-exists: That student ID is already linked to a different Google account. Ask your teacher to unlink it.';
  const MISMATCH = 'permission-denied: That class code does not match the class assigned to this student ID.';
  const NO_LONGER = 'permission-denied: That class code is no longer active. Ask your teacher for the current one.';
  const NOT_THEIRS = 'permission-denied: That student ID belongs to a different Google account. Ask your teacher.';
  const SERVED = null;
  const row = (db, patch) => db.docsOf('grades').set(NEW_STUDENT, { ...db.docsOf('grades').get(NEW_STUDENT), ...patch });
  const linked = (db) => db.docsOf('studentDirectory').set('linked.else@students.example', { email: 'linked.else@students.example', studentId: NEW_STUDENT });
  const otherClass = (db) => {
    db.docsOf('classes').set('class-2', { name: 'Geometry', period: 'Period 5', teacherOfRecord: NEW_TEACHER, status: 'active', [DISTRICT_FIELD]: HERE });
    row(db, { classId: 'class-2', classPeriod: 'Period 5' });
  };
  const ofB = (db) => {
    db.docsOf('classes').set('class-b', { name: 'Algebra 1', period: 'Period 5', teacherOfRecord: 'teacher.b@district-b.test', status: 'active', [DISTRICT_FIELD]: OTHER });
    row(db, { classId: 'class-b', classPeriod: 'Period 5', assignedTeacherEmail: 'teacher.b@district-b.test', [DISTRICT_FIELD]: OTHER });
  };
  const periodOnly = (db, district) => {
    db.docsOf('classJoinCodes').set(JOIN, { classPeriod: 'Period 2', active: true, ...(district ? { [DISTRICT_FIELD]: district } : {}) });
    row(db, { classId: null });
  };
  // [case, the school, the id typed, { off: [answer, counted], on: [answer, counted] }] for a new account (no
  // district, no role) linking with A's class code JOIN. Off: today's words in every case (the audit's table).
  let active = [HERE];
  const restoreActive = standInActiveRecordIdsForTest(async () => active);
  t.after(restoreActive);
  const cases = [
    ['1 own id, own code', () => {}, NEW_STUDENT, { off: [SERVED, 0], on: [SERVED, 0] }],
    ['2 own id linked elsewhere, own code', linked, NEW_STUDENT, { off: [ALREADY_LINKED, 1], on: [ALREADY_LINKED, 1] }],
    ['3 an id nowhere', () => {}, '999999', { off: [NOT_ON_ROSTER, 0], on: [NOT_ON_ROSTER, 1] }],
    ['4 own id, the code of another class', otherClass, NEW_STUDENT, { off: [MISMATCH, 1], on: [MISMATCH, 1] }],
    ['5 own id linked elsewhere, the code of another class', (db) => { otherClass(db); linked(db); }, NEW_STUDENT, { off: [ALREADY_LINKED, 1], on: [MISMATCH, 1] }],
    ['6 own id, the code\'s class deleted', (db) => db.docsOf('classes').delete('class-1'), NEW_STUDENT, { off: [NO_LONGER, 0], on: [NO_LONGER, 0] }],
    ['7 own id linked elsewhere, the code\'s class deleted', (db) => { db.docsOf('classes').delete('class-1'); linked(db); }, NEW_STUDENT, { off: [ALREADY_LINKED, 1], on: [NO_LONGER, 0] }],
    ['8 an id nowhere, the code\'s class deleted', (db) => db.docsOf('classes').delete('class-1'), '999999', { off: [NOT_ON_ROSTER, 0], on: [NO_LONGER, 0] }],
    ['9 own id linked elsewhere, the code\'s class archived', (db) => { row(db, {}); db.docsOf('classes').set('class-1', { ...db.docsOf('classes').get('class-1'), status: 'archived' }); linked(db); }, NEW_STUDENT, { off: [ALREADY_LINKED, 1], on: [NO_LONGER, 0] }],
    ['10 B\'s id, A\'s code', ofB, NEW_STUDENT, { off: [MISMATCH, 1], on: [NOT_ON_ROSTER, 1] }],
    ['11 B\'s id linked elsewhere, A\'s code', (db) => { ofB(db); linked(db); }, NEW_STUDENT, { off: [ALREADY_LINKED, 1], on: [NOT_ON_ROSTER, 1] }],
    ['12 own id, its row knows another Google account', (db) => row(db, { googleEmail: 'someone.else@students.example' }), NEW_STUDENT, { off: [NOT_THEIRS, 1], on: [NOT_THEIRS, 1] }],
    // A row in no class is in the one known district (the integrator's ruling of 2026-12-27): served, as with the
    // switch off. Once a second district is active it is refused, not counted.
    ['13 own id, a period-only code of the district', (db) => periodOnly(db, HERE), NEW_STUDENT, { off: [SERVED, 0], on: [SERVED, 0] }],
    ['13b own id, a period-only code of the district, a second district active', (db) => { periodOnly(db, HERE); active = [HERE, OTHER]; }, NEW_STUDENT, { off: [SERVED, 0], on: [IN_NO_CLASS, 0] }],
    // A code naming no district is the one known district's; once a second is active it is answered as an id not on
    // the roster, and counted.
    ['14 own id, a period-only code carrying no district', (db) => periodOnly(db, null), NEW_STUDENT, { off: [SERVED, 0], on: [SERVED, 0] }],
    ['14b own id, a period-only code carrying no district, a second district active', (db) => { periodOnly(db, null); active = [HERE, OTHER]; }, NEW_STUDENT, { off: [SERVED, 0], on: [NOT_ON_ROSTER, 1] }],
    // M5: the awaiting caller is judged by the code's CLASS, not by the code's own stamp: a code stamped A whose
    // class is stamped B, for a row of B in that class, is B's code.
    ['15 B\'s id in B\'s class, a code stamped A whose class is B\'s', (db) => {
      db.docsOf('classes').set('class-1', { ...db.docsOf('classes').get('class-1'), [DISTRICT_FIELD]: OTHER });
      row(db, { [DISTRICT_FIELD]: OTHER });
    }, NEW_STUDENT, { off: [SERVED, 0], on: [SERVED, 0] }],
    ['16 A\'s id in a class of B, a code stamped A whose class is B\'s', (db) => {
      db.docsOf('classes').set('class-1', { ...db.docsOf('classes').get('class-1'), [DISTRICT_FIELD]: OTHER });
    }, NEW_STUDENT, { off: [SERVED, 0], on: [NOT_ON_ROSTER, 1] }],
  ];
  for (const [name, arrange, studentId, expected] of cases) {
    for (const [label, switches] of [['off', SWITCHES_OFF], ['on', CLAIM_REQUIRED]]) {
      const db = january();
      active = [HERE];
      arrange(db);
      // eslint-disable-next-line no-await-in-loop
      await withSwitches(switches, () => db, async () => {
        const answer = await guess(db, fakeAdminAuth(), firstStudentToken, { studentId, classCode: JOIN });
        const counted = db.docsOf('authThrottle')?.get('googleLink_google-uid-bo')?.failures ?? 0;
        assert.deepEqual([answer, counted], expected[label], `${name}, switch ${label}`);
      });
    }
  }
  // (b) A caller with a district is answered the same as a new account when the code's class is gone: no longer active, not counted.
  for (const studentId of [NEW_STUDENT, '999999']) {
    const db = january();
    db.docsOf('classes').delete('class-1');
    // eslint-disable-next-line no-await-in-loop
    await withSwitches(CLAIM_REQUIRED, () => db, async () => {
      assert.equal(await guess(db, fakeAdminAuth(), { ...firstStudentToken, [DISTRICT_FIELD]: HERE }, { studentId, classCode: JOIN }), NO_LONGER, studentId);
      assert.equal(db.docsOf('authThrottle')?.get('googleLink_google-uid-bo')?.failures ?? 0, 0);
    });
  }
});

test('SI3: an email the sign-in has not verified finds no staff record, so once a second district is known it is placed in no district; while one is known, in that one', async () => {
  assert.equal(accountRecordPathFor({ token: { role: 'teacher', email: NEW_TEACHER, email_verified: true } }), `teacherDirectory/${NEW_TEACHER}`);
  assert.equal(accountRecordPathFor({ token: { role: 'teacher', email: NEW_TEACHER } }), `teacherDirectory/${NEW_TEACHER}`, 'a token that does not say is read as callerEmail reads it');
  assert.equal(accountRecordPathFor({ token: { role: 'teacher', email: NEW_TEACHER, email_verified: false } }), null);
  const db = january({ teacherDistrict: OTHER, studentDistrict: OTHER });
  const list = (school, token) => runServerCallable('listClasses', { db: school, auth: fakeAdminAuth(), request: { auth: { uid: 'uid-claimed', token }, data: {} } });
  const claimed = { role: 'teacher', email: NEW_TEACHER };
  await withSwitches(CLAIM_REQUIRED, () => db, () => withSecondDistrict(async () => {
    assert.equal(await refusal(list(db, { ...claimed, email_verified: false })), NOT_ASSIGNED, 'B\'s teacher\'s email, unverified: refused, and none of B\'s classes listed');
    const served = await list(db, { ...claimed, email_verified: true });
    assert.deepEqual(served.classes.map((entry) => entry.classId), ['class-1'], 'the verified teacher is served their own district\'s classes');
  }));
  const alone = january();
  await withSwitches(CLAIM_REQUIRED, () => alone, async () => {
    const served = await list(alone, { ...claimed, email_verified: false });
    assert.deepEqual(served.classes.map((entry) => entry.classId), ['class-1'], 'one district known: in that district');
  });
});

test('SI4: a link refused for its class code or its Google account settles nothing and leaves no alias', async () => {
  const MISMATCH = 'permission-denied: That class code does not match the class assigned to this student ID.';
  const NOT_THEIRS = 'permission-denied: That student ID belongs to a different Google account. Ask your teacher.';
  const NOT_ON_ROSTER = 'failed-precondition: That student ID is not on the MathMaster roster yet. Ask your teacher to add your district student ID before linking Google.';
  const cases = [
    // A's class code with B's student id: the row is in another class. Under the switch the code's district
    // is not the row's, so it is answered as an id not on the roster before the class is compared (SI2b).
    ['class code of another district', () => {
      const db = january({ studentDistrict: OTHER, classDistrict: HERE });
      db.docsOf('grades').set(NEW_STUDENT, { ...db.docsOf('grades').get(NEW_STUDENT), classId: 'class-b', classPeriod: 'Period 5' });
      return db;
    }, { off: MISMATCH, on: NOT_ON_ROSTER }],
    // B's class code with B's student id in another class of B: the district agrees, the class does not.
    ['class code of the same district', () => {
      const db = january({ studentDistrict: OTHER });
      db.docsOf('classes').set('class-b2', { name: 'Geometry', period: 'Period 5', teacherOfRecord: NEW_TEACHER, status: 'active', [DISTRICT_FIELD]: OTHER });
      db.docsOf('grades').set(NEW_STUDENT, { ...db.docsOf('grades').get(NEW_STUDENT), classId: 'class-b2', classPeriod: 'Period 5' });
      return db;
    }, MISMATCH],
    // The right class code, but the row already knows another Google account.
    ['Google account', () => {
      const db = january({ studentDistrict: OTHER });
      db.docsOf('grades').set(NEW_STUDENT, { ...db.docsOf('grades').get(NEW_STUDENT), googleEmail: 'someone.else@students.example' });
      return db;
    }, NOT_THEIRS],
  ];
  for (const [name, school, expected] of cases) {
    for (const switches of [SWITCHES_OFF, CLAIM_REQUIRED]) {
      const db = school();
      // eslint-disable-next-line no-await-in-loop
      await withSwitches(switches, () => db, async () => {
        const auth = fakeAdminAuth();
        const answer = await guess(db, auth, firstStudentToken, { classCode: JOIN });
        const label = `${name}, ${switches === CLAIM_REQUIRED ? 'claim required' : 'off'}`;
        assert.equal(answer, typeof expected === 'string' ? expected : expected[switches === CLAIM_REQUIRED ? 'on' : 'off'], label);
        assert.equal(auth.claims.size, 0, label);
        assert.deepEqual(db.writes.filter((entry) => entry.collection !== 'authThrottle'), [], `${label}: no alias, nothing but the counter`);
        assert.equal(Object.hasOwn(db.docsOf('authThrottle').get('googleLink_google-uid-bo'), DISTRICT_FIELD), false, `${label}: the counter is written before any district is settled, so with none`);
      });
    }
  }
});

test('K13b: with the claim issued but requestDistrictFromAccount off, resolveSignedInRole itself refuses a staff record of another district', async () => {
  const db = january({ teacherDistrict: OTHER });
  // requestDistrictFromAccount is named off: R2 ships it on, and this case is the claim without it.
  await withSwitches({ issueDistrictClaim: true, requestDistrictFromAccount: false }, () => db, async () => {
    const auth = fakeAdminAuth();
    // The wrapper decides by the claim alone here: the handler's own refusal is the only guard.
    assert.equal(await refusal(resolve(db, auth, 'uid-new-teacher', { ...firstTeacherToken, role: 'teacher', [DISTRICT_FIELD]: HERE })), ANOTHER);
    assert.equal(auth.claims.size, 0);
  });
});

// --- As shipped since release R5: claimRequired is on, with no stand-in --------------------------------

test('AS SHIPPED (release R5, no switch stood in): once a second district is known, a sign-in over a record that names no district is refused and writes nothing; over a stamped record, or while one district is known, it is served', async () => {
  // The administrator (KG13): no staff record, or one naming no district, is refused; nothing is written.
  for (const adminRecord of [null, {}, { assignmentRepairer: true }]) {
    const db = schoolWithAdmin(adminRecord);
    // eslint-disable-next-line no-await-in-loop
    await withSwitches({}, () => db, () => withSecondDistrict(async () => {
      const auth = fakeAdminAuth();
      assert.equal(await refusal(resolve(db, auth, 'uid-root', { email: ROOT_ADMIN_EMAIL, email_verified: true })), NOT_ASSIGNED, JSON.stringify(adminRecord));
      assert.equal(await refusal(resolve(db, auth, 'uid-root', { ...ROOT_TOKEN, [DISTRICT_FIELD]: HERE })), NOT_ASSIGNED, `carrying the label: ${JSON.stringify(adminRecord)}`);
      assert.equal(auth.claims.size, 0, 'no claims');
      assert.deepEqual(db.writes, [], 'the record is not stamped by the sign-in');
    }));
    // While one district is known: served, in that district.
    const alone = schoolWithAdmin(adminRecord);
    // eslint-disable-next-line no-await-in-loop
    await withSwitches({}, () => alone, async () => {
      const auth = fakeAdminAuth();
      assert.equal((await resolve(alone, auth, 'uid-root', { email: ROOT_ADMIN_EMAIL, email_verified: true })).rootAdmin, true, JSON.stringify(adminRecord));
      assert.deepEqual(auth.claims.get('uid-root'), { role: 'teacher', admin: true, rootAdmin: true, [DISTRICT_FIELD]: HERE });
    });
  }
  // Their record stamped: served, and the claims carry its district.
  const stamped = schoolWithAdmin({ [DISTRICT_FIELD]: HERE });
  await withSwitches({}, () => stamped, async () => {
    const auth = fakeAdminAuth();
    assert.equal((await resolve(stamped, auth, 'uid-root', { email: ROOT_ADMIN_EMAIL, email_verified: true })).rootAdmin, true);
    assert.deepEqual(auth.claims.get('uid-root'), { role: 'teacher', admin: true, rootAdmin: true, [DISTRICT_FIELD]: HERE });
  });
  // A first sign-in (KG14): a teacher and a Google student whose records name no district are refused once a second
  // district is known. The student's district is their class's (release R2's studentRecordFromClass), and the class
  // here names none: the refusal is the class's own words, as R2 shipped it.
  const bare = january({ teacherDistrict: null, studentDistrict: null });
  await withSwitches({}, () => bare, () => withSecondDistrict(async () => {
    const auth = fakeAdminAuth();
    assert.equal(await refusal(resolve(bare, auth, 'uid-new-teacher', firstTeacherToken)), NOT_ASSIGNED);
    assert.equal(await refusal(link(bare, auth, firstStudentToken)), CLASS_HAS_NONE);
    assert.equal(auth.claims.size, 0);
    assert.deepEqual(bare.writes.filter((entry) => !String(entry.collection).startsWith('authThrottle')), []);
  }));
  // The same two over stamped records, and over records naming none while one district is known: served, in it.
  for (const ready of [january(), january({ teacherDistrict: null, studentDistrict: null })]) {
    // eslint-disable-next-line no-await-in-loop
    await withSwitches({}, () => ready, async () => {
      const auth = fakeAdminAuth();
      await resolve(ready, auth, 'uid-new-teacher', firstTeacherToken);
      assert.deepEqual(auth.claims.get('uid-new-teacher'), { role: 'teacher', assignmentRepairer: false, [DISTRICT_FIELD]: HERE });
      await link(ready, auth, firstStudentToken);
      assert.deepEqual(auth.claims.get('google-uid-bo'), { role: 'student', studentId: NEW_STUDENT, [DISTRICT_FIELD]: HERE });
    });
  }
});
