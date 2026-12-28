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
import { programDistrictIds, resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import { classIdsOfStudent } from '../../functions/shared/rosterMembership.mjs';
import { NAMES_TO_REVIEW_FILE, SEARCH_VALUES_FILE, capitalPairs, combinedElsewhere, formerNumbersLine, idsThatAreNumbers, isCombinedAway, nameReviewOf, numbersAlsoElsewhere, planSearchValues, untiedRowsLine, valuesToSearch } from './studentPurgeSearch.mjs';
import studentWho from '../../functions/lib/studentWho.js';
import { LEFTOVER_ACCOUNTS_FILE, findLeftoverAccounts, leftoverAccountsLine } from './studentPurgeLeftovers.mjs';

const { rosterRow, whoStays } = studentWho;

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
  constructor(reasons, { students = null } = {}) {
    super(reasons.join('\n'));
    this.name = 'StudentPurgeRefused';
    this.reasons = reasons;
    // The students a refusal is about, by id and reason, for a caller in the same process; never printed (the screen
    // names no student: the audit's Q6).
    if (students) this.students = students;
  }
}

/**
 * Why a student's dry-run answer is not a planned one, in words that name nobody; null when it is planned.
 * At plan time the scope handed to the rule is the roster rows the plan read moments before, so:
 *   failed          the rule could not preview them (a read or a stage failed): their footprint is unknown;
 *   out of scope    their row changed between the plan's read and the dry run: moved to another district or class,
 *                   or deleted and made again with the same id (re-created). The plan read a roster that is no
 *                   longer there;
 *   not found       nothing of theirs was there by the dry run (deleted some other way in between);
 *   no answer       the rule gave no answer for them at all.
 * Each refuses the plan: a plan is written only when every student's footprint was previewed.
 */
export const dryRunProblem = (entry) => {
  if (!entry || typeof entry !== 'object') return 'no answer';
  if (entry.status === 'planned') {
    const { counts } = entry;
    return counts && typeof counts === 'object' && counts.wouldDelete && typeof counts.wouldDelete === 'object' && counts.wouldRewrite && typeof counts.wouldRewrite === 'object'
      ? null : 'planned without its counts';
  }
  if (entry.status === 'failed') return `failed (${String(entry.error?.code ?? 'unknown')})`;
  if (entry.status === 'outOfScope') return `out of scope (${String(entry.reason ?? 'unknown')})`;
  if (entry.status === 'notFound') return 'not found';
  return `answered "${String(entry.status ?? 'nothing')}"`;
};

const canonical = (value) => {
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`;
  if (value && typeof value === 'object') return `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${canonical(value[key])}`).join(',')}}`;
  return JSON.stringify(value);
};
export const planSha256 = (plan) => createHash('sha256').update(canonical(plan)).digest('hex');

/** The confirmation that deleting the kept records too needs, for a batch of `count` students. */
export const keptRecordsConfirmation = (count) => `DELETE KEPT RECORDS OF ${count} STUDENTS`;

const nameOf = (data) => [data.firstName, data.lastName].filter(Boolean).join(' ') || String(data.name ?? '');

/** A document's create time as an exact string, "<seconds>.<nanoseconds, 9 digits>" (P1c: compared, never computed with). */
export const createTimeOf = (doc) => {
  const time = doc?.createTime;
  return time && Number.isInteger(time.seconds) && Number.isInteger(time.nanoseconds) ? `${time.seconds}.${String(time.nanoseconds).padStart(9, '0')}` : null;
};
/** A roster row could not be read: what happened, and nothing deleted (the audit's Q1; the raw error is not printed). */
const rowReadRefused = (what) => new StudentPurgeRefused([`A roster record could not be read, so ${what} cannot be told. Nothing was deleted. Run the same command again; if it fails again, check that the database can be reached.`]);

/**
 * The students in scope, read from the roster: { students: [{ studentId, name, classId, createTime }] (by id),
 * leftOut, leftOutForClass }. A roster row of the named district is one whose `district` names it, or, while records
 * carry no district yet, one with none when `assumeCurrent` (the named district is the program's current one). `classId`
 * narrows to one class; `studentIds` to a list, every id of which must be on the roster (else refused) unless
 * `listMayBeShort`: a run of a reviewed plan reads the list's students still on the roster, and the journal says what
 * became of the rest (KG19).
 * The audit's Q3: under `assumeCurrent`, a row with no district whose class is stamped ANOTHER district is that
 * district's student: left out (leftOut.classOfAnotherDistrict). The plan decides it (`checkClasses`: one read of the
 * classes those rows name) and records the ids it left out; a run hands them back (`excludeIds`) and does not decide again.
 */
