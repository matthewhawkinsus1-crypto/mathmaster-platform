// A CLOSED WEEK IS GRADED AS OF ONE MOMENT, THE SAME EVERYWHERE (the owner, 2026-12-11; F5 of
// docs/plans/2026-12-11-my-path-journey.md). The moment: the student's publish, else the Monday job's scheduled
// time for the week (07:00 Monday in Texas), never later than now. The publisher, the student's history and the
// teacher's table all grade as of it, so work finished after it moves no number in one place and not another.

import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

import {
  WEEKLY_PUBLISH_DAY, WEEKLY_PUBLISH_HOUR, gradeWeeklyGoalAsOf, scheduledPublishAt, weeklyGradeMoment,
} from '../../functions/shared/weeklyPathGrade.mjs';
import { buildWeeklyPathHistory } from '../../functions/shared/weeklyPathHistory.mjs';
import { buildTeacherWeeklyView, dueAtFor } from '../../src/platform/path/weeklyPathGoal.js';
import { readFileSync } from 'node:fs';

const require = createRequire(import.meta.url);
const { syncWeeklyPathClassWeek } = require('../../functions/lib/weeklyPathSync.js');

const WEEK = '2026-11-30';
const DUE = dueAtFor(Date.parse('2026-12-02T18:00:00Z'));
const SCHEDULED = Date.parse('2026-12-07T13:00:00Z'); // Monday 7 December, 07:00 CST
const goal = {
  weekKey: WEEK, goalSessions: 2, dueAt: DUE, assignmentState: 'assigned',
  sessions: [1, 2].map((slot) => ({ slot, skillId: `s${slot}`, teksCode: `A.${slot}A`, purpose: 'practice', weeklySlotKey: `${slot}|s${slot}` })),
};
const done = (slot, completedAt, accuracy = 1) => ({ status: 'completed', weekKey: WEEK, weeklySlotKey: `${slot}|s${slot}`, teksCode: `A.${slot}A`, completedAt, accuracy });
const onTime = done(1, DUE - 3600000);
const lateBefore = done(2, DUE + 3600000, 0.2); // Monday 01:00, before the 07:00 publish
const lateAfter = done(2, SCHEDULED + 3 * 3600000, 0.2); // Monday 10:00, after it

