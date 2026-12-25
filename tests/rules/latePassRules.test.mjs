import test, { after, before } from 'node:test';
import {
  assertFails, assertSucceeds, initializeTestEnvironment,
} from '@firebase/rules-unit-testing';
import { readFile } from 'node:fs/promises';
import {
  collection, deleteDoc, doc, getDoc, getDocs, query, setDoc, updateDoc, where,
} from 'firebase/firestore';
import { ROOT_ADMIN_EMAIL } from '../../functions/shared/rolePolicy.mjs';

// The Late Pass (docs/plans/2026-12-04-late-pass.md), through the real
// Security Rules in the Firestore emulator (`npm run test:rules`):
//   1. a student reads their own Late Pass uses, never a classmate's;
//   2. the class's teacher reads them (authorizedTeacherEmails); another teacher cannot;
//   3. a class's Late Pass settings are read by its teacher and its students only;
//   4. no client (student, teacher or root administrator) writes a use, the
//      settings, or the record that the worked solutions were opened. A
//      forged use would reopen work without a pass.
// Synthetic identities only. Own projectId.

const PROJECT = 'mathmaster-late-pass-rules';
const ROOT_ADMIN = ROOT_ADMIN_EMAIL;
const TEACHER_A = 'lp.teacher.a@example.org';
const TEACHER_B = 'lp.teacher.b@example.org';

let env;
const admin = () => env.authenticatedContext('uid-admin', { role: 'teacher', admin: true, rootAdmin: true, email: ROOT_ADMIN }).firestore();
const teacherA = () => env.authenticatedContext('uid-ta', { role: 'teacher', email: TEACHER_A }).firestore();
const teacherB = () => env.authenticatedContext('uid-tb', { role: 'teacher', email: TEACHER_B }).firestore();
const studentA = () => env.authenticatedContext('uid-sa', { role: 'student', studentId: 'LP_STUDENT_A' }).firestore();
const classmate = () => env.authenticatedContext('uid-sa2', { role: 'student', studentId: 'LP_STUDENT_A2' }).firestore();
const studentB = () => env.authenticatedContext('uid-sb', { role: 'student', studentId: 'LP_STUDENT_B' }).firestore();
const stranger = () => env.unauthenticatedContext().firestore();

const use = (studentId, classId, teacher) => ({
  schemaVersion: 1, useId: `lpu_${studentId}`, studentId, classId, assignmentId: 'lesson-1', status: 'redeemed',
  grantId: 'lpg_1', usedAt: '2026-12-09T16:00:00.000Z', windowEndsAt: '2026-12-10T16:00:00.000Z',
  authorizedTeacherEmails: [teacher], originTeacherEmail: teacher,
});

before(async () => {
  env = await initializeTestEnvironment({
    projectId: PROJECT,
    firestore: { rules: await readFile(new URL('../../firestore.rules', import.meta.url), 'utf8'), host: '127.0.0.1', port: 8181 },
  });
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();
    await setDoc(doc(db, 'classes/lp-class-a'), { teacherOfRecord: TEACHER_A, status: 'active' });
    await setDoc(doc(db, 'classes/lp-class-b'), { teacherOfRecord: TEACHER_B, status: 'active' });
    await setDoc(doc(db, 'grades/LP_STUDENT_A'), { classId: 'lp-class-a', assignedTeacherEmail: TEACHER_A });
    await setDoc(doc(db, 'grades/LP_STUDENT_A2'), { classId: 'lp-class-a', assignedTeacherEmail: TEACHER_A });
    await setDoc(doc(db, 'grades/LP_STUDENT_B'), { classId: 'lp-class-b', assignedTeacherEmail: TEACHER_B });
    await setDoc(doc(db, 'latePassUses/lpu_LP_STUDENT_A'), use('LP_STUDENT_A', 'lp-class-a', TEACHER_A));
    await setDoc(doc(db, 'latePassUses/lpu_LP_STUDENT_B'), use('LP_STUDENT_B', 'lp-class-b', TEACHER_B));
    await setDoc(doc(db, 'latePassClassPolicies/lp-class-a'), { enabled: true, perWeek: 2, openAtOnce: 1, pricePoints: null });
    await setDoc(doc(db, 'grades/LP_STUDENT_A/reviewMyWorkOpens/lesson-1'), { assignmentId: 'lesson-1', firstOpenedAtMs: 1 });
  });
});

