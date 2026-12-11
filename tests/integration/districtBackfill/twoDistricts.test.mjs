// A BACKFILL WITH A SECOND DISTRICT PRESENT, IN THE EMULATOR (gap 16 of the
// two-district rehearsal). Before, the backfill refused while any other district
// had a record, and stopped at the first record of another district: with a
// second district's records in the database, whether one district's backfill
// could ever finish depended on whose ids sorted first.
//
// Now, with the real script against the Firestore emulator:
//   1. two districts, each with a sound record; east's classes unstamped, west's
//      stamped "west-test", with ids before, between and after east's;
//   2. east's backfill completes: every east class stamped, every west class
//      counted (report.otherDistricts) and exactly as it was;
//   3. a class naming a district with no record still stops the run, at it.
//
// Part of npm run test:district-backfill:emulator. EMULATOR ONLY.

import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { DISTRICT_FIELD } from '../../../functions/shared/districtTenancy.mjs';
import { encodeFirestoreValue } from '../../../scripts/lib/districtExport.mjs';
import { BACKFILL_REPORT_FILE, EMULATOR_STAMPING_VARIABLE } from '../../../scripts/lib/districtBackfill.mjs';
import { isEmulatorOnlyProject, seedEmulator, testDistrictRecord } from '../../../scripts/lib/districtTestFixture.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const PROJECT = process.env.GCLOUD_PROJECT || 'demo-district-backfill';
const HOST = process.env.FIRESTORE_EMULATOR_HOST;
assert.ok(HOST, 'This test runs only inside the Firestore emulator (npm run test:district-backfill:emulator).');
assert.ok(isEmulatorOnlyProject(PROJECT), `"${PROJECT}" is not a demo- project.`);
const functionsRequire = createRequire(path.join(repoRoot, 'functions/index.js'));
const { initializeApp } = functionsRequire('firebase-admin/app');
const db = functionsRequire('firebase-admin/firestore').getFirestore(initializeApp({ projectId: PROJECT }, 'backfill-two-districts-test'));

const workDirectory = fs.mkdtempSync(path.join(os.tmpdir(), 'district-backfill-two-'));
test.after(() => fs.rmSync(workDirectory, { recursive: true, force: true }));
let made = 0;
const backfill = (district) => {
  const out = path.join(workDirectory, `run-${made += 1}`);
  const result = spawnSync(process.execPath, ['scripts/backfill-district.mjs', '--execute', '--project', PROJECT, '--confirm-project', PROJECT, '--district', district, '--collection', 'classes',
    '--operator', 'Test Operator', '--out', out, '--i-understand-this-writes', '--batch-size', '2', '--pause-ms', '0'],
  { cwd: repoRoot, encoding: 'utf8', env: { ...process.env, FIRESTORE_EMULATOR_HOST: HOST, [EMULATOR_STAMPING_VARIABLE]: 'on' } });
  const file = path.join(out, BACKFILL_REPORT_FILE);
  return { ...result, report: fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : null };
};
const dataOf = async (paths) => Object.fromEntries(await Promise.all(paths.map(async (documentPath) => [documentPath, encodeFirestoreValue((await db.doc(documentPath).get()).data())])));

const EAST = ['classes/east-b', 'classes/east-m', 'classes/east-q'];
// West's ids sort before, between and after east's.
const WEST = ['classes/aaa-west', 'classes/east-n-west', 'classes/zzz-west'];

test('east\'s backfill completes with west\'s sound record and records present, whatever the order of their ids', async () => {
  assert.equal((await fetch(`http://${HOST}/emulator/v1/projects/${PROJECT}/databases/(default)/documents`, { method: 'DELETE' })).status, 200);
  const documents = {};
  for (const district of ['east-test', 'west-test']) {
    const { record, settings } = testDistrictRecord(district);
    documents[`districts/${district}`] = record;
    documents[`districts/${district}/settings/policy`] = settings;
  }
  EAST.forEach((documentPath, index) => { documents[documentPath] = { name: `East period ${index + 1}` }; });
  WEST.forEach((documentPath, index) => { documents[documentPath] = { name: `West period ${index + 1}`, [DISTRICT_FIELD]: 'west-test' }; });
  await seedEmulator(db, documents, { project: PROJECT });
  const westBefore = await dataOf(WEST);

  const run = backfill('east-test');
  assert.equal(run.status, 0, `${run.stdout}\n${run.stderr}`);
  assert.equal(run.report.outcome, 'complete');
  assert.deepEqual([run.report.counters.seen, run.report.counters.stamped], [6, 3]);
  assert.deepEqual(run.report.otherDistricts, { 'west-test': 3 });
  assert.deepEqual(Object.values(await dataOf(EAST)).map((data) => data[DISTRICT_FIELD]), ['east-test', 'east-test', 'east-test']);
  assert.deepEqual(await dataOf(WEST), westBefore, 'west\'s records are exactly as they were');

  // A record naming a district with no record is a broken record, not a second district: the run stops at it.
  await db.doc('classes/east-c').set({ name: 'Broken', [DISTRICT_FIELD]: 'ghost-district' });
  const stopped = backfill('east-test');
  assert.equal(stopped.status, 1);
  assert.deepEqual([stopped.report.outcome, stopped.report.stoppedAt], ['stopped', 'classes/east-c']);
});

test('a second district whose record is not sound still refuses the run, with nothing written', async () => {
  await db.doc('districts/west-test').update({ status: 'not-a-status' });
  const before = await dataOf([...EAST, ...WEST]);
  const run = backfill('east-test');
  assert.equal(run.status, 1);
  assert.match(run.stderr, /The record of the district "west-test" is not sound/);
  assert.deepEqual(await dataOf([...EAST, ...WEST]), before);
});
