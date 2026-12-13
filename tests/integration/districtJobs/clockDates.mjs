/*
 * THE DATES A JOB WORKS OUT FROM ITS OWN CLOCK, PINNED AS DISTANCES (the lead, 2026-12-13).
 *
 * A pinned query that holds a calendar date the job computed from "now" is right only on the day it
 * was pinned: prunePlatformHealth's cutoffs failed the day after. So, before the pins are compared,
 * each such date is written as its distance from the run's own day, counted the way the job counts:
 *
 *   prunePlatformHealth: day < utcDayKey(now - retention days) (functions/lib/platformHealth.js prune;
 *     crashReport.mjs CRASH_REPORT_LIMITS: daily 30, reporters 2). UTC days:   <utcDay-30>, <utcDay-2>.
 *   publishWeeklyPathGrades: studentSupportEvents dateKey EQUAL each day of the week that most
 *     recently closed (closedWeekKeyFor on the class's week start, Monday for the world's classes;
 *     weeklyPathCompletion.mjs weekDateKeys). From the Monday of the run's week in America/Chicago
 *     (weeklyPathGrade.mjs weekKeyFor):                                       <weekStart-7> .. <weekStart-1>.
 *
 * Only these fields of these collections are rewritten, and only a whole "YYYY-MM-DD" value: a date that
 * is not worked out from the clock (seed data, a fixed key) stays literal, and a pinned query keeps its
 * collection, fields, operators, order and limit exactly. Pure: the run's instant is passed in.
 */
import { weekKeyFor } from '../../../functions/shared/weeklyPathGrade.mjs';

const DAY = 24 * 60 * 60 * 1000;

/** The collections and fields whose date a job computes from its clock, and the day it counts from. */
export const CLOCK_DATE_FIELDS = Object.freeze([
  { collection: 'platformHealthDaily', field: 'day', from: 'utcDay' },
  { collection: 'platformHealthReporters', field: 'day', from: 'utcDay' },
  { collection: 'studentSupportEvents', field: 'dateKey', from: 'weekStart' },
]);

/** The days distances are counted from, for a run at `nowMs`. */
export const clockBases = (nowMs) => {
  if (!Number.isFinite(nowMs)) throw new Error('clockBases: the run\'s instant is required');
  return {
    utcDay: new Date(nowMs).toISOString().slice(0, 10),
    weekStart: weekKeyFor(nowMs, 1),
  };
};

const dayNumber = (dateKey) => Math.round(Date.parse(`${dateKey}T00:00:00Z`) / DAY);
const distance = (base, dateKey) => {
  const days = dayNumber(dateKey) - dayNumber(base);
  return days === 0 ? '' : days > 0 ? `+${days}` : `${days}`;
};
const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * One recorded query shape (districtJobs.test.mjs queryShape) with each clock-computed date as its
 * distance, e.g. 'platformHealthDaily where day LESS_THAN "2026-11-12" limit 300', run on 2026-12-12
 * (UTC), becomes 'platformHealthDaily where day LESS_THAN <utcDay-30> limit 300'.
 */
export const datesAsDistances = (query, nowMs) => {
  const text = String(query);
  const collection = text.split(' ')[0];
  const bases = clockBases(nowMs);
  return CLOCK_DATE_FIELDS
    .filter((rule) => rule.collection === collection)
    .reduce((shape, rule) => shape.replace(
      new RegExp(`(where ${escape(rule.field)} [A-Z_]+ )"(\\d{4}-\\d{2}-\\d{2})"`, 'g'),
      (whole, head, dateKey) => `${head}<${rule.from}${distance(bases[rule.from], dateKey)}>`,
    ), text);
};
