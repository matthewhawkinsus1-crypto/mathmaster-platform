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
import { createHash } from 'node:crypto';

import { CURRENT_DISTRICT_ID } from '../../functions/shared/districtProfileData.mjs';
import {
  MANAGED_EXPORT_KEPT_UNTIL, MANAGED_EXPORT_NOTE, STUDENT_PURGE_DRY_RUN_FILE, STUDENT_PURGE_JOURNAL_FILE, STUDENT_PURGE_PLAN_FILE, STUDENT_PURGE_RECEIPT_FILE,
  StudentPurgeRefused, VERIFY, assumeCurrentCheck, checkedAgainstLine, collectionsThePlanWrites, keptRecordsConfirmation, planSha256, planSignInAccountsLine, runSignInAccountsLine,
  runStudentPurge, verifyStudentPurge, verifySignInAccountsInfo,
} from '../../scripts/lib/studentPurge.mjs';

const DISTRICT = CURRENT_DISTRICT_ID;
const ACTOR = { uid: 'operator-tool:purge-students', email: 'operator@example.test' };
/** The plan's scope as the rule is handed it: with each planned row's create time, as the stand-in gives them (P1c). */
const CREATED = { 'stu-1': '1765400000.000120000', 'stu-2': '1765400001.000120000', 'stu-3': '1765400002.000120000' };
const scopeOf = (ids, extra = {}) => ({ district: DISTRICT, noDistrictIsThisDistrict: false, classId: null, rowCreateTimes: Object.fromEntries(ids.map((id) => [id, CREATED[id]])), ...extra });
const roster = () => ({
  'stu-1': { firstName: 'Ada', lastName: 'Made-Up', classId: 'alg1-p1', district: DISTRICT },
  'stu-2': { firstName: 'Ben', lastName: 'Made-Up', classId: 'alg1-p1', district: DISTRICT },
  'stu-3': { firstName: 'Cy', lastName: 'Made-Up', classId: 'geo-p2', district: DISTRICT },
  'stu-other': { firstName: 'Di', lastName: 'Elsewhere', classId: 'x', district: 'another-district' },
});
const world = (rows = roster(), { record = null, otherRecords = [] } = {}) => {
  const docs = new Map(Object.entries(rows));
  // The top-level collections and their sizes, as count queries give them (the plan records them; --verify compares).
  const extra = new Map(Object.entries({ classes: 4, assignments: 6 }));
  // Each roster row's create time, as the Admin SDK gives it (P1c): re-creating a row gives it a new one.
  const created = new Map([...docs.keys()].map((id, index) => [id, { seconds: 1765400000 + index, nanoseconds: 120000 }]));
  const createTimeFor = (id) => { if (!created.has(id)) created.set(id, { seconds: 1765500000 + created.size, nanoseconds: 450000 }); return created.get(id); };
  // The classes' own records (Q3): { [classId]: { district } }.
  const classes = new Map();
  // Each collection's documents, as a field-less read gives them: ids and last update times (a version bumps them).
  const versions = new Map();
  const documentsOf = (name) => (name === 'grades'
    ? [...docs.keys()].map((id) => ({ id, updateTime: { toMillis: () => versions.get(`grades/${id}`) ?? 1 } }))
    : Array.from({ length: extra.get(name) ?? 0 }, (_, index) => ({ id: `${name}-${index}`, updateTime: { toMillis: () => versions.get(`${name}/${name}-${index}`) ?? 1 } })));
  // The audit entries the stand-in rule writes, one per student finished, by target: their deletedAuthUsers, as the
  // rule's entry records it (functions/accountsFunctions.js, "student_permanently_deleted").
  const audits = new Map();
  const db = {
    listCollections: async () => ['grades', ...extra.keys()].map((id) => ({ id, count: () => ({ get: async () => ({ data: () => ({ count: id === 'grades' ? docs.size : extra.get(id) }) }) }) })),
    collection: (name) => ({
      where: (field, op, target) => ({
        where: () => ({
          limit: () => ({
            get: async () => {
              if (name !== 'adminAuditLog' || field !== 'target' || !audits.has(target)) return { empty: true, docs: [] };
              return { empty: false, docs: [{ data: () => ({ action: 'student_permanently_deleted', target, details: { deletedAuthUsers: audits.get(target) } }) }] };
            },
          }),
        }),
      }),
      select: () => ({ get: async () => { const listed = documentsOf(name); return { docs: listed, size: listed.length }; } }),
      get: async () => ({ docs: name === 'grades' ? [...docs].map(([id, data]) => ({ id, data: () => data, createTime: createTimeFor(id) })) : [] }),
      // The district records' ids, as listDocuments gives them: this district's when it has a record, and any other's.
      listDocuments: async () => (name === 'districts' ? [...(record !== null ? [DISTRICT] : []), ...otherRecords].map((id) => ({ id })) : []),
      doc: (id) => ({
        get: async () => {
          if (name === 'grades') return { exists: docs.has(id), data: () => docs.get(id), createTime: docs.has(id) ? createTimeFor(id) : undefined };
          if (name === 'classes') return { exists: classes.has(id), data: () => classes.get(id) };
          return { exists: name === 'districts' && record !== null && id === DISTRICT, data: () => record };
        },
      }),
    }),
  };
  const calls = [];
  // Each student's sign-in accounts, as the rule counts them (deletedAuthUsers): stu-1 has a Google account linked to
  // them beside their ID-and-PIN account. world.noAccountCounts gives answers without them (a rule that did not say).
  const accountsOf = (studentId) => (world.noAccountCounts ? {} : { deletedAuthUsers: studentId === 'stu-1' ? 2 : 1 });
  // The stand-in rule, to the contract: dryRun gives totals; otherwise each student is deleted and reported done,
  // a student in `failing` comes back failed (the others go on), a student not on the roster comes back notFound.
  const permanentlyDeleteStudents = async ({ actor, studentIds, deleteKeptRecords, dryRun, onStudentDone, expectedScope }) => {
    calls.push({ studentIds: [...studentIds], deleteKeptRecords, dryRun, district: world.district, actor, expectedScope });
    // The shapes the rule answers with (measured against the real batch): a dry run counts by collection, a run by
    // the deletion's own labels.
    if (dryRun) {
      return {
        results: studentIds.map((studentId) => ({ studentId, status: 'planned', counts: { wouldDelete: { grades: 1 }, wouldRewrite: { assignments: 1 } }, keptRecords: { parentContactLogs: 1 }, ...accountsOf(studentId) })),
        totals: { wouldDelete: { grades: studentIds.length }, wouldRewrite: { assignments: studentIds.length }, kept: { parentContactLogs: studentIds.length } },
        // The batch's own, beside totals: each document once (one shared assignment rewritten for every student).
        byCollection: { deleted: { grades: studentIds.filter((id) => docs.has(id)).length }, rewritten: { assignments: studentIds.some((id) => docs.has(id)) ? 1 : 0 } },
      };
    }
    const results = [];
    for (const studentId of studentIds) {
      if ((world.failing ?? []).includes(studentId)) { results.push({ studentId, status: 'failed', error: { code: 'unavailable', message: `could not delete ${studentId}` } }); continue; }
      if (!docs.has(studentId)) { results.push({ studentId, status: 'notFound' }); continue; }
      docs.delete(studentId);
      // One audit entry per deletion, as the rule writes it: a second run finds it and writes none.
      if (!audits.has(`deleted-student:receipt-${studentId}`)) audits.set(`deleted-student:receipt-${studentId}`, accountsOf(studentId).deletedAuthUsers ?? null);
      // As the rule does: an error from onStudentDone is kept on the result, and the student is done all the same.
      let onStudentDoneError = null;
      try {
        if ((world.callbackFails ?? []).includes(studentId)) throw new Error('the journal could not be written');
        await onStudentDone?.(studentId, { receipt: `receipt-${studentId}`, counts: { deleted: { grades: 1 } } }); // eslint-disable-line no-await-in-loop
      } catch (error) {
        onStudentDoneError = { message: error.message };
      }
      results.push({ studentId, status: 'done', receipt: `receipt-${studentId}`, counts: { gradesWithSubcollections: 1, assignmentStudentEntries: 1 }, keptRecords: { parentContactLogs: 1 }, ...accountsOf(studentId), ...(onStudentDoneError ? { onStudentDoneError } : {}) });
    }
    const done = results.filter((entry) => entry.status === 'done').length;
    return {
      results, totals: { deleted: { gradesWithSubcollections: done, assignmentStudentEntries: done }, kept: { parentContactLogs: done } },
      byCollection: { deleted: { grades: done }, rewritten: { assignments: done ? 1 : 0 } },
    };
  };
  const runInDistrict = async (district, work) => {
    world.district = district;
    try {
      return await work();
    } finally {
      world.district = null;
    }
  };
  return { db, docs, extra, versions, created, classes, calls, audits, permanentlyDeleteStudents, runInDistrict };
};
const newDir = () => path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'student-purge-')), 'out');
const base = (w, extra = {}) => ({ db: w.db, auth: { listUsers: async () => ({ users: [] }) }, permanentlyDeleteStudents: w.permanentlyDeleteStudents, runInDistrict: w.runInDistrict, actor: ACTOR, project: 'demo-x', district: DISTRICT, ...extra });
const executeArgs = (outDir, sha, extra = {}) => ({ outDir, execute: true, plan: sha, operator: 'Made Up Operator', managedExport: 'projects/demo-x/databases/(default)/operations/made-up', ...extra });

test('the plan: counts only to the caller, the named list in a private new directory, and the rule\'s dry run over the same students', async () => {
  const w = world();
  const outDir = newDir();
  const planned = await runStudentPurge(base(w, { outDir }));
  assert.equal(planned.outcome, 'planned');
  assert.deepEqual(planned.counts, { students: 3, classes: 2 });
  assert.deepEqual(planned.leftOut, { otherDistrict: 1, noDistrict: 0, testConnection: 0, classOfAnotherDistrict: 0 });
  assert.equal(fs.statSync(outDir).mode & 0o777, 0o700);
  const file = path.join(outDir, STUDENT_PURGE_PLAN_FILE);
  assert.equal(fs.statSync(file).mode & 0o777, 0o600);
  const plan = JSON.parse(fs.readFileSync(file, 'utf8'));
  assert.deepEqual(plan.students.map((row) => [row.studentId, row.name, row.createTime]), [['stu-1', 'Ada Made-Up', CREATED['stu-1']], ['stu-2', 'Ben Made-Up', CREATED['stu-2']], ['stu-3', 'Cy Made-Up', CREATED['stu-3']]]);
  assert.deepEqual(plan.leftOutForClass, []);
  const { planSha256: written, ...rest } = plan;
  assert.equal(written, planSha256(rest));
  assert.equal(planned.planSha256, written);
  assert.ok(!JSON.stringify(planned).includes('Made-Up'), 'no name goes back to the screen');
  assert.deepEqual(w.calls, [{ studentIds: ['stu-1', 'stu-2', 'stu-3'], deleteKeptRecords: false, dryRun: true, district: DISTRICT, actor: ACTOR, expectedScope: scopeOf(['stu-1', 'stu-2', 'stu-3']) }], 'the dry run, in the named district');
  const dryRunFile = JSON.parse(fs.readFileSync(path.join(outDir, STUDENT_PURGE_DRY_RUN_FILE), 'utf8'));
  assert.deepEqual(dryRunFile.totals, { wouldDelete: { grades: 3 }, wouldRewrite: { assignments: 3 }, kept: { parentContactLogs: 3 } });
  assert.deepEqual(dryRunFile.byStudent['stu-2'], { status: 'planned', wouldDelete: { grades: 1 }, wouldRewrite: { assignments: 1 }, kept: { parentContactLogs: 1 }, signInAccounts: 1 }, 'each student\'s own dry-run counts, for the receipt (KG5), and (DEACT item 3) the sign-in accounts it would delete');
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
  // (With one student of the district beside it: a plan of nobody is refused.)
  const unstamped = world({ 'stu-9': { firstName: 'Ed', classId: 'c' }, 'stu-1': { firstName: 'Ada', classId: 'c', district: DISTRICT } });
  assert.deepEqual((await runStudentPurge(base(unstamped, { outDir: newDir() }))).leftOut, { otherDistrict: 0, noDistrict: 1, testConnection: 0, classOfAnotherDistrict: 0 });
  assert.deepEqual((await runStudentPurge(base(unstamped, { outDir: newDir(), assumeCurrent: true }))).counts, { students: 2, classes: 1 });
});

