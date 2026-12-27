/*
 * POINTS OFF FOR LATE DAYS (docs/plans/teacher-settings-design.md, part 4;
 * teacher settings, step 4; the owner's T5 to T8, Q577 to Q580).
 *
 * DECIDED ONCE, WHEN THE ANSWER IS MARKED, AND STORED WITH THE QUESTION:
 *
 *   record.latePoints = { days, keeps, floor }
 *     days    how many days late the answer was
 *     keeps   the percent of its credit a late answer keeps
 *     floor   the percent the question had already earned: never lowered
 *
 * Every grade then reads the record alone (attemptPolicy.mjs creditAfterLate),
 * so nothing done to the lesson, the class or the switch later moves it.
 *
 * ONLY A LATE ANSWER, AND NEVER ONE THAT WAS GIVEN TIME. The days are counted
 * from the last moment the student was on time: the due date, moved by an
 * accommodation's extra time, an absence or teacher's extension, or a Late
 * Pass. An answer taken after the student's own final close was let in by the
 * teacher, and costs nothing. Warm-Ups and exit ticket belong to one class
 * meeting, and a lesson with a Test keeps its own rules: none of them lose
 * late points.
 *
 * A DAY is a date on the school's wall clock after the one it was due on: work
 * handed in later on the due date itself is 0 days late. A day school is closed
 * for a holiday, a break or a staff day is never counted, whichever days the
 * teacher counts.
 *
 * Pure: no Firebase, no clock.
 */
import { getQuestionCredit } from './attemptPolicy.mjs';
import { zonedDateKey } from './instructionalCalendar.mjs';
import { lessonRulesFor } from './lessonRules.mjs';
import { schoolYearClosedDateKeys } from './schoolYearCalendar.mjs';
import { resolveStudentDeadlines, resolveStudentOverride } from './studentAssignmentOverrides.mjs';
import { SUPPORT_DEADLINE_TIME_ZONE, withStudentSupportDates } from './supportDeadline.mjs';
import { latePointsOn } from './teachingSettingsSwitch.mjs';

/** The sections a late answer can lose points in. */
export const LATE_POINTS_ROLES = Object.freeze(['classwork', 'practice', 'quiz']);
const CLOSED_DATE_KEYS = schoolYearClosedDateKeys();
const DAY_MS = 86_400_000;
/** No late window is longer; it only bounds the count. */
const MOST_DAYS = 400;

/** How many days late, from the last moment on time to the answer. */
export const lateDaysBetween = (onTimeUntilMs, answeredAtMs, { counted = 'school', timeZone = SUPPORT_DEADLINE_TIME_ZONE } = {}) => {
  if (!(answeredAtMs > onTimeUntilMs)) return 0;
  const last = Date.parse(`${zonedDateKey(answeredAtMs, timeZone)}T00:00:00Z`);
  let day = Date.parse(`${zonedDateKey(onTimeUntilMs, timeZone)}T00:00:00Z`) + DAY_MS;
  let days = 0;
  for (let step = 0; day <= last && step < MOST_DAYS; step += 1, day += DAY_MS) {
    const at = new Date(day);
    const weekend = at.getUTCDay() === 0 || at.getUTCDay() === 6;
    if (!CLOSED_DATE_KEYS.has(at.toISOString().slice(0, 10)) && !(weekend && counted === 'school')) days += 1;
  }
  return days;
};

/** The share of its credit, in percent, an answer this many days late keeps. */
export const shareKept = ({ latePointsEachDay, lateLowestCredit }, days) => Math.max(lateLowestCredit, 100 - latePointsEachDay * days, 0);

/**
 * Where a Late Pass says how far its full credit goes (latePassChoices.mjs):
 * to the end of its window in the sections it was used for, and as before it in
 * the others. Any other extension counts to its own end.
 */
const latePassOnTimeUntil = ({ marker, role, extensionMs }) => {
  if (!marker?.onTimeUntil || extensionMs === null || Date.parse(marker.lateDueAt) !== extensionMs) return extensionMs;
  const until = Date.parse((marker.opens || []).includes(role) ? marker.onTimeUntil : marker.onTimeBefore);
  return Number.isFinite(until) ? until : null;
};

/** When this student was last on time, and when the lesson closes for them. */
export const onTimeUntil = ({ assignment, studentId, profile = null, privateOverride = undefined, role = null }) => {
  const view = profile ? withStudentSupportDates(assignment, studentId, profile) : assignment;
  const override = resolveStudentOverride({ assignment: view, studentId, privateOverride });
  const { dueAtMs, extensionFinalAtMs, finalCloseAtMs } = resolveStudentDeadlines({ assignment: view, override, timeZone: SUPPORT_DEADLINE_TIME_ZONE });
  const extended = latePassOnTimeUntil({ marker: privateOverride?.latePass, role, extensionMs: extensionFinalAtMs });
  return { untilMs: dueAtMs === null ? null : Math.max(dueAtMs, extended ?? dueAtMs), finalCloseAtMs };
};

/**
 * What one answer loses, or null. `previous` is the question's record before
 * this answer; `answeredAtMs` the student's own time, held to the server's clock.
 */
export const latePointsForAnswer = ({ assignment, role, classId, studentId, profile, privateOverride, previous, answeredAtMs }) => {
  if (!latePointsOn() || !LATE_POINTS_ROLES.includes(role)) return null;
  const rules = lessonRulesFor(assignment, classId);
  if (!rules.latePointsEachDay) return null;
  const { untilMs, finalCloseAtMs } = onTimeUntil({ assignment, studentId, profile, privateOverride, role });
  if (untilMs === null || (finalCloseAtMs !== null && answeredAtMs > finalCloseAtMs)) return null;
  const days = lateDaysBetween(untilMs, answeredAtMs, { counted: rules.lateDaysCounted });
  if (!days) return null;
  return { days, keeps: shareKept(rules, days), floor: Math.round(getQuestionCredit(previous) * 10_000) / 100 };
};

/** A marked record with what it loses for being late; the same record when it loses nothing and never did. */
export const withLatePoints = (record, answer) => {
  const latePoints = latePointsForAnswer(answer);
  if (latePoints) return { ...record, latePoints };
  if (!record?.latePoints) return record;
  const { latePoints: _paid, ...rest } = record;
  return rest;
};

/**
 * TIME GIVEN AFTERWARDS. An absence recorded, or an extension or a Late Pass
 * given, after a late answer was marked: the questions whose answer that time
 * now covers. The caller takes `latePoints` off them. Nothing is ever added.
 */
export const latePointsCoveredBy = (tracker, untilMs) => Object.entries(tracker || {})
  .filter(([, record]) => record?.latePoints && Date.parse(record.lastAttemptAt || record.academicOccurredAt || '') <= untilMs)
  .map(([index]) => index);
