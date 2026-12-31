// THE SERVER READS A DISTRICT'S OWN SETTINGS, IN THE EMULATOR (the settings move, step 3, the server's half;
// functions/shared/sharedSettingsDocs.mjs, functions/lib/sharedSettings.js).
//
// The server's own code (the shared settings wrapper, and the TEAMS-notice and family-texting modules that read
// and write their switches through it), run inside a district's request (functions/lib/districtRequest.js),
// the district named by requestDistrict() (functions/shared/districtTenancy.mjs), against the real database
// software (the Firestore emulator) through the real Admin SDK:
//
//   1. the switches off (as before R1): district-a and district-b, each with its own copy, both read the shared
//      document; a write reaches the shared document only;
//   2. the read switch on (through the test hook, with the dual write and requestDistrictFromAccount on): district-a and
//      district-b, with different values, each read their own, in a plain read and inside a transaction;
//      district-c, with no copy, gets a missing document, never the shared one, which is the current
//      district's; the current district, with no copy, reads the shared one;
//   3. the dual-write switch on: the current district's write reaches its own copy and the shared document,
//      value for value, in one batch; any other district's its own copy alone, with the read switch on; with it off, the shared document only and the district's copy is untouched;
//   4. both or neither: a write whose district copy, or whose shared document, the database refuses leaves
//      BOTH as they were;
//   5. the three writes keep their merge or replace on each path: disciplineForm and familyMessaging merge
//      (a field the write does not name is kept, in both places), teamsNotices replaces (it is not, in both);
//   6. serverGrading is the platform's: never a district's, whatever the switches;
//   7. as R1 shipped it (dualWriteDistrictSettings on, readDistrictSettings off; R2's two switches stood in as
//      off), one district, the current one: a write reaches the current district's copy and the shared document,
//      value for value, and every read stays on the shared document, a district copy that differs notwithstanding;
//   8. from R2 to the second settings release, and as its undo (issueDistrictClaim and requestDistrictFromAccount
//      on as well, readDistrictSettings off), one district: the same;
//   9. as shipped (readDistrictSettings on too), one district: a write reaches both, and every read is of the
//      district's own copy, the shared one only while there is none.
//
//   npm run test:district-settings-read:emulator
//
// EMULATOR ONLY: the seed refuses anything but the emulator and a demo- project.

import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { DISTRICT_FIELD, DISTRICT_TENANCY, districtTenancy, standInDistrictProfilesForTest } from '../../../functions/shared/districtTenancy.mjs';
import { CURRENT_DISTRICT_ID } from '../../../functions/shared/districtProfileData.mjs';
import { isEmulatorOnlyProject, seedEmulator } from '../../../scripts/lib/districtTestFixture.mjs';
import { standInClaimNotRequired, standInOver } from '../../platform/helpers/claimNotRequired.mjs';

// R5 (claimRequired on as shipped): the callers here carry no district label, and nothing here holds a record
// that names their district, so before R5 the server read them as the current district's. These cases measure
// their own subject, not the claim: claimRequired is stood in as off, by name, and every assertion is as it was
// (tests/platform/helpers/claimNotRequired.mjs says where R5 as shipped is measured). Every switch a case here
// stands in is stood in over that (standInOver), so "as shipped" in this file is as release R2 shipped.
// Not undone: this file runs as its own process, and a hook that undoes it can run before tests registered
// after a top-level await.
standInClaimNotRequired();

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
const { readMessagingSettings, saveMessagingSettings } = functionsRequire('./lib/familyMessageOutbox.js');
const { setTeamsNoticeSwitch } = functionsRequire('./lib/teamsNoticeOutbox.js');

