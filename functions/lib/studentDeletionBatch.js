"use strict";

/*
 * MANY STUDENTS DELETED AT ONCE (the lead's decisions of 2026-12-12, for a district
 * that asks for every student's records to go): THE CONTRACT the operator tool for
 * the fresh start is built against (the connectors lane). It reads this file and does
 * not change it; tests/integration/studentDeletion holds every clause below.
 *
 *   const { permanentlyDeleteStudents } = require("functions/lib/studentDeletionBatch.js");
 *   const { results, totals } = await permanentlyDeleteStudents({
 *     db, auth, actor, studentIds, deleteKeptRecords, dryRun, onStudentDone,
 *   });
 *
 * INPUTS
 *   db                 a firebase-admin Firestore instance.
 *   auth               a firebase-admin Auth instance (the tool's own opener gives it).
 *   actor              { uid, email }: recorded in each student's audit entry as
 *                      actorUid and actorEmail, as given (nothing checks them); a
 *                      missing email is recorded as null.
 *   studentIds         the students, normalised as permanentlyDeleteStudent normalises
 *                      one; a repeated id counts once; the connection-test record is refused.
 *   deleteKeptRecords  true to delete the kept records too (contact logs, family
 *                      messages, discipline incidents, account merges; audit entries
 *                      without the student). Default false: kept, and counted.
 *                      No confirmation string is taken: the tool's typed plan stands in.
 *   dryRun             true: every finder runs, NOTHING is written and no sign-in
 *                      account is deleted (functions/lib/dryRunWrites.js).
 *   expectedScope      optional { district, noDistrictIsThisDistrict, classId, rowCreateTimes }: the scope the
 *                      caller planned (the connectors lane's P1b). Each roster row is read first; a student
 *                      whose row now names another district, or none when noDistrictIsThisDistrict is false,
 *                      or another class than classId (when not null) is refused, nothing written for them, in
 *                      a dry run and a real one. rowCreateTimes, optional, { [studentId]: "<seconds>.<9-digit
 *                      nanoseconds>" } from the plan's snapshots (P1c, a returning student): a student named
 *                      there whose row exists with another createTime was re-created since the plan, and is
 *                      refused the same way; one not named there is not checked. A student with no row goes
 *                      through (the row is deleted last). Absent: as before, nothing more is read.
 *   onStudentDone      optional (studentId, { receipt, counts }): called once that
 *                      student is fully done (their audit entry written and their
 *                      identity records, the roster row last, deleted), never before, and
 *                      never in a dry run. If it throws, the student is still done and the
 *                      error is kept on their result as onStudentDoneError.
 *   beforeStep         optional (): awaited in a real run before each student is begun, before the records they
 *                      share, and before each student is finished. If it throws, nothing more is begun: every
 *                      student not finished is failed with its error, and a later run finishes them.
 *   No district is taken: records are stamped through districtStampFor() as everywhere
 *   (nothing is stamped while stamping is off); run it inside the request wrapper's
 *   helper for the district named in the plan.
 *   With claimRequired on, a run started outside that helper has no district, and is refused
 *   (permission-denied, "This account is not assigned to a district.") before anything is read or
 *   written, in a dry run and a real one; with it off, such a run is the current district's.
 *
 * WHAT IT GIVES: { results, totals, byCollection }, one result per student, in the order given:
 *   { studentId, status: "done", receipt, counts, keptRecords, auditTexts, deletedAuthUsers }
 *       counts: what was deleted or rewritten, by the deletion's own labels (as
 *       permanentlyDeleteStudent answers in `deletedRecords`).
 *       auditTexts: how many entries of the administrators' log about somebody else still hold the id in what
 *       somebody wrote (studentKeptRecords.js auditMentions).
 *   { studentId, status: "planned", counts: { wouldDelete, wouldRewrite }, keptRecords, auditTexts, deletedAuthUsers }
 *       a dry run: by collection, as permanentlyDeleteStudent's dryRun answers.
 *   { studentId, status: "notFound" }     no roster row, directory entry or alias: not touched.
 *   { studentId, status: "outOfScope", reason }   outside expectedScope ("district", "no district", "class",
 *       "re-created"):
 *       not touched; not in the totals.
 *   { studentId, status: "failed", error: { message, code } }
 *   totals: the sums over the students (done: deleted by label and kept; dry run:
 *   wouldDelete, wouldRewrite and kept, by collection). A shared document rewritten for
 *   two students is counted for each, and in a dry run each student's own counts are what a
 *   deletion of THAT STUDENT ALONE would do: a document they all share is judged for all
 *   of them together in byCollection only. A sign-in account two students share is counted
 *   for the first (deletedAuthUsers), as the run deletes it with the first.
 * byCollection, beside totals, in a dry run and a real one alike: { deleted, rewritten }, by
 *   collection, EACH DOCUMENT ONCE (a shared document rewritten for two students is one
 *   rewrite; deleted for one and rewritten for another, one delete). A real run's equals
 *   its dry run's on the same database, for the same students, so a receipt can be checked
 *   against the plan as it stands (the lead's request of 2026-12-13). The last student out of
 *   a shared document can decide whether it is deleted or rewritten, which no student's own
 *   dry run can see: functions/lib/studentDeletionShared.js settles those for all of them. Two
 *   batches are not one: a document students of both share is judged for each batch by the
 *   database as it was at its dry run, so a second batch's dry run is made after the first ran. It is the batch's alone: the shared
 *   phase is one run for every student, so it is not split per student.
 *
 * sharedDeleted, in a real run: one { collection, holders, holdersOutsideThePlan } for each rewards
 *   job and each copy of TEAMS's page it deleted: how many held a place in it, and how many
 *   of them were not among studentIds. Numbers only.
 *
 * ONE STUDENT'S FAILURE does not stop the others: their result is "failed", with the
 * error, and the batch goes on. The exception is the shared phase (the class's shared
 * records, read once for every student): a failure there stops the batch, and every
 * student not yet done is "failed" with it. Nothing is lost by stopping: every stage is
 * safe to run again.
 *
 * RESUMING: run it again with the same ids. Each student's receipt is kept on their
 * roster row and reused, so placeholders and the audit entry keep one receipt; the
 * audit entry is written once; a student already fully deleted comes back "notFound".
 *
 * IT THROWS only on bad input (no db, auth or actor; no studentIds; a malformed id),
 * before anything is read or written.
 *
 * ONE CODE PATH: the deletion itself is runPermanentDeletions in
 * functions/accountsFunctions.js, which permanentlyDeleteStudent runs for one student
 * (its root check and typed confirmation stay in the callable) and carries under a
 * shared symbol for this file, so nothing is added to what every function loads. A batch
 * of three equals three single deletions on the suite's seed, receipts aside.
 *
 * NOTHING CALLS THIS YET. The operator tool that runs it for the fresh start needs the
 * owner's yes at the time.
 *
 * READS PER STUDENT (S = the students in one batch; Q = a student's own queries, a few
 * dozen, each answered from an index; W = the collections that can only be read whole:
 * teamsSyncTargets, teamsSyncLedger, gradeTransferSnapshots, teamsNoticeJobs,
 * disciplineSettings, teamsSyncClasses with its gradebook, reportCard and mirror copies,
 * and districts with their status documents):
 *   one at a time:  Q + W         a batch of S:  Q + W / S
 * A dry run reads as a single deletion of each student (Q + W each). A real run also reads
 * each document it deletes once more, to count it (functions/lib/dryRunWrites.js).
 */

