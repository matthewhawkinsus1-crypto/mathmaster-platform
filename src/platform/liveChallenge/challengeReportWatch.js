/*
 * A FINISHED GAME'S REPORT, FOLLOWED UNTIL IT IS WRITTEN.
 *
 * The room turns "finished" in one transaction, and the report is written a
 * moment later, the first of the finalization's effects (functions/index.js,
 * runLiveChallengeFinalizationEffects), or by the sweep's retry if that run
 * failed. The console read the report once, when the room finished, so it
 * usually found nothing, and the report showed only after a refresh. It now
 * follows the report's document from the moment the room finishes, as the
 * setup card follows the class memory, and stops at the first report it is
 * given: a report is written once, so there is nothing more to follow.
 * Leaving the room first (New Challenge, Play Again, closing the console)
 * closes the watch through the function this returns.
 *
 * `listen(next, fail)` follows the report (askUntilWritten in the app,
 * liveChallengeService.js): it calls `next` with the report, or null while none
 * is written, and returns the function that stops it.
 */
export const watchReportUntilWritten = ({ listen, onValue, onError }) => {
  let open = true;
  let unsubscribe = null;
  const close = () => {
    open = false;
    const stop = unsubscribe;
    unsubscribe = null;
    stop?.();
  };
  const listening = listen((report) => {
    if (!open) return;
    onValue?.(report ?? null);
    if (report) close();
  }, (error) => {
    if (open) onError?.(error);
  });
  // A listener that answered before it returned (a cached report) is already done.
  if (open) unsubscribe = listening;
  else listening?.();
  return close;
};

// The report is normally written within a second or two. One the first run
// failed to write comes from the sweep's retry, minutes later.
const WAITS_MS = [1000, 1000, 2000, 3000, 5000, 10000, 20000];
const LAST_WAIT_MS = 30000;
const GIVE_UP_AFTER_MS = 15 * 60 * 1000;
const REFUSED = /(^|\/)(permission-denied|unauthenticated|not-found|invalid-argument)$/;

/**
 * Ask the server for the report until it is written: soon at first, then less
 * often, for a quarter of an hour. One question at a time. A refusal is told and
 * ends it; any other failure (a dropped connection) is told once and asked again.
 * Returns the function that stops it.
 */
export const askUntilWritten = ({ ask, next, fail, wait = setTimeout, cancel = clearTimeout }) => {
  let stopped = false;
  let timer = null;
  let waited = 0;
  let turn = 0;
  let toldOfFailure = false;
  const again = () => {
    const pause = WAITS_MS[turn] ?? LAST_WAIT_MS;
    turn += 1;
    if (stopped || waited + pause > GIVE_UP_AFTER_MS) return;
    waited += pause;
    timer = wait(step, pause);
  };
  async function step() {
    try {
      const report = await ask();
      if (stopped) return;
      next(report);
      if (report) return;
    } catch (error) {
      if (stopped) return;
      const refused = REFUSED.test(String(error?.code || ''));
      if (refused || !toldOfFailure) fail?.(error);
      toldOfFailure = true;
      if (refused) return;
    }
    again();
  }
  step();
  return () => {
    stopped = true;
    if (timer !== null) cancel(timer);
  };
};

/** A room's report, asked of the server (getLiveChallengeHostRoster) until it is written. Returns the function that stops it. */
export const watchGameReport = (roomId, onValue, onError, askServer) => watchReportUntilWritten({
  onValue,
  onError,
  listen: (next, fail) => askUntilWritten({
    ask: async () => (await askServer({ roomId, report: true })).report || null,
    next,
    fail,
  }),
});
