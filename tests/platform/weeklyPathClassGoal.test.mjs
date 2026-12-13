// THE CLASS'S GOAL FOR A WEEK, AS IT STOOD WHEN THE WEEK OPENED
// (functions/shared/weeklyPathClassGoal.mjs; F1 and F2, the owner 2026-12-12).
import test from 'node:test';
import assert from 'node:assert/strict';

import { classGoalForWeek, classWeekGoalId } from '../../functions/shared/weeklyPathClassGoal.mjs';

const three = { sessionCount: 3 };
const four = { sessionCount: 4 };
const five = { sessionCount: 5 };

test('no record: every week reads the current goal (today, before anything records a change)', () => {
  assert.deepEqual(classGoalForWeek({ weekKey: '2026-11-30', current: four }), four);
  assert.deepEqual(classGoalForWeek({ weekKey: '2026-11-30', current: four, records: [] }), four);
});

test('a change during the week: that week keeps the goal it opened with; the change counts from the next week', () => {
  // Wednesday of the week of 30 November: 3 -> 4.
  const records = [{ weekKey: '2026-11-30', before: three }];
  assert.deepEqual(classGoalForWeek({ weekKey: '2026-11-30', current: four, records }), three);
  assert.deepEqual(classGoalForWeek({ weekKey: '2026-12-07', current: four, records }), four);
});

test('two changes in one week: the week keeps the goal it opened with, the first record\'s', () => {
  // 3 -> 4 on Tuesday wrote the record; 4 -> 5 on Thursday found it already there.
  const records = [{ weekKey: '2026-11-30', before: three }];
  assert.deepEqual(classGoalForWeek({ weekKey: '2026-11-30', current: five, records }), three);
});

test('a week with no change, before a later one: the goal stood through it until that later change', () => {
  // 3 all through 23 and 30 November; changed to 4 in the week of 7 December.
  const records = [{ weekKey: '2026-12-07', before: three }];
  assert.deepEqual(classGoalForWeek({ weekKey: '2026-11-23', current: four, records }), three);
  assert.deepEqual(classGoalForWeek({ weekKey: '2026-11-30', current: four, records }), three);
  assert.deepEqual(classGoalForWeek({ weekKey: '2026-12-07', current: four, records }), three);
  assert.deepEqual(classGoalForWeek({ weekKey: '2026-12-14', current: four, records }), four);
});

test('several changes: the earliest record after the week, whatever order the records arrive in', () => {
  const records = [
    { weekKey: '2026-12-14', before: four },
    { weekKey: '2026-11-30', before: three },
  ];
  assert.deepEqual(classGoalForWeek({ weekKey: '2026-11-23', current: five, records }), three);
  assert.deepEqual(classGoalForWeek({ weekKey: '2026-12-07', current: five, records }), four);
  assert.deepEqual(classGoalForWeek({ weekKey: '2026-12-14', current: five, records }), four);
  assert.deepEqual(classGoalForWeek({ weekKey: '2026-12-21', current: five, records }), five);
});

test('a class with no goal that week reads null (no grade, as today)', () => {
  assert.equal(classGoalForWeek({ weekKey: '2026-11-30', current: null }), null);
  // The goal was first set during the week: that week opened with none.
  assert.equal(classGoalForWeek({ weekKey: '2026-11-30', current: four, records: [{ weekKey: '2026-11-30', before: null }] }), null);
  // The goal was removed later: the week still had the one it opened with.
  assert.deepEqual(classGoalForWeek({ weekKey: '2026-11-30', current: null, records: [{ weekKey: '2026-12-07', before: three }] }), three);
});

test('a malformed week key is refused; malformed records are ignored', () => {
  assert.throws(() => classGoalForWeek({ weekKey: 'next week', current: four }), /YYYY-MM-DD/);
  assert.deepEqual(classGoalForWeek({ weekKey: '2026-11-30', current: four, records: [null, { weekKey: 'x', before: three }, { weekKey: '2026-12-07' }] }), four);
});

