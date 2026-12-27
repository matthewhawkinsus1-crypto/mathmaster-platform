import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { collection, doc, getDoc, getDocs, limit, orderBy, query, setDoc, setLogLevel, updateDoc } from 'firebase/firestore';

// WHAT A STUDENT'S CURRENT TEACHER READS BY THE ROSTER ROW, AND THE DISTRICT
// SWITCH, through the real Security Rules in the Firestore emulator.
//
// Six kinds of record open to the teacher the roster row names, though the
// record itself names nobody (teacherOwnStudentReads, teacherEvidenceHistoryReads
// and heldResultsRules hold that with the switch absent). The isolation matrix
// cannot see that way in: its records name their teacher, so another branch of
// the same rule decides them. Here the records name nobody, so the roster row
// alone decides, and it is asked with the switch absent, off and on:
//
//   - the current teacher reads every one, in every state of the switch;
//   - the same sign-in carrying another district's label, or none, reads them
//     only while the switch is off;
//   - a roster row that names a teacher but stands in another district opens
//     nothing to them once the switch is on;
//   - an assignment is changed by a teacher of one of its classes only in
//     their own district, once the switch is on.
//
// Synthetic identities only. Own projectIds: rules suites run in parallel
// against one emulator.

const PROJECT = 'mathmaster-current-teacher-by-district';
const TEACHER = 'teacher.a@example.test';
const OTHER = 'teacher.b@example.test';
const A = 'district-a';
const B = 'district-b';
const STATES = [['absent', undefined], ['off', false], ['on', true]];
const UNDER_THE_ROSTER_ROW = ['scratchpads', 'evidenceEvents', 'heldEvidenceEvents'];
const BESIDE_IT = ['studentMasteryProfiles', 'studentMasteryHistory', 'studentRetentionSchedules'];

const recordsOf = (id) => [...UNDER_THE_ROSTER_ROW.map((name) => `grades/${id}/${name}/one`), ...BESIDE_IT.map((name) => `${name}/${id}`)];
const history = (db, id, name) => getDocs(query(collection(db, `grades/${id}/${name}`), orderBy('occurredAt', 'desc'), limit(300)));
const outcome = async (request) => {
  try {
    await request;
    return 'allowed';
  } catch (error) {
    if (error?.code === 'permission-denied') return 'refused';
    throw error;
  }
};

const envs = new Map();
const signIn = (state, claims) => envs.get(state).authenticatedContext(`uid-${claims.email}`, { role: 'teacher', email_verified: true, ...claims }).firestore();

before(async () => {
  setLogLevel('silent');
  const [host, port] = (process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8181').split(':');
  const rules = await readFile(new URL('../../firestore.rules', import.meta.url), 'utf8');
  await Promise.all(STATES.map(async ([state, enforced]) => {
    const env = await initializeTestEnvironment({ projectId: `${PROJECT}-${state}`, firestore: { rules, host, port: Number(port) } });
    envs.set(state, env);
    await env.clearFirestore();
    await env.withSecurityRulesDisabled(async (context) => {
      const db = context.firestore();
      const put = (path, data) => setDoc(doc(db, path), data);
      if (enforced !== undefined) await put('platformFlags/districtTenancy', { enforced });
      await put('classes/class-a', { teacherOfRecord: TEACHER, status: 'active', district: A });
      await put('assignments/lesson-a', { title: 'Lines', assignedClassIds: ['class-a'], district: A });
      // S_A is district A's; S_ELSEWHERE's row names the same teacher but is district B's.
      for (const [id, district] of [['S_A', A], ['S_ELSEWHERE', B]]) {
        /* eslint-disable no-await-in-loop */
        await put(`grades/${id}`, { classId: 'class-a', assignedTeacherEmail: TEACHER, status: 'active', district });
        for (const name of UNDER_THE_ROSTER_ROW) await put(`grades/${id}/${name}/one`, { studentId: id, occurredAt: 1 });
        for (const name of BESIDE_IT) await put(`${name}/${id}`, { studentId: id, district });
        /* eslint-enable no-await-in-loop */
      }
    });
  }));
});

after(async () => { await Promise.all([...envs.values()].map((env) => env.cleanup())); });

/** Every read of one student's six records by one sign-in, as { path: outcome }. */
const readAll = async (db, id) => Object.fromEntries([
  ...await Promise.all(recordsOf(id).map(async (path) => [path, await outcome(getDoc(doc(db, path)))])),
  ...await Promise.all(['evidenceEvents', 'heldEvidenceEvents'].map(async (name) => [`${name}, listed`, await outcome(history(db, id, name))])),
]);
const everyOne = (reads, value) => Object.fromEntries(Object.keys(reads).map((key) => [key, value]));

for (const [state, enforced] of STATES) {
  test(`switch ${state}: the current teacher reads every record the roster row opens`, async () => {
    const reads = await readAll(signIn(state, { email: TEACHER, district: A }), 'S_A');
    assert.equal(Object.keys(reads).length, 8);
    assert.deepEqual(reads, everyOne(reads, 'allowed'));
  });

  test(`switch ${state}: the same sign-in with another district's label, or none, is ${enforced ? 'refused every one' : 'decided as before the switch existed'}`, async () => {
    for (const claims of [{ email: TEACHER, district: B }, { email: TEACHER }]) {
      const reads = await readAll(signIn(state, claims), 'S_A');
      assert.deepEqual(reads, everyOne(reads, enforced ? 'refused' : 'allowed'), JSON.stringify(claims));
    }
  });

  test(`switch ${state}: a roster row in another district opens ${enforced ? 'nothing to the teacher it names' : 'what it opened before'}`, async () => {
    const reads = await readAll(signIn(state, { email: TEACHER, district: A }), 'S_ELSEWHERE');
    assert.deepEqual(reads, everyOne(reads, enforced ? 'refused' : 'allowed'));
  });

  test(`switch ${state}: a teacher the row does not name reads none, whatever their district`, async () => {
    for (const district of [A, B]) {
      const reads = await readAll(signIn(state, { email: OTHER, district }), 'S_A');
      assert.deepEqual(reads, everyOne(reads, 'refused'), district);
    }
  });

  test(`switch ${state}: a lesson is changed by the teacher of its class${enforced ? ', in their own district only' : ''}`, async () => {
    const change = (claims, title) => outcome(updateDoc(doc(signIn(state, claims), 'assignments/lesson-a'), { title }));
    assert.equal(await change({ email: OTHER, district: A }, 'theirs'), 'refused');
    assert.equal(await change({ email: TEACHER, district: B }, 'elsewhere'), enforced ? 'refused' : 'allowed');
    assert.equal(await change({ email: TEACHER, district: A }, 'own'), 'allowed');
  });
}
