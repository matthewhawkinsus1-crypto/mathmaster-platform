import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

import { executableSource } from './helpers/sourceContract.mjs';
import { functionsBackendSource, functionsDeclaration, topLevelDeclaration } from './helpers/functionsBackendSource.mjs';

const functionsIndex = functionsBackendSource();
const panel = fs.readFileSync('src/components/teacher/WeeklyPathGradePanel.jsx', 'utf8');
const control = fs.readFileSync('src/components/teacher/WeeklyPathAutoPublish.jsx', 'utf8');
const deploy = fs.readFileSync('scripts/deploy-assignment-v5-followup.sh', 'utf8');

// The one declaration a marker names, whole (a fixed-length window ran on
// into whatever followed, and stopped short of long functions).
const blockAfter = (source, marker) => topLevelDeclaration(source, marker.replace(/^async function /, 'function '));

test('automatic publishing is off until a human turns it on for that class', () => {
  // Deploying this must never retroactively push grades for a class nobody has
  // reviewed, so "enabled" is opt-in per class and the schedule only visits
  // classes that opted in.
  const setter = blockAfter(functionsIndex, 'exports.setWeeklyPathClassroomSync');
  assert.match(setter, /requireClassTeacher\(request, classId\)/);
  assert.match(setter, /enabled = request\.data\?\.enabled === true/);

  const scheduled = blockAfter(functionsIndex, 'exports.publishWeeklyPathGrades');
  assert.match(scheduled, /WEEKLY_PATH_CLASSROOM_CONFIG\)\.where\("enabled", "==", true\)/);
});

test('the schedule runs after the deadline, not before it', () => {
  // The week closes at midnight Sunday night, so the job runs Monday morning.
  // A student finishing at 11pm Sunday must have that count, and a job running
  // before the week is really over publishes a grade the student could still
  // have changed.
  const scheduled = blockAfter(functionsIndex, 'exports.publishWeeklyPathGrades');
  assert.match(scheduled, /schedule: "0 7 \* \* 1"/);
  assert.match(scheduled, /timeZone: "America\/Chicago"/);
  assert.match(scheduled, /invoker: "private"/);
});

test('the completion query reaches past the UTC week boundary to catch Sunday night', async () => {
  // The week closes at local midnight, which is early Monday in UTC. A window
  // that stopped at the UTC boundary would silently drop every session finished
  // on Sunday evening — the busiest hours of a Sunday-night deadline.
  // The window now lives in functions/shared/weeklyPathCompletion.mjs so the
  // teacher table and the student panel use the same one; assert the loader
  // reads it and that it really spans eight days.
  const loader = blockAfter(functionsIndex, 'async function loadWeeklyPathClassWeek');
  assert.match(loader, /weeklyCompletionWindow\(weekKey\)/);
  assert.match(loader, /\.where\("completedAt", "<", weekEnd\)/);
  const { weeklyCompletionWindow } = await import('../../functions/shared/weeklyPathCompletion.mjs');
  const window = weeklyCompletionWindow('2026-10-05');
  assert.equal(window.end - window.start, 8 * 24 * 60 * 60 * 1000);
});

