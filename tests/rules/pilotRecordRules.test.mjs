import test, { after, before } from 'node:test';
import { readFile } from 'node:fs/promises';
import { assertFails, initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { collection, collectionGroup, deleteDoc, doc, getDoc, getDocs, setDoc } from 'firebase/firestore';

import { resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import { DISTRICT_FIELD } from '../../functions/shared/districtTenancy.mjs';

// THE PILOT REPORT'S RECORDS ARE THE SERVER'S ALONE, through the real Security Rules in the Firestore emulator
// (`npm run test:rules`), with NO change to firestore.rules: the paths sit under a district's own record, which no
// browser reaches.
//
//   districts/{district}/pilots/{pilot}                  the pilot
//   districts/{district}/pilots/{pilot}/weeks/{week}     one ended week (numbers, no student id)
//   districts/{district}/pilots/{pilot}/members/current  who is in each class now (the only place an id lives)
//
// Written only by functions/lib/pilotSnapshotStore.js (on the server, behind the pilotReport switch). Every kind of browser is refused every
// read, list and write, its own district's included, and a query across every collection named `weeks`, `members` or
// `pilots` reaches none of them. Synthetic identities only. Own projectId: rules suites run in parallel.

const PROJECT = 'mathmaster-pilot-record-rules';
const [HOST, PORT] = (process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8181').split(':');
const HERE = resolveDistrictProfile().id;
const ELSEWHERE = 'district-elsewhere';
const PILOT = `districts/${HERE}/pilots/spring-2027`;
const PATHS = [PILOT, `${PILOT}/weeks/2027-01-11`, `${PILOT}/members/current`, `districts/${ELSEWHERE}/pilots/spring-2027/weeks/2027-01-11`];

let env;
const everyone = () => [
  ['the root administrator', env.authenticatedContext('uid-root', { role: 'teacher', admin: true, rootAdmin: true, email: 'root.admin@example.test' }).firestore()],
  ['a teacher', env.authenticatedContext('uid-ta', { role: 'teacher', email: 'teacher.a@example.test' }).firestore()],
  ['a teacher whose sign-in carries this district', env.authenticatedContext('uid-tb', { role: 'teacher', email: 'teacher.b@example.test', [DISTRICT_FIELD]: HERE }).firestore()],
  ['a district administrator of this district (the districtAdmin label, which slice R lets in where today\'s administrator is)', env.authenticatedContext('uid-da', { role: 'teacher', admin: true, districtAdmin: true, email: 'district.admin@example.test', [DISTRICT_FIELD]: HERE }).firestore()],
  ['a teacher of another district', env.authenticatedContext('uid-te', { role: 'teacher', email: 'teacher.e@example.test', [DISTRICT_FIELD]: ELSEWHERE }).firestore()],
  ['a student', env.authenticatedContext('uid-sa', { role: 'student', studentId: 'S_A' }).firestore()],
  ['a student whose sign-in carries this district', env.authenticatedContext('uid-sb', { role: 'student', studentId: 'S_B', [DISTRICT_FIELD]: HERE }).firestore()],
  ['someone signed out', env.unauthenticatedContext().firestore()],
];
const refused = async (what, request) => {
  try { await assertFails(request); } catch (error) { throw new Error(`${what} was not refused: ${error.message}`); }
};

before(async () => {
  env = await initializeTestEnvironment({
    projectId: PROJECT,
    firestore: { rules: await readFile(new URL('../../firestore.rules', import.meta.url), 'utf8'), host: HOST, port: Number(PORT) },
  });
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();
    await setDoc(doc(db, PATHS[0]), { firstWeek: '2027-01-11', lastWeek: '2027-03-22', classIds: ['class-x'] });
    await setDoc(doc(db, PATHS[1]), { schemaVersion: 3, week: '2027-01-11', classes: { 'class-x': { enrolledCount: 12, activeCount: 9, assignmentsDue: [] } } });
    await setDoc(doc(db, PATHS[2]), { week: '2027-01-11', classes: { 'class-x': { 'student-1': '2027-01-11', 'student-2': '2027-01-11' } } });
    await setDoc(doc(db, PATHS[3]), { schemaVersion: 1, week: '2027-01-11', classes: {} });
  });
});

after(async () => { await env?.cleanup(); });

test('no browser reads, lists, writes or deletes a pilot, its weeks or its id map, in its own district or another', async () => {
  for (const [who, db] of everyone()) {
    for (const path of PATHS) {
      await refused(`${who} reading ${path}`, getDoc(doc(db, path)));
      await refused(`${who} writing ${path}`, setDoc(doc(db, path), { forged: true }));
      await refused(`${who} deleting ${path}`, deleteDoc(doc(db, path)));
    }
    await refused(`${who} listing the pilots`, getDocs(collection(db, `districts/${HERE}/pilots`)));
    await refused(`${who} listing the weeks`, getDocs(collection(db, `${PILOT}/weeks`)));
    await refused(`${who} making a pilot up`, setDoc(doc(db, `districts/${HERE}/pilots/forged`), { classIds: [] }));
    await refused(`${who} making a week up`, setDoc(doc(db, `${PILOT}/weeks/2027-01-18`), { classes: {} }));
  }
});

test('a query across every collection named weeks, members or pilots reaches none of them', async () => {
  for (const [who, db] of everyone()) {
    for (const name of ['weeks', 'members', 'pilots']) await refused(`${who} querying every ${name}`, getDocs(collectionGroup(db, name)));
  }
});
