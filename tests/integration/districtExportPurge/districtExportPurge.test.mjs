// EXPORT, THEN PURGE, OF A MADE-UP DISTRICT, END TO END, IN THE EMULATOR.
//
// The platform tests (tests/platform/districtExport.test.mjs,
// districtPurge.test.mjs) run on a small fake database. This runs the real
// scripts, as an operator would type them, against the real database
// software (the Firestore emulator) through the real Admin SDK, so that what
// the fake assumes about the database (how documents are listed, records
// under a parent that is gone, what a date or a link looks like) is held
// against the real thing.
//
//   npm run test:district-export-purge:emulator
//
// EMULATOR ONLY. The project is a `demo-` project, which no real database
// can be, and the test stops at once if it is not pointed at the emulator.

import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { resolveDistrictProfile } from '../../../functions/shared/districtProfile.mjs';
import { DEFAULT_PURGE_AFTER_END_DAYS } from '../../../functions/shared/districtRecord.mjs';
import { encodeFirestoreValue, exportFileFor } from '../../../scripts/lib/districtExport.mjs';
import { CERTIFICATE_FILE, CERTIFICATE_TEXT_FILE } from '../../../scripts/lib/districtPurge.mjs';
import { readExportFile } from '../../../scripts/lib/districtExportVerify.mjs';
import { UNLISTED_SUBCOLLECTION, isEmulatorOnlyProject, platformFixture, seedEmulator, testDistrictFixture, testDistrictRecord } from '../../../scripts/lib/districtTestFixture.mjs';
import { TENANCY_COLLECTIONS } from '../../platform/tenancy/tenancyInventory.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const PROJECT = process.env.GCLOUD_PROJECT || 'demo-district-export-purge';
const HOST = process.env.FIRESTORE_EMULATOR_HOST;
assert.ok(HOST, 'This test runs only inside the Firestore emulator (npm run test:district-export-purge:emulator).');
assert.ok(isEmulatorOnlyProject(PROJECT), `"${PROJECT}" is not a demo- project.`);

const functionsRequire = createRequire(path.join(repoRoot, 'functions/index.js'));
const { initializeApp } = functionsRequire('firebase-admin/app');
const { getFirestore, Timestamp, GeoPoint } = functionsRequire('firebase-admin/firestore');
const db = getFirestore(initializeApp({ projectId: PROJECT }));
const values = {
  timestamp: (iso) => Timestamp.fromDate(new Date(iso)),
  reference: (documentPath) => db.doc(documentPath),
  bytes: (text) => Buffer.from(text),
  geopoint: (latitude, longitude) => new GeoPoint(latitude, longitude),
};

const workDirectory = fs.mkdtempSync(path.join(os.tmpdir(), 'district-e2e-'));
test.after(() => fs.rmSync(workDirectory, { recursive: true, force: true }));
let directoryCount = 0;
const newDirectory = (name) => path.join(workDirectory, `${name}-${directoryCount += 1}`);

const clearDatabase = async () => {
  const response = await fetch(`http://${HOST}/emulator/v1/projects/${PROJECT}/databases/(default)/documents`, { method: 'DELETE' });
  assert.equal(response.status, 200);
};
/** Every document in the database, as { path: data in the export's JSON form }. */
const everything = async () => {
  const found = {};
  const walk = async (collection) => {
    for (const ref of await collection.listDocuments()) {
      const snapshot = await ref.get();
      if (snapshot.exists) found[ref.path] = encodeFirestoreValue(snapshot.data());
      for (const sub of await ref.listCollections()) await walk(sub);
    }
  };
  for (const collection of await db.listCollections()) await walk(collection);
  return found;
};
const script = (name, args) => spawnSync(process.execPath, [`scripts/${name}`, ...args], { cwd: repoRoot, encoding: 'utf8', env: { ...process.env, FIRESTORE_EMULATOR_HOST: HOST } });
const exportedRecords = (exportDir) => {
  const manifest = JSON.parse(fs.readFileSync(path.join(exportDir, 'manifest.json'), 'utf8'));
  const records = Object.fromEntries(manifest.collections.flatMap((entry) => readExportFile(path.join(exportDir, exportFileFor(entry.collection))).map((record) => [record.path, record])));
  return { manifest, records };
};
const daysAgo = (days) => new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();

