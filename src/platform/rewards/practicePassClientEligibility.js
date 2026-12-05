import { assignmentIsForStudent, getAssignmentLifecycle } from '../../assignmentLifecycle.js';
import { projectCurrentAssignmentContent } from '../assignments/currentContentProjection.js';
import { isTestCycleAssignment } from '../assessment/testCycle.js';
import { normalizeQuestionRecord } from '../../attemptPolicy.js';
import { normalizeGradingPeriodSettings, resolveAssignmentGradingPeriod } from '../student/gradingPeriods.js';

/*
 * "WHICH ASSIGNMENTS SHOULD THE WALLET OFFER?" -- A UX FILTER, NOT A DECISION.
 *
 * The `redeemPracticePass` Cloud Function (functions/index.js) independently
 * re-verifies every one of these facts against server-read data before it
 * ever spends a point -- see functions/shared/classPointRewards.mjs
 * `evaluatePracticePassEligibility`, the ONE authoritative decision. This
 * module exists only so the wallet does not offer a student an assignment the
 * server is certain to refuse (a quiz, one not open yet, one already
 * redeemed) — it is deliberately best-effort, reads only data already loaded
 * for the dashboard, and a wrong guess here costs nothing: the server still
 * has the final word.
 *
 * SINCE 2026-12-04 a closed assignment is offered (a pass puts 100 on its
 * Practice in TEAMS). What the server also checks and this cannot see: the
 * class's limit of passes per marking period, a grade the teacher decided,
 * and a pass that would lower the student's own grade. The wallet asks the
 * server before the student confirms (checkPracticePassUse), so each of
 * those is said in a sentence and nothing is spent.
 */

const clean = (value) => String(value ?? '').trim();

const hasAssessmentSection = (assignment = {}) => {
  const roles = (Array.isArray(assignment?.sections) ? assignment.sections : [])
    .map((section) => clean(section?.role).toLowerCase());
  return roles.includes('quiz') || roles.includes('test');
};

/*
 * SAME DEFINITION THE SERVER USES, ON PURPOSE.
 *
 * functions/index.js `redeemPracticePass` blocks on
 * `normalizeQuestionRecord(...).totalAttempts > 0` -- never on the mere
 * existence of a local draft. Using a different threshold here (e.g.
 * `status !== 'unattempted'`) would let the wallet offer, or refuse, an
 * assignment the server would decide the opposite way about. `attemptPolicy.js`
 * is a straight re-export of functions/shared/attemptPolicy.mjs, so this is
 * the identical function, not a parallel implementation of it.
 */
const hasCreditBearingPracticeAttempt = (assignmentTracker, practiceIndices) => (
  practiceIndices.some((index) => Number(normalizeQuestionRecord(assignmentTracker?.[index]).totalAttempts) > 0)
);

export const practicePassLooksEligible = ({
  assignment,
  classId,
  classPeriod,
  assignmentTracker = null,
  alreadyRedeemed = false,
  nowValue = Date.now(),
  studentId = null,
  // settings/gradingPeriods as the student app already holds it. Absent:
  // every assignment is in the current marking period, as the resolver says.
  gradingPeriodSettings = null,
} = {}) => {
  if (!assignmentIsForStudent(assignment, { classId, classPeriod })) return false;
  if (alreadyRedeemed) return false;

  const override = typeof assignment?.rewardPolicy?.practicePassEligible === 'boolean'
    ? assignment.rewardPolicy.practicePassEligible
    : null;
  if (override === false) return false;
  if (isTestCycleAssignment(assignment)) return false;
  // Assessment boundaries are absolute on the server; keep the wallet picker
  // in parity so an explicit authoring override never dangles a Quiz/Test the
  // callable is guaranteed to refuse.
  if (hasAssessmentSection(assignment)) return false;

  const projection = projectCurrentAssignmentContent(assignment);
  const practiceIndices = projection.entries
    .filter((entry) => entry.logicalRole === 'practice')
    .map((entry) => entry.storageIndex);
  if (!practiceIndices.length) return false;

  // The deadline no longer refuses a pass; "not opened yet" still does.
  const lifecycle = getAssignmentLifecycle(assignment, nowValue, { studentId });
  if (lifecycle.isScheduled) return false;

  // Work from an earlier marking period is not sent to TEAMS any more.
  // (The settings made safe first, as the TEAMS publish reads them: a current
  // period that was archived or deleted does not stay current.)
  if (!resolveAssignmentGradingPeriod(assignment, normalizeGradingPeriodSettings(gradingPeriodSettings || {})).isCurrent) return false;

  // Practice already started: refused while the assignment is open (finish
  // it), offered once it has closed (the pass replaces that score in TEAMS).
  if (hasCreditBearingPracticeAttempt(assignmentTracker, practiceIndices) && !lifecycle.isPracticeOnly) return false;

  return true;
};

/** The assignments the wallet should list as choosable right now, newest-due first. */
export const practicePassEligibleAssignments = ({
  assignments = [],
  classId = null,
  classPeriod = null,
  tracker = {},
  redemptionsByAssignment = {},
  nowValue = Date.now(),
  studentId = null,
  gradingPeriodSettings = null,
} = {}) => (
  (Array.isArray(assignments) ? assignments : [])
    .filter((assignment) => practicePassLooksEligible({
      assignment,
      classId,
      classPeriod,
      assignmentTracker: tracker?.[assignment.id] || null,
      alreadyRedeemed: Boolean(redemptionsByAssignment?.[assignment.id]),
      nowValue,
      studentId,
      gradingPeriodSettings,
    }))
    .map((assignment) => ({
      assignmentId: assignment.id,
      title: assignment.title || 'MathMaster assignment',
      dueAt: assignment.dueAt || assignment.dueDate || null,
      // Past its final deadline for this student: the wallet says "Closed".
      closed: getAssignmentLifecycle(assignment, nowValue, { studentId }).isPracticeOnly === true,
    }))
    .sort((a, b) => String(b.dueAt || '').localeCompare(String(a.dueAt || '')))
);
