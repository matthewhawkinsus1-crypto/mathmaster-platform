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
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../..');
const require = createRequire(import.meta.url);
assert.ok(process.env.FIRESTORE_EMULATOR_HOST, 'This suite runs only inside the Firestore emulator (npm run test:roster-link-deleted-student:emulator).');
assert.ok(process.env.FIREBASE_AUTH_EMULATOR_HOST, 'This suite runs only inside the Auth emulator (npm run test:roster-link-deleted-student:emulator).');
assert.match(String(process.env.GCLOUD_PROJECT || ''), /^demo-/, 'a demo- project, which no real project can be');

const fns = require(path.join(repo, 'functions/index.js'));
const admin = require(path.join(repo, 'functions/node_modules/firebase-admin'));
const db = admin.firestore();
const { ROOT_ADMIN_EMAIL } = require(path.join(repo, 'functions/shared/rolePolicyIdentity.cjs'));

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
 * Holds the NEXT batch commit until `meanwhile` has run, then commits it.
 * Only the one commit is held: the hook takes itself off before `meanwhile`
 * runs, so the deletion's own writes are not held.
 */
const holdNextCommit = (meanwhile) => {
  const { WriteBatch } = require(path.join(repo, 'functions/node_modules/@google-cloud/firestore/build/src/write-batch.js'));
  const original = WriteBatch.prototype.commit;
  let ran = false;
  WriteBatch.prototype.commit = async function heldCommit(...args) {
    WriteBatch.prototype.commit = original;
    ran = true;
    await meanwhile();
    return original.apply(this, args);
  };
  return { restore: () => { WriteBatch.prototype.commit = original; }, ran: () => ran };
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

// ROUTE 4. These two pin TODAY'S behaviour: the deleted student IS written back.
// They are the finding. A fix turns each assertion of a stub into its opposite.
test('route 4a: a correction committed while the deletion runs writes a stub roster record for the OLD student', async () => {
  const classId = await buildWorld();
  await link(classId, DOOMED, GOOGLE_DOOMED, 'Quenby Marlowe');

  // The teacher moves the Google student to the classmate. The batch reads the
  // stored link (it names DOOMED), and before it commits the deletion runs to the end.
  const hold = holdNextCommit(() => deleteStudent(DOOMED));
  let result;
  try {
    result = await link(classId, OTHER, GOOGLE_DOOMED, 'Quenby Marlowe');
  } finally { hold.restore(); }
  assert.ok(hold.ran(), 'the link batch was held and the deletion ran in between');
  assert.equal(result.replaced, 1, 'the batch replaced the link it had read');

  const stub = await rosterRecord(DOOMED);
  assert.notEqual(stub, null, 'TODAY: grades/{deleted student} exists again (the replaced-link cleanup, classroomFunctions.js ~1030)');
  assert.deepEqual(Object.keys(stub).filter((key) => key !== 'district').sort(), ['classroomCourseIds'], `the stub: ${JSON.stringify(stub)}`);
  assert.deepEqual(stub.classroomCourseIds, []);
});

test('route 4b: a link committed while the deletion runs writes a stub roster record AND a stored link, with the Google identity, for the TARGET', async () => {
  const classId = await buildWorld();

  // The teacher links the student. The batch checks the record exists (it
  // does), and before it commits the deletion runs to the end.
  const hold = holdNextCommit(() => deleteStudent(DOOMED));
  try {
    await link(classId, DOOMED, GOOGLE_DOOMED, 'Quenby Marlowe');
  } finally { hold.restore(); }
  assert.ok(hold.ran(), 'the link batch was held and the deletion ran in between');

  const stub = await rosterRecord(DOOMED);
  assert.notEqual(stub, null, 'TODAY: grades/{deleted student} exists again (the target write, classroomFunctions.js ~1068)');
  assert.equal(stub.googleUserId, GOOGLE_DOOMED, `the stub carries the Google id: ${JSON.stringify(stub)}`);
  assert.equal(stub.googleName, 'Quenby Marlowe', 'and the Google name');
  assert.equal((await linksNaming(DOOMED)).length, 1, 'TODAY: a stored link names the deleted student again');
});

// THE SIBLING WRITERS IN THE SAME MODULE: each checks that the roster record
// exists with a plain read, then writes it with set-with-merge later, outside
// any transaction. The same interleaving, placed the same way: the first write
// of the given collection is held until the real deletion has finished.
const holdNextSet = (collection, meanwhile) => {
  const { DocumentReference } = require(path.join(repo, 'functions/node_modules/@google-cloud/firestore/build/src/reference/document-reference.js'));
  const original = DocumentReference.prototype.set;
  let ran = false;
  DocumentReference.prototype.set = async function heldSet(...args) {
    if (ran || !this.path.startsWith(`${collection}/`)) return original.apply(this, args);
    ran = true;
    DocumentReference.prototype.set = original;
    await meanwhile();
    return original.apply(this, args);
  };
  return { restore: () => { DocumentReference.prototype.set = original; }, ran: () => ran };
};

test('sibling linkStudentToClassroom (no screen calls it today): a link committed while the deletion runs writes a stub and a stored link', async () => {
  const classId = await buildWorld();
  const hold = holdNextSet('classroomRosterLinks', () => deleteStudent(DOOMED));
  try {
    await asTeacher('linkStudentToClassroom', { courseId: COURSE, classId, studentId: DOOMED, googleUserId: GOOGLE_DOOMED, name: 'Quenby Marlowe', email: 'quenby@student.example.test' });
  } finally { hold.restore(); }
  assert.ok(hold.ran(), 'the link write was held and the deletion ran in between');
  const stub = await rosterRecord(DOOMED);
  assert.notEqual(stub, null, 'TODAY: grades/{deleted student} exists again (classroomFunctions.js ~900)');
  assert.equal(stub.googleName, 'Quenby Marlowe');
  assert.equal((await linksNaming(DOOMED)).length, 1, 'TODAY: a stored link names the deleted student again');
});

test('sibling linkGoogleAccount (a student\'s first Google sign-in): a link made while the deletion runs writes a stub, an alias and a directory entry', async () => {
  const classId = await buildWorld();
  const { code } = await asTeacher('issueClassJoinCode', { classId });
  const googleUid = 'rl-google-doomed';
  const googleEmail = 'quenby.google@student.example.test';
  await admin.auth().createUser({ uid: googleUid, email: googleEmail, emailVerified: true });
  const studentGoogle = { uid: googleUid, token: { email: googleEmail, email_verified: true, firebase: { sign_in_provider: 'google.com' } } };

  const hold = holdNextSet('studentAliases', () => deleteStudent(DOOMED));
  try {
    await fns.linkGoogleAccount.run(request(studentGoogle, { studentId: DOOMED, classCode: code }));
  } finally { hold.restore(); }
  assert.ok(hold.ran(), 'the alias write was held and the deletion ran in between');
  const stub = await rosterRecord(DOOMED);
  assert.notEqual(stub, null, 'TODAY: grades/{deleted student} exists again (classroomFunctions.js ~436)');
  assert.equal(stub.linkedEmail, googleEmail, `the stub: ${JSON.stringify(stub)}`);
  const directory = await db.collection('studentDirectory').doc(googleEmail).get();
  assert.equal(directory.data()?.studentId, DOOMED, 'TODAY: a directory entry signs the Google account in as the deleted student');
});
