// The last night's scheduled jobs, one line each, from the records
// functions/lib/scheduledRunRecord.js writes. Pure: nothing is read here.
// tests/platform/scheduledRunRecord.test.mjs holds the table below equal to
// the jobs the code deploys, with their schedules.

const HOUR = 60 * 60 * 1000;
export const NIGHT_HOURS = 26;
export const WEEK_HOURS = 8 * 24;
/** Below this share of the runs its schedule gives, a job ran too few times. */
export const ENOUGH = 0.9;

/**
 * Each job: its schedule as deployed, the runs that schedule gives in `hours`,
 * and how far back to look for them. A daytime job's runs are those of one day.
 */
export const SCHEDULED_JOBS = Object.freeze({
  closeOverdueLiveChallengeRounds: { schedule: 'every 1 minutes', runs: 1440, hours: 24 },
  deleteExpiredStudentSpotlightFrames: { schedule: 'every 5 minutes', runs: 288, hours: 24 },
  drainClassroomPushQueue: { schedule: 'every 1 minutes', runs: 1440, hours: 24 },
  expireAskTeacherQuestions: { schedule: '17 3 * * *', runs: 1, hours: NIGHT_HOURS },
  expireStaleStudentPresence: { schedule: 'every 5 minutes', runs: 288, hours: 24 },
  finalizeAbandonedSecureExams: { schedule: 'every 5 minutes', runs: 288, hours: 24 },
  finalizeStudentResponseCheckpoints: { schedule: 'every 1 minutes', runs: 1440, hours: 24 },
  finishAccessMoves: { schedule: 'every 5 minutes', runs: 288, hours: 24 },
  prunePlatformHealth: { schedule: '41 3 * * *', runs: 1, hours: NIGHT_HOURS },
  publishTeamsSyncTargetsOnSchedule: { schedule: 'every 30 minutes from 06:00 to 22:00', runs: 33, hours: 24 },
  publishWeeklyPathGrades: { schedule: '0 7 * * 1', runs: 1, hours: WEEK_HOURS },
  purgeExpiredLessonImports: { schedule: '17 3 * * *', runs: 1, hours: NIGHT_HOURS },
  queueClassroomGradeCheckpoints: { schedule: 'every 5 minutes', runs: 288, hours: 24 },
  queueClassroomSectionGradeCheckpoints: { schedule: 'every 5 minutes', runs: 288, hours: 24 },
  reduceStudentAnswerHistory: { schedule: '23 4 * * *', runs: 1, hours: NIGHT_HOURS },
  retryLiveChallengeAchievementJobs: { schedule: 'every 15 minutes', runs: 96, hours: 24 },
  submitDisciplineFormsOnSchedule: { schedule: 'every 10 minutes from 07:00 to 18:00', runs: 67, hours: 24 },
});

/** The job that runs once for the platform, as the program's own district's pass only. */
export const PLATFORM_JOBS = Object.freeze(['prunePlatformHealth']);

const millis = (value) => (typeof value?.toMillis === 'function' ? value.toMillis() : Number(value));

/**
 * One row per job for one district. `records` are the stored records (any
 * district's; others are ignored). Status, the worst that applies:
 *   MISSING  no record in the job's window
 *   FAILED   a run failed, was refused, or counted something failed or refused
 *   TOO FEW  fewer than ENOUGH of the runs the schedule gives
 *   OK
 */
export const scheduledRunRows = ({ records, district, nowMs, jobs = SCHEDULED_JOBS }) => Object.entries(jobs).map(([job, { runs, hours }]) => {
  const since = nowMs - hours * HOUR;
  const found = records.filter((record) => record.job === job && record.district === district && millis(record.startedAt) >= since && millis(record.startedAt) <= nowMs);
  const bad = found.filter((record) => ['failed', 'partial', 'refused'].includes(record.outcome));
  const counts = {};
  for (const record of found) {
    for (const [name, value] of Object.entries(record.counts ?? {})) counts[name] = (counts[name] ?? 0) + value;
  }
  const status = !found.length ? 'MISSING' : bad.length ? 'FAILED' : found.length < Math.floor(runs * ENOUGH) ? 'TOO FEW' : 'OK';
  return {
    job,
    status,
    ran: found.length,
    expected: runs,
    bad: bad.length,
    off: found.filter((record) => record.outcome === 'off').length,
    errors: [...new Set(bad.map((record) => record.errorCode).filter(Boolean))],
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
      row.errors.length ? `errors: ${row.errors.join(', ')}` : '',
      row.off ? `${row.off} with the feature off` : '',
      Object.entries(row.counts).filter(([, value]) => value).map(([name, value]) => `${name} ${value}`).join(', '),
    ].filter(Boolean).join('; '),
  ].join('  ').trimEnd());
  const named = (status) => rows.filter((row) => row.status === status).map((row) => row.job);
  const verdict = ['MISSING', 'FAILED', 'TOO FEW'].map((status) => [status, named(status)]).filter(([, found]) => found.length)
    .map(([status, found]) => `${status}: ${found.join(', ')}`);
  return [`Scheduled jobs, ${district}`, ...lines, ...(verdict.length ? verdict : ['Every job ran enough times and none failed.']), ''].join('\n');
};
