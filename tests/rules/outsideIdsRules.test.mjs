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
import { outsideIdEntry, outsideIdKey } from '../../functions/shared/outsideIds.mjs';

// THE OUTSIDE-IDS LOOKUP IS THE SERVER'S ALONE, through the real Security
// Rules in the Firestore emulator (`npm run test:rules`).
//
// `outsideIds/{key}` says which MathMaster record an id issued by another
// system means (docs/plans/2026-12-10-outside-ids-lookup-design.md, O6). It
// holds every student's id in the district's own system, so, proven here by
// the database:
//
//   - nobody reads, lists, queries, creates, edits or deletes an entry from a
//     browser: not a student, a teacher, the root administrator, a signed-out
//     visitor, and NOT someone whose sign-in already carries that very
//     district (the claim must open nothing by itself);
//   - a query for one district's entries, or across every collection named
//     `outsideIds`, is refused;
//   - no browser can make an entry up, at a real key or a made-up one.
//
// The entries seeded are built by the pure module the store uses
// (functions/shared/outsideIds.mjs), at their real keys. Synthetic ids only.
// Own projectId: rules suites run in parallel against one emulator.

const PROJECT = 'mathmaster-outside-ids-rules';
const [HOST, PORT] = (process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8181').split(':');
const HERE = 'district-here';
const ELSEWHERE = 'district-elsewhere';
const LINKED = { linkedAt: '2026-12-11T08:00:00.000Z', linkedBy: 'roster-apply' };
const PARTS_HERE = { district: HERE, system: 'sis', kind: 'user', id: 'made-up-0001' };
const PARTS_ELSEWHERE = { district: ELSEWHERE, system: 'sis', kind: 'user', id: 'made-up-0001' };

let env;
let entries;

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
  entries = await Promise.all([PARTS_HERE, PARTS_ELSEWHERE].map(async (parts) => ({
    path: `outsideIds/${await outsideIdKey(parts)}`,
    data: { ...outsideIdEntry({ ...parts, record: { kind: 'student', id: 's-made-up' }, ...LINKED }), record: { kind: 'student', id: 's-made-up' } },
  })));
  env = await initializeTestEnvironment({
    projectId: PROJECT,
    firestore: { rules: await readFile(new URL('../../firestore.rules', import.meta.url), 'utf8'), host: HOST, port: Number(PORT) },
  });
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (context) => {
    for (const entry of entries) await setDoc(doc(context.firestore(), entry.path), entry.data);
  });
});

after(async () => { await env?.cleanup(); });

test('the entries under test sit at their real keys, one per district, for the same outside id', () => {
  assert.equal(entries.length, 2);
  assert.notEqual(entries[0].path, entries[1].path, 'two districts holding the same outside id have two keys');
  entries.forEach((entry) => assert.match(entry.path, /^outsideIds\/o1-[0-9a-f]{64}$/));
});

test('an entry: no browser reads, lists, queries, makes, edits or deletes one', async () => {
  const [here, elsewhere] = entries;
  for (const [who, db] of everyone()) {
    await refused(`${who} reading an entry of this district`, getDoc(doc(db, here.path)));
    await refused(`${who} reading an entry of another district`, getDoc(doc(db, elsewhere.path)));
    await refused(`${who} asking whether a key exists`, getDoc(doc(db, 'outsideIds/o1-0000000000000000000000000000000000000000000000000000000000000000')));
    await refused(`${who} listing the entries`, getDocs(collection(db, 'outsideIds')));
    await refused(`${who} querying this district's entries`, getDocs(query(collection(db, 'outsideIds'), where(DISTRICT_FIELD, '==', HERE))));
    await refused(`${who} querying the entries that point at one student`, getDocs(query(collection(db, 'outsideIds'), where('record.id', '==', 's-made-up'))));
    await refused(`${who} querying every "outsideIds" collection`, getDocs(collectionGroup(db, 'outsideIds')));
    await refused(`${who} making an entry up at a real key`, setDoc(doc(db, `${here.path.slice(0, -1)}0`), here.data));
    await refused(`${who} making an entry up at a made-up key`, setDoc(doc(db, 'outsideIds/forged'), here.data));
    await refused(`${who} replacing an entry`, setDoc(doc(db, here.path), { ...here.data, record: { kind: 'student', id: 's-other' } }));
    await refused(`${who} re-pointing an entry`, updateDoc(doc(db, here.path), { 'record.id': 's-other' }));
    await refused(`${who} retiring an entry`, updateDoc(doc(db, here.path), { status: 'retired', retiredAt: '2026-12-11T09:00:00.000Z' }));
    await refused(`${who} deleting an entry`, deleteDoc(doc(db, here.path)));
    await refused(`${who} adding a document beneath an entry`, setDoc(doc(db, `${here.path}/history/h-1`), { forged: true }));
  }
  for (const entry of entries) assert.deepEqual(await stored(entry.path), entry.data, `${entry.path} is as the server wrote it`);
  assert.equal(await stored('outsideIds/forged'), null);
});
