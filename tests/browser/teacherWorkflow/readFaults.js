/*
 * A READ THAT IS SLOW, REFUSED, OR ANSWERED BY AN EMPTY CACHE; A WRITE THAT IS REFUSED OR NEVER ANSWERED.
 *
 * For the checks of what a screen says when something did not arrive (statesSaySoJourneys.mjs). Test only, and
 * nothing happens unless the page's address or a driver asks for it. Each list names collections or documents by
 * the start of their path ("grades", "settings/classSchedule"), or "*" for all of them; callables by their name:
 *
 *   ?holdReads=        the read, or the listener's first answer, waits until `faults.release()`
 *   ?refuseReads=      refused as the rules refuse one (permission-denied)
 *   ?cacheReads=       no connection: a listener and getDocs are answered by the device's cache, which holds
 *                      nothing (`fromCache: true`), and a read asked of the server is refused (unavailable)
 *   ?refuseWrites=     refused
 *   ?holdWrites=       never answered, as Firestore's own are with no connection
 *   ?holdCalls= and ?refuseCalls=     the same for callables
 *
 * `window.__mmHarnessStore.faults.set({ refuseReads: ['grades'] })` changes them on an open page: a listener
 * already open keeps what it has. `set({})` clears them all.
 */
const LISTS = ['holdReads', 'refuseReads', 'cacheReads', 'holdWrites', 'refuseWrites', 'holdCalls', 'refuseCalls'];
const params = typeof window === 'undefined' ? new URLSearchParams() : new URLSearchParams(window.location.search);
const words = (value) => (Array.isArray(value) ? value : String(value || '').split(',')).map((entry) => entry.trim()).filter(Boolean);

let lists = Object.fromEntries(LISTS.map((name) => [name, words(params.get(name))]));
let waiting = [];
const held = () => new Promise((resolve) => { waiting.push(resolve); });
const named = (list, path) => lists[list].some((entry) => entry === '*' || path === entry || path.startsWith(`${entry}/`));
const refusal = (code = 'permission-denied') => Object.assign(
  new Error(code === 'unavailable' ? 'Failed to get documents from server. (harness)' : 'Missing or insufficient permissions.'),
  { name: 'FirebaseError', code },
);

/** Whether the device's own, empty, cache answers a read of this path. */
export const readFromEmptyCache = (path) => named('cacheReads', path);
/** Resolves when a read of this path may be answered; throws when it is refused. */
export const readAllowed = async (path, { server = false } = {}) => {
  if (named('holdReads', path)) await held();
  if (named('refuseReads', path)) throw refusal();
  if (server && readFromEmptyCache(path)) throw refusal('unavailable');
};
/** Whether anything is asked of a read of this path (a listener stays synchronous when nothing is). */
export const readHasFault = (path) => ['holdReads', 'refuseReads'].some((list) => named(list, path));
export const writeHasFault = (path) => ['holdWrites', 'refuseWrites'].some((list) => named(list, path));
export const writeAllowed = async (path) => {
  if (named('holdWrites', path)) await held();
  if (named('refuseWrites', path)) throw refusal();
};
export const callAllowed = async (name) => {
  if (named('holdCalls', name)) await held();
  if (named('refuseCalls', name)) throw Object.assign(refusal('unavailable'), { code: 'functions/unavailable', message: 'The server could not be reached.' });
};
export const faults = {
  set: (next = {}) => { lists = Object.fromEntries(LISTS.map((name) => [name, words(next[name])])); },
  // Everything held is let go, and nothing more is held.
  release: () => {
    lists = { ...lists, holdReads: [], holdWrites: [], holdCalls: [] };
    const count = waiting.length;
    waiting.forEach((go) => go());
    waiting = [];
    return count;
  },
};