test('the record id names the class and the week', () => {
  assert.equal(classWeekGoalId('class-a', '2026-11-30'), 'class-a__2026-11-30');
});

// THE TRIGGER'S PLAN: which records a write to settings/weeklyPathGoals keeps.
const { classWeekGoalRecordsFor } = await import('../../functions/shared/weeklyPathClassGoal.mjs');
// Wednesday 2 December 2026, 15:00 UTC (09:00 in Chicago): the week of Monday 30 November; for a Sunday class, of 29 November.
const WEDNESDAY = Date.UTC(2026, 11, 2, 15);

test('a change to one class\'s goal keeps that class\'s config from before, for its current week; other classes are untouched', () => {
  const before = { byClass: { 'class-a': { sessionCount: 3 }, 'class-b': { sessionCount: 2 } } };
  const after = { byClass: { 'class-a': { sessionCount: 4 }, 'class-b': { sessionCount: 2 } } };
  assert.deepEqual(classWeekGoalRecordsFor({ before, after, now: WEDNESDAY }), [
    { id: 'class-a__2026-11-30', classKey: 'class-a', weekKey: '2026-11-30', before: { sessionCount: 3 } },
  ]);
});

test('a class whose week starts on Sunday is recorded under its own week; a new class keeps null; a removed one keeps its config', () => {
  const before = { byClass: { 'class-sun': { sessionCount: 3, weekStartsOn: 0 }, 'class-gone': { sessionCount: 2 } } };
  const after = { byClass: { 'class-sun': { sessionCount: 5, weekStartsOn: 0 }, 'class-new': { sessionCount: 1 } } };
  assert.deepEqual(classWeekGoalRecordsFor({ before, after, now: WEDNESDAY }).map(({ id, before: was }) => [id, was]), [
    ['class-gone__2026-11-30', { sessionCount: 2 }],
    ['class-new__2026-11-30', null],
    ['class-sun__2026-11-29', { sessionCount: 3, weekStartsOn: 0 }],
  ]);
});

test('a write that changes no class\'s config (keys reordered, another field) records nothing; the document created or deleted records each class', () => {
  const before = { byClass: { 'class-a': { sessionCount: 3, selectionMode: 'auto' } }, updatedAt: 1 };
  const after = { byClass: { 'class-a': { selectionMode: 'auto', sessionCount: 3 } }, updatedAt: 2 };
  assert.deepEqual(classWeekGoalRecordsFor({ before, after, now: WEDNESDAY }), []);
  assert.deepEqual(classWeekGoalRecordsFor({ before: null, after: before, now: WEDNESDAY }).map(({ id, before: was }) => [id, was]), [['class-a__2026-11-30', null]]);
  assert.deepEqual(classWeekGoalRecordsFor({ before, after: null, now: WEDNESDAY }).map(({ id, before: was }) => [id, was]), [['class-a__2026-11-30', { sessionCount: 3, selectionMode: 'auto' }]]);
  assert.throws(() => classWeekGoalRecordsFor({ before, after }), /now is required/);
});

test('the plan and the lookup agree: a mid-week change keeps the week on its opening goal and the next week on the new one', () => {
  const before = { byClass: { 'class-a': { sessionCount: 3 } } };
  const after = { byClass: { 'class-a': { sessionCount: 4 } } };
  const records = classWeekGoalRecordsFor({ before, after, now: WEDNESDAY });
  assert.deepEqual(classGoalForWeek({ weekKey: '2026-11-30', current: after.byClass['class-a'], records }), { sessionCount: 3 });
  assert.deepEqual(classGoalForWeek({ weekKey: '2026-12-07', current: after.byClass['class-a'], records }), { sessionCount: 4 });
});

// F1: the goal a student who never opened My Path is graded on.
const { classWeekGoal } = await import('../../functions/shared/weeklyPathClassGoal.mjs');
const { gradeWeeklyGoal, weeklyDueAtFor } = await import('../../functions/shared/weeklyPathGrade.mjs');
const { dueAtFor } = await import('../../src/platform/path/weeklyPathGoal.js');