after(async () => { await env?.cleanup(); });

test('a student reads their own Late Pass uses, by id and by their own query, never a classmate\'s', async () => {
  await assertSucceeds(getDoc(doc(studentA(), 'latePassUses/lpu_LP_STUDENT_A')));
  await assertSucceeds(getDocs(query(collection(studentA(), 'latePassUses'), where('studentId', '==', 'LP_STUDENT_A'), where('classId', '==', 'lp-class-a'))));
  await assertFails(getDoc(doc(classmate(), 'latePassUses/lpu_LP_STUDENT_A')));
  await assertFails(getDocs(query(collection(classmate(), 'latePassUses'), where('studentId', '==', 'LP_STUDENT_A'))));
  await assertFails(getDoc(doc(stranger(), 'latePassUses/lpu_LP_STUDENT_A')));
});

test('the class\'s teacher reads its uses; another teacher cannot; the administrator can', async () => {
  await assertSucceeds(getDoc(doc(teacherA(), 'latePassUses/lpu_LP_STUDENT_A')));
  await assertSucceeds(getDocs(query(collection(teacherA(), 'latePassUses'), where('authorizedTeacherEmails', 'array-contains', TEACHER_A))));
  await assertFails(getDoc(doc(teacherB(), 'latePassUses/lpu_LP_STUDENT_A')));
  await assertFails(getDocs(collection(teacherA(), 'latePassUses')));
  await assertSucceeds(getDoc(doc(admin(), 'latePassUses/lpu_LP_STUDENT_A')));
});

test('a class\'s Late Pass settings are read by its teacher and its own students only', async () => {
  await assertSucceeds(getDoc(doc(studentA(), 'latePassClassPolicies/lp-class-a')));
  await assertSucceeds(getDoc(doc(teacherA(), 'latePassClassPolicies/lp-class-a')));
  await assertFails(getDoc(doc(studentB(), 'latePassClassPolicies/lp-class-a')));
  await assertFails(getDoc(doc(teacherB(), 'latePassClassPolicies/lp-class-a')));
  await assertFails(getDocs(collection(teacherA(), 'latePassClassPolicies')));
});

test('no client writes a use, the settings, or the solutions-opened record: not a student, a teacher or the administrator', async () => {
  for (const client of [studentA(), teacherA(), admin()]) {
    await assertFails(setDoc(doc(client, 'latePassUses/lpu_forged'), use('LP_STUDENT_A', 'lp-class-a', TEACHER_A)));
    await assertFails(updateDoc(doc(client, 'latePassUses/lpu_LP_STUDENT_A'), { windowEndsAt: '2027-01-01T00:00:00.000Z' }));
    await assertFails(updateDoc(doc(client, 'latePassUses/lpu_LP_STUDENT_A'), { status: 'reversed' }));
    await assertFails(deleteDoc(doc(client, 'latePassUses/lpu_LP_STUDENT_A')));
    await assertFails(setDoc(doc(client, 'latePassClassPolicies/lp-class-a'), { enabled: true, perWeek: 7 }));
    await assertFails(deleteDoc(doc(client, 'grades/LP_STUDENT_A/reviewMyWorkOpens/lesson-1')));
  }
  // A student cannot erase the record that they saw the solutions, nor read it to game it.
  await assertFails(getDoc(doc(studentA(), 'grades/LP_STUDENT_A/reviewMyWorkOpens/lesson-1')));
});
