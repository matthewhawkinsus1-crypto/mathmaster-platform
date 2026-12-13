// THE FRESH START'S STUDENT PURGE: the operator's wrapper around the owner's
// deletion rule (decision 60), run for a set of students at once.
//
// This file defines NO rule of its own. What a student's records are, what is
// deleted, scrubbed or kept, and in what order, is the rule's: the batch
// deletion `permanentlyDeleteStudents({ db, auth, actor, studentIds,
// deleteKeptRecords, dryRun, onStudentDone })` in
// functions/lib/studentDeletionBatch.js (the rostering lane's; the
// permanentlyDeleteStudent callable is a thin caller of the same). Its
// contract, as that lane fixed it on 2026-12-12:
//   - db and auth are handed in (here: the one opener's); `actor` { uid, email }
//     is recorded in each student's audit entry;
//   - dryRun writes nothing and deletes no account: counts per student, totals;
//   - onStudentDone(studentId, { receipt, counts }) fires only after that
//     student's audit entry is written and identity records (the roster row
//     last) are gone, so a student the journal names is finished;
//   - one student's failure does not stop the others: it comes back on that
//     student's result, status "failed"; only a failure in the shared phase
//     stops the batch, every student not done then "failed"; a student already
//     gone comes back "notFound"; every stage is safe to run again;
//   - it rejects only on bad input, before anything is written;
//   - the sign-in accounts are deleted by the rule, not separately;
//   - kept records (contact logs, family messages, conduct, merges, audit
//     entries) are kept unless deleteKeptRecords.
// The batch runs inside the request wrapper's own helper for the NAMED district
// (runInDistrict), as a scheduled job's pass does; the rule takes no district.
//
// What this adds, as the safety audit's rules ask of every operator tool:
//   PLAN      the students, read from the live roster (grades): all of one
//             district's, or one class's, or a list of ids. Counts only on the
//             screen; the named list in student-purge-plan.json (0600, in a new
//             0700 --out), with its canonical sha256. Then the rule's dry run.
//   EXECUTE   only with that sha256 typed back, the plan file read back exactly
//             as written, the roster now still the plan, a managed export named
//             (recorded verbatim; THIS TOOL CANNOT CHECK GOOGLE'S EXPORT), the
//             operator named, and, to delete the kept records, one extra typed
//             confirmation for the whole batch.
//   RESUME    a journal of each finished student (written to a new file and
//             renamed over its name); the same command with --resume finishes
//             what a cut-off run left and never repeats a finished student.
//   RECEIPT   pending before the first deletion, then done or failed: counts,
//             the operator, the plan, the managed export as typed. No student.

import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