test('two stamped districts: one is exported and purged; the other and the platform are left exactly as they were', async () => {
  await clearDatabase();
  // Each district's own copies of the platform's status documents (districts/{id}/status/{name}, the settings copy
  // tool's place): exported and deleted with their district, the other district's left alone.
  const statusCopies = (district) => ({
    [`districts/${district}/status/familyMessaging`]: { mode: 'off', testDistrictIds: [] },
    [`districts/${district}/status/teamsNotices`]: { mode: 'off' },
  });
  const north = { ...testDistrictFixture({ district: 'north-test', students: 3, values }), ...statusCopies('north-test') };
  const south = { ...testDistrictFixture({ district: 'south-test', students: 2, values }), ...statusCopies('south-test') };
  const platform = platformFixture({ values });
  await seedEmulator(db, { ...north, ...south, ...platform }, { project: PROJECT });
  const seeded = await everything();
  assert.equal(Object.keys(seeded).length, Object.keys(north).length + Object.keys(south).length + Object.keys(platform).length);
  const othersBefore = Object.fromEntries(Object.entries(seeded).filter(([place]) => !Object.hasOwn(north, place)));

  // ---- Export, as an operator types it. ----
  const exportDir = newDirectory('export');
  const exported = script('export-district-data.mjs', ['--district', 'north-test', '--execute', '--project', PROJECT, '--out', exportDir, '--operator', 'Test Operator']);
  assert.equal(exported.status, 0, exported.stdout + exported.stderr);
  assert.match(exported.stderr, /^Backend: the EMULATORS \(Firestore at [^)]+\) for demo-[a-z0-9-]+, not a real project\.$/m);
  const verified = script('verify-district-export.mjs', [exportDir]);
  assert.equal(verified.status, 0, verified.stdout + verified.stderr);

  const { manifest, records } = exportedRecords(exportDir);
  // Exactly the district's records: none of the other district's, none of the platform's.
  assert.deepEqual(Object.keys(records).sort(), Object.keys(north).sort());
  assert.deepEqual([manifest.district, manifest.project, manifest.ownership, manifest.complete], ['north-test', PROJECT, 'stamped', true]);
  assert.deepEqual(await everything(), seeded, 'the export wrote nothing to the database');
  // What the records hold is what the database holds, with the database's own value kinds written out.
  Object.keys(north).forEach((place) => assert.deepEqual(records[place].data, seeded[place], place));
  const klass = records['classes/north-test-class-1'];
  assert.deepEqual(klass.data.createdAt, { __type: 'timestamp', value: '2026-09-15T14:30:00.000000000Z' });
  assert.deepEqual(klass.data.room, { __type: 'geopoint', latitude: 32.59, longitude: -96.85 });
  assert.deepEqual(records['assignments/north-test-assignment-1'].data.class, { __type: 'reference', path: 'classes/north-test-class-1' });
  assert.deepEqual(records['assignmentKeys/north-test-assignment-1'].data.digest, { __type: 'bytes', base64: Buffer.from('key-north-test').toString('base64') });
  assert.match(klass.createTime, /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{9}Z$/);
  // A record under a parent that is gone is found (the real database lists the place, not only documents).
  assert.ok(records['studentAccountMerges/north-test-merge-gone/parts/p-1']);
  // A subcollection the inventory does not list is taken, and said; one it lists is taken without a word.
  assert.equal(Object.hasOwn(TENANCY_COLLECTIONS, `grades/${UNLISTED_SUBCOLLECTION}`), false);
  assert.ok(records[`grades/north-test-stu-1/${UNLISTED_SUBCOLLECTION}/u-1`]);
  assert.match(manifest.warnings.join('\n'), new RegExp(`"grades/${UNLISTED_SUBCOLLECTION}" is a subcollection the tenancy inventory does not list`));
  assert.ok(records['grades/north-test-stu-1/ccmrProgress/tsia2']);
  // The district's status copies are its own, by their place: taken without a word.
  assert.ok(records['districts/north-test/status/familyMessaging'] && records['districts/north-test/status/teamsNotices']);
  assert.ok(!records['districts/south-test/status/familyMessaging']);
  assert.doesNotMatch(manifest.warnings.join('\n'), /districts\/status/);
  assert.doesNotMatch(manifest.warnings.join('\n'), /grades\/ccmrProgress/);
  // The same database gives the same bytes.
  const again = newDirectory('export');
  assert.equal(script('export-district-data.mjs', ['--district', 'north-test', '--execute', '--project', PROJECT, '--out', again]).status, 0);
  assert.deepEqual(exportedRecords(again).manifest.collections, manifest.collections);

  // ---- Purge: refused while the district is active. ----
  const purgeArgs = (exportPath, out) => ['--district', 'north-test', '--export', exportPath, '--execute', '--project', PROJECT, '--i-understand-this-deletes', '--operator', 'Test Operator', '--out', out];
  const dry = script('purge-district-data.mjs', ['--district', 'north-test', '--export', exportDir]);
  assert.equal(dry.status, 0, dry.stdout + dry.stderr);
  assert.match(dry.stdout, new RegExp(`Would DELETE ${Object.keys(north).length - 2} records`));
  const active = script('purge-district-data.mjs', purgeArgs(exportDir, newDirectory('certificate')));
  assert.equal(active.status, 1);
  assert.match(active.stderr, /REFUSED\. Nothing was deleted\.[\s\S]*status is "active"/);
  assert.deepEqual(await everything(), seeded);

  // ---- The contract ended 100 days ago; the waiting period is the default (DEFAULT_PURGE_AFTER_END_DAYS). The old export no longer matches the database. ----
  await db.doc('districts/north-test').set(testDistrictRecord('north-test', { status: 'ended', endedAt: daysAgo(100) }).record);
  const stale = script('purge-district-data.mjs', purgeArgs(exportDir, newDirectory('certificate')));
  assert.equal(stale.status, 1);
  assert.match(stale.stderr, /REFUSED[\s\S]*districts: the same number of records as the export \(1\), but at least one has changed[\s\S]*Export the district again/);

  // Still inside the waiting period: refused.
  await db.doc('districts/north-test').set(testDistrictRecord('north-test', { status: 'ended', endedAt: daysAgo(DEFAULT_PURGE_AFTER_END_DAYS - 1) }).record);
  const early = newDirectory('export');
  assert.equal(script('export-district-data.mjs', ['--district', 'north-test', '--execute', '--project', PROJECT, '--out', early]).status, 0);
  const waiting = script('purge-district-data.mjs', purgeArgs(early, newDirectory('certificate')));
  assert.equal(waiting.status, 1);
  assert.match(waiting.stderr, /retention period has not passed/);

  // ---- Ended, the period over, a fresh export: purged. ----
  await db.doc('districts/north-test').set(testDistrictRecord('north-test', { status: 'ended', endedAt: daysAgo(100) }).record);
  const finalExport = newDirectory('export');
  assert.equal(script('export-district-data.mjs', ['--district', 'north-test', '--execute', '--project', PROJECT, '--out', finalExport]).status, 0);
  const beforePurge = await everything();
  const certificateDir = newDirectory('certificate');
  const purged = script('purge-district-data.mjs', purgeArgs(finalExport, certificateDir));
  assert.equal(purged.status, 0, purged.stdout + purged.stderr);
  const certificate = JSON.parse(fs.readFileSync(path.join(certificateDir, CERTIFICATE_FILE), 'utf8'));
  assert.deepEqual([certificate.district, certificate.complete, certificate.deleted.documents, certificate.remaining], ['north-test', true, Object.keys(north).length - 2, []]);
  assert.match(certificate.operator, /^Test Operator/);
  assert.match(fs.readFileSync(path.join(certificateDir, CERTIFICATE_TEXT_FILE), 'utf8'), /All database records of the district "north-test"/);

  // What is left: everything of the other district and the platform, untouched, and the two records a purge keeps.
  const after = await everything();
  const kept = ['districts/north-test', 'districts/north-test/settings/policy'];
  assert.deepEqual(Object.keys(after).sort(), [...Object.keys(othersBefore), ...kept].sort());
  Object.keys(othersBefore).forEach((place) => assert.deepEqual(after[place], othersBefore[place], place));
  kept.forEach((place) => assert.deepEqual(after[place], beforePurge[place], place));
  // The status copies went with the district; the other district's are as they were.
  assert.equal(after['districts/north-test/status/familyMessaging'], undefined);
  assert.equal(after['districts/north-test/status/teamsNotices'], undefined);
  assert.deepEqual(after['districts/south-test/status/teamsNotices'], { mode: 'off' });
  // No trace of the district is left under a record that was deleted.
  for (const place of ['grades/north-test-stu-1', 'liveChallengeRooms/north-test-room-1', 'studentAccountMerges/north-test-merge-gone']) {
    assert.deepEqual((await db.doc(place).listCollections()).map((collection) => collection.id), [], place);
  }
  // A finished purge is not run again.
  const twice = script('purge-district-data.mjs', purgeArgs(finalExport, certificateDir));
  assert.equal(twice.status, 1);
  assert.match(twice.stderr, /already holds a deletion certificate/);
});

