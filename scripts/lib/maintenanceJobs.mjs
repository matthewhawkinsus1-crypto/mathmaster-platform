// WHICH SCHEDULED JOBS A CLOSING SKIPS, BY NAME, for scripts/maintenance-mode.mjs
// (docs/plans/2026-12-28-maintenance-mode.md, section 6). Pure: it reads nothing.
//
// While MathMaster is closed every job waits (functions/lib/maintenance.js jobIsHeld): its run ends at once. One that
// runs every few minutes does the work at its next run. One with a set time of day has no next run until tomorrow, or
// next week: those are what a person must be told.
//
// tests/platform/maintenanceJobs.test.mjs holds this list to the deployed functions, so a new job must be added here.
import { isConfirmed, databaseTimeMs, maintenanceFlagProblems, MAINTENANCE_KINDS, LONGEST_CLOSING_MS } from '../../functions/shared/maintenance.mjs';
import { schoolTimeMs, schoolTimeText } from './maintenanceMode.mjs';

const often = (schedule) => Object.freeze({ schedule, after: null });
const NEXT_NIGHT = 'It does this night\'s work with the next night\'s.';
const nightly = (schedule) => Object.freeze({ schedule, after: NEXT_NIGHT });

/** Every scheduled job: its deployed schedule, and what follows when its set time was missed (null: it runs all the time). */
export const JOB_SCHEDULES = Object.freeze({
  finalizeStudentResponseCheckpoints: often('every 1 minutes'),
  closeOverdueLiveChallengeRounds: often('every 1 minutes'),
  drainClassroomPushQueue: often('every 1 minutes'),
  finishAccessMoves: often('every 5 minutes'),
  queueClassroomGradeCheckpoints: often('every 5 minutes'),
  queueClassroomSectionGradeCheckpoints: often('every 5 minutes'),
  expireStaleStudentPresence: often('every 5 minutes'),
  deleteExpiredStudentSpotlightFrames: often('every 5 minutes'),
  finalizeAbandonedSecureExams: often('every 5 minutes'),
  submitDisciplineFormsOnSchedule: often('every 10 minutes from 07:00 to 18:00'),
  retryLiveChallengeAchievementJobs: often('every 15 minutes'),
  publishTeamsSyncTargetsOnSchedule: often('every 30 minutes from 06:00 to 22:00'),
  expireAskTeacherQuestions: nightly('17 3 * * *'),
  prunePlatformHealth: nightly('41 3 * * *'),
  purgeExpiredLessonImports: nightly('17 3 * * *'),
  reduceStudentAnswerHistory: nightly('23 4 * * *'),
  publishWeeklyPathGrades: Object.freeze({ schedule: '0 7 * * 1', after: 'IT DOES NOT RUN AGAIN THIS WEEK. Weekly Path grades must be sent by hand, class by class, before this week ends.' }),
});

const DAY_MS = 24 * 60 * 60 * 1000;
/** A schedule with a set time: "minute hour * * day-of-week or *". */
const setTime = (schedule) => {
  const found = /^(\d{1,2}) (\d{1,2}) \* \* (\*|[0-6])$/.exec(schedule);
  return found && { time: `${found[2].padStart(2, '0')}:${found[1].padStart(2, '0')}`, weekday: found[3] === '*' ? null : Number(found[3]) };
};

/** The jobs whose set time is in [fromMs, toMs), by time and then name: { name, atMs, after }. */
export const jobsSkipped = ({ fromMs, toMs }) => {
  const skipped = [];
  // From the day before, so that no zone or change of clock leaves a day out.
  for (let day = fromMs - DAY_MS; day < toMs + DAY_MS; day += DAY_MS) {
    const dateKey = schoolTimeText(day).slice(0, 10);
    const weekday = new Date(`${dateKey}T12:00:00Z`).getUTCDay();
    for (const [name, job] of Object.entries(JOB_SCHEDULES)) {
      const set = setTime(job.schedule);
      if (!set || (set.weekday !== null && set.weekday !== weekday)) continue;
      const atMs = schoolTimeMs(`${dateKey} ${set.time}`);
      if (atMs !== null && atMs >= fromMs && atMs < toMs && !skipped.some((entry) => entry.name === name && entry.atMs === atMs)) skipped.push({ name, atMs, after: job.after });
    }
  }
  return skipped.sort((a, b) => a.name.localeCompare(b.name)).sort((a, b) => a.atMs - b.atMs);
};

/** From when to when the record's closing has really been closed by `nowMs`; null when it never was. */
export const closedSpan = (data, nowMs) => {
  if (maintenanceFlagProblems(data).length || !isConfirmed(data)) return null;
  const fromMs = databaseTimeMs(data.closesAt);
  if (nowMs <= fromMs) return null;
  const lastMs = data.kind === MAINTENANCE_KINDS.DATA ? fromMs + LONGEST_CLOSING_MS.data : databaseTimeMs(data.reopensAt);
  return { fromMs, toMs: Math.min(nowMs, lastMs) };
};

/** What the tool says about the jobs of a closing from `fromMs` to `toMs`. */
export const jobLines = (span) => {
  const all = Object.keys(JOB_SCHEDULES).length;
  const skipped = jobsSkipped(span);
  if (!skipped.length) return [`No daily or weekly job falls inside. All ${all} jobs go on by themselves at their next time after opening.`];
  return [
    ...skipped.map(({ name, atMs, after }) => `SKIPPED: ${name}, at ${schoolTimeText(atMs)}. ${after}`),
    `The other ${all - new Set(skipped.map(({ name }) => name)).size} jobs go on by themselves at their next time after opening.`,
  ];
};