test('the publisher reads the week\'s attendance and hands it to the decision (TT03)', () => {
  const loader = blockAfter(functionsIndex, 'async function loadWeeklyPathClassWeek');
  assert.match(loader, /const weekDays = weeklyCompletion\.weekDateKeys\(weekKey\)/);
  assert.match(loader, /collection\("studentSupportEvents"\)\s*\.where\("classId", "==", classId\)\s*\.where\("dateKey", "==", dateKey\)/);
  assert.match(loader, /studentsMarkedAbsent\(\{[\s\S]*?classId,\s*dateKeys: weekDays,/);
  const run = blockAfter(functionsIndex, 'async function runWeeklyPathClassroomSync');
  assert.match(run, /absentStudentIds: data\.absentStudentIds,/);
  assert.match(control, /student_was_marked_absent_this_week: '/);
});

test('the job grades the week that ended, using the same weekKeyFor students got', () => {
  // A second definition of the week boundary here would let the job grade a week
  // nobody was ever assigned. The week is computed in one place,
  // closedWeeklyPathWeekKey, which the job and a teacher's "sync now" both use,
  // so the two can never publish different weeks.
  const closed = functionsDeclaration('closedWeeklyPathWeekKey');
  assert.match(closed, /await import\("\.\/shared\/weeklyPathGrade\.mjs"\)/);
  // On the class's own week start (F9, docs/plans/2026-12-11-my-path-journey.md): a Sunday-start class's weeks
  // are keyed by Sunday, and a Monday default published none of them.
  assert.match(closed, /return closedWeekKeyFor\(now, weekStartsOn\);/);
  assert.doesNotMatch(closed, /24 \* 60 \* 60/, 'no clock arithmetic of its own: the closed week is the week before this one');
  const scheduled = functionsDeclaration('publishWeeklyPathGrades');
  assert.match(scheduled, /weekKey = await closedWeeklyPathWeekKey\(now, await loadClassWeekStartsOn\(db, classId\)\);/);
  assert.doesNotMatch(scheduled, /weekKeyFor\(|toISOString\(\)\.slice/);
  // "Sync now" publishes that week only; only its preview may look at another.
  const now = functionsDeclaration('runWeeklyPathClassroomSyncNow');
  assert.match(now, /const weekStartsOn = await loadClassWeekStartsOn\(getFirestore\(\), classId\);/);
  assert.match(now, /if \(request\.data\?\.dryRun !== true && weekKey !== await closedWeeklyPathWeekKey\(Date\.now\(\), weekStartsOn\)\) \{\s*throw new HttpsError\("failed-precondition"/);
});

test('one broken class or student never costs the others their grade', () => {
  const scheduled = blockAfter(functionsIndex, 'exports.publishWeeklyPathGrades');
  assert.match(scheduled, /catch \(error\)/);
  assert.match(scheduled, /failed for one class/);

  const sync = fs.readFileSync('functions/lib/weeklyPathSync.js', 'utf8');
  assert.match(sync, /classroom_rejected_the_grade_write/);
});

test('every grade write is preceded by a decision and recorded for idempotency', () => {
  const sync = fs.readFileSync('functions/lib/weeklyPathSync.js', 'utf8');
  const decisionAt = sync.indexOf('weeklyPathPublishDecision(');
  const patchAt = sync.indexOf('await patchGrade(');
  assert.ok(decisionAt >= 0 && patchAt > decisionAt, 'the decision must come before the write');

  // What was published is stored, so a re-run recognises its own last value and
  // can tell it apart from a teacher's edit.
  const runner = blockAfter(functionsIndex, 'async function runWeeklyPathClassroomSync');
  assert.match(runner, /publishedByStudentId/);
  assert.match(runner, /WEEKLY_PATH_CLASSROOM_SYNCS/);
  assert.match(runner, /dryRun/);
});

test('the teacher can preview the real run before agreeing to it', () => {
  assert.match(control, /runWeeklyPathClassroomSyncNow/);
  assert.match(control, /dryRun: true/);
  assert.match(control, /writes nothing/i);
  assert.match(panel, /<WeeklyPathAutoPublish/);
});

test('the control names the day the class is due, from the goals the grade panel holds (MP05)', () => {
  // "Closes at midnight Sunday night" was wrong for a class due on Friday. Which
  // day to name is behaviour (weeklyPathGradebook.test.mjs); this pins that the
  // two screens use it, and that no fixed day is left in the control's words.
  assert.doesNotMatch(executableSource(control), /Sunday night/);
  assert.match(control, /\{weekClosesClause\(dueDay\)\}/);
  assert.match(panel, /classDueDayName\(goalsByStudentId\)/);
  assert.match(panel, /<WeeklyPathAutoPublish\b[^>]*\bdueDay=\{dueDay\}/);
});

test('the new Classroom functions ship with the focused deploy', () => {
  for (const name of [
    'publishWeeklyPathGrades',
    'runWeeklyPathClassroomSyncNow',
    'setWeeklyPathClassroomSync',
    'getWeeklyPathClassroomSync',
  ]) {
    assert.ok(deploy.includes(name), `${name} must be in the focused deploy`);
  }
});

test('the closed week is the week before the current one on every day of the week, by the Texas calendar', async () => {
  const { closedWeekKeyFor, weekKeyFor, shiftWeekKey } = await import('../../functions/shared/weeklyPathGrade.mjs');
  // Monday 30 November to Sunday 6 December 2026, at noon in Chicago (18:00 UTC): the closed week is 23 November's.
  for (let day = 30; day <= 36; day += 1) {
    const noon = Date.UTC(2026, 10, day, 18, 0, 0);
    assert.equal(weekKeyFor(noon), '2026-11-30', `day ${day} is in the week of 30 November`);
    assert.equal(closedWeekKeyFor(noon), '2026-11-23', `on day ${day} the closed week is 23 November's, never the open one`);
  }
  // Thursday 3 December 2026: "three days ago" is Monday of the OPEN week. That was the fault.
  const thursday = Date.UTC(2026, 11, 3, 18, 0, 0);
  assert.equal(weekKeyFor(thursday - 3 * 24 * 60 * 60 * 1000), '2026-11-30');
  assert.equal(closedWeekKeyFor(thursday), '2026-11-23');
  // The Monday job, 06:05 in Chicago (12:05 UTC) on 7 December: the week that just ended is 30 November's.
  assert.equal(closedWeekKeyFor(Date.UTC(2026, 11, 7, 12, 5, 0)), '2026-11-30');
  // Sunday 23:30 in Chicago is already Monday in UTC: still the open week's Sunday, so the closed week does not move early.
  assert.equal(closedWeekKeyFor(Date.UTC(2026, 11, 7, 5, 30, 0)), '2026-11-23');
  // Monday 00:30 in Chicago: the new week has begun, and the one that just ended is closed.
  assert.equal(closedWeekKeyFor(Date.UTC(2026, 11, 7, 6, 30, 0)), '2026-11-30');
  // Across the new year, by date arithmetic.
  assert.equal(closedWeekKeyFor(Date.UTC(2027, 0, 6, 18, 0, 0)), shiftWeekKey('2027-01-04', -1));
  assert.equal(closedWeekKeyFor(Date.UTC(2027, 0, 6, 18, 0, 0)), '2026-12-28');
});
