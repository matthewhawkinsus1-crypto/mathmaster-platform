/*
 * HAS THE TEACHER'S SUPPORT HISTORY ARRIVED?
 *
 * The workspace holds support events (integrity reviews, family follow-ups,
 * attendance marks) as one array, empty until the live list answers and
 * emptied again on a screen that does not read it. A screen that says
 * "nothing waiting" from that array must tell three things apart: not read
 * yet, could not be read, and read (perhaps with nothing in it).
 *
 * The store that reads the list says which (studentSupportStore.js): every
 * list it delivers is marked as read here, and a list that failed before it
 * ever arrived is delivered as SUPPORT_EVENTS_FAILED. Any other array (the
 * workspace's own empty one) has not been read. Nothing is added to the
 * arrays, so every existing reader sees what it always saw.
 *
 * Teacher-only: the store loads with the teacher's code, and nothing on a
 * student's page imports this.
 */
const READ = new WeakSet();

export const SUPPORT_EVENTS_FAILED = Object.freeze([]);

/** The store's: this list is the server's answer. Returns the list. */
export const markSupportEventsRead = (events) => {
  if (Array.isArray(events) && events !== SUPPORT_EVENTS_FAILED) READ.add(events);
  return events;
};

/** 'loading' | 'failed' | 'ready' */
export const supportEventsStatus = (events) => (
  events === SUPPORT_EVENTS_FAILED ? 'failed' : READ.has(events) ? 'ready' : 'loading'
);
