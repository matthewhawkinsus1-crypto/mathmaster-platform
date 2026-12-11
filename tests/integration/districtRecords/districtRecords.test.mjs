// THE DISTRICT RECORD READER AGAINST THE REAL DATABASE SOFTWARE
// (functions/lib/districtRecords.js; tests/platform/districtRecords.test.mjs
// holds each decision on a fake database).
//
// Made-up districts are written with the operator's own writer
// (scripts/lib/districtRecordWriter.mjs, as the go-ahead runbook writes the
// current district's), one in each status, and read back through the reader
// over the real Admin SDK: the two documents come back as written, only the
// active ones are listed, each status gets its own answer, a record that fails
// its checks is refused, and an answer is kept until cleared.
//
// And gap 4 of the two-district rehearsal: a district the program's own list does not have, given its record by
// the real script from a profile file (scripts/write-district-record.mjs --profile): the dry run writes nothing,
// the write needs its fingerprint, a file changed since is refused, and the documents are the ones its profile
// makes; the reader then lists it (the server itself does not know it until knownDistrictsFromRecords).
//
//   npm run test:district-records:emulator
//
// EMULATOR ONLY: a demo- project with FIRESTORE_EMULATOR_HOST set.

import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { buildDistrictProfile, resolveDistrictProfile } from '../../../functions/shared/districtProfile.mjs';
import { countAllCollections } from '../../../scripts/lib/districtCompleteness.mjs';
import { DISTRICT_FROM_FILE_NOTE } from '../../../scripts/lib/districtProfileFile.mjs';
import { districtRecordWrites, writeDistrictRecord } from '../../../scripts/lib/districtRecordWriter.mjs';
import { isEmulatorOnlyProject } from '../../../scripts/lib/districtTestFixture.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const PROJECT = process.env.GCLOUD_PROJECT || 'demo-district-records';
assert.ok(process.env.FIRESTORE_EMULATOR_HOST, 'This test runs only inside the Firestore emulator (npm run test:district-records:emulator).');
assert.ok(isEmulatorOnlyProject(PROJECT), `"${PROJECT}" is not a demo- project.`);

const functionsRequire = createRequire(path.join(repoRoot, 'functions/index.js'));
const { initializeApp } = functionsRequire('firebase-admin/app');
const { getFirestore } = functionsRequire('firebase-admin/firestore');
// The default app: the reader's own default reads through it, as it would in a function.
const db = getFirestore(initializeApp({ projectId: PROJECT }));
const records = functionsRequire('./lib/districtRecords.js');

const profileOf = (id) => buildDistrictProfile(id, { name: `Records Test ${id}`, shortName: id, state: 'TX' });
// A record of another district is written only with the current district complete (gap 8): this database holds no
// district's records, so a report counted on it now says so.
const write = async (id, options = {}) => writeDistrictRecord({
  db, profile: profileOf(id), options, execute: true, project: PROJECT,
  completeness: await countAllCollections({ db, district: resolveDistrictProfile().id, project: PROJECT }),
});

const DISTRICTS = {
  'records-active-b': { status: 'active' },
  'records-active-a': { status: 'active' },
  'records-setup': { status: 'setup' },
  'records-suspended': { status: 'suspended' },
  'records-ended': { status: 'ended', endedAt: '2026-06-30' },
};

test.before(async () => {
  for (const [id, options] of Object.entries(DISTRICTS)) assert.equal((await write(id, options)).outcome, 'written');
  // A record that fails its own checks, written around the writer (which would refuse it).
  await db.doc('districts/records-malformed').set({ id: 'records-malformed', status: 'active', version: 1 });
  await db.doc('districts/records-malformed/settings/policy').set({ version: 1, values: {} });
});

test('the two documents come back exactly as the writer wrote them', async () => {
  const reader = records.districtRecordsFor(db);
  const [recordWrite, settingsWrite] = districtRecordWrites(profileOf('records-active-a'), DISTRICTS['records-active-a']);
  assert.deepEqual(await reader.readDistrictRecord('records-active-a'), { id: 'records-active-a', record: recordWrite.data, settings: settingsWrite.data });
  assert.equal(await reader.readDistrictRecord('records-nobody'), null);
});

test('only the active, valid districts are listed, sorted; a malformed one marked active is left out, reported with why, and refused at sign-in', async () => {
  const reader = records.districtRecordsFor(db);
  assert.deepEqual([...await reader.listActiveDistrictIds()], ['records-active-a', 'records-active-b']);
  const problems = await reader.listDistrictRecordProblems();
  assert.deepEqual(problems.map(({ id, code }) => [id, code]), [['records-malformed', 'malformed']]);
  assert.ok(problems[0].problems.length > 0, 'it says why');
  assert.equal((await reader.districtAllowsSignIn('records-malformed')).code, 'malformed');
});

test('each status has its own answer, and only active is allowed', async () => {
  const reader = records.districtRecordsFor(db);
  const expected = {
    'records-active-a': 'active', 'records-setup': 'setup', 'records-suspended': 'suspended', 'records-ended': 'ended',
    'records-malformed': 'malformed', 'records-nobody': 'no-record',
  };
  for (const [id, code] of Object.entries(expected)) {
    const answer = await reader.districtAllowsSignIn(id);
    assert.equal(answer.code, code, id);
    assert.equal(answer.allowed, code === 'active', id);
  }
});

