/*
 * WHAT A STUDENT READS WHILE A LATE ANSWER WAITS FOR THEIR TEACHER
 * (functions/shared/lateArrivals.mjs keeps it, ungraded, until the teacher
 * counts it or does not). Shared by both results pages, the review of a
 * student's answers and Grades. It decides nothing: how many wait comes from
 * the student's own receipts (myLateAnswersStore.js), and whether the
 * solutions are asked about first from the server (reviewMyWork.js).
 */
export const WAITING_FOR_TEACHER = 'Waiting for your teacher';

/** What a question with no recorded answer says instead, by the server's word for it. */
export const LATE_ANSWER_TEXT = Object.freeze({
  waiting: 'Your answer arrived after this assignment closed. Your teacher will decide if it counts.',
  declined: 'Your answer arrived after this assignment closed. Your teacher did not count it.',
});

const STILL_COUNT = 'Some of your answers arrived after this assignment closed, and your teacher has not decided yet. Those answers can still count.';
export const LATE_ANSWER_CHOICE = Object.freeze({
  title: 'Look at the solutions now?',
  // Said alone beside the Late Pass question, which has its own warning.
  stillCount: STILL_COUNT,
  sentence: `${STILL_COUNT} If you look at the solutions now, any answer that has not reached MathMaster yet will not count, and you cannot use a Late Pass on this assignment.`,
  seeLabel: 'See the solutions',
  notNowLabel: 'Not now',
});

/** How many answers wait on each assignment, from the receipts that wait. */
export const waitingByAssignment = (receipts = []) => {
  const counts = {};
  receipts.forEach((receipt) => {
    if (receipt?.assignmentId) counts[receipt.assignmentId] = (counts[receipt.assignmentId] || 0) + 1;
  });
  return counts;
};

/**
 * The words for one assignment's grade while `waiting` answers wait, or null
 * when there is nothing to say. `entry` is the Grade Center's.
 *   headline   in place of a grade, when nothing is recorded
 *   canChange  null where it would be untrue: the work is open, or the
 *              teacher set the whole grade
 */
export const lateAnswerWords = (entry, waiting) => {
  if (!(waiting > 0) || !entry || entry.excused || entry.isTestCycle) return null;
  const one = waiting === 1;
  return {
    headline: entry.frozen && entry.displayGrade === null ? WAITING_FOR_TEACHER : null,
    sentence: `${waiting} of your answers arrived after this assignment closed. Your teacher will decide if ${one ? 'it counts' : 'they count'}.`,
    canChange: entry.frozen && !entry.teacherGrade ? `Your grade can still change if your teacher counts ${one ? 'it' : 'them'}.` : null,
  };
};
