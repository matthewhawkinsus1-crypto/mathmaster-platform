import { httpsCallable } from 'firebase/functions';
import { functions } from '../firebase.js';

/*
 * Review My Work: the signed-in student's OWN answers, outcomes and worked
 * solutions for one closed assignment (functions/lib/reviewMyWork.js). The
 * server reads the student from the sign-in token and decides whether the
 * assignment is closed and released; nothing sent here can widen that.
 */
// `choice`: `{ latePass }`, 'ask' (the page's first call: when a Late Pass
// could still reopen the work, the server answers `{ latePassChoice }` and
// shows nothing) or 'seeSolutions' (the student chose "See the solutions
// anyway"). ReviewMyWork.jsx always sends one, with `lateAnswers: 'ask'`: it can
// ask first while a late answer waits (`{ lateAnswersWaiting }`).
export const loadMyReviewWork = async (assignmentId, choice) => {
  // This device's own answers go in first. Loaded here, not with Home's first load.
  const { sendMyAnswersFirst } = await import('./answersBeforeSolutionsService.js');
  await sendMyAnswersFirst(assignmentId);
  const result = await httpsCallable(functions, 'loadMyReviewWork')({ assignmentId, ...choice });
  return result.data;
};