test('execute: every planned student, in the named district, through the rule; a receipt with counts and no student', async () => {
  const w = world();
  const outDir = newDir();
  const { planSha256: sha } = await runStudentPurge(base(w, { outDir }));
  const done = await runStudentPurge(base(w, executeArgs(outDir, sha)));
  assert.deepEqual([done.outcome, done.finishedStudents, done.planned, done.failedStudents, done.totals], ['done', 3, 3, 0, { deleted: { gradesWithSubcollections: 3, assignmentStudentEntries: 3 }, kept: { parentContactLogs: 3 } }]);
  assert.deepEqual([...w.docs.keys()], ['stu-other'], 'the other district\'s student is untouched');
  assert.deepEqual(w.calls.at(-1), { studentIds: ['stu-1', 'stu-2', 'stu-3'], deleteKeptRecords: false, dryRun: false, district: DISTRICT, actor: ACTOR, expectedScope: scopeOf(['stu-1', 'stu-2', 'stu-3']) });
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
  // A dry-run file that is not this plan's: the run is refused before anything is sent (the lead's I2: only a plan
  // whose dry run previewed every student runs).
  const w2 = world();
  const other = newDir();
  const { planSha256 } = await runStudentPurge(base(w2, { outDir: other }));
  const dryFile = path.join(other, STUDENT_PURGE_DRY_RUN_FILE);
  fs.writeFileSync(dryFile, JSON.stringify({ ...JSON.parse(fs.readFileSync(dryFile, 'utf8')), planSha256: 'f'.repeat(64) }));
  await assert.rejects(runStudentPurge(base(w2, executeArgs(other, planSha256))), /student-purge-dry-run\.json is not in .*, or is not this plan's/);
  assert.equal(w2.calls.filter((call) => !call.dryRun).length, 0, 'nothing was sent to the rule');
  assert.equal(fs.existsSync(path.join(other, STUDENT_PURGE_RECEIPT_FILE)), false, 'no receipt: no run began');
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
  // A planned student was already gone, so the run deleted one roster row fewer than its dry run said (the lead's I2).
  assert.deepEqual([resumed.outcome, resumed.finishedAll, resumed.finishedStudents, resumed.notes], ['done-with-mismatch', true, 3, ['what the run deleted is not what the plan\'s dry run said, in: deleted grades']]);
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
  // A planned student was already gone, so the run deleted one roster row fewer than its dry run said (the lead's I2).
  assert.deepEqual([resumed.outcome, resumed.finishedAll, resumed.finishedStudents, resumed.notes], ['done-with-mismatch', true, 3, ['what the run deleted is not what the plan\'s dry run said, in: deleted grades']]);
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
    scopeOf(['stu-1', 'stu-2'], { noDistrictIsThisDistrict: true, classId: 'alg1-p1' }),
    scopeOf(['stu-1', 'stu-2'], { noDistrictIsThisDistrict: true, classId: 'alg1-p1' }),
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
  // One already gone: the run deleted one roster row fewer than its dry run said, so not "done" (the lead's I2).
  assert.deepEqual([done.outcome, done.finishedAll, done.finishedStudents, done.notes], ['done-with-mismatch', true, 3, ['what the run deleted is not what the plan\'s dry run said, in: deleted grades']]);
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

const receiptIn = (outDir) => JSON.parse(fs.readFileSync(path.join(outDir, STUDENT_PURGE_RECEIPT_FILE), 'utf8'));

test('KG21: the receipt is honest: what the batch actually deleted and rewrote, by collection, added up over the runs; in one go it must equal the plan', async () => {
  // One go, nothing failed: actual equals planned, collection by collection.
  const w = world();
  const outDir = newDir();
  const { planSha256: sha } = await runStudentPurge(base(w, { outDir }));
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(outDir, STUDENT_PURGE_DRY_RUN_FILE), 'utf8')).byCollection, { deleted: { grades: 3 }, rewritten: { assignments: 1 } }, 'the plan keeps the batch\'s byCollection');
  const once = await runStudentPurge(base(w, executeArgs(outDir, sha)));
  assert.deepEqual([once.interrupted, once.resumed, once.notes], [false, 0, []]);
  assert.deepEqual(once.actual, { deleted: { grades: 3 }, rewritten: { assignments: 1 } });
  assert.deepEqual(once.actualEqualsPlanned, { 'deleted grades': true, 'rewritten assignments': true });
  assert.deepEqual(receiptIn(outDir).actual, once.actual);

  // A stop (a failed student) and --resume: two runs, each rewriting the shared assignment: counted in each, and said.
  const two = world();
  const outTwo = newDir();
  const { planSha256: shaTwo } = await runStudentPurge(base(two, { outDir: outTwo }));
  world.failing = ['stu-2'];
  await runStudentPurge(base(two, executeArgs(outTwo, shaTwo)));
  world.failing = undefined;
  const resumed = await runStudentPurge(base(two, executeArgs(outTwo, shaTwo, { resume: true })));
  assert.deepEqual([resumed.outcome, resumed.interrupted, resumed.resumed], ['done', false, 1]);
  assert.deepEqual(resumed.actual, { deleted: { grades: 3 }, rewritten: { assignments: 2 } }, 'the shared record, once per run');
  assert.deepEqual(resumed.notes, ['shared records may be counted once per run']);
  assert.equal(resumed.actualEqualsPlanned, null, 'not in one go: no equality is claimed');

  // A run killed (left open in the journal) and its --resume: interrupted, said in words.
  const killed = world();
  const outKilled = newDir();
  const { planSha256: shaKilled } = await runStudentPurge(base(killed, { outDir: outKilled }));
  killed.docs.delete('stu-1');
  fs.writeFileSync(path.join(outKilled, STUDENT_PURGE_JOURNAL_FILE), JSON.stringify({ planSha256: shaKilled, startedAt: '2026-12-13T00:00:00.000Z', finished: { 'stu-1': { receipt: 'r' } }, runs: [{ startedAt: '2026-12-13T00:00:00.000Z' }] }));
  const afterKill = await runStudentPurge(base(killed, executeArgs(outKilled, shaKilled, { resume: true })));
  assert.deepEqual([afterKill.outcome, afterKill.interrupted, afterKill.resumed], ['done', true, 1]);
  assert.deepEqual(afterKill.notes, ['a run was cut off: the counts below are at least what was deleted', 'shared records may be counted once per run']);
  assert.deepEqual(afterKill.actual, { deleted: { grades: 2 }, rewritten: { assignments: 1 } }, 'the cut-off run counted nothing; at least what was deleted');
  assert.deepEqual(receiptIn(outKilled).notes, afterKill.notes);

  // One go, but the batch did other than its dry run said: a "no".
  const off = world();
  const outOff = newDir();
  const { planSha256: shaOff } = await runStudentPurge(base(off, { outDir: outOff }));
  const rule = off.permanentlyDeleteStudents;
  off.permanentlyDeleteStudents = async (options) => {
    const answer = await rule(options);
    return options.dryRun ? answer : { ...answer, byCollection: { deleted: { grades: 3 }, rewritten: { assignments: 2 } } };
  };
  const notEqual = await runStudentPurge(base(off, executeArgs(outOff, shaOff)));
  assert.deepEqual(notEqual.actualEqualsPlanned, { 'deleted grades': true, 'rewritten assignments': false });
});

/** The deletion's search, stood in: a trace is found where a roster row of that id is, or in a planted document. */
const tracesIn = (w, planted = {}) => async ({ traces, includeKept }) => {
  w.searches = [...(w.searches ?? []), { traces: [...traces], includeKept }];
  const byCollection = {};
  for (const id of traces) {
    if (w.docs.has(id)) byCollection.grades = (byCollection.grades ?? 0) + 1;
    for (const [collection, ids] of Object.entries(planted)) if (ids.includes(id)) byCollection[collection] = (byCollection[collection] ?? 0) + 1;
  }
  return { byCollection, places: [], read: 42 };
};
const verifyArgs = (w, outDir, sha, extra = {}) => ({ ...base(w, { outDir }), findStudentTraces: tracesIn(w), plan: sha, ...extra });
const statusOf = (checked) => checked.lines.map((entry) => `${entry.number} ${entry.status}`);

