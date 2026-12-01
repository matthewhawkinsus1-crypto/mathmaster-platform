// One thing at a time in the teacher's TEAMS tab: a grade sync, a read of
// attendance by hand, or one by itself. Kept for the browser session; an owner
// that was closed part-way loses it after LOCK_TTL_MS, and takes its own back
// at once.
export const LOCK_TTL_MS = 20 * 60 * 1000;

export const createTeamsLock = ({ session, now = () => Date.now() }) => ({
  async take(owner) {
    const held = await session.get('teamsLock');
    if (held && held.owner !== owner && now() - held.at < LOCK_TTL_MS) return false;
    await session.set('teamsLock', { owner, at: now() });
    return true;
  },
  async release(owner) {
    if ((await session.get('teamsLock'))?.owner === owner) await session.remove('teamsLock');
  },
});

/** chrome.storage as get / set / remove of one value. */
export const storageArea = (area) => ({
  get: async (key) => (await area.get(key))[key],
  set: (key, value) => area.set({ [key]: value }),
  remove: (key) => area.remove(key),
});
