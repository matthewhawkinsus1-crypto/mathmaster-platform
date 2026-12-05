import { assignmentIsForStudent, getAssignmentLifecycle } from '../../assignmentLifecycle.js';
import { projectCurrentAssignmentContent } from '../assignments/currentContentProjection.js';
import { isTestCycleAssignment } from '../assessment/testCycle.js';
import { LATE_PASS_TIME_ZONE, LATE_PASS_UNUSED_BONUS_POINTS, latePassTimeWords } from '../../../functions/shared/latePass.mjs';

/*
 * "WHICH CLOSED WORK SHOULD MY REWARDS OFFER A LATE PASS FOR?" A UX FILTER.
 *
 * The server decides (functions/shared/latePass.mjs evaluateLatePassEligibility,
 * through checkLatePassUse before anything is spent). This only keeps the list
 * to work the server is likely to take: assigned to the student, closed for
 * them, with a due date, with Classwork or Practice, not a test, and not
 * switched off by the teacher. A wrong guess costs nothing: the confirm step
 * asks the server and shows its sentence.
 *
 * Loaded with My Rewards (a screen of its own), never with Home.
 */

const clean = (value) => String(value ?? '').trim();
const LIST_LIMIT = 20;

const hasAssessmentSection = (assignment = {}) => (Array.isArray(assignment?.sections) ? assignment.sections : [])
  .some((section) => ['quiz', 'test', 'retest', 'corrections'].includes(clean(section?.role).toLowerCase()));

export const latePassLooksPossible = ({ assignment, classId, classPeriod, nowValue = Date.now(), studentId = null, usedAssignmentIds = new Set() } = {}) => {
  if (!assignment || !assignmentIsForStudent(assignment, { classId, classPeriod })) return false;
  if (usedAssignmentIds.has(assignment.id)) return false;
  if (assignment?.rewardPolicy?.latePassEligible === false) return false;
  if (isTestCycleAssignment(assignment) || hasAssessmentSection(assignment) || assignment.secure === true) return false;
  if (!(assignment.dueAt || assignment.dueDate)) return false;
  const roles = new Set(projectCurrentAssignmentContent(assignment).entries.map((entry) => entry.logicalRole));
  if (!roles.has('classwork') && !roles.has('practice')) return false;
  return getAssignmentLifecycle(assignment, nowValue, { studentId }).isClosed === true;
};

/** Closed work to offer, most recently due first, at most 20. */
export const latePassCandidates = ({
  assignments = [], classId = null, classPeriod = null, nowValue = Date.now(), studentId = null, uses = [],
} = {}) => {
  const usedAssignmentIds = new Set((Array.isArray(uses) ? uses : [])
    .filter((use) => clean(use?.status || 'redeemed') === 'redeemed')
    .map((use) => clean(use.assignmentId)));
  return (Array.isArray(assignments) ? assignments : [])
    .filter((assignment) => latePassLooksPossible({ assignment, classId, classPeriod, nowValue, studentId, usedAssignmentIds }))
    .map((assignment) => ({ assignmentId: assignment.id, title: assignment.title || 'MathMaster assignment', dueAt: assignment.dueAt || assignment.dueDate || null }))
    .sort((a, b) => String(b.dueAt || '').localeCompare(String(a.dueAt || '')))
    .slice(0, LIST_LIMIT);
};

/** The student's windows still open now, soonest first, with their words: "Lesson 4.3 · until Thu 10:00 am". */
export const openLatePassWindows = ({ uses = [], assignments = [], nowValue = Date.now() } = {}) => {
  const titles = new Map((assignments || []).map((assignment) => [assignment.id, assignment.title]));
  return (Array.isArray(uses) ? uses : [])
    .filter((use) => clean(use?.status || 'redeemed') === 'redeemed')
    .map((use) => ({ ...use, endsAtMs: Date.parse(use.windowEndsAt || '') }))
    .filter((use) => Number.isFinite(use.endsAtMs) && use.endsAtMs > nowValue)
    .sort((a, b) => a.endsAtMs - b.endsAtMs)
    .map((use) => ({
      assignmentId: clean(use.assignmentId),
      title: titles.get(use.assignmentId) || use.assignmentTitle || 'Assignment',
      endsAtMs: use.endsAtMs,
      endsWords: latePassTimeWords(use.endsAtMs),
      hoursLeft: Math.max(0, Math.ceil((use.endsAtMs - nowValue) / 3_600_000)),
    }));
};

/** What the student reads when the server refuses or cannot be reached. Nothing is ever spent on a failure. */
export const latePassErrorMessage = (error) => {
  const code = clean(error?.code).replace(/^functions\//, '');
  if (['unavailable', 'deadline-exceeded', 'internal', 'unknown'].includes(code)) {
    return 'MathMaster could not be reached. Nothing was used. Try again.';
  }
  const message = clean(error?.message);
  return message ? `${message} Nothing was used.` : 'That did not work. Nothing was used.';
};

export const LATE_PASS_LIST_LIMIT = LIST_LIMIT;

/*
 * The finish-by time to show once the pass is used: the server's own words
 * for a fresh use; for a replay (a retry after a lost answer returns
 * { outcome: 'alreadyUsed', use }), the window the server STORED, never the
 * check's estimate, which is early by however long the confirm step stayed
 * open (Codex review on #694, fixed in phase 4).
 */
export const latePassFinishByWords = (result, checkAnswer) => {
  if (result?.windowEndsWords) return result.windowEndsWords;
  const stored = Date.parse(result?.use?.windowEndsAt || '');
  if (Number.isFinite(stored)) return latePassTimeWords(stored);
  return checkAnswer?.windowEndsWords || '';
};

/*
 * THE UNUSED-PASS BONUS, SAID BEFORE IT HAPPENS (plan phase 6): "Unused Late
 * Passes turn into 25 Class Points each on Dec 18." Only for passes from the
 * owner's grant (`source.type: 'program'`), the only ones it pays
 * (functions/shared/latePassBonus.mjs), and only before they end. Null when
 * the student holds none.
 */
export const latePassBonusLine = (grants = [], nowMs = Date.now()) => {
  const ends = (Array.isArray(grants) ? grants : [])
    .filter((grant) => clean(grant?.source?.type) === 'program')
    .map((grant) => Date.parse(typeof grant.expiresAt?.toDate === 'function' ? grant.expiresAt.toDate().toISOString() : grant.expiresAt))
    .filter((ms) => Number.isFinite(ms) && ms > nowMs)
    .sort((a, b) => a - b);
  if (!ends.length) return null;
  const day = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: LATE_PASS_TIME_ZONE }).format(new Date(ends[0]));
  return `Unused Late Passes turn into ${LATE_PASS_UNUSED_BONUS_POINTS} Class Points each on ${day}.`;
};
