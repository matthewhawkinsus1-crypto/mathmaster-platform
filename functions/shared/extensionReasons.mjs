/*
 * WHY A STUDENT'S DEADLINE MOVED, IN WORDS (owner 2026-11-30).
 *
 * "You were marked absent on Mon, Nov 16, so this assignment was extended by
 * 1 class meeting." One definition, read by the student's own screens (a family
 * looks at them too), the Academic Deep Dive and its print-out, so they can
 * never say different things about the same extension.
 *
 * The facts are the private grant records (assignmentPrivacy.mjs), which stay
 * staff-only under firestore.rules: a grant names the teacher who gave it.
 * A student gets their own through loadMyExtensionReasons, reduced here to
 * what is theirs: the days they were marked absent, how many class meetings
 * that added, and the dates. Never whether an absence was excused, never a
 * staff email, and never anyone else's record.
 *
 * Pure: no Firestore, no clock.
 */

import { zonedDateKey } from './instructionalCalendar.mjs';

const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const text = (value) => String(value ?? '').trim();
const plural = (count, one, many = `${one}s`) => `${count} ${count === 1 ? one : many}`;
const DATE_KEY = /^\d{4}-\d{2}-\d{2}$/;

const millis = (value) => {
  if (value === null || value === undefined || value === '') return null;
  const ms = typeof value === 'number' ? value : Date.parse(String(value));
  return Number.isFinite(ms) ? ms : null;
};
const count = (value) => (Number.isFinite(Number(value)) && value !== null && Number(value) > 0 ? Math.floor(Number(value)) : 0);

/** One stored grant, reduced to what may be shown to the student it belongs to. */
export const extensionReasonFromGrant = (grant) => {
  if (!isObject(grant)) return null;
  const assignmentId = text(grant.assignmentId);
  if (!assignmentId) return null;
  return {
    assignmentId,
    absenceDates: [...new Set((Array.isArray(grant.sourceAbsenceDates) ? grant.sourceAbsenceDates : []).map(text).filter((key) => DATE_KEY.test(key)))].sort(),
    meetings: count(grant.meetingsGranted),
    finalAtMs: millis(grant.lateDueAt),
    grantedAtMs: millis(grant.grantedAtMs),
  };
};

const REPEATED_FIELDS = ['studentId', 'assignmentId', 'lateDueAt', 'dateKey', 'meetingsGranted', 'meetingsRequested', 'resolved'];
const REPEATED_LISTS = ['sourceAbsenceDates', 'undetermined'];
const sortedText = (value) => JSON.stringify((Array.isArray(value) ? value : []).map(text).sort());

/**
 * `grant` says nothing `earlier` did not: the same student and assignment, last
 * day, amount and absence days. When it was saved, by whom and the cutoff it
 * found are not part of what it says. A teacher's review that shortened one is
 * always its own record.
 *
 * One absence read from TEAMS saved its extension twice (2026-12-01): the
 * server no longer stores a repeat, and the Deep Dive shows those once.
 */
export const repeatsExtensionGrant = (earlier, grant) => (
  isObject(earlier) && isObject(grant)
  && Boolean(text(grant.assignmentId)) && Boolean(text(grant.lateDueAt))
  && earlier.shortenedAfterReview !== true && grant.shortenedAfterReview !== true
  && REPEATED_FIELDS.every((field) => (earlier[field] ?? null) === (grant[field] ?? null))
  && REPEATED_LISTS.every((field) => sortedText(earlier[field]) === sortedText(grant[field]))
);

/**
 * The extension that stands on each assignment: the newest grant. One that a
 * teacher's review took back to no meetings is no longer an extension, and is
 * left out rather than shown as one.
 */
export const extensionReasonsByAssignment = (grants = []) => {
  const newest = new Map();
  (Array.isArray(grants) ? grants : []).map(extensionReasonFromGrant).filter(Boolean).forEach((reason) => {
    const held = newest.get(reason.assignmentId);
    if (!held || (reason.grantedAtMs ?? 0) >= (held.grantedAtMs ?? 0)) newest.set(reason.assignmentId, reason);
  });
  return Object.fromEntries([...newest].filter(([, reason]) => reason.meetings > 0 || reason.absenceDates.length > 0));
};

const DAY = { weekday: 'short', month: 'short', day: 'numeric' };
// A date key is a calendar day, not an instant: read at UTC noon, shown in UTC.
const dayOfKey = (key) => new Date(`${key}T12:00:00Z`).toLocaleDateString('en-US', { ...DAY, timeZone: 'UTC' });
const dayOfInstant = (ms, timeZone) => dayOfKey(zonedDateKey(ms, timeZone));
const listed = (items) => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')}${items.length > 2 ? ',' : ''} and ${items[items.length - 1]}`);

/** "Mon, Nov 16 and Wed, Nov 18" */
export const absenceDatesText = (reason) => listed((reason?.absenceDates || []).map(dayOfKey));

/** "2 class meetings" */
export const extensionAmountText = (reason) => (count(reason?.meetings) ? plural(count(reason.meetings), 'class meeting') : '');

/**
 * The sentences a screen shows.
 *   who       'you' (the student's screens) or 'student' (staff)
 *   classFinalAtMs  the class's own last day, to say what it was before
 * { why, when, text }: the reason, the date, and both together.
 */
export const describeExtensionReason = (reason, { who = 'you', classFinalAtMs = null, timeZone = null } = {}) => {
  if (!isObject(reason)) return null;
  const amount = extensionAmountText(reason);
  const days = absenceDatesText(reason);
  const subject = who === 'you' ? 'You were' : 'Marked';
  const by = amount ? ` by ${amount}` : '';
  const why = days
    ? `${subject}${who === 'you' ? ' marked' : ''} absent on ${days}, so this assignment was extended${by}.`
    : `This assignment was extended${by}.`;
  const finalAtMs = millis(reason.finalAtMs);
  const before = millis(classFinalAtMs);
  const when = finalAtMs === null ? '' : `${who === 'you' ? 'Your last day' : 'Last day'} to turn it in: ${dayOfInstant(finalAtMs, timeZone)}${before !== null && zonedDateKey(before, timeZone) !== zonedDateKey(finalAtMs, timeZone) ? ` (it was ${dayOfInstant(before, timeZone)})` : ''}.`;
  return { why, when, text: [why, when].filter(Boolean).join(' ') };
};
