import { assignmentIsForStudent, getAssignmentLifecycle } from '../../assignmentLifecycle.js';
import { projectCurrentAssignmentContent } from '../assignments/currentContentProjection.js';
import { isTestCycleAssignment } from '../assessment/testCycle.js';
import { latePassPerAssignment, latePassTimeWords } from '../../../functions/shared/latePass.mjs';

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
  if (globalThis.__LATE_PASS_CHOICES__) return true;
  return getAssignmentLifecycle(assignment, nowValue, { studentId }).isClosed === true;
};

/*
 * With the class's own choices (latePassChoices.mjs): closed work where a pass
 * reopens it, late work that is still open where a pass gives it full credit.
 * The stored values as they are: a guess, like the rest of this list.
 */
const fitsClassChoices = ({ assignment, classId, nowValue, studentId, policy }) => {
  const { isClosed, isLate } = getAssignmentLifecycle(assignment, nowValue, { studentId });
  if (isClosed) return policy?.does !== 'fullCredit';
  return isLate && ['fullCredit', 'both'].includes(policy?.does) && assignment.lessonRules?.byClassId?.[classId]?.rules?.latePointsEachDay > 0;
};

const stands = (use) => clean(use?.status || 'redeemed') === 'redeemed';

/*
 * Work the student already used a pass on is left out. With one use per
 * assignment (the default), whenever a use stands, as before. With two
 * (the class setting, latePass.mjs latePassPerAssignment), only while that
 * window is open, or once two uses stand on it.
 */
const usedUp = (use, perAssignment, nowValue) => {
  if (!stands(use)) return false;
  if (perAssignment <= 1) return true;
  const endsAtMs = Date.parse(use.windowEndsAt || '');
  if (!Number.isFinite(endsAtMs) || endsAtMs > nowValue) return true;
  const earlier = (Array.isArray(use.previousUses) ? use.previousUses : []).filter(stands).length;
  return 1 + earlier >= perAssignment;
};

