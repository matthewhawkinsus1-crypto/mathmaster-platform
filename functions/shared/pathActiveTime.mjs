/*
 * ACTIVE TIME ON MY MATH PATH (the owner, 2026-12-11; F7 of
 * docs/plans/2026-12-11-my-path-journey.md). Counted the way assignment
 * sessions count it (src/app/student/useActiveTimeClock.js): a second counts
 * only while the tab is visible and there was input in the last two minutes.
 * The browser counts; the server bounds what it is told and keeps it on the
 * Path session (functions/lib/pathActiveTime.js holds the switch, off as
 * shipped). Pure: the browser and the server share it.
 *
 * What a browser could forge, and the bound: it can claim seconds it was not
 * working (a tab left open and nudged). It cannot claim more than the wall
 * clock allows: each answer adds at most the time since the session's last
 * counted answer (or its start), and never more than fifteen minutes. A
 * repeated submission adds nothing (the answer's own idempotency), and time
 * between sessions belongs to no session.
 */
export const PATH_ACTIVE_IDLE_MS = 120000;
export const PATH_ACTIVE_MAX_SECONDS_PER_ANSWER = 15 * 60;

/** Does this second count? The tab is visible and the student did something in the last two minutes. */
export const countsAsActiveSecond = ({ hidden = false, lastInputAt = null, now = Date.now() } = {}) => (
  !hidden && Number.isFinite(Number(lastInputAt)) && lastInputAt !== null && Number(now) - Number(lastInputAt) <= PATH_ACTIVE_IDLE_MS
);

/** The seconds the server keeps for one answer: what was reported, never past the wall clock since `since`, nor the cap. */
export const boundedActiveSeconds = ({ reported, since, now = Date.now(), max = PATH_ACTIVE_MAX_SECONDS_PER_ANSWER } = {}) => {
  const claimed = Math.floor(Number(reported));
  if (!Number.isFinite(claimed) || claimed <= 0) return 0;
  const elapsed = Math.floor((Number(now) - Number(since)) / 1000);
  if (!Number.isFinite(elapsed) || elapsed <= 0) return 0;
  return Math.min(claimed, elapsed, Math.max(0, Math.floor(Number(max) || 0)));
};

/** A week's active seconds: the sum over its sessions (completed or still open). */
export const weeklyActiveSeconds = (sessions = []) => (Array.isArray(sessions) ? sessions : [])
  .reduce((total, session) => total + (Number.isFinite(Number(session?.activeSeconds)) ? Math.max(0, Math.floor(Number(session.activeSeconds))) : 0), 0);