test('the Monday job\'s time for a week, in Texas, on both sides of the clock change and for a Sunday week', () => {
  assert.equal(WEEKLY_PUBLISH_HOUR, 7);
  assert.equal(WEEKLY_PUBLISH_DAY, 1);
  // The job's own schedule says so.
  const source = readFileSync(new URL('../../functions/mathPathFunctions.js', import.meta.url), 'utf8');
  assert.match(source, /exports\.publishWeeklyPathGrades = onSchedule\(\{\s*schedule: "0 7 \* \* 1",\s*timeZone: "America\/Chicago",/);
  assert.equal(new Date(scheduledPublishAt(WEEK)).toISOString(), '2026-12-07T13:00:00.000Z');
  assert.equal(new Date(scheduledPublishAt('2027-03-08')).toISOString(), '2027-03-15T12:00:00.000Z', '07:00 CDT');
  assert.equal(new Date(scheduledPublishAt('2027-03-01')).toISOString(), '2027-03-08T13:00:00.000Z', '07:00 CST');
  assert.equal(new Date(scheduledPublishAt('2026-11-29', 0)).toISOString(), '2026-12-07T13:00:00.000Z', 'a Sunday week: the Monday after it ends');
});

test('the moment: the publish when there was one, else the scheduled time, never later than now', () => {
  assert.equal(weeklyGradeMoment({ weekKey: WEEK, now: SCHEDULED + 86400000 }), SCHEDULED);
  assert.equal(weeklyGradeMoment({ weekKey: WEEK, now: SCHEDULED - 1000 }), SCHEDULED - 1000, 'not yet graded: now');
  assert.equal(weeklyGradeMoment({ weekKey: WEEK, publishedAt: SCHEDULED - 3600000, now: SCHEDULED + 86400000 }), SCHEDULED - 3600000, 'a teacher\'s earlier sync now');
});

test('graded as of the moment: what was finished by then counts as the policy says; what came after is in no number', () => {
  const now = SCHEDULED + 86400000;
  const before = gradeWeeklyGoalAsOf({ goal, completions: [onTime, lateBefore], moment: SCHEDULED, now });
  const withAfter = gradeWeeklyGoalAsOf({ goal, completions: [onTime, lateAfter], moment: SCHEDULED, now });
  assert.deepEqual([before.progress.completedOnTime, before.progress.lateCompletions, before.afterGrading], [1, 1, 0]);
  assert.equal(before.grade, 52, 'half on time (40) and quality over both (0.6 × 20)');
  assert.deepEqual([withAfter.progress.lateCompletions, withAfter.afterGrading, withAfter.grade], [0, 1, 60]);
  assert.equal(withAfter.gradedAsOf, SCHEDULED);
  // No moment: today's grade, as before.
  assert.equal(gradeWeeklyGoalAsOf({ goal, completions: [onTime, lateAfter], now }).grade, 52);
});

test('a re-run after late work grades exactly what was sent, so nothing is written again', async () => {
  const calls = { patched: [] };
  const deps = {
    findCourseWork: async () => ({ id: 'cw-1' }),
    createCourseWork: async () => ({ id: 'cw-1' }),
    findSubmission: async () => ({ id: 'sub-1', assignedGrade: 60, draftGrade: 60 }),
    patchGrade: async (args) => { calls.patched.push(args); },
    returnSubmission: async () => {},
    gradeWeeklyGoal: gradeWeeklyGoalAsOf,
    gradeMoment: (previous) => weeklyGradeMoment({ weekKey: WEEK, publishedAt: previous?.gradedAsOf ?? previous?.at ?? null, now: SCHEDULED + 86400000 }),
  };
  const report = await syncWeeklyPathClassWeek({
    classId: 'c1', weekKey: WEEK, courseId: 'course-1', enabled: true, maxPoints: 100, now: SCHEDULED + 86400000,
    students: [{ studentId: 'S1', googleUserId: 'g1' }], goalsByStudentId: { S1: goal },
    completionsByStudentId: { S1: [onTime, lateAfter] },
    publishedByStudentId: { S1: { points: 60, score: 60, at: SCHEDULED + 5000, gradedAsOf: SCHEDULED } },
    ...deps,
  });
  assert.equal(calls.patched.length, 0);
  assert.deepEqual([report.results[0].reason, report.results[0].score], ['this_score_is_already_published', 60]);
});

test('the student\'s history and the teacher\'s table read the same number, and the history names the late work', () => {
  const now = SCHEDULED + 86400000;
  const history = buildWeeklyPathHistory({
    weekKeys: [WEEK], goalsByWeekKey: { [WEEK]: goal }, now,
    sessions: [onTime, lateAfter].map((c, i) => ({ id: `p${i}`, data: { studentId: 'S1', status: 'completed', weekKey: WEEK, weeklySlotKey: c.weeklySlotKey, teksCode: c.teksCode, completedAt: c.completedAt, updatedAt: c.completedAt, summary: { completedQuestions: 5, correctQuestions: Math.round(c.accuracy * 5) } } })),
  });
  const week = history.weeks[0];
  assert.deepEqual([week.grade, week.gradeSource, week.lateCompletions, week.finishedAfterGrading], [60, 'mathmaster', 0, 1]);
  const [row] = buildTeacherWeeklyView([{ studentId: 'S1', goal, completions: [onTime, lateAfter], gradedAsOf: SCHEDULED }], { now });
  assert.equal(row.grade, 60);
  // A published week: the same moment from the send.
  const published = buildWeeklyPathHistory({ weekKeys: [WEEK], goalsByWeekKey: { [WEEK]: goal }, now, sessions: [], publishedByWeekKey: { [WEEK]: { score: 60, points: 60, at: SCHEDULED + 5000, gradedAsOf: SCHEDULED } } }).weeks[0];
  assert.deepEqual([published.grade, published.gradeSource], [60, 'classroom']);
});
