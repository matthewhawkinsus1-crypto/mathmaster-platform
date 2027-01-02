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
import { SKIP_REASONS, encodeFirestoreValue, exportFileFor } from '../../../scripts/lib/districtExport.mjs';
import { CERTIFICATE_FILE, CERTIFICATE_TEXT_FILE, PURGE_CHANGED_FILE, purgeDistrictData } from '../../../scripts/lib/districtPurge.mjs';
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
  assert.deepEqual([manifest.district, manifest.project, manifest.ownership, manifest.complete, manifest.backend], ['north-test', PROJECT, 'stamped', true, 'emulator']);
  // Findings 10 and 11: an export holds whole records: its owner's alone, whatever the shell's umask.
  assert.equal(fs.statSync(exportDir).mode & 0o777, 0o700, 'the export directory');
  assert.equal(fs.statSync(path.join(exportDir, 'collections')).mode & 0o777, 0o700);
  assert.equal(fs.statSync(path.join(exportDir, exportFileFor('grades'))).mode & 0o777, 0o600, 'a collection file');
  assert.equal(fs.statSync(path.join(exportDir, 'manifest.json')).mode & 0o777, 0o600);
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
  for (const file of [CERTIFICATE_FILE, CERTIFICATE_TEXT_FILE, 'purge-journal.json']) assert.equal(fs.statSync(path.join(certificateDir, file)).mode & 0o777, 0o600, file);
  assert.equal(fs.statSync(certificateDir).mode & 0o777, 0o700);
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

