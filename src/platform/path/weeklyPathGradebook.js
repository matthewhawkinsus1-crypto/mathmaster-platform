import {
  GRADING_POLICY, normalizeGradingPolicy, weeklyDueDayName,
} from './weeklyPathGoal.js';
// The teacher view with F2's joined-this-week rows (kept out of the first load).
import { buildTeacherWeeklyView } from './weeklyPathJoinedWeek.js';
import { finiteNumber } from '../utils/numeric.js';
import { formatStudentName } from '../studentName.js';

/*
 * THE WEEKLY PATH GRADE, AS A GRADEBOOK LINE — AND AS A THING A TEACHER
 * DELIBERATELY PUBLISHES.
 *
 * Two rules shape this file, and they pull in opposite directions.
 *
 * The first: the weekly Path grade is a real grade. It goes in the gradebook, a
 * student can see it, and it is 80% completion and 20% quality, with a floor
 * that guarantees a student who did everything asked of them passes. That floor
 * is the honest part of the policy — a weekly practice grade that can punish a
 * student for finding the work hard is a grade that teaches them to avoid the
 * work.
 *
 * The second:
 *
 *   "Prepare this architecture for Google Classroom grade sync where
 *    appropriate, but do not automatically publish grades to Classroom without
 *    the teacher's existing publication/grade-sync rules."
 *
 * So this module produces a PROPOSAL and never a side effect. It has no
 * Firestore import, no callable, no network. `prepareClassroomSync` returns
 * exactly the payload a teacher would be publishing, marked `requiresApproval`,
 * with the reason it needs approval attached — and there is no code path from
 * here to a Classroom write. That is deliberate: a grade that appears in a
 * parent's app because a background job decided a week had ended is a grade
 * nobody chose to give.
 */

const list = (value) => (Array.isArray(value) ? value : []);

/*
 * WHEN THE AUTOMATIC GRADE IS POSTED, IN THE TEACHER'S OWN DAY NAMES (MP05).
 *
 * The scheduled job posts a week's grade on Monday morning, after that week
 * has closed. A week closes at the end of its DUE DAY, and each class chooses
 * that day (Weekly Path, "Due day"). The control used to say "closes at
 * midnight Sunday night" whatever the class had chosen, so a class due on
 * Friday was told it had two days it did not have.
 *
 * The day is read from the goals the class already holds, by the same
 * weeklyDueDayName the student's own screen uses (the goal's deadline, named in
 * the school's time zone), and it is named only when those goals agree. Goals
 * frozen before a teacher changed the day can disagree for the rest of that
 * week; then the sentence says "its due day" instead of guessing one.
 */
export const classDueDayName = (goalsByStudentId = {}) => {
  const days = new Set(
    Object.values(goalsByStudentId && typeof goalsByStudentId === 'object' ? goalsByStudentId : {})
      .map((goal) => weeklyDueDayName(goal))
      .filter(Boolean),
  );
  return days.size === 1 ? [...days][0] : null;
};

/** "after the week closes on Friday night", or, with no day to name, "…on its due day". */
export const weekClosesClause = (dueDay = null) => `after the week closes on ${dueDay ? `${dueDay} night` : 'its due day'}`;

export const SYNC_STATE = Object.freeze({
  NOT_READY: 'notReady',
  READY_FOR_REVIEW: 'readyForReview',
  BLOCKED: 'blocked',
});

/**
 * One gradebook row per student for the current week.
 *
 * Deliberately shaped like the assignment rows beside it — a score, what it is
 * out of, and the completion facts underneath — so a teacher reads it the same
 * way they read everything else in the column.
 */