export const studentsInScope = async ({
  db, district, assumeCurrent = false, classId = null, studentIds = null, listMayBeShort = false, checkClasses = false, excludeIds = null,
}) => {
  const snapshot = await db.collection(ROSTER_COLLECTION).get();
  const leftOut = { otherDistrict: 0, noDistrict: 0, testConnection: 0, classOfAnotherDistrict: 0 };
  const leftOutForClass = [];
  const candidates = [];
  for (const doc of snapshot.docs) {
    // The connection check's own document (functions/shared/connectionProbe.js): not a student (the audit's P2).
    if (isConnectionProbe(ROSTER_COLLECTION, doc.id)) { leftOut.testConnection += 1; continue; }
    const data = doc.data() ?? {};
    const stamped = typeof data.district === 'string' && data.district;
    if (stamped) {
      if (data.district !== district) { leftOut.otherDistrict += 1; continue; }
    } else if (!assumeCurrent) { leftOut.noDistrict += 1; continue; }
    if (classId !== null && data.classId !== classId) continue;
    candidates.push({ doc, data, stamped });
  }
  // Q3: the classes the unstamped candidates name, read once, at the plan.
  let classDistrict = new Map();
  if (checkClasses) {
    const named = [...new Set(candidates.filter((entry) => !entry.stamped).flatMap((entry) => classIdsOfStudent(entry.data)))].sort();
    const read = await Promise.all(named.map(async (id) => [id, (await db.collection('classes').doc(id).get())]));
    classDistrict = new Map(read.map(([id, snap]) => [id, snap.exists ? snap.data()?.district : undefined]));
  }
  const rows = [];
  for (const { doc, data, stamped } of candidates) {
    const anotherClass = !stamped && (excludeIds?.has(doc.id)
      || (checkClasses && classIdsOfStudent(data).some((id) => typeof classDistrict.get(id) === 'string' && classDistrict.get(id) && classDistrict.get(id) !== district)));
    if (anotherClass) { leftOut.classOfAnotherDistrict += 1; leftOutForClass.push(doc.id); continue; }
    rows.push({ studentId: doc.id, name: nameOf(data), classId: String(data.classId ?? ''), createTime: createTimeOf(doc) });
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
  return { students, leftOut, leftOutForClass: leftOutForClass.sort() };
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

/**
 * --assume-current-district, checked (the export lane's real-shape sweep, D1; the district purge's rule,
 * scripts/lib/districtPurge.mjs): a roster row with no district is taken as the named district's only while that
 * is true of every such row. So the flag is refused unless the named district is the program's current one, no
 * other district is in the program's own list, and no other district has a record. `programIds` is the program's
 * list (programDistrictIds; a test stands in a second id). Nothing is read but the district records' ids.
 */
export const assumeCurrentCheck = async ({ db, district, assumeCurrent, programIds = programDistrictIds() }) => {
  if (!assumeCurrent) return;
  const reasons = [];
  if (district !== resolveDistrictProfile().id) reasons.push(`--assume-current-district: --district ${district} is not the program's current district, so a roster row with no district is not taken as its.`);
  const listed = [...programIds].filter((id) => id !== district).sort();
  if (listed.length) reasons.push(`--assume-current-district: the program's own list has other districts (${listed.join(', ')}), so a roster row with no district may be theirs.`);
  const recorded = (await db.collection(DISTRICT_RECORDS).listDocuments()).map((ref) => ref.id).filter((id) => id !== district).sort();
  if (recorded.length) reasons.push(`--assume-current-district: other districts have records (${recorded.join(', ')}), so a roster row with no district may be theirs.`);
  if (reasons.length) throw new StudentPurgeRefused([...reasons, 'Nothing was planned or deleted.']);
};

/**
 * A student's sign-in accounts, as the rule counts them (deletedAuthUsers: in a dry run the accounts it found and
 * would delete, in a run those it deleted): a whole number, or null when the answer has none (never read as 0).
 */
const accountCount = (value) => (Number.isInteger(value) && value >= 0 ? value : null);
/** The plan's line for the sign-in accounts, from the dry run's total (null: the rule did not count them). */
export const planSignInAccountsLine = (total) => (total === null
  ? 'Sign-in accounts the purge would delete: not counted (the rule\'s dry run did not say for every student).'
  : `Sign-in accounts the purge would delete: ${total} (each student's ID-and-PIN account and any Google account linked to them; teachers' accounts are never deleted).`);
/**
 * The run's line for the sign-in accounts, from the receipt's fields: what was deleted, added up over every student
 * finished across the runs, beside what the plan's dry run said.
 */
export const runSignInAccountsLine = ({ deleted, notCounted, cutOff = false, retried = 0, unfinished = 0, planned, asPlanned }, { finishedAll }) => {
  const short = [
    ...(unfinished ? [`${unfinished} student(s) failed and are not finished: accounts the run deleted for them are not counted`] : []),
    ...(notCounted ? [`${notCounted} finished student(s) not counted (already gone when sent, or finished in a run that was cut off with no audit entry found for them)`] : []),
    ...(cutOff ? ['a run was cut off: it may have deleted accounts it never counted (the rule deletes every student\'s accounts before it finishes the first)'] : []),
    ...(retried ? [`${retried} student(s) failed in a run and were finished by another: accounts the failed run deleted are counted only if it wrote their audit entry`] : []),
  ];
  let plan;
  if (planned === null) plan = 'the plan\'s total is not known (its dry-run file was written by an older tool, which did not count them)';
  else if (finishedAll || asPlanned === null) plan = `the plan's dry run said ${planned} would be`;
  else plan = `the plan's dry run said ${asPlanned} would be for the students finished, ${planned} for all`;
  return `Sign-in accounts deleted: ${short.length ? `at least ${deleted}; ${short.join('; ')}` : deleted}; ${plan}.`;
};
/**
 * The sign-in accounts of every student the journal calls finished, added up over the runs (as KG5 adds up the plan's
 * counts for them). Each student's is the larger of two counts of the rule's own: its answer for them (kept in the
 * journal), and their audit entry "student_permanently_deleted", which records deletedAuthUsers from the run that wrote
 * it. The audit entry covers a student finished in a run that was cut off (its answer never came), and a student whose
 * run failed after their accounts and audit entry and was finished by --resume (that answer counts 0: the accounts were
 * already gone). A student the rule found already gone (notFound), or with neither count, is not counted, and is said
 * to be not.
 */
const signInAccountsFinished = async (db, finished) => {
  let deleted = 0;
  let notCounted = 0;
  for (const entry of Object.values(finished)) {
    let audited = null;
    if (!entry.notFound && entry.receipt) {
      try {
        // eslint-disable-next-line no-await-in-loop
        const found = await db.collection('adminAuditLog').where('target', '==', `deleted-student:${entry.receipt}`).where('action', '==', 'student_permanently_deleted').limit(1).get();
        audited = found.empty ? null : accountCount(found.docs[0].data()?.details?.deletedAuthUsers);
      } catch {
        audited = null;
      }
    }
    const counts = entry.notFound ? [] : [accountCount(entry.signInAccountsDeleted), audited].filter((count) => count !== null);
    if (counts.length) deleted += Math.max(...counts);
    else notCounted += 1;
  }
  return { deleted, notCounted };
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
/**
 * The finished matches' rewards jobs, and how many name nobody: counts only, read whole. A finished match that gave
 * nothing leaves a job with no award and no list. It holds no student's data and stays, which is why some jobs are
 * left after every student is deleted. A job that names a planned student in its awards or its list is the deletion's.
 */
export const achievementJobCounts = async (db) => {
  const counts = { total: 0, namesNobody: 0 };
  const jobs = await db.collection('liveChallengeAchievementJobs').select('studentIds', 'awards').get();
  for (const job of jobs.docs) {
    const { studentIds, awards } = job.data() ?? {};
    counts.total += 1;
    if (![...(Array.isArray(studentIds) ? studentIds : []), ...(Array.isArray(awards) ? awards : []).map((award) => award?.studentId)].some(Boolean)) counts.namesNobody += 1;
  }
  return counts;
};
export const achievementJobsLine = ({ total, namesNobody }) => `Live Challenge rewards jobs: ${total}, of which ${namesNobody} name(s) nobody (no student list and no award: the deletion does not touch them, and they stay).`;
/**
 * What the run says of the shared records it deleted (the batch's sharedDeleted): for each kind, how many, and how many
 * held a place of somebody outside the plan. A rewards job is deleted only when no award is left in it, so its number
 * must be 0. A copy of TEAMS's page is a cache of the whole class, which the next read writes again.
 */
export const sharedRecordsSummary = (records) => {
  const summary = {};
  for (const { collection, holdersOutsideThePlan } of records) {
    summary[collection] ??= { deleted: 0, withSomebodyOutsideThePlan: 0, notKnown: 0 };
    summary[collection].deleted += 1;
    if (holdersOutsideThePlan === null) summary[collection].notKnown += 1;
    else if (holdersOutsideThePlan > 0) summary[collection].withSomebodyOutsideThePlan += 1;
  }
  return summary;
};
const REWARD_JOBS = 'liveChallengeAchievementJobs';
/** How many top-level documents each top-level collection holds now (count queries: one read per 1000 counted). */
export const topLevelCounts = async (db) => {
  const counts = {};
  for (const collection of await db.listCollections()) {
    // eslint-disable-next-line no-await-in-loop
    counts[collection.id] = (await collection.count().get()).data().count;
  }
  return counts;
};
/** The top-level collection a byCollection name falls under (the deletion names a subcollection by its path). */
const topOf = (name) => String(name).split('/')[0];
/**
 * From the rule's own dry run (its byCollection), which top-level collections this plan writes: `deletedFrom` (a
 * document deleted there or below), `rewrittenOnly` (only rewritten: the documents stay, entries naming the students go).
 * Every other collection the plan never writes. Not a list kept by hand: the deletion says it, for these students.
 */
export const collectionsThePlanWrites = (byCollection) => {
  const touched = (group) => new Set(Object.entries(byCollection?.[group] ?? {}).filter(([, count]) => count).map(([name]) => topOf(name)));
  const deletedFrom = touched('deleted');
  const rewrittenOnly = new Set([...touched('rewritten')].filter((collection) => !deletedFrom.has(collection)));
  return { deletedFrom, rewrittenOnly };
};
/**
 * A cheap fingerprint of a collection's top-level documents: how many, and the sha256 of each id with its last update
 * time (sorted). One read per document; it reads no field. Information only: teachers keep working.
 */
export const collectionFingerprint = async (db, collection) => {
  const snapshot = await db.collection(collection).select().get();
  const hash = createHash('sha256');
  snapshot.docs.map((doc) => `${doc.id}@${doc.updateTime?.toMillis?.() ?? ''}`).sort().forEach((line) => hash.update(`${line}\n`));
  return { count: snapshot.size, sha256: hash.digest('hex') };
};
/** byCollection's two groups, every count a whole number (the batch's shape, { deleted, rewritten } by collection). */
const emptyByCollection = () => ({ deleted: {}, rewritten: {} });
/** The batch's byCollection as it answers it: { deleted: {...}, rewritten: {...} }. Anything else is no answer (I2). */
const byCollectionShaped = (byCollection) => Boolean(byCollection) && typeof byCollection === 'object'
  && ['deleted', 'rewritten'].every((group) => byCollection[group] && typeof byCollection[group] === 'object' && !Array.isArray(byCollection[group]));
const nothingIn = (byCollection) => ['deleted', 'rewritten'].every((group) => Object.values(byCollection?.[group] ?? {}).every((count) => !count));
/**
 * KG23: the other plans of the same purge, run since this plan was made: each a directory beside `outDir` (the same
 * output folder) holding a receipt of this project and district, of another plan, whose run began at or after this
 * plan's `plannedAt`, and whose dry-run file is the one its run recorded (fix C). Their planned deletions, by exact
 * collection, explain losses this plan's counts did not foresee. Gives [{ planSha256, status, deleted }], by name.
 */
const otherPlansRunSince = ({ outDir, plan, project, district, plannedAt }) => {
  if (typeof plannedAt !== 'string') return [];
  // This plan's own directory is skipped by its plan sha256 below.
  const folder = path.dirname(path.resolve(outDir));
  let entries;
  try {
    entries = fs.readdirSync(folder, { withFileTypes: true }).filter((entry) => entry.isDirectory()).map((entry) => path.join(folder, entry.name)).sort();
  } catch {
    return [];
  }
  const others = [];
  for (const dir of entries) {
    try {
      const receipt = JSON.parse(fs.readFileSync(path.join(dir, STUDENT_PURGE_RECEIPT_FILE), 'utf8'));
      if (receipt?.kind !== 'mathmaster-student-purge-receipt' || receipt.project !== project || receipt.district !== district) continue;
      if (receipt.planSha256 === plan || typeof receipt.startedAt !== 'string' || receipt.startedAt < plannedAt) continue;
      if (!receipt.dryRunSha256 || receipt.dryRunSha256 !== dryRunFileSha256(dir)) continue;
      const theirs = JSON.parse(fs.readFileSync(path.join(dir, STUDENT_PURGE_DRY_RUN_FILE), 'utf8'));
      if (theirs?.planSha256 !== receipt.planSha256) continue;
      // X2: its reviewed plan must be there too, exactly as written for that sha256 (a dry-run file and a receipt alone
      // are not enough). reviewedPlan refuses anything else.
      const theirPlan = reviewedPlan(dir, receipt.planSha256);
      if (theirPlan.project !== project || theirPlan.district !== district) continue;
      // X1: each plan once, however many copies of its folder there are.
      if (others.some((other) => other.planSha256 === receipt.planSha256)) continue;
      // X3: a plan whose run finished ("done") deleted what it planned. Any other (failed, incomplete, pending: it may
      // have deleted nothing) counts only what its receipt says it actually deleted, a lower bound. So does a run that
      // finished every student but did not delete what its plan's dry run said ("done-with-mismatch", the lead's I2):
      // its plan's counts are known to be wrong, and what the batch says it deleted is all that is known.
      const done = receipt.status === 'done';
      others.push({
        planSha256: receipt.planSha256, status: String(receipt.status ?? 'unknown'), counted: done ? 'planned' : 'actual',
        deleted: done ? (theirs.byCollection?.deleted ?? {}) : (receipt.actual?.deleted ?? {}),
      });
    } catch {
      // Not a purge's directory, or not readable: not counted.
    }
  }
  return others;
};
/** The plan's dry-run file, read back if it is this plan's; else null. */
/** The sha256 of the plan's dry-run file as it is on disk, or null (the audit's fourth pass, C). */
const dryRunFileSha256 = (outDir) => {
  try {
    return createHash('sha256').update(fs.readFileSync(path.join(outDir, STUDENT_PURGE_DRY_RUN_FILE))).digest('hex');
  } catch {
    return null;
  }
};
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
  keptRecordsTyped = '', resume = false, tool = {}, now = () => new Date(), checkoutVouchedBy = null, dryRunSha256Typed = null,
  programIds = programDistrictIds(), rowsTiedToNobody = null, beforeStep = null,
}) => {
  if (typeof permanentlyDeleteStudents !== 'function') throw new StudentPurgeRefused(['The rule\'s batch deletion (permanentlyDeleteStudents) is not in this checkout. Nothing was planned or deleted.']);
  if (typeof runInDistrict !== 'function') throw new StudentPurgeRefused(['No district helper was handed in. Nothing was planned or deleted.']);
  if (!actor?.uid || !actor?.email) throw new StudentPurgeRefused(['No actor { uid, email } for the audit entries. Nothing was planned or deleted.']);
  if (!outDir) throw new StudentPurgeRefused(['--out <new-directory> is needed: the plan, and later the journal and the receipt, are written there.']);
  await assumeCurrentCheck({ db, district, assumeCurrent, programIds });
  const districtRecord = await districtCheck({ db, district });
  const scope = { classId, studentIdsFromFile: studentIds !== null };
  // The plan's scope goes to the rule too, so the rule can refuse a student whose roster row is there but outside it
  // (the audit's P1b, its second line; a rule without the check ignores it, and this tool's own check is the first),
  // or whose row is not the one planned (P1c: each planned row's create time).
  const scopeFor = (students) => ({
    district, noDistrictIsThisDistrict: Boolean(assumeCurrent), classId,
    rowCreateTimes: Object.fromEntries(students.filter((row) => row.createTime).map((row) => [row.studentId, row.createTime])),
  });
  const deleteStudents = (ids, expectedScope, options) => runInDistrict(district, () => permanentlyDeleteStudents({ db, auth, actor, studentIds: ids, deleteKeptRecords: Boolean(deleteKeptRecords), expectedScope, ...options }));

  if (!execute) {
    // ---- THE PLAN: the named list in a new directory, then the rule's dry run over the same students. ----
    if (!directoryIsNew(outDir)) throw new StudentPurgeRefused([`--out ${outDir} is not empty: give a new directory for the plan.`]);
    // A plan reads them all, or refuses; it decides the classes question (Q3) once, and records it.
    const current = await studentsInScope({ db, district, assumeCurrent, classId, studentIds, checkClasses: true });
    // A plan of nobody deletes nothing and the rule takes no empty list: refused, plainly (the audit's fourth pass, A).
    if (!current.students.length) throw new StudentPurgeRefused(['No student is in this scope now: there is nothing to plan. Nothing was planned or deleted.']);
    const madeTheDirectory = !fs.existsSync(outDir);
    // A run whose checkout another project's deployment vouches for (a restored copy has no functions) says so in its
    // plan, under the sha256 typed back: the run must name the same project, and the receipt records it.
    const planned = { kind: STUDENT_PURGE_PLAN_KIND, project, district, scope, deleteKeptRecords: Boolean(deleteKeptRecords), checkoutVouchedBy: checkoutVouchedBy || null, students: current.students, leftOutForClass: current.leftOutForClass };
    const sha = planSha256(planned);
    fs.mkdirSync(outDir, { recursive: true, mode: 0o700 });
    writeNew(path.join(outDir, STUDENT_PURGE_PLAN_FILE), `${JSON.stringify({ ...planned, planSha256: sha }, null, 2)}\n`);
    // A plan whose dry run fails is no plan: --out is left as it was found, so the same command can run again (P2).
    const unwritePlan = () => {
      if (madeTheDirectory) fs.rmSync(outDir, { recursive: true, force: true });
      else fs.rmSync(path.join(outDir, STUDENT_PURGE_PLAN_FILE), { force: true });
    };
    let dryRun;
    try {
      dryRun = await deleteStudents(current.students.map((row) => row.studentId), scopeFor(current.students), { dryRun: true });
    } catch (error) {
      unwritePlan();
      throw error;
    }
    // The rule answers a student it could not preview as a result, not a throw (failed, out of scope, not found): the
    // plan is written only if EVERY planned student's answer is a planned one, else refused as a thrown dry run is.
    const answers = new Map((Array.isArray(dryRun?.results) ? dryRun.results : []).map((entry) => [entry?.studentId, entry]));
    const unplanned = current.students
      .map((row) => ({ studentId: row.studentId, reason: dryRunProblem(answers.get(row.studentId)) }))
      .filter((entry) => entry.reason !== null);
    if (unplanned.length) {
      unwritePlan();
      const byReason = {};
      unplanned.forEach((entry) => { byReason[entry.reason] = (byReason[entry.reason] ?? 0) + 1; });
      throw new StudentPurgeRefused([
        `The rule's dry run could not preview ${unplanned.length} of ${current.students.length} student(s): ${Object.entries(byReason).map(([reason, count]) => `${count} ${reason}`).join(', ')}. A plan is written only when every student's footprint was previewed.`,
        'Out of scope or not found means the roster changed between the plan reading it and the dry run (a student moved, re-created or deleted): run the plan again, and it reads the roster as it is now. Failed means the database did not answer for them: run the plan again; if it fails again, nothing can be planned for this scope until it does.',
        `--out ${outDir} is as it was found. Nothing was planned or deleted.`,
      ], { students: unplanned });
    }
    // The dry run's totals and byCollection are what the run, its receipt and --verify are judged against: a dry run
    // without them is no plan (never counted as nothing).
    if (!dryRun?.totals || typeof dryRun.totals !== 'object' || !byCollectionShaped(dryRun.byCollection)) {
      unwritePlan();
      throw new StudentPurgeRefused([`The rule's dry run gave no totals or no byCollection (deleted and rewritten, by collection): this checkout's rule is not the one this tool works with. --out ${outDir} is as it was found. Nothing was planned or deleted.`]);
    }
    const { totals } = dryRun;
    // Each student's own dry-run counts, by collection (the dry run's names), kept beside the plan: the receipt adds them
    // up for the students finished, so a finished purge's receipt equals the plan's dry run, literally (the break
    // rehearsal's KG5).
    // Each also keeps the sign-in accounts the rule found and would delete for them (DEACT item 3), and the total goes
    // beside the totals: null, never 0, when the rule did not say for every student.
    const byStudent = Object.fromEntries(current.students.map((row) => answers.get(row.studentId)).map((entry) => [entry.studentId, {
      status: 'planned', wouldDelete: entry.counts?.wouldDelete ?? {}, wouldRewrite: entry.counts?.wouldRewrite ?? {}, kept: entry.keptRecords ?? {},
      signInAccounts: accountCount(entry.deletedAuthUsers),
    }]));
    const signInAccounts = Object.values(byStudent).some((entry) => entry.signInAccounts === null)
      ? null : Object.values(byStudent).reduce((sum, entry) => sum + entry.signInAccounts, 0);
    // The batch's own byCollection (each document once, deleted and rewritten by collection): what --verify and the
    // receipt compare with. And every top-level collection's size now, for --verify's teachers' content line.
    const collectionsAtPlan = await topLevelCounts(db);
    // The collections the plan never writes (from the dry run's own byCollection), each fingerprinted, for --verify to
    // say "unchanged" or "changed since the plan" (information, the lead's KG21 addition).
    const { deletedFrom, rewrittenOnly } = collectionsThePlanWrites(dryRun?.byCollection);
    const fingerprintsAtPlan = {};
    for (const collection of Object.keys(collectionsAtPlan).sort()) {
      // eslint-disable-next-line no-await-in-loop
      if (!deletedFrom.has(collection) && !rewrittenOnly.has(collection)) fingerprintsAtPlan[collection] = await collectionFingerprint(db, collection);
    }
    // The accounts the rule will not reach, by uid, in a private file of their own (not the journal: a finished purge
    // removes that). Its sha256 goes in the dry-run file, which the run records.
    let leftovers;
    try {
      leftovers = await findLeftoverAccounts({ db, auth, district, plannedIds: current.students.map((row) => row.studentId) });
    } catch (error) {
      unwritePlan();
      throw error;
    }
    // Which rewards jobs the deletion will leave, and why, before anyone wonders at them after it. What --verify will look
    // for besides the ids, in a private file of its own; and the accounts kept that were combined into a planned student.
    let achievementJobs;
    let searchText;
    let combinedAccounts;
    let sharedNumbers;
    let formerNumbers;
    let idsAsNumbers;
    let pairsInCapitals;
    let untiedRows;
    try {
      achievementJobs = await achievementJobCounts(db);
      untiedRows = typeof rowsTiedToNobody === 'function' ? await rowsTiedToNobody({ db }) : null;
      const plannedIds = current.students.map((row) => row.studentId);
      const searchValues = await planSearchValues({ db, plannedIds });
      formerNumbers = formerNumbersLine(searchValues);
      searchText = `${JSON.stringify({ planSha256: sha, ...searchValues }, null, 2)}\n`;
      const rosterRows = (await db.collection(ROSTER_COLLECTION).get()).docs.map((doc) => ({ id: doc.id, data: doc.data() }));
      combinedAccounts = combinedElsewhere(rosterRows, plannedIds);
      sharedNumbers = numbersAlsoElsewhere(rosterRows, plannedIds);
      idsAsNumbers = Object.keys(idsThatAreNumbers(rosterRows, plannedIds)).length;
      pairsInCapitals = capitalPairs(rosterRows, plannedIds);
    } catch (error) {
      unwritePlan();
      throw error;
    }
    const leftoverText = `${JSON.stringify({ planSha256: sha, ...leftovers }, null, 2)}\n`;
    writeNew(path.join(outDir, LEFTOVER_ACCOUNTS_FILE), leftoverText);
    writeNew(path.join(outDir, SEARCH_VALUES_FILE), searchText);
    const searchValuesSha256 = createHash('sha256').update(searchText).digest('hex');
    const leftoverAccountsSha256 = createHash('sha256').update(leftoverText).digest('hex');
    writeNew(path.join(outDir, STUDENT_PURGE_DRY_RUN_FILE), `${JSON.stringify({ planSha256: sha, leftoverAccountsSha256, searchValuesSha256, combinedAccounts, sharedNumbers, untiedRows, totals, signInAccounts, byCollection: dryRun?.byCollection ?? null, byStudent, achievementJobs, collectionsAtPlan, fingerprintsAtPlan, plannedAt: now().toISOString() }, null, 2)}\n`);
    // The dry-run file's own sha256, printed beside the plan's: an anchor outside the folder (the lead's follow-up 2).
    return { outcome: 'planned', planSha256: sha, dryRunSha256: dryRunFileSha256(outDir), counts: planCounts(current.students), leftOut: current.leftOut, districtRecord, dryRun: totals, byCollection: dryRun.byCollection, achievementJobs, combinedAccounts, sharedNumbers, formerNumbers, idsAsNumbers, pairsInCapitals, untiedRows, signInAccounts, leftovers, checkoutVouchedBy: planned.checkoutVouchedBy };
  }

  // ---- THE EXECUTION: everything checked before the first deletion. ----
  const reasons = [];
  if (!plan) reasons.push('--execute needs --plan <sha256>, the plan\'s, typed back.');
  if (!operator) reasons.push('--execute needs --operator "<your full name>": the receipt says by whom.');
  if (!String(managedExport).trim()) reasons.push('--execute needs --managed-export <operation name or gs:// path>: the managed export taken before this purge. It is recorded as typed; this tool cannot check it.');
  if (reasons.length) throw new StudentPurgeRefused(reasons);
  const reviewed = reviewedPlan(outDir, plan);
  // The dry-run file must be the one the plan printed, when the operator types its sha256 back: a file edited between the
  // plan and the run is refused (the lead's follow-up 2).
  if (dryRunSha256Typed !== null && dryRunSha256Typed !== dryRunFileSha256(outDir)) {
    throw new StudentPurgeRefused([`${STUDENT_PURGE_DRY_RUN_FILE} is not the file the plan printed (its sha256 is not the --dry-run-sha256 typed): it was changed after the plan. Make a new plan. Nothing was deleted.`]);
  }
  // Every planned student must have a planned entry in the plan's dry-run file, whatever else is checked: a plan the
  // tool once wrote though the rule could not preview a student (before the check above, in THE PLAN) has none, nor
  // has a file without per-student answers (an older shape). Such a plan never runs; a new plan is made.
  const dryAtStart = readDryRun(outDir, plan);
  const unpreviewed = reviewed.students.filter((row) => dryAtStart?.byStudent?.[row.studentId]?.status !== 'planned').map((row) => row.studentId);
  if (!dryAtStart || unpreviewed.length) {
    throw new StudentPurgeRefused([
      dryAtStart
        ? `${STUDENT_PURGE_DRY_RUN_FILE} has no successful dry run for ${unpreviewed.length} of ${reviewed.students.length} planned student(s): the plan was written though the rule could not preview them, or by an older tool. Make a new plan. Nothing was deleted.`
        : `${STUDENT_PURGE_DRY_RUN_FILE} is not in ${outDir}, or is not this plan's: the run carries out only a plan whose dry run previewed every student. Make a new plan. Nothing was deleted.`,
    ], { students: dryAtStart ? unpreviewed.map((studentId) => ({ studentId, reason: 'no planned entry' })) : null });
  }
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
  // A run reads the listed students still on the roster: those a stopped run finished are gone from it, and the journal,
  // read below, decides what that means (the break rehearsal's KG19). The plan's own decision on classes (Q3) holds.
  const current = await studentsInScope({ db, district, assumeCurrent, classId, studentIds, listMayBeShort: true, excludeIds: new Set(reviewed.leftOutForClass ?? []) });
  const plannedScope = scopeFor(reviewed.students);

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
  let rowThere;
  try {
    rowThere = await Promise.all(outOfScope.map(async (id) => (await db.collection(ROSTER_COLLECTION).doc(id).get()).exists));
  } catch {
    throw rowReadRefused('whether a planned student moved or was finished');
  }
  const moved = rowThere.filter(Boolean).length;
  const gone = outOfScope.length - moved;
  if (moved) {
    throw new StudentPurgeRefused([`${moved} planned student(s) moved since the plan: their roster record is there, outside this plan's scope (another district or class). Make a new plan and review it. Nothing was deleted.`]);
  }
  // P1c, a returning student: a planned student's row in scope now, but not the row the plan read (deleted and made
  // again with the same id, since the plan or since the journal's last write). Sending them would delete the new
  // student. Refused, always.
  const plannedCreateTime = new Map(reviewed.students.map((row) => [row.studentId, row.createTime ?? null]));
  const recreated = current.students.filter((row) => expected.includes(row.studentId) && row.createTime !== plannedCreateTime.get(row.studentId)).length;
  if (recreated) {
    throw new StudentPurgeRefused([`${recreated} planned student(s) re-created since the plan: their roster record is not the one the plan read (deleted and made again with the same id). Make a new plan and review it. Nothing was deleted.`]);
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
    // The plan's dry-run file is not under the plan's sha256: the run records its sha256 here, and --verify refuses a
    // dry-run file that is not the one the run saw (the audit's fourth pass, C).
    dryRunSha256: dryRunFileSha256(outDir),
  };
  // Each run is recorded as begun before the rule is called, and closed when it answers: a run left open in the journal
  // was cut off (killed), and the receipt says so (KG21).
  const thisRun = { startedAt: now().toISOString() };
  // Nothing left to send (every planned student finished; a run killed after its last student, at the journal's closing
  // write or after the receipt): the rule is not called (it takes no empty list), no run is recorded, and this run only
  // finishes the receipt and removes the journal (the audit's fourth pass, A).
  const nothingLeft = expected.length === 0;
  if (!journal) {
    journal = { planSha256: plan, startedAt: thisRun.startedAt, finished: {}, runs: nothingLeft ? [] : [thisRun] };
    replace(journalFile, `${JSON.stringify(journal, null, 2)}\n`);
    writeNew(receiptFile, `${JSON.stringify({ ...base, status: 'pending', startedAt: journal.startedAt }, null, 2)}\n`);
  } else {
    journal.runs = [...(journal.runs ?? []), ...(nothingLeft ? [] : [thisRun])];
    replace(journalFile, `${JSON.stringify(journal, null, 2)}\n`);
  }
  const onStudentDone = (studentId, { receipt } = {}) => {
    journal.finished[studentId] = { receipt, finishedAt: now().toISOString() };
    replace(journalFile, `${JSON.stringify(journal, null, 2)}\n`);
  };
  let answer;
  try {
    answer = nothingLeft
      ? { results: [], totals: {}, byCollection: emptyByCollection() }
      : await deleteStudents(expected, plannedScope, { dryRun: false, onStudentDone, ...(beforeStep ? { beforeStep } : {}) });
  } catch (error) {
    // The rule rejects bad input before it writes, but a throw can also come after writes (a dropped connection): the
    // run ended without answering, so it counts as cut off (interrupted), its writes uncounted.
    Object.assign(thisRun, { endedAt: now().toISOString(), threw: true });
    replace(journalFile, `${JSON.stringify(journal, null, 2)}\n`);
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
  // Who the rule refused as out of the plan's scope, and why: named here, in the private journal only (the audit's Q6).
  journal.outOfScope = { ...(journal.outOfScope ?? {}) };
  for (const result of results.filter((entry) => entry?.status === 'outOfScope')) journal.outOfScope[result.studentId] = String(result.reason ?? 'unknown');
  // Every run's own counts are kept, so the receipt adds up a stopped run and its --resume (KG5): the rule's labels, and
  // the batch's byCollection, what it actually deleted and rewrote, each document once in that run (KG21).
  // Each finished student's sign-in accounts, as the rule's answer counts them, kept in the journal so a --resume adds
  // them up over every run (DEACT item 3).
  for (const result of results.filter((entry) => entry?.status === 'done' && journal.finished[entry.studentId])) {
    const count = accountCount(result.deletedAuthUsers);
    if (count !== null) journal.finished[result.studentId].signInAccountsDeleted = count;
  }
  // Who failed in this run, so a later run that finishes them knows their accounts may have gone uncounted (private journal).
  journal.failedOnce = { ...(journal.failedOnce ?? {}) };
  for (const result of results.filter((entry) => entry?.status === 'failed')) journal.failedOnce[result.studentId] = true;
  if (!nothingLeft) Object.assign(thisRun, { finishedAt: now().toISOString(), totals: answer?.totals ?? {}, byCollection: answer?.byCollection ?? null, sharedDeleted: Array.isArray(answer?.sharedDeleted) ? answer.sharedDeleted : null });
  replace(journalFile, `${JSON.stringify(journal, null, 2)}\n`);
  // A student the rule refused as out of the plan's scope (its second line, P1b) is not finished: counted as failed,
  // by its reason. This tool's own check refuses such a run first, so it means the roster changed during the run.
  // A student sent to the rule that its answer does not name is failed too ("no answer", the lead's I2), never
  // left out of the count: the screen cannot say NOT COMPLETE with 0 failed.
  const answeredIds = new Set(results.map((entry) => entry?.studentId));
  const unanswered = expected.filter((id) => !answeredIds.has(id) && !journal.finished[id]).map((studentId) => ({ studentId, status: 'noAnswer' }));
  const failed = [...results.filter((entry) => entry?.status === 'failed' || entry?.status === 'outOfScope'), ...unanswered];
  const totals = journal.runs.reduce((sum, run) => addCounts(sum, run.totals), {});
  // The plan's dry run for the students finished, from the file checked before the run began (never read again, so a
  // file changed during the run does not count): each finished student must have a planned entry there; one without
  // is flagged, and asPlanned is not given, never counted as nothing (the lead's I2).
  const finishedDeleted = Object.keys(journal.finished).filter((id) => !journal.finished[id].notFound);
  const unplannedFinished = finishedDeleted.filter((id) => dryAtStart.byStudent?.[id]?.status !== 'planned').length;
  const asPlanned = unplannedFinished
    ? null
    : finishedDeleted.reduce((sum, id) => addCounts(sum, dryAtStart.byStudent[id]), { wouldDelete: {}, wouldRewrite: {}, kept: {} });
  const dry = dryAtStart;
  // Why each failed, by code only (a message may name a student).
  const failures = {};
  failed.forEach((entry) => {
    const code = entry.status === 'outOfScope' ? `out of scope (${String(entry.reason ?? 'unknown')})`
      : entry.status === 'noAnswer' ? 'no answer' : String(entry.error?.code ?? 'unknown');
    failures[code] = (failures[code] ?? 0) + 1;
  });
  const done = Object.keys(journal.finished).length;
  const finishedAll = done === plannedIds.length;
  let outcome = finishedAll ? 'done' : 'incomplete';
  // What was actually deleted and rewritten, by collection, added up over every run that answered (KG21). Honest, not
  // made equal: a run that ended without answering (killed: left open in the journal; or thrown) counted nothing it
  // did, and a shared record rewritten in two runs is counted in each. Whether the purge is complete is --verify's to
  // say, from the database.
  const reached = journal.runs;
  const interrupted = reached.some((run) => !run.finishedAt);
  const resumed = Math.max(0, reached.length - 1);
  // The sign-in accounts: deleted, over every student finished across the runs; beside them the plan's dry run, its
  // total and its counts for the students finished (null when its file was written by an older tool, which did not
  // count them: the run goes on, and says the plan's total is not known).
  const signInAccounts = {
    ...await signInAccountsFinished(db, journal.finished),
    // Why the count may be short of what was deleted: a run cut off, or a student finished after failing in a run.
    cutOff: interrupted,
    retried: finishedDeleted.filter((id) => journal.failedOnce?.[id]).length,
    // A student who failed and is not finished: the rule deletes accounts before it finishes anybody, so some of theirs
    // may be gone and no count holds them.
    ...(Object.keys(journal.failedOnce ?? {}).some((id) => !journal.finished[id])
      ? { unfinished: Object.keys(journal.failedOnce).filter((id) => !journal.finished[id]).length } : {}),
    planned: accountCount(dry.signInAccounts),
    asPlanned: finishedDeleted.some((id) => accountCount(dry.byStudent[id]?.signInAccounts) === null)
      ? null : finishedDeleted.reduce((sum, id) => sum + dry.byStudent[id].signInAccounts, 0),
  };
  const actual = reached.reduce((sum, run) => addCounts(sum, run.byCollection), emptyByCollection());
  // In one go, every student finished and none failed: the run's byCollection must be the plan's dry run's, collection
  // by collection (information; a "no" is a FAIL).
  const planned = dry?.byCollection ?? null;
  let actualEqualsPlanned = null;
  if (reached.length === 1 && !interrupted && outcome === 'done' && !failed.length && planned) {
    actualEqualsPlanned = {};
    for (const group of ['deleted', 'rewritten']) {
      for (const collection of new Set([...Object.keys(actual[group] ?? {}), ...Object.keys(planned[group] ?? {})])) {
        actualEqualsPlanned[`${group} ${collection}`] = (actual[group]?.[collection] ?? 0) === (planned[group]?.[collection] ?? 0);
      }
    }
  }
  // Every student finished, but what the batch says it deleted is not the plan's dry run: not "done" (the lead's I2).
  const mismatched = Object.entries(actualEqualsPlanned ?? {}).filter(([, equal]) => !equal).map(([what]) => what);
  if (mismatched.length) outcome = 'done-with-mismatch';
  // Two plans made ahead of either run each saw a record their students share as it was then: the plan run last deletes
  // what its dry run said would be rewritten. Nothing wrong is deleted; the count is short. Said, when it may be why.
  const otherPlansSince = mismatched.length ? otherPlansRunSince({ outDir, plan, project, district, plannedAt: dry?.plannedAt }).length : 0;
  // Each shared record the runs deleted, with how many in it were outside the plan: numbers, never a name. Not
  // complete when a run did not say (cut off, or an older rule): the list is then only of the runs that did.
  const sharedRecordsDeleted = reached.flatMap((run) => run.sharedDeleted ?? []);
  const sharedRecordsDeletedComplete = reached.every((run) => run.sharedDeleted);
  const sharedRecords = sharedRecordsSummary(sharedRecordsDeleted);
  const awardsOfOthers = sharedRecords[REWARD_JOBS]?.withSomebodyOutsideThePlan ?? 0;
  const notes = [
    ...(interrupted ? ['a run was cut off: the counts below are at least what was deleted'] : []),
    ...(resumed ? ['shared records may be counted once per run'] : []),
    ...(mismatched.length ? [`what the run deleted is not what the plan's dry run said, in: ${mismatched.join(', ')}`] : []),
    ...(otherPlansSince ? [`${otherPlansSince} other plan(s) of this purge ran after this plan was made: a record shared by students of two plans is rewritten by the first and deleted by the last, which a plan made before the first run cannot say. Make each plan after the run before it`] : []),
    ...(awardsOfOthers ? [`${awardsOfOthers} rewards job(s) deleted had held an award of a student outside the plan: ask before anything else is run`] : []),
    ...(reached.some((run) => run.finishedAt && !byCollectionShaped(run.byCollection)) ? ['a run\'s answer gave no byCollection: actual leaves out what that run deleted'] : []),
    ...(unplannedFinished ? [`${unplannedFinished} finished student(s) have no planned entry in the plan's dry-run file: asPlanned is not given`] : []),
  ];
  replace(receiptFile, `${JSON.stringify({
    ...base, status: outcome, startedAt: journal.startedAt, finishedAt: now().toISOString(), finishedStudents: done,
    notFound: Object.values(journal.finished).filter((entry) => entry.notFound).length, failedStudents: failed.length, failures, journalNotWritten,
    runs: journal.runs.length,
    interrupted, resumed, notes,
    // What the batch says it actually deleted and rewrote, by collection, added up over every run (see notes).
    actual,
    actualEqualsPlanned,
    // Each shared record deleted (a rewards job, a copy of TEAMS's page): how many held a place in it, and how many of
    // them were outside the plan. For a rewards job that is 0: it goes only when no award is left. A copy of TEAMS's
    // page lists the class, and the next read of TEAMS writes it again (null: it could not be read).
    sharedRecordsDeleted,
    sharedRecordsDeletedComplete,
    // What the rule counted, in its own labels, added up over every run.
    totals,
    // The plan's dry run, in its names (by collection), for the students finished: equal to the dry run's totals once
    // every student is finished. The dry run's counts, not a second count of the database.
    asPlanned,
    asPlannedNote: 'The dry run\'s own counts (student-purge-dry-run.json) for the students finished, added up: equal to its totals once every planned student is finished.',
    // The sign-in accounts (each student's ID-and-PIN account and any Google account linked to them): deleted, added up
    // over every student finished across the runs; not counted, the finished students with no count; exact false when
    // the count may be short (a student not counted, a run cut off, a student who failed); beside them the
    // plan's dry run, its total and its counts for the students finished (null: not known, an older tool's file).
    signInAccountsDeleted: signInAccounts.deleted,
    signInAccountsNotCounted: signInAccounts.notCounted,
    signInAccountsExact: !signInAccounts.notCounted && !signInAccounts.cutOff && !signInAccounts.retried && !signInAccounts.unfinished,
    signInAccountsPlanned: signInAccounts.planned,
    signInAccountsAsPlanned: signInAccounts.asPlanned,
  }, null, 2)}\n`);
  // Every student finished (as planned or not): nothing is left to resume, and the journal goes.
  if (finishedAll) fs.rmSync(journalFile, { force: true });
  const notFound = Object.values(journal.finished).filter((entry) => entry.notFound).length;
  return { outcome, finishedAll, dryRunSha256: base.dryRunSha256, finishedStudents: done, planned: plannedIds.length, failedStudents: failed.length, failures, totals, asPlanned, deletedByTheRule: done - notFound, actual, interrupted, resumed, notes, actualEqualsPlanned, sharedRecords, awardsOfOthers, signInAccounts };
};

export const VERIFY = Object.freeze({ PASS: 'PASS', FAIL: 'FAIL', REVIEW: 'REVIEW' });
/** --verify's information line on the sign-in accounts: the receipt's total beside the plan's dry run's. */
export const verifySignInAccountsInfo = (receipt, planned) => {
  const deleted = accountCount(receipt?.signInAccountsDeleted);
  if (deleted === null) return 'sign-in accounts: the receipt does not count them (written by an older tool)';
  const short = receipt.signInAccountsExact === false || Boolean(accountCount(receipt.signInAccountsNotCounted));
  const counted = short ? `at least ${deleted} deleted (the run's count may be short of what was deleted: the run's line says why)` : `${deleted} deleted`;
  return `sign-in accounts: the receipt says ${counted}; ${planned === null ? 'the plan\'s total is not known (its dry-run file was written by an older tool)' : `the plan's dry run said ${planned} would be`}`;
};
/**
 * --verify's line naming the dry-run file it checked against. A missing file is said as
 * "(no dry-run file)", never "sha256 null" (the audit's nit on I4).
 */
export const checkedAgainstLine = (dryRunSha256, typed) => {
  const which = typed ? ' (the one typed)' : ' (no --dry-run-sha256 was typed: compare it with the ticket)';
  if (!dryRunSha256) return `The dry-run file checked against: none (no dry-run file)${which}.`;
  return `The dry-run file checked against: sha256 ${dryRunSha256}${which}.`;
};

/**
 * The finished Live Challenge match results and rooms that hold recognition lists, which the deletion keeps, and how
 * many of each still name a player who is in no standing of the match (so has been deleted). Counts only.
 */
export const keptFinishedMatches = async (db) => {
  const kept = { results: 0, resultsNaming: 0, rooms: 0, roomsNaming: 0 };
  const results = await db.collection('liveChallengeMatchResults').get();
  for (const result of results.docs) {
    const data = result.data() ?? {};
    const standing = new Set((Array.isArray(data.standings) ? data.standings : []).map((row) => String(row?.playerKey ?? '')));
    const keysOf = (held) => (Array.isArray(held?.recognitions) ? held.recognitions : [])
      .flatMap((entry) => (Array.isArray(entry?.playerKeys) ? entry.playerKeys.map(String) : []));
    const names = (held) => keysOf(held).some((key) => !standing.has(key) && !key.startsWith('deleted-student:'));
    // eslint-disable-next-line no-await-in-loop
    const room = (await db.collection('liveChallengeRooms').doc(result.id).get()).data();
    if (keysOf(data).length) kept.results += 1;
    if (names(data)) kept.resultsNaming += 1;
    if (keysOf(room).length) kept.rooms += 1;
    if (names(room)) kept.roomsNaming += 1;
  }
  return kept;
};
export const keptMatchesLine = ({ results, resultsNaming, rooms, roomsNaming }) => `kept, not deleted: finished Live Challenge records with recognition lists: ${results} match result(s) and ${rooms} room(s). `
  + (resultsNaming + roomsNaming
    ? `${resultsNaming} result(s) and ${roomsNaming} room(s) STILL HOLD THE NAME of a player who has been deleted (as that match showed it). No line here fails on this.`
    : 'None names a deleted player.');

/** The plan's own search values, when its file is there and is the one the plan wrote; else null (an older tool's plan). */
const recordedSearchValues = (outDir, dry) => {
  try {
    const text = fs.readFileSync(path.join(outDir, SEARCH_VALUES_FILE), 'utf8');
    return createHash('sha256').update(text).digest('hex') === dry?.searchValuesSha256 ? JSON.parse(text).students : null;
  } catch {
    return null;
  }
};

/**
 * --verify <plan>: READS ONLY, writes nothing (the lead's KG21 design). Whether the plan's purge is complete, judged
 * from the database, not from arithmetic. Five lines, each PASS or FAIL, with why (counts, never a student):
 *   1. every planned student is finished in the journal, or has no roster row;
 *   2. a fresh look at the plan's scope finds no student, and the rule's dry run over the planned ids would delete and
 *      rewrite nothing;
 *   3. no document names a planned student: their id, name, address, district number or player key (the deletion's own
 *      search, functions/lib/studentTraces.js findStudentTraces; what to look for, studentPurgeSearch.mjs; the kept records searched too when the plan deletes them);
 *   4. the teachers' content: no top-level collection the plan's dry run deletes nothing from has fewer documents than
 *      when the plan was made;
 *   5. no sign-in account the rule does not reach is left, unless the operator acknowledged the exact count.
 * And a sixth only when there is something in it: documents that hold a planned student's whole name and nothing else
 * of theirs. REVIEW, not PASS, until the operator has looked at the list it writes and types their exact number. That
 * list and the choice in the receipt are the only things a check writes, both in the plan's own private folder.
 * `findStudentTraces` is handed in, as the rule is. Gives { lines: [{ number, check, status, why }], pass }.
 */
export const verifyStudentPurge = async ({
  db, auth, permanentlyDeleteStudents, findStudentTraces, runInDistrict, actor, project, district, assumeCurrent = false,
  classId = null, studentIds = null, outDir, plan, dryRunSha256Typed = null, programIds = programDistrictIds(),
  acknowledgedLeftovers = null, reviewedNameMatches = null, rowsTiedToNobody = null, clock = () => new Date(),
}) => {
  if (typeof permanentlyDeleteStudents !== 'function') throw new StudentPurgeRefused(['The rule\'s batch deletion (permanentlyDeleteStudents) is not in this checkout. Nothing was read.']);
  if (typeof findStudentTraces !== 'function') throw new StudentPurgeRefused(['The deletion\'s search (findStudentTraces, functions/lib/studentTraces.js) is not in this checkout. Nothing was read.']);
  if (typeof runInDistrict !== 'function') throw new StudentPurgeRefused(['No district helper was handed in. Nothing was read.']);
  if (!plan) throw new StudentPurgeRefused(['--verify needs --plan <sha256>, the plan\'s, typed back.']);
  await assumeCurrentCheck({ db, district, assumeCurrent, programIds });
  const reviewed = reviewedPlan(outDir, plan);
  if (reviewed.project !== project || reviewed.district !== district) {
    throw new StudentPurgeRefused([`The plan is for project ${reviewed.project}, district ${reviewed.district}; this check is for ${project}, ${district}. Nothing was read.`]);
  }
  const scope = { classId, studentIdsFromFile: studentIds !== null };
  if (canonical(reviewed.scope) !== canonical(scope)) throw new StudentPurgeRefused(['The plan was made for another scope (--class, --students-file). Check it with the plan\'s own. Nothing was read.']);
  const plannedIds = reviewed.students.map((row) => row.studentId);
  if (studentIds !== null && canonical([...new Set(studentIds)].sort()) !== canonical([...plannedIds].sort())) {
    throw new StudentPurgeRefused(['--students-file is not the list the plan was made from. Check it with the plan\'s own list. Nothing was read.']);
  }
  const journalFile = path.join(outDir, STUDENT_PURGE_JOURNAL_FILE);
  const journal = fs.existsSync(journalFile) ? JSON.parse(fs.readFileSync(journalFile, 'utf8')) : null;
  if (journal && journal.planSha256 !== plan) throw new StudentPurgeRefused(['The journal there is of another plan. Nothing was read.']);
  // The dry-run file must be the one the plan printed, when the operator types its sha256 back from the ticket: the
  // ticket anchors the check as it anchors the run (the audit's low, carried twice).
  if (dryRunSha256Typed !== null && dryRunSha256Typed !== dryRunFileSha256(outDir)) {
    throw new StudentPurgeRefused([`${STUDENT_PURGE_DRY_RUN_FILE} is not the file the plan printed (its sha256 is not the --dry-run-sha256 typed): it was changed after the plan, or is not there. Nothing was read.`]);
  }
  // The dry-run file must be the one the run recorded (C): it is what lines 4's counts are judged against.
  const receiptFile = path.join(outDir, STUDENT_PURGE_RECEIPT_FILE);
  const receipt = fs.existsSync(receiptFile) ? JSON.parse(fs.readFileSync(receiptFile, 'utf8')) : null;
  const recordedDryRun = receipt?.planSha256 === plan ? (receipt.dryRunSha256 ?? null) : null;
  if (recordedDryRun && recordedDryRun !== dryRunFileSha256(outDir)) {
    throw new StudentPurgeRefused([`${STUDENT_PURGE_DRY_RUN_FILE} is not the file the run recorded (its sha256 differs from the receipt's): it was changed after the run. Nothing was read.`]);
  }
  const dry = readDryRun(outDir, plan);
  const lines = [];
  const say = (number, check, pass, why) => lines.push({ number, check, status: pass ? VERIFY.PASS : VERIFY.FAIL, why });

  // 1. Finished, or gone from the roster.
  const finished = new Set(Object.keys(journal?.finished ?? {}));
  let rowThere;
  try {
    rowThere = await Promise.all(plannedIds.filter((id) => !finished.has(id)).map(async (id) => (await db.collection(ROSTER_COLLECTION).doc(id).get()).exists));
  } catch {
    throw rowReadRefused('whether every planned student is finished');
  }
  const left = rowThere.filter(Boolean).length;
  say(1, 'every planned student finished', left === 0, left === 0
    ? `${plannedIds.length} of ${plannedIds.length}: each finished in the journal or with no roster record${journal ? '' : ' (no journal: the purge finished, or never ran)'}`
    : `${left} of ${plannedIds.length} planned student(s) still have a roster record and are not finished in the journal`);
  // Information only (DEACT item 3): the sign-in accounts the receipt says were deleted, beside the plan's dry run. Not a
  // FAIL: a student finished in a run that was cut off may not be counted, and lines 2 and 3 judge what is left.
  if (receipt?.planSha256 === plan) lines.at(-1).info = [verifySignInAccountsInfo(receipt, accountCount(dry?.signInAccounts))];

  // 2. The scope now, and the rule's own dry run over the planned ids.
  const now = await studentsInScope({ db, district, assumeCurrent, classId, studentIds, listMayBeShort: true, excludeIds: new Set(reviewed.leftOutForClass ?? []) });
  const expectedScope = {
    district, noDistrictIsThisDistrict: Boolean(assumeCurrent), classId,
    rowCreateTimes: Object.fromEntries(reviewed.students.filter((row) => row.createTime).map((row) => [row.studentId, row.createTime])),
  };
  const dryNow = await runInDistrict(district, () => permanentlyDeleteStudents({
    db, auth, actor, studentIds: plannedIds, deleteKeptRecords: Boolean(reviewed.deleteKeptRecords), expectedScope, dryRun: true,
  }));
  const wouldTouch = ['deleted', 'rewritten'].flatMap((group) => Object.entries(dryNow?.byCollection?.[group] ?? {})
    .filter(([, count]) => count).map(([collection, count]) => `${group === 'deleted' ? 'delete' : 'rewrite'} ${count} in ${collection}`));
  const noByCollection = !byCollectionShaped(dryNow?.byCollection);
  // Every planned student's answer must be planned (its footprint counted above) or notFound (nothing of theirs is
  // there): a student the rule could not preview (failed), refused (out of scope) or did not answer is a student whose
  // leftovers the counts above leave out, so line 2 cannot pass (the lead's I2).
  const answersNow = new Map((Array.isArray(dryNow?.results) ? dryNow.results : []).map((entry) => [entry?.studentId, entry]));
  const notPreviewed = {};
  plannedIds.forEach((id) => {
    const answer = answersNow.get(id);
    if (answer?.status === 'notFound') return;
    const problem = dryRunProblem(answer);
    if (problem) notPreviewed[problem] = (notPreviewed[problem] ?? 0) + 1;
  });
  const notPreviewedCount = Object.values(notPreviewed).reduce((sum, count) => sum + count, 0);
  say(2, 'nothing left to delete', now.students.length === 0 && !noByCollection && !notPreviewedCount && nothingIn(dryNow.byCollection), [
    `the plan's scope now holds ${now.students.length} student(s)`,
    ...(notPreviewedCount ? [`the rule's dry run could not preview ${notPreviewedCount} planned student(s): ${Object.entries(notPreviewed).map(([why, count]) => `${count} ${why}`).join(', ')}`] : []),
    noByCollection ? 'the rule\'s dry run gave no byCollection (this checkout\'s rule is older than the check)' : (wouldTouch.length ? `the rule's dry run would ${wouldTouch.join(', ')}` : 'the rule\'s dry run would delete and rewrite nothing'),
  ].join('; '));

  // 3. Nothing names a planned student.
  let nameInfo = null;
  let namePlaces = null;
  let textPlaces = [];
  let numberPlaces = [];
  let formerNumbers = false;
  try {
    const values = recordedSearchValues(outDir, dry);
    const [roster, teachers] = await Promise.all([db.collection(ROSTER_COLLECTION).get(), db.collection('teacherDirectory').get()]);
    const planned = new Set(plannedIds);
    const others = roster.docs.filter((doc) => !planned.has(doc.id));
    const combined = others.filter((doc) => isCombinedAway(doc.data(), planned));
    const search = valuesToSearch({
      // A plan an older tool made holds only each student's name.
      students: values ?? reviewed.students.map((row) => ({ studentId: row.studentId, names: [row.name] })),
      stillHere: [...others.filter((doc) => !combined.includes(doc)), ...teachers.docs].map((doc) => doc.data() ?? {}),
      roster: whoStays(roster.docs.map((doc) => rosterRow(doc.id, doc.data() ?? {})), plannedIds),
      teacherEmails: teachers.docs.map((doc) => doc.id),
    });
    formerNumbers = search.formerNumbers;
    nameInfo = `${search.info}${values ? '' : ` The plan's ${SEARCH_VALUES_FILE} is missing, changed or was never written (an older tool), so their addresses, district numbers and player keys are not searched.`}`;
    if (combined.length) nameInfo += ` ${combined.length} older account(s) combined into a deleted student stay, as the plan says; their own records hold that person's details and are not counted.`;
    const found = await findStudentTraces({
      db, ids: plannedIds, traces: [...plannedIds, ...search.theirsAlone], names: search.names, numbers: search.numbers, numbersOfOthers: idsThatAreNumbers(roster.docs.map((doc) => ({ id: doc.id, data: doc.data() })), plannedIds), includeKept: Boolean(reviewed.deleteKeptRecords),
      combined: { accounts: combined.map((doc) => doc.id), details: search.theirsAlone },
    });
    if (!found || typeof found.byCollection !== 'object' || found.byCollection === null) throw new Error('the search gave no counts (byCollection)');
    const named = Object.entries(found.byCollection).filter(([, count]) => count);
    const total = named.reduce((sum, [, count]) => sum + count, 0);
    textPlaces = found.textPlaces ?? [];
    numberPlaces = found.numberPlaces ?? [];
    namePlaces = [...new Set([...(found.namePlaces ?? []), ...textPlaces, ...numberPlaces])];
    say(3, 'no record names a planned student', total === 0, total === 0
      ? `${found?.read ?? 'every'} document(s) read; none names a planned student${reviewed.deleteKeptRecords ? '' : ' (the kept records are kept, as the plan says, and not searched)'}`
      : `${total} document(s) still name a planned student: ${named.map(([collection, count]) => `${collection} (${count})`).join(', ')}`);
  } catch (error) {
    say(3, 'no record names a planned student', false, `the search could not be run: ${String(error?.message ?? error).slice(0, 200)}`);
  }
  // Information under line 3: the finished Live Challenge records, which the deletion keeps. The search above is for
  // ids; a name shown in a match carries none.
  try {
    lines.at(-1).info = [...(nameInfo ? [nameInfo] : []), untiedRowsLine(typeof rowsTiedToNobody === 'function' ? await rowsTiedToNobody({ db }) : null, dry?.untiedRows ?? null), keptMatchesLine(await keptFinishedMatches(db))];
  } catch (error) {
    lines.at(-1).info = [`finished Live Challenge records are kept; they could not be read: ${String(error?.message ?? error).slice(0, 200)}`];
  }

  // 4. The teachers' content: no collection the plan deletes nothing from has lost a document (a FAIL); then, as
  // information, what became of the collections it rewrites, and whether those it never writes changed since the plan.
  const atPlan = dry?.collectionsAtPlan;
  if (!atPlan) {
    say(4, 'teachers\' content kept', false, 'the plan\'s dry-run file has no collection counts (made by an older tool): make a new plan to check this');
  } else if (!recordedDryRun) {
    say(4, 'teachers\' content kept', false, 'no run of this plan recorded its dry-run file (no receipt that names it), so the counts it holds cannot be trusted: run the plan, then check');
  } else {
    const nowCounts = await topLevelCounts(db);
    const { deletedFrom, rewrittenOnly } = collectionsThePlanWrites(dry.byCollection);
    // B: in a collection the plan deletes from, no fewer than at the plan less what it deletes there (its top-level
    // documents, by the dry run's own count for that exact collection): another district's student deleted since fails.
    const ownDeletes = (collection) => (deletedFrom.has(collection) ? Number(dry.byCollection?.deleted?.[collection] ?? 0) : 0);
    // KG23: a purge made of several plans. The other plans run since this one was made delete from these collections
    // too; their receipts (beside this one) explain those losses, by their own planned deletions. A loss no receipt
    // explains still fails.
    const others = otherPlansRunSince({ outDir, plan, project, district, plannedAt: dry.plannedAt });
    const othersDelete = (collection) => others.reduce((sum, other) => sum + Number(other.deleted?.[collection] ?? 0), 0);
    const deletesHere = (collection) => ownDeletes(collection) + othersDelete(collection);
    const shrank = Object.entries(atPlan).filter(([collection, count]) => (nowCounts[collection] ?? 0) < count - deletesHere(collection));
    // Losses the plan did not foresee, but the run's own receipt owns to, are said as that; the line still fails.
    const runDeleted = (collection) => Number(receipt.actual?.deleted?.[collection] ?? 0);
    const runSaidMore = shrank.filter(([collection]) => runDeleted(collection) > ownDeletes(collection));
    const unexplained = shrank.filter(([collection, count]) => (nowCounts[collection] ?? 0) < count - Math.max(ownDeletes(collection), runDeleted(collection)) - othersDelete(collection));
    const compared = Object.keys(atPlan).length;
    const allowance = (collection) => [
      ownDeletes(collection) ? `the plan deletes ${ownDeletes(collection)}` : '',
      othersDelete(collection) ? `the other plans counted delete ${othersDelete(collection)}` : '',
    ].filter(Boolean).join(', ');
    say(4, 'teachers\' content kept', shrank.length === 0, shrank.length === 0
      ? `no collection has fewer documents than at the plan, less what the plan deletes there${others.length ? ' and what the other plans counted delete' : ''} (${compared} collection(s) compared)`
      : `fewer documents than at the plan: ${shrank.map(([collection, count]) => `${collection} (${count} then${allowance(collection) ? `, ${allowance(collection)}` : ''}, ${nowCounts[collection] ?? 0} now)`).join(', ')}. `
        + (runSaidMore.length ? `The run's own receipt says it deleted more than the plan said in: ${runSaidMore.map(([collection]) => `${collection} (${receipt.actual.deleted[collection]}, planned ${ownDeletes(collection)})`).join(', ')}: the plan's count was short there, not a receipt missing. ` : '')
        + `The receipts of other plans counted: ${others.length ? others.map((other) => `${other.planSha256.slice(0, 12)} (${other.status})`).join(', ') : 'none'}. `
        + (unexplained.length ? 'If another plan of this purge ran since this plan was made, a plan whose receipt is missing from the folder is the likely cause: keep every plan\'s --out under one folder, never moved or edited (the runbook, 4b2).' : ''));
    const info = [];
    info.push(others.length
      ? `the receipts of other plans counted (run since this plan was made, in the same output folder): ${others.map((other) => `${other.planSha256.slice(0, 12)} (${other.status}: ${other.counted === 'planned' ? 'its planned deletions' : 'only what it actually deleted'})`).join(', ')}`
      : 'the receipts of other plans counted: none');
    for (const collection of [...rewrittenOnly].sort()) {
      const rewrote = Object.entries(dry.byCollection?.rewritten ?? {}).filter(([name]) => topOf(name) === collection).reduce((sum, [, count]) => sum + count, 0);
      info.push(`${collection}: the plan rewrote ${rewrote} document(s) here (entries naming planned students taken out, or the deletion's own records written) and deleted none (${atPlan[collection] ?? 0} at the plan, ${nowCounts[collection] ?? 0} now)`);
    }
    const fingerprints = dry.fingerprintsAtPlan ?? {};
    const unchanged = [];
    const changed = [];
    for (const [collection, then] of Object.entries(fingerprints).sort()) {
      // eslint-disable-next-line no-await-in-loop
      const current = await collectionFingerprint(db, collection);
      (current.sha256 === then.sha256 ? unchanged : changed).push(collection);
    }
    if (Object.keys(fingerprints).length) {
      info.push(`never written by the plan, unchanged since the plan: ${unchanged.length ? unchanged.join(', ') : 'none'}`);
      info.push(`never written by the plan, changed since the plan (teachers keep working; not a failure): ${changed.length ? changed.join(', ') : 'none'}`);
    }
    lines.at(-1).info = info;
  }
  // The rewards jobs left: how many name nobody, so what remains after a whole district's purge is not a mystery.
  try {
    lines.at(-1).info = [...(lines.at(-1).info ?? []), achievementJobsLine(await achievementJobCounts(db))];
  } catch (error) {
    lines.at(-1).info = [...(lines.at(-1).info ?? []), `the Live Challenge rewards jobs could not be read: ${String(error?.message ?? error).slice(0, 200)}`];
  }
  // 5. Sign-in accounts the deletion does not reach (read only: studentPurgeLeftovers.mjs). Those tied to a planned
  // student fail; for a whole-district plan, so do those with no owner on record. Only --acknowledge-leftover-accounts
  // with the exact count passes over them. A narrower plan reports the unowned ones as information.
  const wholeDistrict = reviewed.scope.classId === null && !reviewed.scope.studentIdsFromFile;
  let recorded = null;
  try {
    const text = fs.readFileSync(path.join(outDir, LEFTOVER_ACCOUNTS_FILE), 'utf8');
    if (createHash('sha256').update(text).digest('hex') === dry?.leftoverAccountsSha256) recorded = JSON.parse(text);
  } catch {
    recorded = null;
  }
  let leftovers = null;
  try {
    leftovers = await findLeftoverAccounts({ db, auth, district, plannedIds, recorded: recorded?.tied ?? [] });
  } catch (error) {
    say(5, 'no sign-in account left behind', false, `the accounts could not be read: ${String(error?.message ?? error).slice(0, 200)}`);
  }
  let acknowledged = 0;
  if (leftovers) {
    const blocking = leftovers.tied.length + (wholeDistrict ? leftovers.unowned.length : 0);
    const counts = `${leftovers.tied.length} tied to a planned student, ${leftovers.unowned.length} with no owner on record${wholeDistrict ? '' : ' (information: this plan is not the whole district)'}`;
    // The uids are in the plan's private file; this check writes nothing, so one that appeared since is only counted.
    const listed = new Set([...(recorded?.tied ?? []), ...(recorded?.unowned ?? [])].map((entry) => entry.uid));
    const unlisted = [...leftovers.tied, ...leftovers.unowned].filter((entry) => !listed.has(entry.uid)).length;
    if (!recorded) {
      say(5, 'no sign-in account left behind', false, `${counts}; the plan's ${LEFTOVER_ACCOUNTS_FILE} is missing, changed or was never written (an older tool), so accounts its rows tied to a student cannot be told`);
    } else if (blocking && acknowledgedLeftovers === blocking) {
      acknowledged = blocking;
      say(5, 'no sign-in account left behind', true, `${counts}: ${blocking} LEFT AND ACKNOWLEDGED by the operator, not deleted`);
    } else {
      say(5, 'no sign-in account left behind', blocking === 0 && acknowledgedLeftovers === null, blocking === 0
        ? `${counts}${acknowledgedLeftovers === null ? '' : `; --acknowledge-leftover-accounts ${acknowledgedLeftovers} names a count that is not there`}`
        : `${counts}: ${blocking} remain.${acknowledgedLeftovers === null ? '' : ` --acknowledge-leftover-accounts ${acknowledgedLeftovers} is not that count.`} Their uids are in ${LEFTOVER_ACCOUNTS_FILE}${unlisted ? ` (${unlisted} of those counted appeared since the plan and are not in it)` : ''}. Deal with them, or pass --acknowledge-leftover-accounts ${blocking}`);
    }
    lines.at(-1).info = [leftoverAccountsLine(leftovers)];
  }
  // 6. Only when there is something to look at: documents that hold a planned student's name and nothing else of theirs, and
  // entries of the administrators' log about somebody else that hold an id in what somebody wrote.
  if (namePlaces?.length || reviewedNameMatches !== null) {
    const file = path.join(outDir, NAMES_TO_REVIEW_FILE);
    let listed = null;
    try { listed = JSON.parse(fs.readFileSync(file, 'utf8')); } catch { /* no list yet, or not one this wrote */ }
    const places = [...(namePlaces ?? [])].sort();
    const review = namePlaces === null
      ? { status: VERIFY.FAIL, accepted: false, why: 'the search could not be run (line 3)' }
      : nameReviewOf({ formerNumbers, places, inText: textPlaces.length, asNumber: numberPlaces.length, reviewed: reviewedNameMatches, listed: listed?.planSha256 === plan ? listed.places : null, canRecord: receipt?.planSha256 === plan && receipt.status !== 'pending', file: NAMES_TO_REVIEW_FILE });
    const text = `${JSON.stringify({ planSha256: plan, places, ...(textPlaces.length ? { idInAText: textPlaces } : {}), ...(numberPlaces.length ? { idThatIsAnothersNumber: numberPlaces } : {}) }, null, 2)}\n`;
    if (places.length && !review.accepted) replace(file, text);
    if (review.accepted) {
      replace(receiptFile, `${JSON.stringify({ ...receipt, nameReview: { reviewedNameMatches: places.length, listSha256: createHash('sha256').update(text).digest('hex'), acceptedAt: clock().toISOString(), note: 'The operator looked at each of these documents and kept them.' } }, null, 2)}\n`);
    }
    lines.push({ number: 6, check: 'documents with only a planned student\'s name', status: review.status, why: review.why });
  }
  return { lines, pass: lines.every((entry) => entry.status === VERIFY.PASS), acknowledged, dryRunSha256: dryRunFileSha256(outDir) };
};
