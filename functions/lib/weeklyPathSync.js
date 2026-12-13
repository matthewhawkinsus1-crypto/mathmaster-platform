"use strict";

const {
  weeklyPathCourseWork,
  weeklyPathPoints,
  weeklyPathPublishDecision,
} = require("./weeklyPathClassroom");

/*
 * PUBLISHING ONE CLASS-WEEK TO GOOGLE CLASSROOM.
 *
 * Every dependency this needs — Classroom calls, the roster, the goals, the
 * grade function — arrives as an argument. That is not ceremony: this is the
 * code that writes a number into a parent's app with no human in the loop, and
 * the only way to test that honestly is to be able to run the whole flow with
 * fakes and assert on exactly which writes it would perform.
 *
 * Two rules shape the whole file.
 *
 * FIRST, IT NEVER WRITES WITHOUT A DECISION. Every grade write is preceded by
 * weeklyPathPublishDecision, which encodes the checks the removed human
 * reviewer used to perform. A skip is recorded with its reason rather than
 * silently dropped, so a teacher asking "why does this student have no grade"
 * gets an answer instead of a shrug.
 *
 * SECOND, IT IS SAFE TO RUN TWICE. Scheduled jobs are retried, overlap
 * themselves, and get re-run by hand after a failure. Finding the coursework by
 * marker and skipping already-published scores means a second run is a no-op
 * rather than a second post and a second notification.
 */

const clean = (value) => String(value ?? "").trim();

const SKIP = Object.freeze({
  NO_GOAL: "no_weekly_goal_for_this_student",
  NO_SUBMISSION: "no_classroom_submission_for_this_student",
  RETURN_PENDING: "classroom_took_the_grade_but_not_the_return",
  JOINED_THIS_WEEK: "student_joined_this_class_during_this_week",
});

/**
 * Decide and perform the grade writes for one class-week.
 *
 * Returns a report rather than throwing on individual student failures: one
 * student with a broken Classroom link must not stop the other twenty-nine from
 * getting the grade they earned.
 */