const authLib = require("./auth");
const dryRunWrites = require("./dryRunWrites");
const { newSharedRecords } = require("./studentDeletionShared");
const { teamsCopyWithout } = require("./studentSharedRecordScrub");
const { refuseUnissuedDistrict } = require("./districtStamp");

/** The deletion permanentlyDeleteStudent runs, which it carries under this symbol. */
const runner = () => require("../accountsFunctions").permanentlyDeleteStudent[Symbol.for("mathmaster.permanentDeletions")];

const errorOf = (error) => ({ message: String(error?.message || error), code: error?.code ?? null });

const addInto = (sums, counts = {}) => {
  for (const [name, value] of Object.entries(counts || {})) sums[name] = (sums[name] || 0) + (Number(value) || 0);
};

function studentsFrom(studentIds) {
  if (!Array.isArray(studentIds) || !studentIds.length) throw new Error("permanentlyDeleteStudents needs the students to delete.");
  const seen = new Set();
  const students = [];
  for (const raw of studentIds) {
    const studentId = authLib.normalizeStudentId(raw);
    if (studentId === "test_connection") throw new Error("The connection-test record is not a student account.");
    if (seen.has(studentId)) continue;
    seen.add(studentId);
    students.push({ studentId, studentKey: authLib.studentIdKey(studentId) });
  }
  return students;
}

const DISTRICT_ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const CREATE_TIME = /^\d+\.\d{9}$/;

/** A snapshot's createTime as expectedScope.rowCreateTimes writes it: "<seconds>.<nanoseconds, 9 digits>". */
const createTimeText = (time) => `${time.seconds}.${String(time.nanoseconds).padStart(9, "0")}`;

