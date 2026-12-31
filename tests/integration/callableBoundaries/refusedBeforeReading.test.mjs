/*
 * A CALLER REFUSED FOR WHO THEY ARE LEARNS NOTHING ABOUT AN ASSIGNMENT.
 *
 * HOW TO RUN: npm run test:callable-boundaries:emulator
 *
 * Eight teacher callables loaded the assignment named in the request before
 * they checked the caller (docs/plans/2026-12-11-touched-before-refusing.md):
 * a missing one was answered not-found, an existing one with the caller's
 * refusal, so anyone, signed in or not, could tell whether an assignment id
 * exists. Each now checks that the caller is signed in and a teacher before
 * anything is read (the lead, 2026-12-11). A ninth, storeLessonNotesPdf
 * (classroomFunctions.js), already did (since 696841cb); it is held here too.
 * Here a signed-out browser and a signed-in student call each of the nine
 * with an assignment id that exists and one that does not: the answer is the
 * same refusal, word for word, the call touched nothing (no database read or
 * write, no Auth call: counted by ../callableIsolation/touchCounter.mjs), and
 * nothing in the project changes. Signed in for real, called over the real
 * protocol. Synthetic identities only.
 */
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';

import { DISTRICT_TENANCY } from '../../../functions/shared/districtTenancy.mjs';

const {
  NOTHING_CHANGED, adminAuth, browser, changesBetween, db, projectSnapshot, refusalOf, repo, shutdown, signedIn,
} = await import('./callableHost.mjs');
const { installTouchCounter, startCounting, stopCounting } = await import('../callableIsolation/touchCounter.mjs');
const { noDistrictRecords } = await import('../../platform/helpers/knownDistricts.mjs');

installTouchCounter(repo);
// The request wrapper the hosted functions run through (the same module instance).
const { standInAccountRecordReaderForTest } = createRequire(path.join(repo, 'functions/package.json'))('./lib/districtRequest.js');
// The wrapper keeps a caller's record a minute: forgotten, so each measured call reads it afresh.
const forgetKeptAccountRecords = () => standInAccountRecordReaderForTest(async () => null)();
// Since release R7 (knownDistrictsFromRecords on) the wrapper also reads the active district records before a
// request decides anything, and a server instance keeps that answer a minute (functions/lib/districtRecords.js).
const districtRecords = createRequire(path.join(repo, 'functions/package.json'))('./lib/districtRecords.js');
// Since release R5 (claimRequired on) the wrapper also reads the district records, to learn whether one district is
// known; kept a minute, and forgotten here so the call that is counted pays it.
const { clearDistrictRecordCache } = createRequire(path.join(repo, 'functions/package.json'))('./lib/districtRecords.js');
const DISTRICT_RECORDS_READ = 'query districts where status EQUAL {value}';

const EXISTING = 'refused-before-reading-assignment';
const MISSING = 'refused-before-reading-no-such-assignment';
const STUDENT_EMAIL = 'refused.before.reading.student@example.test';
// A preview item names its assignment (testCycleFunctions.js encodePreviewItem): `a` is the assignment id.
const previewItem = (assignmentId) => Buffer.from(JSON.stringify({ a: assignmentId, f: 'some-family', s: 'some-seed' }), 'utf8').toString('base64url');

/** Each of the eight, and a request naming `id` that would otherwise reach the assignment's load. */
const CALLABLES = {
  previewAssignmentContentUpgrade: (id) => ({ assignmentId: id, targetAssignmentId: id }),
  commitAssignmentContentUpgrade: (id) => ({ assignmentId: id, targetAssignmentId: id, expectedPlanHash: 'a-plan', expectedAssignmentRevision: 1, expectedTargetRevision: 1 }),
  previewRecoveryContentUpgrade: (id) => ({ assignmentId: id }),
  commitRecoveryContentUpgrade: (id) => ({ assignmentId: id, expectedPlanHash: 'a-plan' }),
  previewTeacherQuestionRepair: (id) => ({ assignmentId: id, baseRevision: 1, replacements: [{ questionId: 'q1' }] }),
  commitTeacherQuestionRepair: (id) => ({ assignmentId: id, baseRevision: 1, replacements: [{ questionId: 'q1' }], expectedPlanHash: 'a-plan' }),
  previewTestCycleSecureItems: (id) => ({ assignmentId: id }),
  gradeTestCyclePreviewItem: (id) => ({ previewItemId: previewItem(id), responsePayload: { responses: { answer: '0' } } }),
  // The ninth (classroomFunctions.js): a one-page notes PDF for the assignment.
  storeLessonNotesPdf: (id) => ({ assignmentId: id, fileName: 'notes.pdf', title: 'Notes', pageCount: 1, base64: Buffer.from('%PDF-1.4').toString('base64') }),
};

