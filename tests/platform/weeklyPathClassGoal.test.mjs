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