/** The expected scope, checked: null when none is given; a throw when it cannot be used. */
function scopeFrom(expectedScope) {
  if (expectedScope === undefined || expectedScope === null) return null;
  const refuse = () => { throw new Error("expectedScope must be { district: <a district id>, noDistrictIsThisDistrict: true|false, classId: <a class id> | null, rowCreateTimes: { <student id>: \"<seconds>.<9-digit nanoseconds>\" } (optional) }."); };
  if (typeof expectedScope !== "object" || Array.isArray(expectedScope)) refuse();
  const { district, noDistrictIsThisDistrict = false, classId = null, rowCreateTimes = null } = expectedScope;
  if (typeof district !== "string" || !DISTRICT_ID.test(district)) refuse();
  if (typeof noDistrictIsThisDistrict !== "boolean") refuse();
  if (classId !== null && (typeof classId !== "string" || !classId.trim())) refuse();
  let createTimes = null;
  if (rowCreateTimes !== null && rowCreateTimes !== undefined) {
    if (typeof rowCreateTimes !== "object" || Array.isArray(rowCreateTimes) || Object.getPrototypeOf(rowCreateTimes) !== Object.prototype) refuse();
    createTimes = new Map();
    for (const [id, value] of Object.entries(rowCreateTimes)) {
      if (typeof value !== "string" || !CREATE_TIME.test(value)) refuse();
      let key;
      try {
        key = authLib.normalizeStudentId(id);
      } catch {
        refuse();
      }
      createTimes.set(key, value);
    }
  }
  return { district, noDistrictIsThisDistrict, classId, createTimes };
}

/**
 * Why a student is outside the scope, from their roster row as it is now ("district", "no district", "class"), or
 * null. A student with no roster row is not refused: the row is deleted last, so a deletion that stopped after it
 * leaves exactly that (the purge's P1), and the deletion answers notFound or finishes what is left.
 */
function outsideTheScope(row, scope) {
  if (!row) return null;
  const named = row.district;
  if (typeof named === "string" && named !== "") {
    if (named !== scope.district) return "district";
  } else if (!scope.noDistrictIsThisDistrict) {
    return "no district";
  }
  if (scope.classId !== null && row.classId !== scope.classId) return "class";
  return null;
}

