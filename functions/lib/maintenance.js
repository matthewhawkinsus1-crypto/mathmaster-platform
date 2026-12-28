"use strict";

/**
 * THE HOLD: MathMaster closed for maintenance, on the server
 * (docs/plans/2026-12-28-maintenance-mode.md). functions/shared/maintenance.mjs
 * says what the flag means; this file reads it and refuses.
 *
 * BEHIND holdWhileClosed, SHIPPED OFF. Off: nothing is read, nothing is
 * awaited and nobody is refused.
 *
 * On, the three request wrappers ask it: a callable is refused
 * (lib/districtRequest.js), a scheduled job returns without working (the same
 * file), and Google's return to MathMaster gets a page that says so
 * (lib/districtHttpRequest.js). Programs that run on a saved record are never
 * held: most have no second try, so a held one would be lost.
 *
 * The refusal is always "unavailable". The student's outbox and the Test
 * screen keep the work and try again for that code, and take several others as
 * a final no.
 *
 * Who still gets in: the root administrator; the made-up accounts on a private
 * list; whoever asks an ALWAYS_OPEN function; and a teacher who signed in
 * before the closing, for the one question "who am I", because any failure of
 * that one signs them out and clears the drafts kept in their tab.
 *
 * THE FLAG IS READ AT MOST EVERY FLAG_CACHE_MS per server instance, and a read
 * is waited for at most READ_WAIT_MS. A read that fails or is slow keeps the
 * last answer, whose own times still count; an instance that never had one is
 * open.
 */

const logger = require("firebase-functions/logger");
const { HttpsError } = require("firebase-functions/v2/https");

const MAINTENANCE_SWITCHES = Object.freeze({ holdWhileClosed: false });
const FLAG_CACHE_MS = 15 * 1000;
const READ_WAIT_MS = 2000;

/** Never refused: the release tool proves a release with the first; the closed screen asks the second. */
const ALWAYS_OPEN = Object.freeze(["platformBuildInfo", "maintenanceStatus"]);
/** What may not begin in the last minutes before closing. A Test's own start is startSecureExamSession's to ask about (refuseStartBeforeClosing). */
const STARTS_SOMETHING = Object.freeze({
  createSecureExamSession: "a new Test",
  createLiveChallenge: "a new Live Challenge",
  startLiveChallenge: "a Live Challenge",
});

let switchesForTest = null;
const holdIsOn = () => (switchesForTest ?? MAINTENANCE_SWITCHES).holdWhileClosed === true;

let shared = null;
const loadShared = async () => {
  if (!shared) shared = await import("../shared/maintenance.mjs");
  return shared;
};

let clock = () => Date.now();
let readDocument = async (path) => {
  const { getFirestore } = require("firebase-admin/firestore");
  const snapshot = await getFirestore().doc(path).get();
  return snapshot.exists ? snapshot.data() : null;
};

const SLOW = Symbol("slow");
/** The document, or SLOW when it does not answer in READ_WAIT_MS. */
const readInTime = async (path) => {
  let timer;
  const slow = new Promise((resolve) => { timer = setTimeout(() => resolve(SLOW), READ_WAIT_MS); });
  try {
    return await Promise.race([readDocument(path), slow]);
  } finally {
    clearTimeout(timer);
  }
};

/** One document kept for FLAG_CACHE_MS; `believe(known, read)` picks what to keep. One read at a time. */
const kept = (path, believe) => {
  let value = null;
  let freshUntil = 0;
  let reading = null;
  const refresh = async () => {
    try {
      const read = await readInTime(path);
      if (read === SLOW) throw new Error("The read took too long.");
      value = believe(value, read);
    } catch (error) {
      logger.warn("The maintenance record could not be read; the last answer is kept.", { path, message: String(error?.message ?? error).slice(0, 300) });
    }
    freshUntil = clock() + FLAG_CACHE_MS;
    reading = null;
  };
  return {
    get: async () => {
      if (clock() >= freshUntil) {
        reading = reading ?? refresh();
        await reading;
      }
      return value;
    },
    forget: () => { value = null; freshUntil = 0; reading = null; },
  };
};

const flag = kept("platformFlags/maintenance", (known, read) => shared.believedFlag(known, read, clock()));
const access = kept("platformSettings/maintenanceAccess", (_known, read) => read);

/** Where MathMaster stands now (functions/shared/maintenance.mjs maintenanceStateOf). Off: open, and nothing is read. */
async function maintenanceState() {
  const { maintenanceStateOf } = await loadShared();
  return maintenanceStateOf(holdIsOn() ? await flag.get() : null, clock());
}

/** Whether `uid` is on the private list of made-up accounts. A list longer than its limit lets nobody in. */
async function isLetIn(uid) {
  if (typeof uid !== "string" || !uid) return false;
  const { MAX_LET_IN } = await loadShared();
  const uids = (await access.get())?.uids;
  return Array.isArray(uids) && uids.length <= MAX_LET_IN && uids.includes(uid);
}

