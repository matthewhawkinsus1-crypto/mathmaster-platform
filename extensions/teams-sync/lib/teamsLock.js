// One thing at a time in the teacher's TEAMS tab: a grade sync, a read of
// attendance by hand, or one by itself. Chrome's own lock (Web Locks), shared by
// the extension's page and its background: taking it is one step, so two can
// never both have it, and Chrome frees it when whoever held it is closed. (Kept
// in storage it was read, then written: two asking together both got it,
// 2026-11-30.)
export const TEAMS_LOCK = 'mathmaster-teams';

export const createTeamsLock = ({ locks = navigator.locks } = {}) => ({
  /** Take TEAMS now, or not at all: the function that lets it go, or null. */
  take: () => new Promise((resolve, reject) => {
    locks.request(TEAMS_LOCK, { ifAvailable: true }, (lock) => {
      if (!lock) { resolve(null); return undefined; }
      return new Promise((release) => { resolve(() => release()); });
    }).catch(reject);
  }),
  /** Is anyone holding it? */
  held: async () => ((await locks.query()).held || []).some((entry) => entry.name === TEAMS_LOCK),
});

/** chrome.storage as get / set / remove of one value. */
export const storageArea = (area) => ({
  get: async (key) => (await area.get(key))[key],
  set: (key, value) => area.set({ [key]: value }),
  remove: (key) => area.remove(key),
});

/*
 * THE READING MARKER: "a read has rosters open in this tab". attendanceWatch.js
 * holds the teacher's clicks while it stands, so only the read that set it may
 * take it away (2026-11-30: a Preview refused because a read was running took
 * away that read's, and clicks reached Post), and it counts only while somebody
 * holds TEAMS. Returns the function that takes it away again.
 */
export const markReading = async ({ session, tabId, text, id = crypto.randomUUID() }) => {
  await session.set('attendanceReading', { id, tabId, text });
  return async () => { if ((await session.get('attendanceReading'))?.id === id) await session.remove('attendanceReading'); };
};
