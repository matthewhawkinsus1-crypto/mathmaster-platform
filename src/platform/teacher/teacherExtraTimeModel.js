import {
  resolveStudentDeadlines,
  resolveStudentOverride,
} from '../../../functions/shared/studentAssignmentOverrides.mjs';
import { teacherExtensionProblem } from '../../../functions/shared/teacherExtension.mjs';

/*
 * "GIVE EXTRA TIME": ONE STUDENT, ONE ASSIGNMENT, A DATE THE TEACHER CHOSE.
 *
 * What the gradebook's student detail shows and checks before it asks the
 * server (setStudentAssignmentControls, `{ kind: 'teacherExtension',
 * lateDueAtMs }`): the student's current last day — the class's own cutoff,
 * an attendance extension, a Late Pass or earlier extra time, whichever is
 * latest, from the one resolver every reader uses — a sensible default, and
 * the server's own refusals (functions/shared/teacherExtension.mjs), so the
 * teacher hears them before saving. The server still decides. Pure: no Firestore, no clock.
 *
 * The teacher's assignment copy already carries the student's private
 * controls (teacherClassControls.js merges them into `studentOverrides`).
 */

const DAY_MS = 24 * 60 * 60 * 1000;
const MINUTE_MS = 60 * 1000;

/** The student's last day for credit now, in ms, or null when the assignment has no date. */
export const studentFinalCutoffMs = ({ assignment = null, studentId = null } = {}) => {
  if (!assignment || !studentId) return null;
  const override = resolveStudentOverride({ assignment, studentId });
  const cutoff = resolveStudentDeadlines({ assignment, override }).finalCloseAtMs;
  return Number.isFinite(cutoff) ? cutoff : null;
};

/** 24 hours past whichever is later, now or the current cutoff, to the minute. */
export const defaultExtraTimeUntilMs = ({ currentCutoffMs = null, nowMs }) => {
  const from = Number.isFinite(currentCutoffMs) ? Math.max(nowMs, currentCutoffMs) : nowMs;
  return Math.ceil((from + DAY_MS) / MINUTE_MS) * MINUTE_MS;
};

/** Why this date cannot be saved, in the teacher's words — the server's own rule — or null when it can. */
export const extraTimeProblem = ({ proposedMs, currentCutoffMs = null, nowMs }) => (
  teacherExtensionProblem({ proposedMs, currentCutoffMs, nowMs })?.message || null
);

const pad = (value) => String(value).padStart(2, '0');

/** A `<input type="datetime-local">` value for this instant, in the browser's time zone. */
export const localInputValue = (ms) => {
  if (!Number.isFinite(ms)) return '';
  const date = new Date(ms);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

/** The instant a `datetime-local` value names in the browser's time zone, or NaN. */
export const instantFromLocalInput = (value) => {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(String(value || '').trim());
  if (!match) return Number.NaN;
  const [, year, month, day, hour, minute] = match.map(Number);
  return new Date(year, month - 1, day, hour, minute).getTime();
};

/** "Thu, Dec 10, 3:30 PM": short enough for one line, with the weekday a student plans by. */
export const extraTimeWhen = (ms) => (Number.isFinite(ms)
  ? new Date(ms).toLocaleString(undefined, { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
  : 'no date');

/** The request the server takes. */
export const extraTimeRequest = ({ assignmentId, classId, studentId, lateDueAtMs }) => ({
  assignmentId,
  classId,
  studentIds: [studentId],
  change: { kind: 'teacherExtension', lateDueAtMs },
});