async function permanentlyDeleteStudents({
  db, auth, actor, studentIds, deleteKeptRecords = false, dryRun = false, onStudentDone = null, beforeStep = null, expectedScope = null,
} = {}) {
  if (!db || typeof db.collection !== "function") throw new Error("permanentlyDeleteStudents needs a Firestore instance (db).");
  if (!auth || typeof auth.deleteUser !== "function") throw new Error("permanentlyDeleteStudents needs an Auth instance (auth).");
  if (!actor || !String(actor.uid || "").trim()) throw new Error("permanentlyDeleteStudents needs the actor ({ uid, email }) for the audit entries.");
  if (onStudentDone !== null && typeof onStudentDone !== "function") throw new Error("onStudentDone must be a function.");
  if (beforeStep !== null && typeof beforeStep !== "function") throw new Error("beforeStep must be a function.");
  const scope = scopeFrom(expectedScope);
  const given = studentsFrom(studentIds);
  // A RUN STARTED FOR NO DISTRICT, ONCE claimRequired IS ON (R5-PRE3): refused here, before anything is read or
  // written. The deletion stamps what it writes with no caller, so its district is the one its run was started
  // for (above: "run it inside the request wrapper's helper"). Started with none, its first stamp was refused,
  // and that stamp comes after the deletion mark: the row was left marked, with the sign-in accounts alive.
  // With claimRequired off nothing is asked, and such a run is the current district's, as before.
  await refuseUnissuedDistrict(null, { onlyWhenClaimRequired: true });
  // The expected scope (the connectors lane's P1b): each roster row read before anything is written, and a student
  // whose row says another district or class now is refused, with nothing written for them.
  const outOfScope = new Map();
  if (scope) {
    const rows = await db.getAll(...given.map(({ studentId }) => db.collection("grades").doc(studentId)));
    rows.forEach((row, index) => {
      const { studentId } = given[index];
      let reason = outsideTheScope(row.exists ? row.data() || {} : null, scope);
      // P1c: the row the plan saw, or one made since with the same id (a returning student). Only a row that
      // exists, of a student the caller named in rowCreateTimes, is checked.
      const planned = scope.createTimes?.get(studentId);
      if (!reason && planned !== undefined && row.exists && (!row.createTime || createTimeText(row.createTime) !== planned)) reason = "re-created";
      if (reason) outOfScope.set(studentId, reason);
    });
  }
  const students = given.filter(({ studentId }) => !outOfScope.has(studentId));
  const refusedFor = (studentId) => ({ studentId, status: "outOfScope", reason: outOfScope.get(studentId) });
  const auditActor = { uid: String(actor.uid).trim(), email: actor.email == null ? null : String(actor.email) };
  const run = runner();
  if (typeof run !== "function") throw new Error("The deletion has not been loaded.");
  const deleteKept = deleteKeptRecords === true;

  const shared = newSharedRecords(students.map(({ studentId }) => studentId));

  if (dryRun === true) {
    const results = [];
    const totals = { wouldDelete: {}, wouldRewrite: {}, kept: {} };
    const everyWrite = [];
    // The collections every student's preview reads whole, read once for all of them.
    const reads = new Map();
    for (const student of students) {
      // One student at a time, so each one's counts are their own.
      // eslint-disable-next-line no-await-in-loop
      const { result, writes } = await dryRunWrites.recordInsteadOfWriting(() => run({ db, auth, actor: auditActor, students: [student], deleteKept, shared }), { reads });
      if (result.notFound.length) results.push({ studentId: student.studentId, status: "notFound" });
      else if (result.failed.length) results.push({ studentId: student.studentId, status: "failed", error: errorOf(result.failed[0].error) });
      else {
        const counts = dryRunWrites.countWrites(writes);
        everyWrite.push(...writes);
        const [done] = result.results;
        results.push({ studentId: student.studentId, status: "planned", counts, keptRecords: done.keptRecords, auditTexts: done.auditTexts, deletedAuthUsers: done.deletedAuthUsers });
        addInto(totals.wouldDelete, counts.wouldDelete);
        addInto(totals.wouldRewrite, counts.wouldRewrite);
        addInto(totals.kept, done.keptRecords);
      }
    }
    const planned = new Map(results.map((result) => [result.studentId, result]));
    // Each student was previewed alone; what they share is judged for all of them together.
    const { jobWithoutStudent } = await import("../shared/liveChallengeClassPoints.mjs");
    const settled = shared.settle(everyWrite, {
      planned: new Set(results.filter((result) => result.status === "planned").map((result) => result.studentId)), jobWithoutStudent, teamsCopyWithout,
    });
    return { results: given.map(({ studentId }) => (outOfScope.has(studentId) ? refusedFor(studentId) : planned.get(studentId))), totals, byCollection: dryRunWrites.byCollection(settled) };
  }

  // The caller's own work when a student is done is not the deletion's: it is not counted.
  const reportDone = onStudentDone && ((...args) => dryRunWrites.outsideTheRecord(() => onStudentDone(...args)));
  const { result: outcome, writes } = await dryRunWrites.recordWhileWriting(() => run({ db, auth, actor: auditActor, students, deleteKept, onStudentDone: reportDone, beforeStep: beforeStep && (() => dryRunWrites.outsideTheRecord(beforeStep)), shared }));
  const done = new Map(outcome.results.map((result) => [result.studentId, result]));
  const failed = new Map(outcome.failed.map(({ studentId, error }) => [studentId, error]));
  const notFound = new Set(outcome.notFound);
  const totals = { deleted: {}, kept: {} };
  const results = students.map(({ studentId }) => {
    if (done.has(studentId)) {
      const result = done.get(studentId);
      addInto(totals.deleted, result.deletedRecords);
      addInto(totals.kept, result.keptRecords);
      return {
        studentId,
        status: "done",
        receipt: result.receipt,
        counts: result.deletedRecords,
        keptRecords: result.keptRecords,
        auditTexts: result.auditTexts,
        deletedAuthUsers: result.deletedAuthUsers,
        ...(result.onStudentDoneError ? { onStudentDoneError: result.onStudentDoneError } : {}),
      };
    }
    if (failed.has(studentId)) return { studentId, status: "failed", error: errorOf(failed.get(studentId)) };
    if (notFound.has(studentId)) return { studentId, status: "notFound" };
    return { studentId, status: "failed", error: { message: "Not run.", code: null } };
  });
  const answered = new Map(results.map((result) => [result.studentId, result]));
  return {
    results: given.map(({ studentId }) => (outOfScope.has(studentId) ? refusedFor(studentId) : answered.get(studentId))),
    totals,
    byCollection: dryRunWrites.byCollection(writes),
    sharedDeleted: shared.deletedRecords(new Set(given.map(({ studentId }) => studentId))),
  };
}

module.exports = { permanentlyDeleteStudents };
