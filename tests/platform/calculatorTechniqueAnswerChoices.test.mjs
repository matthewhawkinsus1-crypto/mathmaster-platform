/*
 * G9, TEST THE ANSWER CHOICES (evidence only) — WITH THE SWITCH ON.
 *
 * What is kept: one small fact beside calculatorUsed in the attempt's
 * supportUsage, { techniqueId: 'testTheAnswerChoices', choicesChecked: 1..6 },
 * counted from the calculator's state at submit (never a key press). It is
 * never graded (the attempt's status and credit are the same with or without
 * it), never kept on a secure test (the secure functions name their support
 * fields one by one), and nowhere but the attempt: the assignment's support
 * summary and the evidence event do not take it.
 *
 * The build constant is set before anything is imported; this file is its own
 * process (node --test).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

globalThis.__CALCULATOR_TECHNIQUES__ = true;

const {
  MAX_CHOICES_CHECKED, choicesCheckedIn, numericChoices, techniqueEvidenceOf, testTheAnswerChoicesEvidence,
} = await import('../../functions/shared/calculatorTechniques/testTheAnswerChoices.mjs');
const { normalizeQuestionRecord, recordQuestionAttempt } = await import('../../functions/shared/attemptPolicy.mjs');
const { buildIngestedAttempt, normalizeSubmissionEnvelope } = await import('../../functions/shared/submissionIngestion.mjs');
const { buildSubmissionEnvelope } = await import('../../functions/shared/submissionEnvelope.mjs');
const { techniqueSnapshot } = await import('../../src/platform/calculatorTechnique/techniqueObserverBus.js');
const require = createRequire(import.meta.url);
const { safeSupportUsage } = require('../../functions/lib/secureExamItems.js');

const ITEM = Object.freeze({
  questionId: 'q-mc',
  type: 'multipleChoice',
  prompt: 'Which value of x makes 3x + 2 = 14 true?',
  calculatorPolicy: 'graphing',
  answerFields: [{ id: 'a', inputProfile: 'choice', options: ['2', '4', '6', '8'] }],
  correctAnswer: '4',
  acceptedAnswers: ['4'],
});
const state = (lines = [], tables = []) => techniqueSnapshot([
  ...lines.map((text, index) => ({ id: index + 1, text })),
  ...tables.map((x, index) => ({ id: 100 + index, type: 'table', formula: '3x+2', x })),
], [-10, 10, 10, -10]);

test('the item\'s numeric choices; a non-numeric or open item has none', () => {
  assert.deepEqual(numericChoices(ITEM), [2, 4, 6, 8]);
  assert.deepEqual(numericChoices({ answerFields: [{ inputProfile: 'choice', options: ['$12', '1/2', '-3.5'] }] }), [12, 0.5, -3.5]);
  assert.deepEqual(numericChoices({ answerFields: [{ inputProfile: 'choice', options: ['y = 2x', 'y = 3x'] }] }), []);
  assert.deepEqual(numericChoices({ answerFields: [{ inputProfile: 'math' }] }), []);
  assert.deepEqual(numericChoices({ type: 'multipleChoice', options: ['3/4', '2/3', '4/3'], answer: '3/4' }), [0.75, 2 / 3, 4 / 3], 'QuestionEngine\'s own multiple-choice shape');
  assert.equal(numericChoices({ answerFields: [{ inputProfile: 'choice', options: ['1', '2', '3', '4', '5', '6', '7', '8'] }] }).length, MAX_CHOICES_CHECKED);
});

test('a choice is tried when the calculator shows it substituted in brackets, in a table, or as x = the choice', () => {
  assert.equal(choicesCheckedIn(ITEM, state(['3(2)+2', '3(4)+2'])), 2);
  assert.equal(choicesCheckedIn(ITEM, state(['3*4+2'])), 0, 'a bare number tries nothing: the 2 and the 3 are the equation\'s own');
  assert.equal(choicesCheckedIn(ITEM, state(['x=6'])), 1);
  assert.equal(choicesCheckedIn(ITEM, state([], [[0, 2, 4, 6, 8]])), 4);
  assert.equal(choicesCheckedIn(ITEM, state(['y=3x+2', 'y=14'])), 0, 'a line in x names numbers, it tries none');
  assert.equal(choicesCheckedIn(ITEM, state(['y=(2)x+14'])), 0, 'a line in x is a function, not a substitution, even with a number in brackets');
  assert.equal(choicesCheckedIn(ITEM, state(['3(24)+2'])), 0, 'a number inside another number is not the choice');
  assert.equal(choicesCheckedIn(ITEM, state([])), 0);
  assert.equal(testTheAnswerChoicesEvidence(ITEM, state([])), null, 'nothing tried, nothing kept');
  assert.deepEqual(testTheAnswerChoicesEvidence(ITEM, state(['3(2)+2'], [[4, 6, 8]])), { techniqueId: 'testTheAnswerChoices', choicesChecked: 4 });
});

test('what is kept is bounded: a count of 1 to 6 and the technique\'s name, nothing else', () => {
  assert.deepEqual(techniqueEvidenceOf({ calculatorTechniqueEvidence: { techniqueId: 'testTheAnswerChoices', choicesChecked: 99, keys: 'abc', lines: ['y=2x'] } }), { techniqueId: 'testTheAnswerChoices', choicesChecked: 6 });
  assert.equal(techniqueEvidenceOf({ calculatorTechniqueEvidence: { techniqueId: 'somethingElse', choicesChecked: 2 } }), null);
  assert.equal(techniqueEvidenceOf({ calculatorTechniqueEvidence: { techniqueId: 'testTheAnswerChoices', choicesChecked: 0 } }), null);
  assert.equal(techniqueEvidenceOf({ calculatorTechniqueEvidence: 'three' }), null);
});

const USAGE = Object.freeze({ calculatorUsed: true, accommodations: [], modifications: [] });
const EVIDENCE = Object.freeze({ techniqueId: 'testTheAnswerChoices', choicesChecked: 3 });

test('on: the attempt keeps it beside calculatorUsed, and keeps it when the record is read again; the grade is the same', () => {
  const at = '2026-09-14T15:20:00.000Z';
  const without = recordQuestionAttempt({ record: null, isCorrect: false, supportUsage: USAGE, occurredAt: at });
  const carried = recordQuestionAttempt({ record: null, isCorrect: false, supportUsage: { ...USAGE, calculatorTechniqueEvidence: EVIDENCE }, occurredAt: at });
  assert.deepEqual(carried.record.supportUsage.calculatorTechniqueEvidence, EVIDENCE);
  assert.deepEqual(carried.result, without.result, 'never graded');
  const { supportUsage: _a, ...restCarried } = carried.record;
  const { supportUsage: _b, ...restWithout } = without.record;
  assert.deepEqual(restCarried, restWithout);
  assert.deepEqual(normalizeQuestionRecord(carried.record).supportUsage.calculatorTechniqueEvidence, EVIDENCE);
  assert.equal('calculatorTechniqueEvidence' in normalizeQuestionRecord(without.record).supportUsage, false, 'a record without it keeps its shape');
});

test('on: through the server\'s ingestion it is in the attempt only, and the server\'s grade is unchanged', () => {
  const ingest = (supportUsage) => buildIngestedAttempt({
    envelope: normalizeSubmissionEnvelope(buildSubmissionEnvelope({
      actionId: 'act-mc', kind: 'ordinarySubmission', studentId: 'S1', assignmentId: 'A1', questionIndex: 0, questionId: ITEM.questionId,
      activityRole: 'practice', capturedAt: Date.parse('2026-09-14T15:20:00Z'), previousTotalAttempts: 0,
      record: { status: 'correct', attemptCount: 1, totalAttempts: 1, partialCredit: 100, bestPartialCredit: 100, supportUsage },
      response: { fields: { a: '4' }, answer: '4' },
      supportUsage,
    })),
    assignment: { id: 'A1', schemaVersion: 5, title: 'STAAR review', assignedClassIds: ['class-a'], releaseAt: '2026-09-01T00:00:00Z', dueAt: '2026-09-20', lateDueAt: '2026-09-21', sections: [{ id: 's', role: 'practice', questions: [ITEM] }] },
    question: { ...ITEM, activityRole: 'practice' },
    canonicalRecord: null,
    gradeDocument: { studentId: 'S1', classId: 'class-a', gradesByAssignment: {} },
    ingestedAt: Date.parse('2026-09-14T15:20:05Z'),
  });
  const without = ingest(USAGE);
  const carried = ingest({ ...USAGE, calculatorTechniqueEvidence: EVIDENCE });
  assert.deepEqual(carried.record.supportUsage.calculatorTechniqueEvidence, EVIDENCE);
  assert.equal(carried.record.status, without.record.status);
  assert.equal(carried.record.partialCredit, without.record.partialCredit);
  assert.equal(carried.gradedBy, without.gradedBy);
  assert.doesNotMatch(JSON.stringify(carried.supportUsage), /calculatorTechniqueEvidence/, 'not in the assignment\'s support summary');
  assert.doesNotMatch(JSON.stringify(carried.evidenceEvent), /calculatorTechniqueEvidence/, 'not in the evidence event');
});

test('never on a secure test: the secure functions keep only the support fields they name', () => {
  const secure = safeSupportUsage({ ...USAGE, calculatorTechniqueEvidence: EVIDENCE });
  assert.deepEqual(Object.keys(secure).sort(), ['accommodations', 'calculatorUsed', 'modifications', 'teacherAssisted']);
});
