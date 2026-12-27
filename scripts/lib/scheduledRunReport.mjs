// The last night's scheduled jobs, one line each, from the records
// functions/lib/scheduledRunRecord.js writes. Pure: nothing is read here.
// tests/platform/scheduledRunRecord.test.mjs holds the table below equal to
// the jobs the code deploys, with their schedules.

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
export const NIGHT_HOURS = 26;
export const WEEK_HOURS = 8 * 24;
/** Below this share of the runs its schedule gives, a job ran too few times. */
export const ENOUGH = 0.9;
/** A daily or weekly job is not called missing until it is this late. */
export const GRACE_MINUTES = 15;
/** A repeating job that went longer than this many intervals without starting ran too few times. */
export const GAP_INTERVALS = 3;
/** The platform's limit for a function that sets none. */
const DEFAULT_TIMEOUT = 60;
const CHICAGO = 'America/Chicago';

/**
 * Each job: its schedule, time zone and time limit as deployed, the runs that
 * schedule gives in `hours`, and how far back to look for them. A daytime job's
 * runs are those of one day.
 */
const job = (schedule, runs, { timeZone = null, timeoutSeconds = DEFAULT_TIMEOUT, hours = 24 } = {}) => Object.freeze({ schedule, timeZone, timeoutSeconds, runs, hours });
const nightly = (schedule, timeoutSeconds) => job(schedule, 1, { timeZone: CHICAGO, timeoutSeconds, hours: NIGHT_HOURS });
export const SCHEDULED_JOBS = Object.freeze({
  closeOverdueLiveChallengeRounds: job('every 1 minutes', 1440, { timeoutSeconds: 300 }),
  deleteExpiredStudentSpotlightFrames: job('every 5 minutes', 288),
  drainClassroomPushQueue: job('every 1 minutes', 1440, { timeoutSeconds: 120 }),
  expireAskTeacherQuestions: nightly('17 3 * * *', 300),
  expireStaleStudentPresence: job('every 5 minutes', 288),
  finalizeAbandonedSecureExams: job('every 5 minutes', 288, { timeoutSeconds: 300 }),
  finalizeStudentResponseCheckpoints: job('every 1 minutes', 1440, { timeZone: CHICAGO }),
  finishAccessMoves: job('every 5 minutes', 288, { timeoutSeconds: 540 }),
  prunePlatformHealth: nightly('41 3 * * *', 120),
  publishTeamsSyncTargetsOnSchedule: job('every 30 minutes from 06:00 to 22:00', 33, { timeZone: CHICAGO, timeoutSeconds: 300 }),
  publishWeeklyPathGrades: job('0 7 * * 1', 1, { timeZone: CHICAGO, timeoutSeconds: 540, hours: WEEK_HOURS }),
  purgeExpiredLessonImports: nightly('17 3 * * *', 300),
  queueClassroomGradeCheckpoints: job('every 5 minutes', 288),
  queueClassroomSectionGradeCheckpoints: job('every 5 minutes', 288, { timeoutSeconds: 300 }),
  reduceStudentAnswerHistory: nightly('23 4 * * *', 300),
  retryLiveChallengeAchievementJobs: job('every 15 minutes', 96),
  submitDisciplineFormsOnSchedule: job('every 10 minutes from 07:00 to 18:00', 67, { timeZone: CHICAGO, timeoutSeconds: 300 }),
});

/** The job that runs once for the platform, as the program's own district's pass only. */
export const PLATFORM_JOBS = Object.freeze(['prunePlatformHealth']);

const millis = (value) => (typeof value?.toMillis === 'function' ? value.toMillis() : Number(value));

/* ---- schedules, in their own time zone ---- */

const clockIn = (ms, timeZone) => {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', {
    timeZone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit',
  }).formatToParts(new Date(ms)).map((part) => [part.type, Number(part.value)]));
  return Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second);
};
/** The moment the zone's clock reads `wall` (a date and time written as if it were UTC). */
const momentOf = (wall, timeZone) => {
  const offset = (ms) => clockIn(ms, timeZone) - ms;
  const first = wall - offset(wall);
  return wall - offset(first);
};
/** Midnight, as a wall date, `back` days before the zone's day at `ms`. */
const dayBefore = (ms, timeZone, back) => Math.floor(clockIn(ms, timeZone) / (24 * HOUR)) * 24 * HOUR - back * 24 * HOUR;

/** The last time a daily or weekly schedule ('M H * * D') came due at or before `ms`. */
export const lastDueAt = (schedule, timeZone, ms) => {
  const [minute, hour, , , weekday] = schedule.split(' ');
  for (let back = 0; back <= 8; back += 1) {
    const day = dayBefore(ms, timeZone, back);
    if (weekday !== '*' && new Date(day).getUTCDay() !== Number(weekday) % 7) continue;
    const due = momentOf(day + Number(hour) * HOUR + Number(minute) * MINUTE, timeZone);
    if (due <= ms) return due;
  }
  return null;
};

const REPEATING = /^every (\d+) minutes(?: from (\d\d):(\d\d) to (\d\d):(\d\d))?$/;

/**
 * The longest a repeating job went without starting between `since` and
 * `nowMs`, inside the hours its schedule covers. `starts` are sorted.
 */
