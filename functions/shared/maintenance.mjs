/*
 * CLOSING MATHMASTER FOR MAINTENANCE: what the flag says, and nothing else
 * (docs/plans/2026-12-28-maintenance-mode.md; the owner's answers Q661 to
 * Q669). Pure: no database, no clock of its own. The server
 * (functions/lib/maintenance.js), the closed screen and the operator's tool
 * all ask this file, so they cannot disagree.
 *
 * THE FLAG is one record, platformFlags/maintenance. Any signed-in browser may
 * read it, so it never holds a name, an account or a reason. It is written by
 * the server's own credentials only:
 *
 *   closed      true
 *   kind        'release' or 'data'
 *   noticeFrom  when the notice goes up
 *   closesAt    when MathMaster closes
 *   reopensAt   the time people are told
 *   setAt       when this closing was set
 *   confirmedAt when the tool looked for the last time, in the last 15 minutes before closing, and found nobody in a Test
 *
 * It fails open. Closed only when every one of these holds: `closed` is really
 * true, the kind is known, all four times are database times (never a text or
 * a number), and they are in order and within the limit. So a mistyped record,
 * a missing one, or a date a year away leaves MathMaster open. So does a closing
 * nobody looked at again just before it: without confirmedAt the notice goes up,
 * the time passes, and nothing closes.
 *
 *   release   reopens by itself at reopensAt, at most 4 hours after closing.
 *   data      (a purge, a restore, a labelling) stays closed past reopensAt
 *             until it is opened, and opens by itself 12 hours after closing.
 */

export const MAINTENANCE_FLAG_PATH = 'platformFlags/maintenance';
/** The made-up accounts let in while closed. No browser may read it. */
export const MAINTENANCE_ACCESS_PATH = 'platformSettings/maintenanceAccess';
export const MAX_LET_IN = 10;

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
export const MAINTENANCE_KINDS = Object.freeze({ RELEASE: 'release', DATA: 'data' });
export const LONGEST_CLOSING_MS = Object.freeze({ release: 4 * HOUR, data: 12 * HOUR });
/** For this long before closing, no new Test and no new Live Challenge starts. */
export const LAST_CALL_MS = 15 * MINUTE;

export const PHASE = Object.freeze({ OPEN: 'open', ANNOUNCED: 'announced', LAST_CALL: 'last-call', CLOSED: 'closed' });
const OPEN = Object.freeze({ phase: PHASE.OPEN, closesAtMs: null, reopensAtMs: null, opensByItselfAtMs: null, kind: null, overdue: false });

/** A database time in milliseconds, or null for anything else (a text, a number, a Date). */
export const databaseTimeMs = (value) => {
  if (!value || typeof value !== 'object' || typeof value.toMillis !== 'function') return null;
  try {
    const ms = value.toMillis();
    return Number.isFinite(ms) ? ms : null;
  } catch {
    return null;
  }
};

/** Why the flag's record does not describe a closing; [] when it does. */
export const maintenanceFlagProblems = (data) => {
  if (!data || typeof data !== 'object') return ['There is no record.'];
  const problems = [];
  if (data.closed !== true) problems.push('`closed` is not true.');
  if (!Object.values(MAINTENANCE_KINDS).includes(data.kind)) problems.push('`kind` is not "release" or "data".');
  const [notice, closes, reopens, set] = ['noticeFrom', 'closesAt', 'reopensAt', 'setAt'].map((name) => {
    const ms = databaseTimeMs(data[name]);
    if (ms === null) problems.push(`\`${name}\` is not a date and time.`);
    return ms;
  });
  if (problems.length) return problems;
  if (set > closes || notice > closes) problems.push('It closes before it was set or announced.');
  if (reopens <= closes) problems.push('It reopens before it closes.');
  if (reopens - closes > LONGEST_CLOSING_MS[data.kind]) problems.push(`It is closed for longer than ${LONGEST_CLOSING_MS[data.kind] / HOUR} hours.`);
  return problems;
};

/** Whether the last look was made in the last 15 minutes before closing: nothing timed can start after it. */
export const isConfirmed = (data) => {
  const [confirmed, closes] = [databaseTimeMs(data?.confirmedAt), databaseTimeMs(data?.closesAt)];
  return confirmed !== null && closes !== null && confirmed >= closes - LAST_CALL_MS && confirmed <= closes;
};

/** Where MathMaster stands at `nowMs`, by the server's clock. */
export const maintenanceStateOf = (data, nowMs) => {
  const now = Number(nowMs);
  if (!Number.isFinite(now) || maintenanceFlagProblems(data).length) return OPEN;
  const closesAtMs = databaseTimeMs(data.closesAt);
  const reopensAtMs = databaseTimeMs(data.reopensAt);
  const opensByItselfAtMs = data.kind === MAINTENANCE_KINDS.DATA ? closesAtMs + LONGEST_CLOSING_MS.data : reopensAtMs;
  if (now >= opensByItselfAtMs || now < databaseTimeMs(data.noticeFrom)) return OPEN;
  if (now >= closesAtMs && !isConfirmed(data)) return OPEN;
  const phase = now >= closesAtMs ? PHASE.CLOSED : now >= closesAtMs - LAST_CALL_MS ? PHASE.LAST_CALL : PHASE.ANNOUNCED;
  return { phase, closesAtMs, reopensAtMs, opensByItselfAtMs, kind: data.kind, overdue: now >= reopensAtMs };
};

/**
 * Which record to believe after a new read. A database restore can put back
 * the record of an older closing, whose time is over, and so open MathMaster
 * halfway through. While a closing is running, a record set before it is not
 * believed. A record that is gone, or says closed: false with this closing's
 * own time, is: that is how MathMaster is opened by hand.
 */
export const believedFlag = (known, read, nowMs) => {
  if (!read || !known || maintenanceStateOf(known, nowMs).phase === PHASE.OPEN) return read ?? null;
  const readSet = databaseTimeMs(read.setAt);
  return readSet !== null && readSet < databaseTimeMs(known.setAt) ? known : read;
};

/** "12:30 AM", or "12:30 AM on Tuesday, January 12" when that is another day than `nowMs`. */
export const clockText = (ms, nowMs, timeZone = 'America/Chicago') => {
  const time = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone }).format(ms).replace(/\u202f/g, ' ');
  const day = (value) => new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric', timeZone }).format(value);
  return day(ms) === day(nowMs) ? time : `${time} on ${day(ms)}`;
};

/** The sentence a refused request gets. It promises nothing about work on the device: only a screen that keeps it may. */
export const closedSentence = (state, nowMs, timeZone) => (state.overdue
  ? 'MathMaster is closed for an update, and it is taking longer than planned. Please try again later. Nothing was changed.'
  : `MathMaster is closed for an update. It should be back by ${clockText(state.reopensAtMs, nowMs, timeZone)}. Nothing was changed.`);

/** The sentence for a Test or a Live Challenge that may not start this close to the closing. */
export const lastCallSentence = (what, state, nowMs, timeZone) => `MathMaster closes for an update at ${clockText(state.closesAtMs, nowMs, timeZone)}, so ${what} cannot start now. It should be back by ${clockText(state.reopensAtMs, nowMs, timeZone)}.`;
