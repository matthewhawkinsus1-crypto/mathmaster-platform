import { httpsCallable } from 'firebase/functions';
import { doc, onSnapshot } from 'firebase/firestore';
import { db, functions } from '../../firebase.js';

/*
 * THE RESTROOM PASS: THE STUDENT'S CALLABLE AND FIRESTORE SEAM (build step 3).
 *
 * Every change is a callable (functions/restroomPassFunctions.js); no browser writes any pass record, and the
 * rules refuse one. The device reads only what firestore.rules let a student read:
 *
 *   ticket   restroomPassTickets/{requestId}: its own, in its own district
 *   board    restroomPassBoards/{classId}: its own class's line, random tokens and a count, no names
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
});
