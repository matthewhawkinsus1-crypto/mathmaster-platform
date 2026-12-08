/*
 * HAS THE TEACHER'S SUPPORT HISTORY ARRIVED?
 *
 * The workspace holds support events (integrity reviews, family follow-ups,
 * attendance marks) as one array, empty until the live list answers. A screen
 * that says "nothing waiting" from that array must tell three empties apart:
 * not read yet, could not be read, and read with nothing in it. These two
 * frozen empty arrays are the first two; any other array is the list as read.
 * Every existing reader sees an empty array, as before.
 */
export const SUPPORT_EVENTS_NOT_LOADED = Object.freeze([]);
export const SUPPORT_EVENTS_FAILED = Object.freeze([]);

/** 'loading' | 'failed' | 'ready' */
export const supportEventsStatus = (events) => (
  events === SUPPORT_EVENTS_NOT_LOADED ? 'loading' : events === SUPPORT_EVENTS_FAILED ? 'failed' : 'ready'
);
