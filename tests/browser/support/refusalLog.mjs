/*
 * THE REFUSED CALLS A DRIVER KEEPS (graphFeatureRushGame.mjs).
 *
 * A page that is refused retries, and a page that is refused `internal` has
 * been seen to retry a join about 58 times a second: 3,502 refusals in a
 * minute from one student, which as printed lines was a 445 KB log. So the
 * first few refusals of each callable on each page are kept in full, and
 * after that only a count grows. The count is kept and reported, so nothing is
 * hidden: "joinLiveChallenge refused 3502 times for s01, first 5 shown".
 *
 * Which refusals excuse a 400 is not decided here: that reads the bridge's own
 * list of every call (support/lateRushBatches.mjs), which is not capped.
 */
export const REFUSALS_KEPT_PER_PAGE_AND_CALL = 5;

export const createRefusalLog = ({ perKey = REFUSALS_KEPT_PER_PAGE_AND_CALL } = {}) => {
  const kept = [];
  const counts = new Map();
  return {
    kept,
    /** Count one refusal; true when it is among the first `perKey` of its page and call (keep and print it). */
    record(entry) {
      const key = `${entry.as}|${entry.name}`;
      const count = (counts.get(key) || 0) + 1;
      counts.set(key, count);
      if (count > perKey) return false;
      kept.push(entry);
      return true;
    },
    /** Every page and call that was refused, with how many times: [{ as, name, refused, shown }]. */
    totals() {
      return [...counts.entries()].map(([key, refused]) => {
        const [as, name] = key.split('|');
        return { as, name, refused, shown: Math.min(refused, perKey) };
      });
    },
  };
};
