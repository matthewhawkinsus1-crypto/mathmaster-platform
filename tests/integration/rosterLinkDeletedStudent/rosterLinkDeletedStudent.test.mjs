// CAN LINKING A CLASSROOM ROSTER WRITE A DELETED STUDENT BACK? MEASURED IN THE EMULATORS.
//
//   npm run test:roster-link-deleted-student:emulator
//
// linkClassroomRosterBatch (functions/classroomFunctions.js) writes each
// student's roster record, grades/{studentId}, with set-with-merge: a write
// that CREATES the record when it is missing. A permanently deleted student
// must stay deleted. This suite builds every record with the platform's own
// writers (setTeacherAccess, saveClass, createStudentAccount,
// saveClassroomCourseMapping, linkClassroomRosterBatch), deletes a student
// the real way (permanentlyDeleteStudent, as the root administrator), and then
// calls linkClassroomRosterBatch the way the Classroom roster screen does
// (src/ClassroomManagerV2.jsx: handleLinkOne, handleAutoLink,
// handleLinkSuggested), for every route by which the deleted student's id
// could reach it. After each, it reads what exists.
//
// THE ROUTES (docs/handoffs/lanes/roster-link-deleted-students.md):
//   1. a stored link the deletion left: the replaced-link cleanup takes the old
//      student's id from classroomRosterLinks, not from the request;
//   2. a stale client list, or a retry of an old request: the deleted id sent
//      as a link's target (a crafted request is the same request);
//   3. a Classroom course that still lists the person: the same Google student
//      linked again, to another MathMaster student;
//   4. a link made WHILE the deletion runs: the batch reads, the deletion
//      finishes, the batch commits. The interleaving is placed exactly by
//      holding the link's commit until the real deletion has finished.
//
// EMULATOR ONLY: a demo- project, and it stops at once without the emulators.
import { ROOT_ADMIN_EMAIL } from '../../support/standInAdministrator.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { DISTRICT_FIELD } from '../../../functions/shared/districtTenancy.mjs';
import { standInClaimNotRequired, standInOver } from '../../platform/helpers/claimNotRequired.mjs';
import { CURRENT_DISTRICT_ID } from '../../../functions/shared/districtProfileData.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../..');
const require = createRequire(import.meta.url);
assert.ok(process.env.FIRESTORE_EMULATOR_HOST, 'This suite runs only inside the Firestore emulator (npm run test:roster-link-deleted-student:emulator).');
assert.ok(process.env.FIREBASE_AUTH_EMULATOR_HOST, 'This suite runs only inside the Auth emulator (npm run test:roster-link-deleted-student:emulator).');
assert.match(String(process.env.GCLOUD_PROJECT || ''), /^demo-/, 'a demo- project, which no real project can be');

// R5 (claimRequired on as shipped): the callers here carry no district label, and nothing here holds a record
// that names their district, so before R5 the server read them as the current district's. These cases measure
// their own subject, not the claim: claimRequired is stood in as off, by name, and every assertion is as it was
// (tests/platform/helpers/claimNotRequired.mjs says where R5 as shipped is measured). The two cases below that
// stand stamping in do it over this (standInOver), so it is still there afterwards.
test.after(standInClaimNotRequired());

const fns = require(path.join(repo, 'functions/index.js'));
const admin = require(path.join(repo, 'functions/node_modules/firebase-admin'));
const db = admin.firestore();

// Made-up people on a reserved domain.
const TEACHER = 'rl.teacher@district.example.test';
const TEACHER_UID = 'rl-teacher-uid';
const COURSE = 'rl-course-1';
const DOOMED = '7310001'; // the student who is deleted
const OTHER = '7310002'; // a classmate who stays
const GOOGLE_DOOMED = 'g-rl-doomed';
const GOOGLE_OTHER = 'g-rl-other';

const request = (auth, data) => ({ auth, data, rawRequest: { headers: {} } });
const ROOT = { uid: 'rl-root', token: { role: 'teacher', admin: true, rootAdmin: true, email: ROOT_ADMIN_EMAIL, email_verified: true } };
const TEACHER_AUTH = { uid: TEACHER_UID, token: { role: 'teacher', email: TEACHER, email_verified: true } };
const asRoot = (fn, data) => fns[fn].run(request(ROOT, data));
const asTeacher = (fn, data) => fns[fn].run(request(TEACHER_AUTH, data));

