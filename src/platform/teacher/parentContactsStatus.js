/*
 * HAS THE PARENT CONTACT LIST ARRIVED? (review of the stack, finding 19)
 *
 * The workspace holds the Parent Contact log as one array: empty until the
 * live list answers, emptied again on a screen that does not read it, and
 * left empty when the read fails (the failure was only logged). A screen
 * that says "no follow-up is owed" from that array must tell three things
 * apart: not read yet, could not be read, and read. The store that reads the
 * list says which (parentContactStore.js subscribeParentContacts), exactly
 * as the support history's does (supportEventsStatus.js): every list it
 * delivers is marked as read here, a read that failed before any list
 * arrived is noted, and NOTHING IS DELIVERED ON A FAILURE, as always.
 *
 * `complete`: the live list is the newest PARENT_CONTACTS_LIMIT records; one
 * that came back full may have left older follow-ups out.
 *
 * Fetched with the Parent Contact store, on demand: in no first load.
 */
export const PARENT_CONTACTS_LIMIT = 2000;

const READ = new WeakSet();
const CUT_OFF = new WeakSet();
let failed = false;
const listeners = new Set();
const setFailed = (value) => {
  if (failed === value) return;
  failed = value;
  listeners.forEach((listener) => listener());
};

export const noteParentContactsReadStarted = () => setFailed(false);
export const noteParentContactsReadFailed = () => setFailed(true);
export const subscribeParentContactsFailure = (listener) => {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
};
export const parentContactsReadFailed = () => failed;

/** The store's: this list is the server's answer. Returns the list. */
export const markParentContactsRead = (rows, { complete = true } = {}) => {
  if (!Array.isArray(rows)) return rows;
  READ.add(rows);
  if (!complete) CUT_OFF.add(rows);
  setFailed(false);
  return rows;
};

/** 'loading' | 'failed' | 'ready' */
export const parentContactsStatus = (rows, { readFailed = failed } = {}) => (
  READ.has(rows) ? 'ready' : readFailed ? 'failed' : 'loading'
);
export const parentContactsComplete = (rows) => READ.has(rows) && !CUT_OFF.has(rows);
