// The class's open integrity reviews, for the teacher to close (Student
// Support). Which reviews are open is the server's own rule
// (functions/shared/integrityReviewHolds.mjs): the TEAMS sync holds a raise
// for exactly these, so the teacher sees and closes exactly these.
import { openIntegrityReviews } from '../../../functions/shared/integrityReviewHolds.mjs';
import { SUPPORT_EVENT_KIND, SUPPORT_EVENT_STAGE } from './supportEventKinds.js';

const text = (value) => String(value ?? '').trim();

/** `[{ key, studentId, studentName, assignmentId, assignmentTitle, markedAt }]`, newest mark first. */
export const openIntegrityReviewList = (supportEvents = []) => {
  const events = Array.isArray(supportEvents) ? supportEvents : [];
  return openIntegrityReviews(events).map(({ studentId, assignmentId }) => {
    const marks = events
      .filter((event) => event?.kind === SUPPORT_EVENT_KIND.INTEGRITY_REVIEW && text(event.studentId) === studentId && text(event.assignmentId) === assignmentId)
      .sort((left, right) => text(right.createdAt).localeCompare(text(left.createdAt)));
    return {
      key: `${studentId}|${assignmentId}`,
      studentId,
      studentName: marks[0]?.studentName || null,
      assignmentId,
      assignmentTitle: text(marks.find((event) => text(event.assignmentTitle))?.assignmentTitle),
      markedAt: text(marks[0]?.createdAt),
    };
  }).sort((left, right) => right.markedAt.localeCompare(left.markedAt) || left.key.localeCompare(right.key));
};

/**
 * The event that closes a review with no consequence. It names the
 * assignment and no work session, so it closes every mark of that student's
 * work on the assignment.
 */
export const closeIntegrityReviewEvent = (review) => ({
  kind: SUPPORT_EVENT_KIND.SIGNAL_DISMISSED,
  stage: SUPPORT_EVENT_STAGE.DISMISSED,
  studentId: review.studentId,
  studentName: review.studentName,
  assignmentId: review.assignmentId,
  assignmentTitle: review.assignmentTitle || null,
  sessionKey: null,
  summary: 'Teacher closed the integrity review with no consequence.',
});
