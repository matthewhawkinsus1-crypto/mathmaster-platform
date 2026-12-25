/*
 * A WORKSPACE READ THAT FAILED, AND HOW TO ASK AGAIN.
 *
 * The workspace's live reads (app/teacher/use*Data.js) are made above the
 * screens that show them. When one fails it leaves its own way to ask again
 * here, by name, so the screen can say "could not be read" with a Try again
 * that works. 'studentRecords': every student's grades. 'retests': the Retest
 * and Recovery follow-ups. 'presence': who is working now, refused for every
 * student; 'presence:waiting' until each student's has answered once.
 * 'assignments': the assignments, on a device with no connection and none kept.
 * 'setting:…': a shared setting read at sign-in (App.jsx). One that was not read
 * is shown as not read, and is never saved over (app/teacher/unreadSetting.js).
 */
const failures = new Map();
const listeners = new Set();
const set = (name, again) => {
  if ((failures.get(name) || null) === again) return;
  if (again) failures.set(name, again); else failures.delete(name);
  listeners.forEach((listener) => listener());
};

export const readFailed = (name, again) => set(name, again);
/** The read was answered, is asked again, or is no longer wanted. */
export const readSettled = (name) => set(name, null);
/** How to ask again for a read that failed; null when it did not fail. */
export const failedRead = (name) => failures.get(name) || null;
export const subscribeFailedReads = (listener) => { listeners.add(listener); return () => listeners.delete(listener); };