// requestDistrictFromAccount on: requestDistrict() names the request's district (off, it names the one current
// district for every request, and two districts cannot be told apart).
// Every switch off, as before R1: R1 ships dualWriteDistrictSettings (and stampNewWrites) on, and R2 ships
// issueDistrictClaim and requestDistrictFromAccount on, so "off" is said here.
const OFF = { stampNewWrites: false, dualWriteDistrictSettings: false, issueDistrictClaim: false, requestDistrictFromAccount: false };
// R2's two switches off: the switches as R1 shipped them.
const R2_OFF = { issueDistrictClaim: false, requestDistrictFromAccount: false };
// The read switch alone counts as off (a district's copy that writes do not reach would go stale).
const READ = { ...OFF, readDistrictSettings: true, requestDistrictFromAccount: true };
const BOTH = { readDistrictSettings: true, dualWriteDistrictSettings: true, requestDistrictFromAccount: true };

/**
 * The database, except that one batch write, to `refusedPath`, goes instead to a document id the database
 * refuses (`__refused__`, a reserved id): the batch reaches the database and is refused there, as a real failure.
 */
const refusingDb = (refusedPath) => ({
  collection: (name) => db.collection(name),
  batch: () => {
    const batch = db.batch();
    return {
      set: (reference, ...args) => batch.set(reference.path === refusedPath ? reference.parent.doc('__refused__') : reference, ...args),
      commit: () => batch.commit(),
    };
  },
});

// A trigger of a record naming a district runs, with the switch on, only for a district the server knows.
standInDistrictProfilesForTest(Object.fromEntries(['district-a', 'district-b', 'district-c'].map((id) => [id, { name: `District ${id}`, shortName: id, state: 'TX' }])));
const asDistrict = (district, run) => withRecordDistrict('districtSettingsReadTest', run)({ data: { exists: true, data: () => ({ [DISTRICT_FIELD]: district }) } });
const withSwitches = async (switches, run) => {
  const restore = standInOver(switches);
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
  assert.deepEqual(await withSwitches(OFF, readAll), [
    ['shared', 'shared', 'off', 'platform'],
    ['shared', 'shared', 'off', 'platform'],
    ['shared', 'shared', 'off', 'platform'],
  ]);
  await withSwitches(OFF, () => asDistrict('district-a', () => setTeamsNoticeSwitch({ db, mode: 'on', byEmail: 'root@example.test', nowMs: 1000 })));
  assert.equal((await valueAt('disciplineStatus/teamsNotices')).mode, 'on');
  assert.equal(await valueAt('districts/district-a/status/teamsNotices'), undefined, 'no district copy written');
  assert.equal(await valueAt(`districts/${CURRENT_DISTRICT_ID}/status/teamsNotices`), undefined, 'not the current district\'s either');
  await db.doc('disciplineStatus/teamsNotices').set({ mode: 'off' });
});

test('2. read on: two districts with different values each read their own; one with no copy never reads the shared one, the current district does', async () => {
  const read = await withSwitches(BOTH, readAll);
  assert.deepEqual(read, [
    ['a', 'a', 'live', 'platform'],
    ['b', 'b', 'test', 'platform'],
    [undefined, undefined, 'off', 'platform'],
  ]);
  const current = await withSwitches(BOTH, () => asDistrict(CURRENT_DISTRICT_ID, async () => (await getSharedSetting(db, 'classSchedule')).data()?.v));
  assert.equal(current, 'shared', 'the current district, with no copy yet');
});

