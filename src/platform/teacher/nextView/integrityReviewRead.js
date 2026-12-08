/*
 * EVERY EVENT THAT OPENS OR CLOSES AN INTEGRITY REVIEW, of any age, for the
 * new view's To review (review of the stack, finding 3). The live list
 * (studentSupportStore.js) is the newest SUPPORT_EVENTS_LIMIT events of every
 * kind, attendance marks among them, so an older open review can fall out of
 * it while TEAMS still holds that grade. This asks for the review kinds only
 * (the server's own list, integrityReviewHolds.mjs
 * INTEGRITY_REVIEW_EVENT_KINDS), with no limit. One read; the caller says so
 * when it cannot be made. Fetched with To review, not in a first load.
 */
import { collection, getDocs, query, where } from 'firebase/firestore';
import { STUDENT_SUPPORT_COLLECTION } from '../studentSupportStore.js';

export const INTEGRITY_REVIEW_KINDS = Object.freeze(['integrityReview', 'signalDismissed', 'resolved', 'academicIntegrityIncident']);

export const loadIntegrityReviewEvents = async ({ db, teacherEmail } = {}) => {
  const email = String(teacherEmail ?? '').trim().toLowerCase();
  if (!db || !email) throw new Error('The integrity reviews need a signed-in teacher.');
  const snapshot = await getDocs(query(
    collection(db, STUDENT_SUPPORT_COLLECTION),
    where('authorizedTeacherEmails', 'array-contains', email),
    where('kind', 'in', [...INTEGRITY_REVIEW_KINDS]),
  ));
  return snapshot.docs.map((entry) => ({ id: entry.id, ...entry.data() }));
};
