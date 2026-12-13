/*
 * The goal a student's week is graded on (decision 65, F1 and F2), and its one
 * source: functions/shared/weeklyPathClassGoal.mjs weekGoalAsGraded and
 * weekGoalsAsGraded. The Classroom publisher (functions/lib/weeklyPathSync.js)
 * grades with the first; getTeacherWeeklyPathCompletions sends the teacher's
 * table the second as goalsByStudentId, so the browser folds nothing (pathStore.js
 * and weeklyPathGoal.js stay out of it: they are in the first load).
 *
 * Here: the fold itself; the publisher and the teacher's table agreeing on a
 * student who never opened My Path and one who joined the class this week; and
 * both deploy orders (an older client against this server, this client against
 * an older server) still rendering.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

import { gradeWeeklyGoal } from '../../functions/shared/weeklyPathGrade.mjs';
import { classWeekGoal, weekGoalAsGraded, weekGoalsAsGraded } from '../../functions/shared/weeklyPathClassGoal.mjs';
import { buildTeacherWeeklyView } from '../../src/platform/path/weeklyPathGoal.js';
import { weeklyPathGradebookRows } from '../../src/platform/path/weeklyPathGradebook.js';

const require = createRequire(import.meta.url);
const { SKIP, syncWeeklyPathClassWeek } = require('../../functions/lib/weeklyPathSync.js');
const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');

const WEEK = '2026-08-31';
const classGoal = classWeekGoal({ config: { sessions: 3 }, weekKey: WEEK });
const frozen = (studentId) => ({
  studentId, weekKey: WEEK, goalSessions: 2, dueAt: classGoal.dueAt, assignmentState: 'assigned',
  sessions: [1, 2].map((slot) => ({ slot, skillId: `s${slot}`, teksCode: `A.${slot}A`, purpose: 'current_learning', weeklySlotKey: `${slot}|s${slot}|A.${slot}A|current_learning|course|2|3` })),
});
const AFTER = classGoal.dueAt + 36 * 3_600_000;
const roster = ['opened', 'never', 'joiner', 'joinerOpened'];
const frozenGoals = { opened: frozen('opened'), joinerOpened: frozen('joinerOpened') };
const done = (goal, index) => ({ status: 'completed', weekKey: WEEK, weeklySlotKey: goal.sessions[index].weeklySlotKey, teksCode: goal.sessions[index].teksCode, completedAt: classGoal.dueAt - 1000, accuracy: 1 });
const completionsByStudentId = { opened: [done(frozenGoals.opened, 0)], joinerOpened: [done(frozenGoals.joinerOpened, 0)] };
const asGraded = () => weekGoalsAsGraded({ studentIds: roster, goalsByStudentId: frozenGoals, classGoal, joinedThisWeekIds: ['joiner', 'joinerOpened'] });

test('the class\'s goal for a week is a goal to grade on (the case is real)', () => {
  assert.equal(classGoal.goalSessions, 3);
  assert.ok(Number.isFinite(classGoal.dueAt));
});

test('a student\'s goal as graded: the frozen goal, else the class\'s goal for the week (F1)', () => {
  assert.equal(weekGoalAsGraded({ frozen: frozenGoals.opened, classGoal }), frozenGoals.opened);
  assert.equal(weekGoalAsGraded({ frozen: null, classGoal }), classGoal);
  assert.equal(weekGoalAsGraded({ frozen: undefined, classGoal: null }), null, 'a class with no goal that week: none, so no grade');
});

test('every student\'s goal as graded, for the teacher\'s table: frozen as sent, the class\'s goal for a never-opened student, joiners marked (F1, F2)', () => {
  const goals = asGraded();
  assert.deepEqual(goals.opened, frozenGoals.opened);
  assert.deepEqual(goals.never, classGoal, 'the week\'s goal as it opened, not the live setting');
  assert.deepEqual(goals.joiner, { ...classGoal, joinedThisWeek: true });
  assert.deepEqual(goals.joinerOpened, { ...frozenGoals.joinerOpened, joinedThisWeek: true });
  // A joiner in a class with no goal that week still carries the mark.
  assert.deepEqual(weekGoalsAsGraded({ studentIds: ['j'], joinedThisWeekIds: ['j'] }), { j: { joinedThisWeek: true } });
  // Nothing to fold from: exactly the frozen goals, as before F1.
  assert.deepEqual(weekGoalsAsGraded({ studentIds: ['opened', 'never'], goalsByStudentId: { opened: frozenGoals.opened } }), { opened: frozenGoals.opened });
  // A frozen goal for someone no longer on the roster is left as it is.
  assert.deepEqual(weekGoalsAsGraded({ studentIds: [], goalsByStudentId: { gone: frozenGoals.opened }, classGoal }), { gone: frozenGoals.opened });
  // Folding again changes nothing, and the inputs are not changed.
  assert.deepEqual(weekGoalsAsGraded({ studentIds: roster, goalsByStudentId: goals, classGoal, joinedThisWeekIds: ['joiner', 'joinerOpened'] }), goals);
  assert.equal(frozenGoals.opened.joinedThisWeek, undefined);
});

test('one source: the publisher grades with weekGoalAsGraded and the teacher callable sends weekGoalsAsGraded; the browser folds nothing', () => {
  const sync = read('functions/lib/weeklyPathSync.js');
  assert.match(sync, /const \{ weekGoalAsGraded \} = await import\("\.\.\/shared\/weeklyPathClassGoal\.mjs"\);/);
  assert.match(sync, /const goal = weekGoalAsGraded\(\{ frozen: goalsByStudentId\[studentId\], classGoal \}\);/);
  assert.doesNotMatch(sync, /goalsByStudentId\[studentId\] \|\| classGoal/, 'no second copy of the rule');
  const functions = read('functions/mathPathFunctions.js');
  const callable = functions.slice(functions.indexOf('exports.getTeacherWeeklyPathCompletions'), functions.indexOf('// --- Weekly Path in Google Classroom'));
  assert.match(callable, /const gradedGoalsByStudentId = classGoalLib\.weekGoalsAsGraded\(\{\s*studentIds: \[\.\.\.studentIds\],\s*goalsByStudentId,\s*classGoal: classWeekGoal,\s*joinedThisWeekIds: Object\.keys\(joinedThisWeekByStudentId\),\s*\}\);/);
  assert.match(callable, /return \{ classId, weekKey, byStudentId, goalsByStudentId: gradedGoalsByStudentId, gradedAsOfByStudentId, joinedThisWeekByStudentId, classWeekGoal, truncated \};/);
  const store = read('src/platform/path/pathStore.js');
  assert.match(store, /goalsByStudentId: result\?\.data\?\.goalsByStudentId \|\| \{\},/);
  for (const file of ['src/platform/path/pathStore.js', 'src/platform/path/weeklyPathGoal.js']) {
    assert.doesNotMatch(read(file), /classWeekGoal|joinedThisWeekByStudentId|teacherWeekGoals/, file);
  }
});

const publish = async () => {
  const report = await syncWeeklyPathClassWeek({
    classId: 'class-a', weekKey: WEEK, courseId: 'course-1', enabled: true, maxPoints: 100,
    students: roster.map((studentId) => ({ studentId, googleUserId: `g-${studentId}` })),
    goalsByStudentId: frozenGoals, completionsByStudentId, classGoal, joinedThisWeekIds: ['joiner', 'joinerOpened'],
    now: AFTER,
    findCourseWork: async () => null,
    createCourseWork: async () => ({ id: 'cw-1' }),
    findSubmission: async ({ googleUserId }) => ({ id: `sub-${googleUserId}`, assignedGrade: null, draftGrade: null }),
    patchGrade: async () => ({}),
    returnSubmission: async () => ({}),
    gradeWeeklyGoal,
  });
  return Object.fromEntries(report.results.map((result) => [result.studentId, result]));
};

test('the publisher and the teacher\'s table agree: a student who never opened My Path, and one who joined this week', async () => {
  const published = await publish();
  const goals = asGraded();
  // The gradebook's rows (weeklyPathJoinedWeek.js), as the teacher's screen builds them from the callable's goals.
  const rows = Object.fromEntries(weeklyPathGradebookRows({
    students: roster.map((id) => ({ id, displayName: id })), goalsByStudentId: goals, completionsByStudentId, now: AFTER,
  }).map((row) => [row.studentId, row]));

  // Never opened: graded on the class's goal, nothing done, by both.
  assert.equal(published.never.reason, undefined);
  assert.equal(rows.never.goal, classGoal.goalSessions);
  assert.equal(rows.never.grade, published.never.score);
  assert.equal(gradeWeeklyGoal({ goal: goals.never, completions: [], now: AFTER }).grade, published.never.score);
  // Opened: the same number on both.
  assert.equal(rows.opened.grade, published.opened.score);
  // Joined this week, opened or not: the publisher skips them and the table shows no grade.
  for (const studentId of ['joiner', 'joinerOpened']) {
    assert.equal(published[studentId].published, false);
    assert.equal(published[studentId].reason, SKIP.JOINED_THIS_WEEK);
    assert.equal(rows[studentId].grade, null, studentId);
    assert.equal(rows[studentId].joinedThisWeekNote, 'Joined this class this week: not graded until next week.');
  }
});

test('deploy order: a client from before the fold renders what this server sends', () => {
  // weeklyPathGoal.js buildTeacherWeeklyView is the same text as main's: the older client's teacher table.
  const goals = asGraded();
  const rows = Object.fromEntries(buildTeacherWeeklyView(roster.map((studentId) => ({
    studentId, studentName: studentId, goal: goals[studentId], completions: completionsByStudentId[studentId] || [],
  })), { now: AFTER }).map((row) => [row.studentId, row]));
  assert.equal(rows.never.goal, classGoal.goalSessions, 'the never-opened row now names the class\'s goal');
  assert.equal(rows.never.grade, 0);
  for (const studentId of roster) assert.equal(Number.isFinite(rows[studentId].grade), true, studentId);
  // A joiner with no goal at all (a class with no goal that week) still renders a row.
  const [bare] = buildTeacherWeeklyView([{ studentId: 'j', studentName: 'j', goal: { joinedThisWeek: true }, completions: [] }], { now: AFTER });
  assert.equal(bare.studentId, 'j');
});

test('deploy order: this client renders what a server from before the fold sends', () => {
  // Frozen goals only, no classWeekGoal and no joiners: every student still has a row, as on main.
  const rows = weeklyPathGradebookRows({
    students: roster.map((id) => ({ id, displayName: id })), goalsByStudentId: frozenGoals, completionsByStudentId, now: AFTER,
  });
  assert.deepEqual(rows.map((row) => row.studentId).sort(), [...roster].sort());
  rows.forEach((row) => assert.equal(row.joinedThisWeekNote, null, row.studentId));
  assert.equal(rows.find((row) => row.studentId === 'opened').grade, buildTeacherWeeklyView([{ studentId: 'opened', goal: frozenGoals.opened, completions: completionsByStudentId.opened }], { now: AFTER })[0].grade);
});
