/*
 * A GOOGLE CLASSROOM TOPIC NAMED FOR A SCHOOL WEEK (classroom faults, CF3;
 * docs/plans/2026-12-18-five-classroom-faults.md, fault 5; the owner's
 * choices of 2026-12-18).
 *
 * The name is the school week's Monday to Friday, with an en dash, no year,
 * and the month on both ends only when the week crosses one:
 *
 *   Week of Nov 16 – 20
 *   Week of Nov 30 – Dec 4
 *   Week of Dec 28 – Jan 1
 *
 * A Saturday or a Sunday belongs to the week that has just ended (a week is
 * Monday to Sunday; only its school days are named). The day is read in the
 * district's time zone, never the device's: a Sunday 11 pm release is Sunday
 * to the class.
 *
 * Shared by the teacher's browser (classroomTopicNaming.js, which names the
 * topic a publish asks for) and the server (functions/lib/classroom.js
 * ensureTopic, which finds or creates it), so the two agree on which existing
 * topic is "this week".
 *
 * THE SAME WEEK UNDER ITS OLD NAME. Until now a week was named for its Monday
 * alone ("Week of Nov 16"). A course that already has that topic must not get
 * a second one for the same week, so classroomTopicMatching finds the
 * existing topic under either spelling, with or without a " • Module …" tail
 * (the "By week and module" style). The exact name always wins; the other
 * spelling is used only when no topic has the exact name. A name that is not
 * a week name matches exactly as before, ignoring case and surrounding space.
 */

import { zonedParts } from './instructionalCalendar.mjs';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAY_MS = 24 * 60 * 60 * 1000;

/** The Monday and Friday (UTC calendar dates) of the school week holding `value` (a Date, millis or ISO text), read in `timeZone`. */
export const schoolWeekDays = (value, timeZone) => {
  const parts = zonedParts(typeof value === 'string' ? new Date(value) : value, timeZone);
  if (!parts) return null;
  // Calendar arithmetic only, in UTC, so no zone or daylight-saving change can shift a day.
  const day = Date.UTC(parts.year, parts.month - 1, parts.day);
  const monday = new Date(day - ((parts.weekday + 6) % 7) * DAY_MS);
  return { monday, friday: new Date(monday.getTime() + 4 * DAY_MS) };
};

/** "Week of Nov 16 – 20" (or "Week of Nov 30 – Dec 4") for any moment in that week, or '' for no date. */
export const schoolWeekTopicName = (value, timeZone) => {
  const week = schoolWeekDays(value, timeZone);
  if (!week) return '';
  const { monday, friday } = week;
  const start = `${MONTHS[monday.getUTCMonth()]} ${monday.getUTCDate()}`;
  const end = friday.getUTCMonth() === monday.getUTCMonth() ? `${friday.getUTCDate()}` : `${MONTHS[friday.getUTCMonth()]} ${friday.getUTCDate()}`;
  return `Week of ${start} – ${end}`;
};

const clean = (name) => String(name ?? '').trim();

// "Week of Nov 16", then an optional " – 20" or " – Dec 4", then the rest
// (" • Module 2 • Topic 2", or nothing).
const WEEK_NAME = /^week of ([a-z]{3}) (\d{1,2})(?: – (?:[a-z]{3} )?\d{1,2})?((?: • .*)?)$/;

/**
 * What a topic name is the same week as: for a week name, its Monday and the
 * rest of the name with the end day taken out ("week of nov 16 • module 2");
 * for any other name, the name itself. Case and surrounding space ignored.
 */
export const classroomTopicWeekKey = (name) => {
  const text = clean(name).toLowerCase();
  const week = WEEK_NAME.exec(text);
  return week ? `week of ${week[1]} ${week[2]}${week[3]}` : text;
};

/**
 * The existing topic a publish asking for `name` files into: the one with
 * exactly that name (case and surrounding space ignored), else, for a week
 * name, the same week under its other spelling; else none (null), and the
 * caller creates it.
 */
export const classroomTopicMatching = (topics, name) => {
  const wanted = clean(name).toLowerCase();
  if (!wanted || !Array.isArray(topics)) return null;
  const exact = topics.find((topic) => clean(topic?.name).toLowerCase() === wanted);
  if (exact) return exact;
  if (!WEEK_NAME.test(wanted)) return null;
  const key = classroomTopicWeekKey(wanted);
  return topics.find((topic) => classroomTopicWeekKey(topic?.name) === key) || null;
};