const clearEmulators = async () => {
  const project = process.env.GCLOUD_PROJECT;
  assert.equal((await fetch(`http://${process.env.FIRESTORE_EMULATOR_HOST}/emulator/v1/projects/${project}/databases/(default)/documents`, { method: 'DELETE' })).status, 200);
  assert.equal((await fetch(`http://${process.env.FIREBASE_AUTH_EMULATOR_HOST}/emulator/v1/projects/${project}/accounts`, { method: 'DELETE' })).status, 200);
};

/** The world, built only by the platform's writers: a teacher, their class, two students, the course mapped. */
const buildWorld = async () => {
  await clearEmulators();
  await asRoot('setTeacherAccess', { email: TEACHER, active: true });
  const { classId } = await asRoot('saveClass', { name: 'Roster Link Algebra', period: '3', course: 'algebra1', teacherOfRecord: TEACHER });
  await asRoot('createStudentAccount', { studentId: DOOMED, firstName: 'Quenby', lastName: 'Marlowe', classId });
  await asRoot('createStudentAccount', { studentId: OTHER, firstName: 'Ottoline', lastName: 'Fairweather', classId });
  await asTeacher('saveClassroomCourseMapping', { courseId: COURSE, courseName: 'Roster Link Algebra (Classroom)', classId });
  return classId;
};

/** What the roster screen sends for one row (handleLinkOne). */
const link = (classId, studentId, googleUserId, name) => asTeacher('linkClassroomRosterBatch', {
  courseId: COURSE, classId, links: [{ studentId, googleUserId, email: `${googleUserId}@student.example.test`, name }],
});
const deleteStudent = (studentId) => asRoot('permanentlyDeleteStudent', { studentId, confirmation: `DELETE ${studentId}` });

const rosterRecord = async (studentId) => {
  const snapshot = await db.doc(`grades/${studentId}`).get();
  return snapshot.exists ? snapshot.data() : null;
};
const linksNaming = async (studentId) => (await db.collection('classroomRosterLinks').where('studentId', '==', studentId).get()).docs.map((doc) => doc.data());

/**
 * Holds the NEXT commit (a batch's or a transaction's: both go through
 * WriteBatch#_commit) while the real deletion runs, then lets it go. The
 * deletion is given until it finishes, or `patienceMs` if it is waiting on
 * the held commit (a transaction's read holds the row until it commits), and
 * is awaited by the caller afterwards. Only the one commit is held: the hook
 * takes itself off first, so the deletion's own writes are not held.
 */
const holdNextCommit = (meanwhile, patienceMs = 3000) => {
  const { WriteBatch } = require(path.join(repo, 'functions/node_modules/@google-cloud/firestore/build/src/write-batch.js'));
  const original = WriteBatch.prototype._commit;
  let running = null;
  WriteBatch.prototype._commit = async function heldCommit(...args) {
    WriteBatch.prototype._commit = original;
    running = meanwhile();
    running.catch(() => {});
    await Promise.race([running, new Promise((resolve) => { setTimeout(resolve, patienceMs); })]);
    return original.apply(this, args);
  };
  return {
    restore: () => { WriteBatch.prototype._commit = original; },
    ran: () => running !== null,
    finished: () => running,
  };
};

test('the world is built by the real writers, and the real deletion removes the student and their stored link', async () => {
  const classId = await buildWorld();
  await link(classId, DOOMED, GOOGLE_DOOMED, 'Quenby Marlowe');
  assert.equal((await rosterRecord(DOOMED))?.googleUserId, GOOGLE_DOOMED, 'linked: the roster record carries the Google id');
  assert.equal((await linksNaming(DOOMED)).length, 1, 'linked: one stored link names the student');

  await deleteStudent(DOOMED);
  assert.equal(await rosterRecord(DOOMED), null, 'deleted: no roster record');
  assert.deepEqual(await linksNaming(DOOMED), [], 'deleted: the deletion removed the stored link too (classroomRosterLinks is in STUDENT_QUERY_COLLECTIONS)');
});

