// SEALING TEACHERS' STORED GOOGLE TOKENS, THE REAL TOOL AGAINST FIRESTORE
// (scripts/seal-teacher-tokens.mjs; operator tools safety audit, finding 9).
// The switch is OFF as shipped, so --execute is refused (proven without a
// database in tests/platform/teacherTokenReseal.test.mjs); here it is stood
// in as on, which the tool allows only against the emulator with a demo-
// project, to prove what an execution leaves:
//
//   1. the dry run counts and writes nothing;
//   2. an execution seals every plain record and leaves a RECEIPT: written
//      as "pending" before the first write and completed after, in a new
//      directory only its owner can open (0700, the file 0600), naming the
//      project, the key id, the operator and the counts, and no token and
//      no teacher;
//   3. an execution that fails after the receipt is written marks it failed;
//   4. at the first write to Firestore the receipt already exists and says
//      "pending" (receiptAtFirstWrite.mjs notes it at that moment).
//
//   npm run test:teacher-tokens:emulator

import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { isSealed } from '../../../functions/shared/tokenSealing.mjs';
import { isEmulatorOnlyProject } from '../../../scripts/lib/districtTestFixture.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const PROJECT = process.env.GCLOUD_PROJECT || 'demo-teacher-tokens';
assert.ok(process.env.FIRESTORE_EMULATOR_HOST, 'This test runs only inside the emulator (npm run test:teacher-tokens:emulator).');
assert.ok(isEmulatorOnlyProject(PROJECT), `"${PROJECT}" is not a demo- project.`);

const functionsRequire = createRequire(path.join(repoRoot, 'functions/index.js'));
const { initializeApp } = functionsRequire('firebase-admin/app');
const { getFirestore } = functionsRequire('firebase-admin/firestore');
const db = getFirestore(initializeApp({ projectId: PROJECT }, 'teacher-tokens-emulator-test'));

const KEY = randomBytes(32).toString('base64');
const ACCESS = 'made-up-access-token-0001';
const REFRESH = 'made-up-refresh-token-0001';
const TEACHERS = ['uid-teacher-made-up-1', 'uid-teacher-made-up-2'];
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'teacher-tokens-'));
const tool = (args, env = {}) => spawnSync(process.execPath, ['scripts/seal-teacher-tokens.mjs', ...args], {
  cwd: repoRoot, encoding: 'utf8', env: { ...process.env, SEAL_TEACHER_TOKENS_EMULATOR: 'on', TEACHER_TOKEN_SEALING_KEY: KEY, ...env },
});
const execute = (out, env = {}) => tool(['--project', PROJECT, '--confirm-project', PROJECT, '--key-id', 'key-1', '--operator', 'Made Up Operator', '--out', out,
  '--execute', '--i-understand-this-rewrites-tokens'], env);
const stored = async () => Object.fromEntries((await db.collection('teacherIntegrations').get()).docs.map((doc) => [doc.id, doc.data().googleTokens]));

test.before(async () => {
  for (const uid of TEACHERS) await db.doc(`teacherIntegrations/${uid}`).set({ googleTokens: { access_token: ACCESS, refresh_token: REFRESH } }); // eslint-disable-line no-await-in-loop
});
test.after(() => fs.rmSync(work, { recursive: true, force: true }));

test('1. the dry run counts and writes nothing', async () => {
  const before = await stored();
  const dry = tool(['--project', PROJECT, '--key-id', 'key-1']);
  assert.equal(dry.status, 0, dry.stdout + dry.stderr);
  assert.match(dry.stdout, /2 plain/);
  assert.match(dry.stdout, /DRY RUN: would seal 2\. Nothing was written\./);
  assert.deepEqual(await stored(), before);
});

