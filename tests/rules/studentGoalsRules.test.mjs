import test, { after, before } from 'node:test';
import { readFile } from 'node:fs/promises';
import { assertFails, initializeTestEnvironment } from '@firebase/rules-unit-testing';
import {
  collection, collectionGroup, deleteDoc, doc, getDoc, getDocs, query, setDoc, updateDoc, where,
} from 'firebase/firestore';

// studentGoals, studentGoalCheckIns and studentGoalWords — a student's goal, its weekly look-backs and
// their own words on it (the goal-setting design, 5.6; the owner's Q48) — through the real Security
// Rules in the Firestore emulator, for BOTH rules files: firestore.rules as deployed today, and
// firestore.rules.district-draft with its district switch off and on.
//
// Read and written only by the studentGoals functions (Admin SDK). Proven here: NO browser of any
// role gets, lists, creates, updates or deletes any of the three, the student the record is about and
// their own teacher of record included, the root administrator and a district administrator too.
// That the block for each is there at all (the files' catch-all would refuse the same requests) is
// tests/platform/studentGoalsRulesBlocks.test.mjs.
//
// Synthetic identities only. Own projectIds: rules suites run in parallel.

const HERE = 'district-a';
const TEACHER_A = 'teacher.a@example.test';
const TEACHER_B = 'teacher.b@example.test';
const ROOT = 'root.admin@example.test';

const RECORDS = Object.freeze({
  'studentGoals': { id: 'goal-1', data: { studentId: 'S_A', classId: 'class-a', standard: '8.5I', status: 'active', authorizedTeacherEmails: [TEACHER_A], district: HERE } },
  'studentGoalCheckIns': { id: 'goal-1__2027-01-11', data: { goalId: 'goal-1', studentId: 'S_A', classId: 'class-a', weekKey: '2027-01-11', authorizedTeacherEmails: [TEACHER_A], district: HERE } },
  'studentGoalWords': { id: 'goal-1', data: { goalId: 'goal-1', studentId: 'S_A', classId: 'class-a', text: 'I want to stop guessing b.', authorizedTeacherEmails: [TEACHER_A], district: HERE } },
});

const PEOPLE = Object.freeze({
  'the student the record is about': { uid: 'uid-S_A', claims: { role: 'student', studentId: 'S_A', district: HERE } },
  'their teacher of record': { uid: 'uid-ta', claims: { role: 'teacher', email: TEACHER_A, district: HERE } },
  'another teacher': { uid: 'uid-tb', claims: { role: 'teacher', email: TEACHER_B, district: HERE } },
  'the root administrator': { uid: 'uid-root', claims: { role: 'teacher', admin: true, rootAdmin: true, email: ROOT } },
  'a district administrator': { uid: 'uid-da', claims: { districtAdmin: true, district: HERE, email: 'district.admin@example.test' } },
  'someone signed out': null,
});

const FILES = Object.freeze([
  { file: 'firestore.rules', projectId: 'mathmaster-student-goals-rules', enforced: [false] },
  { file: 'firestore.rules.district-draft', projectId: 'mathmaster-student-goals-rules-draft', enforced: [false, true] },
]);

const envs = new Map();

before(async () => {
  for (const { file, projectId } of FILES) {
    // eslint-disable-next-line no-await-in-loop
    const env = await initializeTestEnvironment({
      projectId,
      firestore: { rules: await readFile(new URL(`../../${file}`, import.meta.url), 'utf8'), host: '127.0.0.1', port: 8181 },
    });
    // eslint-disable-next-line no-await-in-loop
    await env.clearFirestore();
    // eslint-disable-next-line no-await-in-loop
    await env.withSecurityRulesDisabled(async (context) => {
      const db = context.firestore();
      await setDoc(doc(db, 'grades/S_A'), { classId: 'class-a', assignedTeacherEmail: TEACHER_A, status: 'active', district: HERE });
      await setDoc(doc(db, 'classes/class-a'), { name: 'Algebra 1', teacherOfRecord: TEACHER_A, status: 'active', district: HERE });
      for (const [name, { id, data }] of Object.entries(RECORDS)) await setDoc(doc(db, `${name}/${id}`), data);
    });
    envs.set(file, env);
  }
});

after(async () => { for (const env of envs.values()) await env.cleanup(); }); // eslint-disable-line no-await-in-loop

const dbFor = (env, person) => (person ? env.authenticatedContext(person.uid, person.claims) : env.unauthenticatedContext()).firestore();

const setEnforced = async (env, enforced) => env.withSecurityRulesDisabled(async (context) => {
  const flag = doc(context.firestore(), 'platformFlags/districtTenancy');
  if (enforced) await setDoc(flag, { enforced: true });
  else await deleteDoc(flag);
});

for (const { file, enforced: switchStates } of FILES) {
  for (const enforced of switchStates) {
    const label = file === 'firestore.rules' ? file : `${file}, district switch ${enforced ? 'on' : 'off'}`;
    test(`${label}: no browser reads, lists or writes a goal, a look-back or a student's own words`, async () => {
      const env = envs.get(file);
      await setEnforced(env, enforced);
      for (const [name, { id, data }] of Object.entries(RECORDS)) {
        for (const [who, person] of Object.entries(PEOPLE)) {
          const db = dbFor(env, person);
          const at = doc(db, `${name}/${id}`);
          const why = `${name}: ${who}`;
          /* eslint-disable no-await-in-loop */
          await assertFails(getDoc(at)).catch((error) => { throw new Error(`${why} could get: ${error.message}`); });
          await assertFails(getDocs(query(collection(db, name), where('studentId', '==', 'S_A')))).catch((error) => { throw new Error(`${why} could list their own: ${error.message}`); });
          await assertFails(getDocs(query(collection(db, name), where('district', '==', HERE)))).catch((error) => { throw new Error(`${why} could list the district's: ${error.message}`); });
          // A query across every collection of that name, at any depth (S1, the integrator's audit).
          await assertFails(getDocs(query(collectionGroup(db, name), where('studentId', '==', 'S_A')))).catch((error) => { throw new Error(`${why} could query the collection group: ${error.message}`); });
          await assertFails(setDoc(doc(db, `${name}/new-${id}`), { ...data })).catch((error) => { throw new Error(`${why} could create: ${error.message}`); });
          await assertFails(setDoc(at, { ...data })).catch((error) => { throw new Error(`${why} could overwrite: ${error.message}`); });
          await assertFails(updateDoc(at, { status: 'ended' })).catch((error) => { throw new Error(`${why} could update: ${error.message}`); });
          await assertFails(deleteDoc(at)).catch((error) => { throw new Error(`${why} could delete: ${error.message}`); });
          /* eslint-enable no-await-in-loop */
        }
      }
    });
  }
}