test('--verify reads only: PASS on a complete purge; FAIL (1)-(3) with a student left; FAIL (3) on a planted leftover; FAIL (4) when teachers\' content shrank', async () => {
  const w = world();
  const outDir = newDir();
  const { planSha256: sha } = await runStudentPurge(base(w, { outDir }));
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(outDir, STUDENT_PURGE_DRY_RUN_FILE), 'utf8')).collectionsAtPlan, { grades: 4, classes: 4, assignments: 6 });
  // Before the purge: nothing is complete, and no run has recorded the dry-run file line 4 judges by (C).
  const beforeRun = await verifyStudentPurge(verifyArgs(w, outDir, sha));
  assert.deepEqual(statusOf(beforeRun), ['1 FAIL', '2 FAIL', '3 FAIL', '4 FAIL', '5 PASS']);
  assert.match(beforeRun.lines[3].why, /^no run of this plan recorded its dry-run file/);
  await runStudentPurge(base(w, executeArgs(outDir, sha)));
  const files = fs.readdirSync(outDir).sort();
  const calls = w.calls.length;
  const clean = await verifyStudentPurge(verifyArgs(w, outDir, sha));
  assert.deepEqual(statusOf(clean), ['1 PASS', '2 PASS', '3 PASS', '4 PASS', '5 PASS']);
  assert.equal(clean.pass, true);
  assert.deepEqual(fs.readdirSync(outDir).sort(), files, 'writes nothing');
  assert.deepEqual(w.calls.slice(calls).map((call) => call.dryRun), [true], 'only the rule\'s dry run');
  assert.deepEqual(w.calls.at(-1).studentIds, ['stu-1', 'stu-2', 'stu-3'], 'over the planned ids');
  assert.deepEqual(w.calls.at(-1).expectedScope, scopeOf(['stu-1', 'stu-2', 'stu-3']));
  assert.deepEqual(w.searches.at(-1), { traces: ['stu-1', 'stu-2', 'stu-3'], includeKept: false });
  assert.match(clean.lines[2].why, /the kept records are kept, as the plan says, and not searched/);
  // Line 4's information (the lead's KG21 addition): the rewritten collections in words; the never-written fingerprinted.
  assert.equal(clean.lines[3].why, 'no collection has fewer documents than at the plan, less what the plan deletes there (3 collection(s) compared)');
  assert.deepEqual(clean.lines[3].info, [
    'the receipts of other plans counted: none',
    'assignments: the plan rewrote 1 document(s) here (entries naming planned students taken out, or the deletion\'s own records written) and deleted none (6 at the plan, 6 now)',
    'never written by the plan, unchanged since the plan: classes',
    'never written by the plan, changed since the plan (teachers keep working; not a failure): none',
    // What the deletion leaves of the rewards jobs, and why (added 2026-12-23): none in this world.
    'Live Challenge rewards jobs: 0, of which 0 name(s) nobody (no student list and no award: the deletion does not touch them, and they stay).',
  ]);
  assert.deepEqual(Object.keys(JSON.parse(fs.readFileSync(path.join(outDir, STUDENT_PURGE_DRY_RUN_FILE), 'utf8')).fingerprintsAtPlan), ['classes'], 'only the collections the plan never writes, from its own dry run');
  w.versions.set('classes/classes-2', 2);
  const edited = await verifyStudentPurge(verifyArgs(w, outDir, sha));
  assert.equal(edited.lines[3].status, VERIFY.PASS, 'a teacher\'s edit is information, not a failure');
  assert.deepEqual(edited.lines[3].info.slice(2), [
    'never written by the plan, unchanged since the plan: none',
    'never written by the plan, changed since the plan (teachers keep working; not a failure): classes',
    clean.lines[3].info.at(-1),
  ]);
  w.versions.delete('classes/classes-2');

  // One student left (forced back): (1), (2) and (3) fail, with counts and no student.
  w.docs.set('stu-2', { firstName: 'Ben', lastName: 'Made-Up', classId: 'alg1-p1', district: DISTRICT });
  const left = await verifyStudentPurge(verifyArgs(w, outDir, sha));
  assert.deepEqual(statusOf(left), ['1 FAIL', '2 FAIL', '3 FAIL', '4 PASS', '5 PASS']);
  assert.equal(left.pass, false);
  assert.equal(left.lines[0].why, '1 of 3 planned student(s) still have a roster record and are not finished in the journal');
  assert.equal(left.lines[1].why, 'the plan\'s scope now holds 1 student(s); the rule\'s dry run would delete 1 in grades, rewrite 1 in assignments');
  assert.equal(left.lines[2].why, '1 document(s) still name a planned student: grades (1)');
  assert.doesNotMatch(JSON.stringify(left), /stu-2|Ben/, 'no student named');
  w.docs.delete('stu-2');

  // A planted leftover naming a planned id: (3) alone fails.
  const planted = await verifyStudentPurge({ ...verifyArgs(w, outDir, sha), findStudentTraces: tracesIn(w, { outsideIds: ['stu-3'] }) });
  assert.deepEqual(statusOf(planted), ['1 PASS', '2 PASS', '3 FAIL', '4 PASS', '5 PASS']);
  assert.equal(planted.lines[2].why, '1 document(s) still name a planned student: outsideIds (1)');

  // The search cannot run (an id too short for it): (3) fails, saying why.
  const broken = await verifyStudentPurge({ ...verifyArgs(w, outDir, sha), findStudentTraces: async () => { throw new Error('each trace must be at least 4 characters'); } });
  assert.match(broken.lines[2].why, /^the search could not be run: each trace must be at least 4 characters/);
  assert.equal(broken.lines[2].status, VERIFY.FAIL);

  // A collection the plan deletes nothing from lost a document: (4) fails; one it deletes from may shrink.
  w.extra.set('classes', 3);
  const shrank = await verifyStudentPurge(verifyArgs(w, outDir, sha));
  assert.deepEqual(statusOf(shrank), ['1 PASS', '2 PASS', '3 PASS', '4 FAIL', '5 PASS']);
  assert.equal(shrank.lines[3].why, 'fewer documents than at the plan: classes (4 then, 3 now). The receipts of other plans counted: none. If another plan of this purge ran since this plan was made, a plan whose receipt is missing from the folder is the likely cause: keep every plan\'s --out under one folder, never moved or edited (the runbook, 4b2).');
  w.extra.set('classes', 5);
  assert.equal((await verifyStudentPurge(verifyArgs(w, outDir, sha))).pass, true, 'more is fine: teachers go on working');

  // The kept records searched when the plan deletes them.
  const kept = world();
  const outKept = newDir();
  const { planSha256: shaKept } = await runStudentPurge(base(kept, { outDir: outKept, deleteKeptRecords: true }));
  await runStudentPurge(base(kept, executeArgs(outKept, shaKept, { deleteKeptRecords: true, keptRecordsTyped: keptRecordsConfirmation(3) })));
  const keptChecked = await verifyStudentPurge(verifyArgs(kept, outKept, shaKept));
  assert.equal(keptChecked.pass, true);
  assert.equal(kept.searches.at(-1).includeKept, true);
  assert.equal(kept.calls.at(-1).deleteKeptRecords, true);
});

test('--verify refuses, reading nothing, without the plan typed back, for another scope or list, or without the search', async () => {
  const w = world();
  const outDir = newDir();
  const { planSha256: sha } = await runStudentPurge(base(w, { outDir, studentIds: ['stu-1', 'stu-2'] }));
  const calls = w.calls.length;
  for (const [extra, expected] of [
    [{ plan: null }, /--verify needs --plan <sha256>/],
    [{ plan: 'f'.repeat(64) }, /sha256|plan/i],
    [{ studentIds: ['stu-1'] }, /--students-file is not the list the plan was made from/],
    [{ studentIds: null }, /another scope/],
    [{ findStudentTraces: undefined }, /findStudentTraces/],
    [{ district: 'another-district' }, /this check is for/],
  ]) {
    // eslint-disable-next-line no-await-in-loop
    await assert.rejects(verifyStudentPurge(verifyArgs(w, outDir, sha, { studentIds: ['stu-1', 'stu-2'], ...extra })), expected, JSON.stringify(extra));
  }
  assert.equal(w.calls.length, calls, 'nothing asked of the rule');
  assert.equal((w.searches ?? []).length, 0, 'nothing searched');
  assert.equal((await verifyStudentPurge(verifyArgs(w, outDir, sha, { studentIds: ['stu-2', 'stu-1'] }))).lines.length, 5, 'the same list, in any order');
});

test('KG21 and --verify, the edges: a run that throws is cut off; a student added since the plan; leftovers only the rule\'s dry run sees; out of scope', async () => {
  // A run that throws (bad input, or a connection dropped after writes): it ended without answering, so it is cut off.
  const w = world();
  const outDir = newDir();
  const { planSha256: sha } = await runStudentPurge(base(w, { outDir }));
  const rule = w.permanentlyDeleteStudents;
  let rejectOnce = true;
  w.permanentlyDeleteStudents = async (options) => {
    if (!options.dryRun && rejectOnce) { rejectOnce = false; throw new Error('bad input'); }
    return rule(options);
  };
  await assert.rejects(runStudentPurge(base(w, executeArgs(outDir, sha))), /bad input/);
  const after = await runStudentPurge(base(w, executeArgs(outDir, sha, { resume: true })));
  assert.deepEqual([after.outcome, after.resumed, after.interrupted], ['done', 1, true]);
  assert.deepEqual(after.notes, ['a run was cut off: the counts below are at least what was deleted', 'shared records may be counted once per run']);
  assert.equal(after.actualEqualsPlanned, null, 'not in one go: no equality is claimed');
  assert.equal(JSON.parse(fs.readFileSync(path.join(outDir, STUDENT_PURGE_RECEIPT_FILE), 'utf8')).interrupted, true);
  w.permanentlyDeleteStudents = rule;

  // --verify: line 1 takes the journal's word for a finished student (line 2 is what sees the row).
  fs.writeFileSync(path.join(outDir, STUDENT_PURGE_JOURNAL_FILE), JSON.stringify({ planSha256: sha, startedAt: '2026-12-13T00:00:00.000Z', finished: { 'stu-1': { receipt: 'r' } }, runs: [] }));
  w.docs.set('stu-1', { firstName: 'Ada', lastName: 'Made-Up', classId: 'alg1-p1', district: DISTRICT });
  assert.deepEqual(statusOf(await verifyStudentPurge(verifyArgs(w, outDir, sha))), ['1 PASS', '2 FAIL', '3 FAIL', '4 PASS', '5 PASS']);
  w.docs.delete('stu-1');
  fs.rmSync(path.join(outDir, STUDENT_PURGE_JOURNAL_FILE));

  // A student added to the scope since the plan: line 2 fails, though the planned ids are all gone.
  w.docs.set('stu-new', { firstName: 'New', lastName: 'Made-Up', classId: 'alg1-p1', district: DISTRICT });
  const added = await verifyStudentPurge(verifyArgs(w, outDir, sha));
  assert.deepEqual(statusOf(added), ['1 PASS', '2 FAIL', '3 PASS', '4 PASS', '5 PASS']);
  assert.equal(added.lines[1].why, 'the plan\'s scope now holds 1 student(s); the rule\'s dry run would delete and rewrite nothing');
  w.docs.delete('stu-new');

  // Leftovers the rule's dry run would still delete for a planned id (its row gone): line 2 fails; no byCollection too.
  w.permanentlyDeleteStudents = async (options) => (options.dryRun ? { results: options.studentIds.map((studentId) => ({ studentId, status: 'planned', counts: { wouldDelete: {}, wouldRewrite: {} } })), totals: {}, byCollection: { deleted: { studentAliases: 1 }, rewritten: {} } } : rule(options));
  const leftovers = await verifyStudentPurge(verifyArgs(w, outDir, sha));
  assert.deepEqual(statusOf(leftovers), ['1 PASS', '2 FAIL', '3 PASS', '4 PASS', '5 PASS']);
  assert.equal(leftovers.lines[1].why, 'the plan\'s scope now holds 0 student(s); the rule\'s dry run would delete 1 in studentAliases');
  w.permanentlyDeleteStudents = async (options) => (options.dryRun ? { results: [], totals: {} } : rule(options));
  assert.match((await verifyStudentPurge(verifyArgs(w, outDir, sha))).lines[1].why, /the rule's dry run gave no byCollection/);
  assert.equal((await verifyStudentPurge(verifyArgs(w, outDir, sha))).lines[1].status, VERIFY.FAIL);
  w.permanentlyDeleteStudents = rule;

  // The rule refusing a student as out of scope (its second line): not finished, counted as failed by its reason.
  const o = world();
  const outO = newDir();
  const { planSha256: shaO } = await runStudentPurge(base(o, { outDir: outO }));
  const ruleO = o.permanentlyDeleteStudents;
  o.permanentlyDeleteStudents = async (options) => {
    if (options.dryRun) return ruleO(options);
    const answer = await ruleO({ ...options, studentIds: options.studentIds.filter((id) => id !== 'stu-3') });
    return { ...answer, results: [...answer.results, { studentId: 'stu-3', status: 'outOfScope', reason: 'district' }] };
  };
  const refused = await runStudentPurge(base(o, executeArgs(outO, shaO)));
  assert.deepEqual([refused.outcome, refused.finishedStudents, refused.failedStudents, refused.failures], ['incomplete', 2, 1, { 'out of scope (district)': 1 }]);
  // Q6: who, and why, named in the private journal only.
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(outO, STUDENT_PURGE_JOURNAL_FILE), 'utf8')).outOfScope, { 'stu-3': 'district' });
  assert.doesNotMatch(fs.readFileSync(path.join(outO, STUDENT_PURGE_RECEIPT_FILE), 'utf8'), /stu-3/, 'the receipt names nobody');
});

