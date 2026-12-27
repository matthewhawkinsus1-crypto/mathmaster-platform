import test, { after, before, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { deleteDoc, doc, getDoc, setDoc, setLogLevel } from 'firebase/firestore';

import { DISTRICT_SETTINGS_PLACES, districtSettingsPath, sharedSettingsPath } from '../../functions/shared/sharedSettingsDocs.mjs';
import { DISTRICT_A, DISTRICT_B } from './helpers/districtIsolationMatrix.mjs';
import { emulatorAddress } from './helpers/districtIsolationRunner.mjs';
import { loadOwnSettings } from '../platform/helpers/ownSettingsModule.mjs';

// THE SCREENS' OWN CODE FOR A DISTRICT'S SETTINGS, THROUGH THE REAL RULES
// (src/platform/district/districtSettings.js with OWN_SETTINGS 'saveBoth' and
// 'readOwn'; docs/plans/2026-12-26-shared-settings-by-district.md), in the
// Firestore emulator: every request it makes is one the rules accept, for the
// district the shared documents belong to and for another one, before the
// rules' district switch is on and after.
//
// Synthetic identities only. Own projectId: rules suites run in parallel
// against one emulator.

const FLAG = 'platformFlags/districtTenancy';
const SEVEN = Object.keys(DISTRICT_SETTINGS_PLACES).filter((name) => DISTRICT_SETTINGS_PLACES[name] === 'settings');
const FLAGS = { absent: null, on: { enforced: true, sharedSettingsDistrict: DISTRICT_A } };

let env;
const server = (work) => env.withSecurityRulesDisabled((context) => work(context.firestore()));
/** A signed-in person's database, with the two helpers the browser hangs on it (browserCarriesDistrict.js). */
const screen = (uid, role, district) => {
  const db = env.authenticatedContext(uid, { email_verified: true, email: `${uid}@example.test`, role, ...(role === 'student' ? { studentId: 'S_1' } : {}), district }).firestore();
  db.callerDistrictReady = async () => {};
  db.callerDistrictField = () => ({ district });
  return db;
};
const teacher = (district) => screen(`uid-t-${district}`, 'teacher', district);
const student = (district) => screen(`uid-s-${district}`, 'student', district);
const load = (position) => loadOwnSettings(position, { sharedSettingsDistrict: DISTRICT_A, firestore: import.meta.resolve('firebase/firestore') });
const stored = async (path) => { let data; await server(async (db) => { data = (await getDoc(doc(db, ...path))).data(); }); return data; };
/** The first answer of a live listener, as App.jsx's bell schedule takes it. */
const watched = (module, db, name) => new Promise((resolve, reject) => {
  const stop = module.watchSharedSetting(db, name, (snapshot) => { setTimeout(() => stop()); resolve(snapshot); }, reject);
});

before(async () => {
  setLogLevel('silent');
  const { host, port } = emulatorAddress();
  const rules = await readFile(new URL('../../firestore.rules', import.meta.url), 'utf8');
  env = await initializeTestEnvironment({ projectId: 'mathmaster-own-settings-screens', firestore: { rules, host, port } });
});
after(async () => { await env?.cleanup(); });
beforeEach(async () => {
  await env.clearFirestore();
  await server(async (db) => { for (const name of SEVEN) await setDoc(doc(db, ...sharedSettingsPath(name)), { of: 'shared' }); });
});

for (const [state, flag] of Object.entries(FLAGS)) for (const position of ['saveBoth', 'readOwn']) {
  test(`the rules' switch ${state}, ${position}: the first district reads and saves, and both documents hold the save`, async () => {
    await server((db) => (flag ? setDoc(doc(db, FLAG), flag) : deleteDoc(doc(db, FLAG))));
    const module = await load(position);
    for (const name of SEVEN) {
      for (const db of [teacher(DISTRICT_A), student(DISTRICT_A)]) {
        assert.deepEqual((await module.readSharedSetting(db, name)).data(), { of: 'shared' }, `${name}: no copy yet, the shared one`);
        assert.deepEqual((await watched(module, db, name)).data(), { of: 'shared' });
      }
      await module.writeSharedSetting(teacher(DISTRICT_A), name, { of: 'saved' });
      assert.deepEqual([await stored(sharedSettingsPath(name)), await stored(districtSettingsPath(DISTRICT_A, name))], [{ of: 'saved' }, { of: 'saved' }], name);
      const read = await module.readSharedSetting(student(DISTRICT_A), name);
      assert.deepEqual([read.ref.path, read.data()], [position === 'readOwn' ? districtSettingsPath(DISTRICT_A, name).join('/') : sharedSettingsPath(name).join('/'), { of: 'saved' }]);
      await assert.rejects(module.writeSharedSetting(student(DISTRICT_A), name, { of: 'a student' }), { code: 'permission-denied' });
    }
  });

  test(`the rules' switch ${state}, ${position}: another district has its own from its first save, and the shared ones are untouched`, async () => {
    await server((db) => (flag ? setDoc(doc(db, FLAG), flag) : deleteDoc(doc(db, FLAG))));
    const module = await load(position);
    for (const name of SEVEN) {
      for (const db of [teacher(DISTRICT_B), student(DISTRICT_B)]) {
        assert.equal((await module.readSharedSetting(db, name)).exists(), false, `${name}: none, so the built-in one`);
        assert.equal((await watched(module, db, name)).exists(), false);
      }
      await module.writeSharedSetting(teacher(DISTRICT_B), name, { of: 'district B' });
      assert.deepEqual((await module.readSharedSetting(student(DISTRICT_B), name)).data(), { of: 'district B' });
      assert.deepEqual((await watched(module, student(DISTRICT_B), name)).data(), { of: 'district B' });
      assert.deepEqual(await stored(sharedSettingsPath(name)), { of: 'shared' });
      assert.equal(await stored(districtSettingsPath(DISTRICT_A, name)), undefined);
    }
  });
}
