// A CLASS'S GOAL CYCLE: NO BROWSER READS OR WRITES ONE (firestore.rules, the classGoalCycles block).
// Run through `npm run test:rules` (the Firestore emulator).
//
// A cycle and its teacher's settings are read and written only by the goal cycle functions (Admin SDK), for the
// class's teacher of record. This suite holds that the rules refuse every browser, with the district switch off and
// on: the class's own teacher, a student of the class, another teacher, a teacher of another district, a district
// administrator, a coordinator, the root administrator and someone signed out; get, list (by class and by district),
// a collection-group query, create, overwrite, update and delete.
import test, { after, before } from 'node:test';
import { readFile } from 'node:fs/promises';
import { assertFails, initializeTestEnvironment } from '@firebase/rules-unit-testing';
import {
  collection, collectionGroup, deleteDoc, doc, getDoc, getDocs, query, setDoc, updateDoc, where,
} from 'firebase/firestore';

const HERE = 'district-a';
const THERE = 'district-b';
const TEACHER_A = 'teacher.a@example.test';
const NAME = 'classGoalCycles';
const ID = 'class-a__1';
const DATA = Object.freeze({
  classId: 'class-a', teacherEmail: TEACHER_A, number: 1, status: 'open', startsAt: 1, endsAt: 2,
  settings: { weeks: 4, kinds: ['skill'] }, district: HERE,
});

const PEOPLE = Object.freeze({
  "the class's own teacher": { uid: 'uid-ta', claims: { role: 'teacher', email: TEACHER_A, email_verified: true, district: HERE } },
  'a student of the class': { uid: 'uid-S_A', claims: { role: 'student', studentId: 'S_A', district: HERE } },
  'another teacher of the district': { uid: 'uid-tb', claims: { role: 'teacher', email: 'teacher.b@example.test', email_verified: true, district: HERE } },
  'a teacher of another district': { uid: 'uid-tc', claims: { role: 'teacher', email: 'teacher.c@example.test', email_verified: true, district: THERE } },
  'a district administrator': { uid: 'uid-da', claims: { districtAdmin: true, district: HERE, email: 'district.admin@example.test' } },
  'a coordinator': { uid: 'uid-co', claims: { role: 'coordinator', coordinator: true, district: HERE, email: 'coordinator@example.test' } },
  'the root administrator': { uid: 'uid-root', claims: { role: 'teacher', admin: true, rootAdmin: true, email: 'root.admin@example.test' } },
  'someone signed out': null,
});

let env;

before(async () => {
  env = await initializeTestEnvironment({
    projectId: 'mathmaster-goal-cycles-rules',
    firestore: { rules: await readFile(new URL('../../firestore.rules', import.meta.url), 'utf8'), host: '127.0.0.1', port: 8181 },
  });
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();
    await setDoc(doc(db, 'grades/S_A'), { classId: 'class-a', assignedTeacherEmail: TEACHER_A, status: 'active', district: HERE });
    await setDoc(doc(db, 'classes/class-a'), { name: 'Algebra 1', teacherOfRecord: TEACHER_A, status: 'active', district: HERE });
    await setDoc(doc(db, `${NAME}/${ID}`), DATA);
  });
});

after(async () => { await env.cleanup(); });

const dbFor = (person) => (person ? env.authenticatedContext(person.uid, person.claims) : env.unauthenticatedContext()).firestore();
const setEnforced = async (enforced) => env.withSecurityRulesDisabled(async (context) => {
  const flag = doc(context.firestore(), 'platformFlags/districtTenancy');
  if (enforced) await setDoc(flag, { enforced: true });
  else await deleteDoc(flag);
});

for (const enforced of [false, true]) {
  test(`district switch ${enforced ? 'on' : 'off'}: no browser reads, lists or writes a class's goal cycle`, async () => {
    await setEnforced(enforced);
    for (const [who, person] of Object.entries(PEOPLE)) {
      const db = dbFor(person);
      const at = doc(db, `${NAME}/${ID}`);
      const refused = (what, attempt) => assertFails(attempt).catch((error) => { throw new Error(`${who} could ${what}: ${error.message}`); });
      /* eslint-disable no-await-in-loop */
      await refused('get', getDoc(at));
      await refused('list the class\'s', getDocs(query(collection(db, NAME), where('classId', '==', 'class-a'))));
      await refused('list the district\'s', getDocs(query(collection(db, NAME), where('district', '==', HERE))));
      await refused('list their own', getDocs(query(collection(db, NAME), where('teacherEmail', '==', TEACHER_A))));
      await refused('query the collection group', getDocs(query(collectionGroup(db, NAME), where('classId', '==', 'class-a'))));
      await refused('create', setDoc(doc(db, `${NAME}/class-a__2`), { ...DATA, number: 2 }));
      await refused('overwrite', setDoc(at, { ...DATA }));
      await refused('update', updateDoc(at, { status: 'closed' }));
      await refused('delete', deleteDoc(at));
      /* eslint-enable no-await-in-loop */
    }
  });
}
