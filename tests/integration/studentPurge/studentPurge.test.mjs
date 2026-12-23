// THE FRESH START'S STUDENT PURGE, IN THE EMULATORS (scripts/purge-students.mjs; scripts/lib/studentPurge.mjs),
// with the REAL rule: the rostering lane's batch (functions/lib/studentDeletionBatch.js), unchanged.
//
// The world: one made-up student seeded everywhere the code writes about a student (the batch's own seed,
// tests/integration/studentDeletion/studentDeletionSeed.json), a second made-up student in the same class, both
// students' sign-in accounts, and the teachers' own content (the class, an answer key, a question bank, a
// settings document, the teacher directory) that no student deletion may touch.
//
//   1. THE PLAN deletes nothing: every document and account is as it was; the plan names the students
//      (0600 file, 0700 directory); the screen shows counts only.
//   2. REFUSED before any deletion, the world unchanged: a --plan that is not the plan's; no managed export;
//      --delete-kept-records not as planned; the batch confirmation not typed; a roster changed since the plan;
//      each mixed backend (nothing opened).
//   3. CARRIED OUT, as the rule ships: both students' records and sign-in accounts gone; kept records kept;
//      the teachers' content byte for byte as it was; a receipt that names no student; the journal gone.
//   4. THE OWNER'S DECISION OF 2026-12-12 17:11 UTC: the fresh-start purge also deletes the kept records.
//      With --delete-kept-records and the batch confirmation, no contact log, family message or discipline
//      incident names either student.
//   5. RESUMED: a run cut off after its first student is finished by --resume, and no finished student is sent
//      to the rule again.
//   6. ONE STUDENT FAILS (the database made to refuse their identity records): NOT COMPLETE, exit 1, the other
//      done; --resume finishes the one that failed.
//   7. KILLED between the rule finishing a student and the journal saying so (the audit's P1): --resume sends that
//      student again, the rule answers notFound, and the purge finishes.
//  20-26. THE LEAD'S I2: a plan is written only when the rule's dry run previewed every student. A student the rule
//      answers failed (a read made to fail), or out of scope (moved or re-created between the plan's read and its dry
//      run), refuses the plan, --out left as found; a dry-run file without a planned entry for every student (an
//      older shape) refuses the run before anything is deleted.
//      23-26: a run that finished every student but not as planned says "done-with-mismatch"; the receipt's planned
//      counts are from the file checked before the run; --verify line 2 fails for a planned student the rule's dry run
//      refuses; a student the rule's answer leaves out is failed ("no answer"). 27: KG23 counts a done-with-mismatch
//      sibling by what it actually deleted.
//  28. --verify given --dry-run-sha256 (the ticket's) refuses a dry-run file that is not the one the plan printed, even
//      when the run recorded that file; given the printed one, it reads and says so.
//  29. --assume-current-district with another district's record (the real-shape sweep's D1): the plan, the run and
//      --verify are refused, nothing is written or deleted, and no student is on the screen.
//
//   npm run test:student-purge:emulator
//
// EMULATOR ONLY: a demo- project, and it stops at once without the emulators.

import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { CURRENT_DISTRICT_ID } from '../../../functions/shared/districtProfileData.mjs';
import { STUDENT_PURGE_DRY_RUN_FILE, STUDENT_PURGE_JOURNAL_FILE, STUDENT_PURGE_PLAN_FILE, STUDENT_PURGE_RECEIPT_FILE, StudentPurgeRefused, keptRecordsConfirmation, runStudentPurge } from '../../../scripts/lib/studentPurge.mjs';
import { assertBackendRefused, mixedBackendCases } from '../support/backendRefusal.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const PROJECT = process.env.GCLOUD_PROJECT || 'demo-student-purge';
assert.ok(process.env.FIRESTORE_EMULATOR_HOST && process.env.FIREBASE_AUTH_EMULATOR_HOST, 'This suite runs only inside the emulators (npm run test:student-purge:emulator).');
assert.match(PROJECT, /^demo-/, 'a demo- project, which no real project can be');

const functionsRequire = createRequire(path.join(repoRoot, 'functions/index.js'));
const { initializeApp } = functionsRequire('firebase-admin/app');
const { getFirestore } = functionsRequire('firebase-admin/firestore');
const { getAuth } = functionsRequire('firebase-admin/auth');
const app = initializeApp({ projectId: PROJECT }, 'student-purge-emulator-test');
const db = getFirestore(app);
const auth = getAuth(app);
const { permanentlyDeleteStudents } = functionsRequire('./lib/studentDeletionBatch.js');
const { withEachDistrict } = functionsRequire('./lib/districtRequest.js');

const SEED = JSON.parse(fs.readFileSync(path.join(repoRoot, 'tests/integration/studentDeletion/studentDeletionSeed.json'), 'utf8'));
const FIRST = 'zz-probe-7731';
const SECOND = 'zz-second-5502';
const THIRD = 'zz-third-8813';
const CLASS = 'zzp-class-1';
const TEACHER = 'zzp.teacher@district.example.test';
/** Everything that names either student. None may be in any output, nor (after a purge with kept records deleted) in any kept record. */
const TRACES = [FIRST, 'Quillon', 'Vantress', 'quillon.vantress', '990077311', 'g-zzprobe7731', SECOND, 'Ormsby', 'Kettleworth', THIRD, 'Tamsin', 'Wrexlow'];
const tracesIn = (text) => TRACES.filter((trace) => String(text).toLowerCase().includes(trace.toLowerCase()));
const KEPT_COLLECTIONS = ['parentContactLogs', 'familyMessages', 'disciplineIncidents'];
/** The teachers' own content: no student deletion may change a byte of it. None of it is in the batch's seed. */
const TEACHER_CONTENT = Object.freeze({
  [`classes/${CLASS}`]: { name: 'Algebra 1, period 3', teacherEmail: TEACHER, period: '3', createdAtMs: 1765000000000 },
  'assignmentKeys/zzp-assign-key-only': { assignmentId: 'zzp-assign-key-only', answers: { 1: '3/4', 2: 'x = 5' }, teacherEmail: TEACHER },
  'questionBanks/zzp-bank-1': { title: 'Linear equations', items: [{ id: 'q1', prompt: 'Solve 2x + 3 = 13.' }], ownerEmail: TEACHER },
  'settings/zzp-teacher-preferences': { calculator: 'scientific', lateWork: { allowed: true, penaltyPercent: 10 } },
  [`teacherDirectory/${TEACHER}`]: { email: TEACHER, name: 'Teacher Name', classes: [CLASS] },
});

const host = (variable) => process.env[variable];
const clearEmulators = async () => {
  await fetch(`http://${host('FIRESTORE_EMULATOR_HOST')}/emulator/v1/projects/${PROJECT}/databases/(default)/documents`, { method: 'DELETE' });
  await fetch(`http://${host('FIREBASE_AUTH_EMULATOR_HOST')}/emulator/v1/projects/${PROJECT}/accounts`, { method: 'DELETE' });
};
/** Every document (by path) and every account, as stored. */
const everything = async () => {
  const found = {};
  const walk = async (collection) => {
    for (const ref of await collection.listDocuments()) {
      const snapshot = await ref.get();
      if (snapshot.exists) found[ref.path] = snapshot.data();
      for (const sub of await ref.listCollections()) await walk(sub); // eslint-disable-line no-await-in-loop
    }
  };
  for (const collection of await db.listCollections()) await walk(collection); // eslint-disable-line no-await-in-loop
  const accounts = (await auth.listUsers(1000)).users.map((user) => [user.uid, user.email ?? null, user.customClaims ?? null]).sort();
  return { found, accounts };
};
const studentAccount = (id) => `student:${id.toUpperCase()}`;
const seedWorld = async () => {
  await clearEmulators();
  for (const [place, { data }] of Object.entries(SEED)) await db.doc(place).set(data); // eslint-disable-line no-await-in-loop
  await db.doc(`grades/${SECOND}`).set({ classId: CLASS, classPeriod: '3', firstName: 'Ormsby', lastName: 'Kettleworth', assignedTeacherEmail: TEACHER, studentId: SECOND });
  for (const [place, data] of Object.entries(TEACHER_CONTENT)) await db.doc(place).set(data); // eslint-disable-line no-await-in-loop
  // The connection check's own document, which every roster reader skips (the audit's P2): never planned, never sent.
  await db.doc('grades/test_connection').set({ ok: true, at: 1765400000000 });
  for (const id of [FIRST, SECOND]) {
    await auth.createUser({ uid: studentAccount(id) }); // eslint-disable-line no-await-in-loop
    await auth.setCustomUserClaims(studentAccount(id), { role: 'student', studentId: id }); // eslint-disable-line no-await-in-loop
  }
  await auth.createUser({ uid: 'g-zzprobe7731', email: 'quillon.vantress@student.example.test', displayName: 'Quillon Vantress' });
  return everything();
};

const scratch = () => fs.mkdtempSync(path.join(os.tmpdir(), 'student-purge-'));
const BASE = ['--project', PROJECT, '--confirm-project', PROJECT, '--district', CURRENT_DISTRICT_ID, '--assume-current-district'];
const run = (args) => {
  const result = spawnSync(process.execPath, ['scripts/purge-students.mjs', ...BASE, ...args], { cwd: repoRoot, encoding: 'utf8', env: process.env });
  assert.deepEqual(tracesIn(result.stdout + result.stderr), [], `no student in the output:\n${result.stdout}${result.stderr}`);
  return result;
};
const plan = (out, extra = []) => {
  const result = run(['--out', out, ...extra]);
  assert.equal(result.status, 0, result.stdout + result.stderr);
  return { ...result, sha: result.stdout.match(/--plan ([0-9a-f]{64})/)[1] };
};
const EXECUTE = (sha) => ['--execute', '--plan', sha, '--i-understand-this-deletes', '--operator', 'Made Up Operator', '--operator-email', 'operator@example.test', '--managed-export', 'projects/demo/operations/made-up-export'];
const receiptOf = (out) => JSON.parse(fs.readFileSync(path.join(out, STUDENT_PURGE_RECEIPT_FILE), 'utf8'));

test('1. the plan deletes nothing, names the students only in its private file, and shows counts', async () => {
  const before = await seedWorld();
  const out = path.join(scratch(), 'plan');
  const planned = plan(out);
  assert.match(planned.stdout, /PLAN WRITTEN\. Nothing was deleted\./);
  assert.match(planned.stdout, /2 student\(s\) in 1 class\(es\)/);
  assert.deepEqual(await everything(), before, 'nothing was written or deleted');
  assert.equal(fs.statSync(path.join(out, STUDENT_PURGE_PLAN_FILE)).mode & 0o777, 0o600);
  assert.equal(fs.statSync(out).mode & 0o777, 0o700);
  const written = JSON.parse(fs.readFileSync(path.join(out, STUDENT_PURGE_PLAN_FILE), 'utf8'));
  assert.deepEqual(written.students.map((row) => row.studentId), [FIRST, SECOND]);
  // DEACT item 3: the sign-in accounts the rule's dry run found: the first student's ID-and-PIN account and their linked
  // Google account, the second's own. Each student's in the dry-run file, the total beside its totals, one line printed.
  const dry = JSON.parse(fs.readFileSync(path.join(out, STUDENT_PURGE_DRY_RUN_FILE), 'utf8'));
  assert.deepEqual([dry.signInAccounts, dry.byStudent[FIRST].signInAccounts, dry.byStudent[SECOND].signInAccounts], [3, 2, 1]);
  assert.match(planned.stdout, /^Sign-in accounts the purge would delete: 3 \(each student's ID-and-PIN account and any Google account linked to them; teachers' accounts are never deleted\)\.$/m);
});

