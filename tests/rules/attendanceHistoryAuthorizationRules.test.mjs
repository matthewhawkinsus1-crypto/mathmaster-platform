import test, { after, before, beforeEach } from 'node:test';
import { readFile } from 'node:fs/promises';
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { deleteDoc, deleteField, doc, setDoc, setLogLevel, updateDoc } from 'firebase/firestore';

/*
 * CLASS/TEACHER AUTHORIZATION AND "A STUDENT CANNOT ALTER THIS HISTORY", in the
 * rules emulator against firestore.rules (moved here from the text pins of
 * tests/platform/attendanceHistoryAuthorization.test.mjs, per the owner's rule
 * that a test pinned to source text is re-anchored to behaviour).
 *
 * Attendance history corrections and return/attendance-correction-review action
 * items are `studentSupportEvents` documents (src/platform/attendance/
 * attendanceHistory.js, returnCheckIn.js):
 *   - a teacher creates one only for a student on their own roster, in their
 *     own name; another class's teacher cannot; a student cannot;
 *   - nobody updates or deletes one: append-only, for every kind.
 * And `assignments` stays teacher-only for writes, so a student cannot grant
 * themselves an extension: no student create or update; no client touches
 * `studentOverrides`; only the root administrator deletes.
 *
 * Synthetic identities only; its own projectId.
 */

const PROJECT = 'mathmaster-attendance-history-authorization';
const T_A = 'teacher.a@example.test';
const T_OTHER = 'teacher.other@example.test';

let env;
const teacher = (email = T_A, uid = 'uid-teacher') => env.authenticatedContext(uid, { role: 'teacher', email }).firestore();
const student = () => env.authenticatedContext('uid-student', { role: 'student', studentId: 'S_A' }).firestore();
const root = () => env.authenticatedContext('uid-root', { role: 'teacher', admin: true, rootAdmin: true, email: 'root.admin@example.test' }).firestore();
const asServer = (work) => env.withSecurityRulesDisabled((context) => work(context.firestore()));

const supportEvent = (email, kind) => ({
  studentId: 'S_A', classId: 'class-a', createdByEmail: email, authorizedTeacherEmails: [email], kind, note: 'Attendance corrected.',
});

before(async () => {
  setLogLevel('silent');
  const [host, port] = (process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8181').split(':');
  env = await initializeTestEnvironment({
    projectId: PROJECT,
    firestore: { rules: await readFile(new URL('../../firestore.rules', import.meta.url), 'utf8'), host, port: Number(port) },
  });
});

beforeEach(async () => {
  await env.clearFirestore();
  await asServer(async (db) => {
    await setDoc(doc(db, 'grades/S_A'), { status: 'active', classId: 'class-a', classPeriod: '1', assignedTeacherEmail: T_A });
    await setDoc(doc(db, 'classes/class-a'), { teacherOfRecord: T_A });
    await setDoc(doc(db, 'studentSupportEvents/event-a'), supportEvent(T_A, 'attendanceHistoryCorrection'));
    await setDoc(doc(db, 'assignments/asg-a'), { title: 'Fractions', teacherEmail: T_A, assignedClassIds: ['class-a'] });
  });
});

after(async () => { await env?.cleanup(); });

test('studentSupportEvents: a teacher creates for their own roster in their own name; nobody else, and nobody updates or deletes', async () => {
  for (const kind of ['attendanceHistoryCorrection', 'returnCheckIn', 'attendanceCorrectionReview', 'note']) {
    await assertSucceeds(setDoc(doc(teacher(), `studentSupportEvents/new-${kind}`), supportEvent(T_A, kind)));
  }
  // Another class's teacher, in their own name, for a student not on their roster.
  await assertFails(setDoc(doc(teacher(T_OTHER, 'uid-other'), 'studentSupportEvents/other'), supportEvent(T_OTHER, 'attendanceHistoryCorrection')));
  // The teacher in someone else's name.
  await assertFails(setDoc(doc(teacher(), 'studentSupportEvents/forged'), supportEvent(T_OTHER, 'attendanceHistoryCorrection')));
  // A student, at all.
  await assertFails(setDoc(doc(student(), 'studentSupportEvents/by-student'), supportEvent(T_A, 'returnCheckIn')));
  // Append-only, for every kind, for every client, the root administrator's included.
  for (const db of [teacher(), student(), root()]) {
    await assertFails(updateDoc(doc(db, 'studentSupportEvents/event-a'), { note: 'Changed.' }));
    await assertFails(deleteDoc(doc(db, 'studentSupportEvents/event-a')));
  }
});

test('assignments: the rules a class was given a lesson with are the server\'s alone: no client writes, changes or removes them', async () => {
  const lessonRules = { byClassId: { 'class-a': { version: 1, givenAt: '2026-09-01T15:00:00.000Z', rules: { latePointsEachDay: 10 } } } };
  await asServer((db) => updateDoc(doc(db, 'assignments/asg-a'), { lessonRules }));
  for (const db of [teacher(), root(), student()]) {
    const at = doc(db, 'assignments/asg-a');
    await assertFails(updateDoc(at, { 'lessonRules.byClassId.class-a.rules.latePointsEachDay': 0 }));
    await assertFails(updateDoc(at, { lessonRules: deleteField() }));
    await assertFails(setDoc(at, { title: 'A whole save without them' }));
    await assertFails(setDoc(doc(db, 'assignments/with-rules'), { title: 'New', lessonRules }));
  }
  // Every other save goes on as before, on a lesson that carries them.
  await assertSucceeds(updateDoc(doc(teacher(), 'assignments/asg-a'), { title: 'Fractions, renamed', assignedClassIds: ['class-a'] }));
});

test('assignments: teacher-only writes; no client touches studentOverrides; only the root administrator deletes', async () => {
  const at = (db) => doc(db, 'assignments/asg-a');
  await assertFails(setDoc(doc(student(), 'assignments/by-student'), { title: 'Mine', assignedClassIds: ['class-a'] }));
  await assertFails(updateDoc(at(student()), { title: 'Renamed' }));
  await assertFails(updateDoc(at(student()), { studentOverrides: { S_A: { lateDueAt: '2099-01-01' } } }));
  await assertSucceeds(updateDoc(at(teacher()), { title: 'Fractions, renamed' }));
  await assertFails(updateDoc(at(teacher()), { studentOverrides: { S_A: { lateDueAt: '2099-01-01' } } }));
  await assertFails(setDoc(doc(teacher(), 'assignments/with-overrides'), { title: 'New', studentOverrides: { S_A: {} } }));
  await assertSucceeds(setDoc(doc(teacher(), 'assignments/plain'), { title: 'New', assignedClassIds: [] }));
  await assertFails(deleteDoc(at(teacher())));
  await assertFails(deleteDoc(at(student())));
  await assertSucceeds(deleteDoc(at(root())));
});