test('route 1 and 3: the same Google student linked again to a classmate, after the deletion: nothing is written back', async () => {
  const classId = await buildWorld();
  await link(classId, DOOMED, GOOGLE_DOOMED, 'Quenby Marlowe');
  await deleteStudent(DOOMED);

  // The Classroom course still lists the person; the teacher links that Google
  // student to the classmate (a correction). The old link is the one the
  // replaced-link cleanup would read the deleted id from: the deletion removed it.
  const result = await link(classId, OTHER, GOOGLE_DOOMED, 'Quenby Marlowe');
  assert.deepEqual(result, { linked: 1, replaced: 0 }, 'no stored link of the deleted student was left to replace');
  assert.equal(await rosterRecord(DOOMED), null, 'the deleted student stays deleted');
  assert.deepEqual(await linksNaming(DOOMED), []);
});

test('route 2: a stale client list or a retry sends the deleted id as a target: refused, nothing is written', async () => {
  const classId = await buildWorld();
  await link(classId, DOOMED, GOOGLE_DOOMED, 'Quenby Marlowe');
  await deleteStudent(DOOMED);

  // The very request the screen sent before the deletion, sent again; and the
  // same id beside a good one (auto-link of a list loaded before the deletion).
  await assert.rejects(link(classId, DOOMED, GOOGLE_DOOMED, 'Quenby Marlowe'), (error) => error.code === 'not-found');
  await assert.rejects(asTeacher('linkClassroomRosterBatch', {
    courseId: COURSE, classId, links: [{ studentId: OTHER, googleUserId: GOOGLE_OTHER }, { studentId: DOOMED, googleUserId: GOOGLE_DOOMED }],
  }), (error) => error.code === 'not-found');
  assert.equal(await rosterRecord(DOOMED), null, 'the deleted student stays deleted');
  assert.deepEqual(await linksNaming(DOOMED), []);
  assert.equal((await rosterRecord(OTHER))?.googleUserId, undefined, 'the refused batch wrote nothing for the classmate either');
});

// ROUTE 4: A LINK COMMITTED WHILE THE DELETION RUNS. On main (fb879ab and 870565b4) 4a, 4b, 4c and
// 4d are all red; 4a and 4b because the batch read the rows, the deletion finished, and the
// batch's set-with-merge wrote a stub roster record back.
test('route 4a: a correction committed while the deletion runs: the OLD student stays deleted', async () => {
  const classId = await buildWorld();
  await link(classId, DOOMED, GOOGLE_DOOMED, 'Quenby Marlowe');

  // The teacher moves the Google student to the classmate. The link reads the
  // stored link (it names DOOMED); the deletion runs before the link commits.
  const hold = holdNextCommit(() => deleteStudent(DOOMED));
  let result;
  try {
    result = await link(classId, OTHER, GOOGLE_DOOMED, 'Quenby Marlowe');
  } finally { hold.restore(); }
  assert.ok(hold.ran(), 'the link\'s commit was held and the deletion ran meanwhile');
  await hold.finished();

  assert.equal(result.linked, 1);
  assert.equal((await rosterRecord(OTHER))?.googleUserId, GOOGLE_DOOMED, 'the classmate is linked');
  assert.equal(await rosterRecord(DOOMED), null, `the deleted student stays deleted: ${JSON.stringify(await rosterRecord(DOOMED))}`);
  assert.deepEqual(await linksNaming(DOOMED), [], 'no stored link names the deleted student');
});

test('route 4b: a link committed while the deletion runs: the TARGET stays deleted, and no stored link names it', async () => {
  const classId = await buildWorld();

  const hold = holdNextCommit(() => deleteStudent(DOOMED));
  let outcome;
  try {
    outcome = await link(classId, DOOMED, GOOGLE_DOOMED, 'Quenby Marlowe').then((value) => ({ value }), (error) => ({ error }));
  } finally { hold.restore(); }
  assert.ok(hold.ran(), 'the link\'s commit was held and the deletion ran meanwhile');
  await hold.finished();

  // Either order is right: the link committed first and the deletion then
  // removed it, or the link saw the deletion and was refused as not found.
  if (outcome.error) assert.equal(outcome.error.code, 'not-found', String(outcome.error));
  assert.equal(await rosterRecord(DOOMED), null, `the deleted student stays deleted: ${JSON.stringify(await rosterRecord(DOOMED))}`);
  assert.deepEqual(await linksNaming(DOOMED), [], 'no stored link names the deleted student');
});

