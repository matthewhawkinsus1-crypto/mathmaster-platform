// The class's open integrity reviews, for the teacher to close (Student
// Support). Which reviews are open is the server's own rule
// (functions/shared/integrityReviewHolds.mjs): the TEAMS sync holds a raise
// for exactly these, so the teacher sees and closes exactly these.
import { openIntegrityReviews } from '../../../functions/shared/integrityReviewHolds.mjs';
import { closeIntegrityReviewEvent, integrityReviewRows } from './studentSupportSignals.js';

export { closeIntegrityReviewEvent };

/** `[{ key, studentId, studentName, assignmentId, assignmentTitle, markedAt }]`, newest mark first. */
export const openIntegrityReviewList = (supportEvents = []) => integrityReviewRows(supportEvents, openIntegrityReviews(Array.isArray(supportEvents) ? supportEvents : []));
