// THE TOOL THAT CLOSES MATHMASTER, RUN AS A PERSON RUNS IT
// (scripts/maintenance-mode.mjs; docs/plans/2026-12-28-maintenance-mode.md).
//
// The real command against the Firestore emulator, on made-up records: a dry
// run writes nothing; a closing is announced, looked at again and only then
// closes; it is extended and opened; a stale plan, a running Test and a record
// changed in between each write nothing; the receipt is its owner's alone. The
// guard puts today's closing back when a restore replaces it with an old one,
// and leaves a person's own change alone. A browser may read the notice and
// write neither record. What it refuses, case by case, is
// tests/platform/maintenanceTool.test.mjs.
import test, { after, before, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc, setLogLevel } from 'firebase/firestore';

import { emulatorAddress } from './helpers/districtIsolationRunner.mjs';
import { maintenanceStateOf } from '../../functions/shared/maintenance.mjs';
import { zonedParts } from '../../functions/shared/instructionalCalendar.mjs';
import { MAINTENANCE_RECEIPT_FILE, guardOnce } from '../../scripts/lib/maintenanceMode.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const requireFromFunctions = createRequire(path.join(ROOT, 'functions/index.js'));
const { initializeApp, deleteApp } = requireFromFunctions('firebase-admin/app');
const { FieldPath, FieldValue, Timestamp, getFirestore } = requireFromFunctions('firebase-admin/firestore');
const PROJECT = 'demo-maintenance-tool';
const FLAG = 'platformFlags/maintenance';
const LIST = 'platformSettings/maintenanceAccess';
const MIN = 60_000;
const WHY = 'Saved work is being lost right now';
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'maintenance-tool-'));
let env;
let app;
let db;
let outs = 0;

const tool = (...args) => {
  const run = spawnSync(process.execPath, ['scripts/maintenance-mode.mjs', '--project', PROJECT, ...args], {
    cwd: ROOT, encoding: 'utf8', env: { PATH: process.env.PATH, HOME: process.env.HOME, FIRESTORE_EMULATOR_HOST: process.env.FIRESTORE_EMULATOR_HOST },
  });
  return { ...run, all: `${run.stdout}${run.stderr}` };
};
const planOf = (run) => run.stdout.match(/PLAN FINGERPRINT: ([0-9a-f]{16})/)?.[1] ?? assert.fail(run.all);
const newOut = () => path.join(work, `run-${(outs += 1)}`);
const yes = (plan, out) => ['--execute', '--confirm-project', PROJECT, '--plan', plan, '--operator', 'Test Operator', '--owner-yes', 'Yes, 1 January 10:00', '--out', out, '--i-understand-this-writes'];
/** The dry run, then the same command written. */
const write = (...args) => {
  const out = newOut();
  const run = tool(...args, ...yes(planOf(tool(...args)), out));
  assert.equal(run.status, 0, run.all);
  return { out, receipt: JSON.parse(fs.readFileSync(path.join(out, MAINTENANCE_RECEIPT_FILE), 'utf8')), said: run.stdout };
};
const flag = async () => (await db.doc(FLAG).get()).data();
const minute = (ms) => Math.floor(ms / MIN) * MIN;
const typed = (ms) => {
  const p = zonedParts(ms, 'America/Chicago');
  const two = (n) => String(n).padStart(2, '0');
  return `${p.year}-${two(p.month)}-${two(p.day)} ${two(p.hour)}:${two(p.minute)}`;
};
const closing = (inMinutes, hours = 1) => {
  const closes = minute(Date.now() + inMinutes * MIN);
  return ['--close', '--kind', 'data', '--closes-at', typed(closes), '--reopens-at', typed(closes + hours * 60 * MIN), '--emergency', WHY];
};
/** The announced closing, moved to `inMinutes` from now, as time passing would. */
const bringNearer = async (inMinutes) => {
  const closes = minute(Date.now() + inMinutes * MIN);
  await db.doc(FLAG).update({ closesAt: Timestamp.fromMillis(closes), reopensAt: Timestamp.fromMillis(closes + 60 * MIN) });
};