test('route 4c: a deletion stopped part-way (its row marked, its link not yet removed): a correction skips the old student, says so, and writes nothing about them', async () => {
  const deletionStages = require(path.join(repo, 'functions/lib/studentDeletionStages.js'));
  const classId = await buildWorld();
  await link(classId, DOOMED, GOOGLE_DOOMED, 'Quenby Marlowe');
  const before = await rosterRecord(DOOMED);

  // The real deletion, stopped just before it removes the student's stored links.
  const stopped = deletionStages.standInStageFailureForTest('perStudentQueries');
  try {
    await assert.rejects(deleteStudent(DOOMED));
  } finally { stopped(); }
  const marked = await rosterRecord(DOOMED);
  assert.ok(marked?.permanentDeletionStartedAt, 'the row is marked for deletion');
  assert.equal((await linksNaming(DOOMED)).length, 1, 'its stored link is still there');

  const result = await link(classId, OTHER, GOOGLE_DOOMED, 'Quenby Marlowe');
  assert.deepEqual(result, { linked: 1, replaced: 1, skippedStudentIds: [DOOMED] }, 'the old student is skipped and reported');
  const after = await rosterRecord(DOOMED);
  assert.deepEqual(after.classroomCourseIds, before.classroomCourseIds, 'nothing was written to the marked row');
  assert.equal(after.googleUserId, before.googleUserId, 'nothing was written to the marked row');

  // The deletion, run again, finishes; the student is gone.
  await deleteStudent(DOOMED);
  assert.equal(await rosterRecord(DOOMED), null);
  assert.deepEqual(await linksNaming(DOOMED), []);
});

test('route 4d: a deletion stopped after removing the links (its row marked, still there): linking that student is refused, and nothing names them', async () => {
  const deletionStages = require(path.join(repo, 'functions/lib/studentDeletionStages.js'));
  const classId = await buildWorld();
  await link(classId, DOOMED, GOOGLE_DOOMED, 'Quenby Marlowe');

  // The real deletion, stopped after it removed the stored links, before the row.
  const stopped = deletionStages.standInStageFailureForTest('keptRecords');
  try {
    await assert.rejects(deleteStudent(DOOMED));
  } finally { stopped(); }
  assert.ok((await rosterRecord(DOOMED))?.permanentDeletionStartedAt, 'the row is marked for deletion');
  assert.deepEqual(await linksNaming(DOOMED), [], 'its stored links are gone');

  // A screen loaded before the deletion links the student again.
  await assert.rejects(link(classId, DOOMED, GOOGLE_DOOMED, 'Quenby Marlowe'), (error) => error.code === 'not-found');
  assert.deepEqual(await linksNaming(DOOMED), [], 'no stored link names the student being deleted');
});

test('a correction between two living students is unchanged: replaced and reported as before, no skipped list', async () => {
  const classId = await buildWorld();
  await link(classId, DOOMED, GOOGLE_DOOMED, 'Quenby Marlowe');
  const result = await link(classId, OTHER, GOOGLE_DOOMED, 'Quenby Marlowe');
  assert.deepEqual(result, { linked: 1, replaced: 1 });
  const old = await rosterRecord(DOOMED);
  assert.deepEqual(old.classroomCourseIds, [], 'the course was taken off the old owner');
  assert.equal(old.googleUserId, undefined, 'and the copied Google identity cleared');
  assert.equal((await rosterRecord(OTHER)).googleUserId, GOOGLE_DOOMED);
});

// WITH STAMPING ON (as the district suites turn it on): what a link writes inside its transaction
// carries the caller's district. The world is built before stamping, as every record is before the
// backfill, so the district on the row is the one the link wrote, not one it kept.
test('with stampNewWrites on, a link writes its district on the roster row and on the stored link', async () => {
  // Built with stamping off, whatever this tree ships (R1 turns it on), so the district asserted below is
  // the one the link wrote.
  const unstamped = standInOver({ stampNewWrites: false });
  let classId;
  try { classId = await buildWorld(); } finally { unstamped(); }
  assert.equal((await rosterRecord(DOOMED))[DISTRICT_FIELD], undefined, 'built with stamping off: no district yet');
  const restore = standInOver({ stampNewWrites: true });
  try {
    await link(classId, DOOMED, GOOGLE_DOOMED, 'Quenby Marlowe');
    // A correction: the classmate becomes the target, DOOMED the old owner.
    const result = await link(classId, OTHER, GOOGLE_DOOMED, 'Quenby Marlowe');
    assert.deepEqual(result, { linked: 1, replaced: 1 });
  } finally { restore(); }
  for (const studentId of [DOOMED, OTHER]) {
    assert.equal((await rosterRecord(studentId))[DISTRICT_FIELD], CURRENT_DISTRICT_ID, `grades/${studentId} carries the district`);
  }
  const otherLinks = await linksNaming(OTHER);
  assert.equal(otherLinks.length, 1);
  assert.equal(otherLinks[0][DISTRICT_FIELD], CURRENT_DISTRICT_ID, 'the stored link carries the district');
  assert.equal(otherLinks[0].googleUserId, GOOGLE_DOOMED);
  assert.equal((await rosterRecord(OTHER)).googleName, 'Quenby Marlowe');
});

