/*
 * THE RECORDS THIS BROWSER KEEPS FOR A TEACHER, DELETED WHEN THEY SHOULD GO.
 *
 * Firestore keeps what a teacher's screens have read in this browser
 * (firebase.js: it carries a class through a Wi-Fi drop). It stayed after they
 * signed out, and after a student had left them. Now it is deleted:
 *
 *   - as the teacher signs out (logOut);
 *   - on Home, once the server's own student list no longer has a student it
 *     had (followRoster), or when an earlier delete was owed.
 *
 * Deleting closes Firestore for the life of the page, so the page loads again.
 *
 * NEVER WHILE THERE IS WORK NOT SENT YET, ANYONE'S. The store is one for the
 * whole browser: on a shared computer it can hold a student's answers written
 * offline. And never under another open tab, which would lose Firestore with
 * it: a tab this sign-out signed out too loads its sign-in page again and is
 * out of the way; any other stays. Then nothing is deleted and it is owed:
 * tried again on the next Home, or the next sign-out.
 *
 * The store is read and deleted through the browser's own IndexedDB, by the
 * names Firestore gives it: its own functions for this would be added to
 * everyone's first load, and see one account's unsent work only. Firestore
 * closes itself when its database is deleted, as it does when another tab
 * deletes it. tests/browser/realRules/storedCopyJourney.mjs holds all of it to the real
 * library in a real browser.
 *
 * Loaded after Home has drawn (./teacherPanelPrefetch.js), never before it.
 */
import { app, auth } from '../../firebase';
import { teacherAdmin } from '../../auth/authService.js';

export const MARK_KEY = 'mathmaster.storedCopy.v1';
const LEAVING_KEY = 'mathmaster.storedCopy.leaving.v1';
const TRIED_KEY = 'mathmaster.storedCopy.tried.v1';
export const SEND_WAIT_MS = 3000;
const DELETE_WAIT_MS = 3000;
export const TABS_WAIT_MS = 4000;
const LOOK_WAIT_MS = 1000;
export const TRY_AGAIN_MS = 10 * 60 * 1000;
// A tab writes that it is there every 4 seconds; a hidden one may be held to once a minute.
export const TAB_IS_OPEN_MS = 2 * 60 * 1000;

const wait = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); });
const inTime = (promise, ms) => Promise.race([promise, wait(ms).then(() => { throw new Error('The browser did not answer about its stored records.'); })]);
const asked = (request) => new Promise((resolve, reject) => {
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error);
});

/** Firestore's store in this browser: what is unsent in it, which tabs use it, and how to delete it. */
export const browserStore = (win = window) => {
  const prefix = `firestore/${app.name}/${app.options.projectId}/`;
  const name = `${prefix}main`;
  return {
    /** `{ unsent, tabs }`, or null when nothing is kept here. */
    look: (nowMs = Date.now()) => inTime((async () => {
      const request = win.indexedDB.open(name);
      // Not there: opening it would make an empty one.
      request.onupgradeneeded = () => request.transaction.abort();
      const database = await asked(request).catch((error) => { if (error?.name === 'AbortError') return null; throw error; });
      if (!database) return null;
      try {
        const from = database.transaction(['mutations', 'clientMetadata'], 'readonly');
        const [unsent, clients] = await Promise.all([
          asked(from.objectStore('mutations').count()),
          asked(from.objectStore('clientMetadata').getAll()),
        ]);
        const tabs = clients.filter(({ clientId, updateTimeMs }) => nowMs - updateTimeMs < TAB_IS_OPEN_MS
          && win.localStorage.getItem(`firestore_zombie_${prefix}_${clientId}`) === null).length;
        return { unsent, tabs };
      } finally {
        database.close();
      }
    })(), LOOK_WAIT_MS),
    remove: () => asked(win.indexedDB.deleteDatabase(name)),
  };
};

const readMark = (storage) => {
  try {
    const mark = JSON.parse(storage.getItem(MARK_KEY));
    return mark && Array.isArray(mark.ids) ? mark : null;
  } catch {
    return null;
  }
};

