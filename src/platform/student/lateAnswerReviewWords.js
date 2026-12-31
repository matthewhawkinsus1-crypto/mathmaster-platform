/*
 * What the review of a student's answers, and the practice copy of closed
 * work, say while a late answer waits for their teacher. The pages' own words are in lateAnswerWords.js, apart, so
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

/** Before the practice copy shows answers. Its button is "Practice anyway" (LATE_PASS_OFFER). */
export const LATE_ANSWER_PRACTICE = Object.freeze({
  title: 'Practice now?',
  sentence: `${STILL_COUNT} If you practice here now, you will see answers. Any answer that has not reached MathMaster yet will not count, and you cannot use a Late Pass on this assignment.`,
  notNowLabel: 'Not now',
});
