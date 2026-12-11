// THE SERVER READS A DISTRICT'S OWN SETTINGS, IN THE EMULATOR (the settings move, step 3, the server's half;
// functions/shared/sharedSettingsDocs.mjs, functions/lib/sharedSettings.js).
//
// The server's own code (the shared settings wrapper, and the TEAMS-notice and family-texting modules that read
// and write their switches through it), run inside a district's request (functions/lib/districtRequest.js),
// against the real database software (the Firestore emulator) through the real Admin SDK:
//
//   1. the switches off (as shipped): district-a and district-b, each with its own copy, both read the shared
//      document; a write reaches the shared document only;
//   2. the read switch on (through the test hook): district-a and district-b, with different values, each read
//      their own, in a plain read and inside a transaction; district-c, with no copy, reads the shared one;
//      outside any request, the shared one;
//   3. the dual-write switch on: a district's write reaches its own copy and the shared document, value for
//      value; with it off, the shared document only and the district's copy is untouched;
//   4. serverGrading is the platform's: never a district's, whatever the switches.
//
//   npm run test:district-settings-read:emulator
//
// EMULATOR ONLY: the seed refuses anything but the emulator and a demo- project.

import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { DISTRICT_FIELD, standInDistrictTenancyForTest } from '../../../functions/shared/districtTenancy.mjs';
import { isEmulatorOnlyProject, seedEmulator } from '../../../scripts/lib/districtTestFixture.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const PROJECT = process.env.GCLOUD_PROJECT || 'demo-district-settings-read';
assert.ok(process.env.FIRESTORE_EMULATOR_HOST, 'This test runs only inside the Firestore emulator (npm run test:district-settings-read:emulator).');
assert.ok(isEmulatorOnlyProject(PROJECT), `"${PROJECT}" is not a demo- project.`);

const functionsRequire = createRequire(path.join(repoRoot, 'functions/index.js'));
const { initializeApp } = functionsRequire('firebase-admin/app');
const { getFirestore } = functionsRequire('firebase-admin/firestore');
const db = getFirestore(initializeApp({ projectId: PROJECT }, 'district-settings-read-emulator-test'));
const { getSharedSetting, txGetSharedSetting, setSharedSetting } = functionsRequire('./lib/sharedSettings.js');
const { withRecordDistrict } = functionsRequire('./lib/districtRequest.js');
const { readMessagingSettings } = functionsRequire('./lib/familyMessageOutbox.js');
const { setTeamsNoticeSwitch } = functionsRequire('./lib/teamsNoticeOutbox.js');

const READ = { readDistrictSettings: true };
const BOTH = { readDistrictSettings: true, dualWriteDistrictSettings: true };

const asDistrict = (district, run) => withRecordDistrict('districtSettingsReadTest', run)({ data: { exists: true, data: () => ({ [DISTRICT_FIELD]: district }) } });
const withSwitches = async (switches, run) => {
  const restore = standInDistrictTenancyForTest(switches);
  try {
    return await run();
  } finally {
    restore();
  }
};
const readAll = () => Promise.all(['district-a', 'district-b', 'district-c'].map((district) => asDistrict(district, async () => [
  (await getSharedSetting(db, 'classSchedule')).data()?.v,
  await db.runTransaction(async (transaction) => (await txGetSharedSetting(db, transaction, 'classSchedule')).data()?.v),
  (await readMessagingSettings(db)).mode,
  (await getSharedSetting(db, 'serverGrading')).data()?.v,
])));
const valueAt = async (documentPath) => (await db.doc(documentPath).get()).data();

test.before(async () => {
  await seedEmulator(db, {
    'settings/classSchedule': { v: 'shared' },
    'settings/serverGrading': { v: 'platform' },
    'disciplineStatus/familyMessaging': { mode: 'off' },
    'disciplineStatus/teamsNotices': { mode: 'off' },
    'districts/district-a/settings/classSchedule': { v: 'a' },
    'districts/district-b/settings/classSchedule': { v: 'b' },
    'districts/district-a/status/familyMessaging': { mode: 'live' },
    'districts/district-b/status/familyMessaging': { mode: 'test', testDistrictIds: ['123456'] },
    // A copy no server code may ever read: serverGrading is the platform's (P3).
    'districts/district-a/settings/serverGrading': { v: 'never' },
  }, { project: PROJECT });
});

