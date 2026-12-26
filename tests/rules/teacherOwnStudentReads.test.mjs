import assert from 'node:assert/strict';
import test, { after, before } from 'node:test';
import { readFile } from 'node:fs/promises';
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { collection, deleteDoc, doc, getDoc, getDocs, query, setDoc, updateDoc, where } from 'firebase/firestore';

import { buildScratchpadWrites } from '../../src/platform/student/scratchpadPages.js';

// A student's CURRENT teacher (the roster row's assignedTeacherEmail) reads the
// student's scratchpads, mastery profile, weekly history and retention schedule
// AS THE APP AND THE SERVER WRITE THEM: a scratchpad and a retention schedule
// carry no `authorizedTeacherEmails`, and a new student has no document at all.
// Suites that seed that list by hand cannot see a refusal of those
// (docs/handoffs/lanes/review-rules-reads.md, findings 1 and 3).
//
// Nobody else gains anything: a teacher of another class, the teacher the
// student has left, another student and a visitor stay refused, written or not.
//
// Synthetic identities only. Own projectId: suites share one emulator.

const TEACHER = 'teacher.a@example.test';
const OTHER = 'teacher.b@example.test';
const DISTRICT = 'district-a';
let env;
const as = (uid, claims) => env.authenticatedContext(uid, { district: DISTRICT, ...claims }).firestore();
const teacher = () => as('uid-ta', { role: 'teacher', email: TEACHER });
const otherTeacher = () => as('uid-tb', { role: 'teacher', email: OTHER });
const student = (id = 'S_A') => as(`uid-${id}`, { role: 'student', studentId: id });

const scratchpad = (id, question = 0) => `grades/${id}/scratchpads/as1__question_${question}`;
/** Every record of a student these rules cover: written, and (question 5, or a new student) never written. */
const recordsOf = (id) => [
  scratchpad(id), scratchpad(id, 5),
  `studentMasteryProfiles/${id}`, `studentMasteryHistory/${id}`, `studentRetentionSchedules/${id}`,
];
const each = async (paths, check) => {
  for (const path of paths) {
    // eslint-disable-next-line no-await-in-loop
    await check(path);
  }
};

before(async () => {
  env = await initializeTestEnvironment({
    projectId: 'mathmaster-teacher-own-student-reads',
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
    // S_MOVED was TEACHER's and is now OTHER's; S_NONE has no teacher; S_NEW has no records yet.
    await setDoc(doc(db, 'grades/S_A'), roster);
    await setDoc(doc(db, 'grades/S_NEW'), roster);
    await setDoc(doc(db, 'grades/S_MOVED'), { ...roster, classId: 'class-b', assignedTeacherEmail: OTHER });
    await setDoc(doc(db, 'grades/S_NONE'), { classPeriod: 'Period 1', status: 'active', district: DISTRICT });
    for (const id of ['S_A', 'S_MOVED', 'S_NONE']) {
      // The access list an assignment answer leaves on both (finding 2), and a
      // retention check's own fields (functions/mathPathFunctions.js).
      /* eslint-disable no-await-in-loop */
      await setDoc(doc(db, `studentMasteryProfiles/${id}`), { studentId: id, profiles: {}, authorizedTeacherEmails: [], district: DISTRICT });
      await setDoc(doc(db, `studentMasteryHistory/${id}`), { studentId: id, weeks: {}, authorizedTeacherEmails: [], district: DISTRICT });
      await setDoc(doc(db, `studentRetentionSchedules/${id}`), { schedules: {}, updatedAt: 1, district: DISTRICT });
      /* eslint-enable no-await-in-loop */
    }
  });
  // Saved by the student, through the rules, exactly as the app saves it.
  const { writes } = buildScratchpadWrites({ baseId: 'as1__question_0', pages: ['data:image/webp;base64,AA'], metadata: { assignmentId: 'as1' } });
  for (const id of ['S_A', 'S_MOVED', 'S_NONE']) {
    const db = student(id);
    // eslint-disable-next-line no-await-in-loop
    await Promise.all(writes.map((entry) => assertSucceeds(setDoc(doc(db, `grades/${id}/scratchpads`, entry.docId), entry.data))));
  }
});