/** Closed work to offer, most recently due first, at most 20. `policy`: the class's saved Late Pass settings, or null. */
export const latePassCandidates = ({
  assignments = [], classId = null, classPeriod = null, nowValue = Date.now(), studentId = null, uses = [], policy = null,
} = {}) => {
  const perAssignment = latePassPerAssignment(policy);
  const usedAssignmentIds = new Set((Array.isArray(uses) ? uses : [])
    .filter((use) => usedUp(use, perAssignment, nowValue))
    .map((use) => clean(use.assignmentId)));
  if (globalThis.__LATE_PASS_CHOICES__) assignments = (Array.isArray(assignments) ? assignments : []).filter((assignment) => fitsClassChoices({ assignment, classId, nowValue, studentId, policy }));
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

/** What the student reads when ending a Late Pass early fails: the window is still open. */
export const finishLatePassErrorMessage = (error) => {
  const code = clean(error?.code).replace(/^functions\//, '');
  if (['unavailable', 'deadline-exceeded', 'internal', 'unknown'].includes(code)) {
    return 'MathMaster could not be reached. Your Late Pass is still open. Try again.';
  }
  return clean(error?.message) || 'That did not work. Your Late Pass is still open.';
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

/* =========================================================================
 * THE LATE PASS, WHERE A STUDENT MEETS CLOSED WORK (owner, 2026-12-09).
 *
 * The Late Pass was only in My Rewards and on a TEAMS step. A student who
 * opened a closed assignment was told "practice here earns no credit", and one
 * who opened its results was shown the solutions, which ends the pass on that
 * work, with no warning. These are the words and the small decisions the
 * closed-work screens share:
 *
 *   - the closed assignment's workspace (ClosedWorkLatePass.jsx);
 *   - Review My Work, before the solutions (ReviewMyWork.jsx);
 *   - a closed row in Grades (StudentGradeCenter.jsx);
 *   - the confirm step itself (UseLatePassDialog.jsx).
 *
 * THE SERVER DECIDES. Every offer here follows checkLatePassUse's answer (or
 * opens the confirm step, which asks it): nothing below works out whether a
 * pass can be used. A pass is spent only by "Use my Late Pass" in the confirm
 * step.
 *
 * Words: short and plain (studentWords.js). Nothing here says what happens to
 * an unused pass.
 *
 * In this file, not one of its own, so that no new chunk joins a first load:
 * every screen above loads on demand, and this module already loads with
 * them (scripts/check-first-load-budget.mjs).
 * ========================================================================= */

export const LATE_PASS_OFFER = Object.freeze({
  // The button that opens the confirm step. It spends nothing.
  useLabel: 'Use a Late Pass',
  useInsteadLabel: 'Use a Late Pass instead',
  // The closed workspace, before the no-credit copy shows any answer.
  practiceTitle: 'A Late Pass can reopen this assignment',
  practiceWarning: 'If you practice here now, you will see answers. Then you cannot use a Late Pass to reopen this assignment.',
  practiceAnywayLabel: 'Practice anyway (no credit)',
  // Review My Work, before the solutions.
  solutionsTitle: 'A Late Pass can reopen this assignment',
  solutionsWarning: 'If you see the solutions now, you cannot use a Late Pass to reopen this assignment.',
  solutionsAnywayLabel: 'See the solutions anyway',
  // After a pass was used from one of these screens.
  reopened: 'This assignment is open again. Go back to it and finish your work.',
  // Beside the refusal when the solutions were already seen.
  askTeacher: 'Your teacher can allow it. Ask them.',
  checking: 'Checking your Late Passes…',
  lockFailed: 'That did not work. Check your connection and try again.',
});

/** In the confirm step: what ends a Late Pass on closed work, said before the student does it. */
export const LATE_PASS_LOCK_NOTE = 'Use your Late Pass first. If you see the solutions for a closed assignment, or practice on it, you cannot use a Late Pass on it.';

/*
 * The refusals worth one line on a closed assignment's own screen: the ones a
 * student can act on or would otherwise wonder about. Every other reason (no
 * pass, a test, a make-up, an earlier marking period, nothing left to
 * reopen...) says nothing here: the screen already says "Closed", and the
 * confirm step in My Rewards gives the reason to a student who asks.
 */
const REASONS_SHOWN = new Set(['solutions-viewed', 'window-open', 'week-limit']);

/**
 * What a closed assignment's screen does with the server's check.
 *   { kind: 'offer', sentence, windowEndsWords, passesHeld }  a pass can reopen it now
 *   { kind: 'reason', text }                                  one sentence why not (a pass holder only)
 *   null                                                      nothing to add
 */
export const latePassOfferFrom = (answer) => {
  if (!answer || typeof answer !== 'object') return null;
  if (answer.allowed === true) {
    return {
      kind: 'offer',
      sentence: typeof answer.sentence === 'string' ? answer.sentence : '',
      windowEndsWords: typeof answer.windowEndsWords === 'string' ? answer.windowEndsWords : '',
      passesHeld: Number.isInteger(answer.passesHeld) ? answer.passesHeld : null,
    };
  }
  const reason = String(answer.reason || '');
  const message = String(answer.message || '').trim();
  // Only for a student who holds a pass: nobody else is wondering.
  if (!REASONS_SHOWN.has(reason) || !message || !(Number(answer.passesHeld) > 0)) return null;
  return { kind: 'reason', text: reason === 'solutions-viewed' ? `${message} ${LATE_PASS_OFFER.askTeacher}` : message };
};

/** "You have 2 Late Passes." / "You have 1 Late Pass." / '' when the server did not say. */
export const latePassHeldWords = (passesHeld) => {
  if (!Number.isInteger(passesHeld) || passesHeld < 1) return '';
  return `You have ${passesHeld} Late ${passesHeld === 1 ? 'Pass' : 'Passes'}.`;
};

/**
 * Whether a closed row in Grades shows "Use a Late Pass": the student holds a
 * pass, and nothing the row already knows rules the work out (still open, a
 * test, excused, closed by the teacher's grade, no due date, an earlier
 * marking period). The teacher's switch is not known to the row (adding it
 * would grow the first load, which is at its limit): the confirm step says so. A guess that is wrong costs nothing:
 * the button opens the confirm step, which asks the server and shows its
 * sentence. `entry`: a Grade Center row (studentGradeCenterModel.js).
 */
export const gradeRowOffersLatePass = ({ entry, passesHeld = 0, inCurrentPeriod = true } = {}) => Boolean(entry)
  && Number(passesHeld) > 0
  && inCurrentPeriod === true
  && entry.frozen === true
  && entry.isTestCycle !== true
  && entry.closedByTeacher !== true
  && entry.excused !== true
  && Boolean(entry.dueAt);