test('1. switches off: every district reads the shared document; a write reaches the shared document only', async () => {
  assert.deepEqual(await readAll(), [
    ['shared', 'shared', 'off', 'platform'],
    ['shared', 'shared', 'off', 'platform'],
    ['shared', 'shared', 'off', 'platform'],
  ]);
  await asDistrict('district-a', () => setTeamsNoticeSwitch({ db, mode: 'on', byEmail: 'root@example.test', nowMs: 1000 }));
  assert.equal((await valueAt('disciplineStatus/teamsNotices')).mode, 'on');
  assert.equal(await valueAt('districts/district-a/status/teamsNotices'), undefined, 'no district copy written');
  await db.doc('disciplineStatus/teamsNotices').set({ mode: 'off' });
});

test('2. read on: two districts with different values each read their own; a district with no copy, and no request, read the shared one', async () => {
  const read = await withSwitches(READ, readAll);
  assert.deepEqual(read, [
    ['a', 'a', 'live', 'platform'],
    ['b', 'b', 'test', 'platform'],
    ['shared', 'shared', 'off', 'platform'],
  ]);
  const outside = await withSwitches(READ, async () => (await getSharedSetting(db, 'classSchedule')).data().v);
  assert.equal(outside, 'shared', 'outside any request: the shared document');
});

test('3. dual write on: a district\'s write reaches its copy and the shared document; off, the shared one only', async () => {
  await withSwitches(BOTH, () => asDistrict('district-b', () => setTeamsNoticeSwitch({ db, mode: 'on', byEmail: 'root@example.test', nowMs: 2000 })));
  const own = await valueAt('districts/district-b/status/teamsNotices');
  const shared = await valueAt('disciplineStatus/teamsNotices');
  assert.equal(own.mode, 'on');
  assert.deepEqual(own, shared, 'value for value');
  assert.equal(await valueAt('districts/district-a/status/teamsNotices'), undefined, 'the other district untouched');
  // Read back as district-b and district-a, the read switch on.
  const modes = await withSwitches(BOTH, () => Promise.all(['district-b', 'district-a'].map((district) => asDistrict(district, async () => (await getSharedSetting(db, 'teamsNotices')).data().mode))));
  assert.deepEqual(modes, ['on', 'on'], 'district-b its own copy; district-a, with no copy, the shared one');

  // A merge write, as the family-texting settings are saved.
  await withSwitches(BOTH, () => asDistrict('district-a', () => setSharedSetting(db, 'familyMessaging', { note: 'kept' }, { merge: true })));
  assert.deepEqual(await valueAt('districts/district-a/status/familyMessaging'), { mode: 'live', note: 'kept' }, 'merged into the district\'s copy');
  assert.deepEqual(await valueAt('disciplineStatus/familyMessaging'), { mode: 'off', note: 'kept' }, 'merged into the shared document');

  // Read on, dual write off: the shared document only, the district's copy untouched.
  await withSwitches(READ, () => asDistrict('district-b', () => setSharedSetting(db, 'teamsNotices', { mode: 'off' })));
  assert.equal((await valueAt('disciplineStatus/teamsNotices')).mode, 'off');
  assert.equal((await valueAt('districts/district-b/status/teamsNotices')).mode, 'on', 'the district\'s copy is not written');
});

test('4. serverGrading is never a district\'s', async () => {
  await withSwitches(BOTH, () => asDistrict('district-a', () => setSharedSetting(db, 'serverGrading', { v: 'platform-2' })));
  assert.deepEqual(await valueAt('settings/serverGrading'), { v: 'platform-2' });
  assert.deepEqual(await valueAt('districts/district-a/settings/serverGrading'), { v: 'never' }, 'not written');
  const read = await withSwitches(BOTH, () => asDistrict('district-a', async () => (await getSharedSetting(db, 'serverGrading')).data().v));
  assert.equal(read, 'platform-2', 'not read');
});
