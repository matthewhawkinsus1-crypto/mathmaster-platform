/*
 * ONE TRY AT A TIME TO FREEZE A STUDENT'S WEEK, AND NONE FOR A MINUTE AFTER ONE FAILS.
 *
 * My Math Path freezes the student's week with resolveWeeklyPathGoalSnapshot
 * (MyMathPathApp.jsx). The proposal it freezes is rebuilt whenever what it is
 * built from moves: every answer, every subscription that answers. After a
 * success the page holds the frozen week and asks no more. After a failure it
 * held nothing, so every rebuilt proposal asked again at once, and failed
 * again: a callable that fails was called on every render of the page (22
 * times in 6 seconds in tests/browser/myPathFreezeFailure.mjs, against once
 * when it answers).
 *
 *   attempts.attempt(key, freeze) -> Promise<snapshot | null>
 *
 * `key` is one student's week. One try for a key is shared by every render
 * that asks while it is on its way or after it froze the week. A try that
 * fails, or answers with no week, resolves null (the page shows the week
 * unfrozen, as it did after a failure) and reports the error once; the same
 * key is tried again only `retryMs` after it failed, as studentWeeklyPath.js
 * asks for a failed answer again a minute later. Another key is tried at once.
 */
export const WEEKLY_FREEZE_RETRY_MS = 60_000;

export const createWeeklyFreezeAttempts = ({
  now = () => Date.now(),
  retryMs = WEEKLY_FREEZE_RETRY_MS,
  onError = () => {},
} = {}) => {
  // The latest try: { key, failedAt, promise }. `failedAt` is null while it is on its way or once it froze the week.
  let current = null;
  return {
    attempt(key, freeze) {
      if (current && current.key === key && (current.failedAt === null || now() - current.failedAt < retryMs)) return current.promise;
      const entry = { key, failedAt: null, promise: null };
      entry.promise = Promise.resolve()
        .then(freeze)
        .then((snapshot) => {
          if (snapshot) return snapshot;
          entry.failedAt = now();
          return null;
        }, (error) => {
          entry.failedAt = now();
          onError(error);
          return null;
        });
      current = entry;
      return entry.promise;
    },
  };
};
