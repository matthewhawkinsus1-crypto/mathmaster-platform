import { auth } from '../firebase.js';
import { sendAnswersFirst } from '../platform/student/answersBeforeSolutions.js';

/** The signed-in student's queued answers on this assignment (answersBeforeSolutions.js). */
export const sendMyAnswersFirst = async (assignmentId) => {
  // The same claim the server reads the student from.
  const token = await auth.currentUser?.getIdTokenResult().catch(() => null);
  await sendAnswersFirst({ studentId: token?.claims?.studentId || null, assignmentId });
};
