// THE SCREENS READ AND SAVE THE DISTRICT'S OWN COPY OF THE SEVEN SETTINGS
// (src/platform/district/ownSettingsSwitch.js, districtSettings.js;
// docs/plans/2026-12-26-shared-settings-by-district.md).
//
// The module's own code, run in each position of the switch against a small
// Firestore that keeps documents, refuses what the rules refuse with the
// district switch on, and records every request. The same through the real
// rules: tests/rules/ownSettingsThroughRules.test.mjs. Synthetic ids only.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { DISTRICT_TENANCY } from '../../functions/shared/districtTenancy.mjs';
import { DISTRICT_SETTINGS_PLACES } from '../../functions/shared/sharedSettingsDocs.mjs';
import { BROWSER_CARRIES_DISTRICT } from '../../src/platform/district/browserCarriesDistrict.js';
import { OWN_SETTINGS, OWN_SETTINGS_POSITIONS, ownSettingsConstants } from '../../src/platform/district/ownSettingsSwitch.js';
import { loadOwnSettings } from './helpers/ownSettingsModule.mjs';
import { executableSource } from './helpers/sourceContract.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const FIRST = 'district-one';
const SECOND = 'district-two';
const SEVEN = Object.keys(DISTRICT_SETTINGS_PLACES).filter((name) => DISTRICT_SETTINGS_PLACES[name] === 'settings');

let loads = 0;
/** districtSettings.js as a build in `position` has it, over `world`. */
const load = async (position, world) => {
  loads += 1;
  globalThis[`__world${loads}`] = world;
  const fake = `
    const world = globalThis.__world${loads};
    export const doc = (db, ...segments) => ({ path: segments.join('/') });
    const refused = () => Object.assign(new Error('refused'), { code: 'permission-denied' });
    const allowed = (ref) => world.district === '${FIRST}' && ref.path.startsWith('settings/') || ref.path.startsWith('districts/' + world.district + '/settings/') || (world.anyShared && ref.path.startsWith('settings/')) || ref.path === 'settings/serverGrading';
    const snapshot = (ref) => ({ path: ref.path, exists: () => world.docs.has(ref.path), data: () => world.docs.get(ref.path) });
    const tell = (path) => [...world.listeners].filter((entry) => entry.ref.path === path).forEach((entry) => entry.next(snapshot(entry.ref)));
    world.tell = tell;
    export const getDoc = async (ref) => { world.calls.push('get ' + ref.path); if (!allowed(ref)) throw refused(); return snapshot(ref); };
    export const setDoc = async (ref, value, ...rest) => { world.calls.push('set ' + ref.path); if (!allowed(ref)) throw refused(); world.docs.set(ref.path, value); world.options.push(rest); tell(ref.path); };
    export const writeBatch = () => { const writes = []; const batch = {
      set: (ref, value, ...rest) => { writes.push([ref, value, rest]); return batch; },
      commit: async () => { world.calls.push('batch ' + writes.map(([ref]) => ref.path).join(' + ')); if (writes.some(([ref]) => !allowed(ref))) throw refused(); for (const [ref, value, rest] of writes) { world.docs.set(ref.path, value); world.options.push(rest); } writes.forEach(([ref]) => tell(ref.path)); },
    }; return batch; };
    export const onSnapshot = (ref, next, error) => { world.calls.push('watch ' + ref.path); if (!allowed(ref)) { queueMicrotask(() => error(refused())); return () => {}; }
      const entry = { ref, next }; world.listeners.add(entry); queueMicrotask(() => { if (world.listeners.has(entry)) next(snapshot(ref)); }); return () => { world.listeners.delete(entry); }; };
  `;
  return loadOwnSettings(position, { sharedSettingsDistrict: FIRST, firestore: `data:text/javascript;base64,${Buffer.from(fake).toString('base64')}` });
};
const worldOf = (district, docs = {}) => ({ district, docs: new Map(Object.entries(docs)), calls: [], options: [], listeners: new Set(), anyShared: false });
/** The database as browserCarriesDistrict.js leaves it, for a sign-in of the world's district. */
const dbOf = (world) => ({ callerDistrictReady: async () => {}, callerDistrictField: () => (world.district ? { district: world.district } : null) });
const settled = () => new Promise((resolve) => { setTimeout(resolve, 5); });
const own = (district, name) => `districts/${district}/settings/${name}`;

