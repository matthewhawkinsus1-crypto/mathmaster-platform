/*
 * WHAT THE STUDENT PAGE READS TO SAY WHAT IS OPEN ABOUT A STUDENT (review of
 * the stack, finding 25).
 *
 * The flags on the page ("1 family follow-up owed") were counted from the
 * support events the workspace hands the profile, whose own focused read
 * falls back to the recent live list without a word when it fails: a failed
 * read showed no flag at all. And follow-ups that are a date on a Parent
 * Contact record were never read.
 *
 * The page asks for both itself, for this one student, and the caller holds
 * the answer as loading, ready or failed:
 *
 *   events     the student's support events (the profile's own query and
 *              index: studentSupportStore.js fetchStudentSupportHistory)
 *   contacts   the student's Parent Contact records, with each follow-up's
 *              "completed" worked out as the Parent Contact screen does
 *
 * Read-only; fetched with the student page.
 */
import { collection, getDocs, limit, orderBy, query, where } from 'firebase/firestore';
import { STUDENT_SUPPORT_COLLECTION } from '../studentSupportStore.js';
import { PARENT_CONTACT_COLLECTION, resolveContactEvents } from '../parentContactStore.js';

export const STUDENT_PAGE_EVENT_LIMIT = 500;

export const loadStudentFollowUpSources = async ({ db, teacherEmail, studentId } = {}) => {
  const email = String(teacherEmail ?? '').trim().toLowerCase();
  const student = String(studentId ?? '').trim();
  if (!db || !email || !student) throw new Error('A signed-in teacher and a student are required.');
  const rows = (snapshot) => snapshot.docs.map((entry) => ({ id: entry.id, ...entry.data() }));
  const [events, contacts] = await Promise.all([
    getDocs(query(
      collection(db, STUDENT_SUPPORT_COLLECTION),
      where('authorizedTeacherEmails', 'array-contains', email),
      where('studentId', '==', student),
      orderBy('createdAt', 'desc'),
      limit(STUDENT_PAGE_EVENT_LIMIT),
    )),
    getDocs(query(
      collection(db, PARENT_CONTACT_COLLECTION),
      where('authorizedTeacherEmails', 'array-contains', email),
      where('studentId', '==', student),
    )),
  ]);
  return { events: rows(events), contacts: resolveContactEvents(rows(contacts)) };
};

/** The page's own answer and the workspace's live events for the student, each event once. */
export const mergeStudentEvents = (read = [], live = [], studentId = '') => {
  const byId = new Map();
  [...(Array.isArray(read) ? read : []), ...(Array.isArray(live) ? live : []).filter((event) => event?.studentId === studentId)]
    .forEach((event, index) => { if (event) byId.set(event.id || `#${index}`, event); });
  return [...byId.values()];
};