let signedOut;
let student;
const removeStudent = () => adminAuth.getUserByEmail(STUDENT_EMAIL).then((user) => adminAuth.deleteUser(user.uid), () => null);

before(async () => {
  await removeStudent();
  signedOut = browser('refused-before-reading-signed-out');
  student = await signedIn({ label: 'refused-before-reading-student', email: STUDENT_EMAIL, claims: { role: 'student', studentId: 'refused-before-reading-student' } });
  await db.collection('assignments').doc(EXISTING).set({ title: 'A boundary assignment', assignedClassIds: ['refused-before-reading-class'], revision: 1 });
});

after(async () => {
  await db.collection('assignments').doc(EXISTING).delete();
  await removeStudent();
  await shutdown();
});

// The refusal, and what the call touched in the database and in Auth before it.
//
// The wrapper's read of the district records (R5) is stood in as "none" here, as its read of the account is, and is
// counted by the last test.
//
// Since release R2 (requestDistrictFromAccount on), before any handler runs the request wrapper reads the caller's
// own record when the sign-in carries no district label: a student's roster row, grades/{studentId}. That read is
// the wrapper's, outside the handler, and the same whatever assignment the request names. Here it is answered from
// this database, read just before the counting starts, so the count is what the handler touched. The last test
// holds the wrapper's own read as shipped, counted.
//
// Since release R7 the wrapper reads the active district records too, once a minute per server instance. Here the
// instance has read them just before the counting starts (as any instance already serving has), so the count is
// still what the handler touched; `districtRecordsForgotten` measures an instance that has not, in the last test.
const refusedAndTouched = async (caller, name, data, { wrapperReadCounted = false, districtRecordsForgotten = false } = {}) => {
  districtRecords.clearDistrictRecordCache();
  if (!districtRecordsForgotten) await districtRecords.activeDistrictProfiles();
  const known = new Map();
  for (const place of [caller.claims?.studentId && `grades/${caller.claims.studentId}`, caller.email && `teacherDirectory/${caller.email.toLowerCase()}`].filter(Boolean)) {
    // eslint-disable-next-line no-await-in-loop
    const snapshot = await db.doc(place).get();
    known.set(place, snapshot.exists ? snapshot.data() : null);
  }
  const restoreReader = wrapperReadCounted ? (forgetKeptAccountRecords(), () => forgetKeptAccountRecords())
    : standInAccountRecordReaderForTest(async (place) => {
      if (!known.has(place)) throw new Error(`the wrapper asked for ${place}, which this test did not read for it`);
      return known.get(place);
    });
  const restoreRecords = wrapperReadCounted ? (clearDistrictRecordCache(), () => {}) : noDistrictRecords();
  try {
    startCounting({ caller: [caller.uid, caller.email, caller.claims?.studentId] });
    const refusal = await refusalOf(caller.call(name, data));
    return { refusal, touched: await stopCounting() };
  } finally {
    restoreRecords();
    restoreReader();
  }
};

for (const [name, request] of Object.entries(CALLABLES)) {
  test(`${name}: a signed-out caller and a student are refused having touched nothing, the same for an assignment that exists and one that does not`, async () => {
    const before = await projectSnapshot();
    for (const [caller, code] of [[signedOut, 'functions/unauthenticated'], [student, 'functions/permission-denied']]) {
      const { refusal: existing, touched: touchedExisting } = await refusedAndTouched(caller, name, request(EXISTING));
      const { refusal: missing, touched: touchedMissing } = await refusedAndTouched(caller, name, request(MISSING));
      for (const touched of [touchedExisting, touchedMissing]) {
        assert.deepEqual({ reads: touched.reads, writes: touched.writes, auth: touched.auth }, { reads: 0, writes: 0, auth: 0 }, `${name}, ${caller.label}: touched ${touched.touched.join(', ')} before refusing`);
      }
      assert.ok(existing, `${name} accepted ${caller.label}`);
      assert.equal(existing.code, code, `${name}, ${caller.label}: ${existing.message}`);
      assert.deepEqual(missing, existing, `${name}, ${caller.label}: a missing assignment is answered differently from an existing one`);
    }
    assert.deepEqual(changesBetween(before, await projectSnapshot()), NOTHING_CHANGED);
  });
}

