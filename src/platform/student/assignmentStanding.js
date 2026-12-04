/*
 * WHERE AN ASSIGNMENT STANDS, AND WHAT IT CAN STILL EARN — IN ONE LINE.
 *
 * A student looking for their work has three questions: what is due, what is
 * late or missing, and what can still earn credit. Home and the Assignments
 * list answered them in pieces: a "Late" chip on one card, "Closes in 3d 4h"
 * on a row, a hint above a tab, a Recovery in a panel of its own. Nothing said
 * of each assignment, in the same words everywhere, what it is worth doing
 * for and until when.
 *
 * This says it once, from what the dashboard already decided for the
 * assignment (studentDashboardModel.js: `entry.standing`, and its lifecycle's
 * dates for THIS student), its open Recoveries
 * (buildStudentRecoveryDiscovery) and what the server reopened
 * (myTeamsGrades.js). It decides no deadline and no grade of its own:
 *
 *   lateOrMissing   past its due date, not finished, still open: it still
 *                   earns credit until its last day
 *   dueToday        due today, by the dashboard's own "Due today" rule
 *   dueLater        due another day (or no due date)
 *   finished        nothing more to do
 *   closed          past its last day
 *   excused         asked of nobody
 *
 * (which of the six is the dashboard's own answer, `entry.standing`: the
 * student navigation's count reads the same field)
 *
 * and, on top of any of them, a SECOND CHANCE: a Recovery the student can
 * act on, or reopened work ("Reopened: earn up to 50 until …"). Reopened work
 * is said first — its line replaces "late" and "closed", which would promise
 * the wrong credit — and nothing is said of it while nothing is reopened.
 *
 * Pure: no React, no Firestore. `nowValue` is a parameter.
 */

import { formatWhenDateTime, formatWhenTime } from './studentWhen.js';

// Which of the six an assignment is: the dashboard decides it, once, as
// `entry.standing` (studentDashboardModel.js ENTRY_STANDING). The same words
// are spelled here so this module needs nothing of the dashboard's, and a
// test holds the two lists equal.
export const STANDING = Object.freeze({
  LATE_OR_MISSING: 'lateOrMissing',
  DUE_TODAY: 'dueToday',
  DUE_LATER: 'dueLater',
  FINISHED: 'finished',
  CLOSED: 'closed',
  EXCUSED: 'excused',
});
const STANDINGS = new Set(Object.values(STANDING));

/*
 * WHAT NEEDS LOOKING AT, most pressing first: the three counts Home shows and
 * the three ways the Assignments list narrows its Active tab. They are
 * questions, not a partition: late work with a Recovery open is both "late"
 * and "a second chance", and is counted under each.
 */
export const ATTENTION = Object.freeze({
  LATE_OR_MISSING: 'lateOrMissing',
  DUE_TODAY: 'dueToday',
  SECOND_CHANCE: 'secondChance',
});
export const ATTENTION_ORDER = Object.freeze([ATTENTION.LATE_OR_MISSING, ATTENTION.DUE_TODAY, ATTENTION.SECOND_CHANCE]);
export const ATTENTION_LABEL = Object.freeze({
  [ATTENTION.LATE_OR_MISSING]: 'Late or missing',
  [ATTENTION.DUE_TODAY]: 'Due today',
  [ATTENTION.SECOND_CHANCE]: 'Second chances',
});
// Under the list, once one is chosen: what that work can still earn.
export const ATTENTION_HINT = Object.freeze({
  [ATTENTION.LATE_OR_MISSING]: 'Past due and still open. It still earns credit until its last day.',
  [ATTENTION.DUE_TODAY]: 'Due before the end of today.',
  // (Never the word "reopened": a row that is reopened says so itself, and
  // nothing says it while nothing is.)
  [ATTENTION.SECOND_CHANCE]: 'Work you can still raise. Each row says how, and until when.',
});

const list = (value) => (Array.isArray(value) ? value : []);
const asDate = (value) => {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};
const sameDay = (a, b) => a.toDateString() === b.toDateString();

/**
 * One assignment's standing.
 *
 * @param {object} input
 * @param {object} input.entry       the dashboard model's entry for it
 * @param {Array} [input.recovery]   its open Recoveries (discovery entries)
 * @param {Array} [input.reopened]   its reopen offers (reopenedWorkByAssignment)
 * @param {number|Date} [input.nowValue]
 * @returns {{ standing: string, secondChance: boolean, line: string|null, tone: string }}
 *   `secondChance`: a Recovery or reopened work is open on it. `line`: what
 *   it can still earn and until when; null when there is nothing to add to
 *   its due date.
 */
export const describeAssignmentStanding = ({ entry = {}, recovery = [], reopened = [], nowValue = Date.now() } = {}) => {
  const lifecycle = entry.lifecycle || {};
  const now = asDate(nowValue) || new Date();
  const due = asDate(lifecycle.dueAt);
  const lastDay = asDate(lifecycle.lateDueAt);
  const offer = list(reopened)[0] || null;
  const recoveryOpen = list(recovery).length > 0;
  const secondChance = Boolean(offer) || recoveryOpen;

  // The dashboard's answer. An entry with none (nothing to go on) is the
  // quietest of the six, never "late".
  const standing = STANDINGS.has(entry.standing) ? entry.standing : STANDING.DUE_LATER;

  const settled = standing === STANDING.FINISHED || standing === STANDING.CLOSED;

  // Reopened work first: "late" and "closed" would promise the wrong credit.
  const line = standing === STANDING.EXCUSED
    ? null
    : offer
      ? offer.line
      : standing === STANDING.LATE_OR_MISSING
        ? (lastDay ? `Late — still earns credit until ${formatWhenDateTime(lastDay, { now })}` : 'Late — still earns credit')
        : standing === STANDING.DUE_TODAY
          ? (due && sameDay(due, now) ? `Due today at ${formatWhenTime(due)}` : 'Due today')
          // Closed work keeps its "Closed" chip and says no more here: a
          // line about credit beside a real grade reads as "you earned none"
          // (studentWords.js CLOSED_WORK).
          : recoveryOpen && settled ? 'A second try is open' : null;

  const tone = standing === STANDING.EXCUSED
    ? 'neutral'
    : offer || (recoveryOpen && settled)
      ? 'success'
      : standing === STANDING.LATE_OR_MISSING ? 'warning' : standing === STANDING.DUE_TODAY ? 'primary' : 'neutral';
  return { standing, secondChance: secondChance && standing !== STANDING.EXCUSED, line, tone };
};

/** Does this standing answer one of the three questions? */
export const needsAttention = (standing, attention) => {
  if (!standing) return false;
  if (attention === ATTENTION.SECOND_CHANCE) return standing.secondChance === true;
  return standing.standing === attention;
};

/** How much needs looking at: { lateOrMissing, dueToday, secondChance }. */
export const countAttention = (standings = []) => Object.fromEntries(ATTENTION_ORDER.map((attention) => [
  attention,
  list(standings).filter((standing) => needsAttention(standing, attention)).length,
]));
