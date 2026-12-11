// tests/integration/support/schoolDay.mjs: a suite that says "today" runs
// inside one school day, by waiting on the real clock rather than faking it.
// Proven here at fixed instants (the function is given its "now").

import test from 'node:test';
import assert from 'node:assert/strict';

import { msUntilOneSchoolDay } from '../integration/support/schoolDay.mjs';
import { zonedDateKey } from '../../functions/shared/instructionalCalendar.mjs';

const CHICAGO = 'America/Chicago';
const FIVE_MINUTES = 5 * 60_000;
// 2026-12-11 00:00 in Chicago (CST, UTC-6) is 06:00 UTC.
const MIDNIGHT = Date.parse('2026-12-11T06:00:00.000Z');

test('a run that fits in the school day waits for nothing', () => {
  assert.equal(msUntilOneSchoolDay({ nowMs: Date.parse('2026-12-10T18:00:00.000Z'), runMs: FIVE_MINUTES, timeZone: CHICAGO }), 0, 'noon in Chicago');
  assert.equal(msUntilOneSchoolDay({ nowMs: MIDNIGHT, runMs: FIVE_MINUTES, timeZone: CHICAGO }), 0, 'just past midnight');
  assert.equal(msUntilOneSchoolDay({ nowMs: MIDNIGHT - FIVE_MINUTES - 1, runMs: FIVE_MINUTES, timeZone: CHICAGO }), 0, 'ends just before midnight');
});

test('a run that would cross midnight waits until just past it, and then fits', () => {
  for (const before of [1, 1_000, 59_000, 60_000, 4 * 60_000, FIVE_MINUTES]) {
    const nowMs = MIDNIGHT - before;
    const waitMs = msUntilOneSchoolDay({ nowMs, runMs: FIVE_MINUTES, timeZone: CHICAGO });
    assert.ok(waitMs >= before && waitMs <= before + 2_000, `${before} ms before midnight: waits ${waitMs} ms`);
    const start = nowMs + waitMs;
    assert.equal(zonedDateKey(start, CHICAGO), '2026-12-11', 'it starts on the new day');
    assert.equal(zonedDateKey(start + FIVE_MINUTES, CHICAGO), '2026-12-11', 'and ends on it');
  }
});

test('the school day is the Chicago day, not UTC\'s, in summer and winter', () => {
  // 05:00 UTC is midnight in Chicago in summer (CDT, UTC-5); UTC's midnight is mid-evening there.
  const summerMidnight = Date.parse('2026-07-01T05:00:00.000Z');
  assert.ok(msUntilOneSchoolDay({ nowMs: summerMidnight - 30_000, runMs: 60_000, timeZone: CHICAGO }) >= 30_000);
  assert.equal(msUntilOneSchoolDay({ nowMs: Date.parse('2026-12-10T23:59:30.000Z'), runMs: 60_000, timeZone: CHICAGO }), 0, "UTC's midnight is not the school's");
});

test('a run that needs the day to have begun waits past its first minutes', () => {
  // A "today" period of 00:00-00:01 that must already have met: 60 s into the day.
  const waitMs = msUntilOneSchoolDay({ nowMs: MIDNIGHT + 10_000, runMs: 60_000, sinceMs: 60_000, timeZone: CHICAGO });
  assert.ok(waitMs >= 50_000 && waitMs <= 52_000, `10 s past midnight: waits ${waitMs} ms`);
  assert.equal(msUntilOneSchoolDay({ nowMs: MIDNIGHT + 61_000, runMs: 60_000, sinceMs: 60_000, timeZone: CHICAGO }), 0, 'a minute in: no wait');
  const late = msUntilOneSchoolDay({ nowMs: MIDNIGHT - 30_000, runMs: 60_000, sinceMs: 60_000, timeZone: CHICAGO });
  assert.ok(late >= 90_000 && late <= 92_000, `30 s before midnight: waits past midnight and the new day's first minute (${late} ms)`);
  assert.throws(() => msUntilOneSchoolDay({ nowMs: MIDNIGHT, runMs: 86_400_000, timeZone: CHICAGO }), /fit in one day/);
});
