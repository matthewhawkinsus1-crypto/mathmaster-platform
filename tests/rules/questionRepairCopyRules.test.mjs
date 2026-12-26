import assert from 'node:assert/strict';
import test, { after, before } from 'node:test';
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { readFile } from 'node:fs/promises';
import {
  collection, collectionGroup, deleteDoc, doc, getDoc, getDocs, query, setDoc, setLogLevel, updateDoc, where,
} from 'firebase/firestore';

// The copy of what a question repair emptied (grades/{student}/questionRepairCopies/{event}, written by
// repairCollapsedQuestions) is the server's alone. The rules name no such collection, so they open nothing of
// it: this proves that, through the real Security Rules in the Firestore emulator (`npm run test:rules`), with
// the district switch absent (today), off and on, for every kind of person and every operation.
// Synthetic identities only. Own projectIds.

const PROJECT = 'mathmaster-question-repair-copies';
const TEACHER = 'qrc.teacher@example.org';
const OTHER_TEACHER = 'qrc.other@example.org';
const COPY = 'grades/QRC_STUDENT/questionRepairCopies/event-1';
// The district switch (platformFlags/districtTenancy): no document as today, off, and on. With it on, every sign-in
// names the lesson's own district and its records are stamped, so nothing here is refused for the district alone.
const SWITCH = [['switch absent', undefined], ['switch off', false], ['switch on', true]];
const DISTRICT = 'district-a';
let envs = [];

const contexts = (env, inDistrict) => ({
  'the student\'s teacher': () => env.authenticatedContext('uid-qrc-t', { role: 'teacher', email: TEACHER, email_verified: true, ...inDistrict }).firestore(),
  'another teacher': () => env.authenticatedContext('uid-qrc-o', { role: 'teacher', email: OTHER_TEACHER, email_verified: true, ...inDistrict }).firestore(),
  'the student': () => env.authenticatedContext('uid-qrc-s', { role: 'student', studentId: 'QRC_STUDENT', ...inDistrict }).firestore(),
  'a classmate': () => env.authenticatedContext('uid-qrc-s2', { role: 'student', studentId: 'QRC_CLASSMATE', ...inDistrict }).firestore(),
  'the root administrator': () => env.authenticatedContext('uid-qrc-root', { role: 'teacher', admin: true, rootAdmin: true, email: 'root.admin@example.test', email_verified: true, ...inDistrict }).firestore(),
  'a district administrator': () => env.authenticatedContext('uid-qrc-da', { role: 'teacher', districtAdmin: true, email: 'qrc.district@example.org', email_verified: true, ...inDistrict }).firestore(),
  'nobody signed in': () => env.unauthenticatedContext().firestore(),
});

const copy = () => ({
  studentId: 'QRC_STUDENT', assignmentId: 'lesson-1', eventId: 'event-1', repairedAt: '2026-12-20T15:00:00.000Z', byUid: 'uid-qrc-t',
  questions: { 1: { status: 'incorrect', attemptCount: 3, questionDetails: 'y = x' } }, classworkSummary: null,
});

before(async () => {
  setLogLevel('silent');
  const [host, port] = (process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8181').split(':');
  for (const [index, [name, enforced]] of SWITCH.entries()) {
    const inDistrict = enforced ? { district: DISTRICT } : {};
    // eslint-disable-next-line no-await-in-loop
    const env = await initializeTestEnvironment({
      projectId: `${PROJECT}-${index}`,
      firestore: { rules: await readFile(new URL('../../firestore.rules', import.meta.url), 'utf8'), host, port: Number(port) },
    });
    // eslint-disable-next-line no-await-in-loop
    await env.clearFirestore();
    // eslint-disable-next-line no-await-in-loop
    await env.withSecurityRulesDisabled(async (context) => {
      const db = context.firestore();
      if (enforced !== undefined) await setDoc(doc(db, 'platformFlags/districtTenancy'), { enforced });
      await setDoc(doc(db, 'classes/qrc-class'), { teacherOfRecord: TEACHER, status: 'active', ...inDistrict });
      await setDoc(doc(db, 'grades/QRC_STUDENT'), { classId: 'qrc-class', classPeriod: 'Period 1', assignedTeacherEmail: TEACHER, status: 'active', gradesByAssignment: {}, ...inDistrict });
      await setDoc(doc(db, COPY), copy());
    });
    envs.push({ name, env, as: contexts(env, inDistrict) });
  }
});

after(async () => { await Promise.all(envs.map(({ env }) => env.cleanup())); envs = []; });

test('the fixture is a real one: the student\'s teacher reads the student\'s record itself', async () => {
  for (const { name, as } of envs) {
    await assertSucceeds(getDoc(doc(as['the student\'s teacher'](), 'grades/QRC_STUDENT')), name);
  }
});

test('no browser reads a copy, by its id, by listing a student\'s copies, or across students', async () => {
  for (const { name, as } of envs) {
    for (const [who, db] of Object.entries(as)) {
      await assertFails(getDoc(doc(db(), COPY)), `${name}: ${who} reads it`);
      await assertFails(getDocs(collection(db(), 'grades/QRC_STUDENT/questionRepairCopies')), `${name}: ${who} lists them`);
      await assertFails(getDocs(query(collection(db(), 'grades/QRC_STUDENT/questionRepairCopies'), where('assignmentId', '==', 'lesson-1'))), `${name}: ${who} lists them for one lesson`);
      await assertFails(getDocs(query(collectionGroup(db(), 'questionRepairCopies'), where('studentId', '==', 'QRC_STUDENT'))), `${name}: ${who} lists them across students`);
    }
  }
});

test('no browser writes one: not a new copy, not a change, not a removal', async () => {
  for (const { name, env, as } of envs) {
    for (const [who, db] of Object.entries(as)) {
      await assertFails(setDoc(doc(db(), 'grades/QRC_STUDENT/questionRepairCopies/forged'), copy()), `${name}: ${who} makes one`);
      await assertFails(setDoc(doc(db(), COPY), copy()), `${name}: ${who} writes over it`);
      await assertFails(updateDoc(doc(db(), COPY), { questions: {} }), `${name}: ${who} changes it`);
      await assertFails(deleteDoc(doc(db(), COPY)), `${name}: ${who} removes it`);
    }
    // And it is still as the server wrote it.
    await env.withSecurityRulesDisabled(async (context) => {
      const stored = (await getDoc(doc(context.firestore(), COPY))).data();
      assert.deepEqual(stored, copy(), `${name}: the copy was changed`);
      assert.equal((await getDoc(doc(context.firestore(), 'grades/QRC_STUDENT/questionRepairCopies/forged'))).exists(), false, `${name}: a forged copy was stored`);
    });
  }
});
