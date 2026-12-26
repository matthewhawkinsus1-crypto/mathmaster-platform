import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { collection, deleteDoc, doc, getDoc, getDocs, limit, orderBy, query, setDoc } from 'firebase/firestore';

// A student's CURRENT teacher lists the student's evidence history with the
// app's own query (src/platform/history/evidencePersistence.js): no access
// filter, because an assignment answer's event carries no list
// (docs/handoffs/lanes/review-rules-reads.md, finding 4).
//
// The rule asks the STUDENT'S roster row, named by the path, not each event, so
// it is one access call however many events the query returns: the 300 read
// here are far past the limit that ruled out a get() per document
// (functions/shared/authorizationContext.mjs).
//
// Synthetic identities only. Own projectId: suites share one emulator.

const TEACHER = 'teacher.a@example.test';
const OTHER = 'teacher.b@example.test';
const DISTRICT = 'district-a';
const EVENTS = 301;
let env;
const as = (uid, claims) => env.authenticatedContext(uid, { district: DISTRICT, ...claims }).firestore();
const teacher = () => as('uid-ta', { role: 'teacher', email: TEACHER });
const otherTeacher = () => as('uid-tb', { role: 'teacher', email: OTHER });
const student = (id = 'S_A') => as(`uid-${id}`, { role: 'student', studentId: id });
const history = (db, id) => getDocs(query(collection(db, 'grades', id, 'evidenceEvents'), orderBy('occurredAt', 'desc'), limit(300)));

before(async () => {
  env = await initializeTestEnvironment({
    projectId: 'mathmaster-teacher-evidence-history',
    firestore: {
      rules: await readFile(new URL('../../firestore.rules', import.meta.url), 'utf8'),
      host: '127.0.0.1',
      port: 8181,
    },
  });
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();
    const roster = { classId: 'class-a', classPeriod: 'Period 1', assignedTeacherEmail: TEACHER, status: 'active', district: DISTRICT };
    // S_MOVED was TEACHER's and is now OTHER's; S_NONE has no teacher; S_NEW has no events.
    await setDoc(doc(db, 'grades/S_A'), roster);
    await setDoc(doc(db, 'grades/S_NEW'), roster);
    await setDoc(doc(db, 'grades/S_MOVED'), { ...roster, classId: 'class-b', assignedTeacherEmail: OTHER });
    await setDoc(doc(db, 'grades/S_NONE'), { classPeriod: 'Period 1', status: 'active', district: DISTRICT });
    // Every fifth event is a My Math Path answer's, which carries a list; the rest are assignment answers'.
    await Promise.all(Array.from({ length: EVENTS }, (_, index) => setDoc(doc(db, `grades/S_A/evidenceEvents/ev-${index}`), {
      eventKey: `ev-${index}`, occurredAt: index, ...(index % 5 ? {} : { authorizedTeacherEmails: [TEACHER] }),
    })));
    for (const id of ['S_MOVED', 'S_NONE']) {
      // eslint-disable-next-line no-await-in-loop
      await setDoc(doc(db, `grades/${id}/evidenceEvents/ev-1`), { eventKey: 'ev-1', studentId: id, occurredAt: 1 });
    }
    // Work done under TEACHER, which names both teachers after the move.
    await setDoc(doc(db, 'grades/S_MOVED/evidenceEvents/named'), { eventKey: 'named', occurredAt: 2, authorizedTeacherEmails: [TEACHER, OTHER] });
  });
});

after(async () => { await env?.cleanup(); });

test('the current teacher lists the whole history the screens ask for, and an empty one', async () => {
  const listed = await assertSucceeds(history(teacher(), 'S_A'));
  assert.equal(listed.size, 300);
  assert.ok(listed.docs.some((entry) => !entry.data().authorizedTeacherEmails), 'assignment answers are among them');
  assert.equal((await assertSucceeds(history(teacher(), 'S_NEW'))).size, 0);
});

test('a student who changed teacher is listed for the new teacher, and refused the former one', async () => {
  assert.equal((await assertSucceeds(history(otherTeacher(), 'S_MOVED'))).size, 2);
  await assertFails(history(teacher(), 'S_MOVED'));
  await assertFails(getDoc(doc(teacher(), 'grades/S_MOVED/evidenceEvents/ev-1')));
  // Policy, unchanged: the teacher the work happened under reads the event that names them.
  await assertSucceeds(getDoc(doc(teacher(), 'grades/S_MOVED/evidenceEvents/named')));
});

test('a teacher with no class in common, another student and a visitor are refused', async () => {
  const refused = [
    otherTeacher(),
    as('uid-tx', { role: 'teacher', email: TEACHER, email_verified: false }),
    as('uid-ty', { role: 'teacher' }),
    as('uid-tz', { email: TEACHER }),
    student('S_MOVED'),
    env.unauthenticatedContext().firestore(),
  ];
  for (const db of refused) {
    for (const id of ['S_A', 'S_NEW']) {
      // eslint-disable-next-line no-await-in-loop
      await assertFails(history(db, id));
    }
    // eslint-disable-next-line no-await-in-loop
    await assertFails(getDoc(doc(db, 'grades/S_A/evidenceEvents/ev-1')));
  }
});

test('a student with no teacher, and an id with no roster row, are read by no teacher', async () => {
  for (const db of [teacher(), as('uid-ty', { role: 'teacher' })]) {
    for (const id of ['S_NONE', 'S_GONE']) {
      // eslint-disable-next-line no-await-in-loop
      await assertFails(history(db, id));
    }
  }
});

test('evidence stays the server\'s to write, and the student still reads their own', async () => {
  await assertFails(setDoc(doc(teacher(), 'grades/S_A/evidenceEvents/forged'), { eventKey: 'forged', occurredAt: 1 }));
  await assertFails(deleteDoc(doc(teacher(), 'grades/S_A/evidenceEvents/ev-1')));
  await assertSucceeds(history(student(), 'S_A'));
});