test('the collections a plan writes come from the rule\'s own dry run: a subcollection counts for its top-level collection; a zero writes nothing', () => {
  const { deletedFrom, rewrittenOnly } = collectionsThePlanWrites({
    deleted: { grades: 2, 'teamsSyncClasses/gradebook': 1, presence: 0 },
    rewritten: { assignments: 3, 'teamsSyncClasses/mirror': 1, 'liveChallengeRooms/standings': 2 },
  });
  assert.deepEqual([...deletedFrom].sort(), ['grades', 'teamsSyncClasses']);
  assert.deepEqual([...rewrittenOnly].sort(), ['assignments', 'liveChallengeRooms']);
  assert.deepEqual([...collectionsThePlanWrites(null).deletedFrom], []);
});

test('the audit\'s P1c, a returning student: a planned row deleted and made again with the same id is refused, first run and --resume alike, and the new row stays', async () => {
  for (const withJournal of [false, true]) {
    const w = world();
    const outDir = newDir();
    const { planSha256: sha } = await runStudentPurge(base(w, { outDir })); // eslint-disable-line no-await-in-loop
    // stu-2 deleted (by the rule after the journal's last write, or some other way), then re-enrolled with the same id.
    const again = { ...w.docs.get('stu-2') };
    w.docs.delete('stu-2');
    w.created.delete('stu-2');
    w.docs.set('stu-2', again);
    if (withJournal) fs.writeFileSync(path.join(outDir, STUDENT_PURGE_JOURNAL_FILE), JSON.stringify({ planSha256: sha, startedAt: '2026-12-13T00:00:00.000Z', finished: { 'stu-1': { receipt: 'r' } }, runs: [] }));
    for (const resume of withJournal ? [true, false] : [false]) {
      // eslint-disable-next-line no-await-in-loop
      await assert.rejects(runStudentPurge(base(w, executeArgs(outDir, sha, { resume }))), /1 planned student\(s\) re-created since the plan: their roster record is not the one the plan read/, `journal ${withJournal}, resume ${resume}`);
    }
    assert.equal(w.calls.filter((call) => !call.dryRun).length, 0, 'nothing sent to the rule');
    assert.ok(w.docs.has('stu-2'), 'the new row stays');
  }
});

test('the audit\'s Q3: under --assume-current-district a row with no district whose class is another district\'s is left out, decided once at the plan', async () => {
  const unstamped = (classId) => ({ firstName: 'Un', lastName: 'Stamped', classId });
  // stu-5 carries this district itself: its own stamp decides, whatever its class says.
  const w = world({ 'stu-1': unstamped('c-ours'), 'stu-2': unstamped('c-theirs'), 'stu-3': unstamped('c-unstamped'), 'stu-4': unstamped('c-none'), 'stu-5': { ...unstamped('c-theirs'), district: DISTRICT } });
  w.classes.set('c-ours', { district: DISTRICT });
  w.classes.set('c-theirs', { district: 'another-district' });
  w.classes.set('c-unstamped', { name: 'no district yet' });
  const outDir = newDir();
  const planned = await runStudentPurge(base(w, { outDir, assumeCurrent: true }));
  assert.equal(planned.counts.students, 4);
  assert.deepEqual(planned.leftOut, { otherDistrict: 0, noDistrict: 0, testConnection: 0, classOfAnotherDistrict: 1 });
  const plan = JSON.parse(fs.readFileSync(path.join(outDir, STUDENT_PURGE_PLAN_FILE), 'utf8'));
  assert.deepEqual(plan.students.map((row) => row.studentId), ['stu-1', 'stu-3', 'stu-4', 'stu-5']);
  assert.deepEqual(plan.leftOutForClass, ['stu-2'], 'recorded in the plan (under its sha256)');
  // The run does not decide again: the class record changed since, and the plan's decision holds.
  w.classes.delete('c-theirs');
  const done = await runStudentPurge(base(w, executeArgs(outDir, planned.planSha256, { assumeCurrent: true })));
  assert.deepEqual([done.outcome, done.finishedStudents], ['done', 4]);
  assert.deepEqual(w.calls.at(-1).studentIds, ['stu-1', 'stu-3', 'stu-4', 'stu-5']);
  assert.ok(w.docs.has('stu-2'), 'the other district\'s student is not deleted');
  // Without --assume-current-district the classes are not read: unstamped rows are left out as before.
  assert.deepEqual((await runStudentPurge(base(world({ 'stu-9': unstamped('c-theirs'), 'stu-8': { ...unstamped('c-ours'), district: DISTRICT } }), { outDir: newDir() }))).leftOut, { otherDistrict: 0, noDistrict: 1, testConnection: 0, classOfAnotherDistrict: 0 });
});

test('the audit\'s Q1: a roster record that cannot be read refuses, saying what happened and that nothing was deleted, never the raw error', async () => {
  const w = world();
  const outDir = newDir();
  const { planSha256: sha } = await runStudentPurge(base(w, { outDir }));
  w.docs.delete('stu-2');
  const collection = w.db.collection;
  w.db.collection = (name) => (name === 'grades'
    ? { ...collection(name), doc: () => ({ get: async () => { throw new Error('14 UNAVAILABLE: raw transport detail'); } }) }
    : collection(name));
  for (const call of [() => runStudentPurge(base(w, executeArgs(outDir, sha))), () => verifyStudentPurge(verifyArgs(w, outDir, sha))]) {
    // eslint-disable-next-line no-await-in-loop
    await assert.rejects(call(), (error) => {
      assert.ok(error instanceof StudentPurgeRefused);
      assert.match(error.message, /^A roster record could not be read, so .* cannot be told\. Nothing was deleted\./);
      assert.doesNotMatch(error.message, /UNAVAILABLE|transport/);
      return true;
    });
  }
  assert.equal(w.calls.filter((call) => !call.dryRun).length, 0);
});

test('a journal of another plan is refused before anything is read or sent', async () => {
  const w = world();
  const outDir = newDir();
  const { planSha256: sha } = await runStudentPurge(base(w, { outDir }));
  fs.writeFileSync(path.join(outDir, STUDENT_PURGE_JOURNAL_FILE), JSON.stringify({ planSha256: 'e'.repeat(64), startedAt: '2026-12-13T00:00:00.000Z', finished: {}, runs: [] }));
  for (const resume of [true, false]) {
    // eslint-disable-next-line no-await-in-loop
    await assert.rejects(runStudentPurge(base(w, executeArgs(outDir, sha, { resume }))), /^StudentPurgeRefused: The journal there is of another plan\. Nothing was deleted\.$|The journal there is of another plan\. Nothing was deleted\./);
  }
  await assert.rejects(verifyStudentPurge(verifyArgs(w, outDir, sha)), /The journal there is of another plan\. Nothing was read\./);
  assert.equal(w.calls.filter((call) => !call.dryRun).length, 0);
});

test('the audit\'s fourth pass, A: with nothing left to send, the rule is not called; the receipt is finished and the journal removed', async () => {
  // Every planned student finished in the journal (a kill at its closing write): --resume only finishes.
  const w = world();
  const outDir = newDir();
  const { planSha256: sha } = await runStudentPurge(base(w, { outDir }));
  for (const id of ['stu-1', 'stu-2', 'stu-3']) w.docs.delete(id);
  const finished = Object.fromEntries(['stu-1', 'stu-2', 'stu-3'].map((id) => [id, { receipt: `receipt-${id}` }]));
  fs.writeFileSync(path.join(outDir, STUDENT_PURGE_JOURNAL_FILE), JSON.stringify({ planSha256: sha, startedAt: '2026-12-13T00:00:00.000Z', finished, runs: [{ startedAt: '2026-12-13T00:00:00.000Z' }] }));
  const calls = w.calls.length;
  const done = await runStudentPurge(base(w, executeArgs(outDir, sha, { resume: true })));
  assert.deepEqual([done.outcome, done.finishedStudents, done.failedStudents], ['done', 3, 0]);
  assert.equal(w.calls.length, calls, 'the rule is not called with nobody');
  assert.equal(fs.existsSync(path.join(outDir, STUDENT_PURGE_JOURNAL_FILE)), false, 'the journal is removed');
  const receipt = JSON.parse(fs.readFileSync(path.join(outDir, STUDENT_PURGE_RECEIPT_FILE), 'utf8'));
  assert.deepEqual([receipt.status, receipt.runs, receipt.interrupted, receipt.resumed], ['done', 1, true, 0], 'the killed run stays counted as cut off; the finishing pass is no run');

  // A plan of nobody (an empty class) is refused, and nothing is written or asked of the rule.
  const empty = world();
  const emptyDir = newDir();
  await assert.rejects(runStudentPurge(base(empty, { outDir: emptyDir, classId: 'no-such-class' })), /No student is in this scope now: there is nothing to plan\. Nothing was planned or deleted\./);
  assert.equal(empty.calls.length, 0);
  assert.equal(fs.existsSync(emptyDir), false, 'no plan directory');
});