test('3. dual write on: the current district\'s write reaches its copy and the shared document, any other\'s its own copy; off, the shared one only', async () => {
  const OWN = `districts/${CURRENT_DISTRICT_ID}`;
  await withSwitches(BOTH, () => asDistrict(CURRENT_DISTRICT_ID, () => setTeamsNoticeSwitch({ db, mode: 'on', byEmail: 'root@example.test', nowMs: 2000 })));
  const shared = await valueAt('disciplineStatus/teamsNotices');
  assert.equal(shared.mode, 'on');
  assert.deepEqual(await valueAt(`${OWN}/status/teamsNotices`), shared, 'value for value');
  assert.equal(await valueAt('districts/district-a/status/teamsNotices'), undefined, 'the other districts untouched');

  // Another district's: its own copy, and the shared document stays the current district's.
  await withSwitches(BOTH, () => asDistrict('district-b', () => setTeamsNoticeSwitch({ db, mode: 'off', byEmail: 'root@example.test', nowMs: 2500 })));
  assert.equal((await valueAt('districts/district-b/status/teamsNotices')).mode, 'off');
  assert.deepEqual(await valueAt('disciplineStatus/teamsNotices'), shared, 'the shared document untouched');
  const modes = await withSwitches(BOTH, () => Promise.all([CURRENT_DISTRICT_ID, 'district-b', 'district-a'].map((district) => asDistrict(district, async () => (await getSharedSetting(db, 'teamsNotices')).data()?.mode))));
  assert.deepEqual(modes, ['on', 'off', undefined], 'each its own; district-a, with no copy, none');

  // A merge write, as the family-texting settings are saved.
  await withSwitches(BOTH, () => asDistrict('district-a', () => setSharedSetting(db, 'familyMessaging', { note: 'kept' }, { merge: true })));
  assert.deepEqual(await valueAt('districts/district-a/status/familyMessaging'), { mode: 'live', note: 'kept' }, 'merged into the district\'s copy');
  assert.deepEqual(await valueAt('disciplineStatus/familyMessaging'), { mode: 'off' }, 'the shared document untouched');
  await db.doc(`${OWN}/status/familyMessaging`).set({ mode: 'test' });
  await withSwitches(BOTH, () => asDistrict(CURRENT_DISTRICT_ID, () => setSharedSetting(db, 'familyMessaging', { note: 'kept' }, { merge: true })));
  assert.deepEqual(await valueAt(`${OWN}/status/familyMessaging`), { mode: 'test', note: 'kept' }, 'merged into the current district\'s copy');
  assert.deepEqual(await valueAt('disciplineStatus/familyMessaging'), { mode: 'off', note: 'kept' }, 'and into the shared document');

  // Read on, dual write off: as if both were off. The shared document only, the district's copy untouched.
  await withSwitches(READ, () => asDistrict(CURRENT_DISTRICT_ID, () => setSharedSetting(db, 'teamsNotices', { mode: 'off' })));
  assert.equal((await valueAt('disciplineStatus/teamsNotices')).mode, 'off');
  assert.equal((await valueAt(`${OWN}/status/teamsNotices`)).mode, 'on', 'the district\'s copy is not written');
});

test('4. both or neither: a write the database refuses in either place leaves both as they were', async () => {
  const own = `districts/${CURRENT_DISTRICT_ID}/status/teamsNotices`;
  const shared = 'disciplineStatus/teamsNotices';
  await db.doc(own).set({ mode: 'before-own' });
  await db.doc(shared).set({ mode: 'before-shared' });
  for (const refused of [own, shared]) {
    // eslint-disable-next-line no-await-in-loop
    await withSwitches(BOTH, () => asDistrict(CURRENT_DISTRICT_ID, () => assert.rejects(setSharedSetting(refusingDb(refused), 'teamsNotices', { mode: 'on' }), /reserved|INVALID_ARGUMENT/)));
    // eslint-disable-next-line no-await-in-loop
    assert.deepEqual([await valueAt(own), await valueAt(shared)], [{ mode: 'before-own' }, { mode: 'before-shared' }], `${refused} refused: neither written`);
  }
  // And the same database, refusing nothing, writes both: the refusal above was the only difference.
  await withSwitches(BOTH, () => asDistrict(CURRENT_DISTRICT_ID, () => setSharedSetting(refusingDb('nowhere'), 'teamsNotices', { mode: 'on' })));
  assert.deepEqual([await valueAt(own), await valueAt(shared)], [{ mode: 'on' }, { mode: 'on' }]);
});

