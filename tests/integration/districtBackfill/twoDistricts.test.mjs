// A TYPED BACKFILL WITH A SECOND DISTRICT PRESENT, IN THE EMULATOR. Gap 16 of the two-district rehearsal had
// let the typed run go on past a second district's sound record, counting and leaving its records. The lead's
// decision of 2026-12-13 replaces that: a typed --district would stamp every UNSTAMPED record with it, the
// other district's too, so with a second district's record the typed run refuses and names
// --district-from-anchors (fromAnchors.test.mjs, in this suite, holds that mode: another district's records
// counted per district and never written).
//
// With the real script against the Firestore emulator:
//   1. two districts, each with a sound record; east's classes unstamped, west's stamped: east's typed run is
//      refused, naming the anchors mode, and nothing is written;
//   2. a second district whose record is not sound: refused, with nothing written;
//   3. one district again: a class naming a district with no record still stops the run, at it.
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

test('with west\'s sound record present, east\'s typed run is refused, naming the anchors mode; nothing is written', async () => {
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
  const before = await dataOf([...EAST, ...WEST]);

  const run = backfill('east-test');
  assert.equal(run.status, 1, `${run.stdout}\n${run.stderr}`);
  assert.match(run.stderr, /REFUSED\. Nothing was written\.[\s\S]*Another district has a record \(west-test\)[\s\S]*--district-from-anchors/);
  assert.equal(run.report, null, 'no report: nothing was begun');
  assert.deepEqual(await dataOf([...EAST, ...WEST]), before, 'every record exactly as it was');
});

test('a second district whose record is not sound still refuses the run, with nothing written', async () => {
  await db.doc('districts/west-test').update({ status: 'not-a-status' });
  const before = await dataOf([...EAST, ...WEST]);
  const run = backfill('east-test');
  assert.equal(run.status, 1);
  assert.match(run.stderr, /The record of the district "west-test" is not sound/);
  assert.deepEqual(await dataOf([...EAST, ...WEST]), before);
});

test('one district: east\'s typed run completes as before, and a class naming a district with no record stops it, at it', async () => {
  await db.recursiveDelete(db.doc('districts/west-test'));
  for (const documentPath of WEST) await db.doc(documentPath).delete(); // eslint-disable-line no-await-in-loop
  const run = backfill('east-test');
  assert.equal(run.status, 0, `${run.stdout}\n${run.stderr}`);
  assert.deepEqual([run.report.outcome, run.report.counters.stamped], ['complete', 3]);
  assert.deepEqual(Object.values(await dataOf(EAST)).map((data) => data[DISTRICT_FIELD]), ['east-test', 'east-test', 'east-test']);
  await db.doc('classes/east-c').set({ name: 'Broken', [DISTRICT_FIELD]: 'ghost-district' });
  const stopped = backfill('east-test');
  assert.equal(stopped.status, 1);
  assert.deepEqual([stopped.report.outcome, stopped.report.stoppedAt], ['stopped', 'classes/east-c']);
});