test('the audit\'s fourth pass, B and C: line 4 sees a collection the plan deletes from losing more than it deletes; an edited dry-run file is refused', async () => {
  // The plan deletes the three students' roster rows; another district's student, there at the plan, is deleted after.
  const w = world();
  const outDir = newDir();
  const { planSha256: sha } = await runStudentPurge(base(w, { outDir }));
  await runStudentPurge(base(w, executeArgs(outDir, sha)));
  assert.equal((await verifyStudentPurge(verifyArgs(w, outDir, sha))).pass, true);
  w.docs.delete('stu-other');
  const lost = await verifyStudentPurge(verifyArgs(w, outDir, sha));
  assert.deepEqual(statusOf(lost), ['1 PASS', '2 PASS', '3 PASS', '4 FAIL', '5 PASS']);
  assert.equal(lost.lines[3].why, 'fewer documents than at the plan: grades (4 then, the plan deletes 3, 0 now). The receipts of other plans counted: none. If another plan of this purge ran since this plan was made, a plan whose receipt is missing from the folder is the likely cause: keep every plan\'s --out under one folder, never moved or edited (the runbook, 4b2).');
  w.docs.set('stu-other', { firstName: 'Di', lastName: 'Elsewhere', classId: 'x', district: 'another-district' });

  // C: the run recorded the dry-run file's sha256; an edit to it is refused, not believed.
  const dryFile = path.join(outDir, STUDENT_PURGE_DRY_RUN_FILE);
  assert.match(JSON.parse(fs.readFileSync(path.join(outDir, STUDENT_PURGE_RECEIPT_FILE), 'utf8')).dryRunSha256, /^[0-9a-f]{64}$/);
  const original = fs.readFileSync(dryFile, 'utf8');
  const edited = JSON.parse(original);
  edited.collectionsAtPlan.grades = 0;
  fs.writeFileSync(dryFile, JSON.stringify(edited));
  await assert.rejects(verifyStudentPurge(verifyArgs(w, outDir, sha)), /student-purge-dry-run\.json is not the file the run recorded \(its sha256 differs from the receipt's\): it was changed after the run\. Nothing was read\./);
  fs.writeFileSync(dryFile, original);
  assert.equal((await verifyStudentPurge(verifyArgs(w, outDir, sha))).pass, true, 'the file as the run saw it: believed again');
});

test('KG23: a purge made of several plans in one output folder: a late --verify of an earlier plan counts the receipts of the plans run since it was made; a loss no receipt explains still fails', async () => {
  const roster3 = () => ({ ...roster(), 'stu-4': { firstName: 'Dee', lastName: 'Made-Up', classId: 'bio-p3', district: DISTRICT } });
  const classes = ['alg1-p1', 'geo-p2', 'bio-p3'];
  for (const order of ['each planned and run in turn', 'all planned, then all run']) {
    const w = world(roster3());
    let tick = 0;
    const now = () => new Date(Date.UTC(2026, 11, 14, 0, 0, tick++));
    const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'student-purge-folder-'));
    const outOf = (classId) => path.join(folder, `plan-${classId}`);
    const shas = {};
    const planOf = async (classId) => { shas[classId] = (await runStudentPurge(base(w, { outDir: outOf(classId), classId, now }))).planSha256; };
    const runOf = async (classId) => runStudentPurge(base(w, executeArgs(outOf(classId), shas[classId], { classId, now })));
    if (order === 'each planned and run in turn') {
      for (const classId of classes) { await planOf(classId); await runOf(classId); } // eslint-disable-line no-await-in-loop
    } else {
      for (const classId of classes) await planOf(classId); // eslint-disable-line no-await-in-loop
      for (const classId of classes) await runOf(classId); // eslint-disable-line no-await-in-loop
    }
    const check = (classId) => verifyStudentPurge({ ...verifyArgs(w, outOf(classId), shas[classId]), classId });
    const counted = (checked) => checked.lines[3].info[0];
    // Every plan passes, checked late; each counts exactly the plans run since it was made.
    for (const classId of classes) {
      const checked = await check(classId); // eslint-disable-line no-await-in-loop
      assert.deepEqual(statusOf(checked), ['1 PASS', '2 PASS', '3 PASS', '4 PASS', '5 PASS'], `${order}: ${classId}\n${JSON.stringify(checked.lines)}`);
    }
    const expectCounted = order === 'each planned and run in turn'
      ? { 'alg1-p1': ['geo-p2', 'bio-p3'], 'geo-p2': ['bio-p3'], 'bio-p3': [] }
      : { 'alg1-p1': ['geo-p2', 'bio-p3'], 'geo-p2': ['alg1-p1', 'bio-p3'], 'bio-p3': ['alg1-p1', 'geo-p2'] };
    for (const classId of classes) {
      const expected = expectCounted[classId].map((other) => `${shas[other].slice(0, 12)} (done: its planned deletions)`).sort();
      const line = counted(await check(classId)); // eslint-disable-line no-await-in-loop
      if (!expected.length) {
        assert.equal(line, 'the receipts of other plans counted: none', `${order}: ${classId}`);
        continue;
      }
      const prefix = 'the receipts of other plans counted (run since this plan was made, in the same output folder): ';
      assert.ok(line.startsWith(prefix), line);
      assert.deepEqual(line.slice(prefix.length).split(', ').sort(), expected, `${order}: ${classId}`);
    }
    // Beside them, a receipt of another district, one of another project, and one of this purge whose dry-run file is
    // another plan's: each claims to delete ten roster rows, its dry-run file as its receipt records it, and none
    // explains a loss.
    for (const [name, change, dryPlan] of [
      ['plan-zz-district', { district: 'another-district' }, null],
      ['plan-zz-project', { project: 'demo-another' }, null],
      ['plan-zz-mixed', {}, 'e'.repeat(64)],
    ]) {
      const dir = path.join(folder, name);
      fs.mkdirSync(dir);
      const forged = 'f'.repeat(63) + name.length % 10;
      const dryText = JSON.stringify({ planSha256: dryPlan ?? forged, byCollection: { deleted: { grades: 10 }, rewritten: {} } });
      fs.writeFileSync(path.join(dir, STUDENT_PURGE_DRY_RUN_FILE), dryText);
      const receipt = { ...JSON.parse(fs.readFileSync(path.join(outOf('bio-p3'), STUDENT_PURGE_RECEIPT_FILE), 'utf8')), planSha256: forged, ...change };
      receipt.dryRunSha256 = createHash('sha256').update(dryText).digest('hex');
      fs.writeFileSync(path.join(dir, STUDENT_PURGE_RECEIPT_FILE), JSON.stringify(receipt));
    }
    // The audit's probe: another district's student, there at every plan, deleted at the end: no receipt explains it.
    w.docs.delete('stu-other');
    for (const classId of classes) {
      const lost = await check(classId); // eslint-disable-line no-await-in-loop
      assert.equal(lost.lines[3].status, VERIFY.FAIL, `${order}: ${classId} still fails`);
      assert.match(lost.lines[3].why, /^fewer documents than at the plan: grades \(/);
      // It names the receipts it counted, and the likely cause (the lead's follow-up 1c).
      for (const other of expectCounted[classId]) assert.ok(lost.lines[3].why.includes(shas[other].slice(0, 12)), `${order}: ${classId} names ${other}`);
      assert.match(lost.lines[3].why, /a plan whose receipt is missing from the folder is the likely cause/);
    }
    w.docs.set('stu-other', { firstName: 'Di', lastName: 'Elsewhere', classId: 'x', district: 'another-district' });
    // A receipt outside the output folder is not counted; neither is one whose dry-run file was edited (fix C).
    const moved = fs.mkdtempSync(path.join(os.tmpdir(), 'student-purge-elsewhere-'));
    fs.renameSync(outOf('bio-p3'), path.join(moved, 'plan-bio-p3'));
    assert.equal((await check('alg1-p1')).lines[3].status, VERIFY.FAIL, `${order}: the third plan's receipt, moved away, explains nothing`);
    fs.renameSync(path.join(moved, 'plan-bio-p3'), outOf('bio-p3'));
    const theirDry = path.join(outOf('bio-p3'), STUDENT_PURGE_DRY_RUN_FILE);
    const original = fs.readFileSync(theirDry, 'utf8');
    fs.writeFileSync(theirDry, original.replace('"collectionsAtPlan"', '"edited": true, "collectionsAtPlan"'));
    assert.equal((await check('alg1-p1')).lines[3].status, VERIFY.FAIL, `${order}: an edited dry-run file of another plan is not counted`);
    fs.writeFileSync(theirDry, original);
    assert.equal((await check('alg1-p1')).pass, true);
  }
});

test('the lead\'s follow-up 2: the plan gives its dry-run file\'s sha256; a run given --dry-run-sha256 refuses a file edited since, and says what it recorded', async () => {
  const w = world();
  const outDir = newDir();
  const planned = await runStudentPurge(base(w, { outDir }));
  const dryFile = path.join(outDir, STUDENT_PURGE_DRY_RUN_FILE);
  assert.equal(planned.dryRunSha256, createHash('sha256').update(fs.readFileSync(dryFile)).digest('hex'));
  // Edited between the plan and the run: refused, nothing sent.
  const original = fs.readFileSync(dryFile, 'utf8');
  fs.writeFileSync(dryFile, original.replace('"collectionsAtPlan"', '"edited": true, "collectionsAtPlan"'));
  await assert.rejects(runStudentPurge(base(w, executeArgs(outDir, planned.planSha256, { dryRunSha256Typed: planned.dryRunSha256 }))),
    /student-purge-dry-run\.json is not the file the plan printed \(its sha256 is not the --dry-run-sha256 typed\): it was changed after the plan\. Make a new plan\. Nothing was deleted\./);
  assert.equal(w.calls.filter((call) => !call.dryRun).length, 0);
  assert.equal(fs.existsSync(path.join(outDir, STUDENT_PURGE_JOURNAL_FILE)), false, 'no journal, no receipt');
  // As printed: the run goes ahead and gives back what it recorded.
  fs.writeFileSync(dryFile, original);
  const done = await runStudentPurge(base(w, executeArgs(outDir, planned.planSha256, { dryRunSha256Typed: planned.dryRunSha256 })));
  assert.deepEqual([done.outcome, done.dryRunSha256], ['done', planned.dryRunSha256]);
  assert.equal(JSON.parse(fs.readFileSync(path.join(outDir, STUDENT_PURGE_RECEIPT_FILE), 'utf8')).dryRunSha256, planned.dryRunSha256);
});

test('the audit\'s low, carried twice: --verify given --dry-run-sha256 holds the dry-run file to the ticket, as the run does', async () => {
  const w = world();
  const outDir = newDir();
  const planned = await runStudentPurge(base(w, { outDir }));
  const dryFile = path.join(outDir, STUDENT_PURGE_DRY_RUN_FILE);
  const original = fs.readFileSync(dryFile, 'utf8');
  const refusal = /^student-purge-dry-run\.json is not the file the plan printed \(its sha256 is not the --dry-run-sha256 typed\): it was changed after the plan, or is not there\. Nothing was read\.$/;
  const refusedWith = async (typed) => {
    const before = w.calls.length;
    await assert.rejects(verifyStudentPurge(verifyArgs(w, outDir, planned.planSha256, { dryRunSha256Typed: typed })), (error) => error instanceof StudentPurgeRefused && refusal.test(error.reasons[0]));
    assert.equal(w.calls.length, before, 'nothing was read: the rule is not asked');
  };
  // As printed, before the run: the check reads, and says which file it judged by.
  const unrun = await verifyStudentPurge(verifyArgs(w, outDir, planned.planSha256, { dryRunSha256Typed: planned.dryRunSha256 }));
  assert.equal(unrun.dryRunSha256, planned.dryRunSha256);
  // Edited before the run, and the run made without --dry-run-sha256: the receipt records the edited file, so the
  // receipt's own check (C) passes it; the ticket's sha256 does not.
  fs.writeFileSync(dryFile, original.replace('"collectionsAtPlan"', '"edited": true, "collectionsAtPlan"'));
  await refusedWith(planned.dryRunSha256);
  const done = await runStudentPurge(base(w, executeArgs(outDir, planned.planSha256)));
  assert.equal(done.outcome, 'done');
  assert.notEqual(done.dryRunSha256, planned.dryRunSha256, 'the run recorded the edited file');
  const untyped = await verifyStudentPurge(verifyArgs(w, outDir, planned.planSha256));
  assert.equal(untyped.dryRunSha256, done.dryRunSha256, 'without the ticket, the check reads the file the run recorded');
  await refusedWith(planned.dryRunSha256);
  // Not there at all: refused, not read as no file to check.
  fs.rmSync(dryFile);
  await refusedWith(planned.dryRunSha256);
});

test('the real-shape sweep\'s D1: --assume-current-district only for the program\'s current district, with no other district listed or recorded', async () => {
  const OTHER = 'district-b';
  const refusedFor = async (w, extra, reason) => {
    const outDir = newDir();
    const before = w.calls.length;
    await assert.rejects(runStudentPurge(base(w, { outDir, assumeCurrent: true, ...extra })), (error) => error instanceof StudentPurgeRefused
      && error.reasons.some((line) => reason.test(line)) && error.reasons.at(-1) === 'Nothing was planned or deleted.'
      && !error.reasons.join(' ').includes('stu-'));
    assert.equal(w.calls.length, before, 'the rule is not asked');
    assert.equal(fs.existsSync(outDir), false, 'nothing is written: not even the directory');
  };
  const notCurrent = /--district district-b is not the program's current district/;
  const listed = /the program's own list has other districts \(([^)]*)\)/;
  const recorded = /other districts have records \(district-b\)/;
  // A second district of the program's list, named with the flag: refused as not the current district.
  await refusedFor(world(), { district: OTHER, programIds: [OTHER] }, notCurrent);
  // The current district, while the program lists another: refused.
  await refusedFor(world(), { programIds: [DISTRICT, OTHER] }, listed);
  // The current district, while another district has a record: refused.
  await refusedFor(world(roster(), { otherRecords: [OTHER] }), {}, recorded);
  await refusedFor(world(roster(), { record: { status: 'active' }, otherRecords: [OTHER] }), {}, recorded);
  // The plan's own check: --verify with the flag is refused the same way, and reads nothing of the rule.
  const w = world();
  const outDir = newDir();
  const planned = await runStudentPurge(base(w, { outDir, assumeCurrent: true }));
  const calls = w.calls.length;
  await assert.rejects(verifyStudentPurge(verifyArgs(w, outDir, planned.planSha256, { assumeCurrent: true, programIds: [DISTRICT, OTHER] })), (error) => error instanceof StudentPurgeRefused && listed.test(error.reasons[0]));
  assert.equal(w.calls.length, calls);
  // The current district alone: the flag plans as before (the other districts' cases without the flag are not this check's).
  assert.equal(planned.outcome, 'planned');
  await assert.doesNotReject(assumeCurrentCheck({ db: world(roster(), { record: { status: 'active' } }).db, district: DISTRICT, assumeCurrent: true, programIds: [DISTRICT] }));
  // Without the flag, nothing here is asked: a stamped district's purge is not stopped by another's existence.
  await assert.doesNotReject(runStudentPurge(base(world(roster(), { otherRecords: [OTHER] }), { outDir: newDir(), programIds: [DISTRICT, OTHER] })));
});

test('the audit\'s nit on I4: an untyped --verify with the dry-run file missing says "no dry-run file", never "sha256 null"', async () => {
  const w = world();
  const outDir = newDir();
  const planned = await runStudentPurge(base(w, { outDir }));
  fs.rmSync(path.join(outDir, STUDENT_PURGE_DRY_RUN_FILE));
  const checked = await verifyStudentPurge(verifyArgs(w, outDir, planned.planSha256));
  assert.equal(checked.dryRunSha256, null);
  const line = checkedAgainstLine(checked.dryRunSha256, false);
  assert.equal(line, 'The dry-run file checked against: none (no dry-run file) (no --dry-run-sha256 was typed: compare it with the ticket).');
  assert.doesNotMatch(line, /null/);
  // With the file there, the line names its sha256, typed or not.
  const sha = 'a'.repeat(64);
  assert.equal(checkedAgainstLine(sha, true), `The dry-run file checked against: sha256 ${sha} (the one typed).`);
  assert.equal(checkedAgainstLine(sha, false), `The dry-run file checked against: sha256 ${sha} (no --dry-run-sha256 was typed: compare it with the ticket).`);
});

test('the audit\'s re-read of KG23: a failed run counts only what it deleted (X3); a plan is counted once however many copies (X1); a dry-run file and a receipt without the plan are not enough (X2)', async () => {
  const setUp = async () => {
    const w = world();
    let tick = 0;
    const now = () => new Date(Date.UTC(2026, 11, 14, 0, 0, tick++));
    const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'student-purge-folder-'));
    const outOf = (name) => path.join(folder, name);
    const plans = {};
    for (const [name, classId] of [['one', 'alg1-p1'], ['two', 'geo-p2']]) {
      plans[name] = { classId, sha: (await runStudentPurge(base(w, { outDir: outOf(name), classId, now }))).planSha256 }; // eslint-disable-line no-await-in-loop
    }
    const runOf = (name, extra = {}) => runStudentPurge(base(w, executeArgs(outOf(name), plans[name].sha, { classId: plans[name].classId, now, ...extra })));
    const verifyOne = () => verifyStudentPurge({ ...verifyArgs(w, outOf('one'), plans.one.sha), classId: plans.one.classId });
    return { w, folder, outOf, plans, runOf, verifyOne };
  };

  // X3: plan two's run throws before writing (its student still there); then another district's student is deleted.
  const x3 = await setUp();
  await x3.runOf('one');
  const rule = x3.w.permanentlyDeleteStudents;
  x3.w.permanentlyDeleteStudents = async (options) => { if (!options.dryRun) throw new Error('bad input'); return rule(options); };
  await assert.rejects(x3.runOf('two'), /bad input/);
  x3.w.permanentlyDeleteStudents = rule;
  assert.equal(JSON.parse(fs.readFileSync(path.join(x3.outOf('two'), STUDENT_PURGE_RECEIPT_FILE), 'utf8')).status, 'failed');
  assert.ok(x3.w.docs.has('stu-3'), 'plan two deleted nothing');
  assert.equal((await x3.verifyOne()).pass, true, 'nothing unexplained yet');
  x3.w.docs.delete('stu-other');
  const hidden = await x3.verifyOne();
  assert.equal(hidden.lines[3].status, VERIFY.FAIL, 'the failed plan\'s planned deletions do not explain the loss');
  assert.match(hidden.lines[3].info[0], new RegExp(`${x3.plans.two.sha.slice(0, 12)} \\(failed: only what it actually deleted\\)`));

  // X1: plan two done; its folder copied beside it; then another district's student is deleted.
  const x1 = await setUp();
  await x1.runOf('one');
  await x1.runOf('two');
  fs.cpSync(x1.outOf('two'), x1.outOf('two-copy'), { recursive: true });
  assert.equal((await x1.verifyOne()).pass, true);
  assert.equal((await x1.verifyOne()).lines[3].info[0].split(x1.plans.two.sha.slice(0, 12)).length - 1, 1, 'named once');
  x1.w.docs.delete('stu-other');
  assert.equal((await x1.verifyOne()).lines[3].status, VERIFY.FAIL, 'the copy does not count twice');

  // X2: a folder with only a dry-run file and a receipt carrying its sha256 (this project and district, ten roster rows),
  // and one with a plan file that is not that plan's: neither is counted.
  const x2 = await setUp();
  await x2.runOf('one');
  for (const [name, withPlan] of [['forged-two-files', false], ['forged-wrong-plan', true]]) {
    const dir = x2.outOf(name);
    fs.mkdirSync(dir);
    const forged = 'd'.repeat(63) + (withPlan ? '1' : '0');
    const dryText = JSON.stringify({ planSha256: forged, byCollection: { deleted: { grades: 10 }, rewritten: {} } });
    fs.writeFileSync(path.join(dir, STUDENT_PURGE_DRY_RUN_FILE), dryText);
    const receipt = { ...JSON.parse(fs.readFileSync(path.join(x2.outOf('one'), STUDENT_PURGE_RECEIPT_FILE), 'utf8')), planSha256: forged, status: 'done' };
    receipt.startedAt = '2026-12-14T23:59:59.000Z';
    receipt.dryRunSha256 = createHash('sha256').update(dryText).digest('hex');
    fs.writeFileSync(path.join(dir, STUDENT_PURGE_RECEIPT_FILE), JSON.stringify(receipt));
    if (withPlan) fs.copyFileSync(path.join(x2.outOf('two'), STUDENT_PURGE_PLAN_FILE), path.join(dir, STUDENT_PURGE_PLAN_FILE));
  }
  // And a real plan of ANOTHER project (its plan and dry-run files exactly as written), under a receipt forged to name
  // this project: the plan file says whose it is.
  const elsewhere = world();
  const otherDir = x2.outOf('another-project');
  const otherPlan = await runStudentPurge({ ...base(elsewhere, { outDir: otherDir }), project: 'demo-another-project' });
  const otherReceipt = { ...JSON.parse(fs.readFileSync(path.join(x2.outOf('one'), STUDENT_PURGE_RECEIPT_FILE), 'utf8')), planSha256: otherPlan.planSha256, status: 'done' };
  otherReceipt.startedAt = '2026-12-14T23:59:59.000Z';
  otherReceipt.dryRunSha256 = otherPlan.dryRunSha256;
  fs.writeFileSync(path.join(otherDir, STUDENT_PURGE_RECEIPT_FILE), JSON.stringify(otherReceipt));
  x2.w.docs.delete('stu-other');
  const forgedAway = await x2.verifyOne();
  assert.equal(forgedAway.lines[3].status, VERIFY.FAIL, 'no forgery explains the loss');
  assert.equal(forgedAway.lines[3].info[0], 'the receipts of other plans counted: none');
});

