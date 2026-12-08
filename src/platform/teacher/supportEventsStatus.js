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
 * list it delivers is marked as read here, and a read that failed before any
 * list arrived is noted here as failed. NOTHING IS DELIVERED ON A FAILURE:
 * the workspace's array stays exactly what it was, as before this module
 * existed (review of #750, finding D: a frozen empty list was handed to every
 * screen, the classic ones too). Any array the store did not deliver (the
 * workspace's own empty one) has not been read. Nothing is added to the
 * arrays, so every existing reader sees what it always saw.
 *
 * `complete`: the live list holds the newest SUPPORT_EVENTS_LIMIT events of
 * every kind (attendance marks among them). A list that came back full may
 * have left older events out, so a screen may count what it holds and may not
 * say "none" from it (review of #750, finding 3).
 *
 * Teacher-only: the store loads with the teacher's code, and nothing on a
 * student's page imports this.
 */
const READ = new WeakSet();
const CUT_OFF = new WeakSet();

let failed = false;
const listeners = new Set();
const setFailed = (value) => {
  if (failed === value) return;
  failed = value;
  listeners.forEach((listener) => listener());
};

/** The store's: a read of the list starts (a new subscription). */
export const noteSupportEventsReadStarted = () => setFailed(false);

/** The store's: the read failed before any list arrived. */
export const noteSupportEventsReadFailed = () => setFailed(true);

/** For useSyncExternalStore: told when "the read failed" changes. */
export const subscribeSupportEventsFailure = (listener) => {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
};
export const supportEventsReadFailed = () => failed;

/** The store's: this list is the server's answer. `complete: false` when it came back full. Returns the list. */
export const markSupportEventsRead = (events, { complete = true } = {}) => {
  if (!Array.isArray(events)) return events;
  READ.add(events);
  if (!complete) CUT_OFF.add(events);
  setFailed(false);
  return events;
};

/** 'loading' | 'failed' | 'ready'. `readFailed` is the store's note (a screen passes the value it subscribed to). */
export const supportEventsStatus = (events, { readFailed = failed } = {}) => (
  READ.has(events) ? 'ready' : readFailed ? 'failed' : 'loading'
);

/** True only for a list that was read and did not come back full: "none" may be said from it. */
export const supportEventsComplete = (events) => READ.has(events) && !CUT_OFF.has(events);

/*
 * A source that never answers (no teacher e-mail on the account, the teacher
 * preview, a stream this screen does not open) must not say "Checking…" for
 * ever (finding 5). After `timedOut` a status still 'loading' is 'failed':
 * the screen says it could not be read, which is true.
 */
export const settledWaitingStatus = (status, timedOut) => (status === 'loading' && timedOut ? 'failed' : status);
