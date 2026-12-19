// SECURE TEST ITEM ANALYSIS: what is counted, and what is never shown
// (functions/shared/testItemAnalysis.mjs; the recommendations design, 8.1
// item 7 and section 10). Pure: sessions in, counts out.

import test from 'node:test';
import assert from 'node:assert/strict';

import { ANALYSIS_STAGES, MIN_ANSWERED, analyseReleasedTest, countedSession } from '../../functions/shared/testItemAnalysis.mjs';

const TERMINAL = new Set(['submitted', 'time_expired', 'force_submitted']);
const ASSIGNMENT = 'alg1-test-3';
const QUESTIONS = [
  { slotId: 'a2a#1', number: 1, label: 'Domain and range', alignmentKey: 'texas:A.2A' },
  { slotId: 'a2a#2', number: 2, label: 'Domain and range', alignmentKey: 'texas:A.2A' },
  { slotId: 'a3b#1', number: 3, label: 'Slope', alignmentKey: 'texas:A.3B' },
];

// One student's released Test: `answers` is { slotId: true | false | 'blank' | 'ungraded' }.
const session = (n, answers, { classId = 'p3', stage = 'test', status = 'submitted', released = true, assignmentId = ASSIGNMENT } = {}) => ({
  studentId: `s-${n}`,
  studentName: `Student ${n}`,
  classId,
  status,
  feedbackReleased: released,
  courseTest: { assignmentId, cycleStage: stage },
  responses: Object.fromEntries(Object.entries(answers).map(([slotId, mark], index) => [`q${index}`, {
    slotId,
    bankQuestionId: `bank-${slotId}`,
    alignmentKeys: [QUESTIONS.find((question) => question.slotId === slotId)?.alignmentKey].filter(Boolean),
    responsePayload: { value: `typed by ${n}` },
    ...(mark === 'blank' ? { unanswered: true, grading: { score: 0, isCorrect: false } } : {}),
    ...(mark === 'ungraded' ? { grading: null } : {}),
    ...(typeof mark === 'boolean' ? { grading: { score: mark ? 1 : 0, isCorrect: mark } } : {}),
  }])),
});
const analyse = (sessions, stage = 'test') => analyseReleasedTest({ sessions, assignmentId: ASSIGNMENT, stage, questions: QUESTIONS, terminalStates: TERMINAL, classNames: { p3: 'Algebra 1, period 3' } });
const range = (count) => Array.from({ length: count }, (_, index) => index + 1);

test('only a finished session whose results are released is counted; the rest are only said to be waiting', () => {
  const released = range(3).map((n) => session(n, { 'a2a#1': true }));
  const waiting = [
    session(10, { 'a2a#1': false }, { released: false }),
    session(11, { 'a2a#1': false }, { status: 'in_progress', released: true }),
  ];
  const result = analyse([...released, ...waiting]);
  assert.equal(result.released, true);
  assert.equal(result.students, 3);
  assert.equal(result.notYetReleased, 2);
  assert.deepEqual(result.items.map(({ item, answered, correct }) => ({ item, answered, correct })), [{ item: 'a2a#1', answered: 3, correct: 3 }]);
  assert.equal(countedSession(waiting[0], { assignmentId: ASSIGNMENT, stage: 'test', terminalStates: TERMINAL }), false);
  assert.equal(countedSession(waiting[1], { assignmentId: ASSIGNMENT, stage: 'test', terminalStates: TERMINAL }), false);
});

test('nothing released yet: no facts at all, only how many are waiting', () => {
  assert.deepEqual(analyse([session(1, { 'a2a#1': true }, { released: false })]), { released: false, stage: 'test', students: 0, notYetReleased: 1 });
  assert.deepEqual(analyse([]), { released: false, stage: 'test', students: 0, notYetReleased: 0 });
});

