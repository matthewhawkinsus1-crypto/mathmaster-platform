import test, { after, before } from 'node:test';
import { readFile } from 'node:fs/promises';
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { collection, doc, getDocs, query, setDoc, where } from 'firebase/firestore';

// The teacher's TEKS dashboard reads the server's mastery record in ONE query (the owner, 2026-12-11; F4 of
// docs/plans/2026-12-11-my-path-journey.md; src/platform/mastery/teacherServerMasteryReads.js):
//   studentMasteryProfiles where authorizedTeacherEmails array-contains <the teacher's email>
// Proven here, through the real rules as they are (no change): the teacher's own query succeeds and returns only their
// students' profiles; a query naming another teacher's email, or no filter at all, is refused; a student and a
// signed-out caller are refused. Synthetic identities only. Own projectId: rules suites run in parallel.

const PROJECT = 'mathmaster-mastery-profile-teacher-query-rules';
const TEACHER_A = 'teacher.a@example.test';
const TEACHER_B = 'teacher.b@example.test';
let env;

const teacherA = () => env.authenticatedContext('uid-ta', { role: 'teacher', email: TEACHER_A }).firestore();
const studentA = () => env.authenticatedContext('uid-sa', { role: 'student', studentId: 'S_A' }).firestore();
const anonymous = () => env.unauthenticatedContext().firestore();
const profileOf = (studentId, teacher) => ({
  studentId, classId: `class-${teacher}`, originTeacherEmail: teacher, authorizedTeacherEmails: [teacher],
  profiles: { 'A.5A': { mastery: { estimate: 88, status: 'Secure' }, accumulator: { eligibleEvents: 6 } } },
});
const byTeacher = (db, email) => query(collection(db, 'studentMasteryProfiles'), where('authorizedTeacherEmails', 'array-contains', email));

before(async () => {
  env = await initializeTestEnvironment({
    projectId: PROJECT,
    firestore: { rules: await readFile(new URL('../../firestore.rules', import.meta.url), 'utf8'), host: '127.0.0.1', port: 8181 },
  });
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();
    await setDoc(doc(db, 'studentMasteryProfiles/S_A'), profileOf('S_A', TEACHER_A));
    await setDoc(doc(db, 'studentMasteryProfiles/S_A2'), profileOf('S_A2', TEACHER_A));
    await setDoc(doc(db, 'studentMasteryProfiles/S_B'), profileOf('S_B', TEACHER_B));
  });
});

after(async () => { await env?.cleanup(); });

test('a teacher\'s own array-contains query succeeds and holds only their students\' profiles', async () => {
  const snapshot = await assertSucceeds(getDocs(byTeacher(teacherA(), TEACHER_A)));
  const ids = snapshot.docs.map((entry) => entry.id).sort();
  if (JSON.stringify(ids) !== JSON.stringify(['S_A', 'S_A2'])) throw new Error(`read ${ids.join(', ')}`);
});

test('a query naming another teacher, or no filter, is refused; so are a student and a signed-out caller', async () => {
  await assertFails(getDocs(byTeacher(teacherA(), TEACHER_B)));
  await assertFails(getDocs(collection(teacherA(), 'studentMasteryProfiles')));
  await assertFails(getDocs(byTeacher(studentA(), TEACHER_A)));
  await assertFails(getDocs(byTeacher(anonymous(), TEACHER_A)));
});
