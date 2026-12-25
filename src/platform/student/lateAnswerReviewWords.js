/*
 * What the review of a student's answers says while a late answer waits for
 * their teacher. The pages' own words are in lateAnswerWords.js, apart, so
 * Home does not load these.
 */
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
