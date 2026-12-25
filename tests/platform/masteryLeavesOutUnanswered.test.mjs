// "Questions a student has not answered are left out." The sentence stands above the mastery matrix, so it is held to
// what the engine does: the same percentage with twenty unanswered questions beside the answered ones, or none.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildStudentMasteryProfile } from '../../src/masteryEngine.js';
import { emptyQuestionRecord } from '../../functions/shared/attemptPolicy.mjs';

const question = (id) => ({ questionId: id, type: 'literal', prompt: 'Solve.', dok: 2, activityRole: 'classwork', alignments: [{ framework: 'teks', code: 'A.5A', role: 'primary' }] });
const answered = (correct) => ({ status: correct ? 'correct' : 'expired', totalAttempts: correct ? 1 : 3, attemptCount: correct ? 1 : 3, lastAttemptAt: Date.now() - 86400000 });
const score = (asked, records) => {
  const lesson = { id: 'a', title: 'A lesson', assignmentType: 'classwork', dueDate: '2026-01-01T12:00:00.000Z', questions: Array.from({ length: asked }, (_, index) => question(`q${index}`)) };
  return buildStudentMasteryProfile({ student: { id: 's1', gradesByAssignment: { a: records } }, assignments: [lesson] }).teks['A.5A'];
};

test('questions a student has not answered do not change the percentage, on a lesson long due', () => {
  const mine = { 0: answered(true), 1: answered(true), 2: answered(true), 3: answered(false) };
  const alone = score(4, mine);
  assert.ok(alone.score > 50 && alone.score < 100, `${alone.score}`);
  assert.equal(score(24, mine).score, alone.score, 'no record for the other twenty');
  const opened = Object.fromEntries(Array.from({ length: 20 }, (_, index) => [index + 4, emptyQuestionRecord()]));
  assert.equal(score(24, { ...mine, ...opened }).score, alone.score, 'nor for one opened and left');
});

test('the sentence is on the page once', () => {
  const page = readFileSync(new URL('../../src/TexasStandardsDashboard.jsx', import.meta.url), 'utf8');
  assert.equal(page.split('Questions a student has not answered are left out.').length, 2);
});
