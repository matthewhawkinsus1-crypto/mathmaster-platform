/*
 * WHAT THE PROCTOR MONITOR ASKS BEFORE IT SUBMITS A STUDENT'S TEST.
 *
 * Submit ends the test with no way back, and its button sits beside "+5 min"
 * (ProctorLiveMonitor.jsx). So it asks first, in the app's own question
 * window: which test, whose, how much of it is answered, and who sees the
 * results next. A practice test set to release its results shows them to the
 * student at once (functions/testCycleFunctions.js autoReleaseSecureSession);
 * any other waits for the teacher.
 */
export const proctorSubmitQuestion = (session, name) => ({
  title: `Submit ${session.title || 'the test'} for ${name}?`,
  message: [
    'This ends the test now, and you cannot undo it.',
    `Answered so far: ${session.answeredQuestions || 0} of ${session.requiredQuestions || 0}. A question with no answer earns no credit.`,
    session.releasePolicy === 'automatic' && !session.courseTest
      ? 'The student sees the score, the answers and the worked solutions right away.'
      : 'The student sees no results until you release them.',
  ].join('\n'),
  confirmLabel: 'Submit the test',
  cancelLabel: 'Keep it open',
  tone: 'danger',
});
