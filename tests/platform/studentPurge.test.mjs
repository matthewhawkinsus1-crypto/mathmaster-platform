// THE FRESH START'S STUDENT PURGE, its wrapper (scripts/lib/studentPurge.mjs),
// against a stand-in that keeps the rule's batch contract (fixed by the
// rostering lane on 2026-12-12): dryRun writes nothing and gives totals;
// onStudentDone fires once a student is fully finished; a student's failure is
// on its result and the others go on; a student already gone is "notFound".
// The real batch function runs in tests/integration/studentPurge/.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { CURRENT_DISTRICT_ID } from '../../functions/shared/districtProfileData.mjs';
import {
  MANAGED_EXPORT_KEPT_UNTIL, MANAGED_EXPORT_NOTE, STUDENT_PURGE_DRY_RUN_FILE, STUDENT_PURGE_JOURNAL_FILE, STUDENT_PURGE_PLAN_FILE, STUDENT_PURGE_RECEIPT_FILE,
  StudentPurgeRefused, keptRecordsConfirmation, planSha256, runStudentPurge,
} from '../../scripts/lib/studentPurge.mjs';

const DISTRICT = CURRENT_DISTRICT_ID;
const ACTOR = { uid: 'operator-tool:purge-students', email: 'operator@example.test' };
const roster = () => ({
  'stu-1': { firstName: 'Ada', lastName: 'Made-Up', classId: 'alg1-p1', district: DISTRICT },
  'stu-2': { firstName: 'Ben', lastName: 'Made-Up', classId: 'alg1-p1', district: DISTRICT },
  'stu-3': { firstName: 'Cy', lastName: 'Made-Up', classId: 'geo-p2', district: DISTRICT },
  'stu-other': { firstName: 'Di', lastName: 'Elsewhere', classId: 'x', district: 'another-district' },
});
const world = (rows = roster(), { record = null } = {}) => {
  const docs = new Map(Object.entries(rows));
  const db = {
    collection: (name) => ({
      get: async () => ({ docs: name === 'grades' ? [...docs].map(([id, data]) => ({ id, data: () => data })) : [] }),
      doc: (id) => ({
        get: async () => (name === 'grades'
          ? { exists: docs.has(id), data: () => docs.get(id) }
          : { exists: name === 'districts' && record !== null && id === DISTRICT, data: () => record }),
      }),
    }),
  };
  const calls = [];
  // The stand-in rule, to the contract: dryRun gives totals; otherwise each student is deleted and reported done,
  // a student in `failing` comes back failed (the others go on), a student not on the roster comes back notFound.
  const permanentlyDeleteStudents = async ({ actor, studentIds, deleteKeptRecords, dryRun, onStudentDone, expectedScope }) => {
    calls.push({ studentIds: [...studentIds], deleteKeptRecords, dryRun, district: world.district, actor, expectedScope });
    // The shapes the rule answers with (measured against the real batch): a dry run counts by collection, a run by
    // the deletion's own labels.
    if (dryRun) {
      return {
        results: studentIds.map((studentId) => ({ studentId, status: 'planned', counts: { wouldDelete: { grades: 1 }, wouldRewrite: { assignments: 1 } }, keptRecords: { parentContactLogs: 1 } })),
        totals: { wouldDelete: { grades: studentIds.length }, wouldRewrite: { assignments: studentIds.length }, kept: { parentContactLogs: studentIds.length } },
      };
    }
    const results = [];
    for (const studentId of studentIds) {
      if ((world.failing ?? []).includes(studentId)) { results.push({ studentId, status: 'failed', error: { code: 'unavailable', message: `could not delete ${studentId}` } }); continue; }
      if (!docs.has(studentId)) { results.push({ studentId, status: 'notFound' }); continue; }
      docs.delete(studentId);
      // As the rule does: an error from onStudentDone is kept on the result, and the student is done all the same.
      let onStudentDoneError = null;
      try {
        if ((world.callbackFails ?? []).includes(studentId)) throw new Error('the journal could not be written');
        await onStudentDone?.(studentId, { receipt: `receipt-${studentId}`, counts: { deleted: { grades: 1 } } }); // eslint-disable-line no-await-in-loop
      } catch (error) {
        onStudentDoneError = { message: error.message };
      }
      results.push({ studentId, status: 'done', receipt: `receipt-${studentId}`, counts: { gradesWithSubcollections: 1, assignmentStudentEntries: 1 }, keptRecords: { parentContactLogs: 1 }, ...(onStudentDoneError ? { onStudentDoneError } : {}) });
    }
    const done = results.filter((entry) => entry.status === 'done').length;
    return { results, totals: { deleted: { gradesWithSubcollections: done, assignmentStudentEntries: done }, kept: { parentContactLogs: done } } };
  };
  const runInDistrict = async (district, work) => {
    world.district = district;
    try {
      return await work();
    } finally {
      world.district = null;
    }
  };
  return { db, docs, calls, permanentlyDeleteStudents, runInDistrict };
};
const newDir = () => path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'student-purge-')), 'out');
const base = (w, extra = {}) => ({ db: w.db, auth: {}, permanentlyDeleteStudents: w.permanentlyDeleteStudents, runInDistrict: w.runInDistrict, actor: ACTOR, project: 'demo-x', district: DISTRICT, ...extra });
const executeArgs = (outDir, sha, extra = {}) => ({ outDir, execute: true, plan: sha, operator: 'Made Up Operator', managedExport: 'projects/demo-x/databases/(default)/operations/made-up', ...extra });