test('the test and the retest are counted apart, and another Test\'s sessions not at all', () => {
  const sessions = [
    ...range(2).map((n) => session(n, { 'a2a#1': false })),
    ...range(3).map((n) => session(20 + n, { 'a2a#1': true }, { stage: 'retest' })),
    session(30, { 'a2a#1': true }, { assignmentId: 'another-test' }),
  ];
  assert.deepEqual([analyse(sessions, 'test').students, analyse(sessions, 'retest').students], [2, 3]);
  assert.equal(analyse(sessions, 'retest').items[0].correct, 3);
  assert.deepEqual(ANALYSIS_STAGES, ['test', 'retest']);
  assert.throws(() => analyse(sessions, 'review'), /Unknown stage/);
  const options = { assignmentId: ASSIGNMENT, terminalStates: TERMINAL };
  assert.deepEqual([countedSession(sessions[2], { ...options, stage: 'test' }), countedSession(sessions[2], { ...options, stage: 'retest' })], [false, true]);
  assert.equal(countedSession(sessions[5], { ...options, stage: 'test' }), false);
});

test('a blank is unanswered and an answer not yet marked is ungraded: neither counts as wrong', () => {
  const sessions = [session(1, { 'a2a#1': 'blank' }), session(2, { 'a2a#1': 'ungraded' }), session(3, { 'a2a#1': false }), session(4, { 'a2a#1': true })];
  const [item] = analyse(sessions).items;
  assert.deepEqual({ answered: item.answered, correct: item.correct, unanswered: item.unanswered, ungraded: item.ungraded }, { answered: 2, correct: 1, unanswered: 1, ungraded: 1 });
});

test('a share correct is shown only from the minimum number of students who answered; fewer, the counts alone', () => {
  assert.equal(MIN_ANSWERED, 8);
  const below = analyse(range(MIN_ANSWERED - 1).map((n) => session(n, { 'a2a#1': n % 2 === 0, 'a3b#1': true })));
  assert.equal(below.items[0].percentCorrect, null);
  assert.equal(below.items[0].answered, MIN_ANSWERED - 1);
  const at = analyse(range(MIN_ANSWERED).map((n) => session(n, { 'a2a#1': n <= 6 })));
  assert.equal(at.items[0].percentCorrect, 75);
  // Blanks do not make up the number: eight students, one blank, is seven who answered.
  const withBlank = analyse(range(MIN_ANSWERED).map((n) => session(n, { 'a2a#1': n === 1 ? 'blank' : true })));
  assert.equal(withBlank.items[0].percentCorrect, null);
});

test('by TEKS, the minimum is of STUDENTS: two items answered by four students are eight responses, and no share', () => {
  const four = analyse(range(4).map((n) => session(n, { 'a2a#1': true, 'a2a#2': true })));
  const a2a = four.teks.find((entry) => entry.teks === 'texas:A.2A');
  assert.deepEqual({ items: a2a.items, answered: a2a.answered, studentsAnswered: a2a.studentsAnswered, percentCorrect: a2a.percentCorrect }, { items: 2, answered: 8, studentsAnswered: 4, percentCorrect: null });
  const eight = analyse(range(MIN_ANSWERED).map((n) => session(n, { 'a2a#1': true, 'a2a#2': n > 4 })));
  const shown = eight.teks.find((entry) => entry.teks === 'texas:A.2A');
  assert.deepEqual({ studentsAnswered: shown.studentsAnswered, correct: shown.correct, answered: shown.answered, percentCorrect: shown.percentCorrect }, { studentsAnswered: 8, correct: 12, answered: 16, percentCorrect: 75 });
});

test('items come in Test order with their number, label and TEKS; classes by id with their counts', () => {
  const result = analyse([
    session(1, { 'a3b#1': true, 'a2a#1': true }, { classId: 'p5' }),
    session(2, { 'a2a#1': false }, { classId: 'p3' }),
  ]);
  assert.deepEqual(result.items.map(({ item, number, label, teks }) => ({ item, number, label, teks })), [
    { item: 'a2a#1', number: 1, label: 'Domain and range', teks: ['texas:A.2A'] },
    { item: 'a3b#1', number: 3, label: 'Slope', teks: ['texas:A.3B'] },
  ]);
  assert.deepEqual(result.classes, [{ classId: 'p3', name: 'Algebra 1, period 3', students: 1 }, { classId: 'p5', name: null, students: 1 }]);
});

test('the answer names no student and holds nothing a student typed', () => {
  const result = analyse(range(MIN_ANSWERED).map((n) => session(n, { 'a2a#1': n > 2, 'a3b#1': 'blank' })));
  const text = JSON.stringify(result);
  assert.doesNotMatch(text, /s-\d|Student \d|typed by|studentId|studentName|responsePayload|bank-/);
});