test('2. refused before any deletion, the world unchanged', async () => {
  const before = await seedWorld();
  const out = path.join(scratch(), 'plan');
  const { sha } = plan(out);
  const withoutExport = EXECUTE(sha).slice(0, -2);
  for (const [why, args, expected] of [
    ['a --plan that is not the plan\'s', [...EXECUTE('0'.repeat(64)), '--out', out], /not the plan --plan was printed for/],
    ['no managed export', [...withoutExport, '--out', out], /--managed-export/],
    ['--delete-kept-records not as planned', [...EXECUTE(sha), '--delete-kept-records', '--kept-records-confirmation', keptRecordsConfirmation(2), '--out', out], /--delete-kept-records is not as the plan was made/],
  ]) {
    const result = run(args);
    assert.equal(result.status, 1, `${why}: ${result.stdout}${result.stderr}`);
    assert.match(result.stderr, /REFUSED\. Nothing was deleted\./, why);
    assert.match(result.stderr, expected, why);
    assert.deepEqual(await everything(), before, `${why}: nothing was deleted`); // eslint-disable-line no-await-in-loop
  }
  // Kept records planned for deletion, the confirmation not typed (or typed for another count).
  const keptOut = path.join(scratch(), 'plan');
  const kept = plan(keptOut, ['--delete-kept-records']);
  for (const typed of [[], ['--kept-records-confirmation', keptRecordsConfirmation(3)]]) {
    const result = run([...EXECUTE(kept.sha), '--delete-kept-records', ...typed, '--out', keptOut]);
    assert.equal(result.status, 1, result.stdout + result.stderr);
    assert.match(result.stderr, /DELETE KEPT RECORDS OF 2 STUDENTS/);
    assert.deepEqual(await everything(), before);
  }
  // The roster changed since the plan: a student added.
  await db.doc('grades/zz-late-arrival-9001').set({ classId: CLASS, firstName: 'Late', lastName: 'Arrival', studentId: 'zz-late-arrival-9001' });
  const changed = await everything();
  const result = run([...EXECUTE(sha), '--out', out]);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /The roster is not the plan now \(1 student\(s\) not in the plan, 0 planned student\(s\) no longer on it\)/);
  assert.deepEqual(await everything(), changed);
  // The project typed a second time, differently or not at all: refused before anything opens.
  for (const confirm of [['--confirm-project', `${PROJECT}-x`], []]) {
    const mistyped = spawnSync(process.execPath, ['scripts/purge-students.mjs', '--project', PROJECT, ...confirm, '--district', CURRENT_DISTRICT_ID, '--out', path.join(scratch(), 'plan')], { cwd: repoRoot, encoding: 'utf8', env: process.env });
    assert.equal(mistyped.status, 2, mistyped.stdout + mistyped.stderr);
    assert.match(mistyped.stderr, /--confirm-project <project-id> is needed: the same project typed a second time\./);
    assert.doesNotMatch(mistyped.stdout, /^Backend: /m);
  }
  // --checkout-vouched-by naming the project this run deletes from, or against the emulators: refused, nothing opened.
  for (const [vouched, expected] of [[PROJECT, /is the project this run deletes from/], ['Not A Project', /is not a project id/], ['live-project-x', /means nothing against the emulators/]]) {
    const refusedVouch = spawnSync(process.execPath, ['scripts/purge-students.mjs', ...BASE, '--checkout-vouched-by', vouched, '--out', path.join(scratch(), 'plan')], { cwd: repoRoot, encoding: 'utf8', env: process.env });
    assert.equal(refusedVouch.status, 2, `${vouched}: ${refusedVouch.stdout}${refusedVouch.stderr}`);
    assert.match(refusedVouch.stderr, expected, vouched);
    assert.doesNotMatch(refusedVouch.stdout, /^Backend: /m, `${vouched}: nothing opened`);
  }
  // Mixed backends: refused before anything opens.
  const hosts = { firestore: host('FIRESTORE_EMULATOR_HOST'), auth: host('FIREBASE_AUTH_EMULATOR_HOST') };
  for (const testCase of mixedBackendCases({ services: ['firestore', 'auth'], demoProject: PROJECT, hosts })) {
    assertBackendRefused({ tool: 'scripts/purge-students.mjs', testCase, args: (project) => ['--project', project, '--confirm-project', project, '--district', CURRENT_DISTRICT_ID, '--out', path.join(scratch(), 'plan')] });
  }
  assert.deepEqual(await everything(), changed, 'the mixed backends opened nothing');
});

const keptRecordsNaming = (stored) => Object.entries(stored.found).filter(([place, data]) => KEPT_COLLECTIONS.includes(place.split('/')[0]) && tracesIn(JSON.stringify(data)).length).map(([place]) => place).sort();