before(async () => {
  setLogLevel('silent');
  env = await initializeTestEnvironment({ projectId: PROJECT, firestore: { ...emulatorAddress(), rules: fs.readFileSync(path.join(ROOT, 'firestore.rules'), 'utf8') } });
  app = initializeApp({ projectId: PROJECT }, 'maintenance-tool-test');
  db = getFirestore(app);
});
after(async () => {
  await env?.cleanup();
  if (app) await deleteApp(app);
  fs.rmSync(work, { recursive: true, force: true });
});
beforeEach(async () => {
  await env.clearFirestore();
  await db.doc('settings/classSchedule').set({ version: 2 });
  await db.doc('classes/c1').set({ period: 'Period 1', status: 'active' });
  await db.doc('grades/S1').set({ classId: 'c1', status: 'active' });
});

test('announced, looked at again, closed, extended, opened', async () => {
  const dry = tool(...closing(40));
  assert.equal(dry.status, 0, dry.all);
  assert.match(dry.stdout, /DRY RUN. Nothing was written/);
  assert.equal(await flag(), undefined, 'a dry run writes nothing');

  const first = write(...closing(40));
  assert.match(first.said, /without it nothing closes/);
  assert.equal(maintenanceStateOf(await flag(), Date.now()).phase, 'announced');
  assert.equal(first.receipt.status, 'written');
  assert.equal(first.receipt.ownerYes, 'Yes, 1 January 10:00');
  assert.equal(fs.statSync(path.join(first.out, MAINTENANCE_RECEIPT_FILE)).mode & 0o777, 0o600);
  assert.match(tool('--status').stdout, /a closing is announced/);

  const early = tool('--confirm');
  assert.equal(early.status, 1);
  assert.match(early.all, /in the last 15 minutes/);
  await bringNearer(5);
  assert.equal(maintenanceStateOf(await flag(), Date.now() + 6 * MIN).phase, 'open', 'not looked at again: it does not close');
  write('--confirm');
  assert.equal(maintenanceStateOf(await flag(), Date.now() + 6 * MIN).phase, 'closed');

  const back = minute(Date.now() + 5 * 60 * MIN);
  write('--extend', '--reopens-at', typed(back), '--emergency', WHY);
  assert.equal((await flag()).reopensAt.toMillis(), back);
  assert.ok((await flag()).confirmedAt, 'and it still closes');

  const open = tool('--reopen');
  const out = newOut();
  const args = yes(planOf(open), out).filter((_, index, all) => all[index] !== '--owner-yes' && all[index - 1] !== '--owner-yes');
  assert.equal(tool('--reopen', ...args).status, 0, 'opening needs no yes');
  assert.equal(await flag(), undefined);
  assert.match(tool('--status').stdout, /^OPEN/);
});

test('refused, and nothing written: no yes, a stale plan, a changed record, a running Test, a planned closing without a day of notice', async () => {
  const args = closing(40);
  const plan = planOf(tool(...args));
  const without = (name) => yes(plan, newOut()).filter((_, index, all) => all[index] !== name && all[index - 1] !== name);
  assert.equal(tool(...args, ...without('--owner-yes')).status, 2);
  assert.equal(tool(...args, ...without('--i-understand-this-writes')).status, 2);
  assert.match(tool(...args, ...yes('0000000000000000', newOut())).all, /something changed since the dry run/);
  await db.doc(FLAG).set({ closed: false });
  assert.match(tool(...args, ...yes(plan, newOut())).all, /something changed since the dry run/);
  assert.deepEqual(await flag(), { closed: false });

  await db.doc('examSessions/e1').set({ status: 'in_progress', startedAt: Date.now() - 10 * MIN, timeLimitSeconds: 2 * 60 * 60, updatedAt: Date.now() });
  const running = tool(...args);
  assert.equal(running.status, 1);
  assert.match(running.all, /Nothing passes over a running Test/);
  await db.doc('examSessions/e1').delete();
  await db.doc('liveChallengeRooms/r1').set({ status: 'lobby' });
  assert.match(tool(...args).stdout, /PASSED OVER, for the emergency: A Live Challenge room is open/);
  assert.match(tool(...args.slice(0, -2)).all, /full day of notice[\s\S]*Live Challenge room is open/);
  assert.deepEqual(await flag(), { closed: false });
});

