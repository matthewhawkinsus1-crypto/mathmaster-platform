/*
 * READS KEPT FOR THE VISIT.
 *
 * Some screens of the new teacher view ask the server the same question each
 * time they are drawn: Home asks every class's TEAMS sync state, and so does
 * the TEAMS place; Points & passes asks a class's make-up rules on every
 * visit and every change of class (review of the stack, findings 8 and 15).
 * One answer is kept per key, for `maxAgeMs`, and shared by every caller:
 * two screens that ask at once make one request.
 *
 *   read(key, load, { maxAgeMs, fresh })
 *            the kept answer when it is younger than maxAgeMs, else load().
 *            `fresh: true` (a Try again, a Refresh) always asks. A request
 *            that fails is not kept: the next call asks again.
 *   forget(test)
 *            drop the answers whose key passes `test` (after a write that
 *            changes them).
 *   ageMs(key)
 *            how old the kept answer is, or null.
 *
 * Pure: the clock is handed in, so a node test drives it.
 */
export const createVisitReads = ({ now = () => Date.now() } = {}) => {
  const kept = new Map();
  return {
    read(key, load, { maxAgeMs = 60_000, fresh = false } = {}) {
      const held = kept.get(key);
      if (!fresh && held && now() - held.at <= maxAgeMs) return held.promise;
      const entry = { at: now(), promise: null };
      entry.promise = Promise.resolve().then(load).catch((error) => {
        if (kept.get(key) === entry) kept.delete(key);
        throw error;
      });
      kept.set(key, entry);
      return entry.promise;
    },
    forget(test = () => true) {
      [...kept.keys()].filter((key) => test(key)).forEach((key) => kept.delete(key));
    },
    ageMs(key) {
      const held = kept.get(key);
      return held ? now() - held.at : null;
    },
    size: () => kept.size,
  };
};

/**
 * A class's make-up links and rules, from `load({ classId })` (the mirror's
 * callable): asked every time, never kept here (./teamsVisitReads.js
 * readTeamsMakeupRules says why). `fresh: true` marks the answer as the
 * server's, for this request.
 */
export const makeupRulesFromServer = async (load, classId) => {
  const mirror = await load({ classId });
  return { makeups: mirror?.makeups || {}, makeupRules: mirror?.makeupRules || {}, fresh: true };
};
