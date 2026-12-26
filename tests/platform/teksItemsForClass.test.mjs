// Item Analysis on TEKS & Mastery lists the chosen class's lessons, not every class's (polish rows 663 and 664).
import test from 'node:test';
import assert from 'node:assert/strict';

import { buildItemAnalytics } from '../../src/masteryEngine.js';
import { itemsForClass } from '../../src/platform/mastery/itemsForClass.js';

const lesson = (id, assignedClassIds) => ({ id, title: id, assignedClassIds, questions: [{ type: 'numeric' }, { type: 'numeric' }] });
const right = { status: 'correct', totalAttempts: 1 };
const student = (id, classId, gradesByAssignment = {}) => ({ id, classId, gradesByAssignment });
const LESSONS = [lesson('mine', ['p3']), lesson('both', ['p1', 'p3']), lesson('theirs', ['p1']), lesson('nobody', []), lesson('moved', ['p1'])];
const shown = (classId, students, assignments = LESSONS) => {
  const rows = itemsForClass(buildItemAnalytics({ students, assignments }), assignments, classId);
  return rows.map((row) => `${row.assignmentId} ${row.questionNumber}`);
};
const whole = (...ids) => ids.flatMap((id) => [`${id} 1`, `${id} 2`]);
const EVERY = whole('mine', 'both', 'theirs', 'nobody', 'moved');

test('one class: the lessons given to it, answered or not', () => {
  assert.deepEqual(shown('p3', [student('a', 'p3'), student('b', 'p3')]), whole('mine', 'both'));
});

test('a lesson its students answered is kept whole, whoever it is given to now', () => {
  assert.deepEqual(shown('p3', [student('a', 'p3'), student('new', 'p3', { moved: { 0: right } })]), whole('mine', 'both', 'moved'));
});

test('no class chosen: every lesson, whatever class ids the students hold', () => {
  for (const ids of [['p3', 'p1'], ['p3', 'p3'], [undefined, undefined], ['', null, undefined], ['p3', 'p3 ']]) {
    assert.deepEqual(shown(null, ids.map((id, index) => student(`s${index}`, id))), EVERY, JSON.stringify(ids));
  }
  assert.deepEqual(shown(null, []), EVERY, 'and with no students');
});

test('a class with nobody in it lists its own lessons, and no other class\'s', () => {
  assert.deepEqual(shown('p3', []), whole('mine', 'both'));
});

test('one class id with a space after it is the same class', () => {
  assert.deepEqual(shown('p3 ', [student('a', 'p3 ')]), whole('mine', 'both'));
});