test('the class\'s goal for a week, as a frozen goal with no sessions: graded with nothing done, it is 0', () => {
  const goal = classWeekGoal({ config: { sessions: 3, grading: { passingGrade: 70 } }, weekKey: '2026-11-30' });
  assert.equal(goal.goalSessions, 3);
  assert.equal(goal.fromClassGoal, true);
  // Due at the end of Sunday 6 December in Chicago.
  assert.equal(new Date(goal.dueAt).toISOString(), '2026-12-07T05:59:59.999Z');
  const graded = gradeWeeklyGoal({ goal, completions: [], now: goal.dueAt + 1 });
  assert.equal(graded.grade, 0);
  assert.equal(graded.progress.required, 3);
  // No class goal that week: no goal, so no grade, as before.
  assert.equal(classWeekGoal({ config: null, weekKey: '2026-11-30' }), null);
});

test('a week\'s due time on the server is the instant the student\'s own screen freezes it with, across time changes', () => {
  // Any instant in the week; every due day; Monday and Sunday weeks; across the 2027 spring change (14 March) and the 2026 autumn one (1 November).
  for (const [weekKey, inWeek, weekStartsOn] of [
    ['2026-11-30', Date.UTC(2026, 11, 2, 15), 1],
    ['2027-03-08', Date.UTC(2027, 2, 10, 15), 1],
    ['2026-10-26', Date.UTC(2026, 9, 28, 15), 1],
    ['2026-11-29', Date.UTC(2026, 11, 2, 15), 0],
  ]) {
    for (let dueDayOfWeek = 0; dueDayOfWeek < 7; dueDayOfWeek += 1) {
      assert.equal(weeklyDueAtFor(weekKey, { weekStartsOn, dueDayOfWeek }), dueAtFor(inWeek, { weekStartsOn, dueDayOfWeek }), `${weekKey} due ${dueDayOfWeek}`);
    }
  }
});

// F2: joined during the week.
const { joinedDuringWeek, epochMsOf } = await import('../../functions/shared/weeklyPathClassGoal.mjs');

test('joined during the week: after the week opened in Chicago; before it, or no record of joining, is graded', () => {
  // The week of Monday 30 November opens at 2026-11-30T06:00Z (midnight in Chicago).
  assert.equal(joinedDuringWeek({ classJoinedAtMs: Date.UTC(2026, 11, 2, 15), weekKey: '2026-11-30' }), true, 'Wednesday');
  assert.equal(joinedDuringWeek({ classJoinedAtMs: Date.UTC(2026, 10, 30, 6, 0, 1), weekKey: '2026-11-30' }), true, 'a second after it opened');
  assert.equal(joinedDuringWeek({ classJoinedAtMs: Date.UTC(2026, 10, 30, 5, 59), weekKey: '2026-11-30' }), false, 'Sunday night before, in Chicago (already Monday in UTC)');
  assert.equal(joinedDuringWeek({ classJoinedAtMs: Date.UTC(2026, 10, 20), weekKey: '2026-11-30' }), false, 'an earlier week');
  assert.equal(joinedDuringWeek({ classJoinedAtMs: null, weekKey: '2026-11-30' }), false, 'every row before the field existed');
  // A week after the join is graded.
  assert.equal(joinedDuringWeek({ classJoinedAtMs: Date.UTC(2026, 11, 2, 15), weekKey: '2026-12-07' }), false);
  // A Sunday-start week opens at Sunday midnight.
  assert.equal(joinedDuringWeek({ classJoinedAtMs: Date.UTC(2026, 10, 29, 12), weekKey: '2026-11-29' }), true);
});

test('the server\'s time of a join reads as ms from a Timestamp, a Date or a number', () => {
  assert.equal(epochMsOf({ toMillis: () => 42 }), 42);
  assert.equal(epochMsOf(new Date(7)), 7);
  assert.equal(epochMsOf(9), 9);
  assert.equal(epochMsOf(null), null);
  assert.equal(epochMsOf('soon'), null);
});