test('the lead\'s I2: a dry run that could not preview a student (failed, out of scope, not found, no answer) writes no plan, names the students only to the caller, and leaves --out as it was found', async () => {
  const shapes = [
    ['failed', { status: 'failed', error: { code: 'unavailable', message: 'the database did not answer' } }, 'failed (unavailable)'],
    ['out of scope', { status: 'outOfScope', reason: 'district' }, 'out of scope (district)'],
    ['re-created', { status: 'outOfScope', reason: 're-created' }, 'out of scope (re-created)'],
    ['not found', { status: 'notFound' }, 'not found'],
    ['no answer', null, 'no answer'],
  ];
  for (const [label, answer, reason] of shapes) {
    for (const existing of [false, true]) {
      const w = world();
      const planned = w.permanentlyDeleteStudents;
      w.permanentlyDeleteStudents = async (options) => {
        const result = await planned(options);
        if (!options.dryRun) return result;
        const results = result.results.flatMap((entry) => (entry.studentId !== 'stu-2' ? [entry] : answer ? [{ studentId: 'stu-2', ...answer }] : []));
        return { ...result, results };
      };
      const outDir = newDir();
      if (existing) fs.mkdirSync(outDir, { mode: 0o700 });
      // eslint-disable-next-line no-await-in-loop
      const refusal = await runStudentPurge(base(w, { outDir })).then(() => null, (error) => error);
      assert.ok(refusal instanceof StudentPurgeRefused, `${label}: refused (${refusal})`);
      assert.match(refusal.reasons[0], new RegExp(`^The rule's dry run could not preview 1 of 3 student\\(s\\): 1 ${reason.replace(/[()]/g, '\\$&')}\\.`), label);
      assert.deepEqual(refusal.students, [{ studentId: 'stu-2', reason }], `${label}: the student named, by id, to the caller`);
      assert.ok(!refusal.reasons.join(' ').includes('stu-'), `${label}: the reasons name nobody`);
      assert.deepEqual(existing ? fs.readdirSync(outDir) : fs.existsSync(outDir), existing ? [] : false, `${label}: --out as it was found`);
      assert.equal(w.calls.filter((call) => !call.dryRun).length, 0, `${label}: nothing deleted`);
    }
  }
});

test('the lead\'s I2: --execute refuses a dry-run file without a planned entry for every planned student (one made before the check, or an older shape), before anything is sent', async () => {
  for (const [label, count, change] of [
    ['an older shape (no status)', 3, (byStudent) => Object.fromEntries(Object.entries(byStudent).map(([id, { status, ...rest }]) => [id, rest]))], // eslint-disable-line no-unused-vars
    ['one student failed in it', 1, (byStudent) => ({ ...byStudent, 'stu-3': { ...byStudent['stu-3'], status: 'failed' } })],
    ['one student missing', 1, ({ 'stu-1': _gone, ...rest }) => rest], // eslint-disable-line no-unused-vars
  ]) {
    const w = world();
    const outDir = newDir();
    // eslint-disable-next-line no-await-in-loop
    const { planSha256: sha } = await runStudentPurge(base(w, { outDir }));
    const dryFile = path.join(outDir, STUDENT_PURGE_DRY_RUN_FILE);
    const dry = JSON.parse(fs.readFileSync(dryFile, 'utf8'));
    fs.writeFileSync(dryFile, `${JSON.stringify({ ...dry, byStudent: change(dry.byStudent) }, null, 2)}\n`);
    // eslint-disable-next-line no-await-in-loop
    await assert.rejects(runStudentPurge(base(w, executeArgs(outDir, sha))), (error) => {
      assert.ok(error instanceof StudentPurgeRefused, label);
      assert.match(error.reasons[0], new RegExp(`^student-purge-dry-run\\.json has no successful dry run for ${count} of 3 planned student\\(s\\)`), label);
      return true;
    });
    assert.equal(w.calls.filter((call) => !call.dryRun).length, 0, `${label}: nothing sent to the rule`);
    assert.equal(fs.existsSync(path.join(outDir, STUDENT_PURGE_JOURNAL_FILE)), false, `${label}: no journal, no run`);
    assert.equal(w.docs.size, 4, `${label}: every roster row still there`);
  }
});