// THE SIBLING WRITERS IN THE SAME MODULE (slice-patches/LINK-GOOGLE-DELETED.patch). Each checked
// the roster row with a plain read and wrote it with set-with-merge later, outside any transaction.
// On main 870565b4 the two "while the deletion runs" tests below are red: a stub row, a stored link
// (linkStudentToClassroom), and an alias and a directory entry (linkGoogleAccount) came back.
const studentGoogle = async () => {
  const uid = 'rl-google-doomed';
  const email = 'quenby.google@student.example.test';
  await admin.auth().createUser({ uid, email, emailVerified: true });
  return { uid, email, auth: { uid, token: { email, email_verified: true, firebase: { sign_in_provider: 'google.com' } } } };
};
const signInAs = (google, classCode) => fns.linkGoogleAccount.run(request(google.auth, { studentId: DOOMED, classCode }));
const aliasesNaming = async (studentId) => (await db.collection('studentAliases').where('studentId', '==', studentId).get()).docs.map((doc) => doc.id);
const directoryNaming = async (studentId) => (await db.collection('studentDirectory').where('studentId', '==', studentId).get()).docs.map((doc) => doc.id);
const stopDeletionBefore = async (stageName) => {
  const deletionStages = require(path.join(repo, 'functions/lib/studentDeletionStages.js'));
  const stopped = deletionStages.standInStageFailureForTest(stageName);
  try { await assert.rejects(deleteStudent(DOOMED)); } finally { stopped(); }
  assert.ok((await rosterRecord(DOOMED))?.permanentDeletionStartedAt, 'the row is marked for deletion');
};

test('sibling linkStudentToClassroom: a link committed while the deletion runs: the student stays deleted, no stored link names them', async () => {
  const classId = await buildWorld();
  const hold = holdNextCommit(() => deleteStudent(DOOMED));
  let outcome;
  try {
    outcome = await asTeacher('linkStudentToClassroom', { courseId: COURSE, classId, studentId: DOOMED, googleUserId: GOOGLE_DOOMED, name: 'Quenby Marlowe', email: 'quenby@student.example.test' })
      .then((value) => ({ value }), (error) => ({ error }));
  } finally { hold.restore(); }
  assert.ok(hold.ran(), 'the link\'s commit was held and the deletion ran meanwhile');
  await hold.finished();
  if (outcome.error) assert.equal(outcome.error.code, 'not-found', String(outcome.error));
  assert.equal(await rosterRecord(DOOMED), null, `the deleted student stays deleted: ${JSON.stringify(await rosterRecord(DOOMED))}`);
  assert.deepEqual(await linksNaming(DOOMED), [], 'no stored link names the deleted student');
});

test('sibling linkStudentToClassroom: a student whose deletion stopped after its link stage (row marked) is refused as missing, and nothing is written', async () => {
  const classId = await buildWorld();
  await stopDeletionBefore('keptRecords');
  const before = await rosterRecord(DOOMED);
  await assert.rejects(
    asTeacher('linkStudentToClassroom', { courseId: COURSE, classId, studentId: DOOMED, googleUserId: GOOGLE_DOOMED, name: 'Quenby Marlowe' }),
    (error) => error.code === 'not-found' && error.message === `MathMaster student ${DOOMED} does not exist.`,
  );
  assert.deepEqual(await linksNaming(DOOMED), []);
  assert.deepEqual(await rosterRecord(DOOMED), before, 'the marked row is as it was');
});

test('sibling linkStudentToClassroom between living students is unchanged', async () => {
  const classId = await buildWorld();
  const result = await asTeacher('linkStudentToClassroom', { courseId: COURSE, classId, studentId: OTHER, googleUserId: GOOGLE_OTHER, name: 'Ottoline Fairweather' });
  assert.equal(result.linked, true);
  assert.equal((await rosterRecord(OTHER)).googleUserId, GOOGLE_OTHER);
  assert.equal((await rosterRecord(OTHER)).googleName, 'Ottoline Fairweather');
  assert.equal((await linksNaming(OTHER)).length, 1);
});

