/*
 * "YOUR SCHOOL": ITS FACTS AND COUNTS, AND NOTHING ELSE.
 *
 * The page answers "is MathMaster set up right for us?". What it is handed holds
 * names and emails (the list Classes & rosters reads); what it hands back holds
 * none: a count, a setting, or null for what nobody has recorded, which the page
 * says as "Not set yet". Pure.
 */
import { CLASS_PERIODS, normalizeSchedule, resolveScheduleDayType } from '../../../functions/shared/classSchedule.mjs';
import { classIdsOfStudent, teachersOfClass } from '../../../functions/shared/rosterMembership.mjs';
import { normalizeGradingPeriodSettings } from '../student/gradingPeriods.js';

const text = (value) => String(value ?? '').trim();
const list = (value) => (Array.isArray(value) ? value : []);

/** The counts, from listSignInAccess. An archived class and a teacher account that is off are not counted. */
export const schoolCounts = (access) => {
  const classes = list(access?.classes).filter((entry) => entry?.status !== 'archived');
  const students = list(access?.students);
  const used = new Set(students.flatMap(classIdsOfStudent));
  return {
    classes: classes.length,
    teachers: list(access?.teachers).filter((entry) => entry?.active !== false).length,
    students: students.length,
    classesWithoutTeacher: classes.filter((entry) => !teachersOfClass(entry).length).length,
    classesWithoutStudents: classes.filter((entry) => !used.has(text(entry?.classId))).length,
    studentsWithoutClass: students.filter((student) => !classIdsOfStudent(student).length).length,
  };
};

const minutesOf = (value) => {
  const [, hours, minutes] = /^(\d{1,2}):(\d{2})/.exec(text(value)) || [];
  return hours === undefined ? null : Number(hours) * 60 + Number(minutes);
};
const time = (minutes) => `${Math.floor(minutes / 60) % 12 || 12}:${String(minutes % 60).padStart(2, '0')} ${minutes < 720 ? 'AM' : 'PM'}`;

/** Today's bell schedule: what kind of day it is, and each period that meets, in order. */
export const todaysBells = ({ classSchedule, now, timeZone }) => {
  const schedule = normalizeSchedule(classSchedule);
  const { dayType, dateKey } = resolveScheduleDayType(schedule, now, timeZone);
  const special = schedule.modifiedSchedules?.[dateKey]?.periods;
  const weekday = new Date(`${dateKey}T00:00:00Z`).getUTCDay();
  // The same choice as functions/shared/classSchedule.mjs resolvePeriodWindow: today's own schedule, then the day's.
  const today = special || (dayType && schedule.daySchedules[dayType]?.periods) || (schedule.version < 2 && schedule.periods) || {};
  const periods = CLASS_PERIODS
    .map((period) => ({ period, from: minutesOf(today[period]?.start), to: minutesOf(today[period]?.end) }))
    .filter(({ period, from, to }) => today[period]?.enabled && from !== null && to > from)
    .sort((left, right) => left.from - right.from)
    .map(({ period, from, to }) => ({ period, start: time(from), end: time(to) }));
  const kind = special ? 'special' : dayType || (weekday === 0 || weekday === 6 ? 'weekend' : null);
  return { kind, periods };
};

/** Whether any period of an A day or a B day has its times. */
export const bellTimesSet = (classSchedule) => {
  const { daySchedules } = normalizeSchedule(classSchedule);
  return ['A', 'B'].some((day) => Object.values(daySchedules[day].periods).some((period) => period?.enabled && period.start && period.end));
};

/** The current marking period's name, or null. MathMaster keeps no dates for one. */
export const currentMarkingPeriodLabel = (settings) => {
  const { periods, currentPeriodId } = normalizeGradingPeriodSettings(settings || {});
  return periods.find((period) => period.id === currentPeriodId)?.label || null;
};

/** "Central Time (America/Chicago)". */
export const timeZoneLabel = (timeZone, now) => {
  const name = new Intl.DateTimeFormat('en-US', { timeZone, timeZoneName: 'longGeneric' }).formatToParts(now).find((part) => part.type === 'timeZoneName')?.value;
  return name ? `${name} (${timeZone})` : timeZone;
};

/** The screens the page's buttons open: a section of Administration, or a teacher's tab (app/routes/appUrl.js). */
export const SCHOOL_PLACES = Object.freeze({
  rosters: { label: 'Classes & rosters', section: 'classes' },
  accounts: { label: 'Accounts & sign-in', section: 'accounts' },
  bells: { label: 'Class & Bell Schedule', tab: 'classes' },
  grades: { label: 'Grades', tab: 'grades' },
});

const count = (number, one, many) => `${number} ${number === 1 ? one : many}`;

/** What is missing, a line each, with the screen that sets it. */
export const whatIsMissing = ({ counts, classSchedule, gradingPeriodSettings }) => [
  counts.classesWithoutTeacher && { id: 'teacher', text: `${count(counts.classesWithoutTeacher, 'class has', 'classes have')} no teacher.`, goTo: 'rosters' },
  counts.classesWithoutStudents && { id: 'empty', text: `${count(counts.classesWithoutStudents, 'class has', 'classes have')} no students.`, goTo: 'rosters' },
  counts.studentsWithoutClass && { id: 'unplaced', text: `${count(counts.studentsWithoutClass, 'student is', 'students are')} not in a class.`, goTo: 'rosters' },
  !bellTimesSet(classSchedule) && { id: 'bells', text: 'No bell times are set.', goTo: 'bells' },
  !currentMarkingPeriodLabel(gradingPeriodSettings) && { id: 'marking', text: 'No marking period is set.', goTo: 'grades' },
].filter(Boolean);
