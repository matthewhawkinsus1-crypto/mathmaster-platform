// THE BROWSER'S DISTRICT MODULE (src/platform/district/districtSettings.js;
// docs/plans/2026-12-10-browser-district-module-design.md, stage A).
//
// Proven here:
//   - its settings are a copy of the current district's profile, value for
//     value, and the values the moved literals held;
//   - an unknown setting or document name throws;
//   - with the real Web SDK (a database built offline), every shared settings
//     name is today's document;
//   - NOTHING THE BROWSER WRITES CHANGES: the module's own code, run against a
//     recording Firestore, makes byte for byte the calls the code it replaces
//     made (the same path, the very value, the same options or none), and
//     adds nothing of its own: no district, no field, no second write;
//   - it imports only Firestore's document helpers and the import-free path
//     map, nothing from the profile.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

import { DEFAULT_PASSING_SCORE } from '../../functions/shared/testCyclePolicy.mjs';
import { PLATFORM_DEFAULT_PROFILE, districtSetting as profileSetting, resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import { SHARED_SETTINGS_DOCS, SHARED_SETTINGS_NAMES, SharedSettingsError } from '../../functions/shared/sharedSettingsDocs.mjs';
import { CURRENT_DISTRICT_SETTINGS, callerDistrict, districtSetting, sharedSettingRef } from '../../src/platform/district/districtSettings.js';
import { executableSource } from './helpers/sourceContract.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const MODULE = 'src/platform/district/districtSettings.js';
const read = (file) => executableSource(readFileSync(path.join(root, file), 'utf8'));

test('the settings are a copy of the current district\'s profile, value for value', () => {
  const current = resolveDistrictProfile();
  assert.deepEqual(Object.keys(CURRENT_DISTRICT_SETTINGS).sort(), ['passingScore', 'periodName', 'periodsPerDay', 'termName', 'timeZone']);
  for (const [name, value] of Object.entries(CURRENT_DISTRICT_SETTINGS)) {
    assert.equal(value, profileSetting(name, current), `${name} is the district's own`);
    assert.equal(districtSetting(name), value, `districtSetting('${name}') reads the copy`);
  }
  assert.ok(Object.isFrozen(CURRENT_DISTRICT_SETTINGS));
});

test('the moved literals read the very values they held', () => {
  assert.equal(districtSetting('timeZone'), 'America/Chicago', 'supportEvidenceStore.js held this zone');
  assert.equal(districtSetting('passingScore'), 70, 'the workspace\'s grade colour turned at 70');
  assert.equal(districtSetting('passingScore'), DEFAULT_PASSING_SCORE);
  assert.match(read('src/platform/supportEvidence/supportEvidenceStore.js'), /todayKey: zonedDateKey\(nowValue, districtSetting\('timeZone'\)\)/);
  assert.doesNotMatch(read('src/platform/supportEvidence/supportEvidenceStore.js'), /America\/Chicago/);
  assert.match(read('src/app/student/assignmentWorkspaceView.jsx'), /recordedGrade >= districtSetting\('passingScore'\) \? 'var\(--mm-success\)'/);
  // The class period's word (decision B4) defaults to what every screen says today: "Period 3".
  assert.equal(PLATFORM_DEFAULT_PROFILE.settings.periodName, 'period');
});

test('an unknown setting throws; so does an unknown shared document, before a reference is made', () => {
  for (const name of ['timezone', 'studentIdFormat', '', undefined, 'constructor', 'toString']) {
    assert.throws(() => districtSetting(name), /Unknown district setting/, String(name));
  }
  const db = getFirestore(initializeApp({ projectId: 'made-up-project', apiKey: 'made-up' }, 'district-settings-refs'));
  for (const name of ['policy', 'form', '', undefined, 'constructor']) assert.throws(() => sharedSettingRef(db, name), SharedSettingsError, String(name));
});

test('with the real Web SDK, every shared settings name is the document it was before', () => {
  const db = getFirestore(initializeApp({ projectId: 'made-up-project', apiKey: 'made-up' }, 'district-settings-paths'));
  const today = {
    classSchedule: 'settings/classSchedule', gradingPeriods: 'settings/gradingPeriods', courseProfiles: 'settings/courseProfiles',
    assignmentFolders: 'settings/assignmentFolders', classPacing: 'settings/classPacing', weeklyPathGoals: 'settings/weeklyPathGoals',
    skillOverrides: 'settings/skillOverrides', serverGrading: 'settings/serverGrading',
    disciplineForm: 'disciplineStatus/form', familyMessaging: 'disciplineStatus/familyMessaging', teamsNotices: 'disciplineStatus/teamsNotices',
  };
  assert.deepEqual(Object.keys(SHARED_SETTINGS_DOCS).sort(), Object.keys(today).sort());
  for (const [name, where] of Object.entries(today)) assert.equal(sharedSettingRef(db, name).path, where, name);
});

// ---------------------------------------------------------------------------
// The module's own code, run against a Firestore that records every call.

const loadRecorded = async () => {
  const calls = [];
  globalThis.__districtSettingsCalls = calls;
  const fake = `
    const record = (call) => globalThis.__districtSettingsCalls.push(call);
    export const doc = (db, ...segments) => ({ db, path: segments.join('/') });
    export const getDoc = (...args) => { record(['getDoc', ...args]); return 'snapshot'; };
    export const onSnapshot = (...args) => { record(['onSnapshot', ...args]); return 'unsubscribe'; };
    export const setDoc = (...args) => { record(['setDoc', ...args]); return 'written'; };
    export const writeBatch = () => { throw new Error('a batch with OWN_SETTINGS off'); };
  `;
  const mapUrl = pathToFileURL(path.join(root, 'functions/shared/sharedSettingsDocs.mjs')).href;
  const source = readFileSync(path.join(root, MODULE), 'utf8')
    .replace("from 'firebase/firestore'", `from 'data:text/javascript;base64,${Buffer.from(fake).toString('base64')}'`)
    .replace("from '../../../functions/shared/sharedSettingsDocs.mjs'", `from '${mapUrl}'`);
  const module = await import(`data:text/javascript;base64,${Buffer.from(`${source}\n// ${Math.random()}`).toString('base64')}`);
  return { module, calls };
};
/** A call as it would go to the server: its kind, the document's path, and every other argument exactly. */
const wire = ([kind, ref, ...rest]) => JSON.stringify([kind, ref.path, ...rest]);

test('NOTHING THE BROWSER WRITES CHANGES: each write is the call it replaces, byte for byte, with nothing added', async () => {
  const { module, calls } = await loadRecorded();
  const db = { name: 'the database' };
  const value = { byClass: { 'class-1': { pace: 2 } }, updatedAt: '2026-12-10T00:00:00.000Z' };
  const merge = { merge: true };
  for (const name of SHARED_SETTINGS_NAMES) {
    const [collection, id] = SHARED_SETTINGS_DOCS[name];
    // Today's code: setDoc(doc(db, collection, id), value) and setDoc(doc(db, collection, id), value, options).
    const before = [['setDoc', { path: `${collection}/${id}` }, value], ['setDoc', { path: `${collection}/${id}` }, value, merge]].map(wire);
    calls.length = 0;
    assert.equal(module.writeSharedSetting(db, name, value), 'written');
    assert.equal(module.writeSharedSetting(db, name, value, merge), 'written');
    assert.deepEqual(calls.map(wire), before, name);
    // The very objects, unchanged: no district, no field, nothing copied in.
    assert.equal(calls[0].length, 3, 'no options when none are given');
    assert.equal(calls[0][2], value);
    assert.equal(calls[1][3], merge);
    assert.equal(calls[0][1].db, db);
  }
  assert.deepEqual(value, { byClass: { 'class-1': { pace: 2 } }, updatedAt: '2026-12-10T00:00:00.000Z' });
});

test('a read is getDoc of the same document; a listener onSnapshot of it with the caller\'s own callbacks', async () => {
  const { module, calls } = await loadRecorded();
  const db = { name: 'the database' };
  const next = () => {};
  const error = () => {};
  for (const name of SHARED_SETTINGS_NAMES) {
    const where = SHARED_SETTINGS_DOCS[name].join('/');
    calls.length = 0;
    assert.equal(module.readSharedSetting(db, name), 'snapshot');
    assert.equal(module.watchSharedSetting(db, name, next, error), 'unsubscribe');
    assert.deepEqual(calls.map(([kind, ref]) => [kind, ref.path]), [['getDoc', where], ['onSnapshot', where]], name);
    assert.equal(calls[0].length, 2);
    assert.deepEqual(calls[1].slice(2), [next, error]);
    assert.equal(module.sharedSettingRef(db, name).path, where);
  }
});

// ---------------------------------------------------------------------------
// The caller's district: the session's, which carries the sign-in's claim, or null.

/** toSession as src/auth/AuthProvider.jsx has it, run on its own (its display name helper stubbed). */
const toSession = (() => {
  const source = read('src/auth/AuthProvider.jsx');
  const start = source.indexOf('function toSession(firebaseUser, claims, resolution) {');
  assert.ok(start >= 0, 'AuthProvider.jsx turns the claims into the session in toSession');
  const end = source.indexOf('\n}\n', start);
  return new Function('sessionDisplayName', `${source.slice(start, end + 2)}\nreturn toSession;`)(() => 'A Name');
})();
const user = { uid: 'u1', email: 'teacher@example.org', photoURL: null };

test('the session carries the sign-in\'s district claim, and callerDistrict answers it', () => {
  const session = toSession(user, { role: 'teacher', district: 'district-a' });
  assert.equal(session.district, 'district-a');
  assert.equal(callerDistrict(session), 'district-a');
});

test('no claim, today\'s every sign-in, is no district: the session says null and callerDistrict answers null', () => {
  for (const claims of [{ role: 'teacher' }, { role: 'student', studentId: 's1' }, { role: 'teacher', district: '' }, { role: 'teacher', district: null }]) {
    const session = toSession(user, claims);
    assert.equal(session.district, null, JSON.stringify(claims));
    assert.equal(callerDistrict(session), null, JSON.stringify(claims));
  }
  // Every other field of the session is what it was.
  assert.deepEqual(Object.keys(toSession(user, { role: 'teacher' })), ['uid', 'role', 'studentId', 'district', 'email', 'displayName', 'photoURL', 'classPeriod', 'accessLevel', 'isRootAdmin', 'serverSaysAdmin', 'assignmentRepairer']);
});

test('a malformed claim, or no session at all, answers no district and never throws', () => {
  for (const district of [7, true, ['district-a'], { id: 'district-a' }]) {
    assert.equal(callerDistrict(toSession(user, { role: 'teacher', district })), null, JSON.stringify(district));
  }
  for (const session of [null, undefined, {}, { district: '' }]) assert.equal(callerDistrict(session), null, JSON.stringify(session));
});

test('the claims are read in one place: toSession; the module reads none', () => {
  assert.doesNotMatch(read(MODULE), /\bclaims\b|getIdTokenResult/);
  // (The word boundary: claims.districtAdmin, the district administrators' screens' label, is not the district.)
  assert.equal(read('src/auth/AuthProvider.jsx').match(/claims\.district\b/g)?.length, 1);
  assert.equal(read(MODULE).match(/session\??\.district/g)?.length, 3, 'callerDistrict reads the session\'s district');
});

test('it imports only Firestore\'s document helpers and the import-free path map', () => {
  assert.deepEqual(read(MODULE).match(/^import .*$/gm), [
    "import { doc, getDoc, onSnapshot, setDoc, writeBatch } from 'firebase/firestore';",
    "import { DISTRICT_SETTINGS_PLACES, districtSettingsPath, sharedSettingsPath } from '../../../functions/shared/sharedSettingsDocs.mjs';",
  ]);
  assert.doesNotMatch(read('functions/shared/sharedSettingsDocs.mjs'), /^\s*import\b/m);
});

// The settings design's browser half: each of the 17 references, in six files, now reaches its document through here.
test('every browser file that reached a shared settings document reaches the same one through the accessor', () => {
  const expected = {
    'src/App.jsx': [/readSharedSetting\(db, 'classSchedule'\)/, /watchSharedSetting\(\s*db,\s*'classSchedule',/, /readSharedSetting\(db, 'courseProfiles'\)/, /readSharedSetting\(db, GRADING_PERIOD_SETTINGS_DOC\)/, /readSharedSetting\(db, 'assignmentFolders'\)/],
    'src/app/teacher/controls/classSettingsControls.js': [/const saved = await readSharedSetting\(db, 'classSchedule'\);[\s\S]*?await sayIfNotSent\(toastInfo, writeSharedSetting\(db, 'classSchedule', normalized\)\);/, /await sayIfNotSent\(toastInfo, writeSharedSetting\(db, 'courseProfiles', \{ profiles: normalized, updatedAt: new Date\(\)\.toISOString\(\) \}\)\);/],
    'src/app/teacher/controls/assignmentLibraryControls.js': [/await sayIfNotSent\(toastInfo, writeSharedSetting\(db, 'assignmentFolders', \{ paths: normalized \}\)\);/, /await sayIfNotSent\(toastInfo, writeSharedSetting\(db, GRADING_PERIOD_SETTINGS_DOC, \{/],
    'src/components/teacher/next/PointsAndPasses.jsx': [/await readSharedSetting\(db, GRADING_PERIOD_SETTINGS_DOC\)/],
    'src/platform/grades/responseDetailStore.js': [/splitSwitchOn\(\(await readSharedSetting\(db, 'serverGrading'\)\)\.data\(\)\)/],
    'src/platform/path/pathStore.js': [/readSharedSetting\(db, PACING_DOC\)/, /writeSharedSetting\(db, PACING_DOC, \{/, /readSharedSetting\(db, WEEKLY_GOAL_DOC\)/, /writeSharedSetting\(db, WEEKLY_GOAL_DOC, \{/, /readSharedSetting\(db, OVERRIDES_DOC\)/, /writeSharedSetting\(db, OVERRIDES_DOC, \{/],
  };
  for (const [file, patterns] of Object.entries(expected)) {
    const source = read(file);
    patterns.forEach((pattern) => assert.match(source, pattern, `${file}: ${pattern}`));
  }
  // The names the constants hold are the documents they named before.
  assert.match(read('src/platform/student/gradingPeriods.js'), /export const GRADING_PERIOD_SETTINGS_DOC = 'gradingPeriods';/);
  const pathStore = read('src/platform/path/pathStore.js');
  assert.match(pathStore, /export const PACING_DOC = 'classPacing';/);
  assert.match(pathStore, /export const WEEKLY_GOAL_DOC = 'weeklyPathGoals';/);
  assert.match(pathStore, /export const OVERRIDES_DOC = 'skillOverrides';/);
});
