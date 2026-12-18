import { httpsCallable } from 'firebase/functions';
import { collection, doc, getDocs, onSnapshot, query, where } from 'firebase/firestore';
import { auth, db, functions } from '../../firebase.js';

/*
 * THE RESTROOM PASS: THE STUDENT'S CALLABLE AND FIRESTORE SEAM (build step 3).
 *
 * Every change is a callable (functions/restroomPassFunctions.js); no browser writes any pass record, and the
 * rules refuse one. The device reads only what firestore.rules let a student read:
 *
 *   ticket   restroomPassTickets/{requestId}: its own, in its own district
 *   board    restroomPassBoards/{classId}: its own class's line, random tokens and a count, no names
 *
 * And what they let the class's CURRENT teacher read (build step 4):
 *
 *   open     restroomPassRequests where classId == the class, open == true and district == the sign-in's own: who is
 *            waiting or out, by student id
 *   marks    restroomPassMarks where classId == the class and district == the sign-in's own: the "no limits apply" mark
 *
 * Every one of these reads compares the reader's district with the record's (firestore.rules, build step 4): a list
 * asks the sign-in's own district, and a sign-in with no district reads nothing at all.
 *
 * Loaded only by the pass's own later chunk (components/student/restroomPass/), never by a first load. The card
 * takes a client as a prop, so the browser journeys hand it a stand-in with the same shape.
 */

const call = async (name, data = {}) => (await httpsCallable(functions, name)(data)).data || {};
const clean = (value, max = 120) => String(value ?? '').trim().slice(0, max);

/** The student's own ticket, live; the caller releases what this returns. */
export const watchRestroomPassTicket = (requestId, onValue, onError = () => {}) => {
  if (!clean(requestId)) {
    onValue(null);
    return () => {};
  }
  return onSnapshot(doc(db, 'restroomPassTickets', clean(requestId)), (snapshot) => onValue(snapshot.exists() ? snapshot.data() : null), onError);
};

/** The class's line, live (tokens and a count, no names); the caller releases what this returns. */
export const watchRestroomPassBoard = (classId, onValue, onError = () => {}) => {
  if (!clean(classId)) {
    onValue(null);
    return () => {};
  }
  return onSnapshot(doc(db, 'restroomPassBoards', clean(classId)), (snapshot) => onValue(snapshot.exists() ? snapshot.data() : null), onError);
};

/**
 * The district the caller's sign-in carries, or '' (build step 4). The rules let a class's teacher list its open
 * passes only by the class, open, AND the sign-in's own district (a rule is not a filter, so the query asks it).
 */
export const restroomPassCallerDistrict = async () => {
  try {
    const district = (await auth.currentUser?.getIdTokenResult())?.claims?.district;
    return typeof district === 'string' ? district : '';
  } catch {
    return '';
  }
};

const openRequestsOf = (classId, district) => query(
  collection(db, 'restroomPassRequests'), where('classId', '==', clean(classId)), where('open', '==', true), where('district', '==', clean(district)),
);

/** A class's open passes, live, for its current teacher in its own district; released by the caller. */
export const watchRestroomPassOpenRequests = (classId, district, onValue, onError = () => {}) => {
  if (!clean(classId) || !clean(district)) {
    onValue([]);
    return () => {};
  }
  const open = openRequestsOf(classId, district);
  return onSnapshot(open, (snapshot) => onValue(snapshot.docs.map((entry) => ({ id: entry.id, ...entry.data() }))), onError);
};

/**
 * A class's open passes, read once (R-CLOSE, build step 4): with the district's switch off, or the class turned off,
 * the server answers nothing for it, so the teacher's start asks the rules' own list once per class to find a student
 * still out. The same query as the live one; the same rule.
 */
export const readRestroomPassOpenRequests = async (classId, district) => {
  if (!clean(classId) || !clean(district)) return [];
  return (await getDocs(openRequestsOf(classId, district))).docs.map((entry) => ({ id: entry.id, ...entry.data() }));
};

/** A class's "no limits apply" marks, live, for its current teacher in its own district; released by the caller. */
export const watchRestroomPassMarks = (classId, district, onValue, onError = () => {}) => {
  if (!clean(classId) || !clean(district)) {
    onValue([]);
    return () => {};
  }
  const marks = query(collection(db, 'restroomPassMarks'), where('classId', '==', clean(classId)), where('district', '==', clean(district)));
  return onSnapshot(marks, (snapshot) => onValue(snapshot.docs.map((entry) => ({ id: entry.id, ...entry.data() }))), onError);
};

export const restroomPassClient = Object.freeze({
  /** Whether the pass is on for this student, and the state and times the card needs. */
  state: () => call('restroomPassState'),
  /** Ask to go (`kind: 'regular'`, with `tier` in a class with passes), or an Emergency pass. Returns { requestId, ticket }. */
  request: ({ kind = 'regular', tier = null } = {}) => call('requestRestroomPass', { kind, ...(tier ? { tier } : {}) }),
  leave: (requestId) => call('leaveRestroomPassLine', { requestId: clean(requestId, 80) }),
  back: (requestId) => call('markRestroomPassBack', { requestId: clean(requestId, 80) }),
  /** The student's own passes this school year (listMyRestroomPasses): { passes: [{ date, period, start, end, minutes, emergency }] }. */
  history: () => call('listMyRestroomPasses'),
  watchTicket: watchRestroomPassTicket,
  watchBoard: watchRestroomPassBoard,
  // The teacher's (build step 4). Every change is a callable; the server decides again each time.
  /** Approve, Not now, Clear and approve next, Give a pass (start something); Back, Clear, Not back yet (close, even with the pass off). */
  decide: ({ action, classId, requestId = null, studentId = null, approveOverMax = false, countToLimit = false }) => call('decideRestroomPass', {
    action, classId: clean(classId), ...(requestId ? { requestId: clean(requestId, 80) } : {}), ...(studentId ? { studentId: clean(studentId) } : {}),
    ...(approveOverMax ? { approveOverMax: true } : {}), ...(countToLimit ? { countToLimit: true } : {}),
  }),
  /** The "no limits apply" mark: mark, confirmMark (the yearly "Still applies?"), unmark. */
  setStudentStatus: ({ classId, studentId, action }) => call('setRestroomPassStudentStatus', { classId: clean(classId), studentId: clean(studentId), action }),
  /**
   * One class's settings (saveRestroomPassClassPolicy, built in step 2), in the fields the teacher's answer names for
   * it (T2). The server checks them again against the district's own bounds and answers { classId, policy }.
   */
  saveClassPolicy: (classId, policy) => call('saveRestroomPassClassPolicy', { classId: clean(classId), policy }),
  /** One class's passes this school year, taken under this teacher (listClassRestroomPasses). */
  classHistory: (classId) => call('listClassRestroomPasses', { classId: clean(classId) }),
  callerDistrict: restroomPassCallerDistrict,
  watchOpenRequests: watchRestroomPassOpenRequests,
  readOpenRequests: readRestroomPassOpenRequests,
  watchMarks: watchRestroomPassMarks,
});
