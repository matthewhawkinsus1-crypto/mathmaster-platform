// MARKING A DISTRICT ENDED, AND ITS UNDO, BY THE REAL SCRIPT AGAINST THE REAL
// DATABASE SOFTWARE (scripts/mark-district-ended.mjs; scripts/lib/districtEndMark.mjs;
// tests/platform/districtEndMark.test.mjs holds each decision without a database).
//
// Two made-up districts, written with the operator's own record writer. The
// script, as an operator types it: a dry run that writes nothing and prints a
// plan fingerprint; every refusal before a write; the mark, which changes
// status and endedAt on one record and nothing else anywhere; and the undo
// from the mark's receipt, which puts the two fields back. And audit four's F1:
// with the rules' flag not enforced, the undo that would make LEAVING active
// again beside STAYING is refused, nothing written; with the flag enforced it
// undoes.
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

import { READ_AGAIN_NOTE } from '../../../scripts/lib/readAgainNote.mjs';

import { buildDistrictProfile, resolveDistrictProfile } from '../../../functions/shared/districtProfile.mjs';
import { countAllCollections } from '../../../scripts/lib/districtCompleteness.mjs';
import { writeDistrictRecord } from '../../../scripts/lib/districtRecordWriter.mjs';
import {
  END_MARK_RECEIPT_FILE, END_MARK_RECEIPT_TEXT_FILE, OutcomeUnknown, WrittenButReceiptFailed, WrittenDespiteAnError, applyPlan,
} from '../../../scripts/lib/districtEndMark.mjs';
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
// A real district is marked ended with today's UTC date only (Q138).
const daysAgo = (days) => new Date(Date.now() - days * 86400000).toISOString().slice(0, 10);
const ENDED_ON = daysAgo(0);
const RULES_FLAG = 'platformFlags/districtTenancy';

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
  // Two active districts, so the rules' flag enforced first: the writer makes a second active district only then
  // (audit four's F1, scripts/lib/districtSecondActive.mjs). The mark never reads it; its undo does, when it would
  // put a district back to active (the F1 test below takes the flag away).
  await db.doc(RULES_FLAG).set({ enforced: true });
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
  assert.notEqual(fingerprintOf(script(['--project', PROJECT, '--district', STAYING, '--ended-at', ENDED_ON])), fingerprintOf(dry), 'another district, another plan');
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
  // An earlier day for a real district, in the dry run and with every confirmation typed (Q138).
  for (const day of [daysAgo(1), daysAgo(31)]) {
    for (const extra of [[], writes(fingerprint, out)]) {
      const earlier = script(['--project', PROJECT, '--district', LEAVING, '--ended-at', day, ...extra]);
      assert.equal(earlier.status, 1, `${day}\n${earlier.stdout}`);
      assert.match(earlier.stderr, /is earlier than today[\s\S]*Only the made-up demo district/);
    }
  }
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

test('F1: with the rules\' flag not enforced, an undo that would make a second district active is refused, nothing written; the mark itself is not; with the flag enforced the undo works', async () => {
  assert.deepEqual(await everything(), start, 'from where the undo left it');
  const markOut = newDir('f1-mark');
  const marked = script(markArgs(writes(fingerprintOf(script(markArgs())), markOut)));
  assert.equal(marked.status, 0, `${marked.stdout}\n${marked.stderr}`);
  const undoArgs = (extra = []) => ['--undo', '--receipt', path.join(markOut, END_MARK_RECEIPT_FILE), '--project', PROJECT, '--district', LEAVING, ...extra];
  try {
    for (const flag of [null, { enforced: false }]) {
      if (flag === null) await db.doc(RULES_FLAG).delete(); // eslint-disable-line no-await-in-loop
      else await db.doc(RULES_FLAG).set(flag); // eslint-disable-line no-await-in-loop
      const before = await everything(); // eslint-disable-line no-await-in-loop
      const out = newDir('f1-undo');
      const refused = script(undoArgs(writes(fingerprintOf(script(undoArgs())), out)));
      assert.equal(refused.status, 1, `${JSON.stringify(flag)}: ${refused.stdout}`);
      assert.ok(refused.stderr.includes(`A second active district is refused while the rules do not keep districts apart: ${STAYING} already has an active record, and ${flag === null ? `${RULES_FLAG} does not exist` : `${RULES_FLAG}.enforced is false`}. The record of "${LEAVING}" is made active only once the rules' flag reads enforced`), refused.stderr);
      assert.deepEqual(await everything(), before, 'nothing written'); // eslint-disable-line no-await-in-loop
      assert.equal(fs.existsSync(path.join(out, END_MARK_RECEIPT_FILE)), false, 'refused before its receipt');
    }
  } finally {
    await db.doc(RULES_FLAG).set({ enforced: true });
  }
  const undone = script(undoArgs(writes(fingerprintOf(script(undoArgs())), newDir('f1-undo-enforced'))));
  assert.equal(undone.status, 0, `${undone.stdout}\n${undone.stderr}`);
  assert.deepEqual(await everything(), start);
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
  assert.match(refusedUndo.stderr, /The receipt says its mark was NOT written \(the record was read again to be sure\): there is nothing to undo\./);
});

