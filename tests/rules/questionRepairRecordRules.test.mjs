import test, { after, before } from 'node:test';
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { readFile } from 'node:fs/promises';
import { arrayUnion, deleteField, doc, setDoc, setLogLevel, updateDoc } from 'firebase/firestore';

// The record of a question repair on a lesson (`questionRepairs`, written by repairCollapsedQuestions) is the
// server's: who ran a repair, when, and for how many students. Through the real Security Rules in the Firestore
// emulator (`npm run test:rules`), with the district switch absent (today), off and on:
//   1. no teacher's browser adds to it, changes it or drops it on an existing lesson, the lesson's own teacher
//      included; nor does a student's;
//   2. the lesson's ordinary edits still save while the record is on it;
//   3. the root administrator's browser may, as for every other server-kept field of a lesson (stated, not new).
// Synthetic identities only. Own projectIds.

const PROJECT = 'mathmaster-question-repair-record';
const TEACHER = 'qrr.teacher@example.org';
const COLLEAGUE = 'qrr.colleague@example.org';
const LESSON = 'assignments/qrr-lesson';
const RECORD = { eventId: 'event-1', at: '2026-12-20T15:00:00.000Z', byUid: 'uid-qrr-c', sourceAssignmentId: 'qrr-source', questionIds: ['g1'], questionIndices: [1], students: 3 };
// The district switch (platformFlags/districtTenancy): no document as today, off, and on. With it on, every sign-in
// names the lesson's own district and its records are stamped, so nothing here is refused for the district alone.
const SWITCH = [['switch absent', undefined], ['switch off', false], ['switch on', true]];
const DISTRICT = 'district-a';
let envs = [];

const contexts = (env, inDistrict) => ({
  teacher: () => env.authenticatedContext('uid-qrr-t', { role: 'teacher', email: TEACHER, email_verified: true, ...inDistrict }).firestore(),
  colleague: () => env.authenticatedContext('uid-qrr-c', { role: 'teacher', email: COLLEAGUE, email_verified: true, ...inDistrict }).firestore(),
  student: () => env.authenticatedContext('uid-qrr-s', { role: 'student', studentId: 'QRR_STUDENT', ...inDistrict }).firestore(),
  root: () => env.authenticatedContext('uid-qrr-root', { role: 'teacher', admin: true, rootAdmin: true, email: 'root.admin@example.test', email_verified: true, ...inDistrict }).firestore(),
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
    envs.push({ name, env, seed: (lesson) => seed(env, { enforced, inDistrict, lesson }), as: contexts(env, inDistrict) });
  }
});

after(async () => { await Promise.all(envs.map(({ env }) => env.cleanup())); envs = []; });

const seed = async (env, { enforced, inDistrict, lesson = {} }) => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();
    if (enforced !== undefined) await setDoc(doc(db, 'platformFlags/districtTenancy'), { enforced });
    await setDoc(doc(db, 'classes/qrr-class-a'), { teacherOfRecord: TEACHER, status: 'active', ...inDistrict });
    await setDoc(doc(db, 'classes/qrr-class-b'), { teacherOfRecord: COLLEAGUE, status: 'active', ...inDistrict });
    await setDoc(doc(db, 'grades/QRR_STUDENT'), { classId: 'qrr-class-a', classPeriod: 'Period 1', assignedTeacherEmail: TEACHER, ...inDistrict });
    await setDoc(doc(db, LESSON), { schemaVersion: 5, title: 'Lines', assignedClassIds: ['qrr-class-a', 'qrr-class-b'], sections: [], questionRepairs: [RECORD], ...inDistrict, ...lesson });
  });
};

test('no teacher\'s browser adds to the record of repairs, changes it or drops it; nor does a student\'s', async () => {
  for (const { name, as, seed: reseed } of envs) {
    await reseed();
    for (const [who, db] of [['the lesson\'s first teacher', as.teacher], ['its other teacher', as.colleague], ['a student', as.student]]) {
      await assertFails(updateDoc(doc(db(), LESSON), { questionRepairs: arrayUnion({ ...RECORD, eventId: 'forged' }) }), `${name}: ${who} adds an entry`);
      await assertFails(updateDoc(doc(db(), LESSON), { questionRepairs: [{ ...RECORD, byUid: 'someone-else' }] }), `${name}: ${who} changes who ran it`);
      await assertFails(updateDoc(doc(db(), LESSON), { questionRepairs: [] }), `${name}: ${who} empties it`);
      await assertFails(updateDoc(doc(db(), LESSON), { questionRepairs: deleteField() }), `${name}: ${who} drops it`);
      await assertFails(updateDoc(doc(db(), LESSON), { title: 'Renamed', questionRepairs: deleteField() }), `${name}: ${who} drops it beside an ordinary edit`);
    }
  }
});

test('a lesson with no record yet: no teacher\'s browser starts one', async () => {
  for (const { name, env, as, seed: reseed } of envs) {
    await reseed();
    await env.withSecurityRulesDisabled(async (context) => { await updateDoc(doc(context.firestore(), LESSON), { questionRepairs: deleteField() }); });
    await assertFails(updateDoc(doc(as.teacher(), LESSON), { questionRepairs: [RECORD] }), `${name}: the teacher writes a first entry`);
    await assertFails(updateDoc(doc(as.colleague(), LESSON), { questionRepairs: arrayUnion(RECORD) }), `${name}: the other teacher writes a first entry`);
  }
});

test('the lesson\'s ordinary edits still save while the record is on it', async () => {
  for (const { name, as, seed: reseed } of envs) {
    await reseed();
    await assertSucceeds(updateDoc(doc(as.teacher(), LESSON), { title: 'Lines (renamed)' }), `${name}: a rename by the first teacher`);
    await assertSucceeds(updateDoc(doc(as.colleague(), LESSON), { dueAt: '2027-01-15T00:00:00.000Z' }), `${name}: a date by the other teacher`);
    // A save that carries the record unchanged is an ordinary save.
    await assertSucceeds(updateDoc(doc(as.teacher(), LESSON), { title: 'Lines', questionRepairs: [RECORD] }), `${name}: a save carrying the record as it is`);
  }
});

test('the root administrator\'s browser may change it, as it may every other server-kept field of a lesson', async () => {
  for (const { name, as, seed: reseed } of envs) {
    await reseed();
    await assertSucceeds(updateDoc(doc(as.root(), LESSON), { questionRepairs: [] }), `${name}: the root administrator`);
  }
});
