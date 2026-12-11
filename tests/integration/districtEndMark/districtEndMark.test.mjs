// MARKING A DISTRICT ENDED, AND ITS UNDO, BY THE REAL SCRIPT AGAINST THE REAL
// DATABASE SOFTWARE (scripts/mark-district-ended.mjs; scripts/lib/districtEndMark.mjs;
// tests/platform/districtEndMark.test.mjs holds each decision without a database).
//
// Two made-up districts, written with the operator's own record writer. The
// script, as an operator types it: a dry run that writes nothing and prints a
// plan fingerprint; every refusal before a write; the mark, which changes
// status and endedAt on one record and nothing else anywhere; and the undo
// from the mark's receipt, which puts the two fields back.
//
//   npm run test:district-end-mark:emulator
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
import { writeDistrictRecord } from '../../../scripts/lib/districtRecordWriter.mjs';
import { END_MARK_RECEIPT_FILE, END_MARK_RECEIPT_TEXT_FILE, WrittenButReceiptFailed, applyPlan } from '../../../scripts/lib/districtEndMark.mjs';
import { isEmulatorOnlyProject } from '../../../scripts/lib/districtTestFixture.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const PROJECT = process.env.GCLOUD_PROJECT || 'demo-district-end-mark';
const HOST = process.env.FIRESTORE_EMULATOR_HOST;
assert.ok(HOST, 'This test runs only inside the Firestore emulator (npm run test:district-end-mark:emulator).');
assert.ok(isEmulatorOnlyProject(PROJECT), `"${PROJECT}" is not a demo- project.`);

const functionsRequire = createRequire(path.join(repoRoot, 'functions/index.js'));
const { initializeApp } = functionsRequire('firebase-admin/app');
const { getFirestore } = functionsRequire('firebase-admin/firestore');
const db = getFirestore(initializeApp({ projectId: PROJECT }, 'end-mark-emulator-test'));

const LEAVING = 'end-mark-leaving';
const STAYING = 'end-mark-staying';
const ENDED_ON = '2026-10-30';

const work = fs.mkdtempSync(path.join(os.tmpdir(), 'district-end-mark-'));
test.after(() => fs.rmSync(work, { recursive: true, force: true }));
let count = 0;
const newDir = (name) => path.join(work, `${name}-${count += 1}`);

const script = (args) => spawnSync(process.execPath, ['scripts/mark-district-ended.mjs', ...args], {
  cwd: repoRoot, encoding: 'utf8', env: { ...process.env, FIRESTORE_EMULATOR_HOST: HOST },
});
const fingerprintOf = (run) => {
  const found = /PLAN FINGERPRINT: ([0-9a-f]{16})/.exec(run.stdout);
  assert.ok(found, `the dry run printed a fingerprint:\n${run.stdout}\n${run.stderr}`);
  return found[1];
};
const markArgs = (extra = []) => ['--project', PROJECT, '--district', LEAVING, '--ended-at', ENDED_ON, ...extra];
const writes = (fingerprint, out) => ['--execute', '--confirm-project', PROJECT, '--plan', fingerprint, '--operator', 'Test Operator', '--out', out, '--i-understand-this-writes'];

/** Every document in the database, as { path: data }. */
const everything = async () => {
  const found = {};
  const walk = async (collection) => {
    for (const ref of await collection.listDocuments()) {
      const snapshot = await ref.get();
      if (snapshot.exists) found[ref.path] = snapshot.data();
      for (const sub of await ref.listCollections()) await walk(sub);
    }
  };
  for (const collection of await db.listCollections()) await walk(collection);
  return found;
};

let start;
let receiptFile;

test.before(async () => {
  const response = await fetch(`http://${HOST}/emulator/v1/projects/${PROJECT}/databases/(default)/documents`, { method: 'DELETE' });
  assert.equal(response.status, 200);
  for (const id of [LEAVING, STAYING]) {
    const profile = buildDistrictProfile(id, { name: `End Mark ${id}`, shortName: id, state: 'TX' });
    // A second district's record is written only with the current district complete (gap 8): this database holds
    // no district's records yet, so a report counted on it now says so.
    const completeness = await countAllCollections({ db, district: resolveDistrictProfile().id, project: PROJECT });
    assert.equal((await writeDistrictRecord({ db, profile, execute: true, project: PROJECT, completeness })).outcome, 'written');
  }
  await db.doc('classes/end-mark-class').set({ name: 'A class', district: LEAVING });
  start = await everything();
});