test('the lead\'s I2, wider: every student finished but not as the dry run said is "done-with-mismatch", named in a note; KG23 counts such a sibling by what it actually deleted', async () => {
  const w = world();
  const outDir = newDir();
  const { planSha256: sha } = await runStudentPurge(base(w, { outDir }));
  const rule = w.permanentlyDeleteStudents;
  w.permanentlyDeleteStudents = async (options) => {
    const answer = await rule(options);
    return options.dryRun ? answer : { ...answer, byCollection: { ...answer.byCollection, deleted: { ...answer.byCollection.deleted, examSubmissions: 1 } } };
  };
  const result = await runStudentPurge(base(w, executeArgs(outDir, sha)));
  assert.deepEqual([result.outcome, result.finishedAll, result.failedStudents], ['done-with-mismatch', true, 0]);
  const receipt = JSON.parse(fs.readFileSync(path.join(outDir, STUDENT_PURGE_RECEIPT_FILE), 'utf8'));
  assert.equal(receipt.status, 'done-with-mismatch');
  assert.deepEqual(receipt.notes, ['what the run deleted is not what the plan\'s dry run said, in: deleted examSubmissions']);
  assert.equal(fs.existsSync(path.join(outDir, STUDENT_PURGE_JOURNAL_FILE)), false, 'every student finished: nothing to resume, the journal goes');
  // As planned: "done", no note.
  const w2 = world();
  const out2 = newDir();
  const planned = await runStudentPurge(base(w2, { outDir: out2 }));
  assert.equal((await runStudentPurge(base(w2, executeArgs(out2, planned.planSha256)))).outcome, 'done');
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(out2, STUDENT_PURGE_RECEIPT_FILE), 'utf8')).notes, []);
});

test('the lead\'s I2, wider: KG23 counts a sibling plan whose receipt says "done-with-mismatch" by what it actually deleted, not by its plan', async () => {
  const w = world();
  let tick = 0;
  const now = () => new Date(Date.UTC(2026, 11, 14, 0, 0, tick++));
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'student-purge-folder-'));
  const plans = {};
  for (const [name, classId] of [['one', 'alg1-p1'], ['two', 'geo-p2']]) {
    plans[name] = { classId, sha: (await runStudentPurge(base(w, { outDir: path.join(folder, name), classId, now }))).planSha256 }; // eslint-disable-line no-await-in-loop
  }
  const runOf = (name) => runStudentPurge(base(w, executeArgs(path.join(folder, name), plans[name].sha, { classId: plans[name].classId, now })));
  await runOf('one');
  const rule = w.permanentlyDeleteStudents;
  // Plan two's run finishes its student but says it deleted no roster row: not as planned.
  w.permanentlyDeleteStudents = async (options) => {
    const answer = await rule(options);
    return options.dryRun ? answer : { ...answer, byCollection: { ...answer.byCollection, deleted: {} } };
  };
  assert.equal((await runOf('two')).outcome, 'done-with-mismatch');
  w.permanentlyDeleteStudents = rule;
  const verified = await verifyStudentPurge({ ...verifyArgs(w, path.join(folder, 'one'), plans.one.sha), classId: plans.one.classId });
  assert.match(verified.lines[3].info[0], new RegExp(`${plans.two.sha.slice(0, 12)} \\(done-with-mismatch: only what it actually deleted\\)`));
  assert.equal(verified.lines[3].status, VERIFY.FAIL, 'its roster row\'s loss is not explained by a deletion it does not report');
});

test('the lead\'s I2, wider: a student sent to the rule whom its answer does not name is failed ("no answer"), never left out of the count', async () => {
  const w = world();
  const outDir = newDir();
  const { planSha256: sha } = await runStudentPurge(base(w, { outDir }));
  const rule = w.permanentlyDeleteStudents;
  w.permanentlyDeleteStudents = async (options) => {
    if (options.dryRun) return rule(options);
    const answer = await rule({ ...options, studentIds: options.studentIds.slice(0, 1) });
    return answer;
  };
  const result = await runStudentPurge(base(w, executeArgs(outDir, sha)));
  assert.deepEqual([result.outcome, result.finishedStudents, result.failedStudents, result.failures], ['incomplete', 1, 2, { 'no answer': 2 }]);
  w.permanentlyDeleteStudents = rule;
  const resumed = await runStudentPurge(base(w, executeArgs(outDir, sha, { resume: true })));
  assert.deepEqual([resumed.outcome, resumed.finishedStudents, resumed.failedStudents], ['done', 3, 0]);
});

test('the lead\'s I2, wider: --verify line 2 fails when the rule\'s dry run cannot preview a planned student (failed, out of scope, no answer), though its counts are empty', async () => {
  for (const [label, answer, why] of [
    ['failed', { status: 'failed', error: { code: 'unavailable' } }, '1 failed (unavailable)'],
    ['out of scope', { status: 'outOfScope', reason: 'district' }, '1 out of scope (district)'],
    ['no answer', null, '1 no answer'],
  ]) {
    const w = world();
    const outDir = newDir();
    const { planSha256: sha } = await runStudentPurge(base(w, { outDir })); // eslint-disable-line no-await-in-loop
    await runStudentPurge(base(w, executeArgs(outDir, sha))); // eslint-disable-line no-await-in-loop
    const rule = w.permanentlyDeleteStudents;
    w.permanentlyDeleteStudents = async (options) => {
      const result = await rule(options);
      if (!options.dryRun) return result;
      // Every planned student is gone (notFound), but one is answered as the label says.
      const results = options.studentIds.flatMap((studentId) => (studentId !== 'stu-2' ? [{ studentId, status: 'notFound' }] : answer ? [{ studentId, ...answer }] : []));
      return { ...result, results, byCollection: { deleted: {}, rewritten: {} } };
    };
    const verified = await verifyStudentPurge(verifyArgs(w, outDir, sha)); // eslint-disable-line no-await-in-loop
    assert.equal(verified.lines[1].status, VERIFY.FAIL, label);
    assert.match(verified.lines[1].why, new RegExp(`the rule's dry run could not preview 1 planned student\\(s\\): ${why.replace(/[()]/g, '\\$&')}`), label);
    // With every planned student notFound, line 2 passes.
    w.permanentlyDeleteStudents = async (options) => {
      const result = await rule(options);
      return options.dryRun ? { ...result, results: options.studentIds.map((studentId) => ({ studentId, status: 'notFound' })), byCollection: { deleted: {}, rewritten: {} } } : result;
    };
    assert.equal((await verifyStudentPurge(verifyArgs(w, outDir, sha))).lines[1].status, VERIFY.PASS, `${label}: control`); // eslint-disable-line no-await-in-loop
  }
});