import { isConnectionProbe } from '../../functions/shared/connectionProbe.js';
import { resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';

export const STUDENT_PURGE_PLAN_FILE = 'student-purge-plan.json';
export const STUDENT_PURGE_DRY_RUN_FILE = 'student-purge-dry-run.json';
export const STUDENT_PURGE_JOURNAL_FILE = 'student-purge-journal.json';
export const STUDENT_PURGE_RECEIPT_FILE = 'student-purge-receipt.json';
export const STUDENT_PURGE_PLAN_KIND = 'mathmaster-student-purge-plan';
export const ROSTER_COLLECTION = 'grades';
export const DISTRICT_RECORDS = 'districts';
export const MANAGED_EXPORT_NOTE = 'Typed by the operator. This tool cannot check Google\'s managed export: that the export exists and restores was checked by hand (the restore test into a scratch project).';
/** The owner's decision (2026-12-12): the managed export taken before the fresh-start purge is kept until this day. */
export const MANAGED_EXPORT_KEPT_UNTIL = '2027-06-30';

/** A refusal before anything was deleted. `reasons` is every reason found. */
export class StudentPurgeRefused extends Error {
  constructor(reasons) {
    super(reasons.join('\n'));
    this.name = 'StudentPurgeRefused';
    this.reasons = reasons;
  }
}

const canonical = (value) => {
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`;
  if (value && typeof value === 'object') return `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${canonical(value[key])}`).join(',')}}`;
  return JSON.stringify(value);
};
export const planSha256 = (plan) => createHash('sha256').update(canonical(plan)).digest('hex');

/** The confirmation that deleting the kept records too needs, for a batch of `count` students. */
export const keptRecordsConfirmation = (count) => `DELETE KEPT RECORDS OF ${count} STUDENTS`;

const nameOf = (data) => [data.firstName, data.lastName].filter(Boolean).join(' ') || String(data.name ?? '');

/**
 * The students in scope, read from the roster: { students: [{ studentId, name, classId }] (by id), leftOut }.
 * A roster row of the named district is one whose `district` names it, or, while records carry no district yet,
 * one with none when `assumeCurrent` (the named district is the program's current one). `classId` narrows to one
 * class; `studentIds` to a list, every id of which must be on the roster (else refused) unless `listMayBeShort`: a run
 * of a reviewed plan reads the list's students still on the roster, and the journal says what became of the rest (KG19).
 */
export const studentsInScope = async ({ db, district, assumeCurrent = false, classId = null, studentIds = null, listMayBeShort = false }) => {
  const snapshot = await db.collection(ROSTER_COLLECTION).get();
  const leftOut = { otherDistrict: 0, noDistrict: 0, testConnection: 0 };
  const rows = [];
  for (const doc of snapshot.docs) {
    // The connection check's own document (functions/shared/connectionProbe.js): not a student (the audit's P2).
    if (isConnectionProbe(ROSTER_COLLECTION, doc.id)) { leftOut.testConnection += 1; continue; }
    const data = doc.data() ?? {};
    if (typeof data.district === 'string' && data.district) {
      if (data.district !== district) { leftOut.otherDistrict += 1; continue; }
    } else if (!assumeCurrent) { leftOut.noDistrict += 1; continue; }
    if (classId !== null && data.classId !== classId) continue;
    rows.push({ studentId: doc.id, name: nameOf(data), classId: String(data.classId ?? '') });
  }
  let students = rows;
  if (studentIds !== null) {
    const wanted = new Set(studentIds);
    const found = new Set(rows.map((row) => row.studentId));
    const missing = [...wanted].filter((id) => !found.has(id));
    if (missing.length && !listMayBeShort) throw new StudentPurgeRefused([`${missing.length} student id(s) of the list are not on this district's roster. Nothing was planned or deleted. Correct the list (it is not printed here: it names students).`]);
    students = rows.filter((row) => wanted.has(row.studentId));
  }
  students.sort((a, b) => (a.studentId < b.studentId ? -1 : a.studentId > b.studentId ? 1 : 0));
  return { students, leftOut };
};

/**
 * The named district, checked (the lead, 2026-12-12): it must be in the program's own list; if its record exists,
 * the record must say "active". In the owner's order the purge comes BEFORE the record is written, so with no record
 * this says so ('none') and goes on. Returns 'active' or 'none'; refuses otherwise.
 */
export const districtCheck = async ({ db, district }) => {
  try {
    resolveDistrictProfile({ districtId: district });
  } catch {
    throw new StudentPurgeRefused([`--district ${district} is not a district in the program's own list. Nothing was planned or deleted.`]);
  }
  const record = await db.collection(DISTRICT_RECORDS).doc(district).get();
  if (!record.exists) return 'none';
  const status = record.data()?.status;
  if (status !== 'active') throw new StudentPurgeRefused([`The record of ${district} says "${status}", not "active". A district that is ending is deleted by its own purge (scripts/purge-district-data.mjs). Nothing was planned or deleted.`]);
  return 'active';
};

/** Counts only, for the screen: never a student's id or name. */
export const planCounts = (students) => ({ students: students.length, classes: new Set(students.map((row) => row.classId)).size });

const writeNew = (file, text) => fs.writeFileSync(file, text, { flag: 'wx', mode: 0o600 });
/** Written to a new file, then renamed over its name: a link planted at the name is replaced, never followed. */
const replace = (file, text) => {
  const next = `${file}.next`;
  fs.rmSync(next, { force: true });
  fs.writeFileSync(next, text, { flag: 'wx', mode: 0o600 });
  fs.renameSync(next, file);
};
const directoryIsNew = (dir) => !fs.existsSync(dir) || fs.readdirSync(dir).length === 0;
/** Counts nested one level (`{ group: { name: n } }`) added into `into`. */
const addCounts = (into, counts) => {
  for (const [group, byName] of Object.entries(counts ?? {})) {
    if (!byName || typeof byName !== 'object') continue;
    into[group] ??= {};
    for (const [name, count] of Object.entries(byName)) into[group][name] = (into[group][name] ?? 0) + (Number(count) || 0);
  }
  return into;
};
/** The plan's dry-run file, read back if it is this plan's; else null. */
const readDryRun = (outDir, plan) => {
  try {
    const dry = JSON.parse(fs.readFileSync(path.join(outDir, STUDENT_PURGE_DRY_RUN_FILE), 'utf8'));
    return dry?.planSha256 === plan && dry.byStudent && typeof dry.byStudent === 'object' ? dry : null;
  } catch {
    return null;
  }
};

/** The plan's text read back, exactly as written, with its own sha256 that --plan must equal. Else refused. */
export const reviewedPlan = (outDir, plan) => {
  const file = path.join(outDir, STUDENT_PURGE_PLAN_FILE);
  let text = null;
  let parsed = null;
  try {
    text = fs.readFileSync(file, 'utf8');
    parsed = JSON.parse(text);
  } catch {
    parsed = null;
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new StudentPurgeRefused([`The reviewed plan (${STUDENT_PURGE_PLAN_FILE}) is not in ${outDir}, or cannot be read. --plan is used only beside the plan it was printed for. Nothing was deleted.`]);
  }
  if (text !== `${JSON.stringify(parsed, null, 2)}\n`) {
    throw new StudentPurgeRefused([`The text of ${STUDENT_PURGE_PLAN_FILE} is not exactly as it was written (a key written twice, or anything else changed in it). Nothing was deleted.`]);
  }
  const { planSha256: written, ...reviewed } = parsed;
  const sha = planSha256(reviewed);
  if (sha !== written || sha !== plan) {
    throw new StudentPurgeRefused([`The plan in ${STUDENT_PURGE_PLAN_FILE} is not the plan --plan was printed for: it was edited, reordered or cut after it was written. Nothing was deleted.`]);
  }
  return reviewed;
};

/**
 * The purge, planned (execute false) or carried out. Returns { outcome, counts, ... } and throws
 * StudentPurgeRefused, having deleted nothing, on any refusal.
 *
 * `permanentlyDeleteStudents` is the rule's batch function; `runInDistrict(district, work)` runs work inside the
 * request wrapper's helper for that district; `actor` { uid, email } goes into each audit entry. All handed in.
 */
export const runStudentPurge = async ({
  db, auth, permanentlyDeleteStudents, runInDistrict, actor, project, district, assumeCurrent = false, classId = null, studentIds = null,
  outDir, execute = false, plan = null, operator = '', managedExport = '', deleteKeptRecords = false,
  keptRecordsTyped = '', resume = false, tool = {}, now = () => new Date(), checkoutVouchedBy = null,
}) => {
  if (typeof permanentlyDeleteStudents !== 'function') throw new StudentPurgeRefused(['The rule\'s batch deletion (permanentlyDeleteStudents) is not in this checkout. Nothing was planned or deleted.']);
  if (typeof runInDistrict !== 'function') throw new StudentPurgeRefused(['No district helper was handed in. Nothing was planned or deleted.']);
  if (!actor?.uid || !actor?.email) throw new StudentPurgeRefused(['No actor { uid, email } for the audit entries. Nothing was planned or deleted.']);
  if (!outDir) throw new StudentPurgeRefused(['--out <new-directory> is needed: the plan, and later the journal and the receipt, are written there.']);
  const districtRecord = await districtCheck({ db, district });
  const scope = { classId, studentIdsFromFile: studentIds !== null };
  // A run reads the listed students still on the roster: those a stopped run finished are gone from it, and the journal,
  // read below, decides what that means (the break rehearsal's KG19). A plan reads them all, or refuses.
  const current = await studentsInScope({ db, district, assumeCurrent, classId, studentIds, listMayBeShort: execute });
  // The plan's scope goes to the rule too, so the rule can refuse a student whose roster row is there but outside it
  // (the audit's P1b, its second line; a rule without the check ignores it, and this tool's own check is the first).
  const expectedScope = { district, noDistrictIsThisDistrict: Boolean(assumeCurrent), classId };
  const deleteStudents = (ids, options) => runInDistrict(district, () => permanentlyDeleteStudents({ db, auth, actor, studentIds: ids, deleteKeptRecords: Boolean(deleteKeptRecords), expectedScope, ...options }));

  if (!execute) {
    // ---- THE PLAN: the named list in a new directory, then the rule's dry run over the same students. ----
    if (!directoryIsNew(outDir)) throw new StudentPurgeRefused([`--out ${outDir} is not empty: give a new directory for the plan.`]);
    const madeTheDirectory = !fs.existsSync(outDir);
    // A run whose checkout another project's deployment vouches for (a restored copy has no functions) says so in its
    // plan, under the sha256 typed back: the run must name the same project, and the receipt records it.
    const planned = { kind: STUDENT_PURGE_PLAN_KIND, project, district, scope, deleteKeptRecords: Boolean(deleteKeptRecords), checkoutVouchedBy: checkoutVouchedBy || null, students: current.students };
    const sha = planSha256(planned);
    fs.mkdirSync(outDir, { recursive: true, mode: 0o700 });
    writeNew(path.join(outDir, STUDENT_PURGE_PLAN_FILE), `${JSON.stringify({ ...planned, planSha256: sha }, null, 2)}\n`);
    let dryRun;
    try {
      dryRun = await deleteStudents(current.students.map((row) => row.studentId), { dryRun: true });
    } catch (error) {
      // A plan whose dry run fails is no plan: --out is left as it was found, so the same command can run again (P2).
      if (madeTheDirectory) fs.rmSync(outDir, { recursive: true, force: true });
      else fs.rmSync(path.join(outDir, STUDENT_PURGE_PLAN_FILE), { force: true });
      throw error;
    }
    const totals = dryRun?.totals ?? {};
    // Each student's own dry-run counts, by collection (the dry run's names), kept beside the plan: the receipt adds them
    // up for the students finished, so a finished purge's receipt equals the plan's dry run, literally (the break
    // rehearsal's KG5).
    const byStudent = Object.fromEntries((dryRun?.results ?? []).map((entry) => [entry.studentId, {
      wouldDelete: entry.counts?.wouldDelete ?? {}, wouldRewrite: entry.counts?.wouldRewrite ?? {}, kept: entry.keptRecords ?? {},
    }]));
    writeNew(path.join(outDir, STUDENT_PURGE_DRY_RUN_FILE), `${JSON.stringify({ planSha256: sha, totals, byStudent }, null, 2)}\n`);
    return { outcome: 'planned', planSha256: sha, counts: planCounts(current.students), leftOut: current.leftOut, districtRecord, dryRun: totals, checkoutVouchedBy: planned.checkoutVouchedBy };
  }

  // ---- THE EXECUTION: everything checked before the first deletion. ----
  const reasons = [];
  if (!plan) reasons.push('--execute needs --plan <sha256>, the plan\'s, typed back.');
  if (!operator) reasons.push('--execute needs --operator "<your full name>": the receipt says by whom.');
  if (!String(managedExport).trim()) reasons.push('--execute needs --managed-export <operation name or gs:// path>: the managed export taken before this purge. It is recorded as typed; this tool cannot check it.');
  if (reasons.length) throw new StudentPurgeRefused(reasons);
  const reviewed = reviewedPlan(outDir, plan);
  if (reviewed.project !== project || reviewed.district !== district) {
    throw new StudentPurgeRefused([`The plan is for project ${reviewed.project}, district ${reviewed.district}; this run is for ${project}, ${district}. Nothing was deleted.`]);
  }
  if (canonical(reviewed.scope) !== canonical(scope)) throw new StudentPurgeRefused(['The plan was made for another scope (--class, --students-file). Run this with the plan\'s own. Nothing was deleted.']);
  if ((reviewed.checkoutVouchedBy ?? null) !== (checkoutVouchedBy || null)) {
    throw new StudentPurgeRefused([`--checkout-vouched-by is not as the plan was made (the plan: ${reviewed.checkoutVouchedBy ?? 'none'}). Make a new plan for the run to be carried out. Nothing was deleted.`]);
  }
  if (Boolean(reviewed.deleteKeptRecords) !== Boolean(deleteKeptRecords)) {
    throw new StudentPurgeRefused(['--delete-kept-records is not as the plan was made. Make a new plan with the choice to be carried out. Nothing was deleted.']);
  }
  const plannedIds = reviewed.students.map((row) => row.studentId);
  if (studentIds !== null && canonical([...new Set(studentIds)].sort()) !== canonical([...plannedIds].sort())) {
    throw new StudentPurgeRefused(['--students-file is not the list the plan was made from. Run this with the plan\'s own list. Nothing was deleted.']);
  }
  if (deleteKeptRecords && keptRecordsTyped !== keptRecordsConfirmation(plannedIds.length)) {
    throw new StudentPurgeRefused([`Deleting the kept records too needs --kept-records-confirmation "${keptRecordsConfirmation(plannedIds.length)}", typed exactly. Nothing was deleted.`]);
  }

  const journalFile = path.join(outDir, STUDENT_PURGE_JOURNAL_FILE);
  const receiptFile = path.join(outDir, STUDENT_PURGE_RECEIPT_FILE);
  let journal = null;
  if (fs.existsSync(journalFile)) journal = JSON.parse(fs.readFileSync(journalFile, 'utf8'));
  if (journal && journal.planSha256 !== plan) throw new StudentPurgeRefused(['The journal there is of another plan. Nothing was deleted.']);
  const finished = new Set(Object.keys(journal?.finished ?? {}));
  // Journal first, then the roster (KG19, P1b). The roster NOW must be the plan, less the students the journal calls
  // finished: anyone added is refused, always. A planned student not finished and not in the plan's scope now is one of
  // two, told apart by their roster row ALONE (grades/<id>, read directly, whatever its district or class):
  //   no row at all     the rule finished them after the journal's last write (it deletes the row last: the audit's
  //                     P1), or someone else deleted them. Refused on a first run (make a new plan); on --resume sent
  //                     to the rule, which answers notFound, recorded as finished.
  //   a row out of scope  moved since the plan (another district, another class): refused, always, nothing deleted
  //                     (the audit's P1b: the rule deletes by id, so sending them would delete a student this plan
  //                     no longer covers).
  const nowIds = current.students.map((row) => row.studentId);
  const expected = plannedIds.filter((id) => !finished.has(id));
  const added = nowIds.filter((id) => !expected.includes(id)).length;
  const outOfScope = expected.filter((id) => !nowIds.includes(id));
  const rowThere = await Promise.all(outOfScope.map(async (id) => (await db.collection(ROSTER_COLLECTION).doc(id).get()).exists));
  const moved = rowThere.filter(Boolean).length;
  const gone = outOfScope.length - moved;
  if (moved) {
    throw new StudentPurgeRefused([`${moved} planned student(s) moved since the plan: their roster record is there, outside this plan's scope (another district or class). Make a new plan and review it. Nothing was deleted.`]);
  }
  if (journal) {
    if (!resume) {
      const unfinished = expected.length - gone;
      // A student the journal does not name whose roster row is gone was finished by the rule after the journal's last
      // write: counted apart, not as unfinished (the break rehearsal's KG18).
      const goneNote = gone ? `; ${gone} more no longer on the roster, which the rule will answer as already gone and the receipt will record as finished` : '';
      // As the runbook says it (the break rehearsal's KG1): again, WITH --resume; only the unfinished are sent.
      throw new StudentPurgeRefused([`${outDir} holds the journal of a purge that did not finish. Run the same command again WITH --resume: it sends only the students not finished (${unfinished} of ${plannedIds.length}${goneNote}), never a finished one. Nothing was deleted.`]);
    }
  } else if (resume) {
    throw new StudentPurgeRefused(['--resume needs the journal of a purge that did not finish; there is none here.']);
  } else if (fs.existsSync(receiptFile)) {
    throw new StudentPurgeRefused([`${outDir} already holds a receipt: this plan was carried out. Nothing was deleted.`]);
  }
  if (added || (gone && !resume)) {
    throw new StudentPurgeRefused([`The roster is not the plan now (${added} student(s) not in the plan, ${gone} planned student(s) no longer on it). Make a new plan and review it. Nothing was deleted.`]);
  }

  const base = {
    kind: 'mathmaster-student-purge-receipt', project, district, planSha256: plan, operator, deleteKeptRecords: Boolean(deleteKeptRecords),
    checkoutVouchedBy: checkoutVouchedBy || null,
    managedExport: { asTyped: String(managedExport), keptUntil: MANAGED_EXPORT_KEPT_UNTIL, note: MANAGED_EXPORT_NOTE }, tool, planned: plannedIds.length,
  };
  if (!journal) {
    journal = { planSha256: plan, startedAt: now().toISOString(), finished: {}, runs: [] };
    replace(journalFile, `${JSON.stringify(journal, null, 2)}\n`);
    writeNew(receiptFile, `${JSON.stringify({ ...base, status: 'pending', startedAt: journal.startedAt }, null, 2)}\n`);
  }
  const onStudentDone = (studentId, { receipt } = {}) => {
    journal.finished[studentId] = { receipt, finishedAt: now().toISOString() };
    replace(journalFile, `${JSON.stringify(journal, null, 2)}\n`);
  };
  let answer;
  try {
    answer = await deleteStudents(expected, { dryRun: false, onStudentDone });
  } catch (error) {
    // Only bad input is thrown, before anything is written.
    replace(receiptFile, `${JSON.stringify({ ...base, status: 'failed', startedAt: journal.startedAt, finishedAt: now().toISOString(), finishedStudents: Object.keys(journal.finished).length, failure: String(error?.message ?? error).slice(0, 300) }, null, 2)}\n`);
    throw error;
  }
  // A student already gone (deleted some other way meanwhile) is recorded so a resume does not send it again.
  const results = Array.isArray(answer?.results) ? answer.results : [];
  // A student the rule finished is finished, even if writing the journal for it failed (the rule keeps that error
  // on the result, onStudentDoneError): recorded from the rule's own answer, and counted.
  const journalNotWritten = results.filter((entry) => entry?.status === 'done' && entry.onStudentDoneError).length;
  for (const result of results.filter((entry) => entry?.status === 'done' && !journal.finished[entry.studentId])) {
    journal.finished[result.studentId] = { receipt: result.receipt ?? null, finishedAt: now().toISOString(), fromTheRulesAnswer: true };
  }
  for (const result of results.filter((entry) => entry?.status === 'notFound')) {
    journal.finished[result.studentId] = { receipt: null, notFound: true, finishedAt: now().toISOString() };
  }
  // Every run's own counts are kept, so the receipt adds up a stopped run and its --resume (KG5).
  journal.runs = [...(journal.runs ?? []), { finishedAt: now().toISOString(), totals: answer?.totals ?? {} }];
  replace(journalFile, `${JSON.stringify(journal, null, 2)}\n`);
  const failed = results.filter((entry) => entry?.status === 'failed');
  const totals = journal.runs.reduce((sum, run) => addCounts(sum, run.totals), {});
  const dry = readDryRun(outDir, plan);
  const asPlanned = dry
    ? Object.keys(journal.finished).filter((id) => !journal.finished[id].notFound).reduce((sum, id) => addCounts(sum, dry.byStudent[id]), { wouldDelete: {}, wouldRewrite: {}, kept: {} })
    : null;
  // Why each failed, by code only (a message may name a student).
  const failures = {};
  failed.forEach((entry) => { const code = String(entry.error?.code ?? 'unknown'); failures[code] = (failures[code] ?? 0) + 1; });
  const done = Object.keys(journal.finished).length;
  const outcome = done === plannedIds.length ? 'done' : 'incomplete';
  replace(receiptFile, `${JSON.stringify({
    ...base, status: outcome, startedAt: journal.startedAt, finishedAt: now().toISOString(), finishedStudents: done,
    notFound: Object.values(journal.finished).filter((entry) => entry.notFound).length, failedStudents: failed.length, failures, journalNotWritten,
    runs: journal.runs.length,
    // What the rule counted, in its own labels, added up over every run.
    totals,
    // The plan's dry run, in its names (by collection), for the students finished: equal to the dry run's totals once
    // every student is finished. The dry run's counts, not a second count of the database.
    asPlanned,
    asPlannedNote: 'The dry run\'s own counts (student-purge-dry-run.json) for the students finished, added up: equal to its totals once every planned student is finished.',
  }, null, 2)}\n`);
  if (outcome === 'done') fs.rmSync(journalFile, { force: true });
  const notFound = Object.values(journal.finished).filter((entry) => entry.notFound).length;
  return { outcome, finishedStudents: done, planned: plannedIds.length, failedStudents: failed.length, failures, totals, asPlanned, deletedByTheRule: done - notFound };
};
