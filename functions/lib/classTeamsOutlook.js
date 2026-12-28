"use strict";

/**
 * THE TEACHER'S VIEW OF STUDENTS' TEAMS GRADES: WHAT THE CALLABLES READ.
 *
 * getClassTeamsOutlook and getStudentTeamsGrades (gradingFunctions.js) check
 * that the caller is the teacher of record for the class, then hand this the
 * class id that check returned. Neither writes anything. The rules are in
 * functions/shared/classTeamsOutlook.mjs and functions/shared/myTeamsGrades.mjs.
 *
 * READS for getClassTeamsOutlook, after the caller's own check of the class
 * (1 read). N students in the class, R students on the teacher's roster, S
 * linked TEAMS sections, T published lessons, A assignments whose Recovery or
 * retest rules decide someone's make-up:
 *   1          teamsSyncClasses/{classId}
 *   N          the class's roster: ONE query (names, district IDs)
 *   R          the teacher's roster: ONE query (district IDs only), for the
 *              shared-ID rule. The publish to TEAMS reads the same two.
 *   S + T + 1  the class's copies, targets and name. Kept for a minute, and
 *              shared with the students' own loads.
 *   A          each assignment's rules ONCE, however many students need them.
 *              Kept for five minutes, and shared likewise.
 *   S          the class's TEAMS report cards (the long game), read and kept
 *              with the copies.
 * Nothing above is read per student. "With your passes" (owner 2026-12-05)
 * adds, only when some student has a closed lesson a pass could raise
 * (functions/lib/latePassSteps.js decideClassPasses):
 *   3 queries  the class's available passes (1 per pass held), Late Pass uses
 *              and Practice Pass uses (1 per use; at least 1 each)
 *   H × (1 + 1 + 2·k)  for the H students who can use a pass: their grade
 *              record in full, their balance (only when a Practice could take
 *              a pass), and override + "solutions opened" for k ≤ 4 lessons
 *
 * getStudentTeamsGrades ("View as student") is one student's own load
 * (functions/lib/myTeamsGrades.js) with the student named by the teacher and
 * checked against the class first.
 */

const myTeamsGradesLib = require("./myTeamsGrades");

const text = (value) => String(value ?? "").trim();

/** getClassTeamsOutlook: the class's rows, or `{ rows: [], reason }`. */
async function getClassTeamsOutlook({ db, classId, teacherOfRecord = "", now = Date.now(), cache, modules, copyDoc, reportCardDoc = null, passes = null }) {
  const { outlook, identity } = modules;
  const id = text(classId);
  const classRef = db.collection("teamsSyncClasses").doc(id);
  const rosterEmail = text(teacherOfRecord).toLowerCase();
  const recordsOf = (snapshot) => snapshot.docs.map((entry) => ({ id: entry.id, ...entry.data() }));
  const [classSnapshot, members, teacherRoster] = await Promise.all([
    classRef.get(),
    db.collection("grades").where("classId", "==", id)
      .select(...identity.STUDENT_IDENTITY_FIELDS, "profile", "sisStudentId", "mergedInto", "createdAt").get(),
    rosterEmail
      ? db.collection("grades").where("assignedTeacherEmail", "==", rosterEmail).select("sisStudentId", "mergedInto").get()
      : Promise.resolve({ docs: [] }),
  ]);
  const classState = classSnapshot.exists ? classSnapshot.data() || {} : {};
  const sectionRefs = (Array.isArray(classState.sections) ? classState.sections : []).map((entry) => text(entry?.sectionRef));
  const empty = (reason) => ({ classId: id, rows: [], reason });
  if (!sectionRefs.length) return empty(outlook.OUTLOOK_NOTHING.NOT_LINKED);

  const shared = await myTeamsGradesLib.loadTeamsClassShared({ db, classId: id, classRef, sectionRefs, now, cache, modules, copyDoc, reportCardDoc });
  const plan = outlook.planClassTeamsOutlook({
    classId: id, className: shared.className, classState, copies: shared.copies, targets: shared.targets,
    roster: recordsOf(members), sharedWith: recordsOf(teacherRoster), now,
  });
  if (plan.nothing) return empty(plan.nothing);
  const caps = await myTeamsGradesLib.loadTeamsCaps({ db, assignmentIds: plan.capAssignmentIds, classId: id, now, cache, modules });
  // "With your passes" (functions/lib/latePassSteps.js decideClassPasses):
  // the same decision each student's card makes. A failure leaves the column
  // empty, never the list.
  let decided = null;
  if (passes) {
    try {
      decided = await passes.decide({ db, classId: id, classState, students: plan.passPlans(caps), now, cache });
    } catch (error) {
      passes.onError?.(error);
    }
  }
  // The long game's columns ride on the same rows.
  const markingPeriod = text(shared.copies.find((entry) => entry.copy)?.copy.markingPeriod);
  return withLongGameColumns(plan.finish(caps, { passes: decided }), { modules, records: recordsOf(members), reportCards: shared.reportCards, classState, markingPeriod });
}

/*
 * THE LONG GAME'S COLUMNS (plan 2026-12-05): S1 (posted or projected), what
 * the semester exam needs for 70, and the year. Each from the same
 * buildLongGame the student's own card gets, fed the row's own numbers and
 * the report-card row under the student's own district ID. A row is in the
 * outlook only when that ID is the student's alone (classTeamsOutlook.mjs).
 */
function withLongGameColumns(outlook, { modules, records, reportCards = [], classState = {}, markingPeriod = "" }) {
  if (!outlook || !Array.isArray(outlook.rows) || !modules.longGame || !modules.districtIds) return outlook;
  const sisOf = new Map(records.map((record) => [text(record.id), modules.districtIds.effectiveDistrictStudentId(record)]));
  return {
    ...outlook,
    reportCardRead: reportCards.some((entry) => entry.copy),
    longGameNotices: classState.longGameNotices !== false,
    rows: outlook.rows.map((row) => {
      const game = myTeamsGradesLib.longGameFor({
        modules,
        answer: { markingPeriod, projected: { shown: row.projected !== null, value: row.projected }, average: row.average },
        sis: sisOf.get(text(row.studentId)) || "",
        reportCards,
        classState,
      });
      return { ...row, longGame: game ? modules.longGame.longGameColumns(game) : null };
    }),
  };
}

/**
 * getStudentTeamsGrades: exactly what getMyTeamsGrades answers that student,
 * or `{ notInClass: true }` when the student is not in the teacher's class.
 * `data.whatIf` is the student's own what-if request; it changes nothing.
 */
async function getStudentTeamsGrades({ db, classId, studentId, data = {}, now = Date.now(), cache, modules, copyDoc, reportCardDoc = null, latePassSteps = null }) {
  const onlyInClassId = text(classId);
  const id = text(studentId);
  // Only what can be a document id names a student.
  if (!onlyInClassId || !id || id.length > 180 || id.includes("/") || id === "." || id === ".." || /^__.*__$/.test(id)) return { notInClass: true };
  return myTeamsGradesLib.getMyTeamsGrades({
    db, studentId: id, data: { whatIf: data?.whatIf }, now, cache, modules, copyDoc, reportCardDoc, onlyInClassId, latePassSteps,
  });
}

module.exports = { getClassTeamsOutlook, getStudentTeamsGrades };
