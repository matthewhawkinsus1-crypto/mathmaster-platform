// THE FRESH START'S STUDENT PURGE, its wrapper (scripts/lib/studentPurge.mjs),
// against a stand-in that keeps the rule's batch contract (the lead's answers
// of 2026-12-12): dryRun writes nothing and counts; onStudentDone fires once a
// student is fully finished. The rule itself, the real batch function, runs in
// tests/integration/studentPurge/.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import {
  MANAGED_EXPORT_NOTE, STUDENT_PURGE_DRY_RUN_FILE, STUDENT_PURGE_JOURNAL_FILE, STUDENT_PURGE_PLAN_FILE, STUDENT_PURGE_RECEIPT_FILE,
  StudentPurgeRefused, keptRecordsConfirmation, planSha256, runStudentPurge,
} from '../../scripts/lib/studentPurge.mjs';

const DISTRICT = 'made-up-district';
const roster = () => ({
  'stu-1': { firstName: 'Ada', lastName: 'Made-Up', classId: 'alg1-p1', district: DISTRICT },
  'stu-2': { firstName: 'Ben', lastName: 'Made-Up', classId: 'alg1-p1', district: DISTRICT },
  'stu-3': { firstName: 'Cy', lastName: 'Made-Up', classId: 'geo-p2', district: DISTRICT },
  'stu-other': { firstName: 'Di', lastName: 'Elsewhere', classId: 'x', district: 'another-district' },
});
const world = (rows = roster()) => {
  const docs = new Map(Object.entries(rows));
  const db = { collection: (name) => ({ get: async () => ({ docs: name === 'grades' ? [...docs].map(([id, data]) => ({ id, data: () => data })) : [] }) }) };
  const calls = [];
  // The stand-in rule: dryRun counts; otherwise deletes each roster row, then reports the student done.
  const eraseStudents = async ({ studentIds, deleteKeptRecords, dryRun, onStudentDone, failAfter = world.failAfter }) => {
    calls.push({ studentIds: [...studentIds], deleteKeptRecords, dryRun, district: world.district });
    if (dryRun) return { counts: { grades: studentIds.length } };
    let done = 0;
    for (const id of studentIds) {
      if (failAfter !== undefined && done === failAfter) throw new Error('14 UNAVAILABLE');
      docs.delete(id);
      onStudentDone(id, { receipt: `receipt-${id}`, counts: { grades: 1 } });
      done += 1;
    }
    return { counts: { grades: done } };
  };
  const runInDistrict = async (district, work) => {
    world.district = district;
    try {
      return await work();
    } finally {
      world.district = null;
    }
  };
  return { db, docs, calls, eraseStudents, runInDistrict };
};
const newDir = () => path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'student-purge-')), 'out');
const base = (w, extra = {}) => ({ db: w.db, auth: {}, eraseStudents: w.eraseStudents, runInDistrict: w.runInDistrict, project: 'demo-x', district: DISTRICT, ...extra });
const executeArgs = (outDir, sha, extra = {}) => ({ outDir, execute: true, plan: sha, operator: 'Made Up Operator', managedExport: 'projects/demo-x/databases/(default)/operations/made-up', ...extra });

test('the plan: counts only to the caller, the named list in a private new directory, and the rule\'s dry run over the same students', async () => {
  const w = world();
  const outDir = newDir();
  const planned = await runStudentPurge(base(w, { outDir }));
  assert.equal(planned.outcome, 'planned');
  assert.deepEqual(planned.counts, { students: 3, classes: 2 });
  assert.deepEqual(planned.leftOut, { otherDistrict: 1, noDistrict: 0 });
  assert.equal(fs.statSync(outDir).mode & 0o777, 0o700);
  const file = path.join(outDir, STUDENT_PURGE_PLAN_FILE);
  assert.equal(fs.statSync(file).mode & 0o777, 0o600);
  const plan = JSON.parse(fs.readFileSync(file, 'utf8'));
  assert.deepEqual(plan.students.map((row) => [row.studentId, row.name]), [['stu-1', 'Ada Made-Up'], ['stu-2', 'Ben Made-Up'], ['stu-3', 'Cy Made-Up']]);
  const { planSha256: written, ...rest } = plan;
  assert.equal(written, planSha256(rest));
  assert.equal(planned.planSha256, written);
  assert.ok(!JSON.stringify(planned).includes('Made-Up'), 'no name goes back to the screen');
  assert.deepEqual(w.calls, [{ studentIds: ['stu-1', 'stu-2', 'stu-3'], deleteKeptRecords: false, dryRun: true, district: DISTRICT }], 'the dry run, in the named district');
  assert.equal(JSON.parse(fs.readFileSync(path.join(outDir, STUDENT_PURGE_DRY_RUN_FILE), 'utf8')).counts.grades, 3);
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
  assert.deepEqual((await runStudentPurge(base(unstamped, { outDir: newDir() }))).leftOut, { otherDistrict: 0, noDistrict: 1 });
  assert.deepEqual((await runStudentPurge(base(unstamped, { outDir: newDir(), assumeCurrent: true }))).counts, { students: 1, classes: 1 });
});

