/*
 * AN ANSWER THAT ARRIVES AFTER THE STUDENT OPENED THE SOLUTIONS.
 *
 * The server writes down the first and the latest time it shows a student the
 * worked solutions of a closed assignment (functions/lib/reviewMyWork.js), with
 * its own clock. The latest is the one read here. An answer for that assignment that reaches the server later is
 * not counted: nothing the server holds says it was finished first.
 *
 * One comparison decides it, of two times the server owns: the opening
 * against the assignment's close for this student as it stands now. A teacher
 * who moves the close past the opening (an extension, a Late Pass they
 * allowed) reopened the work knowing the solutions were seen, so its answers
 * count again.
 *
 * When a teacher allows a Late Pass after the solutions were seen, the opening
 * record is removed and its time is kept in the unlock's history
 * (latePassStore.mjs allowLatePassAfterSolutions), so both are read.
 */
import { SUBMISSION_DISPOSITION } from './studentSubmissionDisposition.mjs';

/** Where a teacher's unlock is kept: grades/{sid}/latePassSolutionUnlocks/{aid}. */
export const LATE_PASS_SOLUTION_UNLOCKS_COLLECTION = 'latePassSolutionUnlocks';
export const SOLUTIONS_OPENED_REASON = 'solutions-already-opened';

const time = (value) => {
  const ms = typeof value === 'number' ? value : Date.parse(value || '');
  return Number.isFinite(ms) && ms > 0 ? ms : null;
};

/**
 * When this student last came to have the solutions, or null if never.
 * `open` and `unlock` are the stored documents, or null.
 * A record with no readable time counts as opened at `now`.
 */
export const solutionsOpenedAt = ({ open = null, unlock = null, now = Date.now() } = {}) => {
  const times = [];
  if (open) times.push(time(open.lastOpenedAtMs) ?? time(open.firstOpenedAtMs) ?? now);
  if (unlock) {
    const entries = Array.isArray(unlock.unlocks) ? unlock.unlocks : [];
    const last = entries[entries.length - 1] || {};
    times.push(time(last.solutionsLastOpenedAtMs) ?? time(last.solutionsFirstOpenedAtMs) ?? time(last.at) ?? time(unlock.lastAt) ?? now);
  }
  return times.length ? Math.max(...times) : null;
};

/**
 * The decision for one submission, once the opening is known.
 *
 * Only an answer that would be recorded, or that waits for an earlier answer
 * to be, changes. A duplicate, a superseded answer and work held for a teacher
 * keep the decision they have. So does a Warm-Up when Review My Work was
 * holding Warm-Ups back as the solutions opened: it was not shown.
 */
export const decideAfterSolutionsOpened = ({ decision, openedAtMs = null, finalCloseAtMs = null, activityRole = null, warmupsWithheld = false } = {}) => {
  if (openedAtMs === null || finalCloseAtMs === null) return decision;
  if (!(openedAtMs > Number(finalCloseAtMs))) return decision;
  if (activityRole === 'warmup' && warmupsWithheld) return decision;
  const counts = decision?.disposition === SUBMISSION_DISPOSITION.ACCEPTED || decision?.reason === 'awaiting-earlier-attempt';
  return counts ? { disposition: SUBMISSION_DISPOSITION.PERMANENTLY_INVALID, reason: SOLUTIONS_OPENED_REASON } : decision;
};