const longestGap = ({ schedule, timeZone }, starts, since, nowMs) => {
  const [, , fromHour, fromMinute, toHour, toMinute] = schedule.match(REPEATING);
  const spans = fromHour === undefined ? [[since, nowMs]] : [2, 1, 0].map((back) => {
    const day = dayBefore(nowMs, timeZone, back);
    const at = (hour, minute) => momentOf(day + Number(hour) * HOUR + Number(minute) * MINUTE, timeZone);
    return [Math.max(since, at(fromHour, fromMinute)), Math.min(nowMs, at(toHour, toMinute))];
  }).filter(([from, to]) => to > from);
  let longest = 0;
  for (const [from, to] of spans) {
    let last = from;
    for (const start of [...starts.filter((value) => value >= from && value <= to), to]) {
      longest = Math.max(longest, start - last);
      last = start;
    }
  }
  return longest;
};

/** What went wrong with one run, or '' when nothing did. */
const troubleWith = (record, timeoutSeconds, nowMs) => {
  if (['failed', 'partial', 'refused'].includes(record.outcome)) return record.outcome;
  if (record.outcome === 'started') return nowMs - millis(record.startedAt) > timeoutSeconds * 1000 + MINUTE ? 'started and did not finish' : '';
  return record.durationMs > timeoutSeconds * 1000 ? 'ran past its limit' : '';
};

const gapText = (ms) => {
  const minutes = Math.round(ms / MINUTE);
  return minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)} h ${minutes % 60} min`;
};

/**
 * One row per job for one district. `records` are the stored records (any
 * district's; others are ignored). Status, the worst that applies:
 *   MISSING  no run in the job's window: a daily or weekly job's, since it
 *            last came due (GRACE_MINUTES late before that counts)
 *   FAILED   a run failed, was refused, counted something failed or refused,
 *            ran past its time limit, or started and did not finish
 *   TOO FEW  fewer than ENOUGH of the runs the schedule gives, or a repeating
 *            job went GAP_INTERVALS intervals without starting
 *   OK
 */
export const scheduledRunRows = ({ records, district, nowMs, jobs = SCHEDULED_JOBS }) => Object.entries(jobs).map(([name, entry]) => {
  const { schedule, timeZone, timeoutSeconds, runs, hours } = entry;
  const interval = Number(schedule.match(REPEATING)?.[1] ?? 0) * MINUTE;
  const since = nowMs - hours * HOUR;
  const found = records.filter((record) => record.job === name && record.district === district && millis(record.startedAt) >= since && millis(record.startedAt) <= nowMs);
  const troubled = found.map((record) => ({ record, trouble: troubleWith(record, timeoutSeconds, nowMs) })).filter(({ trouble }) => trouble);
  const counts = {};
  for (const record of found) {
    for (const [count, value] of Object.entries(record.counts ?? {})) counts[count] = (counts[count] ?? 0) + value;
  }
  // A daily or weekly job: has it run since it last came due?
  const due = interval ? null : lastDueAt(schedule, timeZone, nowMs - GRACE_MINUTES * MINUTE);
  const ranSinceDue = interval ? found.length > 0 : found.some((record) => millis(record.startedAt) >= due);
  const gap = interval && found.length ? longestGap(entry, found.map((record) => millis(record.startedAt)).sort((a, b) => a - b), since, nowMs) : 0;
  const stopped = gap > GAP_INTERVALS * interval;
  const status = !ranSinceDue ? 'MISSING' : troubled.length ? 'FAILED' : found.length < Math.floor(runs * ENOUGH) || stopped ? 'TOO FEW' : 'OK';
  return {
    job: name,
    status,
    ran: found.length,
    expected: runs,
    bad: troubled.length,
    off: found.filter((record) => record.outcome === 'off').length,
    gap: stopped ? gapText(gap) : '',
    errors: [...new Set(troubled.map(({ record }) => record.errorCode).filter(Boolean))],
    reasons: [...new Set(troubled.map(({ trouble }) => trouble).filter((trouble) => trouble.includes(' ')))],
    counts,
  };
});

export const scheduledRunText = (district, rows) => {
  const width = Math.max(...rows.map((row) => row.job.length));
  const lines = rows.map((row) => [
    row.status.padEnd(8),
    row.job.padEnd(width),
    `${row.ran}/${row.expected}`.padStart(10),
    [
      row.bad ? `${row.bad} bad run${row.bad === 1 ? '' : 's'}` : '',
      row.reasons.join(', '),
      row.errors.length ? `errors: ${row.errors.join(', ')}` : '',
      row.gap ? `no run for ${row.gap}` : '',
      row.off ? `${row.off} with the feature off` : '',
      Object.entries(row.counts).filter(([, value]) => value).map(([name, value]) => `${name} ${value}`).join(', '),
    ].filter(Boolean).join('; '),
  ].join('  ').trimEnd());
  const named = (status) => rows.filter((row) => row.status === status).map((row) => row.job);
  const verdict = ['MISSING', 'FAILED', 'TOO FEW'].map((status) => [status, named(status)]).filter(([, found]) => found.length)
    .map(([status, found]) => `${status}: ${found.join(', ')}`);
  return [`Scheduled jobs, ${district}`, ...lines, ...(verdict.length ? verdict : ['Every job ran enough times and none failed.']), ''].join('\n');
};