test('3. carried out as the rule ships: the students and their accounts gone, kept records kept, the teachers\' content untouched', async () => {
  const before = await seedWorld();
  assert.ok(keptRecordsNaming(before).length >= 3, 'the seed has a contact log, a family message and a discipline incident naming the student');
  const out = path.join(scratch(), 'plan');
  const { sha } = plan(out);
  const result = run([...EXECUTE(sha), '--out', out]);
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.match(result.stdout, /DONE: 2 of 2 student\(s\) finished; 0 failed\./);
  // KG2 (the break rehearsal): done, it says where each student's record is, and that the journal is gone.
  assert.match(result.stdout, /The journal is removed\. Each student's record of this purge is its audit log entry "student_permanently_deleted" \(target "deleted-student:<receipt>"\): 2 entries\./);
  const after = await everything();
  for (const id of [FIRST, SECOND]) {
    assert.equal(Object.hasOwn(after.found, `grades/${id}`), false, `${id}'s roster row is gone`);
    assert.equal(after.accounts.some(([uid]) => uid === studentAccount(id)), false, `${id}'s sign-in account is gone`);
  }
  assert.equal(after.accounts.some(([uid]) => uid === 'g-zzprobe7731'), false, 'the linked Google account is gone');
  assert.deepEqual(keptRecordsNaming(after), keptRecordsNaming(before), 'kept records are kept, by default');
  for (const [place, data] of Object.entries(TEACHER_CONTENT)) assert.deepEqual(after.found[place], data, `${place} is byte for byte as it was`);
  // Nothing names either student any more, anywhere (KG3, the break rehearsal), but what a deletion keeps by default
  // and the outside-ids lookup, which the rule does not delete yet (no writer in production). The status copy under a
  // district with no record of its own (districts/<id>/status/...) is scrubbed too.
  const naming = Object.entries(after.found).filter(([place, data]) => tracesIn(`${place} ${JSON.stringify(data)}`).length).map(([place]) => place);
  assert.deepEqual(naming.filter((place) => !KEPT_COLLECTIONS.includes(place.split('/')[0]) && !/^(?:adminAuditLog|studentAccountMerges)\//.test(place)),
    Object.keys(SEED).filter((place) => place.startsWith('outsideIds/')), 'only the outside-ids lookup is left naming a student');
  assert.equal(Object.hasOwn(before.found, `districts/${CURRENT_DISTRICT_ID}`), false, 'the district has no record document of its own');
  assert.ok(Object.keys(before.found).some((place) => place.startsWith(`districts/${CURRENT_DISTRICT_ID}/status/`)), 'but a status copy naming the student');
  // The rule's own audit entry for each student names who deleted: this tool, with the operator's email.
  const audits = Object.values(after.found).filter((data) => data.action === 'student_permanently_deleted');
  assert.equal(audits.length, 2, 'one audit entry per student');
  for (const entry of audits) assert.deepEqual([entry.actorUid, entry.actorEmail], ['operator-tool:purge-students', 'operator@example.test']);
  const receipt = receiptOf(out);
  assert.equal(receipt.status, 'done');
  assert.equal(receipt.finishedStudents, 2);
  assert.equal(receipt.deleteKeptRecords, false);
  // DEACT item 3: the accounts the run deleted, counted, printed and in the receipt, beside the plan's: as many as left
  // the Auth emulator.
  assert.equal(before.accounts.length - after.accounts.length, 3, 'three sign-in accounts left the Auth emulator');
  assert.deepEqual([receipt.signInAccountsDeleted, receipt.signInAccountsNotCounted, receipt.signInAccountsExact, receipt.signInAccountsPlanned, receipt.signInAccountsAsPlanned], [3, 0, true, 3, 3]);
  assert.match(result.stdout, /^Sign-in accounts deleted: 3; the plan's dry run said 3 would be\.$/m);
  assert.deepEqual(tracesIn(JSON.stringify(receipt)), [], 'the receipt names no student');
  assert.equal(fs.existsSync(path.join(out, STUDENT_PURGE_JOURNAL_FILE)), false, 'a finished purge leaves no journal');
  // A second run of the same plan is refused: it was carried out.
  const again = run([...EXECUTE(sha), '--out', out]);
  assert.equal(again.status, 1);
  assert.match(again.stderr, /already holds a receipt/);
});

test('4. the owner\'s decision of 2026-12-12: the fresh-start purge deletes the kept records too, and none is left', async () => {
  const before = await seedWorld();
  assert.ok(keptRecordsNaming(before).length >= 3);
  const out = path.join(scratch(), 'plan');
  const { sha } = plan(out, ['--delete-kept-records']);
  const result = run([...EXECUTE(sha), '--delete-kept-records', '--kept-records-confirmation', keptRecordsConfirmation(2), '--out', out]);
  assert.equal(result.status, 0, result.stdout + result.stderr);
  const after = await everything();
  assert.deepEqual(keptRecordsNaming(after), [], 'no contact log, family message or discipline incident names either student');
  for (const collection of KEPT_COLLECTIONS) {
    const seeded = Object.keys(before.found).filter((place) => place.startsWith(`${collection}/`));
    assert.ok(seeded.length, `${collection} was seeded`);
    assert.deepEqual(seeded.filter((place) => Object.hasOwn(after.found, place)), [], `${collection}: the student's records are deleted`);
  }
  for (const [place, data] of Object.entries(TEACHER_CONTENT)) assert.deepEqual(after.found[place], data, `${place} is byte for byte as it was`);
  assert.equal(receiptOf(out).deleteKeptRecords, true);
});

test('5. a run cut off after its first student is finished by --resume, and no finished student is sent again', async () => {
  await seedWorld();
  const out = path.join(scratch(), 'plan');
  const { sha } = plan(out);
  const sentToTheRule = [];
  // The same run the tool makes, cut off after the rule finished its first student.
  const cutOff = (options) => {
    sentToTheRule.push(...options.studentIds);
    return permanentlyDeleteStudents({ ...options, studentIds: options.studentIds.slice(0, 1) }).then(() => { throw new Error('the operator\'s connection dropped'); });
  };
  await assert.rejects(runStudentPurge({
    db, auth, permanentlyDeleteStudents: cutOff, runInDistrict: (district, work) => withEachDistrict('purge-students-test', async () => [district], () => work())(),
    actor: { uid: 'operator-tool:purge-students', email: 'operator@example.test' }, project: PROJECT, district: CURRENT_DISTRICT_ID, assumeCurrent: true,
    outDir: out, execute: true, plan: sha, operator: 'Made Up Operator', managedExport: 'projects/demo/operations/made-up-export',
  }), /connection dropped/);
  assert.deepEqual(Object.keys(JSON.parse(fs.readFileSync(path.join(out, STUDENT_PURGE_JOURNAL_FILE), 'utf8')).finished), [FIRST]);
  assert.equal(receiptOf(out).status, 'failed');
  // Without --resume, refused; with it, finished.
  const refused = run([...EXECUTE(sha), '--out', out]);
  assert.equal(refused.status, 1);
  assert.match(refused.stderr, /Run the same command again WITH --resume: it sends only the students not finished \(1 of 2\), never a finished one\./);
  const resumed = run([...EXECUTE(sha), '--resume', '--out', out]);
  assert.equal(resumed.status, 0, resumed.stdout + resumed.stderr);
  const receipt = receiptOf(out);
  assert.equal(receipt.status, 'done');
  assert.equal(receipt.finishedStudents, 2);
  assert.equal(receipt.notFound, 0, 'the finished student was not sent to the rule again (it would have come back "notFound")');
  // KG21: the first run threw after the rule had written (a dropped connection): it ended without answering, so the
  // receipt says a run was cut off, and claims no equality with the plan.
  assert.deepEqual([receipt.interrupted, receipt.resumed, receipt.actualEqualsPlanned], [true, 1, null]);
  assert.match(resumed.stdout, /^NOTE: a run was cut off: the counts below are at least what was deleted\.$/m);
  // DEACT item 3: the first student, finished in the run that was cut off, is counted from their audit entry; the run
  // was cut off, so the line says "at least", and why.
  assert.deepEqual([receipt.signInAccountsDeleted, receipt.signInAccountsNotCounted, receipt.signInAccountsExact, receipt.signInAccountsPlanned], [3, 0, false, 3]);
  assert.match(resumed.stdout, /^Sign-in accounts deleted: at least 3; a run was cut off: it may have deleted accounts it never counted \(the rule deletes every student's accounts before it finishes the first\); the plan's dry run said 3 would be\.$/m);
  const after = await everything();
  for (const id of [FIRST, SECOND]) assert.equal(Object.hasOwn(after.found, `grades/${id}`), false);
});

test('6. a student the database fails to delete: NOT COMPLETE, exit 1, the others done; the same command with --resume finishes that student', async () => {
  await seedWorld();
  const out = path.join(scratch(), 'plan');
  const { sha } = plan(out);
  const failing = spawnSync(process.execPath, ['--import', path.join(repoRoot, 'tests/integration/studentPurge/failOneStudent.preload.mjs'), 'scripts/purge-students.mjs', ...BASE, ...EXECUTE(sha), '--out', out], {
    cwd: repoRoot, encoding: 'utf8', env: { ...process.env, STUDENT_PURGE_FAIL_DIRECTORY: 'quillon.vantress@student.example.test' },
  });
  assert.deepEqual(tracesIn(failing.stdout + failing.stderr), [], 'no student in the output');
  assert.equal(failing.status, 1, failing.stdout + failing.stderr);
  assert.match(failing.stdout, /NOT COMPLETE: 1 of 2 student\(s\) finished; 1 failed\./);
  assert.match(failing.stderr, /Run the same command again WITH --resume to finish it: it sends only the students not finished\./);
  const receipt = receiptOf(out);
  assert.deepEqual([receipt.status, receipt.finishedStudents, receipt.failedStudents], ['incomplete', 1, 1]);
  // DEACT item 3, part-way: the second student's one account; the plan said 1 for them, 3 for all.
  assert.match(failing.stdout, /^Sign-in accounts deleted: 1; the plan's dry run said 1 would be for the students finished, 3 for all\.$/m);
  assert.equal(Object.hasOwn((await everything()).found, `grades/${SECOND}`), false, 'the other student is done');
  const resumed = run([...EXECUTE(sha), '--resume', '--out', out]);
  assert.equal(resumed.status, 0, resumed.stdout + resumed.stderr);
  assert.match(resumed.stdout, /DONE: 2 of 2 student\(s\) finished; 0 failed\./);
  // KG5 (the break rehearsal): the receipt adds up both runs, and equals the plan's dry run, literally, in its names.
  const final = receiptOf(out);
  assert.equal(final.runs, 2);
  const dryRun = JSON.parse(fs.readFileSync(path.join(out, STUDENT_PURGE_DRY_RUN_FILE), 'utf8'));
  assert.deepEqual(final.asPlanned, dryRun.totals, 'the receipt equals the dry run');
  assert.ok(Object.keys(dryRun.totals.wouldRewrite ?? {}).length > 0, 'with its rewrite counts');
  assert.ok(Object.values(final.totals.deleted ?? {}).some((count) => count === 2), 'the rule\'s own counts are for both students, added up over the two runs');
  // KG21: what the batch says each run actually deleted, added up: one roster row in each run.
  assert.equal(final.actual.deleted.grades, 2, 'actual is added up over both runs');
  // DEACT item 3: every student finished across the runs. The first student's accounts went in the run that failed (at
  // their identity records, after their audit entry): the resume's answer counts 0 for them, their audit entry 2.
  // The first student failed in a run, so the line says "at least", and why.
  assert.deepEqual([final.signInAccountsDeleted, final.signInAccountsNotCounted, final.signInAccountsExact, final.signInAccountsPlanned, final.signInAccountsAsPlanned], [3, 0, false, 3, 3]);
  assert.match(resumed.stdout, /^Sign-in accounts deleted: at least 3; 1 student\(s\) failed in a run and were finished by another: accounts the failed run deleted are counted only if it wrote their audit entry; the plan's dry run said 3 would be\.$/m);
  assert.deepEqual([final.interrupted, final.resumed], [false, 1]);
  const after = await everything();
  for (const id of [FIRST, SECOND]) assert.equal(Object.hasOwn(after.found, `grades/${id}`), false);
});

test('7. the audit\'s P1: killed after the rule finished a student but before the journal said so: --resume finishes, the gone student recorded as finished', async () => {
  await seedWorld();
  const out = path.join(scratch(), 'plan');
  const { sha } = plan(out);
  const killed = spawnSync(process.execPath, ['--import', path.join(repoRoot, 'tests/integration/studentPurge/dieBeforeTheJournal.preload.mjs'), 'scripts/purge-students.mjs', ...BASE, ...EXECUTE(sha), '--out', out], { cwd: repoRoot, encoding: 'utf8', env: process.env });
  assert.equal(killed.status, 137, killed.stdout + killed.stderr);
  const journal = JSON.parse(fs.readFileSync(path.join(out, STUDENT_PURGE_JOURNAL_FILE), 'utf8'));
  assert.deepEqual(Object.keys(journal.finished), [], 'the journal never said the first student was finished');
  assert.equal((await db.doc(`grades/${FIRST}`).get()).exists, false, 'but the rule had deleted the first student');
  const resumed = run([...EXECUTE(sha), '--resume', '--out', out]);
  assert.equal(resumed.status, 0, resumed.stdout + resumed.stderr);
  assert.match(resumed.stdout, /DONE: 2 of 2 student\(s\) finished; 0 failed\./);
  const receipt = receiptOf(out);
  assert.deepEqual([receipt.status, receipt.finishedStudents, receipt.notFound], ['done', 2, 1], 'the gone student was sent to the rule, which said notFound, and is recorded as finished');
  // DEACT item 3: the killed run had deleted both students' accounts (the rule deletes every student's before it
  // finishes the first) and counted none of them. The gone student is not counted (no journal entry, so no receipt to
  // find their audit entry by); the second's resume answer and audit entry say 0, their accounts being gone already. The
  // count is 0, and the line says "at least", and why: 3 left the Auth emulator.
  assert.deepEqual([receipt.signInAccountsDeleted, receipt.signInAccountsNotCounted, receipt.signInAccountsExact], [0, 1, false]);
  assert.match(resumed.stdout, /^Sign-in accounts deleted: at least 0; 1 finished student\(s\) not counted \(already gone when sent, or finished in a run that was cut off with no audit entry found for them\); a run was cut off: it may have deleted accounts it never counted \(the rule deletes every student's accounts before it finishes the first\); the plan's dry run said 3 would be\.$/m);
  assert.equal((await db.doc(`grades/${SECOND}`).get()).exists, false);
});

test('9. the break rehearsal\'s KG19 and KG18: a plan that lists its students, killed after the rule finished the second one: the refusal counts only the unfinished, and --resume finishes the rest, sending nobody twice', async () => {
  await seedWorld();
  await db.doc(`grades/${THIRD}`).set({ classId: CLASS, classPeriod: '3', firstName: 'Tamsin', lastName: 'Wrexlow', assignedTeacherEmail: TEACHER, studentId: THIRD });
  const dir = scratch();
  const list = path.join(dir, 'students.txt');
  fs.writeFileSync(list, `${[THIRD, FIRST, SECOND].join('\n')}\n`);
  const out = path.join(dir, 'plan');
  const { sha } = plan(out, ['--students-file', list]);
  // Journal writes: 1 at the start, 2 for the first student, 3 for the second: the process dies there.
  const killed = spawnSync(process.execPath, ['--import', path.join(repoRoot, 'tests/integration/studentPurge/dieBeforeTheJournal.preload.mjs'), 'scripts/purge-students.mjs', ...BASE, ...EXECUTE(sha), '--students-file', list, '--out', out], {
    cwd: repoRoot, encoding: 'utf8', env: { ...process.env, STUDENT_PURGE_DIE_AT_JOURNAL_WRITE: '3' },
  });
  assert.equal(killed.status, 137, killed.stdout + killed.stderr);
  assert.deepEqual(Object.keys(JSON.parse(fs.readFileSync(path.join(out, STUDENT_PURGE_JOURNAL_FILE), 'utf8')).finished), [FIRST]);
  assert.deepEqual(await Promise.all([FIRST, SECOND, THIRD].map(async (id) => (await db.doc(`grades/${id}`).get()).exists)), [false, false, true], 'the rule had finished the second student too');
  // KG18: without --resume, refused, and the student the rule finished is not counted as unfinished.
  const refused = run([...EXECUTE(sha), '--students-file', list, '--out', out]);
  assert.equal(refused.status, 1, refused.stdout + refused.stderr);
  assert.match(refused.stderr, /it sends only the students not finished \(1 of 3; 1 more no longer on the roster, which the rule will answer as already gone and the receipt will record as finished\), never a finished one\./);
  // A list that is not the plan's is refused, not read as the plan.
  const otherList = path.join(dir, 'other.txt');
  fs.writeFileSync(otherList, `${THIRD}\n`);
  const wrongList = run([...EXECUTE(sha), '--resume', '--students-file', otherList, '--out', out]);
  assert.equal(wrongList.status, 1, wrongList.stdout + wrongList.stderr);
  assert.match(wrongList.stderr, /--students-file is not the list the plan was made from\./);
  // KG19: --resume reads the journal before it judges the roster, and finishes the rest.
  const resumed = run([...EXECUTE(sha), '--resume', '--students-file', list, '--out', out]);
  assert.equal(resumed.status, 0, resumed.stdout + resumed.stderr);
  assert.match(resumed.stdout, /DONE: 3 of 3 student\(s\) finished; 0 failed\./);
  const receipt = receiptOf(out);
  // notFound 1: only the second student came back gone; the first, finished in the journal, was not sent again.
  assert.deepEqual([receipt.status, receipt.finishedStudents, receipt.notFound], ['done', 3, 1]);
  assert.equal((await db.doc(`grades/${THIRD}`).get()).exists, false);
});

test('10. the audit\'s P1b: a run cut off after its first student, the second then moved out of the scope (another district; another class under --class): --resume refuses, and the moved student is not deleted', async () => {
  for (const [label, scope, move] of [
    ['district', [], { district: 'zz-another-district' }],
    ['class', ['--class', CLASS], { classId: 'zzp-class-9' }],
  ]) {
    await seedWorld(); // eslint-disable-line no-await-in-loop
    const out = path.join(scratch(), 'plan');
    const { sha } = plan(out, scope);
    const cutOff = (options) => permanentlyDeleteStudents({ ...options, studentIds: options.studentIds.slice(0, 1) }).then(() => { throw new Error('the operator\'s connection dropped'); });
    // eslint-disable-next-line no-await-in-loop
    await assert.rejects(runStudentPurge({
      db, auth, permanentlyDeleteStudents: cutOff, runInDistrict: (district, work) => withEachDistrict('purge-students-test', async () => [district], () => work())(),
      actor: { uid: 'operator-tool:purge-students', email: 'operator@example.test' }, project: PROJECT, district: CURRENT_DISTRICT_ID, assumeCurrent: true,
      classId: scope.length ? CLASS : null, outDir: out, execute: true, plan: sha, operator: 'Made Up Operator', managedExport: 'projects/demo/operations/made-up-export',
    }), /connection dropped/);
    assert.deepEqual(Object.keys(JSON.parse(fs.readFileSync(path.join(out, STUDENT_PURGE_JOURNAL_FILE), 'utf8')).finished), [FIRST], label);
    await db.doc(`grades/${SECOND}`).update(move); // eslint-disable-line no-await-in-loop
    const before = await everything(); // eslint-disable-line no-await-in-loop
    for (const resume of [['--resume'], []]) {
      const refused = run([...EXECUTE(sha), ...scope, ...resume, '--out', out]);
      assert.equal(refused.status, 1, `${label} ${resume}: ${refused.stdout}${refused.stderr}`);
      assert.match(refused.stderr, /1 planned student\(s\) moved since the plan: their roster record is there, outside this plan's scope \(another district or class\)\. Make a new plan and review it\. Nothing was deleted\./, label);
    }
    assert.deepEqual(await everything(), before, `${label}: nothing deleted or changed`); // eslint-disable-line no-await-in-loop
    assert.equal((await db.doc(`grades/${SECOND}`).get()).exists, true, `${label}: the moved student is there`); // eslint-disable-line no-await-in-loop
  }
});

/** The collection a path is counted under, as the rule's dry run names them (functions/lib/dryRunWrites.js collectionOf). */
const { collectionOf } = functionsRequire('./lib/dryRunWrites.js');
/** What a run did to the database, counted as the dry run counts what it would do: gone, and changed or created. */
const whatTheRunDid = (before, after) => {
  const deleted = {};
  const rewritten = {};
  const add = (into, place) => { into[collectionOf(place)] = (into[collectionOf(place)] ?? 0) + 1; };
  for (const place of Object.keys(before)) if (!Object.hasOwn(after, place)) add(deleted, place);
  for (const [place, data] of Object.entries(after)) if (!Object.hasOwn(before, place) || JSON.stringify(data) !== JSON.stringify(before[place])) add(rewritten, place);
  return { wouldDelete: deleted, wouldRewrite: rewritten };
};

test('8. the audit\'s P3: what the run did to the database, counted as the dry run counts, is what the dry run said, collection by collection', async () => {
  for (const kept of [false, true]) {
    const before = await seedWorld(); // eslint-disable-line no-await-in-loop
    const out = path.join(scratch(), 'plan');
    const { sha } = plan(out, kept ? ['--delete-kept-records'] : []);
    const dryRun = JSON.parse(fs.readFileSync(path.join(out, STUDENT_PURGE_DRY_RUN_FILE), 'utf8')).totals;
    const result = run([...EXECUTE(sha), ...(kept ? ['--delete-kept-records', '--kept-records-confirmation', keptRecordsConfirmation(2)] : []), '--out', out]);
    assert.equal(result.status, 0, result.stdout + result.stderr);
    const did = whatTheRunDid(before.found, (await everything()).found); // eslint-disable-line no-await-in-loop
    assert.deepEqual(did, { wouldDelete: dryRun.wouldDelete, wouldRewrite: dryRun.wouldRewrite }, `kept records ${kept ? 'deleted' : 'kept'}: dry run == run`);
    // KG21: the batch's own byCollection, the receipt's `actual`, is what the run did too; in one go it equals the plan's.
    const receipt = receiptOf(out);
    assert.deepEqual(receipt.actual, { deleted: did.wouldDelete, rewritten: did.wouldRewrite }, 'the receipt\'s actual is what the run did');
    assert.deepEqual([receipt.interrupted, receipt.resumed, receipt.notes], [false, 0, []]);
    assert.ok(Object.values(receipt.actualEqualsPlanned).every(Boolean), 'one go: actual equals planned, every collection');
    assert.doesNotMatch(result.stdout, /^FAIL/m);
  }
});

// ---- --verify (KG21): the proof a purge is complete is the database. ----
const VERIFY = (sha) => ['--verify', '--plan', sha];
const outsideIdsOfSeed = () => Object.keys(SEED).filter((place) => place.startsWith('outsideIds/'));
/**
 * The world without the deletion's known leftover (LEFTOVERS: the outside-ids lookup, which nothing writes yet), taken
 * away BEFORE the plan: taken away after it, line 4 would rightly see a collection shrink that the plan does not delete.
 */
const seedWorldWithoutTheKnownLeftover = async () => {
  await seedWorld();
  for (const place of outsideIdsOfSeed()) await db.doc(place).delete(); // eslint-disable-line no-await-in-loop
};
const verifyLines = (stdout) => Object.fromEntries([...stdout.matchAll(/^(PASS|FAIL) (\d)\. [^:]+: (.*)$/gm)].map(([, status, number, why]) => [number, { status, why }]));

test('11. --verify, a purge in one go: it reads only; it fails on the deletion\'s known leftover (a document naming a student); on a world without it, it passes; a planted document fails it', async () => {
  // The seed's own world: the outside-ids lookup the deletion does not yet know names a student. Line 3 says so.
  await seedWorld();
  const first = path.join(scratch(), 'plan');
  const { sha: firstSha } = plan(first);
  assert.equal(run([...EXECUTE(firstSha), '--out', first]).status, 0);
  const files = fs.readdirSync(first).sort();
  const before = await everything();
  const leftover = run([...VERIFY(firstSha), '--out', first]);
  assert.equal(leftover.status, 1, leftover.stdout + leftover.stderr);
  const lines = verifyLines(leftover.stdout);
  assert.deepEqual(Object.values(lines).map((line) => line.status), ['PASS', 'PASS', 'FAIL', 'PASS', 'PASS'], leftover.stdout);
  assert.match(lines[3].why, new RegExp(`^${outsideIdsOfSeed().length} document\\(s\\) still name a planned student: outsideIds \\(${outsideIdsOfSeed().length}\\)$`));
  assert.match(leftover.stdout, /^FAIL: the plan's purge is not complete\./m);
  assert.deepEqual(await everything(), before, '--verify wrote nothing');
  assert.deepEqual(fs.readdirSync(first).sort(), files, 'and wrote no file');

  // A world without that leftover: in one go, actual equals planned, and every line passes. Another district's student
  // is on the roster at the plan (the audit's fourth pass, B).
  await seedWorldWithoutTheKnownLeftover();
  await db.doc('grades/zz-other-9001').set({ classId: 'zzp-class-other', district: 'zz-another-district', firstName: 'Otto', lastName: 'Elsewhere' });
  const out = path.join(scratch(), 'plan');
  const { sha } = plan(out);
  const done = run([...EXECUTE(sha), '--out', out]);
  assert.equal(done.status, 0, done.stdout + done.stderr);
  assert.match(done.stdout, /^PASS actual equals planned, deleted grades: yes$/m);
  assert.match(done.stdout, /Then check it, reading only: the same command as the plan, with --verify --plan [0-9a-f]{64}/);
  const clean = run([...VERIFY(sha), '--out', out]);
  assert.equal(clean.status, 0, clean.stdout + clean.stderr);
  assert.deepEqual(Object.values(verifyLines(clean.stdout)).map((line) => line.status), ['PASS', 'PASS', 'PASS', 'PASS', 'PASS']);
  assert.match(clean.stdout, /^ {5}information: assignments: the plan rewrote \d+ document\(s\) here/m);
  assert.match(clean.stdout, /^ {5}information: never written by the plan, unchanged since the plan: .*\bquestionBanks\b/m);
  assert.match(clean.stdout, /^PASS: the plan's purge is complete\.$/m);
  assert.match(clean.stdout, /^ {5}information: sign-in accounts: the receipt says 3 deleted; the plan's dry run said 3 would be$/m, 'DEACT item 3');
  // A document planted afterwards naming a planned student: line 3 fails, with its collection and a count.
  await db.doc('teacherNotes/zz-planted').set({ about: FIRST, text: 'left behind' });
  const planted = run([...VERIFY(sha), '--out', out]);
  assert.equal(planted.status, 1);
  assert.equal(verifyLines(planted.stdout)[3].why, '1 document(s) still name a planned student: teacherNotes (1)');
  await db.doc('teacherNotes/zz-planted').delete();
  // An alias left for a planned student whose roster row is gone (what a deletion stopped between its stages leaves):
  // the rule's own dry run would still act on it, so line 2 fails though the scope is empty (and line 3 too).
  // (A record of the student with no roster row, directory entry or alias, the rule answers notFound for: line 3 alone
  // sees that, as the planted note above.)
  await db.doc(`studentAliases/${FIRST.toUpperCase()}`).set({ key: FIRST.toUpperCase(), studentId: FIRST });
  const ruleSees = verifyLines(run([...VERIFY(sha), '--out', out]).stdout);
  assert.equal(ruleSees[2].status, 'FAIL');
  assert.match(ruleSees[2].why, /^the plan's scope now holds 0 student\(s\); the rule's dry run would delete \d+ in [^;]*studentAliases/);
  assert.equal(ruleSees[3].status, 'FAIL');
  await db.doc(`studentAliases/${FIRST.toUpperCase()}`).delete();
  // A teacher's document deleted since the plan, in a collection the plan never deletes from: line 4 fails.
  await db.doc('questionBanks/zzp-bank-1').delete();
  const shrank = verifyLines(run([...VERIFY(sha), '--out', out]).stdout);
  assert.deepEqual([shrank[4].status, shrank[4].why], ['FAIL', 'fewer documents than at the plan: questionBanks (1 then, 0 now). The receipts of other plans counted: none. If another plan of this purge ran since this plan was made, a plan whose receipt is missing from the folder is the likely cause: keep every plan\'s --out under one folder, never moved or edited (the runbook, 4b2).']);
  await db.doc('questionBanks/zzp-bank-1').set(TEACHER_CONTENT['questionBanks/zzp-bank-1']);
  assert.equal(run([...VERIFY(sha), '--out', out]).status, 0);
  // B: another district's student, there at the plan, deleted after the run: grades, which the plan deletes from, has
  // lost more than the plan deletes there.
  await db.doc('grades/zz-other-9001').delete();
  const otherGone = verifyLines(run([...VERIFY(sha), '--out', out]).stdout);
  assert.equal(otherGone[4].status, 'FAIL');
  assert.match(otherGone[4].why, /^fewer documents than at the plan: grades \(\d+ then, the plan deletes 2, \d+ now\)\. The receipts of other plans counted: none\. If another plan of this purge ran since this plan was made, a plan whose receipt is missing from the folder is the likely cause/);
  // C: the dry-run file edited after the run is refused, not believed.
  const dryFile = path.join(out, STUDENT_PURGE_DRY_RUN_FILE);
  const dry = JSON.parse(fs.readFileSync(dryFile, 'utf8'));
  dry.collectionsAtPlan.grades = 0;
  fs.writeFileSync(dryFile, JSON.stringify(dry));
  const edited = run([...VERIFY(sha), '--out', out]);
  assert.equal(edited.status, 1, edited.stdout + edited.stderr);
  assert.match(edited.stderr, /student-purge-dry-run\.json is not the file the run recorded/);
});

test('12. --verify after a run killed part-way and resumed: the receipt says it was cut off, and --verify passes', async () => {
  await seedWorldWithoutTheKnownLeftover();
  const out = path.join(scratch(), 'plan');
  const { sha } = plan(out);
  const killed = spawnSync(process.execPath, ['--import', path.join(repoRoot, 'tests/integration/studentPurge/dieBeforeTheJournal.preload.mjs'), 'scripts/purge-students.mjs', ...BASE, ...EXECUTE(sha), '--out', out], { cwd: repoRoot, encoding: 'utf8', env: process.env });
  assert.equal(killed.status, 137, killed.stdout + killed.stderr);
  const resumed = run([...EXECUTE(sha), '--resume', '--out', out]);
  assert.equal(resumed.status, 0, resumed.stdout + resumed.stderr);
  assert.match(resumed.stdout, /^NOTE: a run was cut off: the counts below are at least what was deleted\.$/m);
  assert.match(resumed.stdout, /^NOTE: shared records may be counted once per run\.$/m);
  assert.doesNotMatch(resumed.stdout, /actual equals planned/, 'not in one go: no equality is claimed');
  assert.deepEqual([receiptOf(out).interrupted, receiptOf(out).resumed], [true, 1]);
  const verified = run([...VERIFY(sha), '--out', out]);
  assert.equal(verified.status, 0, verified.stdout + verified.stderr);
  assert.deepEqual(Object.values(verifyLines(verified.stdout)).map((line) => line.status), ['PASS', 'PASS', 'PASS', 'PASS', 'PASS']);
});

test('13. --verify with a student left (the database failed one): lines 1 to 3 fail, in counts, naming nobody', async () => {
  await seedWorldWithoutTheKnownLeftover();
  const out = path.join(scratch(), 'plan');
  const { sha } = plan(out);
  const failing = spawnSync(process.execPath, ['--import', path.join(repoRoot, 'tests/integration/studentPurge/failOneStudent.preload.mjs'), 'scripts/purge-students.mjs', ...BASE, ...EXECUTE(sha), '--out', out], {
    cwd: repoRoot, encoding: 'utf8', env: { ...process.env, STUDENT_PURGE_FAIL_DIRECTORY: 'quillon.vantress@student.example.test' },
  });
  assert.equal(failing.status, 1, failing.stdout + failing.stderr);
  const left = run([...VERIFY(sha), '--out', out]);
  assert.equal(left.status, 1, left.stdout + left.stderr);
  const lines = verifyLines(left.stdout);
  assert.deepEqual(Object.values(lines).map((line) => line.status), ['FAIL', 'FAIL', 'FAIL', 'PASS', 'PASS'], left.stdout);
  assert.equal(lines[1].why, '1 of 2 planned student(s) still have a roster record and are not finished in the journal');
  assert.match(lines[2].why, /^the plan's scope now holds 1 student\(s\); the rule's dry run would delete \d+ in grades/);
  assert.match(lines[3].why, /^\d+ document\(s\) still name a planned student: /);
  // The same command with --resume finishes it, and --verify then passes.
  const resumed = run([...EXECUTE(sha), '--resume', '--out', out]);
  assert.equal(resumed.status, 0, resumed.stdout + resumed.stderr);
  assert.equal(run([...VERIFY(sha), '--out', out]).status, 0);
});

test('14. --verify refuses, before it reads, with --delete-kept-records, with --execute, or without --plan', () => {
  for (const [args, expected] of [
    [['--verify', '--plan', 'a'.repeat(64), '--delete-kept-records'], /--delete-kept-records means nothing with --verify/],
    [['--verify', '--execute', '--plan', 'a'.repeat(64), '--i-understand-this-deletes', '--operator', 'X', '--operator-email', 'x@example.test', '--managed-export', 'm'], /--execute deletes and --verify only reads/],
    [['--verify'], /--verify needs --plan <sha256>/],
  ]) {
    const refused = run([...args, '--out', path.join(scratch(), 'plan')]);
    assert.equal(refused.status, 2, refused.stdout + refused.stderr);
    assert.match(refused.stderr, expected);
  }
});

test('15. the audit\'s P1c, a returning student: a planned row deleted and made again with the same id is refused, on a first run and on --resume after a kill, and the new row stays', async () => {
  // A first run: the second student was deleted some other way and re-enrolled (same id, same class) before the run.
  await seedWorldWithoutTheKnownLeftover();
  const out = path.join(scratch(), 'plan');
  const { sha } = plan(out);
  const row = (await db.doc(`grades/${SECOND}`).get()).data();
  await db.doc(`grades/${SECOND}`).delete();
  await db.doc(`grades/${SECOND}`).set(row);
  const before = await everything();
  const refused = run([...EXECUTE(sha), '--out', out]);
  assert.equal(refused.status, 1, refused.stdout + refused.stderr);
  assert.match(refused.stderr, /1 planned student\(s\) re-created since the plan: their roster record is not the one the plan read/);
  assert.deepEqual(await everything(), before, 'nothing deleted or changed');

  // After a kill: the rule finished the first student after the journal's last write; the first student is then
  // re-enrolled with the same id before --resume.
  await seedWorldWithoutTheKnownLeftover();
  const second = path.join(scratch(), 'plan');
  const { sha: secondSha } = plan(second);
  const firstRow = (await db.doc(`grades/${FIRST}`).get()).data();
  const killed = spawnSync(process.execPath, ['--import', path.join(repoRoot, 'tests/integration/studentPurge/dieBeforeTheJournal.preload.mjs'), 'scripts/purge-students.mjs', ...BASE, ...EXECUTE(secondSha), '--out', second], { cwd: repoRoot, encoding: 'utf8', env: process.env });
  assert.equal(killed.status, 137, killed.stdout + killed.stderr);
  assert.equal((await db.doc(`grades/${FIRST}`).get()).exists, false, 'the rule had finished the first student');
  await db.doc(`grades/${FIRST}`).set(firstRow);
  const atResume = await everything();
  const resumed = run([...EXECUTE(secondSha), '--resume', '--out', second]);
  assert.equal(resumed.status, 1, resumed.stdout + resumed.stderr);
  assert.match(resumed.stderr, /1 planned student\(s\) re-created since the plan/);
  assert.deepEqual(await everything(), atResume, 'the re-enrolled student is not deleted');
});

test('16. the audit\'s Q3: under --assume-current-district a row with no district whose class is another district\'s is left out of the plan, and is not deleted', async () => {
  await seedWorldWithoutTheKnownLeftover();
  await db.doc('classes/zzp-class-elsewhere').set({ name: 'Another district\'s class', district: 'zz-another-district' });
  await db.doc('grades/zz-elsewhere-0001').set({ classId: 'zzp-class-elsewhere', firstName: 'Ellis', lastName: 'Where' });
  const out = path.join(scratch(), 'plan');
  const { sha, stdout } = plan(out);
  assert.match(stdout, /^Left out: 1 roster row\(s\) with no district whose class is another district's/m);
  const planFile = JSON.parse(fs.readFileSync(path.join(out, 'student-purge-plan.json'), 'utf8'));
  assert.deepEqual(planFile.leftOutForClass, ['zz-elsewhere-0001']);
  assert.ok(!planFile.students.some((row) => row.studentId === 'zz-elsewhere-0001'));
  const done = run([...EXECUTE(sha), '--out', out]);
  assert.equal(done.status, 0, done.stdout + done.stderr);
  assert.equal((await db.doc('grades/zz-elsewhere-0001').get()).exists, true, 'the other district\'s student is there');
});

test('17. the audit\'s fourth pass, A: killed after the last student, at the journal\'s closing write or after the receipt, --resume finishes (the rule is not called with nobody) and the journal goes', async () => {
  for (const [label, env] of [
    ['at the closing journal write', { STUDENT_PURGE_DIE_AT_JOURNAL_WRITE: '4' }],
    ['after the receipt, before the journal is removed', { STUDENT_PURGE_DIE_BEFORE_THE_JOURNAL_IS_REMOVED: '1' }],
  ]) {
    await seedWorldWithoutTheKnownLeftover(); // eslint-disable-line no-await-in-loop
    const out = path.join(scratch(), 'plan');
    const { sha } = plan(out);
    const killed = spawnSync(process.execPath, ['--import', path.join(repoRoot, 'tests/integration/studentPurge/dieBeforeTheJournal.preload.mjs'), 'scripts/purge-students.mjs', ...BASE, ...EXECUTE(sha), '--out', out], {
      cwd: repoRoot, encoding: 'utf8', env: { ...process.env, ...env },
    });
    assert.equal(killed.status, 137, `${label}: ${killed.stdout}${killed.stderr}`);
    assert.deepEqual(Object.keys(JSON.parse(fs.readFileSync(path.join(out, STUDENT_PURGE_JOURNAL_FILE), 'utf8')).finished).sort(), [FIRST, SECOND].sort(), `${label}: both finished in the journal`);
    const before = await everything(); // eslint-disable-line no-await-in-loop
    for (const attempt of [1, 2]) {
      const resumed = run([...EXECUTE(sha), '--resume', '--out', out]);
      if (attempt === 2) {
        // Once finished, the same command is refused as a plan carried out: it holds a receipt and no journal.
        assert.equal(resumed.status, 1, `${label}: ${resumed.stdout}${resumed.stderr}`);
        assert.match(resumed.stderr, /--resume needs the journal of a purge that did not finish; there is none here\./);
        continue;
      }
      assert.equal(resumed.status, 0, `${label}: ${resumed.stdout}${resumed.stderr}`);
      assert.match(resumed.stdout, /^DONE: 2 of 2 student\(s\) finished; 0 failed\.$/m);
    }
    assert.equal(fs.existsSync(path.join(out, STUDENT_PURGE_JOURNAL_FILE)), false, `${label}: the journal is removed`);
    assert.equal(receiptOf(out).status, 'done');
    assert.deepEqual(await everything(), before, `${label}: the resume deleted nothing more`); // eslint-disable-line no-await-in-loop
    assert.equal(run([...VERIFY(sha), '--out', out]).status, 0, `${label}: --verify passes`);
  }
});

test('18. KG23: two plans of one purge in one output folder, each run in turn: a late --verify of the first counts the second\'s receipt and passes; another district\'s row deleted after still fails', async () => {
  await seedWorldWithoutTheKnownLeftover();
  await db.doc(`grades/${SECOND}`).update({ classId: 'zzp-class-2' });
  await db.doc('grades/zz-other-9001').set({ classId: 'zzp-class-other', district: 'zz-another-district', firstName: 'Otto', lastName: 'Elsewhere' });
  const folder = scratch();
  const outs = {};
  const shas = {};
  for (const classId of [CLASS, 'zzp-class-2']) {
    outs[classId] = path.join(folder, `plan-${classId}`);
    shas[classId] = plan(outs[classId], ['--class', classId]).sha;
    const done = run([...EXECUTE(shas[classId]), '--class', classId, '--out', outs[classId]]);
    assert.equal(done.status, 0, done.stdout + done.stderr);
    // Checked right after its own run (the runbook's order): every line passes.
    assert.equal(run([...VERIFY(shas[classId]), '--class', classId, '--out', outs[classId]]).status, 0, `${classId} right after its run`);
  }
  // The first plan, checked late: the second's deletion is explained by its receipt, which --verify names.
  const late = run([...VERIFY(shas[CLASS]), '--class', CLASS, '--out', outs[CLASS]]);
  assert.equal(late.status, 0, late.stdout + late.stderr);
  assert.match(late.stdout, new RegExp(`information: the receipts of other plans counted \\(run since this plan was made, in the same output folder\\): ${shas['zzp-class-2'].slice(0, 12)} \\(done: its planned deletions\\)`));
  // Another district's student, there at both plans, deleted at the end: no receipt explains it.
  await db.doc('grades/zz-other-9001').delete();
  for (const classId of [CLASS, 'zzp-class-2']) {
    const lost = verifyLines(run([...VERIFY(shas[classId]), '--class', classId, '--out', outs[classId]]).stdout);
    assert.equal(lost[4].status, 'FAIL', classId);
    assert.match(lost[4].why, /^fewer documents than at the plan: grades \(/);
  }
});

test('19. the lead\'s follow-up 2: the plan prints its dry-run file\'s sha256; the run refuses a file edited since when given --dry-run-sha256, and prints what it recorded', async () => {
  await seedWorldWithoutTheKnownLeftover();
  const out = path.join(scratch(), 'plan');
  const planned = plan(out);
  const printed = planned.stdout.match(/--plan [0-9a-f]{64} --dry-run-sha256 ([0-9a-f]{64})/)?.[1];
  assert.ok(printed, planned.stdout);
  assert.match(planned.stdout, new RegExp(`Keep both in the ticket: the plan's sha256 ${planned.sha}, and its dry-run file's sha256 ${printed}\\.`));
  const dryFile = path.join(out, STUDENT_PURGE_DRY_RUN_FILE);
  const original = fs.readFileSync(dryFile, 'utf8');
  fs.writeFileSync(dryFile, original.replace('"collectionsAtPlan"', '"edited": true, "collectionsAtPlan"'));
  const before = await everything();
  const refused = run([...EXECUTE(planned.sha), '--dry-run-sha256', printed, '--out', out]);
  assert.equal(refused.status, 1, refused.stdout + refused.stderr);
  assert.match(refused.stderr, /student-purge-dry-run\.json is not the file the plan printed/);
  assert.deepEqual(await everything(), before, 'nothing deleted');
  const malformed = run([...EXECUTE(planned.sha), '--dry-run-sha256', 'not-a-sha', '--out', out]);
  assert.equal(malformed.status, 2);
  assert.match(malformed.stderr, /--dry-run-sha256 is the dry-run file's sha256 the planning run printed/);
  fs.writeFileSync(dryFile, original);
  const done = run([...EXECUTE(planned.sha), '--dry-run-sha256', printed, '--out', out]);
  assert.equal(done.status, 0, done.stdout + done.stderr);
  assert.match(done.stdout, new RegExp(`The dry-run file this run recorded: sha256 ${printed} \\(the one typed\\)\\.`));
});

test('20. the lead\'s I2: the rule\'s dry run fails for one student (a read made to fail): no plan, --out as it was found, nothing deleted, and the screen names nobody', async () => {
  const before = await seedWorld();
  const parent = scratch();
  for (const out of [path.join(parent, 'new'), path.join(parent, 'empty')]) {
    if (out.endsWith('empty')) fs.mkdirSync(out, { mode: 0o700 });
    const refused = spawnSync(process.execPath, ['--import', path.join(repoRoot, 'tests/integration/studentPurge/failOneStudent.preload.mjs'), 'scripts/purge-students.mjs', ...BASE, '--out', out], {
      cwd: repoRoot, encoding: 'utf8', env: { ...process.env, STUDENT_PURGE_FAIL_POINTS_READ: SECOND },
    });
    assert.deepEqual(tracesIn(refused.stdout + refused.stderr), [], 'no student in the output');
    assert.equal(refused.status, 1, refused.stdout + refused.stderr);
    assert.match(refused.stderr, /REFUSED\. Nothing was deleted\./);
    assert.match(refused.stderr, /The rule's dry run could not preview 1 of 2 student\(s\): 1 failed \(unavailable\)\. A plan is written only when every student's footprint was previewed\./);
    assert.doesNotMatch(refused.stdout, /PLAN WRITTEN/);
    assert.deepEqual(out.endsWith('empty') ? fs.readdirSync(out) : fs.existsSync(out), out.endsWith('empty') ? [] : false, '--out as it was found');
    assert.deepEqual(await everything(), before, 'nothing was written or deleted'); // eslint-disable-line no-await-in-loop
  }
  // Without the failure, the same command plans.
  assert.match(plan(path.join(parent, 'new')).stdout, /PLAN WRITTEN\. Nothing was deleted\./);
});

test('21. the lead\'s I2: a student moved to another district, re-created or deleted between the plan\'s read and its dry run, or left out of the rule\'s answer: no plan is written', async () => {
  const noChange = async () => {};
  for (const [label, change, reason, dropFromAnswer = false] of [
    ['moved', () => db.doc(`grades/${SECOND}`).update({ district: 'another-district' }), 'out of scope (district)'],
    ['re-created', async () => { const row = (await db.doc(`grades/${SECOND}`).get()).data(); await db.doc(`grades/${SECOND}`).delete(); await db.doc(`grades/${SECOND}`).set(row); }, 'out of scope (re-created)'],
    ['deleted', () => db.doc(`grades/${SECOND}`).delete(), 'not found'],
    ['no answer', noChange, 'no answer', true],
  ]) {
    const before = await seedWorld(); // eslint-disable-line no-await-in-loop
    const out = path.join(scratch(), 'plan');
    // The change lands after the plan read the roster and before the rule's dry run reads it.
    const changeThenRule = async (options) => {
      if (!options.dryRun) return permanentlyDeleteStudents(options);
      await change();
      const answer = await permanentlyDeleteStudents(options);
      return dropFromAnswer ? { ...answer, results: answer.results.filter((entry) => entry.studentId !== SECOND) } : answer;
    };
    // eslint-disable-next-line no-await-in-loop
    const refusal = await runStudentPurge({
      db, auth, permanentlyDeleteStudents: changeThenRule, runInDistrict: (district, work) => withEachDistrict('purge-students-test', async () => [district], () => work())(),
      actor: { uid: 'operator-tool:purge-students', email: 'operator@example.test' }, project: PROJECT, district: CURRENT_DISTRICT_ID, assumeCurrent: true, outDir: out,
    }).then(() => null, (error) => error);
    assert.ok(refusal instanceof StudentPurgeRefused, `${label}: refused (${refusal})`);
    assert.match(refusal.reasons[0], new RegExp(`^The rule's dry run could not preview 1 of 2 student\\(s\\): 1 ${reason.replace(/[()]/g, '\\$&')}\\.`), label);
    assert.deepEqual(refusal.students, [{ studentId: SECOND, reason }], label);
    assert.equal(fs.existsSync(out), false, `${label}: no plan, --out as it was found`);
    const after = await everything(); // eslint-disable-line no-await-in-loop
    const expected = structuredClone(before);
    if (label === 'moved') expected.found[`grades/${SECOND}`].district = 'another-district';
    if (label === 'deleted') delete expected.found[`grades/${SECOND}`];
    assert.deepEqual(after, expected, `${label}: nothing else written, nothing deleted`);
  }
});

test('22. the lead\'s I2: a dry-run file without a planned entry for every student (as an older tool wrote it) is refused at --execute, before anything is deleted', async () => {
  const before = await seedWorld();
  const out = path.join(scratch(), 'plan');
  const { sha } = plan(out);
  const dryFile = path.join(out, STUDENT_PURGE_DRY_RUN_FILE);
  const original = fs.readFileSync(dryFile, 'utf8');
  const dry = JSON.parse(original);
  assert.deepEqual(Object.values(dry.byStudent).map((entry) => entry.status), ['planned', 'planned'], 'the plan marks each student\'s dry run planned');
  for (const [label, byStudent, count] of [
    ['older shape', Object.fromEntries(Object.entries(dry.byStudent).map(([id, { status, ...rest }]) => [id, rest])), 2], // eslint-disable-line no-unused-vars
    ['a failed student kept', { ...dry.byStudent, [SECOND]: { wouldDelete: {}, wouldRewrite: {}, kept: {} } }, 1],
  ]) {
    fs.writeFileSync(dryFile, `${JSON.stringify({ ...dry, byStudent }, null, 2)}\n`);
    const refused = run([...EXECUTE(sha), '--out', out]);
    assert.equal(refused.status, 1, `${label}: ${refused.stdout}${refused.stderr}`);
    assert.match(refused.stderr, new RegExp(`student-purge-dry-run\\.json has no successful dry run for ${count} of 2 planned student\\(s\\)`), label);
    assert.equal(fs.existsSync(path.join(out, STUDENT_PURGE_JOURNAL_FILE)), false, `${label}: no run began`);
    assert.deepEqual(await everything(), before, `${label}: nothing deleted`); // eslint-disable-line no-await-in-loop
  }
  fs.writeFileSync(dryFile, original);
  const done = run([...EXECUTE(sha), '--out', out]);
  assert.equal(done.status, 0, done.stdout + done.stderr);
});

const inProcess = (extra) => runStudentPurge({
  db, auth, runInDistrict: (district, work) => withEachDistrict('purge-students-test', async () => [district], () => work())(),
  actor: { uid: 'operator-tool:purge-students', email: 'operator@example.test' }, project: PROJECT, district: CURRENT_DISTRICT_ID, assumeCurrent: true,
  operator: 'Made Up Operator', managedExport: 'projects/demo/operations/made-up-export', permanentlyDeleteStudents, ...extra,
});

test('23. the lead\'s I2, wider: a record made after the plan, so the run deletes more than its dry run said: every student finished, the receipt says "done-with-mismatch" and names the collection, exit 1', async () => {
  await seedWorld();
  const out = path.join(scratch(), 'plan');
  const { sha } = plan(out);
  const [[place, { data }]] = Object.entries(SEED).filter(([where, { data: stored }]) => where.startsWith('pathSessions/') && stored?.studentId === FIRST);
  await db.doc(`${place.split('/')[0]}/zz-made-after-the-plan`).set(data);
  const result = run([...EXECUTE(sha), '--out', out]);
  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stdout, /^DONE, NOT AS PLANNED: 2 of 2 student\(s\) finished; 0 failed\.$/m);
  assert.match(result.stdout, /^FAIL actual equals planned, deleted pathSessions: no$/m);
  assert.doesNotMatch(result.stderr, /--resume/, 'every student finished: nothing to resume');
  const receipt = receiptOf(out);
  assert.equal(receipt.status, 'done-with-mismatch');
  assert.ok(receipt.notes.includes('what the run deleted is not what the plan\'s dry run said, in: deleted pathSessions'), JSON.stringify(receipt.notes));
  assert.equal(fs.existsSync(path.join(out, STUDENT_PURGE_JOURNAL_FILE)), false);
});

test('24. the lead\'s I2, wider: the receipt\'s planned counts come from the dry-run file checked before the run, so a file changed during the run counts nothing as zero', async () => {
  await seedWorld();
  const out = path.join(scratch(), 'plan');
  const { sha } = plan(out);
  const dryFile = path.join(out, STUDENT_PURGE_DRY_RUN_FILE);
  const original = JSON.parse(fs.readFileSync(dryFile, 'utf8'));
  // The file loses a student's entry after the run's checks and before the receipt.
  const changeThenRule = async (options) => {
    if (!options.dryRun) fs.writeFileSync(dryFile, `${JSON.stringify({ ...original, byStudent: { [FIRST]: { wouldDelete: {}, wouldRewrite: {}, kept: {} } } }, null, 2)}\n`);
    return permanentlyDeleteStudents(options);
  };
  const result = await inProcess({ permanentlyDeleteStudents: changeThenRule, outDir: out, execute: true, plan: sha });
  assert.deepEqual(result.asPlanned, original.totals, 'the dry run\'s own totals, from the file the run checked');
  assert.equal(result.notes.some((note) => /no planned entry/.test(note)), false);
});

test('25. the lead\'s I2, wider: --verify line 2 fails when a planned student moved out of the scope, whom the rule\'s dry run refuses and so does not count', async () => {
  await seedWorldWithoutTheKnownLeftover();
  const out = path.join(scratch(), 'plan');
  const { sha } = plan(out);
  const cutOff = (options) => (options.dryRun ? permanentlyDeleteStudents(options)
    : permanentlyDeleteStudents({ ...options, studentIds: options.studentIds.slice(0, 1) }).then(() => { throw new Error('the operator\'s connection dropped'); }));
  await assert.rejects(inProcess({ permanentlyDeleteStudents: cutOff, outDir: out, execute: true, plan: sha }), /connection dropped/);
  await db.doc(`grades/${SECOND}`).update({ district: 'another-district' });
  const verified = run(['--verify', '--plan', sha, '--out', out]);
  assert.equal(verified.status, 1, verified.stdout + verified.stderr);
  const lines = verifyLines(verified.stdout);
  assert.equal(lines[2].status, 'FAIL', verified.stdout);
  assert.match(lines[2].why, /^the plan's scope now holds 0 student\(s\); the rule's dry run could not preview 1 planned student\(s\): 1 out of scope \(district\)/);
});

test('26. the lead\'s I2, wider: a student the rule\'s answer leaves out is failed ("no answer"): the screen never says NOT COMPLETE with 0 failed, and --resume finishes them', async () => {
  await seedWorld();
  const out = path.join(scratch(), 'plan');
  const { sha } = plan(out);
  const onlyTheFirst = (options) => (options.dryRun ? permanentlyDeleteStudents(options) : permanentlyDeleteStudents({ ...options, studentIds: options.studentIds.slice(0, 1) }));
  const result = await inProcess({ permanentlyDeleteStudents: onlyTheFirst, outDir: out, execute: true, plan: sha });
  assert.deepEqual([result.outcome, result.finishedStudents, result.failedStudents, result.failures], ['incomplete', 1, 1, { 'no answer': 1 }]);
  assert.equal(Object.hasOwn((await everything()).found, `grades/${SECOND}`), true, 'the student left out is still there');
  const resumed = run([...EXECUTE(sha), '--resume', '--out', out]);
  assert.equal(resumed.status, 0, resumed.stdout + resumed.stderr);
  assert.match(resumed.stdout, /DONE: 2 of 2 student\(s\) finished; 0 failed\./);
});

test('27. the lead\'s I2, wider: KG23 counts a sibling plan whose run said "done-with-mismatch" by what it actually deleted, never by its plan', async () => {
  await seedWorldWithoutTheKnownLeftover();
  await db.doc(`grades/${SECOND}`).update({ classId: 'zzp-class-2' });
  const folder = scratch();
  const outs = {};
  const shas = {};
  for (const classId of [CLASS, 'zzp-class-2']) {
    outs[classId] = path.join(folder, `plan-${classId}`);
    shas[classId] = plan(outs[classId], ['--class', classId]).sha;
  }
  assert.equal(run([...EXECUTE(shas[CLASS]), '--class', CLASS, '--out', outs[CLASS]]).status, 0);
  // A record of the second plan's student made after its plan: its run deletes more than its dry run said.
  const [[place, { data }]] = Object.entries(SEED).filter(([where, { data: stored }]) => where.startsWith('pathSessions/') && stored?.studentId === FIRST);
  await db.doc(`${place.split('/')[0]}/zz-second-made-after`).set(JSON.parse(JSON.stringify(data).replaceAll(FIRST, SECOND)));
  const mismatched = run([...EXECUTE(shas['zzp-class-2']), '--class', 'zzp-class-2', '--out', outs['zzp-class-2']]);
  assert.equal(mismatched.status, 1, mismatched.stdout + mismatched.stderr);
  assert.equal(receiptOf(outs['zzp-class-2']).status, 'done-with-mismatch');
  const late = run([...VERIFY(shas[CLASS]), '--class', CLASS, '--out', outs[CLASS]]);
  assert.match(late.stdout, new RegExp(`${shas['zzp-class-2'].slice(0, 12)} \\(done-with-mismatch: only what it actually deleted\\)`), late.stdout);
});

test('28. the audit\'s low: --verify takes the ticket\'s --dry-run-sha256, so the ticket anchors the check as it anchors the run', async () => {
  await seedWorldWithoutTheKnownLeftover();
  const out = path.join(scratch(), 'plan');
  const planned = plan(out);
  const printed = planned.stdout.match(/--plan [0-9a-f]{64} --dry-run-sha256 ([0-9a-f]{64})/)?.[1];
  assert.ok(printed, planned.stdout);
  const dryFile = path.join(out, STUDENT_PURGE_DRY_RUN_FILE);
  const original = fs.readFileSync(dryFile, 'utf8');
  // Edited after the plan, and run without --dry-run-sha256: the run records the edited file.
  fs.writeFileSync(dryFile, original.replace('"collectionsAtPlan"', '"edited": true, "collectionsAtPlan"'));
  const done = run([...EXECUTE(planned.sha), '--out', out]);
  assert.equal(done.status, 0, done.stdout + done.stderr);
  const recorded = done.stdout.match(/The dry-run file this run recorded: sha256 ([0-9a-f]{64}) \(no --dry-run-sha256 was typed/)?.[1];
  assert.ok(recorded && recorded !== printed, done.stdout);
  // The check with the ticket's sha256: refused, nothing read, the screen names nobody.
  const anchored = run([...VERIFY(planned.sha), '--dry-run-sha256', printed, '--out', out]);
  assert.equal(anchored.status, 1, anchored.stdout + anchored.stderr);
  assert.match(anchored.stderr, /student-purge-dry-run\.json is not the file the plan printed \(its sha256 is not the --dry-run-sha256 typed\): it was changed after the plan, or is not there\. Nothing was read\./);
  assert.doesNotMatch(anchored.stdout, /^(PASS|FAIL) \d\./m, 'no line is judged');
  // Without it, the check judges by the file the run recorded, and says to compare it with the ticket.
  const unanchored = run([...VERIFY(planned.sha), '--out', out]);
  assert.match(unanchored.stdout, new RegExp(`The dry-run file checked against: sha256 ${recorded} \\(no --dry-run-sha256 was typed: compare it with the ticket\\)\\.`), unanchored.stdout);
  // A plan whose file is as printed: the check reads, passes as before, and says it was the one typed.
  await seedWorldWithoutTheKnownLeftover();
  const cleanOut = path.join(scratch(), 'clean');
  const cleanPlan = plan(cleanOut);
  const cleanPrinted = cleanPlan.stdout.match(/--dry-run-sha256 ([0-9a-f]{64})/)?.[1];
  assert.equal(run([...EXECUTE(cleanPlan.sha), '--dry-run-sha256', cleanPrinted, '--out', cleanOut]).status, 0);
  const typed = run([...VERIFY(cleanPlan.sha), '--dry-run-sha256', cleanPrinted, '--out', cleanOut]);
  assert.match(typed.stdout, new RegExp(`The dry-run file checked against: sha256 ${cleanPrinted} \\(the one typed\\)\\.`), typed.stdout);
  assert.match(typed.stdout, /^PASS 1\./m, typed.stdout);
  // Without --execute or --verify it still means nothing.
  const planOnly = run(['--dry-run-sha256', cleanPrinted, '--out', path.join(scratch(), 'x')]);
  assert.equal(planOnly.status, 2);
  assert.match(planOnly.stderr, /--dry-run-sha256 mean nothing without --execute\./);
  // The audit's nit on I4: untyped, with the dry-run file gone before any run, the line says so, never "sha256 null".
  await seedWorldWithoutTheKnownLeftover();
  const goneOut = path.join(scratch(), 'gone');
  const gonePlan = plan(goneOut);
  fs.rmSync(path.join(goneOut, STUDENT_PURGE_DRY_RUN_FILE));
  const gone = run([...VERIFY(gonePlan.sha), '--out', goneOut]);
  assert.match(gone.stdout, /The dry-run file checked against: none \(no dry-run file\) \(no --dry-run-sha256 was typed: compare it with the ticket\)\./, gone.stdout + gone.stderr);
  assert.doesNotMatch(gone.stdout, /sha256 null/);
});

test('30. sign-in accounts the rule does not reach: counted at the plan, --verify fails on them until exactly that count is acknowledged; none is deleted, and no teacher\'s is counted', async () => {
  await seedWorldWithoutTheKnownLeftover();
  // Left by the rule: FIRST's never-linked Google account (only the row's Google address names it), and two accounts
  // nothing names (one unlinked, one orphan).
  await db.doc(`grades/${FIRST}`).update({ googleEmail: 'classroom.address@student.example.test' });
  await auth.createUser({ uid: 'g-never-linked', email: 'classroom.address@student.example.test' });
  await auth.createUser({ uid: 'g-unlinked-kid', email: 'unlinked.kid@student.example.test' });
  await auth.createUser({ uid: 'student:ZZ-GONE-2222' });
  // A teacher who has signed in: never counted.
  await auth.createUser({ uid: 'g-the-teacher', email: TEACHER });
  const out = path.join(scratch(), 'plan');
  const planned = plan(out);
  assert.match(planned.stdout, /^Sign-in accounts this purge will NOT delete: 1 tied to a planned student \(.*1 with their Google address\); 2 with no owner on record/m);
  const listed = JSON.parse(fs.readFileSync(path.join(out, 'student-purge-leftover-accounts.json'), 'utf8'));
  assert.deepEqual([listed.tied.map((entry) => entry.uid), listed.unowned.map((entry) => entry.uid)], [['g-never-linked'], ['g-unlinked-kid', 'student:ZZ-GONE-2222']]);
  assert.equal(fs.statSync(path.join(out, 'student-purge-leftover-accounts.json')).mode & 0o777, 0o600);
  assert.equal(run([...EXECUTE(planned.sha), '--out', out]).status, 0);
  const before = await everything();
  const files = fs.readdirSync(out).sort();
  const remaining = run([...VERIFY(planned.sha), '--out', out]);
  assert.equal(remaining.status, 1, remaining.stdout + remaining.stderr);
  assert.deepEqual(Object.values(verifyLines(remaining.stdout)).map((line) => line.status), ['PASS', 'PASS', 'PASS', 'PASS', 'FAIL'], remaining.stdout);
  assert.match(verifyLines(remaining.stdout)[5].why, /: 3 remain\./);
  assert.doesNotMatch(remaining.stdout, /g-unlinked-kid|unlinked\.kid|ZZ-GONE|g-never|classroom\.address/i, 'counts only on the screen');
  const wrong = run([...VERIFY(planned.sha), '--acknowledge-leftover-accounts', '2', '--out', out]);
  assert.equal(wrong.status, 1, wrong.stdout + wrong.stderr);
  assert.match(verifyLines(wrong.stdout)[5].why, /--acknowledge-leftover-accounts 2 is not that count/);
  const acknowledged = run([...VERIFY(planned.sha), '--acknowledge-leftover-accounts', '3', '--out', out]);
  assert.equal(acknowledged.status, 0, acknowledged.stdout + acknowledged.stderr);
  assert.match(acknowledged.stdout, /^PASS: the plan's purge is complete, EXCEPT 3 sign-in account\(s\) left and acknowledged\.$/m);
  assert.deepEqual(await everything(), before, 'no account and no record was touched');
  assert.deepEqual(fs.readdirSync(out).sort(), files, 'and no file written');
  // The plan's list edited after the run: the line fails whatever is acknowledged.
  fs.writeFileSync(path.join(out, 'student-purge-leftover-accounts.json'), '{}\n');
  const edited = run([...VERIFY(planned.sha), '--acknowledge-leftover-accounts', '3', '--out', out]);
  assert.equal(edited.status, 1, edited.stdout + edited.stderr);
  assert.match(verifyLines(edited.stdout)[5].why, /is missing, changed or was never written/);
});

test('31. a class purge: the retired half of a combined account is counted and fails --verify; accounts nothing names are information only', async () => {
  await seedWorldWithoutTheKnownLeftover();
  await db.doc('grades/zz-retired-1111').set({ studentId: 'zz-retired-1111', mergedInto: FIRST, status: 'disabled' });
  await auth.createUser({ uid: studentAccount('zz-retired-1111') });
  await auth.createUser({ uid: 'g-somebody', email: 'somebody@student.example.test' });
  const out = path.join(scratch(), 'plan');
  const scope = ['--class', CLASS];
  const planned = plan(out, scope);
  assert.match(planned.stdout, /^Sign-in accounts this purge will NOT delete: 1 tied to a planned student \(1 of a combined record, .*\); 1 with no owner on record/m);
  assert.equal(run([...EXECUTE(planned.sha), ...scope, '--out', out]).status, 0);
  const verified = run([...VERIFY(planned.sha), ...scope, '--out', out]);
  const line = verifyLines(verified.stdout)[5];
  assert.equal(line.status, 'FAIL', verified.stdout);
  assert.match(line.why, /1 with no owner on record \(information: this plan is not the whole district\): 1 remain\./);
  const acknowledged = run([...VERIFY(planned.sha), ...scope, '--acknowledge-leftover-accounts', '1', '--out', out]);
  assert.equal(verifyLines(acknowledged.stdout)[5].status, 'PASS', acknowledged.stdout);
  assert.ok((await auth.getUser(studentAccount('zz-retired-1111'))).uid, 'it is not deleted');
});

test('33. the standalone count, beside a purge made without it: before the purge it ties accounts to students, after it they show as unowned; it writes only the list it was asked for', async () => {
  await seedWorldWithoutTheKnownLeftover();
  await db.doc(`grades/${FIRST}`).update({ googleEmail: 'classroom.address@student.example.test' });
  await auth.createUser({ uid: 'g-never-linked', email: 'classroom.address@student.example.test' });
  await auth.createUser({ uid: 'g-the-teacher', email: TEACHER });
  const out = path.join(scratch(), 'plan');
  const { sha } = plan(out);
  // As an older tool's plan folder: no leftover file.
  fs.rmSync(path.join(out, 'student-purge-leftover-accounts.json'));
  const count = (extra = []) => spawnSync(process.execPath, ['scripts/count-leftover-accounts.mjs', '--project', PROJECT, '--confirm-project', PROJECT, '--district', CURRENT_DISTRICT_ID, '--plan-out', out, '--plan', sha, ...extra], { cwd: repoRoot, encoding: 'utf8', env: process.env });
  const before = await everything();
  const early = count();
  assert.equal(early.status, 0, early.stdout + early.stderr);
  assert.match(early.stdout, /2 planned student\(s\); 2 still have a roster record\./);
  assert.match(early.stdout, /: 1 tied to a planned student \(.*1 with their Google address\); 0 with no owner on record\./);
  assert.deepEqual(tracesIn(early.stdout + early.stderr), []);
  assert.deepEqual(await everything(), before, 'read only');
  assert.equal(run([...EXECUTE(sha), '--out', out]).status, 0);
  const listed = path.join(scratch(), 'ids');
  const late = count(['--out', listed]);
  assert.equal(late.status, 0, late.stdout + late.stderr);
  assert.match(late.stdout, /: 0 tied to a planned student .*; 1 with no owner on record\./);
  assert.doesNotMatch(late.stdout, /g-never-linked|classroom\.address/);
  const file = path.join(listed, 'student-purge-leftover-accounts.json');
  assert.deepEqual(JSON.parse(fs.readFileSync(file, 'utf8')).unowned, [{ uid: 'g-never-linked' }]);
  assert.equal(fs.statSync(file).mode & 0o777, 0o600);
  const wrong = spawnSync(process.execPath, ['scripts/count-leftover-accounts.mjs', '--project', PROJECT, '--confirm-project', PROJECT, '--district', CURRENT_DISTRICT_ID, '--plan-out', out, '--plan', '0'.repeat(64)], { cwd: repoRoot, encoding: 'utf8', env: process.env });
  assert.equal(wrong.status, 1, wrong.stdout + wrong.stderr);
});

test('34. --verify fails on a planned student\'s own account made again after the purge, and on a count acknowledged when nothing is left', async () => {
  await seedWorldWithoutTheKnownLeftover();
  const out = path.join(scratch(), 'plan');
  const { sha } = plan(out);
  assert.equal(run([...EXECUTE(sha), '--out', out]).status, 0);
  const nothing = run([...VERIFY(sha), '--acknowledge-leftover-accounts', '1', '--out', out]);
  assert.equal(verifyLines(nothing.stdout)[5].status, 'FAIL', nothing.stdout);
  assert.match(verifyLines(nothing.stdout)[5].why, /names a count that is not there/);
  await auth.createUser({ uid: studentAccount(FIRST) });
  const again = run([...VERIFY(sha), '--out', out]);
  assert.equal(again.status, 1, again.stdout + again.stderr);
  assert.match(verifyLines(again.stdout)[5].why, /^1 tied to a planned student, 0 with no owner on record: 1 remain\./);
});

test('35. a class plan: an account the plan tied by the row\'s address still fails --verify after the row is gone', async () => {
  await seedWorldWithoutTheKnownLeftover();
  await db.doc(`grades/${FIRST}`).update({ googleEmail: 'classroom.address@student.example.test' });
  await auth.createUser({ uid: 'g-never-linked', email: 'classroom.address@student.example.test' });
  const out = path.join(scratch(), 'plan');
  const scope = ['--class', CLASS];
  const { sha } = plan(out, scope);
  assert.equal(run([...EXECUTE(sha), ...scope, '--out', out]).status, 0);
  const line = verifyLines(run([...VERIFY(sha), ...scope, '--out', out]).stdout)[5];
  assert.equal(line.status, 'FAIL', line.why);
  assert.match(line.why, /^1 tied to a planned student/);
});

test('36. a --students-file plan is not the whole district; the standalone count refuses a missing second project id and a plan of another project or district', async () => {
  await seedWorldWithoutTheKnownLeftover();
  await auth.createUser({ uid: 'g-somebody', email: 'somebody@student.example.test' });
  const list = path.join(scratch(), 'students.txt');
  fs.writeFileSync(list, `${FIRST}\n`);
  const out = path.join(scratch(), 'plan');
  const scope = ['--students-file', list];
  const { sha } = plan(out, scope);
  assert.equal(run([...EXECUTE(sha), ...scope, '--out', out]).status, 0);
  const line = verifyLines(run([...VERIFY(sha), ...scope, '--out', out]).stdout)[5];
  assert.equal(line.status, 'PASS', line.why);
  assert.match(line.why, /information: this plan is not the whole district/);
  const count = (project, confirm, district) => spawnSync(process.execPath, ['scripts/count-leftover-accounts.mjs', '--project', project, ...(confirm ? ['--confirm-project', confirm] : []), '--district', district, '--plan-out', out, '--plan', sha], { cwd: repoRoot, encoding: 'utf8', env: process.env });
  assert.equal(count(PROJECT, null, CURRENT_DISTRICT_ID).status, 2);
  for (const other of [count('demo-other-project', 'demo-other-project', CURRENT_DISTRICT_ID), count(PROJECT, PROJECT, 'north-test')]) {
    assert.equal(other.status, 1, other.stdout + other.stderr);
    assert.match(other.stderr, /the plan is for project/);
    assert.doesNotMatch(other.stdout, /^COUNT/m);
  }
});

test('38. --verify reports the finished match records it keeps, and how many still name a deleted player; counts only', async () => {
  await seedWorldWithoutTheKnownLeftover();
  const out = path.join(scratch(), 'plan');
  const { sha } = plan(out);
  assert.equal(run([...EXECUTE(sha), '--out', out]).status, 0);
  const counted = () => /information: kept, not deleted: finished Live Challenge records with recognition lists: (\d+) match result\(s\) and (\d+) room\(s\)\./.exec(run([...VERIFY(sha), '--out', out]).stdout).slice(1).map(Number);
  const [resultsBefore, roomsBefore] = counted();
  const recognitions = (keys, aliases) => [{ id: 'steadiest', aliases, playerKeys: keys }];
  await db.doc('liveChallengeMatchResults/zz-kept-1').set({ standings: [{ playerKey: 'pk-here' }], recognitions: recognitions(['pk-gone', 'pk-here'], ['Gone Name', 'Here Name']) });
  await db.doc('liveChallengeRooms/zz-kept-1').set({ status: 'finished', recognitions: recognitions(['pk-gone'], ['Gone Name']) });
  await db.doc('liveChallengeMatchResults/zz-kept-2').set({ standings: [{ playerKey: 'pk-here' }], recognitions: recognitions(['pk-here', 'deleted-student:0123456789abcdef'], ['Here Name', 'A deleted student']) });
  const verified = run([...VERIFY(sha), '--out', out]);
  assert.match(verified.stdout, /1 result\(s\) and 1 room\(s\) STILL HOLD THE NAME/);
  assert.deepEqual(counted(), [resultsBefore + 2, roomsBefore + 1]);
  assert.doesNotMatch(verified.stdout, /Gone Name|Here Name|pk-gone|zz-kept/);
});

test('29. the real-shape sweep\'s D1: --assume-current-district is refused while another district has a record, and plans as before once it has none', async () => {
  await seedWorldWithoutTheKnownLeftover();
  // A clean plan first (no other district yet), to try the run and --verify against once one appears.
  const cleanOut = path.join(scratch(), 'clean');
  const cleanPlan = plan(cleanOut);
  await db.doc('districts/district-b').set({ name: 'Made-up District B', status: 'active' });
  const before = await everything();
  const refusal = / {2}- --assume-current-district: other districts have records \(district-b\), so a roster row with no district may be theirs\.\n {2}- Nothing was planned or deleted\./;
  const out = path.join(scratch(), 'plan');
  for (const args of [['--out', out], [...EXECUTE(cleanPlan.sha), '--out', cleanOut], [...VERIFY(cleanPlan.sha), '--out', cleanOut]]) {
    const refused = run(args);
    assert.equal(refused.status, 1, refused.stdout + refused.stderr);
    assert.match(refused.stderr, refusal, refused.stderr);
  }
  assert.equal(fs.existsSync(out), false, 'no plan directory is made');
  assert.deepEqual(await everything(), before, 'nothing was written or deleted');
  // The other district's record gone: the same plan as before, to the byte.
  await db.doc('districts/district-b').delete();
  const again = plan(path.join(scratch(), 'again'));
  assert.equal(again.sha, cleanPlan.sha, 'the plan is the one made before the other district appeared');
});
