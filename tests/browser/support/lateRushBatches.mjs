/*
 * A STUDENT'S 400 THAT A LATE BATCH EXPLAINS (graphFeatureRushGame.mjs).
 *
 * The driver fails a page on any console error. A Rush page sends its taps in
 * batches: a tap is held about 0.7 s so that several go together, and at the
 * buzzer whatever is queued goes at once. The server takes a batch that
 * arrives within 0.75 s after the round's end and refuses a later one with
 * deadline-exceeded and a reason (arrival_window_expired): "Time was up before
 * your answer arrived, so it was not counted." The page handles that without a
 * word in the console (GraphFeatureRushRound.jsx: a refusal that is time up
 * stops the round's sending, and logs nothing). The browser logs it anyway, as
 * "Failed to load resource: … 400 (Bad Request)", because the bridge answers
 * 400 to every refusal.
 *
 * It happens when the batch that holds a student's last taps takes more than
 * the grace to reach the server: another batch still in flight, or the machine
 * pausing for a moment, as a shared CI runner does. The round's rule is
 * working. It is not a defect of the page or of the server.
 *
 * So a 400 is explained only by a refusal the bridge gave THIS student's
 * submitGraphFeatureRushAttempts, with the code deadline-exceeded and a
 * server reason that says time is up, one refusal for one 400. Anything else
 * stays: a 400 with no such refusal, a refusal of any other call (a join, a
 * clock check, a round that would not open), of another kind (internal,
 * aborted, failed-precondition), without a reason, another student's refusal,
 * and every error that is not a 400. The refusals are returned as text, so a
 * finding can say which call was refused and why.
 */
export const LATE_BATCH_CALL = 'submitGraphFeatureRushAttempts';
export const LATE_BATCH_CODE = 'deadline-exceeded';
// The server's reason for a batch that came after the round's grace
// (functions/shared/liveChallengeParity.mjs). Not `invalid_timeline`: the page
// treats it as time up too, but the server gives it for a round whose start and
// end are not a valid span, a broken record and not lateness, so it is a finding.
export const TIME_UP_REASONS = Object.freeze(['arrival_window_expired']);
const REFUSED_LOAD = /status of 400/;

export const isLateBatchRefusal = (call) => Boolean(call) && call.ok === false
  && call.name === LATE_BATCH_CALL
  && String(call.code || '') === LATE_BATCH_CODE
  && TIME_UP_REASONS.includes(call.reason);

export const explainLateBatches = ({ errors = [], calls = [], studentId, since = 0 } = {}) => {
  const mine = calls.filter((call) => !call.ok && studentId && call.identity?.studentId === studentId && call.at >= since);
  let explainable = mine.filter(isLateBatchRefusal).length;
  const kept = errors.filter((text) => {
    if (explainable > 0 && REFUSED_LOAD.test(String(text))) {
      explainable -= 1;
      return false;
    }
    return true;
  });
  const refusals = mine.map((call) => `${call.name}: ${call.code}${call.reason ? ` (${call.reason})` : ''}${call.message ? ` "${call.message}"` : ''}`);
  return { kept, explained: errors.length - kept.length, refusals };
};
