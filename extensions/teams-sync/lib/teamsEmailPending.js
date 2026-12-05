// Sends TEAMS confirmed ("Email was sent!") that MathMaster has not recorded
// yet, kept in chrome.storage.local until it does (teamsEmailRunner.js
// `pending`). A send TEAMS confirmed must never end as "Check TEAMS" with no
// Parent Contacts just because the MathMaster tab was busy, closed or offline
// when the report went (review of #701). The next run, or the panel opening,
// replays each entry; the server takes `sent` only from sending or unknown,
// and the Parent Contacts ids are fixed, so a replay cannot write twice.
//
// One entry per job: { jobId, attemptId, runnerId, selectedAtSend,
// familyCount, skipped, subject, note, confirmedAtMs }. It holds district IDs
// (what TEAMS had selected), never names or the message, and it is removed
// as soon as MathMaster records the send or refuses it. It is not a log.

export const PENDING_KEY = 'teamsEmailConfirmed';
/** An entry older than this is dropped: MathMaster lists a teacher's emails for 14 days. */
export const PENDING_MAX_AGE_MS = 14 * 24 * 60 * 60 * 1000;

/** `area`: get(key) / set(key, value), as teamsLock.js's storageArea(chrome.storage.local). */
export const createStoragePending = (area, { key = PENDING_KEY, now = () => Date.now() } = {}) => {
  const read = async () => {
    const stored = await area.get(key);
    return stored && typeof stored === 'object' && !Array.isArray(stored) ? stored : {};
  };
  return {
    list: async () => Object.values(await read())
      .filter((entry) => entry && entry.jobId && now() - Number(entry.confirmedAtMs || 0) < PENDING_MAX_AGE_MS),
    save: async (entry) => { await area.set(key, { ...(await read()), [entry.jobId]: entry }); },
    remove: async (jobId) => {
      const all = await read();
      delete all[jobId];
      await area.set(key, all);
    },
  };
};
