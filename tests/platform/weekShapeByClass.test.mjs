/*
 * A student's app plans the number of sessions the server will ask for
 * (weekShapeByClass.js, MyMathPathApp.jsx).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { weekShapeByClass } from '../../src/platform/path/weekShapeByClass.js';
import { normalizeWeeklyGoalConfig, weeklyPlanClassInputs } from '../../src/platform/path/weeklyPathGoal.js';
import { weeklySessionsForClass } from '../../functions/shared/weeklyPathSlotAuthority.mjs';

const stored = (changes) => ({ c1: normalizeWeeklyGoalConfig(changes) });

test('the student plans the count the server asks for, at every number a teacher can choose', () => {
  for (const sessions of [3, 4, 5, 6]) {
    const goals = stored({ sessions });
    assert.equal(weeklyPlanClassInputs({ config: weekShapeByClass(goals).c1 }).sessions, weeklySessionsForClass({ config: goals.c1 }));
  }
});

test('only the count and the day the week starts reach the student', () => {
  const goals = stored({ sessions: 5, weekStartsOn: 0, dueDayOfWeek: 5, selectionMode: 'teacherSelected', ccmrExpectation: 'required', interventionMode: true });
  assert.deepEqual(weekShapeByClass(goals), { c1: { sessions: 5, weekStartsOn: 0 } });
  const read = normalizeWeeklyGoalConfig(weekShapeByClass(goals).c1);
  assert.equal(read.dueDayOfWeek, 0, 'no change to when work counts as late');
  assert.equal(read.selectionMode, 'automatic', 'never an empty week');
  assert.deepEqual(weekShapeByClass(null), {});
});

test('the week waits for the setting, and a failed read does not hold it', () => {
  const path = readFileSync(new URL('../../src/components/student/MyMathPathApp.jsx', import.meta.url), 'utf8');
  assert.match(path, /weeklyPlan && weekShapeSettled \? buildWeeklyGoal/);
  assert.match(path, /weekShapeSettled=\{weekShapeKnown \|\| ccmrPlanWaitExpired\}/);
  const app = readFileSync(new URL('../../src/App.jsx', import.meta.url), 'utf8');
  assert.match(app, /onWeeklyGoals=\{setWeeklyGoalsByClass\}/);
});
