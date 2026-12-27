/*
 * A TEST ANSWER'S SAVE: GIVEN UP WHEN NO ANSWER COMES, AND TRIED AGAIN.
 *
 * GIVEN UP. A dropped connection can leave a request hanging, neither sent nor
 * refused, for over a minute. Saves go one at a time (serialDraftSaves.js), so
 * every later one waited behind it, the last one before the end of a Test
 * included. After SAVE_WAIT_MS a request fails here as a dropped connection does.
 * It is not cancelled, because on a slow line it may still get through:
 * `onLateReply` then hears it, so a student is not told "not saved" for an
 * answer the server has. A late refusal is ignored: the next try asks again.
 *
 * TRIED AGAIN (useSaveRetry). After 5 seconds, then 10, then 20, then every 30,
 * each with a little chance in it, so that a class coming back from an outage
 * does not reach the server in one instant. And always once in the last seconds
 * before the end, whatever the wait was, with nothing still hanging in its way.
 *
 * SAFE TO REPEAT. The server keeps one draft a question, and writes no save from
 * this page that is older than, or the same as, the one it holds
 * (`draftRevision`; functions/lib/secureExamItems.js staleDraftWrite).
 *
 * TWO DEVICES. An answer saved from another device is not replaced by an older
 * one from this device: a failed answer is sent again only when the server still
 * holds this page's own draft, or the one this page opened the question with
 * (`answeredElsewhere`). Otherwise the student is told, and decides. No clock is
 * compared. This does not close the matter: the server keeps the verdict, and a
 * save tried again carries what it needs for that (`lastSeenDraft`).
 */
export const SAVE_WAIT_MS = 12 * 1000;
export const LAST_TRY_MS = 4 * 1000;
const STEPS_MS = [5000, 10000, 20000, 30000];
const SPREAD = 0.2;
// A last try sooner than this is the next try anyway.
const NOW_MS = 250;

const untilLastTry = (endsAt, now) => {
  const end = Number(endsAt);
  return Number.isFinite(end) && end > 0 ? end - LAST_TRY_MS - now : Number.POSITIVE_INFINITY;
};

/** How long a request may go unanswered: never past the moment of the last try. */
export const saveWaitMs = ({ endsAt = null, now = Date.now() } = {}) => {
  const left = untilLastTry(endsAt, now);
  return left > NOW_MS ? Math.min(SAVE_WAIT_MS, left) : SAVE_WAIT_MS;
};

/** When to try again after `tries` retries that failed. `random` is 0 to 1. */
export const retryDelayMs = ({ tries = 0, endsAt = null, now = Date.now(), random = Math.random() } = {}) => {
  const step = STEPS_MS[Math.min(tries, STEPS_MS.length - 1)];
  const delay = Math.round(step * (1 - SPREAD + 2 * SPREAD * random));
  const left = untilLastTry(endsAt, now);
  return left > NOW_MS ? Math.min(delay, left) : delay;
};

/*
 * REFUSED FOR GOOD: the server was reached and said no, and asking again cannot
 * change it: not this student's Test, no such Test, not a save it can take, or
 * a part of the Test that is closed. Everything else is worth another try:
 *  - no answer at all;
 *  - "unauthenticated": when the sign-in cannot be renewed on a bad line, the
 *    SDK sends the save without it. A student who really is signed out has
 *    left this screen, and the retrying with it;
 *  - paused, locked, out of time or turned in (`kind`, classifySecureExamError):
 *    each has a screen of its own, which a bad line can keep from loading.
 */
const FINAL = new Set(['permission-denied', 'not-found', 'invalid-argument', 'failed-precondition']);
const FINAL_KINDS = new Set(['other', 'navigation']);
export const isFinalRefusal = (error, kind = 'other') => FINAL_KINDS.has(kind) && FINAL.has(String(error?.code || '').replace(/^functions\//, ''));

export const attemptSave = (send, { waitMs = SAVE_WAIT_MS, onLateReply = null } = {}) => new Promise((resolve, reject) => {
  let givenUp = false;
  const timer = setTimeout(() => {
    givenUp = true;
    reject(Object.assign(new Error('No answer from the server yet.'), { code: 'unavailable' }));
  }, waitMs);
  Promise.resolve().then(send).then((result) => {
    clearTimeout(timer);
    if (givenUp) onLateReply?.(result);
    else resolve(result);
  }, (error) => {
    clearTimeout(timer);
    if (!givenUp) reject(error);
  });
});

/** Which draft the server holds, by the page that wrote it and its revision (one without them, by what it says). */
export const heldDraftKey = (draft) => {
  if (!draft) return 'none';
  return draft.draftWriter ? `${draft.draftWriter}:${draft.draftRevision}` : JSON.stringify(draft);
};

/** The stamp of a draft the server holds, as a save tried again carries it. */
export const draftStamp = (draft) => (draft ? { draftWriter: draft.draftWriter ?? null, draftRevision: draft.draftRevision ?? null } : null);

/** Has another page written this question since `writer` opened it (`openedWith`: the key then)? */
export const answeredElsewhere = (draft, { writer, openedWith = 'none' }) => (
  draft?.draftWriter !== writer && heldDraftKey(draft) !== openedWith
);
