"use strict";

/*
 * MANY STUDENTS DELETED AT ONCE (the lead's decision of 2026-12-12, for a district
 * that asks for every student's records to go). The same deletion as
 * permanentlyDeleteStudent, student by student, with one difference: the class's
 * shared records, whose collections can only be read whole, are read ONCE for the
 * whole set instead of once per student. Each student gets the same results, the
 * same kept records and their own receipt, exactly as a deletion of that student
 * alone (proven on the deletion suite's seed: a batch of three equals three single
 * deletions).
 *
 * NOTHING CALLS THIS YET. The operator tool that will run it for a fresh start comes
 * after, and needs the owner's yes at the time. The deletion itself lives in
 * functions/accountsFunctions.js (runPermanentDeletions), carried by the callable, so
 * this and the callable run one code path.
 *
 * Reads per student (S = the students in one batch; the collections below can only
 * be read whole):
 *   one at a time:  Q + W            for each student
 *   a batch of S:   Q + W / S        for each student
 * where Q is the student's own queries (a few dozen, each answered from an index),
 * and W = |teamsSyncTargets| + |teamsSyncLedger| + |gradeTransferSnapshots|
 *       + |teamsNoticeJobs| + |disciplineSettings| + |teamsSyncClasses|
 *       + the gradebook, reportCard and mirror copies under teamsSyncClasses
 *       + |districts| + their status documents.
 */

const authLib = require("./auth");

/** The deletion permanentlyDeleteStudent runs, which it carries under this symbol. */
const runner = () => require("../accountsFunctions").permanentlyDeleteStudent[Symbol.for("mathmaster.permanentDeletions")];

/**
 * Deletes every student in `studentIds` (normalised as the callable normalises one).
 * Gives { results, notFound }: one result per student found, in the order given, and
 * the ids of students who are not there (not touched).
 */
async function permanentlyDeleteStudents({ db, actor, studentIds, deleteKept = false }) {
  const run = runner();
  if (typeof run !== "function") throw new Error("The deletion has not been loaded.");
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
  return run({ db, actor, students, deleteKept: deleteKept === true });
}

module.exports = { permanentlyDeleteStudents };
