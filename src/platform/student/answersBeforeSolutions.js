import { readQueuedAnswers } from '../performance/outboxReader.js';

/*
 * THE STUDENT'S OWN ANSWERS GO IN BEFORE THE SOLUTIONS OPEN.
 *
 * Once the server has shown a student the solutions of a closed assignment, an
 * answer that arrives later does not count (functions/shared/solutionsOpened.mjs).
 * A student who answered offline before the close still has that answer on this
 * device. So the page waits for this device's answers to be sent, and asks the
 * student to try again if they are not in yet.
 *
 * Which answers are waiting is the outbox's own word (durableActionOutbox.js).
 * A queue that cannot be read does not stop the student.
 */
export const ANSWERS_STILL_SENDING = 'Your answers on this assignment are still being sent. Wait a moment, then try again.';

const waiting = async ({ studentId, assignmentId, list }) => {
  try {
    return (await list({ studentId })).some((action) => String(action.assignmentId || '') === String(assignmentId));
  } catch {
    return false;
  }
};

export const sendAnswersFirst = async ({
  studentId,
  assignmentId,
  list = readQueuedAnswers,
  waitMs = 12_000,
  everyMs = 400,
  pause = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); }),
} = {}) => {
  if (!studentId || !assignmentId) return;
  for (let waited = 0; await waiting({ studentId, assignmentId, list }); waited += everyMs) {
    if (waited >= waitMs) {
      // The shape of a server refusal the page already shows, with "Try again".
      throw Object.assign(new Error(ANSWERS_STILL_SENDING), { code: 'failed-precondition', details: { retry: true }, answersStillSending: true });
    }
    await pause(everyMs);
  }
};