test('sibling linkGoogleAccount: a first Google sign-in committed while the deletion runs: no row, alias or directory entry comes back', async () => {
  const classId = await buildWorld();
  const { code } = await asTeacher('issueClassJoinCode', { classId });
  const google = await studentGoogle();
  const hold = holdNextCommit(() => deleteStudent(DOOMED));
  let outcome;
  try {
    outcome = await signInAs(google, code).then((value) => ({ value }), (error) => ({ error }));
  } finally { hold.restore(); }
  assert.ok(hold.ran(), 'the sign-in\'s commit was held and the deletion ran meanwhile');
  await hold.finished();
  if (outcome.error) assert.equal(outcome.error.code, 'failed-precondition', String(outcome.error));
  assert.equal(await rosterRecord(DOOMED), null, `the deleted student stays deleted: ${JSON.stringify(await rosterRecord(DOOMED))}`);
  assert.deepEqual(await aliasesNaming(DOOMED), [], 'no alias names the deleted student');
  assert.deepEqual(await directoryNaming(DOOMED), [], 'no directory entry signs a Google account in as the deleted student');
});

test('sibling linkGoogleAccount: a student whose deletion stopped part-way (row marked) is refused as not on the roster; no alias, directory entry, row change or claim', async () => {
  const classId = await buildWorld();
  const { code } = await asTeacher('issueClassJoinCode', { classId });
  const google = await studentGoogle();
  await stopDeletionBefore('keptRecords');
  const before = await rosterRecord(DOOMED);
  // The student's own sign-in alias (createStudentAccount's) is still there: the stopped deletion has not reached it.
  const aliasesBefore = await aliasesNaming(DOOMED);
  const aliasData = async () => Promise.all(aliasesBefore.map(async (id) => (await db.collection('studentAliases').doc(id).get()).data()));
  const aliasDataBefore = await aliasData();
  await assert.rejects(signInAs(google, code), (error) => error.code === 'failed-precondition' && /not on the MathMaster roster yet/.test(error.message));
  assert.deepEqual(await rosterRecord(DOOMED), before, 'the marked row is as it was');
  assert.deepEqual(await aliasesNaming(DOOMED), aliasesBefore, 'no alias written');
  assert.deepEqual(await aliasData(), aliasDataBefore, 'the student\'s own alias is untouched');
  assert.deepEqual(await directoryNaming(DOOMED), []);
  assert.equal((await admin.auth().getUser(google.uid)).customClaims?.studentId, undefined, 'no claim names the student');
});

test('sibling linkGoogleAccount for a living student is unchanged; an account already linked elsewhere is refused and still leaves the alias, as before', async () => {
  const classId = await buildWorld();
  const { code } = await asTeacher('issueClassJoinCode', { classId });
  const google = await studentGoogle();
  const result = await signInAs(google, code);
  assert.equal(result.studentId, DOOMED);
  assert.equal((await rosterRecord(DOOMED)).linkedEmail, google.email);
  assert.deepEqual(await directoryNaming(DOOMED), [google.email]);
  assert.equal((await admin.auth().getUser(google.uid)).customClaims?.studentId, DOOMED);

  // The same Google account tries the classmate's id: refused, the classmate's alias written as it was before.
  await db.collection('studentAliases').where('studentId', '==', OTHER).get().then((snap) => Promise.all(snap.docs.map((doc) => doc.ref.delete())));
  await assert.rejects(fns.linkGoogleAccount.run(request(google.auth, { studentId: OTHER, classCode: code })), (error) => error.code === 'already-exists');
  assert.equal((await aliasesNaming(OTHER)).length, 1, 'the alias is written before the refusal, as before');
  assert.equal((await rosterRecord(OTHER)).linkedEmail, undefined);
});

