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
import { stepsAllowed } from '../../platform/helpers/stepsAllowed.mjs';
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
  assert.match(failing.stdout, /^Sign-in accounts deleted: at least 1; 1 student\(s\) failed and are not finished: accounts the run deleted for them are not counted; the plan's dry run said 1 would be for the students finished, 3 for all\.$/m);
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
const verifyLines = (stdout) => Object.fromEntries([...stdout.matchAll(/^(PASS|FAIL|REVIEW) (\d)\. [^:]+: (.*)$/gm)].map(([, status, number, why]) => [number, { status, why }]));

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

test('48. names a deletion left on finished matches: looked at without writing, rewritten only for the plan reviewed, another district\'s and unjudgeable ones left, a second run finds nothing, --verify line 3 then passes', async () => {
  await seedWorldWithoutTheKnownLeftover();
  const out = path.join(scratch(), 'plan');
  const { sha } = plan(out);
  assert.equal(run([...EXECUTE(sha), '--out', out]).status, 0);
  // As a deletion made before the room scrub leaves a match: the player gone from the standings, the name kept.
  const entry = (keys, aliases) => ({ id: 'steadiest', title: 'Steadiest', aliases, playerKeys: keys });
  const match = async (id, stamp, result = { standings: [{ playerKey: 'pk-still-here', alias: 'Classmate Alias' }] }) => {
    const recognitions = [entry(['pk-gone-1', 'pk-still-here'], ['Gone Name', 'Classmate Alias'])];
    await db.doc(`liveChallengeMatchResults/${id}`).set({ ...stamp, ...result, recognitions });
    await db.doc(`liveChallengeRooms/${id}`).set({ ...stamp, status: 'finished', recognitions });
  };
  await match('zz-repair-ours', { district: CURRENT_DISTRICT_ID });
  await match('zz-repair-unstamped', {});
  await match('zz-repair-theirs', { district: 'north-test' });
  await match('zz-repair-unjudged', { district: CURRENT_DISTRICT_ID }, {});
  const tool = (extra = []) => spawnSync(process.execPath, ['scripts/repair-match-recognitions.mjs', '--project', PROJECT, '--confirm-project', PROJECT, '--district', CURRENT_DISTRICT_ID, ...extra], { cwd: repoRoot, encoding: 'utf8', env: process.env });
  const holding = async (id) => Promise.all(['liveChallengeMatchResults', 'liveChallengeRooms'].map(async (collection) => JSON.stringify((await db.doc(`${collection}/${id}`).get()).data().recognitions).includes('Gone Name')));
  let before = await everything();
  const narrow = tool();
  assert.equal(narrow.status, 0, narrow.stdout + narrow.stderr);
  assert.match(narrow.stdout, /^2 name\(s\) of deleted students in the recognition lists of 1 match result\(s\) and 1 room\(s\)\./m);
  assert.match(narrow.stdout, /2 more document\(s\) hold such a name and have no district stamp/);
  assert.match(narrow.stdout, /2 document\(s\) of another district: not touched\./);
  const labelled = tool(['--assume-current-district']);
  assert.equal(labelled.status, 1, 'refused while a match is labelled for another district');
  assert.match(labelled.stderr, /2 match record\(s\) are labelled for another district/);
  for (const collection of ['liveChallengeMatchResults', 'liveChallengeRooms']) await db.doc(`${collection}/zz-repair-theirs`).delete(); // eslint-disable-line no-await-in-loop
  before = await everything();
  const look = tool(['--assume-current-district']);
  assert.match(look.stdout, /4 name\(s\) of deleted students in the recognition lists of 2 match result\(s\) and 2 room\(s\)\./);
  assert.match(look.stdout, /^2 document\(s\) have no result standings to judge by/m);
  assert.doesNotMatch(look.stdout + look.stderr, /Gone Name|Classmate|pk-gone/);
  assert.deepEqual(await everything(), before, 'looking writes nothing');
  const plan37 = /--plan ([0-9a-f]{64})/.exec(look.stdout)[1];
  const receiptDir = path.join(scratch(), 'repair');
  const go = (planSha, dir) => tool(['--assume-current-district', '--execute', '--plan', planSha, '--operator', 'Made Up Operator', '--out', dir]);
  // Without the project typed a second time, or with another typed there, the same run changes nothing.
  for (const second of [[], ['--confirm-project', `${PROJECT}-other`]]) {
    const unconfirmed = spawnSync(process.execPath, ['scripts/repair-match-recognitions.mjs', '--project', PROJECT, ...second, '--district', CURRENT_DISTRICT_ID, '--assume-current-district', '--execute', '--plan', plan37, '--operator', 'Made Up Operator', '--out', receiptDir], { cwd: repoRoot, encoding: 'utf8', env: process.env });
    assert.equal(unconfirmed.status, 2, unconfirmed.stdout + unconfirmed.stderr);
    assert.match(unconfirmed.stderr, /--confirm-project <project-id> is needed/);
  }
  assert.deepEqual(await everything(), before);
  const wrong = go('0'.repeat(64), receiptDir);
  assert.equal(wrong.status, 1, wrong.stdout + wrong.stderr);
  assert.deepEqual(await everything(), before);
  const done = go(plan37, receiptDir);
  assert.equal(done.status, 0, done.stdout + done.stderr);
  assert.match(done.stdout, /Rewrote 4 name\(s\) in the recognition lists of 2 match result\(s\) and 2 room\(s\)\./);
  assert.deepEqual([await holding('zz-repair-ours'), await holding('zz-repair-unstamped'), await holding('zz-repair-unjudged')], [[false, false], [false, false], [true, true]]);
  const [result, room] = await Promise.all(['liveChallengeMatchResults', 'liveChallengeRooms'].map(async (collection) => (await db.doc(`${collection}/zz-repair-ours`).get()).data().recognitions[0]));
  assert.deepEqual(result.aliases, ['A deleted student', 'Classmate Alias']);
  assert.match(result.playerKeys[0], /^deleted-student:[0-9a-f]{16}$/);
  assert.deepEqual([result.playerKeys[1], room.playerKeys], ['pk-still-here', result.playerKeys], 'the same placeholder on both');
  const receipt = JSON.parse(fs.readFileSync(path.join(receiptDir, 'match-recognition-repair-receipt.json'), 'utf8'));
  assert.deepEqual([receipt.rewritten, receipt.stillThere.names, receipt.unjudged], [{ results: 2, rooms: 2, names: 4 }, 0, 2]);
  assert.doesNotMatch(JSON.stringify(receipt), /Gone Name|pk-gone/);
  assert.match(tool(['--assume-current-district']).stdout, /^0 name\(s\)/m);
  for (const id of ['zz-repair-unjudged']) {
    await db.doc(`liveChallengeMatchResults/${id}`).delete(); // eslint-disable-line no-await-in-loop
    await db.doc(`liveChallengeRooms/${id}`).delete(); // eslint-disable-line no-await-in-loop
  }
  assert.equal(verifyLines(run([...VERIFY(sha), '--out', out]).stdout)[3].status, 'PASS');
  await db.collection('districts').doc('north-test').set({ name: 'Another' });
  assert.equal(tool(['--assume-current-district']).status, 1);
  await db.collection('districts').doc('north-test').delete();
});

/** Finished matches in which 'pk-gone-<id>' has no standing left and 'pk-here-<id>' has one. */
const leftMatch = async (id, { result = {}, room = {} } = {}) => {
  const recognitions = [{ id: 'steadiest', title: 'Steadiest', aliases: ['Gone Name', 'Classmate Alias'], playerKeys: [`pk-gone-${id}`, `pk-here-${id}`] }];
  await db.doc(`liveChallengeMatchResults/${id}`).set({ district: CURRENT_DISTRICT_ID, standings: [{ playerKey: `pk-here-${id}` }], recognitions, ...result });
  await db.doc(`liveChallengeRooms/${id}`).set({ district: CURRENT_DISTRICT_ID, status: 'finished', recognitions, ...room });
};
const REPAIR = ['scripts/repair-match-recognitions.mjs', '--project', PROJECT, '--confirm-project', PROJECT, '--district', CURRENT_DISTRICT_ID];
const repair = (args = [], { preload = null, env = {} } = {}) => spawnSync(process.execPath, [...(preload ? ['--import', path.join(repoRoot, preload)] : []), ...REPAIR, ...args], { cwd: repoRoot, encoding: 'utf8', env: { ...process.env, ...env } });
const lookForPlan = () => /--plan ([0-9a-f]{64})/.exec(repair().stdout)[1];
const EXECUTING = (sha, dir) => ['--execute', '--plan', sha, '--operator', 'Made Up Operator', '--out', dir];
const listsOf = async (id) => Promise.all(['liveChallengeMatchResults', 'liveChallengeRooms'].map(async (collection) => (await db.doc(`${collection}/${id}`).get()).data().recognitions));

test('49. the name repair judges a result and its room together, and leaves a player who is still on the roster', async () => {
  await clearEmulators();
  await leftMatch('pair-theirs', { result: { district: 'north-test' } });
  await leftMatch('pair-half-labelled', { result: { district: '' } });
  await leftMatch('pair-still-here');
  await db.doc('grades/zz-still-here').set({ name: 'Here', district: CURRENT_DISTRICT_ID });
  await db.doc('liveChallengeRooms/pair-still-here/playerSummaries/zz-still-here').set({ playerKey: 'pk-gone-pair-still-here' });
  const theirs = await listsOf('pair-theirs');
  const stillHere = await listsOf('pair-still-here');
  const look = repair();
  assert.match(look.stdout, /^2 name\(s\) of deleted students in the recognition lists of 1 match result\(s\) and 1 room\(s\)\./m, look.stdout + look.stderr);
  assert.match(look.stdout, /2 document\(s\) of another district: not touched\./);
  assert.match(look.stdout, /2 name\(s\) are tied to a student still on the roster: not touched\./);
  assert.match(look.stdout, /^Not looked at: the rounds and standings tables of old games\./m);
  const done = repair(EXECUTING(/--plan ([0-9a-f]{64})/.exec(look.stdout)[1], path.join(scratch(), 'repair')));
  assert.equal(done.status, 0, done.stdout + done.stderr);
  assert.deepEqual([await listsOf('pair-theirs'), await listsOf('pair-still-here')], [theirs, stillHere]);
  const [result, room] = await listsOf('pair-half-labelled');
  assert.equal(result[0].aliases[0], 'A deleted student');
  assert.deepEqual(room, result);
});

test('50. the name repair records before it writes: no --out, nothing written; a run that stops says how far it got and leaves its record; the next run finishes', async () => {
  await clearEmulators();
  const ids = ['stop-1', 'stop-2', 'stop-3', 'stop-4'];
  for (const id of ids) await leftMatch(id); // eslint-disable-line no-await-in-loop
  const sha = lookForPlan();
  const before = await everything();
  const notADirectory = path.join(scratch(), 'a-file');
  fs.writeFileSync(notADirectory, 'x');
  const unwritable = repair(EXECUTING(sha, path.join(notADirectory, 'out')));
  assert.equal(unwritable.status, 1, unwritable.stdout + unwritable.stderr);
  assert.match(unwritable.stderr, /--out cannot be written \(ENOTDIR\)\. Nothing was written/);
  assert.deepEqual(await everything(), before);

  const stopped = (how, dir, planSha) => repair(EXECUTING(planSha, dir), { preload: 'tests/integration/studentPurge/stopTheNameRepair.preload.mjs', env: { MATCH_REPAIR_STOP: how, MATCH_REPAIR_STOP_AFTER: '1' } });
  const record = (dir) => ({
    started: JSON.parse(fs.readFileSync(path.join(dir, 'match-recognition-repair-started.json'), 'utf8')),
    journal: fs.readFileSync(path.join(dir, 'match-recognition-repair-journal.jsonl'), 'utf8').trim().split('\n').map((line) => JSON.parse(line)),
    receipt: fs.existsSync(path.join(dir, 'match-recognition-repair-receipt.json')),
  });
  const lost = path.join(scratch(), 'lost');
  const failed = stopped('fail', lost, sha);
  assert.equal(failed.status, 1, failed.stdout + failed.stderr);
  assert.match(failed.stderr, /^Stopped after 2 of 8 documents were rewritten .* run again with a new --out\./m);
  const killed = path.join(scratch(), 'killed');
  assert.equal(stopped('die', killed, lookForPlan()).status, 137);
  for (const [dir, planned] of [[lost, 8], [killed, 6]]) {
    const { started, journal, receipt } = record(dir);
    assert.deepEqual([started.documents.length, started.operator.startsWith('Made Up Operator'), journal.length, receipt], [planned, true, 2, false]);
    assert.ok(journal.every((line) => started.documents.includes(line.path) && line.names === 1));
    assert.equal(fs.statSync(path.join(dir, 'match-recognition-repair-started.json')).mode & 0o777, 0o600);
    assert.doesNotMatch(JSON.stringify([started, journal]), /Gone Name|pk-gone/);
  }
  const finished = repair(EXECUTING(lookForPlan(), path.join(scratch(), 'finished')));
  assert.equal(finished.status, 0, finished.stdout + finished.stderr);
  for (const id of ids) {
    const [result, room] = await listsOf(id); // eslint-disable-line no-await-in-loop
    assert.equal(result[0].aliases[0], 'A deleted student', id);
    assert.deepEqual(room, result, `${id}: one placeholder on the result and the room`);
  }
  assert.match(repair().stdout, /^0 name\(s\)/m);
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

// ---- What the planned students share (the scratch rehearsal of 2026-12-23). ----
const JOBS = 'liveChallengeAchievementJobs';
const award = (studentId) => ({ id: `lca_${studentId}`, studentId, ruleId: 'finisher', processed: true, outcome: 'awarded' });
const rewardsJob = (ids, studentIds = ids) => ({ roomId: 'zz-room', classId: CLASS, status: 'completed', awards: ids.map(award), awardsCount: ids.length, ...(studentIds ? { studentIds } : {}) });
const seedSharedJobs = async () => {
  await seedWorldWithoutTheKnownLeftover();
  await db.doc('grades/zz-other-9001').set({ classId: 'zzp-class-other', district: 'zz-another-district', firstName: 'Otto', lastName: 'Elsewhere' });
  await db.doc(`${JOBS}/zz-shared-1`).set(rewardsJob([FIRST, SECOND]));
  await db.doc(`${JOBS}/zz-shared-2`).set(rewardsJob([SECOND, FIRST]));
  await db.doc(`${JOBS}/zz-with-an-outsider`).set(rewardsJob([FIRST, SECOND, 'zz-other-9001']));
  await db.doc(`${JOBS}/zz-no-list`).set(rewardsJob([], null));
  await db.doc(`${JOBS}/zz-empty-list`).set(rewardsJob([]));
};

test('39. rewards jobs two planned students share: actual equals planned, --verify passes, the outsider\'s award stays, and the receipt says nobody outside the plan was in a deleted job', async () => {
  await seedSharedJobs();
  const out = path.join(scratch(), 'plan');
  const planned = plan(out);
  // The seed's own job is the first student's alone.
  assert.equal(JSON.parse(fs.readFileSync(path.join(out, STUDENT_PURGE_DRY_RUN_FILE), 'utf8')).byCollection.deleted[JOBS], 3, 'the plan sees all of them out');
  assert.match(planned.stdout, /^Live Challenge rewards jobs: 6, of which 2 name\(s\) nobody \(no student list and no award: the deletion does not touch them, and they stay\)\.$/m);
  const done = run([...EXECUTE(planned.sha), '--out', out]);
  assert.equal(done.status, 0, done.stdout + done.stderr);
  assert.match(done.stdout, /^PASS actual equals planned, deleted liveChallengeAchievementJobs: yes$/m);
  assert.match(done.stdout, /^PASS actual equals planned, rewritten liveChallengeAchievementJobs: yes$/m);
  assert.match(done.stdout, /^Shared records deleted, liveChallengeAchievementJobs: 3, of which 0 held a place of somebody outside the plan\.$/m);
  const receipt = receiptOf(out);
  assert.deepEqual(receipt.sharedRecordsDeleted.filter((entry) => entry.collection === JOBS).sort((left, right) => left.holders - right.holders), [
    { collection: JOBS, holders: 1, holdersOutsideThePlan: 0 }, { collection: JOBS, holders: 2, holdersOutsideThePlan: 0 }, { collection: JOBS, holders: 2, holdersOutsideThePlan: 0 },
  ]);
  assert.equal(receipt.sharedRecordsDeletedComplete, true);
  assert.deepEqual(tracesIn(JSON.stringify(receipt)), [], 'the receipt names nobody');
  assert.deepEqual((await db.doc(`${JOBS}/zz-with-an-outsider`).get()).data().awards, [award('zz-other-9001')]);
  const checked = run([...VERIFY(planned.sha), '--out', out]);
  assert.equal(checked.status, 0, checked.stdout + checked.stderr);
  assert.match(checked.stdout, /information: Live Challenge rewards jobs: 3, of which 2 name\(s\) nobody/);
});

test('40. rewards jobs that name a planned student only in their awards, or only in their list: the run clears both, as planned, and --verify passes', async () => {
  await seedSharedJobs();
  await db.doc(`${JOBS}/zz-unlisted`).set(rewardsJob([FIRST], null));
  await db.doc(`${JOBS}/zz-listed-without-an-award`).set(rewardsJob(['zz-other-9001'], [FIRST, 'zz-other-9001']));
  const out = path.join(scratch(), 'plan');
  const planned = plan(out);
  assert.match(planned.stdout, /^Live Challenge rewards jobs: 8, of which 2 name\(s\) nobody .*they stay\)\.$/m);
  const done = run([...EXECUTE(planned.sha), '--out', out]);
  assert.equal(done.status, 0, done.stdout + done.stderr);
  assert.equal((await db.doc(`${JOBS}/zz-unlisted`).get()).exists, false);
  const { updatedAt, ...left } = (await db.doc(`${JOBS}/zz-listed-without-an-award`).get()).data();
  assert.ok(updatedAt);
  assert.deepEqual(left, rewardsJob(['zz-other-9001']));
  const checked = run([...VERIFY(planned.sha), '--out', out]);
  assert.equal(checked.status, 0, checked.stdout + checked.stderr);
});

test('41. --verify line 4 where the run deleted more than its plan said: it fails, and says the plan was short, not that a receipt is missing', async () => {
  await seedSharedJobs();
  const folder = scratch();
  await db.doc(`grades/${SECOND}`).update({ classId: 'zzp-class-2' });
  // Two class plans made ahead of either run, their students sharing two jobs: the second plan is short by them.
  const outs = [CLASS, 'zzp-class-2'].map((classId) => ({ classId, out: path.join(folder, classId) }));
  for (const entry of outs) entry.sha = plan(entry.out, ['--class', entry.classId]).sha;
  const [one, two] = outs;
  assert.equal(run([...EXECUTE(one.sha), '--class', one.classId, '--out', one.out]).status, 0);
  const second = run([...EXECUTE(two.sha), '--class', two.classId, '--out', two.out]);
  assert.equal(second.status, 1, 'not as planned');
  assert.match(second.stdout, /^FAIL actual equals planned, deleted liveChallengeAchievementJobs: no$/m);
  assert.match(second.stdout, /^NOTE: 1 other plan\(s\) of this purge ran after this plan was made: a record shared by students of two plans is rewritten by the first and deleted by the last, .*Make each plan after the run before it\.$/m);
  const line = verifyLines(run([...VERIFY(two.sha), '--class', two.classId, '--out', two.out]).stdout)[4];
  assert.equal(line.status, 'FAIL');
  assert.match(line.why, /The run's own receipt says it deleted more than the plan said in: liveChallengeAchievementJobs \(2, planned 0\): the plan's count was short there, not a receipt missing\./);
  assert.doesNotMatch(line.why, /a plan whose receipt is missing/);
});

test('42. a rule that says it deleted a rewards job somebody outside the plan had an award in: the run counts it and says so', async () => {
  await seedSharedJobs();
  const out = path.join(scratch(), 'plan');
  const { sha } = plan(out);
  const wrongRule = async (options) => {
    const answer = await permanentlyDeleteStudents(options);
    return options.dryRun ? answer : { ...answer, sharedDeleted: [...answer.sharedDeleted, { collection: JOBS, holders: 3, holdersOutsideThePlan: 1 }] };
  };
  const result = await inProcess({ permanentlyDeleteStudents: wrongRule, outDir: out, execute: true, plan: sha });
  assert.equal(result.awardsOfOthers, 1);
  assert.deepEqual(result.sharedRecords[JOBS], { deleted: 4, withSomebodyOutsideThePlan: 1, notKnown: 0 });
  assert.ok(result.notes.some((note) => /^1 rewards job\(s\) deleted had held an award of a student outside the plan/.test(note)), JSON.stringify(result.notes));

  // Through the real tool: every student finished and every count as planned, and still it stops, exit 1.
  await seedSharedJobs();
  const again = path.join(scratch(), 'plan');
  const planned = plan(again);
  const stopped = spawnSync(process.execPath, ['--import', path.join(repoRoot, 'tests/integration/studentPurge/ruleSaysAnAwardWasLost.preload.mjs'), 'scripts/purge-students.mjs', ...BASE, ...EXECUTE(planned.sha), '--out', again], { cwd: repoRoot, encoding: 'utf8', env: process.env });
  assert.deepEqual(tracesIn(stopped.stdout + stopped.stderr), [], 'no student in the output');
  assert.doesNotMatch(stopped.stdout, /^FAIL/m);
  assert.match(stopped.stderr, /^FAIL: a rewards job that held an award of a student outside the plan was deleted\. Stop here, and keep the receipt\.$/m);
  assert.equal(stopped.status, 1);
});

/** What the scratch rehearsal's --verify found (2026-12-23), in its shapes: a room's private players, a report, a TEAMS class, a migration's audit entry. */
const seedTheRehearsalsLeftovers = async () => {
  await seedWorldWithoutTheKnownLeftover();
  const OTHER = 'zz-other-9001';
  const ids = [FIRST, SECOND, OTHER];
  const seat = (id, index) => ({ alias: `Player ${index}`, playerKey: `pk-${index}-of-old`, joined: true });
  for (const [index, id] of ids.entries()) await db.doc(`liveChallengePrivate/zz-old-room/players/${id}`).set(seat(id, index)); // eslint-disable-line no-await-in-loop
  await db.doc('liveChallengeRooms/zz-old-room').set({ classId: CLASS, teacherEmail: TEACHER, status: 'finished', playerDisplayMode: 'fullName' });
  await db.doc('liveChallengeRooms/zz-old-room/players/pk-1-of-old').set({ alias: 'Ormsby Kettleworth', score: 5 });
  await db.doc('liveChallengeReports/zz-old-report').set({ roomId: 'zz-old-report', players: [{ studentId: FIRST, score: 5 }, { studentId: OTHER, score: 4 }], neverJoined: [{ studentId: SECOND }] });
  await db.doc('teamsSyncClasses/zz-old-class').set({ classId: 'zz-old-class', makeupRaisedBy: { 'period-3__zz-lesson__practice': { [FIRST]: ['zz-option'], [OTHER]: ['zz-option'] } } });
  await db.doc('adminAuditLog/zz-migrated').set({ action: 'classes_migrated_from_periods', target: 'classes', details: { unresolvedStudents: [{ studentId: FIRST }, { studentId: OTHER }], activeStudentsMissingTeacherAfterMigration: [SECOND] } });
};

test('43. the rehearsal\'s four kinds of leftover: the run clears them as planned, and --verify passes, the audit entry included', async () => {
  await seedTheRehearsalsLeftovers();
  const out = path.join(scratch(), 'plan');
  const planned = plan(out, ['--delete-kept-records']);
  const done = run([...EXECUTE(planned.sha), '--delete-kept-records', '--kept-records-confirmation', keptRecordsConfirmation(2), '--out', out]);
  assert.equal(done.status, 0, done.stdout + done.stderr);
  assert.doesNotMatch(done.stdout, /^FAIL/m);
  const checked = run([...VERIFY(planned.sha), '--out', out]);
  assert.equal(checked.status, 0, checked.stdout + checked.stderr);
  assert.match(checked.stdout, /searched for the planned students' ids, and for [1-9]\d* way\(s\) their first and last names are written, [1-9]\d* address\(es\), 1 district number\(s\) and [1-9]\d* game player key\(s\) of theirs\./);
  assert.equal((await db.doc('liveChallengePrivate/zz-old-room/players/zz-other-9001').get()).exists, true);
});

test('44. a document that holds only a planned student\'s name is REVIEW, not PASS, until the operator types the exact number of the very documents listed; the receipt records it', async () => {
  await seedWorldWithoutTheKnownLeftover();
  const out = path.join(scratch(), 'plan');
  const { sha } = plan(out);
  assert.equal(run([...EXECUTE(sha), '--out', out]).status, 0);
  const file = path.join(out, 'student-purge-names-to-review.json');
  const check = (...extra) => {
    const result = run([...VERIFY(sha), '--out', out, ...extra]);
    assert.doesNotMatch(result.stdout + result.stderr, /zz-found-later|Kettleworth/i, 'neither a path nor a name on the screen');
    return { status: result.status, stdout: result.stdout, line: verifyLines(result.stdout)[6] };
  };
  assert.deepEqual([check().status, check().line, fs.existsSync(file)], [0, undefined, false], 'nothing to look at: no line and no list');

  await db.doc('liveChallengeRooms/zz-found-later/players/pk-9').set({ alias: 'Ormsby Kettleworth' });
  await db.doc('zzNotes/zz-found-later').set({ note: 'See Kettleworth, Ormsby (seat 4)' });
  await db.doc('zzTimes/one').set({ at: `2026-12-10T15:00:00.${FIRST.slice(-4)}Z` });
  // The number typed before anything was looked at: there is no list yet, so it is not passed.
  assert.deepEqual([check('--reviewed-name-matches', '2').status, receiptOf(out).nameReview], [1, undefined]);
  fs.rmSync(file);
  const found = check();
  assert.equal(found.status, 1);
  assert.equal(verifyLines(found.stdout)[3].status, 'PASS', 'line 3 is for ids, addresses, numbers and keys');
  assert.deepEqual(found.line, { status: 'REVIEW', why: '2 document(s) hold a planned student\'s name and nothing else of theirs. They are listed in student-purge-names-to-review.json (private). A name can also be somebody else\'s, or a word in a lesson: look at each, then check again with --reviewed-name-matches 2' });
  assert.match(found.stdout, /^REVIEW: not passed yet\./m);
  assert.deepEqual(JSON.parse(fs.readFileSync(file, 'utf8')), { planSha256: sha, places: ['liveChallengeRooms/zz-found-later/players/pk-9', 'zzNotes/zz-found-later'] });
  assert.equal(fs.statSync(file).mode & 0o777, 0o600);
  // A wrong number.
  assert.deepEqual([check('--reviewed-name-matches', '1').line.status, check('--reviewed-name-matches', '3').line.status], ['REVIEW', 'REVIEW']);
  // As many, but not the ones that were looked at.
  await db.doc('zzNotes/zz-found-later').delete();
  await db.doc('zzNotes/zz-found-later-still').set({ note: 'Ormsby Kettleworth' });
  const others = check('--reviewed-name-matches', '2');
  assert.deepEqual([others.status, others.line.status], [1, 'REVIEW']);
  assert.match(others.line.why, /not the same ones as in the list the last check wrote/);
  assert.equal(receiptOf(out).nameReview, undefined, 'nothing recorded until it is passed');
  // That check listed them anew; looked at, and the exact number typed.
  const before = await everything();
  const passed = check('--reviewed-name-matches', '2');
  assert.deepEqual([passed.status, passed.line.status], [0, 'PASS'], passed.stdout);
  assert.deepEqual(await everything(), before, 'nothing in the database is written');
  const { nameReview, ...receipt } = receiptOf(out);
  assert.equal(nameReview.reviewedNameMatches, 2);
  assert.match(nameReview.listSha256, /^[0-9a-f]{64}$/);
  assert.equal(receipt.planSha256, sha);
  assert.deepEqual(tracesIn(JSON.stringify(nameReview)), []);
  // With no finished receipt of this plan there is nowhere to record the choice, so it is not passed.
  const receiptFile = path.join(out, STUDENT_PURGE_RECEIPT_FILE);
  const written = fs.readFileSync(receiptFile, 'utf8');
  fs.rmSync(receiptFile);
  assert.equal(check('--reviewed-name-matches', '2').line.status, 'REVIEW');
  assert.equal(fs.existsSync(receiptFile), false);
  fs.writeFileSync(receiptFile, written, { mode: 0o600 });
  // One more since: the number no longer passes. None left: the number is not to be typed.
  await db.doc('zzNotes/zz-found-later-again').set({ note: 'Ormsby Kettleworth' });
  assert.equal(check('--reviewed-name-matches', '2').status, 1);
  for (const place of ['zzNotes/zz-found-later-again', 'zzNotes/zz-found-later-still', 'liveChallengeRooms/zz-found-later/players/pk-9']) await db.doc(place).delete(); // eslint-disable-line no-await-in-loop
  assert.deepEqual([check('--reviewed-name-matches', '2').status, check().status], [1, 0]);

  // An id in what somebody wrote in the administrators' log about something else: listed the same way, never passed in silence.
  // In a field of the log that holds ids, and anywhere else in the database, it is a FAIL.
  const entry = { action: 'class_updated', target: CLASS, details: { note: `Seen with ${FIRST}` } };
  await db.doc('adminAuditLog/zz-found-later').set(entry);
  const said = check();
  assert.deepEqual([said.status, verifyLines(said.stdout)[3].status, said.line.status], [1, 'PASS', 'REVIEW']);
  assert.match(said.line.why, /^1 document\(s\) hold a planned student's name and nothing else of theirs, or \(1 of them\) an id in a text of the administrators' log\./);
  assert.deepEqual(JSON.parse(fs.readFileSync(file, 'utf8')), { planSha256: sha, places: ['adminAuditLog/zz-found-later'], idInAText: ['adminAuditLog/zz-found-later'] });
  assert.equal(check('--reviewed-name-matches', '1').status, 0);
  await db.doc('adminAuditLog/zz-found-later').set({ ...entry, details: { studentId: FIRST } });
  assert.equal(verifyLines(check().stdout)[3].status, 'FAIL');
  await db.doc('adminAuditLog/zz-found-later').delete();
  await db.doc('zzNotes/zz-found-later').set({ note: `Seen with ${FIRST}` });
  assert.equal(verifyLines(check().stdout)[3].status, 'FAIL');
  await db.doc('zzNotes/zz-found-later').delete();

  // A teacher of the same name: whose it is cannot be told, so it is said, and not listed.
  await db.doc('zzNotes/zz-found-later').set({ note: 'Ormsby Kettleworth' });
  await db.doc('teacherDirectory/namesake@district.example.test').set({ displayName: 'Ormsby  kettleworth' });
  const shared = check();
  assert.equal(shared.status, 0, shared.stdout);
  assert.match(shared.stdout, /; 1 not searched, because somebody still here has the same\. /);

  // The list names students: a place for it inside the repository is refused, as every output of this tool is.
  const inside = spawnSync(process.execPath, ['scripts/purge-students.mjs', ...BASE, ...VERIFY(sha), '--out', path.join(repoRoot, 'zz-inside')], { cwd: repoRoot, encoding: 'utf8', env: process.env });
  assert.equal(inside.status, 2);
  assert.match(inside.stderr, /is inside the repository/);
});

test('45. --verify also looks for a planned student\'s address, district number and player key, from the plan\'s own private file, and says when that file is not to be relied on', async () => {
  await seedWorldWithoutTheKnownLeftover();
  await db.doc('liveChallengePrivate/zz-old-room/players/' + SECOND).set({ playerKey: 'pk-only-the-game-knew', alias: 'Player' });
  await db.doc(`grades/${SECOND}`).update({ linkedEmail: 'ormsby.kettleworth@student.example.test', sisStudentId: '990055022' });
  const row = (await db.doc(`grades/${SECOND}`).get()).data();
  const out = path.join(scratch(), 'plan');
  const planned = plan(out);
  const file = path.join(out, 'student-purge-search-values.json');
  assert.equal(fs.statSync(file).mode & 0o777, 0o600, 'private');
  assert.equal(run([...EXECUTE(planned.sha), '--out', out]).status, 0);
  assert.equal(run([...VERIFY(planned.sha), '--out', out]).status, 0);
  for (const left of [{ to: row.linkedEmail.toUpperCase() }, { list: [`n:${row.sisStudentId}`] }, { 'pk-only-the-game-knew': 1 }]) {
    await db.doc('zzLeft/one').set(left);
    const found = run([...VERIFY(planned.sha), '--out', out]);
    assert.equal(found.status, 1, JSON.stringify(left));
    assert.match(verifyLines(found.stdout)[3].why, /^1 document\(s\) still name a planned student: zzLeft \(1\)$/);
    assert.equal(found.stdout.includes('pk-only-the-game-knew'), false, 'counted, never printed');
  }
  // A longer number, and somebody else's key, are not theirs.
  await db.doc('zzLeft/one').set({ list: [`${row.sisStudentId}7`], key: 'pk-only-the-game-knew2' });
  assert.equal(run([...VERIFY(planned.sha), '--out', out]).status, 0);
  // The file changed since the plan: names are still looked for, from the plan itself, and it says what is not.
  fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace('pk-only', 'pk-other'));
  assert.match(run([...VERIFY(planned.sha), '--out', out]).stdout, /and for [1-9]\d* way\(s\) their first and last names are written, 0 address\(es\).*student-purge-search-values\.json is missing, changed or was never written .*are not searched\./);
});

test('45b. an older account combined into a planned student is the same person: what they share is still looked for, and only the older account\'s own records may hold it', async () => {
  await seedWorldWithoutTheKnownLeftover();
  const shared = { firstName: 'Ormsby', lastName: 'Kettleworth', linkedEmail: 'ormsby.kettleworth@student.example.test', sisStudentId: '990055022' };
  await db.doc(`grades/${SECOND}`).update(shared);
  await db.doc('grades/zz-older-3').set({ ...shared, status: 'disabled', mergedInto: SECOND, district: 'another-district' });
  await db.doc('grades/zz-older-3/notes/one').set({ to: shared.linkedEmail });
  // The key only the game's own summary knows.
  await db.doc(`liveChallengeRooms/zz-old-room/playerSummaries/${SECOND}`).set({ playerKey: 'pk-only-the-summary-knew' });
  // An address somebody staying has too is not looked for: their own record holds it.
  await db.doc(`grades/${FIRST}`).update({ googleEmail: 'shared@student.example.test' });
  await db.doc('grades/zz-stays-7').set({ firstName: 'Stays', googleEmail: 'shared@student.example.test', district: 'another-district' });
  const out = path.join(scratch(), 'plan');
  const { sha } = plan(out);
  assert.equal(run([...EXECUTE(sha), '--out', out]).status, 0);
  const clean = run([...VERIFY(sha), '--out', out]);
  assert.equal(clean.status, 0, clean.stdout);
  assert.match(clean.stdout, /1 not searched, because somebody still here has the same/);
  assert.match(clean.stdout, /1 older account\(s\) combined into a deleted student stay, as the plan says; their own records hold that person's details and are not counted\./);
  for (const left of [{ to: shared.linkedEmail }, { number: shared.sisStudentId }, { key: 'pk-only-the-summary-knew' }]) {
    await db.doc('zzLeft/one').set(left);
    assert.equal(verifyLines(run([...VERIFY(sha), '--out', out]).stdout)[3].status, 'FAIL', JSON.stringify(left));
  }
  await db.doc('zzLeft/one').set({ note: 'Ormsby Kettleworth' });
  const named = verifyLines(run([...VERIFY(sha), '--out', out]).stdout);
  assert.deepEqual([named[3].status, named[6].status], ['PASS', 'REVIEW']);
  assert.match(named[6].why, /^1 document/);
  // The planned student's id in the older account's own record is a leftover all the same.
  await db.doc('zzLeft/one').delete();
  await db.doc('grades/zz-older-3/notes/one').set({ was: SECOND });
  assert.equal(verifyLines(run([...VERIFY(sha), '--out', out]).stdout)[3].status, 'FAIL');
});

test('46. the plan counts the accounts outside it that were combined into a planned student, on a line of their own', async () => {
  await seedWorldWithoutTheKnownLeftover();
  const before = plan(path.join(scratch(), 'plan'));
  assert.match(before.stdout, /^Accounts outside this plan that were combined into a planned student: 0\.$/m);
  await db.doc('grades/zz-older-1').set({ firstName: 'Older', status: 'disabled', mergedInto: FIRST, district: 'another-district' });
  await db.doc('grades/zz-older-2').set({ firstName: 'Older', status: 'disabled', mergedInto: 'zz-other-9001', district: 'another-district' });
  await db.doc(`grades/${SECOND}`).update({ mergedInto: FIRST });
  const planned = plan(path.join(scratch(), 'plan'));
  assert.match(planned.stdout, /^Accounts outside this plan that were combined into a planned student: 1\. They stay, still marked as combined; the id of the student they were combined into is taken out of them\.$/m);
});

test('46b. a district number that a student who stays has too: said in the plan, their row stays, and --verify passes', async () => {
  await seedWorldWithoutTheKnownLeftover();
  assert.match(plan(path.join(scratch(), 'plan')).stdout, /^Planned students whose district number or id a student who stays has too: 0\.$/m);
  // The same number, written with the zeros a district file drops.
  await db.doc(`grades/${FIRST}`).update({ sisStudentId: '00990077319' });
  await db.doc('grades/zz-other-9001').set({ sisStudentId: '990077319', district: 'another-district' });
  const target = { classId: CLASS, target: { rows: [{ studentId: 'zz-other-9001', sis: '990077319' }, { sis: '990077319' }] } };
  await db.doc('teamsSyncTargets/zz-shared-number').set(target);
  const out = path.join(scratch(), 'plan');
  const planned = plan(out);
  assert.match(planned.stdout, /^Planned students whose district number or id a student who stays has too: 1\. A TEAMS row or list that holds only that number stays as it is, because it cannot say whose it is\.$/m);
  assert.equal(run([...EXECUTE(planned.sha), '--out', out]).status, 0);
  assert.deepEqual((await db.doc('teamsSyncTargets/zz-shared-number').get()).data(), target);
  const checked = run([...VERIFY(planned.sha), '--out', out]);
  assert.equal(checked.status, 0, checked.stdout);
  assert.match(checked.stdout, /; 1 not searched, because somebody still here has the same/);
});

test('46c. a number the student had before it was corrected: said in the plan, taken out of the log, and what else holds it is for review', async () => {
  await seedWorldWithoutTheKnownLeftover();
  assert.match(plan(path.join(scratch(), 'plan')).stdout, /^Planned students who had another district number before: 0\.$/m);
  await db.doc('adminAuditLog/zz-corrected').set({ action: 'sis_student_id_set', target: FIRST, details: { previous: { sisStudentId: '0880011', exportId: '0880011' }, next: { sisStudentId: '990077319' }, classId: CLASS } });
  const row = { classId: CLASS, target: { rows: [{ sis: '880011' }] } };
  await db.doc('teamsSyncTargets/zz-earlier-number').set(row);
  const out = path.join(scratch(), 'plan');
  const planned = plan(out);
  assert.match(planned.stdout, /^Planned students who had another district number before: 1\. It is taken out of the administrators' log\. A TEAMS row or list that holds only the earlier number stays, because it may be another child's: --verify lists those for you to look at\.$/m);
  assert.equal(run([...EXECUTE(planned.sha), '--out', out]).status, 0);
  assert.ok(!JSON.stringify((await db.doc('adminAuditLog/zz-corrected').get()).data()).includes('880011'));
  assert.deepEqual((await db.doc('teamsSyncTargets/zz-earlier-number').get()).data(), row);
  const checked = run([...VERIFY(planned.sha), '--out', out]);
  const lines = verifyLines(checked.stdout);
  assert.equal(lines[3].status, 'PASS', checked.stdout);
  assert.equal(lines[6].status, 'REVIEW', checked.stdout);
  assert.match(checked.stdout, /1 document\(s\) hold a planned student's name, or a district number they had before, and nothing else of theirs/);
  assert.match(checked.stdout, /and for 1 district number\(s\) they had before \(a match is for review\)/);
});

test('46d. a planned student whose id is the district number of a student who stays: counted in the plan, and that student\'s records are for review, not a FAIL', async () => {
  await seedWorldWithoutTheKnownLeftover();
  assert.match(plan(path.join(scratch(), 'plan')).stdout, /^Planned students whose id is the district number of a student who stays: 0\.$/m);
  await db.doc('grades/zz-other-9001').set({ sisStudentId: FIRST, district: 'another-district' });
  await db.doc('grades/zz-other-9002').set({ sisStudentId: 'zz-number-2', district: 'another-district' });
  const out = path.join(scratch(), 'plan');
  const planned = plan(out);
  assert.match(planned.stdout, /^Planned students whose id is the district number of a student who stays: 1\. That student's records keep it: --verify lists them for you to look at\.$/m);
  assert.match(planned.stdout, /^Planned students whose id differs only in its capitals from that of a student who stays: 0\.$/m);
  assert.equal(run([...EXECUTE(planned.sha), '--out', out]).status, 0);
  const check = (...extra) => run([...VERIFY(planned.sha), '--out', out, ...extra]);
  const found = check();
  assert.deepEqual([found.status, verifyLines(found.stdout)[3].status, verifyLines(found.stdout)[6].status], [1, 'PASS', 'REVIEW'], found.stdout);
  // Their own row, and the TEAMS lists and cells that held the number alone, which the deletion therefore left.
  const { places, idThatIsAnothersNumber: listed } = JSON.parse(fs.readFileSync(path.join(out, 'student-purge-names-to-review.json'), 'utf8'));
  assert.ok(listed.includes('grades/zz-other-9001'));
  assert.ok(listed.every((place) => place === 'grades/zz-other-9001' || /^(teamsSync|districts\/|disciplineStatus\/)/.test(place)), listed.join());
  assert.deepEqual(places, listed);
  assert.match(verifyLines(found.stdout)[6].why, new RegExp(`\\(${listed.length} of them\\) an id that is the district number of a student who stays, in that student's place`));
  assert.equal(check('--reviewed-name-matches', String(listed.length)).status, 0);
  // Under a student whose number it is not, or in a field of ids, it is a FAIL.
  await db.doc('teamsSyncTargets/zz-later').set({ target: { rows: [{ studentId: 'zz-other-9002', sis: FIRST }] } });
  assert.equal(verifyLines(check().stdout)[3].status, 'FAIL');
  await db.doc('teamsSyncTargets/zz-later').set({ target: { rows: [{ studentId: FIRST }] } });
  assert.equal(verifyLines(check().stdout)[3].status, 'FAIL');  // A field of ids that names no owner, and one in the row of the student whose number it is.
  for (const held of [{ recipients: [FIRST] }, { target: { rows: [{ studentId: 'zz-other-9001', notSentStudentIds: [FIRST] }] } }]) {
    await db.doc('teamsSyncTargets/zz-later').set(held);
    assert.equal(verifyLines(check().stdout)[3].status, 'FAIL', JSON.stringify(held));
  }
});

test('47. old games whose rows no record ties to a student: counted in the plan and in --verify, the same, and left as they are', async () => {
  await seedWorldWithoutTheKnownLeftover();
  assert.match(plan(path.join(scratch(), 'plan')).stdout, /^Live Challenge players that could not be tied to a student: 0 player\(s\) in 0 game\(s\)\./m);
  const row = (key) => ({ playerKey: key, alias: 'Quillon V.', rank: 1 });
  await db.doc('liveChallengeRooms/zz-old').set({ classId: CLASS, playerDisplayMode: 'firstLastInitial', recognitions: [{ id: 'steadiest', playerKeys: ['pk-a', 'pk-c'], aliases: ['Quillon V.', 'Quillon V.'] }] });
  await db.doc('liveChallengeRooms/zz-old/players/pk-a').set({ alias: 'Quillon V.' });
  await db.doc('liveChallengeRooms/zz-old/rounds/0').set({ standings: [row('pk-a'), row('pk-b')] });
  await db.doc('liveChallengeRooms/zz-older/standings/current').set({ top: [row('pk-a')] });
  const old = async () => Object.entries(await everything()).filter(([place]) => place.includes('/zz-old'));
  const before = await old();
  const out = path.join(scratch(), 'plan');
  const planned = plan(out);
  assert.match(planned.stdout, /^Live Challenge players that could not be tied to a student: 4 player\(s\) in 2 game\(s\)\. No record says whose they are/m);
  assert.equal(run([...EXECUTE(planned.sha), '--out', out]).status, 0);
  assert.deepEqual(await old(), before);
  assert.match(run([...VERIFY(planned.sha), '--out', out]).stdout, /information: Live Challenge players that could not be tied to a student: 4 player\(s\) in 2 game\(s\) \(at the plan: 4 player\(s\) in 2 game\(s\)\)\./);
});

test('29. --during-closing: refused while open; when the closing runs out nothing more is begun, and --resume finishes it', async () => {
  const before = await seedWorld();
  const open = path.join(scratch(), 'plan');
  const openSha = plan(open).sha;
  const refused = run([...EXECUTE(openSha), '--during-closing', '--out', open]);
  assert.equal(refused.status, 1, refused.stdout + refused.stderr);
  assert.match(refused.stderr, /Stopped before the next step \(--during-closing\): MathMaster is not closed\./);
  assert.deepEqual(await everything(), before, 'nothing was deleted');
  // Before a student is begun, before the records they share, and before each is finished: 2 students make 5 steps.
  for (const [allowed, finished] of [[0, 0], [2, 0], [4, 1]]) {
    /* eslint-disable no-await-in-loop */
    await seedWorld();
    const out = path.join(scratch(), 'plan');
    const { sha } = plan(out);
    const result = await runStudentPurge({
      db, auth, permanentlyDeleteStudents, runInDistrict: (district, work) => withEachDistrict('purge-students-test', async () => [district], () => work())(),
      actor: { uid: 'operator-tool:purge-students', email: 'operator@example.test' }, project: PROJECT, district: CURRENT_DISTRICT_ID, assumeCurrent: true,
      outDir: out, execute: true, plan: sha, operator: 'Made Up Operator', managedExport: 'projects/demo/operations/made-up-export', beforeStep: stepsAllowed(allowed),
    });
    assert.deepEqual([result.outcome, result.finishedStudents, result.failures], ['incomplete', finished, { 'maintenance-closing': 2 - finished }], `${allowed} steps`);
    if (allowed === 0) assert.deepEqual(await everything(), before, 'not one record');
    // Closed for data work, as the tool leaves it: the same command finishes.
    const minutesAgo = (minutes) => new Date(Date.now() - minutes * 60 * 1000);
    await db.doc('platformFlags/maintenance').set({ closed: true, kind: 'data', noticeFrom: minutesAgo(1500), closesAt: minutesAgo(60), reopensAt: minutesAgo(-120), setAt: minutesAgo(1500), confirmedAt: minutesAgo(65) });
    const resumed = run([...EXECUTE(sha), '--resume', '--during-closing', '--out', out]);
    assert.equal(resumed.status, 0, resumed.stdout + resumed.stderr);
    assert.match(resumed.stdout, /DONE: 2 of 2 student\(s\) finished; 0 failed\./);
    /* eslint-enable no-await-in-loop */
  }
});
