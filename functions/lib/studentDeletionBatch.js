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
 *   onStudentDone      optional (studentId, { receipt, counts }): called once that
 *                      student is fully done (their audit entry written and their
 *                      identity records, the roster row last, deleted), never before, and
 *                      never in a dry run. If it throws, the student is still done and the
 *                      error is kept on their result as onStudentDoneError.
 *   No district is taken: records are stamped through districtStampFor() as everywhere
 *   (nothing is stamped while stamping is off); run it inside the request wrapper's
 *   helper for the district named in the plan.
 *
 * WHAT IT GIVES: { results, totals }, one result per student, in the order given:
 *   { studentId, status: "done", receipt, counts, keptRecords, deletedAuthUsers }
 *       counts: what was deleted or rewritten, by the deletion's own labels (as
 *       permanentlyDeleteStudent answers in `deletedRecords`).
 *   { studentId, status: "planned", counts: { wouldDelete, wouldRewrite }, keptRecords, deletedAuthUsers }
 *       a dry run: by collection, as permanentlyDeleteStudent's dryRun answers.
 *   { studentId, status: "notFound" }     no roster row, directory entry or alias: not touched.
 *   { studentId, status: "failed", error: { message, code } }
 *   totals: the sums over the students (done: deleted by label and kept; dry run:
 *   wouldDelete, wouldRewrite and kept, by collection). A shared document rewritten for
 *   two students is counted for each.
 *   totals.byCollection, in a dry run and a real one alike: { deleted, rewritten }, by
 *   collection, EACH DOCUMENT ONCE (a shared document rewritten for two students is one
 *   rewrite; deleted for one and rewritten for another, one delete). A real run's equals
 *   its dry run's on the same database, so a receipt can be checked against the plan as
 *   it stands (the lead's request of 2026-12-13). It is the batch's alone: the shared
 *   phase is one run for every student, so it is not split per student.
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

async function permanentlyDeleteStudents({
  db, auth, actor, studentIds, deleteKeptRecords = false, dryRun = false, onStudentDone = null,
} = {}) {
  if (!db || typeof db.collection !== "function") throw new Error("permanentlyDeleteStudents needs a Firestore instance (db).");
  if (!auth || typeof auth.deleteUser !== "function") throw new Error("permanentlyDeleteStudents needs an Auth instance (auth).");
  if (!actor || !String(actor.uid || "").trim()) throw new Error("permanentlyDeleteStudents needs the actor ({ uid, email }) for the audit entries.");
  if (onStudentDone !== null && typeof onStudentDone !== "function") throw new Error("onStudentDone must be a function.");
  const students = studentsFrom(studentIds);
  const auditActor = { uid: String(actor.uid).trim(), email: actor.email == null ? null : String(actor.email) };
  const run = runner();
  if (typeof run !== "function") throw new Error("The deletion has not been loaded.");
  const deleteKept = deleteKeptRecords === true;

  if (dryRun === true) {
    const results = [];
    const totals = { wouldDelete: {}, wouldRewrite: {}, kept: {} };
    const everyWrite = [];
    for (const student of students) {
      // One student at a time, so each one's counts are their own.
      // eslint-disable-next-line no-await-in-loop
      const { result, writes } = await dryRunWrites.recordInsteadOfWriting(() => run({ db, auth, actor: auditActor, students: [student], deleteKept }));
      if (result.notFound.length) results.push({ studentId: student.studentId, status: "notFound" });
      else if (result.failed.length) results.push({ studentId: student.studentId, status: "failed", error: errorOf(result.failed[0].error) });
      else {
        const counts = dryRunWrites.countWrites(writes);
        everyWrite.push(...writes);
        const [done] = result.results;
        results.push({ studentId: student.studentId, status: "planned", counts, keptRecords: done.keptRecords, deletedAuthUsers: done.deletedAuthUsers });
        addInto(totals.wouldDelete, counts.wouldDelete);
        addInto(totals.wouldRewrite, counts.wouldRewrite);
        addInto(totals.kept, done.keptRecords);
      }
    }
    totals.byCollection = dryRunWrites.byCollection(everyWrite);
    return { results, totals };
  }

  // The caller's own work when a student is done is not the deletion's: it is not counted.
  const reportDone = onStudentDone && ((...args) => dryRunWrites.outsideTheRecord(() => onStudentDone(...args)));
  const { result: outcome, writes } = await dryRunWrites.recordWhileWriting(() => run({ db, auth, actor: auditActor, students, deleteKept, onStudentDone: reportDone }));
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
        deletedAuthUsers: result.deletedAuthUsers,
        ...(result.onStudentDoneError ? { onStudentDoneError: result.onStudentDoneError } : {}),
      };
    }
    if (failed.has(studentId)) return { studentId, status: "failed", error: errorOf(failed.get(studentId)) };
    if (notFound.has(studentId)) return { studentId, status: "notFound" };
    return { studentId, status: "failed", error: { message: "Not run.", code: null } };
  });
  totals.byCollection = dryRunWrites.byCollection(writes);
  return { results, totals };
}

module.exports = { permanentlyDeleteStudents };