test('a wrong guess at a student ID, counted with no district, is nobody\'s: the export is complete beside it, both tools accept it, and it is left as it was', async () => {
  await clearDatabase();
  const north = testDistrictFixture({ district: 'north-test', students: 2, values, record: { status: 'ended', endedAt: daysAgo(DEFAULT_PURGE_AFTER_END_DAYS + 1) } });
  const south = testDistrictFixture({ district: 'south-test', students: 1, values });
  const platform = platformFixture({ values });
  // What the server writes for a wrong guess (EXPECTED_WITHOUT_DISTRICT): a counter and no district. And a throttle record that says its district.
  const guesses = { 'authThrottle/student_ZZ999': { failures: 2 }, 'authThrottle/student_ZZ998': { failures: 1 } };
  const northsOwn = { 'authThrottle/student_NORTH-TEST-STU-1': { failures: 1, district: 'north-test' } };
  await seedEmulator(db, { ...north, ...south, ...platform, ...guesses, ...northsOwn }, { project: PROJECT });
  const seeded = await everything();
  const notNorths = Object.fromEntries(Object.entries(seeded).filter(([place]) => !Object.hasOwn(north, place) && !Object.hasOwn(northsOwn, place)));

  const exportDir = newDirectory('export');
  const exported = script('export-district-data.mjs', ['--district', 'north-test', '--execute', '--project', PROJECT, '--out', exportDir, '--operator', 'Test Operator']);
  assert.equal(exported.status, 0, exported.stdout + exported.stderr);
  assert.match(exported.stdout, /Not this district's, and not against completeness: authThrottle: 2 record\(s\) with no district, left where they are and in no district's export: /);
  assert.match(exported.stdout, /\nComplete\. Check it with: /);
  const verified = script('verify-district-export.mjs', [exportDir]);
  assert.equal(verified.status, 0, verified.stdout + verified.stderr);
  const { manifest, records } = exportedRecords(exportDir);
  assert.deepEqual([manifest.complete, manifest.incompleteBecause, manifest.ownership], [true, [], 'stamped']);
  assert.deepEqual(Object.keys(records).sort(), [...Object.keys(north), ...Object.keys(northsOwn)].sort(), 'the district\'s own throttle record is taken, the guesses are not');
  assert.deepEqual(manifest.skipped.filter((entry) => entry.reason === SKIP_REASONS.EXPECTED_WITHOUT_DISTRICT).map((entry) => [entry.collection, entry.documents]), [['authThrottle', 2]]);
  assert.deepEqual(await everything(), seeded, 'the export wrote nothing');

  const certificateDir = newDirectory('certificate');
  const purged = script('purge-district-data.mjs', ['--district', 'north-test', '--export', exportDir, '--execute', '--project', PROJECT, '--i-understand-this-deletes', '--operator', 'Test Operator', '--out', certificateDir]);
  assert.equal(purged.status, 0, purged.stdout + purged.stderr);
  const certificate = JSON.parse(fs.readFileSync(path.join(certificateDir, CERTIFICATE_FILE), 'utf8'));
  assert.deepEqual([certificate.complete, certificate.remaining, certificate.deleted.documents], [true, [], Object.keys(north).length + 1 - 2]);
  // The certificate the district is handed says what was left, how many and why.
  assert.deepEqual(certificate.leftAsNobodys.map((entry) => [entry.collection, entry.documents]), [['authThrottle', 2]]);
  assert.match(fs.readFileSync(path.join(certificateDir, CERTIFICATE_TEXT_FILE), 'utf8'), /\n- Not this district's, and left where they are: authThrottle, 2 record\(s\)\. The record carries no district by design/);
  const after = await everything();
  assert.deepEqual(Object.keys(after).sort(), [...Object.keys(notNorths), 'districts/north-test', 'districts/north-test/settings/policy'].sort());
  Object.keys(notNorths).forEach((place) => assert.deepEqual(after[place], notNorths[place], place));
  Object.keys(guesses).forEach((place) => assert.deepEqual(after[place], guesses[place], place));

  // A guess named for one of the district's own students may be the district's: not complete, and it says what clears it.
  const [southStudent] = Object.keys(south).filter((place) => /^grades\/[^/]+$/.test(place)).map((place) => place.split('/')[1]);
  await db.doc(`authThrottle/student_${southStudent.toUpperCase()}`).set({ failures: 2 });
  const named = script('export-district-data.mjs', ['--district', 'south-test', '--execute', '--project', PROJECT, '--out', newDirectory('export')]);
  assert.equal(named.status, 1);
  assert.match(named.stderr, /THIS EXPORT IS NOT COMPLETE:\n {2}authThrottle: 1 record\(s\)\. The record carries no district, as its kind may by design, but it is named for one of this district's own people[^\n]*It goes when that person next signs in \(one named googleLink_: when that account is linked to its student ID\), or, for a student, when a teacher resets the PIN/);
  await db.doc(`authThrottle/student_${southStudent.toUpperCase()}`).delete();
  // A class code typed where the ID goes names no person: nobody's, and the export is complete beside it.
  await db.doc('classJoinCodes/ACD349').set({ classId: 'south-test-class-1', district: 'south-test' });
  await db.doc('authThrottle/student_ACD349').set({ failures: 1 });
  const swapped = script('export-district-data.mjs', ['--district', 'south-test', '--execute', '--project', PROJECT, '--out', newDirectory('export')]);
  assert.equal(swapped.status, 0, swapped.stdout + swapped.stderr);
  assert.match(swapped.stdout, /authThrottle: 3 record\(s\) with no district, left where they are/);
  await db.doc('authThrottle/student_ACD349').delete();
  // A record of any other collection with no district is judged as every record is.
  await db.doc('grades/nobody').set({ name: 'Nobody says' });
  const strict = script('export-district-data.mjs', ['--district', 'south-test', '--execute', '--project', PROJECT, '--out', newDirectory('export')]);
  assert.equal(strict.status, 1);
  assert.match(strict.stderr, /THIS EXPORT IS NOT COMPLETE:\n {2}grades: 1 record\(s\)\. /);
  assert.doesNotMatch(strict.stderr, /authThrottle/);
});

test('the seeder writes only to the emulator', async () => {
  await assert.rejects(seedEmulator(db, { 'grades/x': {} }, { project: PROJECT, environment: {} }), /only against the local emulator/);
  await assert.rejects(seedEmulator(db, { 'grades/x': {} }, { project: 'mathmaster-live' }), /only on a "demo-" project/);
});

test('a record changed between the check and its delete is NOT deleted: refused, counted, listed for the operator only (audit finding 4)', async () => {
  await clearDatabase();
  const south = testDistrictFixture({ district: 'south-test', students: 3, values });
  await seedEmulator(db, { ...south, ...platformFixture({ values }) }, { project: PROJECT });
  await db.doc('districts/south-test').set(testDistrictRecord('south-test', { status: 'ended', endedAt: daysAgo(100) }).record);
  const exportDir = newDirectory('export');
  assert.equal(script('export-district-data.mjs', ['--district', 'south-test', '--execute', '--project', PROJECT, '--out', exportDir]).status, 0);
  const { records } = exportedRecords(exportDir);
  const CHANGED = 'grades/south-test-stu-1';
  const GONE = 'grades/south-test-stu-2';
  assert.ok(records[CHANGED] && records[GONE], 'both were exported');
  // The race the check cannot see: just before the first delete is committed, a teacher's change lands on
  // one record (the database has passed the purge's comparison with the export), and another is already gone.
  let meddled = false;
  const racing = new Proxy(db, {
    get(target, property) {
      if (property === 'batch') {
        return () => {
          const batch = target.batch();
          const commit = batch.commit.bind(batch);
          batch.commit = async () => {
            if (!meddled) {
              meddled = true;
              await target.doc(CHANGED).update({ changedAfterExport: 'a late grade' });
              await target.doc(GONE).delete();
            }
            return commit();
          };
          return batch;
        };
      }
      const value = target[property];
      return typeof value === 'function' ? value.bind(target) : value;
    },
  });
  const outDir = newDirectory('certificate');
  const result = await purgeDistrictData({
    db: racing, district: 'south-test', project: PROJECT, exportDir, outDir, execute: true, confirmDeletes: true, operator: 'Test Operator',
  });
  assert.ok(meddled, 'the change landed after the check, before the deletes');
  // The changed record is still there, with its change; nothing else of the district is.
  const left = await db.doc(CHANGED).get();
  assert.equal(left.exists, true, 'a record changed after the export is never deleted');
  assert.equal(left.data().changedAfterExport, 'a late grade');
  const after = await everything();
  const districtLeft = Object.keys(after).filter((place) => Object.hasOwn(south, place) && !place.startsWith('districts/south-test'));
  assert.deepEqual(districtLeft.filter((place) => !place.startsWith(`${CHANGED}/`)), [CHANGED], 'only the changed record (and what is under it) is left');
  // Counted and reported: the certificate says incomplete, and how many; the paths are only in the operator's 0600 file.
  const { certificate } = result;
  assert.equal(result.outcome, 'purged-incomplete');
  assert.deepEqual([certificate.complete, certificate.notDeletedChangedSinceExport], [false, 1], 'the gone record is not counted as changed');
  assert.equal(certificate.deleted.documents, Object.keys(records).length - 2 - 1, 'the count deleted does not include the one left');
  const listed = path.join(outDir, PURGE_CHANGED_FILE);
  assert.equal(fs.readFileSync(listed, 'utf8'), `${CHANGED}\n`);
  assert.equal(fs.statSync(listed).mode & 0o777, 0o600);
  assert.match(fs.readFileSync(path.join(outDir, CERTIFICATE_TEXT_FILE), 'utf8'), /1 record\(s\) changed after the export and were NOT deleted, so no change was lost unexported/);
  assert.ok(!JSON.stringify(certificate).includes('south-test-stu-1'), 'the certificate names no student');
});