test('2. an execution seals every plain record and leaves a private receipt with no token and no teacher in it', async () => {
  const out = path.join(work, 'run');
  const run = execute(out);
  assert.equal(run.status, 0, run.stdout + run.stderr);
  assert.match(run.stderr, /^Backend: the EMULATORS \(Firestore at [^)]+\) for demo-teacher-tokens, not a real project\.$/m);
  assert.match(run.stdout, /Sealed 2\./);
  const after = await stored();
  assert.ok(TEACHERS.every((uid) => isSealed(after[uid])), 'both sealed');
  const file = path.join(out, 'seal-receipt.json');
  assert.equal(fs.statSync(out).mode & 0o777, 0o700, 'the directory is its owner\'s alone');
  assert.equal(fs.statSync(file).mode & 0o777, 0o600, 'the receipt is its owner\'s alone');
  const receipt = JSON.parse(fs.readFileSync(file, 'utf8'));
  assert.deepEqual([receipt.kind, receipt.status, receipt.project, receipt.keyId, receipt.operator], ['mathmaster-teacher-token-seal-receipt', 'done', PROJECT, 'key-1', 'Made Up Operator']);
  assert.deepEqual([receipt.result.sealed, receipt.result.changedMeanwhile, receipt.result.counts.plain], [2, 0, 2]);
  assert.ok(receipt.startedAt <= receipt.finishedAt);
  const text = fs.readFileSync(file, 'utf8');
  for (const secret of [ACCESS, REFRESH, KEY, ...TEACHERS]) assert.ok(!text.includes(secret), 'no token, key or teacher in the receipt');
  for (const secret of [ACCESS, REFRESH, KEY]) assert.ok(!(run.stdout + run.stderr).includes(secret), 'none on the terminal either');
  // A second run into the same directory is refused: a receipt is never overwritten.
  const again = execute(out);
  assert.equal(again.status, 2);
  assert.match(again.stderr, /is not empty: give a new directory/);
});

test('3. an execution that stops after its receipt is written leaves it marked failed, not pending', async () => {
  await db.doc('teacherIntegrations/uid-teacher-made-up-3').set({ googleTokens: { access_token: ACCESS, refresh_token: REFRESH } });
  const out = path.join(work, 'failed');
  const run = execute(out, { TEACHER_TOKEN_SEALING_KEY: 'not-a-32-byte-key' });
  assert.equal(run.status, 1, run.stdout + run.stderr);
  assert.match(run.stderr, /Stopped: [\s\S]*The receipt says when this stopped\./);
  const receipt = JSON.parse(fs.readFileSync(path.join(out, 'seal-receipt.json'), 'utf8'));
  assert.equal(receipt.status, 'failed');
  assert.match(receipt.failure, /32 bytes/);
  assert.equal(isSealed((await stored())['uid-teacher-made-up-3']), false, 'nothing was sealed');
});

test('4. the receipt exists, as pending, before the first record is sealed', async () => {
  await db.doc('teacherIntegrations/uid-teacher-made-up-4').set({ googleTokens: { access_token: ACCESS, refresh_token: REFRESH } });
  const out = path.join(work, 'first-write');
  const log = path.join(work, 'first-write.log');
  const run = spawnSync(process.execPath, ['--import', './tests/integration/teacherTokens/receiptAtFirstWrite.mjs', 'scripts/seal-teacher-tokens.mjs',
    '--project', PROJECT, '--confirm-project', PROJECT, '--key-id', 'key-1', '--operator', 'Made Up Operator', '--out', out, '--execute', '--i-understand-this-rewrites-tokens'], {
    cwd: repoRoot, encoding: 'utf8',
    env: { ...process.env, SEAL_TEACHER_TOKENS_EMULATOR: 'on', TEACHER_TOKEN_SEALING_KEY: KEY, SEAL_RECEIPT_WATCH: path.join(out, 'seal-receipt.json'), SEAL_RECEIPT_LOG: log },
  });
  assert.equal(run.status, 0, run.stdout + run.stderr);
  assert.equal(fs.readFileSync(log, 'utf8'), 'pending', 'at the first write the receipt said pending');
  assert.equal(JSON.parse(fs.readFileSync(path.join(out, 'seal-receipt.json'), 'utf8')).status, 'done');
});