test('the switch ships off, and may leave it only with the browser carrying its district', () => {
  assert.deepEqual([...OWN_SETTINGS_POSITIONS], ['off', 'saveBoth', 'readOwn']);
  assert.ok(OWN_SETTINGS_POSITIONS.includes(OWN_SETTINGS));
  assert.ok(OWN_SETTINGS === 'off' || BROWSER_CARRIES_DISTRICT, 'OWN_SETTINGS asks the sign-in\'s district, which BROWSER_CARRIES_DISTRICT puts on `db`');
  assert.throws(() => ownSettingsConstants('on', FIRST), /OWN_SETTINGS is one of/);
  assert.deepEqual(ownSettingsConstants('off', FIRST), { 'globalThis.__OWN_SETTINGS__': 'false', 'globalThis.__READ_OWN_SETTINGS__': 'false', 'globalThis.__SHARED_SETTINGS_DISTRICT__': 'null' });
  const config = readFileSync(path.join(root, 'vite.config.js'), 'utf8');
  assert.match(config, /\.\.\.ownSettingsConstants\(OWN_SETTINGS, CURRENT_DISTRICT_ID\),/);
  // The browser jobs run the build a school gets: each harness has the constants, at the latest when the switch leaves 'off'.
  for (const harness of ['tests/browser/realRules/vite.config.mjs', ...(OWN_SETTINGS === 'off' ? [] : ['tests/browser/teacherWorkflow/vite.config.mjs'])]) {
    assert.match(readFileSync(path.join(root, harness), 'utf8'), /\.\.\.ownSettingsConstants\(/, harness);
  }
});

test('the two halves go together: while the server reads the district\'s own copy, the screens save it', () => {
  // With the server reading the copies and the screens at 'off', a teacher's save would reach the shared document
  // alone, and the server would go on with the settings as they were. 'saveBoth' is enough: both are saved.
  if (DISTRICT_TENANCY.readDistrictSettings) assert.notEqual(OWN_SETTINGS, 'off', 'readDistrictSettings is on: OWN_SETTINGS is saveBoth or readOwn');
});

test('off: every read, listener and save is the shared document, whoever asks, and the district is never asked', async () => {
  for (const district of [FIRST, SECOND, null]) {
    const world = worldOf(district); world.anyShared = true;
    const module = await load('off', world);
    const db = { callerDistrictReady: () => assert.fail('asked'), callerDistrictField: () => assert.fail('asked') };
    for (const name of SEVEN) {
      world.calls.length = 0;
      await module.readSharedSetting(db, name);
      await module.writeSharedSetting(db, name, { a: 1 });
      module.watchSharedSetting(db, name, () => {}, () => {})();
      assert.deepEqual(world.calls, [`get settings/${name}`, `set settings/${name}`, `watch settings/${name}`]);
    }
  }
});

test('saveBoth, the shared documents\' district: reads the shared one as today, saves both together', async () => {
  for (const name of SEVEN) {
    const world = worldOf(FIRST, { [`settings/${name}`]: { of: 'shared' }, [own(FIRST, name)]: { of: 'an old copy' } });
    const module = await load('saveBoth', world);
    assert.deepEqual((await module.readSharedSetting(dbOf(world), name)).data(), { of: 'shared' });
    const value = { of: 'saved' };
    await module.writeSharedSetting(dbOf(world), name, value);
    assert.deepEqual(world.calls, [`get settings/${name}`, `batch ${own(FIRST, name)} + settings/${name}`]);
    assert.equal(world.docs.get(own(FIRST, name)), value);
    assert.equal(world.docs.get(`settings/${name}`), value);
    assert.deepEqual(world.options, [[], []], 'no options where none are given');
  }
});

test('readOwn, the same district: reads its own copy, the shared one while it has none, and still saves both', async () => {
  const world = worldOf(FIRST, { 'settings/classSchedule': { of: 'shared' } });
  const module = await load('readOwn', world);
  assert.deepEqual((await module.readSharedSetting(dbOf(world), 'classSchedule')).data(), { of: 'shared' });
  await module.writeSharedSetting(dbOf(world), 'classSchedule', { of: 'saved' }, { merge: true });
  assert.deepEqual((await module.readSharedSetting(dbOf(world), 'classSchedule')).path, own(FIRST, 'classSchedule'));
  assert.deepEqual(world.docs.get('settings/classSchedule'), { of: 'saved' }, 'turning the switch back loses nothing');
  assert.deepEqual(world.options, [[{ merge: true }], [{ merge: true }]]);
  assert.deepEqual(world.calls, [`get ${own(FIRST, 'classSchedule')}`, 'get settings/classSchedule', `batch ${own(FIRST, 'classSchedule')} + settings/classSchedule`, `get ${own(FIRST, 'classSchedule')}`]);
});

test('another district, in both positions: its own copy only, to read and to save, and never the shared one', async () => {
  for (const position of ['saveBoth', 'readOwn']) for (const name of SEVEN) {
    const world = worldOf(SECOND, { [`settings/${name}`]: { of: 'district one' } });
    const module = await load(position, world);
    // No copy: the screens take their built-in settings from a document that is not there.
    assert.equal((await module.readSharedSetting(dbOf(world), name)).exists(), false);
    await module.writeSharedSetting(dbOf(world), name, { of: 'district two' });
    assert.deepEqual((await module.readSharedSetting(dbOf(world), name)).data(), { of: 'district two' });
    const seen = [];
    const stop = module.watchSharedSetting(dbOf(world), name, (snapshot) => seen.push(snapshot.path), assert.fail);
    await settled();
    stop();
    assert.deepEqual(seen, [own(SECOND, name)]);
    assert.ok(world.calls.every((call) => !/ settings\//.test(` ${call}`.replace(/districts\/\S+/g, ''))), world.calls.join(', '));
    assert.deepEqual(world.docs.get(`settings/${name}`), { of: 'district one' });
  }
});

test('a sign-in with no district asks for the shared document, as today', async () => {
  const world = worldOf(null, { 'settings/classSchedule': { of: 'shared' } }); world.anyShared = true;
  const module = await load('readOwn', world);
  assert.deepEqual((await module.readSharedSetting(dbOf(world), 'classSchedule')).data(), { of: 'shared' });
  await module.writeSharedSetting(dbOf(world), 'classSchedule', { of: 'saved' });
  assert.deepEqual(world.calls, ['get settings/classSchedule', 'set settings/classSchedule']);
});

test('serverGrading is the platform\'s: one document in every position', async () => {
  for (const position of OWN_SETTINGS_POSITIONS) {
    const world = worldOf(SECOND, { 'settings/serverGrading': { on: true } });
    const module = await load(position, world);
    await module.readSharedSetting(dbOf(world), 'serverGrading');
    assert.deepEqual(world.calls, ['get settings/serverGrading'], position);
  }
});

test('the live bell schedule: the shared one until there is a copy, then the copy, and back', async () => {
  const name = 'classSchedule';
  const world = worldOf(FIRST, { [`settings/${name}`]: { bell: 1 } });
  const module = await load('readOwn', world);
  const seen = [];
  const stop = module.watchSharedSetting(dbOf(world), name, (snapshot) => seen.push([snapshot.path.split('/')[0], snapshot.data()?.bell]), assert.fail);
  assert.equal(typeof stop, 'function', 'the listener is left at once, before the district is known');
  await settled();
  assert.deepEqual(seen, [['settings', 1]]);
  world.docs.set(own(FIRST, name), { bell: 2 }); world.tell(own(FIRST, name));
  assert.deepEqual(seen.at(-1), ['districts', 2]);
  assert.equal(world.listeners.size, 1, 'the shared one is left');
  world.docs.delete(own(FIRST, name)); world.tell(own(FIRST, name));
  await settled();
  assert.deepEqual(seen.at(-1), ['settings', 1]);
  stop();
  assert.equal(world.listeners.size, 0);
  world.tell(`settings/${name}`);
  assert.equal(seen.length, 3);
});

test('a listener left before the sign-in\'s district is known never starts; a refusal reaches the caller', async () => {
  const world = worldOf(FIRST);
  const module = await load('readOwn', world);
  module.watchSharedSetting(dbOf(world), 'classSchedule', assert.fail, assert.fail)();
  await settled();
  assert.deepEqual(world.calls, []);
  const refusals = [];
  world.district = 'not a district id';
  module.watchSharedSetting(dbOf(world), 'classSchedule', assert.fail, (error) => refusals.push(error));
  await settled();
  assert.equal(refusals.length, 1);
});

test('a teacher is told once that the settings could not be read; a student is not', async () => {
  const module = await load('readOwn', worldOf(FIRST));
  const said = [];
  const say = (session) => module.saySettingsUnread(session, (toast) => said.push(toast));
  say({ role: 'student', uid: 's' }); say(null);
  assert.equal(said.length, 0);
  say({ role: 'teacher', uid: 't1' }); say({ role: 'teacher', uid: 't1' });
  assert.equal(said.length, 1);
  assert.equal(said[0].duration, 0, 'it stays until it is closed');
  say({ role: 'teacher', uid: 't2' });
  assert.equal(said.length, 2);
  // Every read App falls back from says so, and only while the switch is on.
  const app = executableSource(readFileSync(path.join(root, 'src/App.jsx'), 'utf8'));
  assert.equal(app.match(/if \(globalThis\.__OWN_SETTINGS__\) saySettingsUnread\(auth\.session, showToast\);/g)?.length, 6);
  assert.equal(app.match(/saySettingsUnread\(/g).length, 6);
});

test('nothing is asked for before the sign-in\'s district is known: a read, a save and the live schedule wait for it', async () => {
  const name = 'classSchedule';
  for (const [position, district, readsFrom, saves] of [
    ['saveBoth', FIRST, `settings/${name}`, `batch ${own(FIRST, name)} + settings/${name}`],
    ['readOwn', FIRST, own(FIRST, name), `batch ${own(FIRST, name)} + settings/${name}`],
    ['saveBoth', SECOND, own(SECOND, name), `set ${own(SECOND, name)}`],
    ['readOwn', SECOND, own(SECOND, name), `set ${own(SECOND, name)}`],
  ]) {
    const world = worldOf(district, { [`settings/${name}`]: { of: 'shared' }, [own(district, name)]: { of: 'own' } });
    const module = await load(position, world);
    // As browserCarriesDistrict.js: the field is null until the token has been read, and `ready` says when.
    let known = null;
    let tokenRead;
    const ready = new Promise((resolve) => { tokenRead = () => { known = { district }; resolve(); }; });
    const db = { callerDistrictReady: () => ready, callerDistrictField: () => known };
    const seen = [];
    const read = module.readSharedSetting(db, name);
    const save = module.writeSharedSetting(db, name, { of: 'saved' });
    const stop = module.watchSharedSetting(db, name, (snapshot) => seen.push(snapshot.path), assert.fail);
    await settled();
    assert.deepEqual(world.calls, [], `${position}, ${district}: nothing is asked for yet`);
    tokenRead();
    assert.equal((await read).path, readsFrom);
    await save;
    await settled();
    stop();
    assert.deepEqual([...world.calls].sort(), [`get ${readsFrom}`, saves, `watch ${readsFrom}`].sort(), `${position}, ${district}`);
    assert.ok(seen.length > 0 && seen.every((path) => path === readsFrom));
  }
});

test('a live bell schedule the rules refuse reaches the caller, from the own copy and from the shared one', async () => {
  const name = 'classSchedule';
  for (const [position, refusedPath] of [['readOwn', own(FIRST, name)], ['saveBoth', `settings/${name}`]]) {
    // The sign-in says the first district; the rules, asked, answer for another one.
    const world = worldOf(FIRST);
    const db = dbOf({ district: FIRST });
    world.district = SECOND;
    const module = await load(position, world);
    const refusals = [];
    const stop = module.watchSharedSetting(db, name, assert.fail, (error) => refusals.push(error.code));
    await settled();
    stop();
    assert.deepEqual([world.calls, refusals], [[`watch ${refusedPath}`], ['permission-denied']], position);
  }
});

test('the own copy answering "missing" twice opens the shared listener once', async () => {
  const name = 'classSchedule';
  const world = worldOf(FIRST, { [`settings/${name}`]: { bell: 1 } });
  const module = await load('readOwn', world);
  const stop = module.watchSharedSetting(dbOf(world), name, () => {}, assert.fail);
  await settled();
  world.tell(own(FIRST, name));
  await settled();
  assert.equal(world.calls.filter((call) => call === `watch settings/${name}`).length, 1);
  stop();
  assert.equal(world.listeners.size, 0);
});