test('5. each write merges or replaces as today, on both paths', async () => {
  const places = {
    disciplineForm: [`districts/${CURRENT_DISTRICT_ID}/status/disciplineForm`, 'disciplineStatus/form'],
    familyMessaging: [`districts/${CURRENT_DISTRICT_ID}/status/familyMessaging`, 'disciplineStatus/familyMessaging'],
    teamsNotices: [`districts/${CURRENT_DISTRICT_ID}/status/teamsNotices`, 'disciplineStatus/teamsNotices'],
  };
  const seed = async () => {
    for (const paths of Object.values(places)) for (const where of paths) await db.doc(where).set({ untouched: 'kept?' });
  };
  const write = () => asDistrict(CURRENT_DISTRICT_ID, async () => {
    // As the server writes each: the discipline form's check with { merge: true } (lib/disciplineFormBatch.js),
    // the family-texting settings by the real save (merge), the TEAMS switch by the real save (replace).
    await setSharedSetting(db, 'disciplineForm', { ok: true }, { merge: true });
    await saveMessagingSettings({ db, input: { mode: 'off' }, byEmail: 'root@example.test', nowMs: 3000 });
    await setTeamsNoticeSwitch({ db, mode: 'off', byEmail: 'root@example.test', nowMs: 3000 });
  });
  const kept = async (where) => (await valueAt(where))?.untouched ?? null;
  // Switches off: the semantics before R1 on the shared document; the district's copies not written.
  await seed();
  await withSwitches(OFF, write);
  assert.deepEqual(await Promise.all(Object.values(places).map(([, shared]) => kept(shared))), ['kept?', 'kept?', null], 'today: merge, merge, replace');
  assert.deepEqual(await Promise.all(Object.values(places).map(([own]) => kept(own))), ['kept?', 'kept?', 'kept?'], 'the district\'s copies untouched');
  // Dual write on: the same, on both paths.
  await seed();
  await withSwitches(BOTH, write);
  for (const [name, paths] of Object.entries(places)) {
    const expected = name === 'teamsNotices' ? null : 'kept?';
    // eslint-disable-next-line no-await-in-loop
    assert.deepEqual(await Promise.all(paths.map(kept)), [expected, expected], `${name}: the same on both paths`);
    // eslint-disable-next-line no-await-in-loop
    const [own, shared] = await Promise.all(paths.map(valueAt));
    assert.deepEqual(own, shared, `${name}: value for value`);
  }
});

test('6. serverGrading is never a district\'s', async () => {
  await withSwitches(BOTH, () => asDistrict('district-a', () => setSharedSetting(db, 'serverGrading', { v: 'platform-2' })));
  assert.deepEqual(await valueAt('settings/serverGrading'), { v: 'platform-2' });
  assert.deepEqual(await valueAt('districts/district-a/settings/serverGrading'), { v: 'never' }, 'not written');
  const read = await withSwitches(BOTH, () => asDistrict('district-a', async () => (await getSharedSetting(db, 'serverGrading')).data().v));
  assert.equal(read, 'platform-2', 'not read');
});