test('one district, records not yet stamped (as they are today): assumed, exported, purged; the platform is left as it was', async () => {
  await clearDatabase();
  const current = resolveDistrictProfile().id;
  const district = testDistrictFixture({ district: current, students: 2, stamped: false, values, record: { status: 'ended', endedAt: daysAgo(DEFAULT_PURGE_AFTER_END_DAYS + 1) } });
  const platform = platformFixture({ values });
  await seedEmulator(db, { ...district, ...platform, 'settings/classSchedule': { bells: ['8:00'] }, 'disciplineStatus/current': { open: 1 } }, { project: PROJECT });
  const districtPaths = [...Object.keys(district), 'settings/classSchedule', 'disciplineStatus/current'];
  const platformBefore = Object.fromEntries(Object.entries(await everything()).filter(([place]) => Object.hasOwn(platform, place)));

  // Without the assumption, nothing unstamped is taken and the export says it is not complete.
  const strict = newDirectory('export');
  const notAssumed = script('export-district-data.mjs', ['--district', current, '--execute', '--project', PROJECT, '--out', strict]);
  assert.equal(notAssumed.status, 1);
  assert.match(notAssumed.stderr, /THIS EXPORT IS NOT COMPLETE/);

  const exportDir = newDirectory('export');
  const exported = script('export-district-data.mjs', ['--district', current, '--assume-single-district', '--execute', '--project', PROJECT, '--out', exportDir]);
  assert.equal(exported.status, 0, exported.stdout + exported.stderr);
  const { manifest, records } = exportedRecords(exportDir);
  assert.deepEqual(Object.keys(records).sort(), [...districtPaths].sort());
  assert.deepEqual([manifest.ownership, manifest.assumeSingleDistrict, manifest.complete], ['assumed-single-district', true, true]);

  // A purge must find records the way the export did.
  const args = (extra) => ['--district', current, '--export', exportDir, '--execute', '--project', PROJECT, '--i-understand-this-deletes', '--operator', 'Test Operator', ...extra];
  const mismatch = script('purge-district-data.mjs', args(['--out', newDirectory('certificate')]));
  assert.equal(mismatch.status, 1);
  assert.match(mismatch.stderr, /export assumed a single district/);

  const certificateDir = newDirectory('certificate');
  const purged = script('purge-district-data.mjs', args(['--assume-single-district', '--out', certificateDir]));
  assert.equal(purged.status, 0, purged.stdout + purged.stderr);
  const after = await everything();
  assert.deepEqual(Object.keys(after).sort(), [...Object.keys(platform), `districts/${current}`, `districts/${current}/settings/policy`].sort());
  Object.keys(platform).forEach((place) => assert.deepEqual(after[place], platformBefore[place], place));
  const certificate = JSON.parse(fs.readFileSync(path.join(certificateDir, CERTIFICATE_FILE), 'utf8'));
  assert.deepEqual([certificate.complete, certificate.deleted.documents, certificate.export.ownership], [true, districtPaths.length - 2, 'assumed-single-district']);
});

test('the seeder writes only to the emulator', async () => {
  await assert.rejects(seedEmulator(db, { 'grades/x': {} }, { project: PROJECT, environment: {} }), /only against the local emulator/);
  await assert.rejects(seedEmulator(db, { 'grades/x': {} }, { project: 'mathmaster-live' }), /only on a "demo-" project/);
});
