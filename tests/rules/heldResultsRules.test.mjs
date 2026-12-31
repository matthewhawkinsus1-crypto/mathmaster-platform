import test, { after, before } from 'node:test';
import { readFile } from 'node:fs/promises';
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { collection, collectionGroup, deleteDoc, doc, getDoc, getDocs, limit, orderBy, query, setDoc, updateDoc, where } from 'firebase/firestore';

// grades/{sid}/heldEvidenceEvents: the evidence records of Quiz and Test
// answers waiting for the teacher's release (functions/lib/heldResults.js),
// through the real Security Rules in the Firestore emulator.
//
// The student's teacher reads them, asked as their pages ask
// (evidencePersistence.js). The student does not, by any query, and nobody
// writes one from a browser.
//
// Synthetic identities only. Own projectId: rules suites run in parallel.

const PROJECT = 'mathmaster-held-results-rules';
const TEACHER_A = 'teacher.a@example.test';
const LISTED = 'teacher.listed@example.test';
const OTHER = 'teacher.other@example.test';
const HELD = 'grades/S_A/heldEvidenceEvents';
const RECORD = { eventKey: 'ev_1', studentId: 'S_A', occurredAt: 5, source: { kind: 'assignment', assignmentId: 'a1' }, performance: { isCorrect: false, score: 0 } };
let env;

const teacher = (email) => env.authenticatedContext(`uid-${email}`, { role: 'teacher', email, email_verified: true }).firestore();
const admin = () => env.authenticatedContext('uid-root', { role: 'teacher', admin: true, rootAdmin: true, email: 'root.admin@example.test', email_verified: true }).firestore();
const student = (studentId) => env.authenticatedContext(`uid-${studentId}`, { role: 'student', studentId }).firestore();
const history = (db, name) => getDocs(query(collection(db, `grades/S_A/${name}`), orderBy('occurredAt', 'desc'), limit(300)));

before(async () => {
  env = await initializeTestEnvironment({
    projectId: PROJECT,
    firestore: { rules: await readFile(new URL('../../firestore.rules', import.meta.url), 'utf8'), host: '127.0.0.1', port: 8181 },
  });
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();
    await setDoc(doc(db, 'grades/S_A'), { classId: 'class-a', assignedTeacherEmail: TEACHER_A, status: 'active', gradesByAssignment: {} });
    await setDoc(doc(db, `${HELD}/ev_1`), RECORD);
    await setDoc(doc(db, `${HELD}/ev_2`), { ...RECORD, eventKey: 'ev_2', authorizedTeacherEmails: [LISTED] });
    await setDoc(doc(db, 'grades/S_A/evidenceEvents/ev_0'), { ...RECORD, eventKey: 'ev_0' });
  });
});
after(async () => { await env?.cleanup(); });

test('the student\'s teacher reads the waiting records, one or all; a teacher a record names reads that one', async () => {
  for (const db of [teacher(TEACHER_A), admin()]) {
    await assertSucceeds(getDoc(doc(db, `${HELD}/ev_1`)));
    await assertSucceeds(history(db, 'heldEvidenceEvents'));
  }
  await assertSucceeds(getDoc(doc(teacher(LISTED), `${HELD}/ev_2`)));
  await assertFails(getDoc(doc(teacher(LISTED), `${HELD}/ev_1`)));
});

test('the student cannot read their own waiting record by any query, while their counted ones stay theirs', async () => {
  const own = student('S_A');
  await assertSucceeds(history(own, 'evidenceEvents'));
  await assertFails(history(own, 'heldEvidenceEvents'));
  for (const db of [own, student('S_B'), teacher(OTHER), env.unauthenticatedContext().firestore()]) {
    await assertFails(getDoc(doc(db, `${HELD}/ev_1`)));
    await assertFails(getDocs(collection(db, HELD)));
    await assertFails(getDocs(query(collectionGroup(db, 'heldEvidenceEvents'), where('studentId', '==', 'S_A'))));
  }
});

test('no browser writes, changes or deletes one', async () => {
  for (const db of [student('S_A'), teacher(TEACHER_A), admin()]) {
    await assertFails(setDoc(doc(db, `${HELD}/forged`), RECORD));
    await assertFails(updateDoc(doc(db, `${HELD}/ev_1`), { 'performance.score': 1 }));
    await assertFails(deleteDoc(doc(db, `${HELD}/ev_1`)));
  }
});
