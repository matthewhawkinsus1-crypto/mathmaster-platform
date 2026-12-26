// leftover-accounts.mjs in the emulators, after the REAL purge tool planned and ran on made-up students.
//   CHECKOUT=<a checkout of the purge's commit> firebase emulators:exec --only firestore,auth --project demo-leftover-accounts \
//     --config $CHECKOUT/tests/integration/studentPurge/firebase.json "node --test slice-patches/leftover-accounts/leftover-accounts.emulator.mjs"
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const { CHECKOUT } = process.env;
const PROJECT = 'demo-leftover-accounts';
assert.ok(CHECKOUT && process.env.FIRESTORE_EMULATOR_HOST && process.env.FIREBASE_AUTH_EMULATOR_HOST, 'emulators only');
const tool = fileURLToPath(new URL('./leftover-accounts.mjs', import.meta.url));
const load = createRequire(`${CHECKOUT}/functions/index.js`);
const app = load('firebase-admin/app').initializeApp({ projectId: PROJECT });
const db = load('firebase-admin/firestore').getFirestore(app);
const auth = load('firebase-admin/auth').getAuth(app);
const { CURRENT_DISTRICT_ID } = await import(`${CHECKOUT}/functions/shared/districtProfileData.mjs`);
const sha = (text) => createHash('sha256').update(text).digest('hex');
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'leftover-'));
const OUT = path.join(work, 'purge');
const LIST = path.join(OUT, 'student-purge-leftover-accounts.json');
const uid = (n) => `g${String(n).padStart(2, '0')}`;
const address = (n) => `made.up.${n}@example.test`;
const count = async () => (await auth.listUsers(1000)).users.length;
const base = ['--project', PROJECT, '--confirm-project', PROJECT, '--district', CURRENT_DISTRICT_ID];
const purge = (args) => spawnSync(process.execPath, ['scripts/purge-students.mjs', ...base, '--assume-current-district', '--out', OUT, ...args], { cwd: CHECKOUT, encoding: 'utf8' });
let P; let R; let nth = 0;
const args = (extra = []) => [tool, ...base, '--purge', OUT, '--plan-sha', P, '--dry-run-sha', R, ...extra];
const run = (extra) => {
  const done = spawnSync(process.execPath, args(extra), { encoding: 'utf8' });
  assert.doesNotMatch(done.stdout + done.stderr, /@example|\bg\d\d\b|made\.up|\bs\d+\b/, 'no id and no address on the screen');
  return done;
};
const dry = () => { const done = run(); assert.equal(done.status, 0, done.stderr); return done.stdout.match(/FINGERPRINT: (\w+)/)[1]; };
const execute = (fingerprint, out = path.join(work, `run-${nth += 1}`)) => ['--execute', '--fingerprint', fingerprint, '--type', 'DELETE 27 SIGN-IN ACCOUNTS', '--operator', 'Made Up', '--out', out];
const refused = async (extra, reason) => {
  const before = await count();
  const done = run(extra);
  assert.equal(done.status, 1, done.stdout + done.stderr);
  assert.match(done.stderr, /REFUSED\. Nothing was deleted\./);
  assert.match(done.stderr, reason);
  assert.equal(await count(), before);
};

test('the world: the real purge leaves 27 tied and 7 with no owner', async () => {
  for (let n = 1; n <= 29; n += 1) await db.doc(`grades/s${n}`).set({ classId: 'c1', name: 'Made Up', ...(n <= 27 ? { googleEmail: address(n) } : {}) });
  await db.doc('classes/c1').set({ name: 'Class' });
  await db.doc('teacherDirectory/teacher@example.test').set({ uid: 't1' });
  for (let n = 1; n <= 27; n += 1) await auth.createUser({ uid: uid(n), email: address(n) });
  for (let n = 41; n <= 47; n += 1) await auth.createUser({ uid: uid(n), email: address(n), displayName: `Nobody ${n}` });
  for (const [id, email] of [['t1', 'teacher@example.test'], ['student:S28'], ['student:S29']]) await auth.createUser({ uid: id, ...(email ? { email } : {}) });
  const planned = purge([]);
  assert.equal(planned.status, 0, planned.stderr);
  [, P, R] = planned.stdout.match(/--plan ([0-9a-f]{64}) --dry-run-sha256 ([0-9a-f]{64})/);
  assert.match(planned.stdout, /27 tied to a planned student .*27 with their Google address\); 7 with no owner/);
  await refused([], /files could not be read/);
  const ran = purge(['--execute', '--plan', P, '--dry-run-sha256', R, '--i-understand-this-deletes', '--operator', 'Made Up', '--operator-email', 'operator@example.test', '--managed-export', 'projects/demo/operations/made-up']);
  assert.equal(ran.status, 0, ran.stdout + ran.stderr);
  assert.equal(await count(), 27 + 7 + 1);
});