test('the dry run reads, writes nothing, and prints the change and a fingerprint; the same state gives the same fingerprint', async () => {
  const dry = script(markArgs());
  assert.equal(dry.status, 0, dry.stderr);
  assert.match(dry.stdout, /DRY RUN/);
  assert.match(dry.stdout, /status {3}active -> ended/);
  assert.match(dry.stdout, new RegExp(`endedAt  \\(none\\) -> ${ENDED_ON}`));
  assert.deepEqual(await everything(), start, 'nothing was written');
  assert.equal(fingerprintOf(script(markArgs())), fingerprintOf(dry));
  assert.notEqual(fingerprintOf(script(['--project', PROJECT, '--district', LEAVING, '--ended-at', '2026-10-29'])), fingerprintOf(dry), 'another day, another plan');
});

test('refusals: a missing confirmation, a wrong fingerprint, a day in the future or not a day, a district with no record; none writes', async () => {
  const fingerprint = fingerprintOf(script(markArgs()));
  const out = newDir('refused');
  const without = (flag, valued) => {
    const full = markArgs(writes(fingerprint, out));
    const at = full.indexOf(flag);
    full.splice(at, valued ? 2 : 1);
    return script(full);
  };
  for (const [flag, valued] of [['--plan', true], ['--operator', true], ['--out', true], ['--i-understand-this-writes', false]]) {
    const run = without(flag, valued);
    assert.equal(run.status, 2, `${flag}\n${run.stderr}`);
    assert.match(run.stderr, /Nothing was read or written/);
  }
  assert.equal(script(['--district', LEAVING, '--ended-at', ENDED_ON]).status, 2, 'no project');
  const wrong = script(markArgs(writes('0123456789abcdef', out)));
  assert.equal(wrong.status, 1);
  assert.match(wrong.stderr, /The plan fingerprint is [0-9a-f]{16}, not 0123456789abcdef/);
  const future = script(['--project', PROJECT, '--district', LEAVING, '--ended-at', '2999-01-01']);
  assert.equal(future.status, 1);
  assert.match(future.stderr, /is after today/);
  assert.equal(script(['--project', PROJECT, '--district', LEAVING, '--ended-at', '2026-02-30']).status, 1, 'not a day');
  const nobody = script(['--project', PROJECT, '--district', 'end-mark-nobody', '--ended-at', ENDED_ON]);
  assert.equal(nobody.status, 1);
  assert.match(nobody.stderr, /There is no record for the district "end-mark-nobody"/);
  assert.deepEqual(await everything(), start, 'nothing was written');
  assert.equal(fs.existsSync(out), false, 'no receipt');
});

test('a change between the dry run and the write: the fingerprint no longer matches, and nothing is written', async () => {
  const fingerprint = fingerprintOf(script(markArgs()));
  await db.doc(`districts/${LEAVING}`).update({ status: 'suspended' });
  const run = script(markArgs(writes(fingerprint, newDir('changed'))));
  assert.equal(run.status, 1);
  assert.match(run.stderr, /not what the dry run read/);
  assert.equal((await db.doc(`districts/${LEAVING}`).get()).data().status, 'suspended');
  await db.doc(`districts/${LEAVING}`).update({ status: 'active' });
  assert.deepEqual(await everything(), start);
});

test('the mark: status and endedAt on one record, nothing else anywhere; a receipt; a second mark is refused', async () => {
  const fingerprint = fingerprintOf(script(markArgs()));
  const out = newDir('mark');
  const run = script(markArgs(writes(fingerprint, out)));
  assert.equal(run.status, 0, `${run.stdout}\n${run.stderr}`);
  assert.match(run.stdout, /MARKED ENDED/);
  const after = await everything();
  const expected = { ...start, [`districts/${LEAVING}`]: { ...start[`districts/${LEAVING}`], status: 'ended', endedAt: ENDED_ON } };
  assert.deepEqual(after, expected, 'exactly two fields of one record changed');
  receiptFile = path.join(out, END_MARK_RECEIPT_FILE);
  const receipt = JSON.parse(fs.readFileSync(receiptFile, 'utf8'));
  assert.deepEqual([receipt.action, receipt.district, receipt.fingerprint, receipt.before, receipt.after],
    ['end', LEAVING, fingerprint, { status: 'active', endedAt: null }, { status: 'ended', endedAt: ENDED_ON }]);
  assert.ok(fs.existsSync(path.join(out, END_MARK_RECEIPT_TEXT_FILE)));
  const again = script(markArgs());
  assert.equal(again.status, 1);
  assert.match(again.stderr, /already marked ended/);
});

