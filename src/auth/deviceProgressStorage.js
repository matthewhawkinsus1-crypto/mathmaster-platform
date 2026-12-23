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
 * WHAT A LIVE CHALLENGE KEPT HERE goes with it: unsent answers, a round's
 * result, unfinished work, and the rounds this tab saw. Their keys name the
 * student too (platform/liveChallenge/challengeDeviceKeys.js); a key from
 * before they did names nobody, and goes here as well. The recap's own answers
 * stay: they are kept per student for a month on purpose
 * (challengeOwnAnswers.js).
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

/** This tab's sessionStorage, or null where the browser blocks it. */
const tabStorage = () => {
  try {
    return typeof window !== 'undefined' && window.sessionStorage ? window.sessionStorage : null;
  } catch {
    return null;
  }
};

const removeKeysStarting = (storage, prefixes) => {
  if (!storage) return 0;
  try {
    const doomed = [];
    for (let index = 0; index < storage.length; index += 1) {
      const key = storage.key(index);
      if (typeof key === 'string' && prefixes.some((prefix) => key.startsWith(prefix))) doomed.push(key);
    }
    doomed.forEach((key) => storage.removeItem(key));
    return doomed.length;
  } catch {
    return 0;
  }
};

/** Remove every student's TEAMS progress record from this device. Returns how many; never throws. */
export const clearTeamsProgressRecords = ({ storage = deviceStorage() } = {}) => removeKeysStarting(storage, [TEAMS_PROGRESS_STORAGE_PREFIX]);

export const LIVE_CHALLENGE_DEVICE_PREFIXES = Object.freeze(['live-challenge-', 'graph-feature-rush-queue-', 'graph-the-line-queue-']);
export const LIVE_CHALLENGE_TAB_PREFIXES = Object.freeze(['mm-live-challenge-seen-', 'mm-live-challenge-launch-']);

/** Remove what Live Challenge rounds kept on this device, every student's. Returns how many; never throws. */
export const clearLiveChallengeWork = ({ storage = deviceStorage(), tab = tabStorage() } = {}) => (
  removeKeysStarting(storage, LIVE_CHALLENGE_DEVICE_PREFIXES) + removeKeysStarting(tab, LIVE_CHALLENGE_TAB_PREFIXES)
);