// THE OTHER DIRECTION (slice-patches/SIGNIN-AFTER-MARK.patch). permanentlyDeleteStudent took the
// sign-in accounts it deletes from the directory and the row it read at its very start, before its mark.
// A first Google sign-in that committed between that read and the mark kept its Auth account, with a
// claim naming the deleted id (red at LINK-GOOGLE-DELETED). The deletion now reads them again after the
// mark, and revokes then deletes those accounts like the others.
const authPrototype = () => Object.getPrototypeOf(admin.auth());
const recordAuthCalls = () => {
  const proto = authPrototype();
  const calls = [];
  const originals = { revokeRefreshTokens: proto.revokeRefreshTokens, deleteUser: proto.deleteUser };
  proto.revokeRefreshTokens = function recorded(uid, ...rest) { calls.push(`revoke ${uid}`); return originals.revokeRefreshTokens.call(this, uid, ...rest); };
  proto.deleteUser = function recorded(uid, ...rest) { calls.push(`delete ${uid}`); return originals.deleteUser.call(this, uid, ...rest); };
  return { calls, restore: () => Object.assign(proto, originals) };
};
const holdTheMark = (meanwhile) => {
  const { DocumentReference } = require(path.join(repo, 'functions/node_modules/@google-cloud/firestore/build/src/reference/document-reference.js'));
  const original = DocumentReference.prototype.update;
  let ran = false;
  DocumentReference.prototype.update = async function heldMark(...args) {
    if (this.path !== `grades/${DOOMED}`) return original.apply(this, args);
    DocumentReference.prototype.update = original;
    ran = true;
    await meanwhile();
    return original.apply(this, args);
  };
  return { restore: () => { DocumentReference.prototype.update = original; }, ran: () => ran };
};
const userOrNull = (uid) => admin.auth().getUser(uid).catch((error) => { if (error.code === 'auth/user-not-found') return null; throw error; });

test('the other direction: a Google sign-in committed between the deletion\'s first read and its mark: its Auth account is revoked, then deleted', async () => {
  const classId = await buildWorld();
  const { code } = await asTeacher('issueClassJoinCode', { classId });
  const google = await studentGoogle();
  let signedIn = null;
  const hold = holdTheMark(async () => { signedIn = await signInAs(google, code); });
  const recorded = recordAuthCalls();
  try { await deleteStudent(DOOMED); } finally { hold.restore(); recorded.restore(); }
  assert.ok(hold.ran());
  assert.equal(signedIn?.studentId, DOOMED, 'the sign-in completed, claim and all, between the deletion\'s first read and its mark');
  assert.equal(await rosterRecord(DOOMED), null, 'the row is deleted');
  assert.deepEqual(await aliasesNaming(DOOMED), [], 'the alias is swept');
  assert.deepEqual(await directoryNaming(DOOMED), [], 'the directory entry is swept');
  assert.equal(await userOrNull(google.uid), null, `no Auth account survives: ${JSON.stringify((await userOrNull(google.uid))?.customClaims)}`);
  const revoked = recorded.calls.indexOf(`revoke ${google.uid}`);
  assert.ok(revoked >= 0 && revoked < recorded.calls.indexOf(`delete ${google.uid}`), `revoked, then deleted: ${recorded.calls.join(', ')}`);
});

test('the other direction: the deletion runs between a sign-in\'s commit and its claim: the claim meets no account, and no Auth account holds the deleted id', async () => {
  const classId = await buildWorld();
  const { code } = await asTeacher('issueClassJoinCode', { classId });
  const google = await studentGoogle();
  // The sign-in's claim (assignClaims, after its commit) waits until the deletion has finished.
  const proto = authPrototype();
  const setClaims = proto.setCustomUserClaims;
  let reachedClaims;
  const atClaims = new Promise((resolve) => { reachedClaims = resolve; });
  let deletionDone;
  const afterDeletion = new Promise((resolve) => { deletionDone = resolve; });
  proto.setCustomUserClaims = async function heldClaims(uid, claims) {
    if (uid !== google.uid) return setClaims.call(this, uid, claims);
    reachedClaims();
    await afterDeletion;
    return setClaims.call(this, uid, claims);
  };
  let signIn = null;
  // The sign-in starts once the deletion has read the student, and commits before the mark lands.
  const hold = holdTheMark(async () => {
    signIn = signInAs(google, code).then((value) => ({ value }), (error) => ({ error }));
    await atClaims;
  });
  try {
    await deleteStudent(DOOMED);
    deletionDone();
    const outcome = await signIn;
    assert.ok(outcome.error, `the late claim fails: ${JSON.stringify(outcome.value)}`);
  } finally { hold.restore(); proto.setCustomUserClaims = setClaims; deletionDone(); }
  assert.ok(hold.ran());
  assert.equal(await rosterRecord(DOOMED), null);
  assert.deepEqual(await directoryNaming(DOOMED), []);
  const user = await userOrNull(google.uid);
  assert.equal(user, null, `no Auth account holds the deleted id: ${JSON.stringify(user?.customClaims)}`);
});