// One district, the current one, under the switches in force: a write reaches the current district's copy and the
// shared document, value for value, and no other district's; every read stays on the shared document.
const oneDistrictWriteAndRead = async () => {
  const own = `districts/${CURRENT_DISTRICT_ID}/status/teamsNotices`;
  const shared = 'disciplineStatus/teamsNotices';
  await db.doc(shared).set({ mode: 'off' });
  await db.doc(own).delete();
  // A copy of the current district's that differs from the shared document: no read may take it.
  await db.doc(`districts/${CURRENT_DISTRICT_ID}/settings/classSchedule`).set({ v: 'current-copy' });
  const othersOf = () => Promise.all(['district-a', 'district-b', 'district-c'].map((other) => valueAt(`districts/${other}/status/teamsNotices`)));
  const othersBefore = await othersOf();
  await asDistrict(CURRENT_DISTRICT_ID, () => setTeamsNoticeSwitch({ db, mode: 'on', byEmail: 'root@example.test', nowMs: 4000 }));
  const [ownNow, sharedNow] = [await valueAt(own), await valueAt(shared)];
  assert.equal(sharedNow.mode, 'on', 'the shared document is written');
  assert.deepEqual(ownNow, sharedNow, 'and the current district\'s copy, value for value');
  assert.deepEqual(await othersOf(), othersBefore, 'no other district\'s copy is touched');
  await db.doc(own).set({ mode: 'own-only' });
  const read = await asDistrict(CURRENT_DISTRICT_ID, async () => [
    (await getSharedSetting(db, 'classSchedule')).data()?.v,
    await db.runTransaction(async (transaction) => (await txGetSharedSetting(db, transaction, 'classSchedule')).data()?.v),
    (await getSharedSetting(db, 'teamsNotices')).data()?.mode,
  ]);
  assert.deepEqual(read, ['shared', 'shared', 'on'], 'reads stay on the shared document');
};

test('7. as R1 shipped it, one district: a write reaches the current district\'s copy and the shared document; reads stay on the shared one', async () => {
  // R2's two switches stood in as off: the request is the current district's, as every request is with
  // requestDistrictFromAccount off.
  await withSwitches({ ...R2_OFF, readDistrictSettings: false }, async () => {
    assert.deepEqual([districtTenancy().dualWriteDistrictSettings, districtTenancy().readDistrictSettings, districtTenancy().requestDistrictFromAccount], [true, false, false], 'as R1 shipped it: dual write on, read off');
    await oneDistrictWriteAndRead();
  });
});

test('8. from R2 to the second settings release, one district: the same; the request is the record\'s district, the current one', async () => {
  // The read switch stood in as off, the rest as shipped. requestDistrictFromAccount is on, so the request is the
  // triggering record's district; in one district that is the current one, and nothing changes.
  await withSwitches({ readDistrictSettings: false }, async () => {
    assert.deepEqual([districtTenancy().dualWriteDistrictSettings, districtTenancy().readDistrictSettings, districtTenancy().requestDistrictFromAccount, districtTenancy().issueDistrictClaim], [true, false, true, true], 'dual write on, read off, R2 on');
    await oneDistrictWriteAndRead();
  });
});

test('9. as shipped, one district: a write reaches both, and every read is of the district\'s own copy; the shared document only while there is none', async () => {
  assert.deepEqual([DISTRICT_TENANCY.dualWriteDistrictSettings, DISTRICT_TENANCY.readDistrictSettings, DISTRICT_TENANCY.requestDistrictFromAccount, DISTRICT_TENANCY.issueDistrictClaim], [true, true, true, true]);
  const ownSchedule = db.doc(`districts/${CURRENT_DISTRICT_ID}/settings/classSchedule`);
  const readAll = () => asDistrict(CURRENT_DISTRICT_ID, async () => [
    (await getSharedSetting(db, 'classSchedule')).data()?.v,
    await db.runTransaction(async (transaction) => (await txGetSharedSetting(db, transaction, 'classSchedule')).data()?.v),
  ]);
  await db.doc('settings/classSchedule').set({ v: 'shared' });
  await ownSchedule.set({ v: 'own' });
  assert.deepEqual(await readAll(), ['own', 'own']);
  await ownSchedule.delete();
  assert.deepEqual(await readAll(), ['shared', 'shared']);
  await asDistrict(CURRENT_DISTRICT_ID, () => setSharedSetting(db, 'teamsNotices', { mode: 'test' }));
  for (const where of ['disciplineStatus/teamsNotices', `districts/${CURRENT_DISTRICT_ID}/status/teamsNotices`]) {
    // eslint-disable-next-line no-await-in-loop
    assert.deepEqual((await db.doc(where).get()).data(), { mode: 'test' }, where);
  }
});