/** The account a callable's caller is, or, for an ID-and-PIN sign-in, asks to become. */
const callerUid = (name, request) => {
  if (request?.auth?.uid) return request.auth.uid;
  const typed = name === "studentSignIn" ? request?.data?.studentId : null;
  return typeof typed === "string" && typed.trim() ? `student:${typed.trim().toUpperCase()}` : null;
};

const signedInBefore = (request, ms) => Number.isFinite(request?.auth?.token?.auth_time) && request.auth.token.auth_time * 1000 < ms;
const isTeacherAskingWho = (name, request, state) => name === "resolveSignedInRole"
  && request?.auth?.token?.role === "teacher" && signedInBefore(request, state.closesAtMs);

const refusal = (sentence, state, now) => new HttpsError("unavailable", sentence, {
  reason: "maintenance", phase: state.phase, closesAtMs: state.closesAtMs, reopensAtMs: state.reopensAtMs, serverNowMs: now,
});

/** Throws for a callable that may not run now. Ask holdIsOn() first: off, this is never called. */
async function refuseWhileClosed(name, request) {
  if (ALWAYS_OPEN.includes(name)) return;
  const { PHASE, closedSentence, lastCallSentence } = await loadShared();
  const state = await maintenanceState();
  const now = clock();
  if (state.phase === PHASE.LAST_CALL) {
    if (Object.hasOwn(STARTS_SOMETHING, name)) throw refusal(lastCallSentence(STARTS_SOMETHING[name], state, now), state, now);
    return;
  }
  if (state.phase !== PHASE.CLOSED) return;
  if (request?.auth?.token?.rootAdmin === true || isTeacherAskingWho(name, request, state)) return;
  if (await isLetIn(callerUid(name, request))) return;
  throw refusal(closedSentence(state, now), state, now);
}

/**
 * For a Test whose clock is about to begin, or to go on after a pause: refused
 * in the last minutes before closing. `only(state)`: whether it matters for
 * this one, asked only in those minutes. Off: returns at once.
 */
async function refuseStartBeforeClosing(what, { only = null } = {}) {
  if (!holdIsOn()) return;
  const { PHASE, lastCallSentence } = await loadShared();
  const state = await maintenanceState();
  if (state.phase !== PHASE.LAST_CALL || (only && !await only(state))) return;
  throw refusal(lastCallSentence(what, state, clock()), state, clock());
}

/**
 * For resolveSignedInRole: true when this caller is only being told who they
 * are while MathMaster is closed, so nothing may be written for them. The
 * administrator and the made-up accounts sign in as on any day.
 */
async function onlyToldWhoTheyAre(request) {
  if (!holdIsOn()) return false;
  const { PHASE } = await loadShared();
  const state = await maintenanceState();
  return state.phase === PHASE.CLOSED && request?.auth?.token?.rootAdmin !== true && !(await isLetIn(request?.auth?.uid));
}

/** The refusal itself, for a handler that finds its caller may not go on. */
async function closedRefusal() {
  const { closedSentence } = await loadShared();
  const state = await maintenanceState();
  return refusal(closedSentence(state, clock()), state, clock());
}

/** Whether a scheduled job is to wait. It is logged as held; its next run after reopening does the work. */
async function jobIsHeld(name) {
  const { PHASE } = await loadShared();
  const state = await maintenanceState();
  if (state.phase !== PHASE.CLOSED) return false;
  logger.info(`${name}: held, MathMaster is closed for maintenance.`, { name, held: true, reopensAt: new Date(state.reopensAtMs).toISOString() });
  return true;
}

/** What the closed screen asks: where MathMaster stands, the server's time, and whether this caller is let in. */
async function maintenanceStatusFor(request) {
  const { PHASE } = await loadShared();
  const state = await maintenanceState();
  const closed = state.phase === PHASE.CLOSED;
  return { ...state, serverNowMs: clock(), letIn: !closed || request?.auth?.token?.rootAdmin === true || await isLetIn(request?.auth?.uid) };
}

/** TESTS ONLY: the switch, the clock and the reader, until the returned function is called. */
function standInMaintenanceForTest({ on = true, now = null, read = null } = {}) {
  const [clockBefore, readBefore] = [clock, readDocument];
  switchesForTest = { holdWhileClosed: on };
  if (now) clock = now;
  if (read) readDocument = read;
  flag.forget();
  access.forget();
  return () => {
    switchesForTest = null;
    clock = clockBefore;
    readDocument = readBefore;
    flag.forget();
    access.forget();
  };
}

module.exports = {
  ALWAYS_OPEN,
  FLAG_CACHE_MS,
  MAINTENANCE_SWITCHES,
  READ_WAIT_MS,
  STARTS_SOMETHING,
  closedRefusal,
  holdIsOn,
  jobIsHeld,
  maintenanceState,
  maintenanceStatusFor,
  onlyToldWhoTheyAre,
  refuseStartBeforeClosing,
  refuseWhileClosed,
  standInMaintenanceForTest,
};
