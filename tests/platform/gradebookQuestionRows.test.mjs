// THE GRADEBOOK'S QUESTION ROWS AFTER A RECOVERY (Grades, Details).
//
// A completed Recovery writes its section's score on every question of that
// section, so the section grade comes out right. The rows used to read that:
// three wrong answers said "67% credit", and full credit granted on one said
// "Teacher assigned · 67%". The rows now read the student's own answers; the
// grades do not move.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { gradebookQuestionRows } from '../../src/platform/teacher/gradebookQuestionRows.js';
import { canonicalPresentedAssignmentGrade, canonicalPresentedSectionGrade } from '../../src/platform/grading/canonicalGradeProjection.js';
import { getQuestionCredit, normalizeQuestionRecord } from '../../src/attemptPolicy.js';
import { executableSource, region } from './helpers/sourceContract.mjs';

const question = (id, role) => ({ questionId: id, activityRole: role, type: 'multiAnswer', prompt: 'Solve.', answerFields: [{ id: 'a', label: 'x', answer: '1' }] });
const assignment = {
  id: 'asn', schemaVersion: 5,
  sections: [
    { id: 'wu', role: 'warmup', title: 'Warm-Up', questions: [question('w1', 'warmup')] },
    { id: 'dol', role: 'dol', title: 'DOL', questions: ['d1', 'd2', 'd3'].map((id) => question(id, 'dol')) },
  ],
};
const AT = '2026-12-22T15:00:00.000Z';
const wrong = { status: 'expired', partialCredit: 0, attemptCount: 1, totalAttempts: 1, variantIndex: 0, lastAttemptAt: AT };
const right = { ...wrong, status: 'correct', partialCredit: 100 };
const student = (extra = {}) => ({
  id: 's1',
  gradesByAssignment: { asn: { 0: right, 1: wrong, 2: wrong, 3: wrong } },
  sectionRecoveryByAssignment: { asn: { dol: { status: 'completed', rawScore: 67, cap: 90, type: 'recovery', completedAt: AT } } },
  ...extra,
});
const fullCreditOn = (...indices) => ({
  teacherGradeOverridesByAssignment: { asn: Object.fromEntries(indices.map((index) => [index, { active: true, score: 100, totalAttempts: 1, variantIndex: 0, lastAttemptAt: AT }])) },
});
const credits = (rows, indices = [1, 2, 3]) => indices.map((index) => Math.round(getQuestionCredit(normalizeQuestionRecord(rows.tracker[index])) * 100));
const dolGrade = (row) => canonicalPresentedSectionGrade({ student: row, assignment, sectionKey: 'dol' });

test('three wrong answers show as wrong after a 67% Recovery, and the grade is still the Recovery\'s', () => {
  const row = student();
  const rows = gradebookQuestionRows({ student: row, assignment });
  assert.deepEqual(credits(rows), [0, 0, 0]);
  assert.deepEqual([1, 2, 3].map((index) => rows.tracker[index].status), ['expired', 'expired', 'expired']);
  assert.equal(dolGrade(row), 67);
  assert.ok(canonicalPresentedAssignmentGrade({ student: row, assignment }) > 25, 'the lesson grade counts the Recovery, not the rows');
});

test('full credit on one question shows on that question alone, as 100%', () => {
  const row = student(fullCreditOn(1));
  const rows = gradebookQuestionRows({ student: row, assignment });
  assert.deepEqual(credits(rows), [100, 0, 0]);
  assert.equal(rows.tracker[1].teacherGradeOverrideDisplay?.active, true, 'the row says the teacher assigned it');
  assert.equal(rows.tracker[2].teacherGradeOverrideDisplay, undefined);
  assert.equal(dolGrade(row), 67, 'the corrected original is 33, so the Recovery still counts');
});

test('one sentence says what the Recovery did, in the Recovery record\'s own words', () => {
  const note = (row) => gradebookQuestionRows({ student: row, assignment }).notes;
  assert.deepEqual(note(student()), [{ section: 'dol', text: 'Exit ticket: Recovery 67% replaced the original (0%). The questions below show the original answers.' }]);
  assert.match(note(student(fullCreditOn(1, 2, 3)))[0].text, /Recovery 67% did not beat the original \(100%\)\. Original kept\./);
});

test('no sentence without a Recovery score: none, started, held, or the original kept', () => {
  const withRecord = (record) => student({ sectionRecoveryByAssignment: record ? { asn: { dol: record } } : {} });
  [null, { status: 'inProgress' }, { status: 'held', rawScore: null }, { status: 'completed', rawScore: null }].forEach((record) => {
    const rows = gradebookQuestionRows({ student: withRecord(record), assignment });
    assert.deepEqual(rows.notes, [], JSON.stringify(record));
    assert.deepEqual(credits(rows), [0, 0, 0]);
  });
});

test('an exit ticket never answered has no records to show, even after a Recovery', () => {
  const row = student({ gradesByAssignment: { asn: { 0: right } } });
  const rows = gradebookQuestionRows({ student: row, assignment });
  assert.equal(rows.tracker[1], undefined);
  assert.match(rows.notes[0].text, /Recovery 67% replaced the original \(Missing\)\./);
  assert.deepEqual(gradebookQuestionRows({ student: { id: 'new' }, assignment }), { tracker: {}, notes: [] });
});

test('a Live Challenge Warm-Up still shows its result on the Warm-Up rows', () => {
  const challenge = { warmupChallengeByAssignment: { asn: { correct: 4, roundsAvailable: 5 } } };
  const before = student({ sectionRecoveryByAssignment: {}, gradesByAssignment: { asn: { 0: wrong } }, ...challenge });
  const rows = gradebookQuestionRows({ student: before, assignment });
  assert.equal(canonicalPresentedSectionGrade({ student: before, assignment, sectionKey: 'warmup' }), 80);
  assert.deepEqual(credits(rows, [0]), [80]);
});

test('the Details cards read these rows; the score above them still reads the projection', () => {
  const view = executableSource(readFileSync(new URL('../../src/app/teacher/gradebookTabView.jsx', import.meta.url), 'utf8'));
  const cards = region(view, 'questionRows.notes.map(', '<QuestionSignalNotes');
  assert.match(cards, /normalizeQuestionRecord\(questionRows\.tracker\[index\]\)/);
  assert.match(cards, /questionRows\.tracker\[index\] && <button/);
  assert.doesNotMatch(cards, /studentGrades\[index\]/);
  assert.match(view, /calculateGrade\(studentGrades, selectedAssignment/);
});