test('the guard puts today\'s closing back over an old one, and leaves a person\'s own change', async () => {
  write(...closing(40));
  await bringNearer(5);
  const { receipt } = write('--confirm');
  const ours = await flag();
  const values = { FieldPath, FieldValue, Timestamp };
  const look = () => guardOnce({ db, values, receipt, nowMs: Date.now() + 6 * MIN });
  assert.deepEqual(await look(), { done: false, wrote: false, why: 'as it should be' });
  // An import writes the whole record of an older closing over it.
  const old = Object.fromEntries(Object.entries(ours).map(([key, value]) => [key, value instanceof Timestamp ? Timestamp.fromMillis(value.toMillis() - 30 * 24 * 60 * MIN) : value]));
  await db.doc(FLAG).set({ ...old, extra: 1 });
  assert.equal(maintenanceStateOf(await flag(), Date.now() + 6 * MIN).phase, 'open');
  assert.equal((await look()).wrote, true);
  assert.deepEqual(await flag(), ours);
  await db.doc(FLAG).update({ closed: false });
  assert.equal((await look()).done, true);
  assert.equal((await flag()).closed, false, 'opened by hand stays open');
  await db.doc(FLAG).delete();
  assert.equal((await look()).done, true);
  assert.equal(await flag(), undefined);
});

test('the private list is written and removed; a browser reads the notice and never the list, and writes neither', async () => {
  write('--let-in', 'student:TEST1', '--let-in', 'made-up-teacher');
  assert.deepEqual((await db.doc(LIST).get()).data(), { uids: ['made-up-teacher', 'student:TEST1'] });
  write(...closing(40));
  const student = env.authenticatedContext('student:S1', { role: 'student', studentId: 'S1' }).firestore();
  const teacher = env.authenticatedContext('t', { role: 'teacher', email: 'a.teacher@school.example', email_verified: true }).firestore();
  for (const browser of [student, teacher]) {
    /* eslint-disable no-await-in-loop */
    await assertSucceeds(getDoc(doc(browser, FLAG)));
    await assertFails(setDoc(doc(browser, FLAG), { closed: false }));
    await assertFails(getDoc(doc(browser, LIST)));
    await assertFails(setDoc(doc(browser, LIST), { uids: ['t'] }));
    /* eslint-enable no-await-in-loop */
  }
  write('--let-in-nobody');
  assert.equal((await db.doc(LIST).get()).exists, false);
});

test('it names the jobs a closing skips: before it is set, while it runs, and as MathMaster is opened', async () => {
  // A closing that began before last night's 3:17 AM and has been late since: work on records, still closed.
  const day = minute(Date.now());
  const at = (ms) => Timestamp.fromMillis(ms);
  const closes = day - 11 * 60 * MIN;
  await db.doc(FLAG).set({ closed: true, kind: 'data', setAt: at(closes - 1500 * MIN), noticeFrom: at(closes - 1500 * MIN), confirmedAt: at(closes - 5 * MIN), closesAt: at(closes), reopensAt: at(closes + 60 * MIN) });
  const { jobLines, closedSpan } = await import('../../scripts/lib/maintenanceJobs.mjs');
  const expected = jobLines(closedSpan(await flag(), Date.now()));
  assert.ok(expected.length >= 1);
  for (const said of [tool('--status').stdout, tool('--reopen').stdout]) for (const line of expected) assert.ok(said.includes(line), `${line}\n---\n${said}`);
  const out = newOut();
  const args = yes(planOf(tool('--reopen')), out).filter((_, index, all) => all[index] !== '--owner-yes' && all[index - 1] !== '--owner-yes');
  const written = tool('--reopen', ...args);
  assert.equal(written.status, 0, written.all);
  for (const line of expected) assert.ok(written.stdout.includes(line), `${line}\n---\n${written.stdout}`);
  assert.doesNotMatch(tool('--status').stdout, /jobs/, 'open, with no closing: nothing about jobs');

  const dry = tool(...closing(40));
  assert.match(dry.stdout, /jobs go on by themselves at their next time after opening\./, 'said before it is set');
});
