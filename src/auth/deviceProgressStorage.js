/*
 * WHAT A STUDENT'S TEAMS CARD REMEMBERS ON THIS DEVICE ("Up 4 since Monday",
 * src/platform/student/teamsProgressMemory.js) is kept in localStorage, which
 * outlives the tab. Its keys hold the student's id, so one student never
 * reads another's on screen, but on a shared Chromebook profile the next
 * student could read a record with the browser's own tools. So every record
 * goes when a session ends, however it ends (review of #688, 2026-12-04):
 * authService.signOutSession, and AuthProvider when the account goes or
 * another replaces it.
 *
 * Framework-free and Firebase-free, and tiny: it is on the sign-in path.
 */

export const TEAMS_PROGRESS_STORAGE_PREFIX = 'mm-teams-progress|';

/** This browser's localStorage, or null where the browser blocks it. */
const deviceStorage = () => {
  try {
    return typeof window !== 'undefined' && window.localStorage ? window.localStorage : null;
  } catch {
    return null;
  }
};

/** Remove every student's TEAMS progress record from this device. Returns how many; never throws. */
export const clearTeamsProgressRecords = ({ storage = deviceStorage() } = {}) => {
  if (!storage) return 0;
  try {
    const doomed = [];
    for (let index = 0; index < storage.length; index += 1) {
      const key = storage.key(index);
      if (typeof key === 'string' && key.startsWith(TEAMS_PROGRESS_STORAGE_PREFIX)) doomed.push(key);
    }
    doomed.forEach((key) => storage.removeItem(key));
    return doomed.length;
  } catch {
    return 0;
  }
};