test('refused: a changed file, a wrong sha, a wrong confirmation, a wrong fingerprint', async () => {
  const text = fs.readFileSync(LIST, 'utf8');
  const list = JSON.parse(text);
  fs.writeFileSync(LIST, `${JSON.stringify({ ...list, tied: [...list.tied.slice(1), { ...list.tied[0], uid: 't1' }] }, null, 2)}\n`);
  await refused([], /was changed after/);
  fs.writeFileSync(LIST, text.replace('"unowned"', ' "unowned"'));
  await refused([], /was changed after/);
  fs.writeFileSync(LIST, text);
  // Even with every sha made to fit: a list of 28, one that holds one of the seven, one tied by something else.
  const dryFile = path.join(OUT, 'student-purge-dry-run.json');
  const dryText = fs.readFileSync(dryFile, 'utf8');
  const keep = R;
  for (const [changed, reason] of [
    [{ ...list, tied: [...list.tied, { uid: 't1', kind: 'rosterAddress', studentId: 's1' }] }, /28 accounts/],
    [{ ...list, tied: [...list.tied.slice(1), { ...list.tied[0], uid: uid(41) }] }, /no owner is among/],
    [{ ...list, tied: [...list.tied.slice(1), { ...list.tied[0], kind: 'label' }] }, /another way/],
    [{ ...list, tied: [...list.tied.slice(1), { ...list.tied[0], studentId: 'other' }] }, /not purged/],
    [{ ...list, tied: [...list.tied.slice(1), { ...list.tied[0], uid: 't1' }] }, /1 of them belong to a teacher/],
  ]) {
    const next = `${JSON.stringify(changed, null, 2)}\n`;
    fs.writeFileSync(LIST, next);
    fs.writeFileSync(dryFile, JSON.stringify({ ...JSON.parse(dryText), leftoverAccountsSha256: sha(next) }));
    R = sha(fs.readFileSync(dryFile));
    await refused([], reason);
  }
  fs.writeFileSync(LIST, text); fs.writeFileSync(dryFile, dryText); R = keep;
  const fingerprint = dry();
  await refused(execute(fingerprint).map((word) => (word.startsWith('DELETE') ? 'yes' : word)), /must be exactly/);
  await refused(execute('0000'), /fingerprint is not/);
  await refused(['--dry-run-sha', '0'.repeat(64)], /not the file whose sha256/);
});

test('refused: somebody on the list is staff, was linked, or is a student again', async () => {
  await db.doc(`teacherDirectory/${address(5)}`).set({ name: 'x' });
  await refused([], /1 of them belong to a teacher/);
  await db.doc(`teacherDirectory/${address(5)}`).delete();
  await db.doc('teacherDirectory/other@example.test').set({ uid: uid(6) });
  await refused([], /1 of them belong to a teacher/);
  await db.doc('teacherDirectory/other@example.test').delete();
  for (const claims of [{ role: 'teacher' }, { role: 'student', studentId: 's9' }, { districtAdmin: true }]) {
    await auth.setCustomUserClaims(uid(7), claims);
    await refused([], /1 of them carry a role/);
  }
  await auth.setCustomUserClaims(uid(7), null);
  await db.doc('grades/s8').set({ classId: 'c1' });
  await refused([], /1 record\(s\) of a purged student are back/);
  await db.doc('grades/s8').delete();
  await db.doc('grades/new1').set({ classId: 'c1', googleEmail: address(9) });
  await refused([], /1 student record\(s\) now name one/);
  await db.doc('grades/new1').delete();
});

test('the seven are shown only in a window of the owner\'s, and nothing is deleted', async () => {
  await refused(['--show-the-seven'], /in a window of their own/);
  const line = [process.execPath, ...args(['--show-the-seven'])].map((word) => `'${word}'`).join(' ');
  const shown = spawnSync('script', ['-qec', line, '/dev/null'], { encoding: 'utf8', input: 'I AM ALONE\n\n' });
  assert.match(shown.stdout, /7 of 7: Nobody 47, made\.up\.47@example\.test/);
  assert.match(shown.stdout, /\x1b\[3J/);
  assert.doesNotMatch(shown.stdout, /made\.up\.5@/);
  const no = spawnSync('script', ['-qec', line, '/dev/null'], { encoding: 'utf8', input: 'yes\n' });
  assert.doesNotMatch(no.stdout, /@example/);
  assert.equal(await count(), 35);
});

test('cut off, then a second run finishes; the seven and the teacher stay; the purge check says 0 tied', async () => {
  const first = path.join(work, 'cut');
  const fingerprint = dry();
  const child = spawn(process.execPath, args(execute(fingerprint, first)), { stdio: 'ignore' });
  const receipt = () => { try { return JSON.parse(fs.readFileSync(path.join(first, 'receipt.json'), 'utf8')); } catch { return { deleted: [] }; } };
  while (receipt().deleted.length < 5) await new Promise((done) => { setTimeout(done, 20); });
  child.kill('SIGKILL');
  await new Promise((done) => { child.on('exit', done); });
  const left = await count();
  assert.ok(left < 35 && left > 8, `cut off half-way: ${left}`);
  assert.equal(receipt().status, 'pending');
  await refused(execute(fingerprint), /fingerprint is not/);
  const again = run(execute(dry()));
  assert.equal(again.status, 0, again.stderr);
  assert.match(again.stdout, /DONE: \d+ deleted, 0 gone meanwhile, 0 of the 27 left\. With no owner, still there: 7 of 7\./);
  assert.equal(await count(), 8);
  assert.ok(await auth.getUser('t1'));
  const third = run();
  assert.equal(third.status, 0);
  assert.match(third.stdout, /0 there now, 27 already gone[\s\S]*NOTHING LEFT TO DELETE/);
  const check = purge(['--verify', '--plan', P, '--dry-run-sha256', R]);
  assert.match(check.stdout, /FAIL 5\. no sign-in account left behind: 0 tied to a planned student, 7 with no owner on record: 7 remain/);
  const kept = purge(['--verify', '--plan', P, '--dry-run-sha256', R, '--acknowledge-leftover-accounts', '7']);
  assert.match(kept.stdout, /PASS 5\. .*7 LEFT AND ACKNOWLEDGED/);
  console.log(kept.stdout.split('\n').filter((line) => /^(PASS|FAIL|REVIEW)/.test(line)).map((line) => line.slice(0, 200)).join('\n'));
});
