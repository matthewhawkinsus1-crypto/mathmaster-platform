import { formatStudentName } from '../studentName.js';
import { LIVE_FLAGS, LIVE_SEVERITY } from '../../livePresence.js';
import { LIVE_ATTENDANCE_EVENT_KIND } from './liveAttendanceEventKind.js';

export { LIVE_ATTENDANCE_EVENT_KIND };

export const LIVE_ATTENDANCE_MARK = Object.freeze({
  PRESENT: 'present',
  ABSENT: 'absent',
  LATE: 'late',
});

const ABSENT_MARKS = new Set(['absent', 'excused', 'unexcused']);
const clean = (value) => String(value ?? '').trim();

const toMillis = (value) => {
  if (!value) return null;
  if (typeof value === 'number') return value;
  if (typeof value?.toMillis === 'function') return value.toMillis();
  if (typeof value?.seconds === 'number') return value.seconds * 1000;
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? null : parsed;
};

export const localAttendanceDateKey = (value = Date.now()) => {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (number) => String(number).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

export const normalizeLiveAttendance = (value) => {
  if (typeof value === 'string') return { mark: clean(value).toLowerCase(), arrivedAt: null, markedAt: null };
  return {
    mark: clean(value?.mark || value?.status).toLowerCase(),
    arrivedAt: toMillis(value?.arrivedAt || value?.arrivalAt),
    markedAt: toMillis(value?.markedAt || value?.createdAt),
  };
};

export const attendanceIsAbsent = (value) => ABSENT_MARKS.has(normalizeLiveAttendance(value).mark);

const eventTime = (event) => (
  toMillis(event?.evidence?.markedAt)
  ?? toMillis(event?.createdAt)
  ?? toMillis(event?.createdAtServer)
  ?? 0
);

const eventMatchesClass = (event, classId, classPeriod) => {
  if (classId) return String(event?.classId || '') === String(classId);
  if (classPeriod) return String(event?.classPeriod || '') === String(classPeriod);
  return true;
};

/**
 * Rebuild today's attendance from the append-only teacher support history.
 * The newest teacher action wins for a student, while the older marks stay in
 * the audit trail. This is intentionally not inferred from app presence.
 */
export const attendanceByStudentForDay = ({
  supportEvents = [],
  classId = null,
  classPeriod = null,
  dateKey = localAttendanceDateKey(),
} = {}) => {
  const latest = new Map();

  (Array.isArray(supportEvents) ? supportEvents : [])
    .filter((event) => event?.kind === LIVE_ATTENDANCE_EVENT_KIND)
    .filter((event) => clean(event?.evidence?.dateKey) === clean(dateKey))
    .filter((event) => eventMatchesClass(event, classId, classPeriod))
    .forEach((event) => {
      const studentId = clean(event?.studentId);
      const mark = clean(event?.evidence?.attendanceMark).toLowerCase();
      if (!studentId || !mark) return;
      const markedAt = eventTime(event);
      const current = latest.get(studentId);
      if (current && current.markedAt > markedAt) return;
      latest.set(studentId, {
        mark,
        arrivedAt: toMillis(event?.evidence?.arrivedAt),
        markedAt,
      });
    });

  return Object.fromEntries(latest.entries());
};

export const buildLiveAttendanceEvent = ({
  student = null,
  mark,
  classId = null,
  classPeriod = null,
  nowValue = Date.now(),
  dateKey = localAttendanceDateKey(nowValue),
} = {}) => {
  const studentId = clean(student?.id || student?.studentId);
  const normalizedMark = clean(mark).toLowerCase();
  if (!studentId) throw new Error('Live attendance needs a student id.');
  if (!Object.values(LIVE_ATTENDANCE_MARK).includes(normalizedMark)) {
    throw new Error(`Unsupported live attendance mark: ${normalizedMark || 'blank'}`);
  }

  // The student's name or null — never the id. Readers resolve a null name
  // by studentId against the roster at display time.
  const studentName = formatStudentName(student, { lastFirst: false, fallbackToNeutral: false }) || null;
  const resolvedPeriod = clean(classPeriod || student?.classPeriod || student?.profile?.classPeriod) || null;
  const label = normalizedMark === LIVE_ATTENDANCE_MARK.ABSENT
    ? 'Absent'
    : normalizedMark === LIVE_ATTENDANCE_MARK.LATE ? 'Late' : 'Present';
  const arrivedAt = normalizedMark === LIVE_ATTENDANCE_MARK.ABSENT ? null : Number(nowValue);

  return {
    kind: LIVE_ATTENDANCE_EVENT_KIND,
    stage: 'teacherConfirmed',
    studentId,
    studentName,
    classId: clean(classId) || null,
    classPeriod: resolvedPeriod,
    assignmentId: null,
    assignmentTitle: null,
    source: 'liveAttendance',
    summary: `${label} for ${dateKey}.`,
    // Top-level, alongside evidence.dateKey: Attendance History queries a
    // whole class/date directly (studentSupportStore.js's
    // subscribeAttendanceForClassDate) rather than relying on the
    // teacher-wide bounded recent-event feed, and Firestore range/equality
    // queries need a real indexed top-level field, not a nested one.
    dateKey,
    evidence: {
      dateKey,
      attendanceMark: normalizedMark,
      arrivedAt,
      markedAt: Number(nowValue),
    },
  };
};

export default attendanceByStudentForDay;

/*
 * THE MORNING AFTER A LESSON.
 *
 * A live record is deleted when a student leaves the lesson, but not when a
 * laptop is closed on it. So the next day Home drew yesterday's lesson on the
 * tile, "Disconnected", and called every student somebody to go and see, while
 * the same page said the class had no active assignments.
 *
 *   liveToday            a record last heard from before today is not today's
 *   calmWhenNothingOpen  when the class has nothing it can open, a student with
 *                        nothing open is not late: "No assignment open", no
 *                        alarm, no advice about their device. The same with no
 *                        class in session, lessons open or not: "Not in a lesson"
 *
 * They live here because both Homes already fetch this file: a file of their own cost
 * the first load more, and livePresence.js is on every student's page.
 */
/** Local midnight: the same number all day, so a memo keyed on it is not rebuilt by the clock. */
export const startOfDay = (nowValue) => new Date(nowValue).setHours(0, 0, 0, 0);

export const liveToday = (live, dayStartMs) => (live && (toMillis(live.updatedAt) ?? dayStartMs) >= dayStartMs ? live : null);

/** `summary` is summarizeLiveClass's answer (livePresence.js); returned as it came unless nothing is open. */
export const calmWhenNothingOpen = (summary, nothingOpen) => { // true, 'test' while the class sits one, or 'between' with no class in session
  if (!nothingOpen) return summary;
  // In a Test, one who worked and then left a lesson (leftTheLesson.js) may be testing too.
  const idle = (row) => row.flags.includes(LIVE_FLAGS.NOT_STARTED) || (row.leftLesson && nothingOpen === 'test');
  const rows = [
    ...summary.rows.filter((row) => !idle(row)),
    ...summary.rows.filter(idle).map((row) => ({ ...row, flags: [], severity: LIVE_SEVERITY.OK, headline: nothingOpen === true ? 'No assignment open' : 'Not in a lesson', nothingOpen: true })),
  ];
  return { ...summary, rows, counts: { ...summary.counts, needsAttention: rows.filter((row) => row.severity === LIVE_SEVERITY.ALERT).length } };
};

/*
 * ONE COUNT OF THE ROOM. The classic Live Class and the new Home count a live row by this one rule: by a
 * rule each, one class at one minute read "4 working, 22 need a look" and "3 working, 23 need you". It is
 * here for the reason above. `row` is summarizeLiveClass's, calmed if nothing is open.
 */
/** Until then after the bell, "not started" is counted and nobody is late. */
export const NOT_STARTED_GRACE_MS = 5 * 60 * 1000;

export const liveRowGroup = ({ flags, severity, leftLesson, nothingOpen }, inGrace) => {
  const has = (flag) => flags.includes(LIVE_FLAGS[flag]);
  const excused = has('NOT_STARTED') && inGrace; // at the bell nobody is late to start
  return has('HELP_REQUESTED') || has('STUCK') || (!excused && severity === LIVE_SEVERITY.ALERT) ? 'needsYou'
    : has('NOT_STARTED') ? 'notStarted'
      // Worked in this class and left the lesson, or nothing for the class to open: neither working nor not started.
      : leftLesson || nothingOpen ? 'all' : 'working';
};

const inFirstMinutes = (period, now) => period && now >= period.start && now - period.start < NOT_STARTED_GRACE_MS;

/** The live room's cards by the same rule: in the first minutes, whoever is only not started yet has a calm one. Counted before this, not after. */
export const settleRows = (rows, period, now) => (inFirstMinutes(period, now)
  ? rows.map((row) => (liveRowGroup(row, true) === 'notStarted' ? { ...row, flags: [], severity: LIVE_SEVERITY.OK, settling: true } : row))
  : rows);

/** The classic Live Class's two numbers. `period` is the class's bell times today, or null: with no bell, "not started" always needs a look. */
export const liveRoomCounts = (rows, period, now) => {
  const inGrace = inFirstMinutes(period, now);
  const count = (group) => rows.filter((row) => liveRowGroup(row, inGrace) === group).length;
  return { working: count('working'), needsYou: count('needsYou') };
};

/*
 * WHILE THE CLASS SITS A TEST. A student in a Test sends no live record, so Home called every
 * one of them late. When it is a Test's own class time now, this is the line Home says instead.
 * `assignments` are those open to the class; `period` is its bell times today ({ start, end }, or
 * null). Undefined when the teacher set no time, or "always open": Home cannot tell then.
 *
 * It says again, in short, what functions/shared/testCycleAvailability.mjs decides (that file
 * costs both Homes' first load over 1 KB); testInClassTiles.test.mjs holds the two equal. A past
 * day the teacher counted by hand (`held`) is not read here: it is not now.
 *
 * One difference, on purpose: times the teacher typed count only when they open and close on one
 * day. The server allows 21 days, and every lesson in them would read as if nobody were late.
 */
export const testOpenLine = (assignments, classId, period, now) => assignments.filter(({ assessmentPolicy, testAvailability: set }) => (
  assessmentPolicy?.mode === 'testCycle' && set?.policy !== 'alwaysOpen'
  && Array.from(set?.classWindows?.[classId] || []).some((day) => (day?.mode === 'custom'
    ? day.opensAt <= now && now < day.closesAt && localAttendanceDateKey(day.opensAt) === localAttendanceDateKey(day.closesAt)
    : period && day?.dateKey === localAttendanceDateKey(now) && period.start <= now && now < Math.max(period.end, day.closesAtOverride || 0)))
)).map(({ title }) => `${title} is open. Home cannot see who is testing. Open the Test to see each student.`)[0];
