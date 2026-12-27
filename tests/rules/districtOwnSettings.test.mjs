import test, { after, before, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing';
import {
  collection, collectionGroup, deleteDoc, doc, documentId, getDoc, getDocs, onSnapshot, query, setDoc, setLogLevel, updateDoc, where, writeBatch,
} from 'firebase/firestore';

import { DISTRICT_SETTINGS_PLACES, SHARED_SETTINGS_DOCS, districtSettingsPath } from '../../functions/shared/sharedSettingsDocs.mjs';
import { DISTRICT_A, DISTRICT_B } from './helpers/districtIsolationMatrix.mjs';
import { emulatorAddress } from './helpers/districtIsolationRunner.mjs';

// A DISTRICT'S OWN COPY OF THE SEVEN SETTINGS IS ITS OWN PEOPLE'S
// (docs/plans/2026-12-26-shared-settings-by-district.md), through the real
// Security Rules in the Firestore emulator.
//
// districts/{id}/settings/{name}, the seven names only: read by whoever is
// signed in with that district, saved by its teachers, exactly the people who
// read and save the shared ones today. Refused to every other district, to a
// sign-in with no district and to somebody signed out, whether the district
// switch is on, off or absent. The policy settings, the status documents and
// any other name stay the server's.
//
// Synthetic identities only. Own projectId: rules suites run in parallel
// against one emulator.

const FLAG = 'platformFlags/districtTenancy';
const SEVEN = Object.keys(DISTRICT_SETTINGS_PLACES).filter((name) => DISTRICT_SETTINGS_PLACES[name] === 'settings');
const STATUS = Object.keys(DISTRICT_SETTINGS_PLACES).filter((name) => DISTRICT_SETTINGS_PLACES[name] === 'status');
const SWITCH = { absent: null, off: { enforced: false }, 'on, district A\'s': { enforced: true, sharedSettingsDistrict: DISTRICT_A }, 'on, naming none': { enforced: true } };

let env;

const signIn = (uid, token) => env.authenticatedContext(uid, { email_verified: true, email: `${uid}@example.test`, ...token }).firestore();
const inDistrict = (district) => (district === undefined ? {} : { district });
const student = (district) => signIn(`uid-s-${district}`, { role: 'student', studentId: 'S_1', ...inDistrict(district) });
const teacher = (district) => signIn(`uid-t-${district}`, { role: 'teacher', ...inDistrict(district) });
const districtAdmin = (district) => signIn(`uid-d-${district}`, { role: 'teacher', admin: true, districtAdmin: true, ...inDistrict(district) });
const root = (district) => signIn(`uid-r-${district}`, { role: 'teacher', admin: true, rootAdmin: true, ...inDistrict(district) });
const own = (db, district, name) => doc(db, ...districtSettingsPath(district, name));
const server = (work) => env.withSecurityRulesDisabled((context) => work(context.firestore()));
const setSwitch = (data) => server((db) => (data === null ? deleteDoc(doc(db, FLAG)) : setDoc(doc(db, FLAG), data)));
const watched = (reference) => new Promise((resolve, reject) => { const stop = onSnapshot(reference, (snapshot) => { stop(); resolve(snapshot); }, reject); });
const each = async (cases, check, who) => {
  for (const [what, request] of cases) await check(request()).catch((error) => assert.fail(`${who}, ${what}: ${error.message}`));
};
const reads = (db, district) => SEVEN.flatMap((name) => [[`${name} read`, () => getDoc(own(db, district, name))], [`${name} watched`, () => watched(own(db, district, name))]]);
const writes = (db, district) => SEVEN.flatMap((name) => [
  [`${name} saved whole`, () => setDoc(own(db, district, name), { of: 'changed' })],
  [`${name} updated`, () => updateDoc(own(db, district, name), { more: 1 })],
  [`${name} deleted`, () => deleteDoc(own(db, district, name))],
  [`${name} made`, () => setDoc(own(db, district, name), { of: 'made again' })],
]);
const stored = async () => {
  const found = {};
  await server(async (db) => {
    for (const district of [DISTRICT_A, DISTRICT_B]) for (const place of ['settings', 'status']) {
      (await getDocs(collection(db, 'districts', district, place))).docs.forEach((entry) => { found[entry.ref.path] = entry.data(); });
    }
  });
  return found;
};

before(async () => {
  setLogLevel('silent');
  const { host, port } = emulatorAddress();
  const rules = await readFile(new URL('../../firestore.rules', import.meta.url), 'utf8');
  env = await initializeTestEnvironment({ projectId: 'mathmaster-district-own-settings', firestore: { rules, host, port } });
});
after(async () => { await env?.cleanup(); });
beforeEach(async () => {
  await env.clearFirestore();
  await server(async (db) => {
    for (const name of SEVEN) await setDoc(doc(db, ...SHARED_SETTINGS_DOCS[name]), { of: 'shared' });
    for (const district of [DISTRICT_A, DISTRICT_B]) {
      for (const name of [...SEVEN, ...STATUS]) await setDoc(own(db, district, name), { of: district });
      for (const name of ['policy', 'serverGrading', 'somethingElse']) await setDoc(doc(db, 'districts', district, 'settings', name), { of: district });
    }
  });
});

test('the seven are the seven', () => assert.equal(SEVEN.length, 7));

for (const [state, data] of Object.entries(SWITCH)) {
  test(`the switch ${state}: a district's own people read its copies, one by one and live, and its teachers save them`, async () => {
    await setSwitch(data);
    for (const district of [DISTRICT_A, DISTRICT_B]) {
      for (const [who, db] of [['a student', student(district)], ['a teacher', teacher(district)], ['a district administrator', districtAdmin(district)], ['the root administrator', root(district)]]) {
        await each(reads(db, district), assertSucceeds, `${who} of ${district}`);
      }
      await each(writes(student(district), district), assertFails, `a student of ${district}`);
      for (const [who, db] of [['a teacher', teacher(district)], ['a district administrator', districtAdmin(district)], ['the root administrator', root(district)]]) {
        await each(writes(db, district), assertSucceeds, `${who} of ${district}`);
      }
    }
  });

  test(`the switch ${state}: nobody else reads or changes one`, async () => {
    await setSwitch(data);
    const before_ = await stored();
    const others = [
      ...[['a student', student], ['a teacher', teacher], ['a district administrator', districtAdmin], ['the root administrator', root]].flatMap(([who, make]) => [
        [`${who} of district B`, make(DISTRICT_B)], [`${who} with no district`, make(undefined)], [`${who} whose district is empty`, make('')],
      ]),
      ['nobody signed in', env.unauthenticatedContext().firestore()],
    ];
    for (const [who, db] of others) {
      await each(reads(db, DISTRICT_A), assertFails, who);
      await each(writes(db, DISTRICT_A), assertFails, who);
    }
    assert.deepEqual(await stored(), before_, 'nothing changed');
  });

  test(`the switch ${state}: any other document beside them stays the server's, and none is listed`, async () => {
    await setSwitch(data);
    const before_ = await stored();
    for (const [who, db] of [['a student', student(DISTRICT_A)], ['a teacher', teacher(DISTRICT_A)], ['a district administrator', districtAdmin(DISTRICT_A)], ['the root administrator', root(DISTRICT_A)]]) {
      const others = [...['policy', 'serverGrading', 'somethingElse', 'forged'].map((name) => `districts/${DISTRICT_A}/settings/${name}`), ...STATUS.map((name) => districtSettingsPath(DISTRICT_A, name).join('/')), `districts/${DISTRICT_A}/settings/classSchedule/history/h-1`];
      for (const path of others) {
        await each([[`${path} read`, () => getDoc(doc(db, path))], [`${path} saved`, () => setDoc(doc(db, path), { of: 'changed' })], [`${path} deleted`, () => deleteDoc(doc(db, path))]], assertFails, who);
      }
      await each([['the list', () => getDocs(collection(db, 'districts', DISTRICT_A, 'settings'))], ['every "settings"', () => getDocs(collectionGroup(db, 'settings'))]], assertFails, who);
    }
    assert.deepEqual(await stored(), before_, 'nothing changed');
  });
}

test('the change-over\'s save, the district\'s copy and the shared document together: the first district\'s is taken, any other\'s is refused whole', async () => {
  await setSwitch(SWITCH['on, district A\'s']);
  const both = (db, district, name) => {
    const batch = writeBatch(db);
    batch.set(own(db, district, name), { of: 'both' });
    batch.set(doc(db, ...SHARED_SETTINGS_DOCS[name]), { of: 'both' });
    return batch.commit();
  };
  for (const name of SEVEN) {
    await assertSucceeds(both(teacher(DISTRICT_A), DISTRICT_A, name));
    await assertFails(both(teacher(DISTRICT_B), DISTRICT_B, name));
  }
  const now = await stored();
  for (const name of SEVEN) {
    assert.deepEqual(now[districtSettingsPath(DISTRICT_A, name).join('/')], { of: 'both' });
    assert.deepEqual(now[districtSettingsPath(DISTRICT_B, name).join('/')], { of: DISTRICT_B });
  }
});

test('with the switch on, a copy that names a district inside it is refused, as a shared one is', async () => {
  await setSwitch(SWITCH['on, district A\'s']);
  await assertFails(setDoc(own(teacher(DISTRICT_A), DISTRICT_A, 'classSchedule'), { of: 'changed', district: DISTRICT_A }));
});

test('the copies are read one by one, never listed, even where nothing but the seven is there', async () => {
  await server(async (db) => { for (const name of ['policy', 'serverGrading', 'somethingElse']) await deleteDoc(doc(db, 'districts', DISTRICT_A, 'settings', name)); });
  for (const make of [student, teacher, districtAdmin, root]) {
    const settings = collection(make(DISTRICT_A), 'districts', DISTRICT_A, 'settings');
    await assertFails(getDocs(settings));
    // Asked for by their names in one query, as well.
    await assertFails(getDocs(query(settings, where(documentId(), 'in', SEVEN))));
    await assertFails(getDocs(query(settings, where(documentId(), '==', 'classSchedule'))));
  }
});