test('the reader\'s own default database is the function\'s; an answer is kept until cleared', async () => {
  records.clearDistrictRecordCache();
  assert.equal((await records.districtAllowsSignIn('records-active-b')).code, 'active');
  await db.doc('districts/records-active-b').update({ status: 'suspended' });
  assert.equal((await records.districtAllowsSignIn('records-active-b')).code, 'active', 'kept for its lifetime');
  records.clearDistrictRecordCache();
  assert.equal((await records.districtAllowsSignIn('records-active-b')).code, 'suspended', 'read again once cleared');
});

test('gap 4: a district the program\'s own list does not have, written from a profile file by the real script', async () => {
  const fixture = path.join(repoRoot, 'tests/platform/fixtures/madeUpDistrictProfile.json');
  const sound = JSON.parse(fs.readFileSync(fixture, 'utf8'));
  const work = fs.mkdtempSync(path.join(os.tmpdir(), 'district-record-from-file-'));
  const profileFile = path.join(work, 'profile.json');
  fs.copyFileSync(fixture, profileFile);
  const script = (args) => spawnSync(process.execPath, ['scripts/write-district-record.mjs', ...args], { cwd: repoRoot, encoding: 'utf8', env: process.env });
  const everything = async () => {
    const found = {};
    for (const ref of await db.collection('districts').listDocuments()) {
      const snapshot = await ref.get();
      if (snapshot.exists) found[ref.path] = snapshot.data();
      for (const sub of await ref.listCollections()) for (const doc of (await sub.get()).docs) found[doc.ref.path] = doc.data();
    }
    return found;
  };
  // The built-in route still refuses a district the program's list does not have.
  const builtIn = script(['--district', sound.id]);
  assert.notEqual(builtIn.status, 0);
  assert.match(builtIn.stderr, new RegExp(`No district profile for "${sound.id}"`));

  const before = await everything();
  const dry = script(['--profile', profileFile, '--project', PROJECT]);
  assert.equal(dry.status, 0, dry.stderr);
  const fingerprint = new RegExp(`PLAN FINGERPRINT for project ${PROJECT}: ([0-9a-f]{16})`).exec(dry.stdout)[1];
  assert.ok(dry.stdout.includes(DISTRICT_FROM_FILE_NOTE));
  assert.deepEqual(await everything(), before, 'the dry run wrote nothing');

  // Other districts have records here: the current one's completeness report, counted now (gap 8).
  const completenessFile = path.join(work, 'completeness.json');
  fs.writeFileSync(completenessFile, JSON.stringify(await countAllCollections({ db, district: resolveDistrictProfile().id, project: PROJECT })));
  const execute = (extra) => script(['--profile', profileFile, '--execute', '--project', PROJECT, '--confirm-project', PROJECT, '--completeness', completenessFile, ...extra]);

  // A file changed after its dry run: the old fingerprint is refused, and nothing is written.
  fs.writeFileSync(profileFile, JSON.stringify({ ...sound, name: `${sound.name}, changed` }));
  const stale = execute(['--plan', fingerprint]);
  assert.equal(stale.status, 1, stale.stdout);
  assert.match(stale.stderr, /--plan does not match what would be written now: the file or the aliases changed since the dry run/);
  assert.deepEqual(await everything(), before, 'nothing written');
  fs.copyFileSync(fixture, profileFile);

  // With the dry run's fingerprint: written, exactly the documents its profile makes; and the tool says it is inert.
  const written = execute(['--plan', fingerprint]);
  assert.equal(written.status, 0, `${written.stdout}\n${written.stderr}`);
  assert.equal(JSON.parse(written.stdout.slice(0, written.stdout.indexOf('\n\nNOTE'))).outcome, 'written');
  assert.ok(written.stdout.includes(DISTRICT_FROM_FILE_NOTE));
  const { id, ...overrides } = sound;
  for (const { path: docPath, data } of districtRecordWrites(buildDistrictProfile(id, overrides))) {
    // eslint-disable-next-line no-await-in-loop
    assert.deepEqual((await db.doc(docPath).get()).data(), data, docPath);
  }
  const after = await everything();
  assert.deepEqual(Object.keys(after).filter((docPath) => !Object.hasOwn(before, docPath)).sort(), [`districts/${id}`, `districts/${id}/settings/policy`]);
  // Again: unchanged.
  const again = execute(['--plan', fingerprint]);
  assert.equal(again.status, 0, again.stderr);
  assert.equal(JSON.parse(again.stdout.slice(0, again.stdout.indexOf('\n\nNOTE'))).outcome, 'unchanged');
  // The reader lists it; the server's own list does not have it (knownDistrictsFromRecords is not on).
  records.clearDistrictRecordCache();
  assert.equal((await records.districtRecordsFor(db, { ttlMs: 0 }).districtAllowsSignIn(id)).code, 'active');
  assert.throws(() => resolveDistrictProfile({ districtId: id }), /No district profile/);
});
