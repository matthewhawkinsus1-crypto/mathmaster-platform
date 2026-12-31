import test, { after, before } from 'node:test';
import { readFile } from 'node:fs/promises';
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { deleteField, doc, setDoc, setLogLevel, updateDoc } from 'firebase/firestore';

// WHEN A STUDENT JOINED THEIR CLASS IS THE SERVER'S (decision 65; F2 of
// docs/plans/2026-12-11-my-path-journey.md). A student who joined a class
// during a week is not graded for that week, so `classJoinedAt` on the roster
// row decides a grade. Only the server writes it (functions/shared/
// classModel.mjs classJoinFields), with classId. No browser writes it today;
// these rules hold that: rosterAuthorizationUnchanged() keeps it on every
// update, the root administrator's included, and a browser's create of a
// roster row may not carry it. In firestore.rules and the district draft alike.
//
// Synthetic identities only. Its own projectId: rules suites run in parallel
// against one emulator.

const PROJECT = 'mathmaster-class-joined-at-rules';
const TEACHER = 'teacher.a@example.test';
let envs = [];

const contexts = (env) => ({
  teacher: () => env.authenticatedContext('uid-ta', { role: 'teacher', email: TEACHER }).firestore(),
  root: () => env.authenticatedContext('uid-root', { role: 'teacher', admin: true, rootAdmin: true, email: 'root.admin@example.test' }).firestore(),
  student: () => env.authenticatedContext('uid-sa', { role: 'student', studentId: 'S_A' }).firestore(),
});

const JOINED = 1764600000000;
const row = (extra = {}) => ({
  classId: 'class-a', classPeriod: 'Period 1', assignedTeacherEmail: TEACHER, status: 'active', gradesByAssignment: {}, ...extra,
});

before(async () => {
  setLogLevel('silent');
  const [host, port] = (process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8181').split(':');
  for (const [name, file] of [['today', '../../firestore.rules'], ['draft', '../../firestore.rules.district-draft']]) {
    // eslint-disable-next-line no-await-in-loop
    const env = await initializeTestEnvironment({
      projectId: `${PROJECT}-${name}`,
      firestore: { rules: await readFile(new URL(file, import.meta.url), 'utf8'), host, port: Number(port) },
    });
    envs.push({ name, env, as: contexts(env) });
  }
});

after(async () => { await Promise.all(envs.map(({ env }) => env.cleanup())); envs = []; });

const seed = (env, data) => env.withSecurityRulesDisabled(async (context) => {
  await setDoc(doc(context.firestore(), 'grades/S_A'), data);
});

test('no browser changes when a student joined their class: the teacher, the root administrator and the student are refused', async () => {
  for (const { name, env, as } of envs) {
    await env.clearFirestore();
    await seed(env, row({ classJoinedAt: JOINED }));
    for (const [who, db] of [['teacher', as.teacher], ['root administrator', as.root], ['student', as.student]]) {
      await assertFails(updateDoc(doc(db(), 'grades/S_A'), { classJoinedAt: JOINED + 1 }), `${name}: ${who} changes it`);
      await assertFails(updateDoc(doc(db(), 'grades/S_A'), { classJoinedAt: deleteField() }), `${name}: ${who} removes it`);
    }
    // The teacher's ordinary edit of the row still goes through.
    await assertSucceeds(updateDoc(doc(as.teacher(), 'grades/S_A'), { teacherNoteMarker: 'kept' }));
  }
});

test('no browser adds it to a row that has none (every row before 2026-12-12)', async () => {
  for (const { name, env, as } of envs) {
    await env.clearFirestore();
    await seed(env, row());
    await assertFails(updateDoc(doc(as.teacher(), 'grades/S_A'), { classJoinedAt: JOINED }), `${name}: teacher`);
    await assertFails(updateDoc(doc(as.root(), 'grades/S_A'), { classJoinedAt: JOINED }), `${name}: root administrator`);
  }
});

test('a browser\'s create of a roster row may not carry it; the same create without it is allowed, as today', async () => {
  for (const { name, env, as } of envs) {
    await env.clearFirestore();
    await assertFails(setDoc(doc(as.teacher(), 'grades/S_NEW'), row({ classJoinedAt: JOINED })), `${name}: carries it`);
    await assertSucceeds(setDoc(doc(as.teacher(), 'grades/S_NEW'), row()), `${name}: without it`);
  }
});
