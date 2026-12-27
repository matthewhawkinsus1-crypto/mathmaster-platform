import test, { after, before, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing';
import {
  collection, deleteDoc, doc, documentId, getDoc, getDocs, onSnapshot, query, setDoc, setLogLevel, updateDoc, where, writeBatch,
} from 'firebase/firestore';

import { DISTRICT_SETTINGS_PLACES, SHARED_SETTINGS_DOCS, districtSettingsPath } from '../../functions/shared/sharedSettingsDocs.mjs';
import { DISTRICT_A, DISTRICT_B } from './helpers/districtIsolationMatrix.mjs';
import { emulatorAddress } from './helpers/districtIsolationRunner.mjs';

// THE SHARED SETTINGS DOCUMENTS ARE ONE DISTRICT'S
// (docs/plans/2026-12-26-shared-settings-by-district.md), through the real
// Security Rules in the Firestore emulator.
//
// With the district switch on, the seven documents a district's screens share
// (the bell schedule, the marking periods and the rest) are read and changed
// by the people of the one district the switch's own document names
// (`sharedSettingsDistrict`) and by nobody else; while it names none, by
// nobody. The platform's own document, serverGrading, is read by every
// signed-in user, as before. With the switch absent or off, every decision is
// the one made without this check, whatever the document names.
//
// Synthetic identities only. Own projectId: rules suites run in parallel
// against one emulator.

const PROJECT = 'mathmaster-shared-settings-by-district';
const FLAG = 'platformFlags/districtTenancy';
/** Every document of `settings` the platform's one list names, but the platform's own. */
const SEVEN = Object.values(SHARED_SETTINGS_DOCS).filter(([where_, id]) => where_ === 'settings' && id !== 'serverGrading').map(([, id]) => id);

let env;

const claims = (person, district) => ({ ...person, email_verified: true, ...(district ? { district } : {}) });
const PEOPLE = {
  student: { uid: 'uid-s', token: { role: 'student', studentId: 'S_ONE', email: 's.one@example.test' } },
  teacher: { uid: 'uid-t', token: { role: 'teacher', email: 't.one@example.test' } },
};
const as = (kind, district) => env.authenticatedContext(`${PEOPLE[kind].uid}-${district || 'none'}`, claims(PEOPLE[kind].token, district)).firestore();
const root = (district) => env.authenticatedContext('uid-root', claims({ role: 'teacher', admin: true, rootAdmin: true, email: 'root@example.test' }, district)).firestore();
const server = (work) => env.withSecurityRulesDisabled((context) => work(context.firestore()));
const flag = (data) => server((db) => (data === null ? deleteDoc(doc(db, FLAG)) : setDoc(doc(db, FLAG), data)));
const ON = { enforced: true, sharedSettingsDistrict: DISTRICT_A };

before(async () => {
  setLogLevel('silent');
  const { host, port } = emulatorAddress();
  const rules = await readFile(new URL('../../firestore.rules', import.meta.url), 'utf8');
  env = await initializeTestEnvironment({ projectId: PROJECT, firestore: { rules, host, port } });
});
after(async () => { await env?.cleanup(); });
beforeEach(async () => {
  await env.clearFirestore();
  await server(async (db) => {
    for (const name of [...SEVEN, 'serverGrading', 'somethingElse']) await setDoc(doc(db, 'settings', name), { of: 'district a' });
  });
});

const everyRead = (db) => SEVEN.map((name) => [name, () => getDoc(doc(db, 'settings', name))]);
const everyWrite = (db) => SEVEN.flatMap((name) => [
  [`${name} saved whole`, () => setDoc(doc(db, 'settings', name), { of: 'changed' })],
  [`${name} merged`, () => setDoc(doc(db, 'settings', name), { more: 1 }, { merge: true })],
  [`${name} updated`, () => updateDoc(doc(db, 'settings', name), { more: 1 })],
  [`${name} deleted, then made again`, async () => { await deleteDoc(doc(db, 'settings', name)); await setDoc(doc(db, 'settings', name), { of: 'made again' }); }],
]);
const all = async (cases, check, who) => {
  for (const [what, request] of cases) await check(request()).catch((error) => assert.fail(`${who}, ${what}: ${error.message}`));
};
const stored = async () => {
  let found;
  await server(async (db) => { found = Object.fromEntries((await getDocs(collection(db, 'settings'))).docs.map((entry) => [entry.id, entry.data()])); });
  return found;
};

test('the seven documents are the ones a district can have a copy of', () => {
  assert.equal(SEVEN.length, 7);
  assert.deepEqual([...SEVEN].sort(), Object.keys(DISTRICT_SETTINGS_PLACES).filter((name) => DISTRICT_SETTINGS_PLACES[name] === 'settings').sort());
});

test('with the switch on, the district named reads all seven, by one read, a live read and a list, and its teachers save them', async () => {
  await flag(ON);
  for (const kind of ['student', 'teacher']) {
    const db = as(kind, DISTRICT_A);
    await all(everyRead(db), assertSucceeds, `a ${kind} of district A`);
    await assertSucceeds(new Promise((resolve, reject) => { const stop = onSnapshot(doc(db, 'settings/classSchedule'), (snapshot) => { stop(); resolve(snapshot); }, reject); }));
    assert.equal((await assertSucceeds(getDocs(collection(db, 'settings')))).size, 9);
  }
  await all(everyRead(root(DISTRICT_A)), assertSucceeds, 'the root administrator, in district A');
  await all(everyWrite(as('teacher', DISTRICT_A)), assertSucceeds, 'a teacher of district A');
  await all(everyWrite(as('student', DISTRICT_A)), assertFails, 'a student of district A');
});

test('with the switch on, nobody of another district reads or changes one: a student, a teacher, the root administrator, a sign-in with no district', async () => {
  await flag(ON);
  const before_ = await stored();
  const others = [
    ['a student of district B', as('student', DISTRICT_B)], ['a teacher of district B', as('teacher', DISTRICT_B)], ['the root administrator, in district B', root(DISTRICT_B)],
    ['a student with no district', as('student')], ['a teacher with no district', as('teacher')], ['the root administrator, in no district', root()],
    ['nobody signed in', env.unauthenticatedContext().firestore()],
  ];
  for (const [who, db] of others) {
    await all(everyRead(db), assertFails, who);
    await all(everyWrite(db), assertFails, who);
    await assertFails(new Promise((resolve, reject) => { const stop = onSnapshot(doc(db, 'settings/classSchedule'), (snapshot) => { stop(); resolve(snapshot); }, reject); }));
    await assertFails(getDocs(collection(db, 'settings')));
    await assertFails(getDocs(query(collection(db, 'settings'), where(documentId(), 'in', ['classSchedule', 'serverGrading']))));
    await assertFails(getDoc(doc(db, 'settings/somethingElse')));
    // A save that also writes a place of its own is refused whole.
    const batch = writeBatch(db);
    batch.set(doc(db, 'settings/classSchedule'), { of: 'changed' });
    batch.set(doc(db, ...districtSettingsPath(DISTRICT_B, 'classSchedule')), { of: 'changed' });
    await assertFails(batch.commit());
  }
  assert.deepEqual(await stored(), before_, 'nothing changed');
});

test('with the switch on, the platform\'s own document stays readable to every signed-in user, and the root administrator\'s alone to change', async () => {
  await flag(ON);
  for (const db of [as('student', DISTRICT_A), as('student', DISTRICT_B), as('teacher', DISTRICT_B), root(DISTRICT_B)]) await assertSucceeds(getDoc(doc(db, 'settings/serverGrading')));
  for (const db of [as('teacher', DISTRICT_A), as('teacher', DISTRICT_B), as('student', DISTRICT_A)]) await assertFails(updateDoc(doc(db, 'settings/serverGrading'), { on: true }));
  await assertSucceeds(updateDoc(doc(root(), 'settings/serverGrading'), { on: true }));
  await assertFails(getDoc(doc(env.unauthenticatedContext().firestore(), 'settings/serverGrading')));
});

test('with the switch on and no district named, the seven are nobody\'s: refused, never guessed', async () => {
  for (const named of [undefined, '', null, 7, true, [DISTRICT_A], { id: DISTRICT_A }]) {
    await flag(named === undefined ? { enforced: true } : { enforced: true, sharedSettingsDistrict: named });
    for (const [who, db] of [['a teacher of district A', as('teacher', DISTRICT_A)], ['a teacher with no district', as('teacher')], ['a teacher whose district is empty', env.authenticatedContext('uid-e', { ...PEOPLE.teacher.token, email_verified: true, district: '' }).firestore()]]) {
      await assertFails(getDoc(doc(db, 'settings/classSchedule'))).catch(() => assert.fail(`${JSON.stringify(named)}: ${who} read it`));
      await assertFails(setDoc(doc(db, 'settings/classSchedule'), { of: 'changed' })).catch(() => assert.fail(`${JSON.stringify(named)}: ${who} changed it`));
    }
    await assertSucceeds(getDoc(doc(as('teacher', DISTRICT_A), 'settings/serverGrading')));
  }
});

test('named district B\'s, they are district B\'s and no longer district A\'s', async () => {
  await flag({ enforced: true, sharedSettingsDistrict: DISTRICT_B });
  await all(everyRead(as('student', DISTRICT_B)), assertSucceeds, 'a student of district B');
  await all(everyRead(as('student', DISTRICT_A)), assertFails, 'a student of district A');
});

test('with the switch absent or off, a district named or not, every signed-in user reads them and every teacher saves them, as before', async () => {
  for (const data of [null, { enforced: false }, { sharedSettingsDistrict: DISTRICT_A }, { enforced: false, sharedSettingsDistrict: DISTRICT_A }, { enforced: 'true', sharedSettingsDistrict: DISTRICT_A }]) {
    await flag(data);
    for (const [who, kind, district] of [['a student of district B', 'student', DISTRICT_B], ['a student with no district', 'student', ''], ['a teacher of district B', 'teacher', DISTRICT_B], ['a teacher with no district', 'teacher', '']]) {
      const db = as(kind, district);
      await all(everyRead(db), assertSucceeds, who);
      await assertSucceeds(getDocs(collection(db, 'settings')));
      await (kind === 'teacher' ? assertSucceeds : assertFails)(setDoc(doc(db, 'settings/classSchedule'), { of: 'changed' }));
      await assertFails(updateDoc(doc(db, 'settings/serverGrading'), { on: true }));
    }
  }
});

test('a district\'s own copy is still the server\'s alone: no browser reads or writes one, with the switch on or off', async () => {
  await server((db) => setDoc(doc(db, ...districtSettingsPath(DISTRICT_A, 'classSchedule')), { of: 'district a' }));
  for (const data of [null, ON]) {
    await flag(data);
    for (const db of [as('teacher', DISTRICT_A), as('teacher', DISTRICT_B), root(DISTRICT_A)]) {
      await assertFails(getDoc(doc(db, ...districtSettingsPath(DISTRICT_A, 'classSchedule'))));
      await assertFails(setDoc(doc(db, ...districtSettingsPath(DISTRICT_A, 'classSchedule')), { of: 'changed' }));
    }
  }
});