test('as shipped (R2, R5): the only things a refused call touches are the wrapper\'s reads of the district records and of a student\'s own record, the same for an assignment that exists and one that does not', async () => {
  assert.equal(DISTRICT_TENANCY.requestDistrictFromAccount, true, 'as shipped: the request is its caller\'s own record\'s district');
  const name = 'previewAssignmentContentUpgrade';
  const request = CALLABLES[name];
  const before = await projectSnapshot();
  for (const [caller, code, wrapperRead] of [
    // The district records, which every wrapped call asks for with claimRequired on (R5), signed in or not.
    [signedOut, 'functions/unauthenticated', { reads: 1, writes: 0, auth: 0, touched: [DISTRICT_RECORDS_READ] }],
    // A student's sign-in carries no district label: the wrapper reads their roster row, and nothing else is touched.
    [student, 'functions/permission-denied', { reads: 2, writes: 0, auth: 0, touched: ['get grades/{caller}', DISTRICT_RECORDS_READ] }],
  ]) {
    const { refusal: existing, touched: touchedExisting } = await refusedAndTouched(caller, name, request(EXISTING), { wrapperReadCounted: true });
    const { refusal: missing, touched: touchedMissing } = await refusedAndTouched(caller, name, request(MISSING), { wrapperReadCounted: true });
    for (const touched of [touchedExisting, touchedMissing]) assert.deepEqual(touched, wrapperRead, `${name}, ${caller.label}`);
    assert.equal(existing.code, code, `${name}, ${caller.label}: ${existing.message}`);
    assert.deepEqual(missing, existing, `${name}, ${caller.label}: a missing assignment is answered as an existing one`);
  }
  assert.deepEqual(changesBetween(before, await projectSnapshot()), NOTHING_CHANGED);
});

test('as shipped (R7): on an instance that has not read the district records this minute, a refused call touches one thing more, the wrapper\'s one query of the district records, the same for an assignment that exists and one that does not', async () => {
  assert.equal(DISTRICT_TENANCY.knownDistrictsFromRecords, true, 'as shipped: the districts are known from their records');
  const name = 'previewAssignmentContentUpgrade';
  const request = CALLABLES[name];
  const before = await projectSnapshot();
  const { refusal: existing, touched: touchedExisting } = await refusedAndTouched(signedOut, name, request(EXISTING), { wrapperReadCounted: true, districtRecordsForgotten: true });
  const { refusal: missing, touched: touchedMissing } = await refusedAndTouched(signedOut, name, request(MISSING), { wrapperReadCounted: true, districtRecordsForgotten: true });
  for (const touched of [touchedExisting, touchedMissing]) {
    assert.deepEqual({ reads: touched.reads, writes: touched.writes, auth: touched.auth }, { reads: 1, writes: 0, auth: 0 }, touched.touched.join(', '));
    assert.equal(touched.touched.length, 1, touched.touched.join(', '));
    assert.match(touched.touched[0], /^query districts /, 'the district records, and no assignment');
  }
  assert.equal(existing.code, 'functions/unauthenticated', existing.message);
  assert.deepEqual(missing, existing, 'a missing assignment is answered as an existing one');
  // The same call again within the minute: the instance keeps its answer, and nothing is touched.
  districtRecords.clearDistrictRecordCache();
  await districtRecords.activeDistrictProfiles();
  startCounting({ caller: [signedOut.uid, signedOut.email, undefined] });
  await refusalOf(signedOut.call(name, request(EXISTING)));
  const again = await stopCounting();
  assert.deepEqual({ reads: again.reads, writes: again.writes, auth: again.auth }, { reads: 0, writes: 0, auth: 0 }, again.touched.join(', '));
  assert.deepEqual(changesBetween(before, await projectSnapshot()), NOTHING_CHANGED);
});