test('the undo: from the receipt, the two fields back as they were and nothing else; a second undo, or another district\'s, is refused', async () => {
  const undoArgs = (extra = []) => ['--undo', '--receipt', receiptFile, '--project', PROJECT, '--district', LEAVING, ...extra];
  const dry = script(undoArgs());
  assert.equal(dry.status, 0, dry.stderr);
  assert.match(dry.stdout, /status {3}ended -> active/);
  const other = script(['--undo', '--receipt', receiptFile, '--project', PROJECT, '--district', STAYING]);
  assert.equal(other.status, 1);
  assert.match(other.stderr, /The receipt is for the district "end-mark-leaving"/);
  const run = script(undoArgs(writes(fingerprintOf(dry), newDir('undo'))));
  assert.equal(run.status, 0, `${run.stdout}\n${run.stderr}`);
  const restored = await everything();
  assert.deepEqual(restored, start, 'every document exactly as before the mark');
  const twice = script(undoArgs());
  assert.equal(twice.status, 1);
  assert.match(twice.stderr, /no longer what the mark made it/);
});

test('the receipt exists before the write: a failure after the commit says WRITTEN and the pending receipt still undoes it; a failure before it says not written (audit finding 7)', async () => {
  assert.deepEqual(await everything(), start, 'from where the undo left it');
  const fingerprint = fingerprintOf(script(markArgs()));
  const mark = (dbToUse, outDir) => applyPlan({
    db: dbToUse, action: 'end', project: PROJECT, district: LEAVING, endedAt: ENDED_ON, operator: 'Test Operator', outDir, confirmWrites: true, fingerprint,
  });
  // A failure after the commit: the receipt's text file cannot be written.
  const out = newDir('post-commit');
  let pendingSeen = null;
  const breaksAfterCommit = new Proxy(db, {
    get(target, property) {
      if (property === 'runTransaction') {
        return async (work) => {
          pendingSeen = JSON.parse(fs.readFileSync(path.join(out, END_MARK_RECEIPT_FILE), 'utf8')).status;
          const answer = await target.runTransaction(work);
          fs.writeFileSync(path.join(out, END_MARK_RECEIPT_TEXT_FILE), 'in the way');
          return answer;
        };
      }
      const value = target[property];
      return typeof value === 'function' ? value.bind(target) : value;
    },
  });
  await assert.rejects(mark(breaksAfterCommit, out), (error) => error instanceof WrittenButReceiptFailed && /The record WAS written \(status active -> ended\)/.test(error.message));
  assert.equal(pendingSeen, 'pending', 'the receipt was there, pending, before the write');
  assert.equal((await db.doc(`districts/${LEAVING}`).get()).data().status, 'ended', 'it was written');
  const pending = JSON.parse(fs.readFileSync(path.join(out, END_MARK_RECEIPT_FILE), 'utf8'));
  assert.deepEqual([pending.status, pending.before, pending.after], ['pending', { status: 'active', endedAt: null }, { status: 'ended', endedAt: ENDED_ON }]);
  assert.equal(fs.statSync(path.join(out, END_MARK_RECEIPT_FILE)).mode & 0o777, 0o600);
  // The pending receipt is enough for the undo.
  const undoArgs = (extra = []) => ['--undo', '--receipt', path.join(out, END_MARK_RECEIPT_FILE), '--project', PROJECT, '--district', LEAVING, ...extra];
  const undo = script(undoArgs(writes(fingerprintOf(script(undoArgs())), newDir('undo-pending'))));
  assert.equal(undo.status, 0, `${undo.stdout}\n${undo.stderr}`);
  assert.deepEqual(await everything(), start);

  // A failure before the commit: nothing is written, and the receipt says so; the undo refuses it.
  const failed = newDir('not-committed');
  const breaksBefore = new Proxy(db, {
    get(target, property) {
      if (property === 'runTransaction') return async () => { throw new Error('the connection was lost'); };
      const value = target[property];
      return typeof value === 'function' ? value.bind(target) : value;
    },
  });
  await assert.rejects(mark(breaksBefore, failed), /the connection was lost/);
  assert.deepEqual(await everything(), start, 'nothing was written');
  const notWritten = JSON.parse(fs.readFileSync(path.join(failed, END_MARK_RECEIPT_FILE), 'utf8'));
  assert.deepEqual([notWritten.status, notWritten.failure], ['not-written', 'the connection was lost']);
  const refusedUndo = script(['--undo', '--receipt', path.join(failed, END_MARK_RECEIPT_FILE), '--project', PROJECT, '--district', LEAVING]);
  assert.equal(refusedUndo.status, 1);
  assert.match(refusedUndo.stderr, /The receipt says its mark was NOT written: there is nothing to undo\./);
});