after(async () => { await env?.cleanup(); });

test('the current teacher reads every one of them, written or not', async () => {
  const db = teacher();
  await each([...recordsOf('S_A'), ...recordsOf('S_NEW')], (path) => assertSucceeds(getDoc(doc(db, path))));
});

test('a student who changed teacher is read by the new teacher, and no longer by the former one', async () => {
  await each(recordsOf('S_MOVED'), async (path) => {
    await assertSucceeds(getDoc(doc(otherTeacher(), path)));
    await assertFails(getDoc(doc(teacher(), path)));
  });
});

test('a former teacher a record itself names still reads that record, and only that one', async () => {
  // Policy, unchanged (functions/shared/authorizationContext.mjs): the teacher
  // the work happened under stays on its list.
  const named = 'grades/S_MOVED/scratchpads/kept__question_0';
  await env.withSecurityRulesDisabled((context) => setDoc(doc(context.firestore(), named), { dataUrl: 'data:,x', authorizedTeacherEmails: [TEACHER, OTHER] }));
  await assertSucceeds(getDoc(doc(teacher(), named)));
  await assertFails(getDoc(doc(teacher(), scratchpad('S_MOVED'))));
});

test('the TEKS dashboard still lists the records that name the teacher, and only by its own query', async () => {
  // src/platform/mastery/teacherServerMasteryReads.js: a list cannot look up each student's roster row, so it goes by the record's own list.
  const profile = 'studentMasteryProfiles/S_LISTED';
  await env.withSecurityRulesDisabled((context) => setDoc(doc(context.firestore(), profile), { studentId: 'S_LISTED', profiles: {}, authorizedTeacherEmails: [TEACHER], district: DISTRICT }));
  const listed = (db, email) => getDocs(query(collection(db, 'studentMasteryProfiles'), where('authorizedTeacherEmails', 'array-contains', email)));
  const { docs } = await assertSucceeds(listed(teacher(), TEACHER));
  assert.deepEqual(docs.map((entry) => entry.id), ['S_LISTED']);
  await assertFails(listed(otherTeacher(), TEACHER));
  await assertFails(getDocs(collection(teacher(), 'studentMasteryProfiles')));
  await env.withSecurityRulesDisabled((context) => deleteDoc(doc(context.firestore(), profile)));
});

test('a teacher with no class in common, another student and a visitor are refused every one of them', async () => {
  const refused = [
    otherTeacher(),
    // The teacher's own address, unverified, is nobody's; nor is a teacher sign-in with no address.
    as('uid-tx', { role: 'teacher', email: TEACHER, email_verified: false }),
    as('uid-ty', { role: 'teacher' }),
    // The address without the role.
    as('uid-tz', { email: TEACHER }),
    student('S_MOVED'),
    env.unauthenticatedContext().firestore(),
  ];
  for (const db of refused) {
    // eslint-disable-next-line no-await-in-loop
    await each([...recordsOf('S_A'), ...recordsOf('S_NEW')], (path) => assertFails(getDoc(doc(db, path))));
  }
});

test('a student with no teacher, and an id with no roster row, are read by no teacher', async () => {
  for (const db of [teacher(), as('uid-ty', { role: 'teacher' })]) {
    // eslint-disable-next-line no-await-in-loop
    await each([...recordsOf('S_NONE'), ...recordsOf('S_GONE')], (path) => assertFails(getDoc(doc(db, path))));
  }
});

test('reading is all the teacher gains, and the student still reads their own', async () => {
  const db = teacher();
  await assertFails(updateDoc(doc(db, scratchpad('S_A')), { dataUrl: 'data:,changed' }));
  await assertFails(setDoc(doc(db, scratchpad('S_A', 5)), { dataUrl: 'data:,new' }));
  await each([`studentMasteryProfiles/S_A`, `studentMasteryHistory/S_A`, `studentRetentionSchedules/S_A`], (path) => assertFails(setDoc(doc(db, path), { updatedAt: 2 }, { merge: true })));
  await each(recordsOf('S_A'), (path) => assertSucceeds(getDoc(doc(student(), path))));
});