test('the lead\'s I2 sweep: no answer is ever read as nothing: a dry run without totals or byCollection, or a planned answer without its counts, refuses the plan; a run without byCollection is named; --verify fails lines 2 and 3 on an answer without counts', async () => {
  // The plan.
  for (const [label, change, expected] of [
    ['no byCollection', (answer) => ({ ...answer, byCollection: undefined }), /gave no totals or no byCollection/],
    ['byCollection without its groups', (answer) => ({ ...answer, byCollection: {} }), /gave no totals or no byCollection/],
    ['no totals', (answer) => ({ ...answer, totals: undefined }), /gave no totals or no byCollection/],
    ['a planned answer without its counts', (answer) => ({ ...answer, results: answer.results.map((entry) => (entry.studentId === 'stu-2' ? { studentId: 'stu-2', status: 'planned' } : entry)) }), /1 planned without its counts\./],
  ]) {
    const w = world();
    const rule = w.permanentlyDeleteStudents;
    w.permanentlyDeleteStudents = async (options) => (options.dryRun ? change(await rule(options)) : rule(options));
    const outDir = newDir();
    await assert.rejects(runStudentPurge(base(w, { outDir })), (error) => error instanceof StudentPurgeRefused && expected.test(error.reasons.join(' ')), label); // eslint-disable-line no-await-in-loop
    assert.equal(fs.existsSync(outDir), false, `${label}: --out as it was found`);
  }
  // The run: an answer without byCollection is named in the receipt's notes.
  const w = world();
  const outDir = newDir();
  const { planSha256: sha } = await runStudentPurge(base(w, { outDir }));
  const rule = w.permanentlyDeleteStudents;
  w.permanentlyDeleteStudents = async (options) => (options.dryRun ? rule(options) : { ...(await rule(options)), byCollection: undefined });
  const result = await runStudentPurge(base(w, executeArgs(outDir, sha)));
  assert.ok(result.notes.includes('a run\'s answer gave no byCollection: actual leaves out what that run deleted'), JSON.stringify(result.notes));
  assert.equal(result.outcome, 'done-with-mismatch', 'and what it deleted is not what was planned');
  // --verify: line 2 with a byCollection without its groups; line 3 with a search that gives no counts.
  w.permanentlyDeleteStudents = async (options) => (options.dryRun ? { ...(await rule(options)), results: options.studentIds.map((studentId) => ({ studentId, status: 'notFound' })), byCollection: {} } : rule(options));
  const verified = await verifyStudentPurge({ ...verifyArgs(w, outDir, sha), findStudentTraces: async () => ({ places: [], read: 0 }) });
  assert.equal(verified.lines[1].status, VERIFY.FAIL);
  assert.match(verified.lines[1].why, /the rule's dry run gave no byCollection/);
  assert.equal(verified.lines[2].status, VERIFY.FAIL);
  assert.match(verified.lines[2].why, /the search could not be run: the search gave no counts \(byCollection\)/);
});

// ---- DEACT item 3: the sign-in accounts the purge deletes, totalled and printed. A rehearsal deleted 7 sign-in accounts
// for 6 students and no line said so. In the stand-in, stu-1 has a Google account linked beside their ID-and-PIN
// account (2), every other student only their own (1). ----
const signInFields = (receipt) => [receipt.signInAccountsDeleted, receipt.signInAccountsNotCounted, receipt.signInAccountsExact, receipt.signInAccountsPlanned, receipt.signInAccountsAsPlanned];

test('DEACT item 3: the plan keeps each student\'s sign-in accounts and their total; the run adds up those deleted, prints them, and the receipt keeps them beside the plan\'s', async () => {
  const w = world();
  const outDir = newDir();
  // Two students, one with a linked Google account: three accounts.
  const planned = await runStudentPurge(base(w, { outDir, studentIds: ['stu-1', 'stu-2'] }));
  assert.equal(planned.signInAccounts, 3);
  const dry = JSON.parse(fs.readFileSync(path.join(outDir, STUDENT_PURGE_DRY_RUN_FILE), 'utf8'));
  assert.equal(dry.signInAccounts, 3, 'the total, beside the dry run\'s totals');
  assert.deepEqual(Object.fromEntries(Object.entries(dry.byStudent).map(([id, entry]) => [id, entry.signInAccounts])), { 'stu-1': 2, 'stu-2': 1 }, 'each student\'s own');
  assert.equal(planSignInAccountsLine(planned.signInAccounts), 'Sign-in accounts the purge would delete: 3 (each student\'s ID-and-PIN account and any Google account linked to them; teachers\' accounts are never deleted).');
  assert.equal(planSignInAccountsLine(null), 'Sign-in accounts the purge would delete: not counted (the rule\'s dry run did not say for every student).');
  const done = await runStudentPurge(base(w, executeArgs(outDir, planned.planSha256, { studentIds: ['stu-1', 'stu-2'] })));
  assert.deepEqual(done.signInAccounts, { deleted: 3, notCounted: 0, cutOff: false, retried: 0, planned: 3, asPlanned: 3 });
  assert.equal(runSignInAccountsLine(done.signInAccounts, { finishedAll: done.finishedAll }), 'Sign-in accounts deleted: 3; the plan\'s dry run said 3 would be.');
  const receipt = receiptIn(outDir);
  assert.deepEqual(signInFields(receipt), [3, 0, true, 3, 3]);
  // --verify: one information line on line 1, the receipt's total beside the plan's; it does not change PASS or FAIL.
  const checked = await verifyStudentPurge(verifyArgs(w, outDir, planned.planSha256, { studentIds: ['stu-1', 'stu-2'] }));
  assert.deepEqual(checked.lines[0].info, ['sign-in accounts: the receipt says 3 deleted; the plan\'s dry run said 3 would be']);
  assert.equal(checked.lines[0].status, VERIFY.PASS);
  assert.equal(verifySignInAccountsInfo({}, 3), 'sign-in accounts: the receipt does not count them (written by an older tool)');
  assert.equal(verifySignInAccountsInfo({ signInAccountsDeleted: 2, signInAccountsNotCounted: 0, signInAccountsExact: false }, null), 'sign-in accounts: the receipt says at least 2 deleted (the run\'s count may be short of what was deleted: the run\'s line says why); the plan\'s total is not known (its dry-run file was written by an older tool)');
});

test('DEACT item 3: after a stop and --resume the total covers every student finished across the runs (as KG5 adds up the plan\'s counts)', async () => {
  const w = world();
  const outDir = newDir();
  const { planSha256: sha, signInAccounts } = await runStudentPurge(base(w, { outDir }));
  assert.equal(signInAccounts, 4, 'stu-1 two, stu-2 and stu-3 one each');
  world.failing = ['stu-2'];
  const first = await runStudentPurge(base(w, executeArgs(outDir, sha)));
  world.failing = undefined;
  // Part-way: stu-1 (2) and stu-3 (1) finished; the plan said 3 for them, 4 for all.
  assert.deepEqual(first.signInAccounts, { deleted: 3, notCounted: 0, cutOff: false, retried: 0, unfinished: 1, planned: 4, asPlanned: 3 });
  assert.equal(runSignInAccountsLine(first.signInAccounts, { finishedAll: first.finishedAll }), 'Sign-in accounts deleted: at least 3; 1 student(s) failed and are not finished: accounts the run deleted for them are not counted; the plan\'s dry run said 3 would be for the students finished, 4 for all.');
  assert.deepEqual(signInFields(receiptIn(outDir)), [3, 0, false, 4, 3]);
  const resumed = await runStudentPurge(base(w, executeArgs(outDir, sha, { resume: true })));
  assert.equal(resumed.finishedAll, true);
  // Every run: the first run's two students and the resume's one, not only the last run's. stu-2 failed in the first
  // run: what it deleted of theirs is counted only if it wrote their audit entry, so the total is "at least".
  assert.deepEqual(signInFields(receiptIn(outDir)), [4, 0, false, 4, 4]);
  assert.equal(runSignInAccountsLine(resumed.signInAccounts, { finishedAll: true }), 'Sign-in accounts deleted: at least 4; 1 student(s) failed in a run and were finished by another: accounts the failed run deleted are counted only if it wrote their audit entry; the plan\'s dry run said 4 would be.');
});

test('DEACT item 3: a student finished in a run that was cut off is counted from their audit entry; one the rule found already gone is said to be not counted', async () => {
  const w = world();
  const outDir = newDir();
  const { planSha256: sha } = await runStudentPurge(base(w, { outDir }));
  // Cut off after the rule finished stu-1 (a dropped connection): the run never answered, the journal has stu-1.
  const rule = w.permanentlyDeleteStudents;
  const cutOff = async (options) => {
    if (options.dryRun) return rule(options);
    await rule({ ...options, studentIds: options.studentIds.slice(0, 1) });
    throw new Error('the operator\'s connection dropped');
  };
  await assert.rejects(runStudentPurge({ ...base(w, executeArgs(outDir, sha)), permanentlyDeleteStudents: cutOff }), /connection dropped/);
  const resumed = await runStudentPurge(base(w, executeArgs(outDir, sha, { resume: true })));
  assert.equal(resumed.finishedAll, true);
  assert.deepEqual(signInFields(receiptIn(outDir)), [4, 0, false, 4, 4], 'stu-1\'s two accounts from their audit entry, the others from the rule\'s answer');
  // The run that was cut off may have deleted accounts it never counted (the rule deletes every student's first): "at least".
  assert.equal(runSignInAccountsLine(resumed.signInAccounts, { finishedAll: true }), 'Sign-in accounts deleted: at least 4; a run was cut off: it may have deleted accounts it never counted (the rule deletes every student\'s accounts before it finishes the first); the plan\'s dry run said 4 would be.');
  // Already gone when sent (the stand-in's notFound): nothing of theirs is counted, and the line says so.
  const w2 = world();
  const other = newDir();
  const { planSha256 } = await runStudentPurge(base(w2, { outDir: other }));
  const original = w2.permanentlyDeleteStudents;
  const goneFirst = async (args) => { if (!args.dryRun) w2.docs.delete('stu-3'); return original(args); };
  const done = await runStudentPurge({ ...base(w2, executeArgs(other, planSha256)), permanentlyDeleteStudents: goneFirst });
  assert.deepEqual(done.signInAccounts, { deleted: 3, notCounted: 1, cutOff: false, retried: 0, planned: 4, asPlanned: 3 });
  // A student whose run failed after their accounts and audit entry (as at the identity records): --resume's answer counts
  // 0 for them (the accounts were already gone); their audit entry, written by the run that failed, says 1.
  const w3 = world();
  const third = newDir();
  const { planSha256: thirdSha } = await runStudentPurge(base(w3, { outDir: third }));
  world.failing = ['stu-2'];
  await runStudentPurge(base(w3, executeArgs(third, thirdSha)));
  world.failing = undefined;
  w3.audits.set('deleted-student:receipt-stu-2', 1);
  const rule3 = w3.permanentlyDeleteStudents;
  const answersZero = async (options) => {
    const answer = await rule3(options);
    return options.dryRun ? answer : { ...answer, results: answer.results.map((entry) => ({ ...entry, deletedAuthUsers: 0 })) };
  };
  await runStudentPurge({ ...base(w3, executeArgs(third, thirdSha, { resume: true })), permanentlyDeleteStudents: answersZero });
  assert.deepEqual(signInFields(receiptIn(third)), [4, 0, false, 4, 4], 'stu-2 counted from their audit entry, not the resume\'s 0');
  assert.equal(runSignInAccountsLine(done.signInAccounts, { finishedAll: done.finishedAll }), 'Sign-in accounts deleted: at least 3; 1 finished student(s) not counted (already gone when sent, or finished in a run that was cut off with no audit entry found for them); the plan\'s dry run said 4 would be.');
});

test('DEACT item 3: a dry-run file written by an older tool (no sign-in accounts) is still carried out; the run says the plan\'s total is not known', async () => {
  const w = world();
  const outDir = newDir();
  const { planSha256: sha } = await runStudentPurge(base(w, { outDir }));
  const dryFile = path.join(outDir, STUDENT_PURGE_DRY_RUN_FILE);
  const { signInAccounts: _total, ...dry } = JSON.parse(fs.readFileSync(dryFile, 'utf8')); // eslint-disable-line no-unused-vars
  const older = { ...dry, byStudent: Object.fromEntries(Object.entries(dry.byStudent).map(([id, { signInAccounts: _n, ...entry }]) => [id, entry])) }; // eslint-disable-line no-unused-vars
  fs.writeFileSync(dryFile, `${JSON.stringify(older, null, 2)}\n`);
  const done = await runStudentPurge(base(w, executeArgs(outDir, sha)));
  assert.equal(done.outcome, 'done');
  assert.deepEqual(signInFields(receiptIn(outDir)), [4, 0, true, null, null]);
  assert.equal(runSignInAccountsLine(done.signInAccounts, { finishedAll: true }), 'Sign-in accounts deleted: 4; the plan\'s total is not known (its dry-run file was written by an older tool, which did not count them).');
  const checked = await verifyStudentPurge(verifyArgs(w, outDir, sha));
  assert.deepEqual(checked.lines[0].info, ['sign-in accounts: the receipt says 4 deleted; the plan\'s total is not known (its dry-run file was written by an older tool)']);
  // A rule that does not say: the plan keeps null, never 0.
  world.noAccountCounts = true;
  try {
    const silent = await runStudentPurge(base(world(), { outDir: newDir() }));
    assert.equal(silent.signInAccounts, null);
  } finally {
    world.noAccountCounts = undefined;
  }
});

test('accounts that cannot be listed refuse the plan and leave --out as it was found', async () => {
  const w = world();
  const outDir = newDir();
  const failing = { listUsers: async () => { throw new Error('the sign-in service did not answer'); } };
  await assert.rejects(runStudentPurge(base(w, { outDir, auth: failing })), /did not answer/);
  assert.equal(fs.existsSync(outDir) && fs.readdirSync(outDir).length > 0, false);
});

test('accounts that cannot be read at --verify fail line 5, whatever is acknowledged', async () => {
  const w = world();
  const outDir = newDir();
  const { planSha256: sha } = await runStudentPurge(base(w, { outDir }));
  await runStudentPurge(base(w, executeArgs(outDir, sha)));
  const failing = { listUsers: async () => { throw new Error('the sign-in service did not answer'); } };
  for (const acknowledgedLeftovers of [null, 1]) {
    const checked = await verifyStudentPurge(verifyArgs(w, outDir, sha, { auth: failing, acknowledgedLeftovers }));
    assert.equal(checked.lines[4].status, VERIFY.FAIL);
    assert.equal(checked.pass, false);
  }
});

test('a run with a student that failed never calls its account count exact: the rule may have deleted theirs before it failed', async () => {
  const w = world();
  const outDir = newDir();
  const { planSha256: sha } = await runStudentPurge(base(w, { outDir }));
  world.failing = ['stu-2'];
  const first = await runStudentPurge(base(w, executeArgs(outDir, sha)));
  world.failing = undefined;
  const receipt = JSON.parse(fs.readFileSync(path.join(outDir, STUDENT_PURGE_RECEIPT_FILE), 'utf8'));
  assert.deepEqual([receipt.signInAccountsDeleted, receipt.signInAccountsExact], [3, false]);
  assert.match(runSignInAccountsLine(first.signInAccounts, { finishedAll: first.finishedAll }), /^Sign-in accounts deleted: at least 3; 1 student\(s\) failed and are not finished/);
  await runStudentPurge(base(w, executeArgs(outDir, sha, { resume: true })));
  assert.equal(JSON.parse(fs.readFileSync(path.join(outDir, STUDENT_PURGE_RECEIPT_FILE), 'utf8')).signInAccountsExact, false, 'and still not after they are finished');
});