export const weeklyPathGradebookRows = ({
  students = [], goalsByStudentId = {}, completionsByStudentId = {},
  learningProfilesByStudentId = {}, now = Date.now(),
} = {}) => buildTeacherWeeklyView(
  list(students).map((student) => ({
    studentId: student.id,
    // The resolved human name (googleName and first/last included), or
    // "Name unavailable" — never the id. The row keeps studentId beside it.
    studentName: formatStudentName(student, { lastFirst: false }),
    goal: goalsByStudentId[student.id]
      // A student whose plan has not been built yet still needs a row, so the
      // teacher sees "not started" rather than a student who has vanished.
      || { goalSessions: 0, profile: learningProfilesByStudentId[student.id] || null },
    completions: completionsByStudentId[student.id] || [],
    // F2 (decision 65): joined the class this week, so not graded for it.
    joinedThisWeek: goalsByStudentId[student.id]?.joinedThisWeek === true,
  })),
  { now },
);

/**
 * Why a row is or is not ready to leave MathMaster.
 *
 * The blocking conditions are the ones where publishing would put a number in
 * front of a parent that MathMaster itself does not stand behind.
 */
export const syncReadiness = ({
  rows = [], weekComplete = false, progressTruncated = false, classroomLinked = false,
} = {}) => {
  if (progressTruncated) {
    return {
      state: SYNC_STATE.BLOCKED,
      reason: 'This week’s Path activity could not be read in full, so these grades may be lower than the real figures. Nothing should be published until that is resolved.',
    };
  }
  if (!classroomLinked) {
    return {
      state: SYNC_STATE.NOT_READY,
      reason: 'This class is not linked to a Google Classroom course, so there is nowhere to publish these grades.',
    };
  }
  if (!weekComplete) {
    return {
      state: SYNC_STATE.NOT_READY,
      reason: 'The week is not over. Grades can be published early, but a student who finishes on Sunday would be graded on Wednesday’s work.',
    };
  }
  if (!list(rows).length) {
    return { state: SYNC_STATE.NOT_READY, reason: 'No students have a weekly goal for this week.' };
  }
  return {
    state: SYNC_STATE.READY_FOR_REVIEW,
    reason: 'Ready for you to review and publish. MathMaster will not send these on its own.',
  };
};

/**
 * The exact payload a teacher would be publishing, and nothing else.
 *
 * Returns a proposal object. There is no function in this module that sends it.
 * The `requiresApproval: true` field is not advisory — the callable that
 * eventually accepts one of these is expected to refuse a payload without a
 * recorded teacher action, the same way every other publication path in this
 * platform does.
 */
export const prepareClassroomSync = ({
  classId = null, weekKey = null, rows = [], policy = GRADING_POLICY,
  weekComplete = false, progressTruncated = false, classroomLinked = false,
} = {}) => {
  const resolved = normalizeGradingPolicy(policy);
  const readiness = syncReadiness({ rows, weekComplete, progressTruncated, classroomLinked });

  return {
    classId,
    weekKey,
    // Always true. This module cannot produce an auto-publishing payload,
    // because there is no branch here that sets it to false.
    requiresApproval: true,
    state: readiness.state,
    reason: readiness.reason,
    policy: {
      completionWeight: resolved.completionWeight,
      qualityWeight: resolved.qualityWeight,
      fullCompletionFloor: resolved.fullCompletionFloor,
      passingGrade: resolved.passingGrade,
      // Sent with the payload so the receiving system records WHY a number is
      // what it is. A grade that arrives with no policy attached is a grade
      // nobody can defend at a parent conference.
      description: `${Math.round(resolved.completionWeight * 100)}% completion and ${Math.round(resolved.qualityWeight * 100)}% quality. A student who completes every assigned session scores at least ${resolved.fullCompletionFloor}%.`,
    },
    grades: list(rows)
      // A student with no goal has nothing to publish. Sending them a zero
      // would be inventing a grade for work never assigned.
      .filter((row) => Number(row.goal) > 0)
      // A student who joined the class this week is not graded for it (F2): nothing is sent.
      .filter((row) => !row.joinedThisWeekNote)
      .map((row) => ({
        studentId: row.studentId,
        score: finiteNumber(row.grade),
        outOf: 100,
        completed: row.complete,
        required: row.goal,
        // Carried so the teacher's review screen can show completion and
        // performance apart, which is the whole point of the policy.
        passing: row.passing,
      })),
  };
};

export default weeklyPathGradebookRows;