test('an ambiguous commit is never recorded as not written: it commits and then answers DEADLINE_EXCEEDED; the record is read again (the audit\'s N5)', async () => {
  assert.deepEqual(await everything(), start);
  const fingerprint = fingerprintOf(script(markArgs()));
  const mark = (dbToUse, outDir) => applyPlan({
    db: dbToUse, action: 'end', project: PROJECT, district: LEAVING, endedAt: ENDED_ON, operator: 'Test Operator', outDir, confirmWrites: true, fingerprint,
  });
  const deadline = () => Object.assign(new Error('4 DEADLINE_EXCEEDED: Deadline exceeded'), { code: 4 });
  const wrap = (overrides) => new Proxy(db, {
    get(target, property) {
      if (Object.hasOwn(overrides, property)) return overrides[property](target);
      const value = target[property];
      return typeof value === 'function' ? value.bind(target) : value;
    },
  });
  // Commits, then answers DEADLINE_EXCEEDED: "written", and the undo works from the receipt.
  const out = newDir('ambiguous-written');
  const commitsThenTimesOut = wrap({ runTransaction: (target) => async (work) => { await target.runTransaction(work); throw deadline(); } });
  await assert.rejects(mark(commitsThenTimesOut, out), (error) => error instanceof WrittenDespiteAnError && /The record WAS written[\s\S]*DEADLINE_EXCEEDED/.test(error.message));
  assert.equal((await db.doc(`districts/${LEAVING}`).get()).data().status, 'ended');
  const receiptFile2 = path.join(out, END_MARK_RECEIPT_FILE);
  assert.deepEqual([JSON.parse(fs.readFileSync(receiptFile2, 'utf8')).status], ['written']);
  // Read again after the error: the receipt says what a comparison of values cannot tell (the re-attack of 6e60d81b).
  assert.equal(JSON.parse(fs.readFileSync(receiptFile2, 'utf8')).decidedBy, READ_AGAIN_NOTE);
  const undoArgs = (receiptPath, extra = []) => ['--undo', '--receipt', receiptPath, '--project', PROJECT, '--district', LEAVING, ...extra];
  const undo = script(undoArgs(receiptFile2, writes(fingerprintOf(script(undoArgs(receiptFile2))), newDir('undo-ambiguous'))));
  assert.equal(undo.status, 0, `${undo.stdout}\n${undo.stderr}`);
  assert.deepEqual(await everything(), start);
  // Does not commit, and answers DEADLINE_EXCEEDED: read again, "not-written".
  const notCommitted = newDir('ambiguous-not-written');
  await assert.rejects(mark(wrap({ runTransaction: () => async () => { throw deadline(); } }), notCommitted), /DEADLINE_EXCEEDED/);
  assert.equal(JSON.parse(fs.readFileSync(path.join(notCommitted, END_MARK_RECEIPT_FILE), 'utf8')).status, 'not-written');
  assert.deepEqual(await everything(), start);
  // The re-check of c64d500b: does not commit, answers DEADLINE_EXCEEDED, and something ELSE changes the record
  // before it is read again (neither as it was nor as the mark makes it): "unknown", never "not-written".
  const recordRef = db.doc(`districts/${LEAVING}`);
  const asItWas = (await recordRef.get()).data();
  const changedMeanwhile = newDir('ambiguous-changed-meanwhile');
  const othersWrite = wrap({ runTransaction: (target) => async () => { await target.doc(`districts/${LEAVING}`).update({ endedAt: '2026-01-02' }); throw deadline(); } });
  await assert.rejects(mark(othersWrite, changedMeanwhile), (error) => error instanceof OutcomeUnknown && /neither as it was nor as the mark makes it/.test(error.message));
  assert.equal(JSON.parse(fs.readFileSync(path.join(changedMeanwhile, END_MARK_RECEIPT_FILE), 'utf8')).status, 'unknown');
  assert.equal(JSON.parse(fs.readFileSync(path.join(changedMeanwhile, END_MARK_RECEIPT_FILE), 'utf8')).decidedBy, READ_AGAIN_NOTE);
  await recordRef.set(asItWas);
  assert.deepEqual(await everything(), start);
  // A refusal inside the transaction (the record changed after the first read) is certain: "not-written", and
  // nothing was read again to decide it, so the receipt carries no such note.
  const refusedInside = newDir('refused-inside');
  const changesFirst = wrap({ runTransaction: (target) => async (work) => { await target.doc(`districts/${LEAVING}`).update({ endedAt: '2026-01-03' }); return target.runTransaction(work); } });
  await assert.rejects(mark(changesFirst, refusedInside), /The plan fingerprint is/);
  const refusedReceipt = JSON.parse(fs.readFileSync(path.join(refusedInside, END_MARK_RECEIPT_FILE), 'utf8'));
  assert.deepEqual([refusedReceipt.status, refusedReceipt.decidedBy], ['not-written', undefined]);
  await recordRef.set(asItWas);
  assert.deepEqual(await everything(), start);
  // Commits, answers DEADLINE_EXCEEDED, and the record cannot be read again: "unknown", and the undo explains.
  const unreadable = newDir('ambiguous-unknown');
  let committed = false;
  const blind = wrap({
    runTransaction: (target) => async (work) => { await target.runTransaction(work); committed = true; throw deadline(); },
    getAll: (target) => async (...refs) => { if (committed) throw new Error('14 UNAVAILABLE'); return target.getAll(...refs); },
  });
  await assert.rejects(mark(blind, unreadable), (error) => error instanceof OutcomeUnknown && /It is not known whether the record was written/.test(error.message));
  const unknownReceipt = path.join(unreadable, END_MARK_RECEIPT_FILE);
  assert.equal(JSON.parse(fs.readFileSync(unknownReceipt, 'utf8')).status, 'unknown');
  assert.equal((await db.doc(`districts/${LEAVING}`).get()).data().status, 'ended', 'it had in fact been written');
  // The record shows the change, so the undo from the "unknown" receipt works.
  const undoUnknown = script(undoArgs(unknownReceipt, writes(fingerprintOf(script(undoArgs(unknownReceipt))), newDir('undo-unknown'))));
  assert.equal(undoUnknown.status, 0, `${undoUnknown.stdout}\n${undoUnknown.stderr}`);
  assert.deepEqual(await everything(), start);
  // An "unknown" receipt whose mark did not land: the undo explains.
  const fake = JSON.parse(fs.readFileSync(unknownReceipt, 'utf8'));
  const fakeFile = path.join(newDir('fake-unknown'), 'receipt.json');
  fs.mkdirSync(path.dirname(fakeFile), { recursive: true });
  fs.writeFileSync(fakeFile, JSON.stringify(fake));
  const explained = script(undoArgs(fakeFile));
  assert.equal(explained.status, 1);
  assert.match(explained.stderr, /it was not known whether the mark was written, and the record is not what the mark would have made it/);
});
