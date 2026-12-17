import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {
  assertFails, initializeTestEnvironment,
} from '@firebase/rules-unit-testing';
import {
  collection, collectionGroup, deleteDoc, doc, getDoc, getDocs, query, setDoc, updateDoc, where,
} from 'firebase/firestore';

import { DISTRICT_FIELD } from '../../functions/shared/districtTenancy.mjs';

// A DISTRICT'S SCHOOLS ARE THE SERVER'S ALONE IN VERSION 1, through the real
// Security Rules in the Firestore emulator (`npm run test:rules`).
//
// `schools/{schoolId}` is a district's list of campuses
// (docs/plans/2026-12-10-schools-as-records-design.md, S1). Nothing in the
// browser reads a school yet (S7): the first screen that shows a school's
// name adds its own read rule. Until then, proven here by the database:
//
//   - nobody reads, lists, queries, creates, renames, closes or deletes a
//     school from a browser: not a student, a teacher, the root
//     administrator, a signed-out visitor, and NOT someone whose sign-in
//     already carries that very district (the claim opens nothing by itself);
//   - a query for one district's schools, by the state's campus number, or
//     across every collection named `schools`, is refused;
//   - no browser can make a school up.
//
// Made-up schools only. Own projectId: rules suites run in parallel against
// one emulator.

const PROJECT = 'mathmaster-schools-rules';
const [HOST, PORT] = (process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8181').split(':');
const HERE = 'district-here';
const ELSEWHERE = 'district-elsewhere';
const school = (district, name) => ({
  [DISTRICT_FIELD]: district,
  name,
  shortName: 'NMS',
  stateCampusNumber: '000000001',
  grades: ['06', '07', '08'],
  status: 'active',
  createdAt: '2026-12-11T08:00:00.000Z',
  createdBy: 'platform',
});
const SCHOOLS = [
  { path: 'schools/sch-aaaaaaaaaaa1', data: school(HERE, 'North Middle School') },
  { path: 'schools/sch-bbbbbbbbbbb2', data: school(ELSEWHERE, 'North Middle School') },
];

let env;

const everyone = () => [
  ['the root administrator', env.authenticatedContext('uid-root', { role: 'teacher', admin: true, rootAdmin: true, email: 'root.admin@example.test' }).firestore()],
  ['a teacher', env.authenticatedContext('uid-ta', { role: 'teacher', email: 'teacher.a@example.test' }).firestore()],
  ['a teacher whose sign-in carries this district', env.authenticatedContext('uid-tb', { role: 'teacher', email: 'teacher.b@example.test', [DISTRICT_FIELD]: HERE }).firestore()],
  ['a district administrator (the districtAdmin label, which slice R lets in where today\'s administrator is) whose sign-in carries this district', env.authenticatedContext('uid-da', { role: 'teacher', admin: true, districtAdmin: true, email: 'district.admin@example.test', [DISTRICT_FIELD]: HERE }).firestore()],
  ['a student', env.authenticatedContext('uid-sa', { role: 'student', studentId: 'S_A' }).firestore()],
  ['a student whose sign-in carries this district', env.authenticatedContext('uid-sb', { role: 'student', studentId: 'S_B', [DISTRICT_FIELD]: HERE }).firestore()],
  ['someone signed out', env.unauthenticatedContext().firestore()],
];

const refused = async (what, request) => {
  try { await assertFails(request); } catch (error) { throw new Error(`${what} was not refused: ${error.message}`); }
};
const stored = async (path) => {
  let snapshot;
  await env.withSecurityRulesDisabled(async (context) => { snapshot = await getDoc(doc(context.firestore(), path)); });
  return snapshot.exists() ? snapshot.data() : null;
};

before(async () => {
  env = await initializeTestEnvironment({
    projectId: PROJECT,
    firestore: { rules: await readFile(new URL('../../firestore.rules', import.meta.url), 'utf8'), host: HOST, port: Number(PORT) },
  });
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (context) => {
    for (const entry of SCHOOLS) await setDoc(doc(context.firestore(), entry.path), entry.data);
  });
});

after(async () => { await env?.cleanup(); });

test('a school: no browser reads, lists, queries, makes, renames, closes or deletes one', async () => {
  const [here, elsewhere] = SCHOOLS;
  for (const [who, db] of everyone()) {
    await refused(`${who} reading a school of this district`, getDoc(doc(db, here.path)));
    await refused(`${who} reading a school of another district`, getDoc(doc(db, elsewhere.path)));
    await refused(`${who} asking whether a school id exists`, getDoc(doc(db, 'schools/sch-000000000000')));
    await refused(`${who} listing the schools`, getDocs(collection(db, 'schools')));
    await refused(`${who} querying this district's schools`, getDocs(query(collection(db, 'schools'), where(DISTRICT_FIELD, '==', HERE))));
    await refused(`${who} querying by the state's campus number`, getDocs(query(collection(db, 'schools'), where('stateCampusNumber', '==', '000000001'))));
    await refused(`${who} querying every "schools" collection`, getDocs(collectionGroup(db, 'schools')));
    await refused(`${who} making a school up`, setDoc(doc(db, 'schools/sch-forged000000'), here.data));
    await refused(`${who} replacing a school`, setDoc(doc(db, here.path), { ...here.data, [DISTRICT_FIELD]: ELSEWHERE }));
    await refused(`${who} renaming a school`, updateDoc(doc(db, here.path), { name: 'Renamed', shortName: 'RN' }));
    await refused(`${who} closing a school`, updateDoc(doc(db, here.path), { status: 'closed' }));
    await refused(`${who} moving a school to another district`, updateDoc(doc(db, here.path), { [DISTRICT_FIELD]: ELSEWHERE }));
    await refused(`${who} deleting a school`, deleteDoc(doc(db, here.path)));
    await refused(`${who} adding a document beneath a school`, setDoc(doc(db, `${here.path}/staff/t-1`), { forged: true }));
  }
  for (const entry of SCHOOLS) assert.deepEqual(await stored(entry.path), entry.data, `${entry.path} is as the server wrote it`);
  assert.equal(await stored('schools/sch-forged000000'), null);
});