// AN OLDER HOLE (SIGNIN-AFTER-MARK, commit B). unlinkStudentAccount deletes the directory entry, then
// clears the row's linkedEmail (accountsFunctions.js, unlinkStudentAccount). If it stops between the
// two, the row keeps the email. When that Google account then links to student B, deleting A looked the
// email up (getUserByEmail, from A's first snapshot) and deleted B's Auth account. Red on main e281c2f
// and at LINK-GOOGLE-DELETED; the guard skips an email whose directory entry names another student.
test('deleting a student whose stale linkedEmail now signs in another student: that student\'s account survives; the deleted student\'s own account does not', async () => {
  const { studentIdKey } = require(path.join(repo, 'functions/lib/auth.js'));
  const classId = await buildWorld();
  const { code } = await asTeacher('issueClassJoinCode', { classId });
  const google = await studentGoogle();
  await signInAs(google, code);
  assert.equal((await rosterRecord(DOOMED)).linkedEmail, google.email);

  // The real unlink, stopped after it deleted the directory entry, before it cleared linkedEmail.
  const { DocumentReference } = require(path.join(repo, 'functions/node_modules/@google-cloud/firestore/build/src/reference/document-reference.js'));
  const update = DocumentReference.prototype.update;
  DocumentReference.prototype.update = async function stopped(...args) {
    if (this.path === `grades/${DOOMED}`) { DocumentReference.prototype.update = update; throw new Error('made to stop before clearing linkedEmail'); }
    return update.apply(this, args);
  };
  try {
    await assert.rejects(asTeacher('unlinkStudentAccount', { studentId: DOOMED }), /made to stop/);
  } finally { DocumentReference.prototype.update = update; }
  assert.deepEqual(await directoryNaming(DOOMED), [], 'the directory entry is gone');
  assert.equal((await rosterRecord(DOOMED)).linkedEmail, google.email, 'the row still holds the email');

  // The same Google account links to the classmate.
  const linked = await fns.linkGoogleAccount.run(request(google.auth, { studentId: OTHER, classCode: code }));
  assert.equal(linked.studentId, OTHER);
  assert.equal((await admin.auth().getUser(google.uid)).customClaims?.studentId, OTHER);

  // The deleted student's own ID-and-PIN account (the uid studentSignIn gives it), so the deletion has one of A's to delete.
  const ownUid = `student:${studentIdKey(DOOMED)}`;
  await admin.auth().createUser({ uid: ownUid });

  await deleteStudent(DOOMED);
  const classmate = await userOrNull(google.uid);
  assert.ok(classmate, 'the classmate\'s Google account survives the deletion of the other student');
  assert.equal(classmate.customClaims?.studentId, OTHER, 'still signing the classmate in');
  assert.deepEqual(await directoryNaming(OTHER), [google.email], 'the classmate\'s directory entry is untouched');
  assert.equal(await userOrNull(ownUid), null, 'the deleted student\'s own account is deleted');
  assert.equal(await rosterRecord(DOOMED), null);
});

test('an email on the row with no directory entry at all is still looked up and its account deleted, as before', async () => {
  const classId = await buildWorld();
  const { code } = await asTeacher('issueClassJoinCode', { classId });
  const google = await studentGoogle();
  await signInAs(google, code);
  // Only the directory entry is gone (no other student has the account).
  await db.collection('studentDirectory').doc(google.email).delete();
  await deleteStudent(DOOMED);
  assert.equal(await userOrNull(google.uid), null, 'found by its email and deleted, as before');
});

test('an email on the row whose directory entry names no student (legacy or broken data) is looked up and its account deleted, as before', async () => {
  const classId = await buildWorld();
  const { code } = await asTeacher('issueClassJoinCode', { classId });
  const google = await studentGoogle();
  await signInAs(google, code);
  // The entry stays, but without a studentId: no writer makes this shape today.
  await db.collection('studentDirectory').doc(google.email).update({ studentId: admin.firestore.FieldValue.delete() });
  await deleteStudent(DOOMED);
  assert.equal(await userOrNull(google.uid), null, 'found by its email and deleted, as before');
});