test('the plan: counts only to the caller, the named list in a private new directory, and the rule\'s dry run over the same students', async () => {
  const w = world();
  const outDir = newDir();
  const planned = await runStudentPurge(base(w, { outDir }));
  assert.equal(planned.outcome, 'planned');
  assert.deepEqual(planned.counts, { students: 3, classes: 2 });
  assert.deepEqual(planned.leftOut, { otherDistrict: 1, noDistrict: 0, testConnection: 0 });
  assert.equal(fs.statSync(outDir).mode & 0o777, 0o700);
  const file = path.join(outDir, STUDENT_PURGE_PLAN_FILE);
  assert.equal(fs.statSync(file).mode & 0o777, 0o600);
  const plan = JSON.parse(fs.readFileSync(file, 'utf8'));
  assert.deepEqual(plan.students.map((row) => [row.studentId, row.name]), [['stu-1', 'Ada Made-Up'], ['stu-2', 'Ben Made-Up'], ['stu-3', 'Cy Made-Up']]);
  const { planSha256: written, ...rest } = plan;
  assert.equal(written, planSha256(rest));
  assert.equal(planned.planSha256, written);
  assert.ok(!JSON.stringify(planned).includes('Made-Up'), 'no name goes back to the screen');
  assert.deepEqual(w.calls, [{ studentIds: ['stu-1', 'stu-2', 'stu-3'], deleteKeptRecords: false, dryRun: true, district: DISTRICT, actor: ACTOR, expectedScope: { district: DISTRICT, noDistrictIsThisDistrict: false, classId: null } }], 'the dry run, in the named district');
  const dryRunFile = JSON.parse(fs.readFileSync(path.join(outDir, STUDENT_PURGE_DRY_RUN_FILE), 'utf8'));
  assert.deepEqual(dryRunFile.totals, { wouldDelete: { grades: 3 }, wouldRewrite: { assignments: 3 }, kept: { parentContactLogs: 3 } });
  assert.deepEqual(dryRunFile.byStudent['stu-2'], { wouldDelete: { grades: 1 }, wouldRewrite: { assignments: 1 }, kept: { parentContactLogs: 1 } }, 'each student\'s own dry-run counts, for the receipt (KG5)');
  assert.equal(fs.statSync(path.join(outDir, STUDENT_PURGE_DRY_RUN_FILE)).mode & 0o777, 0o600);
  assert.equal(planned.districtRecord, 'none', 'no record yet: said, and the plan goes on');
  assert.equal(w.docs.size, 4, 'nothing deleted');
  await assert.rejects(runStudentPurge(base(w, { outDir })), /is not empty: give a new directory/);
});