test('execute: every planned student, in the named district, through the rule; a receipt with counts and no student', async () => {
  const w = world();
  const outDir = newDir();
  const { planSha256: sha } = await runStudentPurge(base(w, { outDir }));
  const done = await runStudentPurge(base(w, executeArgs(outDir, sha)));
  assert.deepEqual([done.outcome, done.finishedStudents, done.planned, done.counts], ['done', 3, 3, { grades: 3 }]);
  assert.deepEqual([...w.docs.keys()], ['stu-other'], 'the other district\'s student is untouched');
  assert.deepEqual(w.calls.at(-1), { studentIds: ['stu-1', 'stu-2', 'stu-3'], deleteKeptRecords: false, dryRun: false, district: DISTRICT });
  const receipt = JSON.parse(fs.readFileSync(path.join(outDir, STUDENT_PURGE_RECEIPT_FILE), 'utf8'));
  assert.deepEqual([receipt.status, receipt.operator, receipt.finishedStudents, receipt.planSha256], ['done', 'Made Up Operator', 3, sha]);
  assert.deepEqual(receipt.managedExport, { asTyped: 'projects/demo-x/databases/(default)/operations/made-up', note: MANAGED_EXPORT_NOTE });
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

test('resume: a cut-off run leaves a journal of who is finished; the same command with --resume never repeats one', async () => {
  const w = world();
  const outDir = newDir();
  const { planSha256: sha } = await runStudentPurge(base(w, { outDir }));
  world.failAfter = 2;
  await assert.rejects(runStudentPurge(base(w, executeArgs(outDir, sha))), /14 UNAVAILABLE/);
  world.failAfter = undefined;
  const journal = JSON.parse(fs.readFileSync(path.join(outDir, STUDENT_PURGE_JOURNAL_FILE), 'utf8'));
  assert.deepEqual(Object.keys(journal.finished), ['stu-1', 'stu-2']);
  assert.deepEqual(journal.finished['stu-1'].receipt, 'receipt-stu-1', 'each deletion\'s own receipt is kept');
  const failed = JSON.parse(fs.readFileSync(path.join(outDir, STUDENT_PURGE_RECEIPT_FILE), 'utf8'));
  assert.deepEqual([failed.status, failed.finishedStudents], ['failed', 2]);
  await assert.rejects(runStudentPurge(base(w, executeArgs(outDir, sha))), /did not finish. Run the same command with --resume/);
  const resumed = await runStudentPurge(base(w, executeArgs(outDir, sha, { resume: true })));
  assert.deepEqual(w.calls.at(-1).studentIds, ['stu-3'], 'only the student not finished');
  assert.deepEqual([resumed.outcome, resumed.finishedStudents], ['done', 3]);
  assert.equal(JSON.parse(fs.readFileSync(path.join(outDir, STUDENT_PURGE_RECEIPT_FILE), 'utf8')).status, 'done');
});

test('without the rule or the district helper, nothing is planned', async () => {
  const w = world();
  await assert.rejects(runStudentPurge({ ...base(w, { outDir: newDir() }), eraseStudents: undefined }), /eraseStudents\) is not in this checkout/);
  await assert.rejects(runStudentPurge({ ...base(w, { outDir: newDir() }), runInDistrict: undefined }), /No district helper/);
});