/** With everything it touches passed in, so node tests drive it. */
export const createStoredCopy = ({
  store, storage, session, reload, online = () => true, serverRoster, atRest = () => true, now = Date.now, pause = wait,
}) => {
  const look = () => store.look(now());
  const forget = () => { try { storage.removeItem(MARK_KEY); } catch { /* storage blocked: none was kept */ } };
  const keep = (mark) => { try { storage.setItem(MARK_KEY, JSON.stringify(mark)); } catch { /* storage blocked: nothing is owed or remembered */ } };
  const owe = () => keep({ uid: readMark(storage)?.uid || '', ids: [], due: true });

  // Writes on their way are given a moment to arrive.
  const letWritesGo = async () => {
    for (const end = now() + SEND_WAIT_MS; now() < end && online();) {
      // eslint-disable-next-line no-await-in-loop
      if (!(await look())?.unsent) return;
      // eslint-disable-next-line no-await-in-loop
      await pause(100);
    }
  };

  // Tabs signed out with this one are told, and leave (see the end of this file).
  const letTabsGo = async () => {
    if (!((await look())?.tabs > 1)) return;
    storage.setItem(LEAVING_KEY, String(now()));
    for (const end = now() + TABS_WAIT_MS; now() < end;) {
      // eslint-disable-next-line no-await-in-loop
      await pause(200);
      // eslint-disable-next-line no-await-in-loop
      if (!((await look())?.tabs > 1)) return;
    }
  };

  /** 'deleted', 'nothing' (none kept), 'owed' (not tried), or 'stuck': tried, and perhaps not done, but Firestore has closed. */
  const remove = async () => {
    const found = await look();
    if (!found) return 'nothing';
    if (found.unsent || found.tabs > 1) return 'owed';
    return Promise.race([store.remove().then(() => 'deleted', () => 'stuck'), pause(DELETE_WAIT_MS).then(() => 'stuck')]);
  };

  return {
    /** Sign out, then delete what was kept. Signing out never waits on, or fails with, the delete. */
    logOut: async (signOut) => {
      await letWritesGo().catch(() => {});
      await signOut();
      const result = await letTabsGo().then(remove).catch(() => 'owed');
      if (result === 'deleted' || result === 'nothing') forget();
      else owe();
      // Firestore closed with its store: the next sign-in needs a new page.
      if (result === 'deleted' || result === 'stuck') reload();
    },

    /** The students this teacher has now, by the list Home drew from. */
    followRoster: async ({ uid, ids }) => {
      if (!uid) return;
      const had = readMark(storage);
      if (!had) { keep({ uid, ids }); return; }
      let current = ids;
      let due = had.due || had.uid !== uid;
      if (!due && had.ids.some((id) => !ids.includes(id))) {
        // The page's list can be short for other reasons: only the server's own says a student has gone.
        const listed = await serverRoster();
        if (!Array.isArray(listed)) return;
        current = listed;
        due = had.ids.some((id) => !listed.includes(id));
      }
      keep({ uid, ids: current, ...(due ? { due } : {}) });
      if (!due || !atRest()) return;
      // Once, not again and again, should a delete not take.
      if (now() - Number(session.getItem(TRIED_KEY) || 0) < TRY_AGAIN_MS) return;
      await letWritesGo();
      if (!atRest()) return;
      const result = await remove();
      if (result === 'owed') return;
      session.setItem(TRIED_KEY, String(now()));
      if (result !== 'stuck') keep({ uid, ids: current });
      if (result !== 'nothing') reload();
    },
  };
};

// Loading the page again loses what is open on it: never with a dialog up or a box in use, nor (visitHome) with anything typed on this visit to Home.
const quiet = () => !document.querySelector('[role="dialog"], [role="alertdialog"], dialog[open]')
  && !document.activeElement?.matches?.('input, textarea, select, [contenteditable], math-field');

const inThisBrowser = (stillHome = () => true) => createStoredCopy({
  store: browserStore(),
  storage: window.localStorage,
  session: window.sessionStorage,
  reload: () => window.location.reload(),
  online: () => navigator.onLine !== false,
  atRest: () => stillHome() && quiet(),
  serverRoster: async () => (await teacherAdmin.listSignInAccess())?.students?.map?.((student) => String(student?.studentId || student?.id || '').trim()).filter(Boolean),
});

export const logOut = (signOut) => {
  let copy;
  // Storage blocked: signed out all the same.
  try { copy = inThisBrowser(); } catch { return signOut(); }
  return copy.logOut(signOut);
};

/** Called while Home is on screen; `stillHome` says so, and that nothing was typed there. Never throws. */
export const followRoster = async (roster, stillHome) => {
  try {
    await inThisBrowser(stillHome).followRoster(roster);
  } catch (error) {
    console.warn('Could not check the records kept in this browser:', error);
  }
};

if (typeof window !== 'undefined') {
  // Another tab signed out and is deleting what is kept. A tab whose own
  // sign-in ended with it goes back to a sign-in page, which opens no
  // Firestore; one still signed in stays as it is.
  window.addEventListener('storage', async (event) => {
    if (event.key !== LEAVING_KEY || !event.newValue) return;
    for (let waited = 0; waited < TABS_WAIT_MS; waited += 100) {
      if (!auth.currentUser) { window.location.reload(); return; }
      // eslint-disable-next-line no-await-in-loop
      await wait(100);
    }
  });
}
