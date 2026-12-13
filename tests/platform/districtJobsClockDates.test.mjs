/*
 * The district jobs' pins hold clock-computed dates as distances (tests/integration/districtJobs/clockDates.mjs;
 * the lead, 2026-12-13). This shows the pins hold on any day without faking a clock: for several different
 * "today"s, the dates the jobs really compute (with their own functions, from that instant) come out as
 * the same pinned distances. And a date not worked out from the clock stays literal.
 */
import test from 'node:test';
import assert from 'node:assert/strict';

import { CRASH_REPORT_LIMITS, utcDayKey } from '../../functions/shared/crashReport.mjs';
import { closedWeekKeyFor } from '../../functions/shared/weeklyPathGrade.mjs';
import { weekDateKeys } from '../../functions/shared/weeklyPathCompletion.mjs';
import { clockBases, datesAsDistances } from '../integration/districtJobs/clockDates.mjs';

const DAY = 24 * 60 * 60 * 1000;
const TODAYS = {
  // The day the pins were written (a Saturday), and the run that failed after midnight UTC.
  'Saturday 2026-12-12, noon in Texas': Date.parse('2026-12-12T18:00:00Z'),
  'Sunday 2026-12-13, 00:15 UTC (still Saturday in Texas)': Date.parse('2026-12-13T00:15:00Z'),
  // A Monday, across a month, a year and daylight saving.
  'Monday 2027-03-15, 08:00 in Texas (after the clocks change)': Date.parse('2027-03-15T13:00:00Z'),
  'Sunday 2027-01-03, 23:30 in Texas (Monday in UTC)': Date.parse('2027-01-04T05:30:00Z'),
  'Thursday 2027-07-01, 06:00 UTC': Date.parse('2027-07-01T06:00:00Z'),
};

// What prunePlatformHealth asks (functions/lib/platformHealth.js prune), and what publishWeeklyPathGrades asks
// for the attendance of the week that most recently closed, computed by the jobs' own functions.
const pruneQueries = (nowMs) => [
  `platformHealthDaily where day LESS_THAN "${utcDayKey(nowMs - CRASH_REPORT_LIMITS.dailyRetentionDays * DAY)}" limit 300`,
  `platformHealthReporters where day LESS_THAN "${utcDayKey(nowMs - CRASH_REPORT_LIMITS.reporterRetentionDays * DAY)}" limit 300`,
];
const attendanceQueries = (nowMs) => weekDateKeys(closedWeekKeyFor(nowMs, 1))
  .map((dateKey) => `studentSupportEvents where classId EQUAL "{p}-class" where dateKey EQUAL "${dateKey}"`);

const PINNED = [
  'platformHealthDaily where day LESS_THAN <utcDay-30> limit 300',
  'platformHealthReporters where day LESS_THAN <utcDay-2> limit 300',
  ...[7, 6, 5, 4, 3, 2, 1].map((back) => `studentSupportEvents where classId EQUAL "{p}-class" where dateKey EQUAL <weekStart-${back}>`),
];

test('on every one of several days, the jobs\' own dates come out as the same pinned distances', () => {
  const seen = new Set();
  for (const [day, nowMs] of Object.entries(TODAYS)) {
    const asked = [...pruneQueries(nowMs), ...attendanceQueries(nowMs)];
    seen.add(asked.join('|'));
    assert.deepEqual(asked.map((query) => datesAsDistances(query, nowMs)), PINNED, day);
  }
  assert.equal(seen.size, Object.keys(TODAYS).length, 'the calendar dates differ on each day: the case is real');
});

test('the days counted from are the job\'s own: the UTC day for the prune, the Monday of the Texas week for the publish', () => {
  const nowMs = TODAYS['Sunday 2026-12-13, 00:15 UTC (still Saturday in Texas)'];
  assert.deepEqual(clockBases(nowMs), { utcDay: '2026-12-13', weekStart: '2026-12-07' });
  const sundayNight = TODAYS['Sunday 2027-01-03, 23:30 in Texas (Monday in UTC)'];
  assert.deepEqual(clockBases(sundayNight), { utcDay: '2027-01-04', weekStart: '2026-12-28' });
});

test('a cutoff one day or one week off does not match the pin', () => {
  const nowMs = TODAYS['Saturday 2026-12-12, noon in Texas'];
  const oneDayMore = `platformHealthDaily where day LESS_THAN "${utcDayKey(nowMs - 31 * DAY)}" limit 300`;
  assert.notEqual(datesAsDistances(oneDayMore, nowMs), PINNED[0]);
  const weekBefore = weekDateKeys(closedWeekKeyFor(nowMs - 7 * DAY, 1))
    .map((dateKey) => datesAsDistances(`studentSupportEvents where classId EQUAL "{p}-class" where dateKey EQUAL "${dateKey}"`, nowMs));
  assert.notDeepEqual(weekBefore, PINNED.slice(2));
  assert.equal(weekBefore[0], 'studentSupportEvents where classId EQUAL "{p}-class" where dateKey EQUAL <weekStart-14>');
});

test('a date not worked out from the clock stays literal, and nothing else in a query changes', () => {
  const nowMs = TODAYS['Saturday 2026-12-12, noon in Texas'];
  for (const query of [
    'disciplineIncidents where dateKey EQUAL "2026-12-11"',
    'studentSupportEvents where classId EQUAL "2026-12-11"',
    'platformHealthDaily where schema EQUAL "2026-12-11"',
    'platformHealthDaily where day LESS_THAN <time> limit 300',
    'platformHealthDailyArchive where day LESS_THAN "2026-11-12" limit 300',
  ]) assert.equal(datesAsDistances(query, nowMs), query);
  assert.equal(datesAsDistances('platformHealthDaily where day LESS_THAN "2026-12-12" limit 300', nowMs), 'platformHealthDaily where day LESS_THAN <utcDay> limit 300');
  assert.equal(datesAsDistances('platformHealthDaily where day GREATER_THAN "2026-12-14" limit 9', nowMs), 'platformHealthDaily where day GREATER_THAN <utcDay+2> limit 9');
  assert.throws(() => datesAsDistances('platformHealthDaily where day LESS_THAN "2026-11-12"', undefined), /instant is required/);
});