test('a class, or a list of ids, narrows the plan; an id not on the roster is refused, unnamed', async () => {
  const w = world();
  assert.deepEqual((await runStudentPurge(base(w, { outDir: newDir(), classId: 'alg1-p1' }))).counts, { students: 2, classes: 1 });
  assert.deepEqual((await runStudentPurge(base(w, { outDir: newDir(), studentIds: ['stu-3'] }))).counts, { students: 1, classes: 1 });
  await assert.rejects(runStudentPurge(base(w, { outDir: newDir(), studentIds: ['stu-3', 'stu-nobody', 'stu-other'] })), (error) => error instanceof StudentPurgeRefused
    && /2 student id\(s\) of the list are not on this district's roster/.test(error.message) && !/stu-nobody/.test(error.message));
  // Records that carry no district yet: only with the current district assumed.
  const unstamped = world({ 'stu-9': { firstName: 'Ed', classId: 'c' } });
  assert.deepEqual((await runStudentPurge(base(unstamped, { outDir: newDir() }))).leftOut, { otherDistrict: 0, noDistrict: 1, testConnection: 0 });
  assert.deepEqual((await runStudentPurge(base(unstamped, { outDir: newDir(), assumeCurrent: true }))).counts, { students: 1, classes: 1 });
});

test('execute: every planned student, in the named district, through the rule; a receipt with counts and no student', async () => {
  const w = world();
  const outDir = newDir();
  const { planSha256: sha } = await runStudentPurge(base(w, { outDir }));
  const done = await runStudentPurge(base(w, executeArgs(outDir, sha)));
  assert.deepEqual([done.outcome, done.finishedStudents, done.planned, done.failedStudents, done.totals], ['done', 3, 3, 0, { deleted: { gradesWithSubcollections: 3, assignmentStudentEntries: 3 }, kept: { parentContactLogs: 3 } }]);
  assert.deepEqual([...w.docs.keys()], ['stu-other'], 'the other district\'s student is untouched');
  assert.deepEqual(w.calls.at(-1), { studentIds: ['stu-1', 'stu-2', 'stu-3'], deleteKeptRecords: false, dryRun: false, district: DISTRICT, actor: ACTOR, expectedScope: { district: DISTRICT, noDistrictIsThisDistrict: false, classId: null } });
  const receipt = JSON.parse(fs.readFileSync(path.join(outDir, STUDENT_PURGE_RECEIPT_FILE), 'utf8'));
  assert.deepEqual([receipt.status, receipt.operator, receipt.finishedStudents, receipt.planSha256], ['done', 'Made Up Operator', 3, sha]);
  assert.deepEqual(receipt.managedExport, { asTyped: 'projects/demo-x/databases/(default)/operations/made-up', keptUntil: '2027-06-30', note: MANAGED_EXPORT_NOTE });
  assert.equal(MANAGED_EXPORT_KEPT_UNTIL, '2027-06-30', 'the owner\'s decision of 2026-12-12');
  assert.equal(receipt.journalNotWritten, 0);
  assert.match(MANAGED_EXPORT_NOTE, /cannot check Google's managed export/);
  assert.ok(!/stu-|Made-Up/.test(JSON.stringify(receipt)), 'no student in the receipt');
  assert.equal(fs.existsSync(path.join(outDir, STUDENT_PURGE_JOURNAL_FILE)), false, 'a finished purge leaves no journal');
  await assert.rejects(runStudentPurge(base(w, executeArgs(outDir, sha))), /already holds a receipt/);
});

test('every refusal comes before the first deletion', async () => {
  const w = world();
  const outDir = newDir();
  const { planSha256: sha } = await runStudentPurge(base(w, { outDir }));
  const planFile = path.join(outDir, STUDENT_PURGE_PLAN_FILE);
  const original = fs.readFileSync(planFile, 'utf8');
  const cases = [
    [executeArgs(outDir, null), /--execute needs --plan/],
    [executeArgs(outDir, sha, { operator: '' }), /--operator/],
    [executeArgs(outDir, sha, { managedExport: '  ' }), /--managed-export/],
    [executeArgs(outDir, '0'.repeat(64)), /is not the plan --plan was printed for/],
    [executeArgs(outDir, sha, { classId: 'alg1-p1' }), /another scope/],
    [executeArgs(outDir, sha, { deleteKeptRecords: true }), /--delete-kept-records is not as the plan was made/],
    [executeArgs(outDir, sha, { resume: true }), /--resume needs the journal/],
  ];
  for (const [args, expected] of cases) await assert.rejects(runStudentPurge(base(w, args)), expected); // eslint-disable-line no-await-in-loop
  await assert.rejects(runStudentPurge(base(w, { ...executeArgs(outDir, sha), project: 'demo-y' })), /The plan is for project demo-x/);
  // The plan file changed: a student taken out (sha resealed), or a second "students" key a person would read first.
  const edited = JSON.parse(original);
  edited.students = edited.students.slice(1);
  const { planSha256: _old, ...rest } = edited;
  fs.writeFileSync(planFile, `${JSON.stringify({ ...rest, planSha256: planSha256(rest) }, null, 2)}\n`);
  await assert.rejects(runStudentPurge(base(w, executeArgs(outDir, sha))), /is not the plan --plan was printed for/);
  fs.writeFileSync(planFile, original.replace('{\n', '{\n  "students": [],\n'));
  await assert.rejects(runStudentPurge(base(w, executeArgs(outDir, sha))), /not exactly as it was written/);
  fs.writeFileSync(planFile, original);
  // The roster moved on: a student enrolled after the plan.
  w.docs.set('stu-4', { firstName: 'Flo', classId: 'alg1-p1', district: DISTRICT });
  await assert.rejects(runStudentPurge(base(w, executeArgs(outDir, sha))), /1 student\(s\) not in the plan, 0 planned student\(s\) no longer on it/);
  w.docs.delete('stu-4');
  assert.deepEqual(w.calls.filter((call) => !call.dryRun), [], 'nothing was ever deleted');
  assert.equal(w.docs.size, 4);
});

test('kept records: kept unless asked, and asked only with the batch\'s own typed confirmation', async () => {
  const w = world();
  const outDir = newDir();
  const { planSha256: sha } = await runStudentPurge(base(w, { outDir, deleteKeptRecords: true }));
  assert.equal(w.calls[0].deleteKeptRecords, true, 'the dry run counts them too');
  assert.equal(keptRecordsConfirmation(3), 'DELETE KEPT RECORDS OF 3 STUDENTS');
  await assert.rejects(runStudentPurge(base(w, executeArgs(outDir, sha, { deleteKeptRecords: true, keptRecordsTyped: 'DELETE KEPT RECORDS OF 2 STUDENTS' }))), /typed exactly/);
  const done = await runStudentPurge(base(w, executeArgs(outDir, sha, { deleteKeptRecords: true, keptRecordsTyped: keptRecordsConfirmation(3) })));
  assert.equal(done.outcome, 'done');
  assert.equal(w.calls.at(-1).deleteKeptRecords, true);
});

test('resume: a student that failed is left on the journal unfinished; the same command with --resume retries only it, never a finished one', async () => {
  const w = world();
  const outDir = newDir();
  const { planSha256: sha } = await runStudentPurge(base(w, { outDir }));
  world.failing = ['stu-2'];
  const first = await runStudentPurge(base(w, executeArgs(outDir, sha)));
  world.failing = undefined;
  assert.deepEqual([first.outcome, first.finishedStudents, first.failedStudents, first.failures], ['incomplete', 2, 1, { unavailable: 1 }]);
  const journal = JSON.parse(fs.readFileSync(path.join(outDir, STUDENT_PURGE_JOURNAL_FILE), 'utf8'));
  assert.deepEqual(Object.keys(journal.finished).sort(), ['stu-1', 'stu-3']);
  assert.equal(journal.finished['stu-1'].receipt, 'receipt-stu-1', 'each deletion\'s own receipt is kept');
  const receipt = JSON.parse(fs.readFileSync(path.join(outDir, STUDENT_PURGE_RECEIPT_FILE), 'utf8'));
  assert.deepEqual([receipt.status, receipt.finishedStudents, receipt.failedStudents, receipt.failures], ['incomplete', 2, 1, { unavailable: 1 }]);
  assert.ok(!/stu-/.test(JSON.stringify(receipt)), 'a failure\'s message (which may name a student) is not kept, only its code');
  // KG1 (the break rehearsal): the refusal says what the runbook says: again, WITH --resume, and only the unfinished go.
  await assert.rejects(runStudentPurge(base(w, executeArgs(outDir, sha))), /Run the same command again WITH --resume: it sends only the students not finished \(1 of 3\), never a finished one\./);
  const resumed = await runStudentPurge(base(w, executeArgs(outDir, sha, { resume: true })));
  assert.deepEqual(w.calls.at(-1).studentIds, ['stu-2'], 'only the student not finished');
  assert.deepEqual([resumed.outcome, resumed.finishedStudents], ['done', 3]);
  assert.equal(JSON.parse(fs.readFileSync(path.join(outDir, STUDENT_PURGE_RECEIPT_FILE), 'utf8')).status, 'done');
});

test('a student the rule finished whose journal entry could not be written is finished all the same, from the rule\'s answer, and counted', async () => {
  const w = world();
  const outDir = newDir();
  const { planSha256: sha } = await runStudentPurge(base(w, { outDir }));
  world.callbackFails = ['stu-2'];
  const done = await runStudentPurge(base(w, executeArgs(outDir, sha)));
  world.callbackFails = undefined;
  assert.deepEqual([done.outcome, done.finishedStudents, done.failedStudents], ['done', 3, 0]);
  const receipt = JSON.parse(fs.readFileSync(path.join(outDir, STUDENT_PURGE_RECEIPT_FILE), 'utf8'));
  assert.deepEqual([receipt.status, receipt.finishedStudents, receipt.journalNotWritten], ['done', 3, 1]);
});

test('--checkout-vouched-by: recorded in the plan under its sha256, required again at the run, written in the receipt', async () => {
  const w = world();
  const outDir = newDir();
  const planned = await runStudentPurge(base(w, { outDir, checkoutVouchedBy: 'live-project-x' }));
  assert.equal(planned.checkoutVouchedBy, 'live-project-x');
  const written = JSON.parse(fs.readFileSync(path.join(outDir, STUDENT_PURGE_PLAN_FILE), 'utf8'));
  assert.equal(written.checkoutVouchedBy, 'live-project-x', 'in the plan, under its sha256');
  const plain = await runStudentPurge(base(w, { outDir: newDir() }));
  assert.notEqual(plain.planSha256, planned.planSha256, 'a plan without it is another plan');
  for (const other of [null, 'another-project-y']) {
    await assert.rejects(runStudentPurge(base(w, executeArgs(outDir, planned.planSha256, { checkoutVouchedBy: other }))), /--checkout-vouched-by is not as the plan was made \(the plan: live-project-x\)/);
  }
  assert.equal(w.calls.filter((call) => !call.dryRun).length, 0, 'nothing was deleted');
  await runStudentPurge(base(w, executeArgs(outDir, planned.planSha256, { checkoutVouchedBy: 'live-project-x' })));
  assert.equal(JSON.parse(fs.readFileSync(path.join(outDir, STUDENT_PURGE_RECEIPT_FILE), 'utf8')).checkoutVouchedBy, 'live-project-x');
  // A plan made without it refuses a run that adds it.
  const plainDir = newDir();
  const w2 = world();
  const { planSha256 } = await runStudentPurge(base(w2, { outDir: plainDir }));
  await assert.rejects(runStudentPurge(base(w2, executeArgs(plainDir, planSha256, { checkoutVouchedBy: 'live-project-x' }))), /the plan: none/);
});

test('KG5 (the break rehearsal): after a stop and --resume the receipt adds up every run, and gives the dry run\'s counts, in its names, for the students finished', async () => {
  const w = world();
  const outDir = newDir();
  const { planSha256: sha, dryRun } = await runStudentPurge(base(w, { outDir }));
  world.failing = ['stu-2'];
  await runStudentPurge(base(w, executeArgs(outDir, sha)));
  world.failing = undefined;
  // Part-way: the dry run's counts for the two students finished so far.
  const partWay = JSON.parse(fs.readFileSync(path.join(outDir, STUDENT_PURGE_RECEIPT_FILE), 'utf8'));
  assert.deepEqual(partWay.asPlanned, { wouldDelete: { grades: 2 }, wouldRewrite: { assignments: 2 }, kept: { parentContactLogs: 2 } });
  await runStudentPurge(base(w, executeArgs(outDir, sha, { resume: true })));
  const receipt = JSON.parse(fs.readFileSync(path.join(outDir, STUDENT_PURGE_RECEIPT_FILE), 'utf8'));
  assert.equal(receipt.runs, 2, 'two runs');
  assert.deepEqual(receipt.totals, { deleted: { gradesWithSubcollections: 3, assignmentStudentEntries: 3 }, kept: { parentContactLogs: 3 } }, 'every run\'s counts, added up (the rule\'s labels)');
  assert.deepEqual(receipt.asPlanned, dryRun, 'every student finished: the receipt equals the plan\'s dry run, literally, in its names');
  // A dry-run file that is not this plan's is not used: the receipt says it has none.
  const w2 = world();
  const other = newDir();
  const { planSha256 } = await runStudentPurge(base(w2, { outDir: other }));
  const dryFile = path.join(other, STUDENT_PURGE_DRY_RUN_FILE);
  fs.writeFileSync(dryFile, JSON.stringify({ ...JSON.parse(fs.readFileSync(dryFile, 'utf8')), planSha256: 'f'.repeat(64) }));
  await runStudentPurge(base(w2, executeArgs(other, planSha256)));
  assert.equal(JSON.parse(fs.readFileSync(path.join(other, STUDENT_PURGE_RECEIPT_FILE), 'utf8')).asPlanned, null);
});

test('the audit\'s P1: a planned student gone from the roster is refused on a first run, sent to the rule on --resume; one added is refused on both', async () => {
  const w = world();
  const outDir = newDir();
  const { planSha256: sha } = await runStudentPurge(base(w, { outDir }));
  w.docs.delete('stu-2');
  await assert.rejects(runStudentPurge(base(w, executeArgs(outDir, sha))), /1 planned student\(s\) no longer on it/, 'a first run: gone some other way, make a new plan');
  assert.equal(w.calls.filter((call) => !call.dryRun).length, 0);
  // A run killed after the rule finished stu-2 and before the journal said so: the journal exists, stu-2 is gone.
  fs.writeFileSync(path.join(outDir, STUDENT_PURGE_JOURNAL_FILE), JSON.stringify({ planSha256: sha, startedAt: '2026-12-13T00:00:00.000Z', finished: {}, runs: [] }));
  w.docs.set('stu-late', { firstName: 'Late', lastName: 'Made-Up', classId: 'alg1-p1', district: DISTRICT });
  await assert.rejects(runStudentPurge(base(w, executeArgs(outDir, sha, { resume: true }))), /1 student\(s\) not in the plan, 1 planned student\(s\) no longer on it/, 'added: refused, on --resume too');
  w.docs.delete('stu-late');
  // A student the journal calls finished whose roster row is there again (restored by someone): refused.
  fs.writeFileSync(path.join(outDir, STUDENT_PURGE_JOURNAL_FILE), JSON.stringify({ planSha256: sha, startedAt: '2026-12-13T00:00:00.000Z', finished: { 'stu-1': { receipt: 'r' } }, runs: [] }));
  await assert.rejects(runStudentPurge(base(w, executeArgs(outDir, sha, { resume: true }))), /1 student\(s\) not in the plan/, 'a finished student back on the roster is refused');
  fs.writeFileSync(path.join(outDir, STUDENT_PURGE_JOURNAL_FILE), JSON.stringify({ planSha256: sha, startedAt: '2026-12-13T00:00:00.000Z', finished: {}, runs: [] }));
  const resumed = await runStudentPurge(base(w, executeArgs(outDir, sha, { resume: true })));
  assert.deepEqual(w.calls.at(-1).studentIds, ['stu-1', 'stu-2', 'stu-3'], 'the gone student is sent to the rule');
  assert.deepEqual([resumed.outcome, resumed.finishedStudents], ['done', 3]);
  assert.equal(JSON.parse(fs.readFileSync(path.join(outDir, STUDENT_PURGE_RECEIPT_FILE), 'utf8')).notFound, 1, 'recorded as finished: notFound');
});

test('the break rehearsal\'s KG19 and KG18: a plan that lists its students resumes after progress; the refusal counts only the unfinished; another list is refused', async () => {
  const w = world();
  const outDir = newDir();
  const list = ['stu-3', 'stu-1', 'stu-2'];
  const { planSha256: sha } = await runStudentPurge(base(w, { outDir, studentIds: list }));
  // Killed after the rule finished stu-1 and stu-2; the journal says stu-1 only.
  w.docs.delete('stu-1');
  w.docs.delete('stu-2');
  fs.writeFileSync(path.join(outDir, STUDENT_PURGE_JOURNAL_FILE), JSON.stringify({ planSha256: sha, startedAt: '2026-12-13T00:00:00.000Z', finished: { 'stu-1': { receipt: 'r' } }, runs: [] }));
  await assert.rejects(runStudentPurge(base(w, executeArgs(outDir, sha, { studentIds: list }))), /not finished \(1 of 3; 1 more no longer on the roster, which the rule will answer as already gone/);
  await assert.rejects(runStudentPurge(base(w, executeArgs(outDir, sha, { studentIds: ['stu-3', 'stu-1'], resume: true }))), /--students-file is not the list the plan was made from/);
  await assert.rejects(runStudentPurge(base(w, executeArgs(outDir, sha, { studentIds: [...list, 'stu-9'], resume: true }))), /--students-file is not the list the plan was made from/);
  assert.equal(w.calls.filter((call) => !call.dryRun).length, 0, 'nothing sent before the run');
  const resumed = await runStudentPurge(base(w, executeArgs(outDir, sha, { studentIds: list, resume: true })));
  assert.deepEqual(w.calls.at(-1).studentIds, ['stu-2', 'stu-3'], 'the finished one is not sent again; the gone one goes to the rule');
  assert.deepEqual([resumed.outcome, resumed.finishedStudents], ['done', 3]);
  // A plan still refuses a list naming a student not on the roster.
  w.docs.set('stu-3', { firstName: 'Cy', lastName: 'Made-Up', classId: 'geo-p2', district: DISTRICT });
  await assert.rejects(runStudentPurge(base(w, { outDir: newDir(), studentIds: ['stu-3', 'stu-1'] })), /1 student id\(s\) of the list are not on this district's roster/);
});

test('the audit\'s P1b: a planned student who moved out of the scope (another district, another class, off a list) is refused, first run and --resume alike, nothing sent', async () => {
  const journalOf = (sha, finished = {}) => JSON.stringify({ planSha256: sha, startedAt: '2026-12-13T00:00:00.000Z', finished, runs: [] });
  // District scope: stu-1 finished, stu-2 moved to another district (row still there).
  for (const [label, scopeArgs, move] of [
    ['district', {}, (w) => w.docs.set('stu-2', { ...w.docs.get('stu-2'), district: 'another-district' })],
    ['class', { classId: 'alg1-p1' }, (w) => w.docs.set('stu-2', { ...w.docs.get('stu-2'), classId: 'alg1-p9' })],
    ['list', { studentIds: ['stu-1', 'stu-2', 'stu-3'] }, (w) => w.docs.set('stu-2', { ...w.docs.get('stu-2'), district: 'another-district' })],
  ]) {
    const w = world();
    const outDir = newDir();
    const { planSha256: sha } = await runStudentPurge(base(w, { outDir, ...scopeArgs })); // eslint-disable-line no-await-in-loop
    w.docs.delete('stu-1');
    move(w);
    fs.writeFileSync(path.join(outDir, STUDENT_PURGE_JOURNAL_FILE), journalOf(sha, { 'stu-1': { receipt: 'r' } }));
    for (const resume of [true, false]) {
      // eslint-disable-next-line no-await-in-loop
      await assert.rejects(runStudentPurge(base(w, executeArgs(outDir, sha, { ...scopeArgs, resume }))), /1 planned student\(s\) moved since the plan: their roster record is there, outside this plan's scope/, `${label}, resume ${resume}`);
    }
    // A first run (no journal) too.
    fs.rmSync(path.join(outDir, STUDENT_PURGE_JOURNAL_FILE));
    await assert.rejects(runStudentPurge(base(w, executeArgs(outDir, sha, scopeArgs))), /moved since the plan/, `${label}, first run`); // eslint-disable-line no-await-in-loop
    assert.equal(w.calls.filter((call) => !call.dryRun).length, 0, `${label}: nothing sent to the rule`);
    assert.ok(w.docs.has('stu-2'), `${label}: the moved student is there`);
  }
});

test('the audit\'s P1b, second line: the plan\'s scope goes to the rule with every call', async () => {
  const w = world();
  const outDir = newDir();
  const { planSha256: sha } = await runStudentPurge(base(w, { outDir, classId: 'alg1-p1', assumeCurrent: true }));
  await runStudentPurge(base(w, executeArgs(outDir, sha, { classId: 'alg1-p1', assumeCurrent: true })));
  assert.deepEqual(w.calls.map((call) => call.expectedScope), [
    { district: DISTRICT, noDistrictIsThisDistrict: true, classId: 'alg1-p1' },
    { district: DISTRICT, noDistrictIsThisDistrict: true, classId: 'alg1-p1' },
  ]);
});

test('the audit\'s P2: grades/test_connection is not a student: left out and counted, as every roster reader does', async () => {
  const w = world({ ...roster(), test_connection: { ok: true } });
  const planned = await runStudentPurge(base(w, { outDir: newDir(), assumeCurrent: true }));
  assert.equal(planned.counts.students, 3, 'not planned');
  assert.equal(planned.leftOut.testConnection, 1, 'counted');
  assert.ok(!w.calls[0].studentIds.includes('test_connection'), 'never sent to the rule');
});

test('the audit\'s P2: a plan whose dry run fails leaves --out as it found it, so the same command can be run again', async () => {
  const w = world();
  const outDir = newDir();
  const original = w.permanentlyDeleteStudents;
  w.permanentlyDeleteStudents = async () => { throw new Error('not a student account'); };
  await assert.rejects(runStudentPurge({ ...base(w, { outDir }), permanentlyDeleteStudents: w.permanentlyDeleteStudents }), /not a student account/);
  assert.equal(fs.existsSync(outDir), false, 'the directory it made is gone, the plan with it');
  const again = await runStudentPurge({ ...base(w, { outDir }), permanentlyDeleteStudents: original });
  assert.equal(again.outcome, 'planned', 'the same --out, again');
  // A directory that was there (empty) before the plan stays, empty.
  const existing = newDir();
  fs.mkdirSync(existing, { mode: 0o700 });
  await assert.rejects(runStudentPurge({ ...base(w, { outDir: existing }), permanentlyDeleteStudents: w.permanentlyDeleteStudents }), /not a student account/);
  assert.deepEqual(fs.readdirSync(existing), [], 'what it wrote there is gone');
});

test('a student already gone comes back notFound: counted, recorded, and not sent again', async () => {
  const w = world();
  const outDir = newDir();
  const { planSha256: sha } = await runStudentPurge(base(w, { outDir }));
  // Gone between the check and the rule's run (the stand-in reads its own map): the rule says notFound.
  const original = w.permanentlyDeleteStudents;
  w.permanentlyDeleteStudents = async (args) => { w.docs.delete('stu-3'); return original(args); };
  const done = await runStudentPurge({ ...base(w, executeArgs(outDir, sha)), permanentlyDeleteStudents: w.permanentlyDeleteStudents });
  assert.deepEqual([done.outcome, done.finishedStudents], ['done', 3]);
  const receipt = JSON.parse(fs.readFileSync(path.join(outDir, STUDENT_PURGE_RECEIPT_FILE), 'utf8'));
  assert.equal(receipt.notFound, 1);
  // The dry run's counts are given only for students the rule finished: one already gone is not claimed (KG5).
  assert.deepEqual(receipt.asPlanned, { wouldDelete: { grades: 2 }, wouldRewrite: { assignments: 2 }, kept: { parentContactLogs: 2 } });
});

test('the rule rejecting bad input (before it writes anything) leaves a receipt that says failed, and the error goes on', async () => {
  const w = world();
  const outDir = newDir();
  const { planSha256: sha } = await runStudentPurge(base(w, { outDir }));
  w.permanentlyDeleteStudents = async ({ dryRun }) => { if (!dryRun) throw new Error('a malformed student id'); return { results: [], totals: {} }; };
  await assert.rejects(runStudentPurge({ ...base(w, executeArgs(outDir, sha)), permanentlyDeleteStudents: w.permanentlyDeleteStudents }), /a malformed student id/);
  const receipt = JSON.parse(fs.readFileSync(path.join(outDir, STUDENT_PURGE_RECEIPT_FILE), 'utf8'));
  assert.deepEqual([receipt.status, receipt.finishedStudents], ['failed', 0]);
});

test('the district: in the program\'s own list; its record, if there is one, active', async () => {
  await assert.rejects(runStudentPurge(base(world(), { outDir: newDir(), district: 'made-up-unknown-district' })), /is not a district in the program's own list/);
  await assert.rejects(runStudentPurge(base(world(roster(), { record: { status: 'ended' } }), { outDir: newDir() })), /says "ended", not "active"/);
  assert.equal((await runStudentPurge(base(world(roster(), { record: { status: 'active' } }), { outDir: newDir() }))).districtRecord, 'active');
});

test('without the rule, the district helper or an actor, nothing is planned', async () => {
  const w = world();
  await assert.rejects(runStudentPurge({ ...base(w, { outDir: newDir() }), permanentlyDeleteStudents: undefined }), /permanentlyDeleteStudents\) is not in this checkout/);
  await assert.rejects(runStudentPurge({ ...base(w, { outDir: newDir() }), runInDistrict: undefined }), /No district helper/);
  await assert.rejects(runStudentPurge({ ...base(w, { outDir: newDir() }), actor: { uid: 'x' } }), /No actor/);
});
