/*
 * HOW A STUDENT'S SCREEN RETRIES A JOIN THAT FAILED.
 *
 * A join that failed for a reason that may pass (the function answered
 * `internal` or `unavailable`, the connection dropped) is tried again, but not
 * at once: a screen that asked again the moment it failed asked about 58 times
 * a second, and a class of phones doing that holds a struggling function down.
 *
 * The wait doubles with each failure in a row, from one second to eight, and is
 * spread over its upper half so a class whose joins failed together does not
 * come back together. Eight, not more: a student who joins a round that is
 * already running waits at most eight seconds after the server recovers.
 * `random` is a function that gives a number from 0 up to 1; at 0 the wait is
 * half of the full one, at 1 the whole of it.
 */
export const JOIN_RETRY_MIN_MS = 1_000;
export const JOIN_RETRY_MAX_MS = 8_000;

export const joinRetryDelayMs = (failures, random = Math.random) => {
  const count = Math.max(1, Math.floor(Number(failures) || 1));
  const full = Math.min(JOIN_RETRY_MAX_MS, JOIN_RETRY_MIN_MS * 2 ** Math.min(count - 1, 10));
  const spread = Math.min(1, Math.max(0, Number(random()) || 0));
  return Math.round(full * (0.5 + 0.5 * spread));
};

// A refusal that will not change by asking again (the game ended, this student
// is not on its roster) stops the automatic join for that room. Anything else
// may pass, and is retried after a pause.
export const isFinalJoinRefusal = (error) => /permission-denied|failed-precondition|not-found|invalid-argument/.test(String(error?.code || ''));

/**
 * A room the host's screen has not been able to read even once, and is refused:
 * to its host, that is a room that no longer exists (the rules read the room's
 * teacher, so a missing room is refused, not absent), or another teacher's left
 * in this tab. A room already on screen is never dropped for a refusal.
 */
export const hostedRoomIsGone = (error, { everRead = false } = {}) => !everRead && /permission-denied/.test(String(error?.code || ''));

/**
 * The wait between tries, apart from the screen: `failed()` starts a pause
 * (`waiting` is true until it ends, then `onWake` is called once), `succeeded()`
 * starts the count over, and `dispose()` ends the pause and its timer, as
 * leaving the screen does. The timer functions are parameters so a test can
 * hold the clock.
 */
export const createJoinRetry = ({
  onWake,
  random = Math.random,
  setTimer = (callback, milliseconds) => setTimeout(callback, milliseconds),
  clearTimer = (timer) => clearTimeout(timer),
} = {}) => {
  let failures = 0;
  let waiting = false;
  let timer = null;
  return {
    get waiting() { return waiting; },
    get failures() { return failures; },
    failed() {
      failures += 1;
      waiting = true;
      const delay = joinRetryDelayMs(failures, random);
      clearTimer(timer);
      timer = setTimer(() => {
        timer = null;
        waiting = false;
        onWake?.();
      }, delay);
      return delay;
    },
    succeeded() { failures = 0; },
    dispose() {
      clearTimer(timer);
      timer = null;
      waiting = false;
    },
  };
};