async function syncWeeklyPathClassWeek({
  classId,
  weekKey,
  weekLabel = null,
  courseId,
  enabled = false,
  maxPoints = 100,
  launchUrl = null,
  students = [],
  goalsByStudentId = {},
  completionsByStudentId = {},
  publishedByStudentId = {},
  // The students their teacher marked absent on a day of this week.
  absentStudentIds = [],
  // F1 (decision 65): the class's goal for this week (weeklyPathClassGoal.mjs classWeekGoal), or null when the
  // class had none. A student with no frozen goal never opened My Path: graded on this, with nothing done.
  classGoal = null,
  // F2 (decision 65): the students who joined the class during this week, not graded for it.
  joinedThisWeekIds = [],
  truncated = false,
  now = Date.now(),
  dryRun = false,
  // Injected I/O.
  findCourseWork,
  createCourseWork,
  findSubmission,
  patchGrade,
  returnSubmission,
  gradeWeeklyGoal,
  // (previous publish of this student or null) => the moment the week is graded at (weeklyGradeMoment), or null.
  gradeMoment = null,
  logger = null,
} = {}) {
  // One post describes the whole class, so it names the count the teacher set
  // (requestedSessions). A student whose week came up short is graded against
  // their own smaller goalSessions; snapshots frozen before requestedSessions
  // existed carried the teacher's count in goalSessions.
  // A class where nobody opened My Path that week names the class's goal for it (F1).
  const firstGoal = Object.values(goalsByStudentId)[0] || classGoal || null;
  const work = weeklyPathCourseWork({
    classId, weekKey, weekLabel, launchUrl, maxPoints,
    goalSessions: firstGoal?.requestedSessions || firstGoal?.goalSessions || 0,
    shortWeeks: Object.values(goalsByStudentId).some((goal) => (
      Number(goal?.requestedSessions) > 0 && Number(goal?.goalSessions) < Number(goal.requestedSessions)
    )),
  });
  if (!work) {
    return { ok: false, reason: "incomplete_class_week_identity", results: [] };
  }
  if (!clean(courseId)) {
    return { ok: false, reason: "class_is_not_linked_to_a_google_classroom_course", results: [] };
  }

  // A partial read of the week would produce grades that are quietly too low —
  // the kind of wrong number nobody reports as a bug. Refuse the whole run.
  if (truncated) {
    return { ok: false, reason: "weekly_completion_data_was_truncated", results: [] };
  }

  let courseWork = await findCourseWork(courseId, work.marker);
  let created = false;
  if (!courseWork) {
    if (dryRun) {
      return { ok: true, dryRun: true, wouldCreateCourseWork: true, courseWorkId: null, results: [] };
    }
    courseWork = await createCourseWork(courseId, work);
    created = true;
    logger?.info?.("Created weekly Path coursework", { classId, weekKey, courseId, courseWorkId: courseWork?.id });
  }

  const courseWorkId = clean(courseWork?.id);
  if (!courseWorkId) {
    return { ok: false, reason: "classroom_did_not_return_a_coursework_id", results: [] };
  }

  // The goal each student's week is graded on: the one rule, shared with the teacher's table (F1).
  const { weekGoalAsGraded } = await import("../shared/weeklyPathClassGoal.mjs");
  const absent = new Set((Array.isArray(absentStudentIds) ? absentStudentIds : []).map(clean));
  const joinedThisWeek = new Set((Array.isArray(joinedThisWeekIds) ? joinedThisWeekIds : []).map(clean));
  const results = [];
  for (const student of students) {
    const studentId = clean(student?.studentId || student?.id);
    if (!studentId) continue;
    const googleUserId = clean(student?.googleUserId);
    // F2: joined the class during this week, so not graded for it (counts from the next week).
    if (joinedThisWeek.has(studentId)) {
      results.push({ studentId, published: false, reason: SKIP.JOINED_THIS_WEEK });
      continue;
    }
    // F1: no frozen goal means the student never opened My Path that week: the class's goal, nothing done.
    // Everything below is the same for them, a returnPending record of ours included.
    const goal = weekGoalAsGraded({ frozen: goalsByStudentId[studentId], classGoal });

    if (!goal) {
      results.push({ studentId, published: false, reason: SKIP.NO_GOAL });
      continue;
    }

    const previous = publishedByStudentId[studentId] || null;
    // Graded as of one moment (F5): this student's first publish, else the Monday job's scheduled time, so a re-run
    // grades exactly what was sent and late work after that moment moves no number anywhere.
    const moment = typeof gradeMoment === "function" ? gradeMoment(previous) : null;
    const graded = gradeWeeklyGoal({
      goal,
      completions: completionsByStudentId[studentId] || [],
      now,
      ...(moment !== null && moment !== undefined ? { moment } : {}),
    });
    const score = graded?.grade;
    const gradedAsOf = Number.isFinite(Number(graded?.gradedAsOf)) ? Number(graded.gradedAsOf) : null;

    // A submission read before every write, so a teacher's own edit is seen as
    // an edit rather than as our own last value.
    let submission = null;
    if (googleUserId) {
      submission = await findSubmission({ courseId, courseWorkId, googleUserId });
    }
    const currentGrade = submission
      ? (submission.assignedGrade ?? submission.draftGrade ?? null)
      : null;
    const lastPublishedPoints = previous ? previous.points : null;
    const teacherEdited = currentGrade !== null
      && lastPublishedPoints !== null
      && Number(currentGrade) !== Number(lastPublishedPoints);
    // Nothing of ours recorded for this student, and a grade already there: the
    // teacher graded it first, and it is theirs.
    const teacherGradedFirst = currentGrade !== null && lastPublishedPoints === null;

    // Our own grade is in Classroom but its return did not go through last time
    // (recorded as returnPending). It is ours, not the teacher's: finish the
    // return, and write nothing again. A teacher who changed it meanwhile is
    // seen as an edit by the decision below, and left alone.
    if (previous?.returnPending && !teacherEdited && enabled && submission && currentGrade !== null) {
      const waiting = {
        score: previous.score ?? null,
        points: previous.points,
        ...(Number.isFinite(Number(previous.gradedAsOf)) ? { gradedAsOf: Number(previous.gradedAsOf) } : {}),
      };
      if (dryRun) {
        results.push({ studentId, published: false, reason: "dry_run", ...waiting });
        continue;
      }
      try {
        await returnSubmission({ courseId, courseWorkId, submissionId: submission.id });
        results.push({ studentId, published: true, courseWorkId, ...waiting });
      } catch (error) {
        logger?.error?.("Weekly Path grade return failed again for one student", {
          classId, weekKey, studentId, message: error?.message || String(error),
        });
        results.push({ studentId, published: false, reason: SKIP.RETURN_PENDING, gradeWritten: true, ...waiting });
      }
      continue;
    }

    const points = weeklyPathPoints({ score, maxPoints: work.maxPoints });
    const decision = weeklyPathPublishDecision({
      enabled,
      linked: Boolean(googleUserId),
      weekEnded: Boolean(goal?.dueAt) && now > Number(goal.dueAt),
      score,
      points,
      alreadyPublishedPoints: lastPublishedPoints,
      teacherEdited,
      teacherGradedFirst,
      absentThisWeek: absent.has(studentId),
    });

    if (!decision.publish) {
      results.push({ studentId, published: false, reason: decision.reason, score: score ?? null });
      continue;
    }
    if (!submission) {
      results.push({ studentId, published: false, reason: SKIP.NO_SUBMISSION, score });
      continue;
    }
    if (dryRun) {
      results.push({ studentId, published: false, reason: "dry_run", score, points });
      continue;
    }

    try {
      await patchGrade({ courseId, courseWorkId, submissionId: submission.id, grade: points });
    } catch (error) {
      // One broken link must not cost the rest of the class their grade.
      logger?.error?.("Weekly Path grade write failed for one student", {
        classId, weekKey, studentId, message: error?.message || String(error),
      });
      results.push({ studentId, published: false, reason: "classroom_rejected_the_grade_write", score });
      continue;
    }
    try {
      await returnSubmission({ courseId, courseWorkId, submissionId: submission.id });
      results.push({ studentId, published: true, score, points, courseWorkId, gradedAsOf });
    } catch (error) {
      // The grade is in Classroom and the return is not. Say so, so the caller
      // records the write as ours: the next run would otherwise find a grade it
      // has no record of, take it for the teacher's, and never finish.
      logger?.error?.("Weekly Path grade was written but not returned for one student", {
        classId, weekKey, studentId, message: error?.message || String(error),
      });
      results.push({ studentId, published: false, reason: SKIP.RETURN_PENDING, gradeWritten: true, score, points, gradedAsOf });
    }
  }

  return {
    ok: true,
    classId,
    weekKey,
    courseId,
    courseWorkId,
    createdCourseWork: created,
    published: results.filter((entry) => entry.published).length,
    skipped: results.filter((entry) => !entry.published).length,
    results,
  };
}

/**
 * What is kept of each student's weekly grade after a run: a grade that was
 * written and returned, and a grade that was written but whose return did not
 * go through (returnPending), which the next run finishes.
 */
function nextPublishedByStudentId(publishedByStudentId = {}, results = [], nowMs = Date.now()) {
  const next = { ...publishedByStudentId };
  (Array.isArray(results) ? results : []).forEach((entry) => {
    if (!entry?.published && !entry?.gradeWritten) return;
    next[entry.studentId] = {
      points: entry.points,
      score: entry.score,
      at: nowMs,
      // The moment it was graded at, so every view regrades exactly this (F5).
      ...(Number.isFinite(Number(entry.gradedAsOf)) ? { gradedAsOf: Number(entry.gradedAsOf) } : {}),
      ...(entry.published ? {} : { returnPending: true }),
    };
  });
  return next;
}

module.exports = { SKIP, syncWeeklyPathClassWeek, nextPublishedByStudentId };
