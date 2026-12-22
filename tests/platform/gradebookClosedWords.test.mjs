// THE GRADEBOOK AFTER THE FINAL DEADLINE.
//
// It went on saying "In progress" and "missing evidence, not wrong evidence"
// beside a grade that counted every blank as zero. Once a student's OWN final
// deadline has passed the words say so; until then nothing changes.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { closedForEveryone, closedForStudent, gradeSentence } from '../../src/platform/teacher/gradebookClosedWords.js';
import { explainGrade, splitGrade } from '../../src/platform/teacher/gradeEvidence.js';
import { classGradeProgress } from '../../src/platform/teacher/assignmentProgress.js';
import { executableSource } from './helpers/sourceContract.mjs';

const DUE = '2026-12-22T21:00:00.000Z';
const LATE = '2026-12-22T22:00:00.000Z';
const BEFORE = Date.parse(LATE) - 60_000;
const AFTER = Date.parse(LATE) + 60_000;
const lesson = (extra = {}) => ({
  id: 'asn', schemaVersion: 5, dueAt: DUE, lateDueAt: LATE,
  sections: [{ id: 'pr', role: 'practice', title: 'Practice', questions: ['a', 'b', 'c', 'd'].map((id) => ({ questionId: id, activityRole: 'practice', type: 'freeResponse', prompt: 'Solve.' })) }],
  ...extra,
});
const right = { status: 'correct', partialCredit: 100, attemptCount: 1, totalAttempts: 1 };
const answered = (count) => Object.fromEntries(Array.from({ length: count }, (_, index) => [index, right]));
const student = (id, count, extra = {}) => ({ id, displayName: `Student ${id}`, gradesByAssignment: count ? { asn: answered(count) } : {}, ...extra });

test('closed: the sentence says the blanks count as 0, which is what the grade does', () => {
  const split = splitGrade({ assignment: lesson(), tracker: answered(1) });
  assert.equal(split.score, 25);
  assert.equal(gradeSentence(split, true), 'Closed. 1 of 4 answered, 100% correct on those. The 3 unanswered questions count as 0.');
  assert.match(gradeSentence(splitGrade({ assignment: lesson(), tracker: answered(3) }), true), /The 1 unanswered question counts as 0\.$/);
});

test('open: every sentence is exactly the one it was', () => {
  [0, 1, 4].forEach((count) => {
    const split = splitGrade({ assignment: lesson(), tracker: answered(count) });
    assert.equal(gradeSentence(split, false), explainGrade(split));
  });
  assert.match(gradeSentence(splitGrade({ assignment: lesson(), tracker: answered(1) })), /missing evidence, not wrong evidence/);
});

test('no "count as 0" where the grade does not count them: finished, or no score', () => {
  assert.equal(gradeSentence(splitGrade({ assignment: lesson(), tracker: answered(4) }), true), null);
  const noScore = { ...splitGrade({ assignment: lesson(), tracker: answered(1) }), score: null };
  assert.equal(gradeSentence(noScore, true), explainGrade(noScore));
});

test('each student closes at their own final deadline', () => {
  const extended = lesson({ studentOverrides: { late: { lateDueAt: '2026-12-24T22:00:00.000Z' } } });
  assert.equal(closedForStudent({ assignment: extended, student: student('s'), nowValue: BEFORE }), false);
  assert.equal(closedForStudent({ assignment: extended, student: student('s'), nowValue: AFTER }), true);
  assert.equal(closedForStudent({ assignment: extended, student: student('late'), nowValue: AFTER }), false, 'an extension keeps this student open');
  assert.equal(closedForStudent({ assignment: lesson({ dueAt: null, lateDueAt: null }), student: student('s'), nowValue: AFTER }), false, 'no deadline never closes');
});

test('the class summary closes only when nobody unfinished can still work', () => {
  const extended = lesson({ studentOverrides: { late: { lateDueAt: '2026-12-24T22:00:00.000Z' } } });
  const closed = (assignment, roster, nowValue = AFTER) => closedForEveryone({ assignment, progress: classGradeProgress({ assignment, roster }), nowValue });
  assert.equal(closed(lesson(), [student('a', 1), student('b', 0)]), true);
  assert.equal(closed(lesson(), [student('a', 1), student('b', 0)], BEFORE), false);
  assert.equal(closed(extended, [student('a', 1), student('late', 1)]), false, 'one student with an extension part way through');
  assert.equal(closed(extended, [student('a', 1), student('late', 0)]), false, 'or not started');
  assert.equal(closed(lesson(), [student('a', 4)]), false, 'everyone finished: the summary is as it was');
  assert.equal(closed(lesson({ assessmentPolicy: { mode: 'testCycle' }, assignmentType: 'testCycle' }), [student('a', 1)]), false, 'a Test Cycle\'s grade is its Test');
  assert.equal(closedForEveryone({ assignment: lesson(), progress: null, nowValue: AFTER }), false, 'grades not loaded yet');
});

test('the gradebook reads these words, and never for a Test Cycle or a grade the teacher set whole', () => {
  const read = (file) => executableSource(readFileSync(new URL(`../../src/${file}`, import.meta.url), 'utf8'));
  const view = read('app/teacher/gradebookTabView.jsx');
  assert.match(view, /gradeSentence\(gradeSplit, !testCycleRow && !assignmentOverride && closedForStudent\(\{ assignment: selectedAssignment, student, nowValue: now \}\)\)/);
  assert.match(view, /closed=\{closedForEveryone\(\{ assignment: selectedAssignment, progress: gradebookProgress, nowValue: now \}\)\}/);
  const bar = read('components/teacher/GradebookAssignmentBar.jsx');
  assert.match(bar, /label: closed \? 'Not finished' : 'In progress'/);
  assert.match(bar, /closed \? 'Closed\. Nobody answered every question\.' : 'Nobody has finished yet\.'/);
});
