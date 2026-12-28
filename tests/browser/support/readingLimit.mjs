/*
 * ONE READING OF A PAGE, WITH A TIME LIMIT OF ITS OWN.
 *
 * A browser driver that reads a page many times can stall in a call that has
 * no time limit (opening a page, a read inside it). The job then says nothing
 * until its own limit cancels it, half an hour later, and the log names neither
 * the reading nor the step (pull request #971, 24 December 2026: 24 minutes of
 * silence in a step that takes 43 seconds).
 *
 * `withinLimit` runs one reading and, if it has not finished in time, fails by
 * name: which reading, how long, and the last step it said it had begun. It
 * shortens no wait inside the reading: each keeps its own limit. It only stops
 * the whole reading from running for ever.
 */
export class ReadingStalled extends Error {
  constructor(label, limitMs, step) {
    super(`${label} did not finish in ${Math.round(limitMs / 1000)} s${step ? ` (it had begun: ${step})` : ' (it had begun nothing it named)'}`);
    this.name = 'ReadingStalled';
    this.label = label;
    this.step = step || null;
  }
}

/**
 * Run `work(at)` and resolve with its value, or reject with ReadingStalled
 * after `limitMs`. `work` calls `at('a step')` as it begins each step. Its own
 * error is thrown unchanged. The timer is cleared when the reading ends, and
 * until then it keeps the process alive on purpose: a reading whose browser
 * has gone must still fail by name, not let the process end quietly.
 */
export const withinLimit = (label, work, { limitMs, setTimer = setTimeout, clearTimer = clearTimeout } = {}) => {
  if (!(limitMs > 0)) throw new RangeError(`${label}: a reading needs a time limit`);
  let step = null;
  let timer;
  const stalled = new Promise((_, reject) => {
    timer = setTimer(() => reject(new ReadingStalled(label, limitMs, step)), limitMs);
  });
  const done = Promise.resolve().then(() => work((name) => { step = name; }));
  // A reading that stalled may still fail later: the race has already taken that failure, so it is not a second error.
  return Promise.race([done, stalled]).finally(() => clearTimer(timer));
};

/**
 * Close something that may itself be stuck: wait for it only so long, and never throw. Resolves 'closed', 'failed'
 * or 'gave up'. The caller must treat the last two as a failure: they are not swallowed here to be forgotten.
 */
export const closeWithin = (close, limitMs, { setTimer = setTimeout, clearTimer = clearTimeout } = {}) => {
  let timer;
  const gaveUp = new Promise((resolve) => { timer = setTimer(() => resolve('gave up'), limitMs); });
  return Promise.race([Promise.resolve().then(close).then(() => 'closed', () => 'failed'), gaveUp]).finally(() => clearTimer(timer));
};
