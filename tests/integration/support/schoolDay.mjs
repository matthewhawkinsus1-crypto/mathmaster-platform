/*
 * ONE SCHOOL DAY FOR A SUITE THAT SAYS "TODAY" (the lead, 2026-12-11).
 *
 * A suite that seeds a bell schedule for today, sets a Test day of today, or
 * queues today's messages, while the server reads the real clock, assumes the
 * whole run falls on one school day (America/Chicago). A run that begins in
 * the last minutes of that day breaks the assumption. CI on UTC reaches
 * Chicago's midnight at 06:00 (05:00 in summer). Past midnight the server's
 * "today" is no longer the suite's, and a period that ends at 23:59 has already
 * closed in the day's last minute.
 *
 * The clock is never faked: a fake Date.now breaks gRPC deadlines
 * (tests/platform/integrationClockFakes.test.mjs). Instead the suite waits, on
 * the real clock, until a run of its length fits inside one school day.
 */
import { setTimeout as sleep } from 'node:timers/promises';
import { SCHOOL_TIME_ZONE } from '../../../functions/shared/sectionDeadline.mjs';
import { zonedDateKey } from '../../../functions/shared/instructionalCalendar.mjs';

/**
 * How long a run that starts at `nowMs` and lasts `runMs` must wait so that it
 * falls inside one school day, and at least `sinceMs` into it (a suite whose
 * "today" period of 00:00-00:01 must already have met says 60 s): 0 when it
 * already does, else until `sinceMs` past the midnight in the way. `stepMs` is
 * the precision of the answer. `sinceMs + runMs` must be under a day.
 */
export const msUntilOneSchoolDay = ({ nowMs, runMs, sinceMs = 0, timeZone = SCHOOL_TIME_ZONE, stepMs = 1_000 }) => {
  if (!(sinceMs + runMs < 86_400_000)) throw new Error('A run and its margin must fit in one day.');
  const from = nowMs - sinceMs;
  const first = zonedDateKey(from, timeZone);
  if (zonedDateKey(nowMs + runMs, timeZone) === first) return 0;
  // The day turns somewhere in (from, nowMs + runMs]: find the first step past it.
  let low = 0;
  let high = sinceMs + runMs;
  while (high - low > stepMs) {
    const middle = Math.floor((low + high) / 2);
    if (zonedDateKey(from + middle, timeZone) === first) low = middle; else high = middle;
  }
  // From there, the new day's first `sinceMs`, then the run.
  return Math.max(0, from + high + sinceMs + stepMs - nowMs);
};

/** Waits, on the real clock, until a run of `runMs` fits inside one school day, `sinceMs` into it. Resolves to how long it waited. */
export const withinOneSchoolDay = async (runMs, { sinceMs = 0, timeZone = SCHOOL_TIME_ZONE } = {}) => {
  const waitMs = msUntilOneSchoolDay({ nowMs: Date.now(), runMs, sinceMs, timeZone });
  if (waitMs > 0) {
    console.log(`Waiting ${Math.ceil(waitMs / 1000)} s for the school day to turn over (${timeZone}): this suite's "today" must be one day.`);
    await sleep(waitMs);
  }
  return waitMs;
};
