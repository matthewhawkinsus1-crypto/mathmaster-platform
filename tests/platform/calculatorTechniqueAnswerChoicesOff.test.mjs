/*
 * G9, TEST THE ANSWER CHOICES (evidence only) — WITH THE SWITCH OFF, AS SHIPPED.
 *
 * While CALCULATOR_TECHNIQUES is off nothing changes for anyone: even if a
 * submission carried G9's evidence, the stored attempt is byte for byte the
 * attempt stored without it, through the attempt policy and through the
 * server's ingestion. The browser never builds it (QuestionEngine.jsx folds
 * the line to `supportUsage` alone; the build's every file is main's, as
 * slice-patches/README.md records).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const { CALCULATOR_TECHNIQUES, calculatorTechniquesOn } = await import('../../functions/shared/learningDesignSwitches.mjs');
const { normalizeQuestionRecord, recordQuestionAttempt } = await import('../../functions/shared/attemptPolicy.mjs');
const { buildIngestedAttempt, normalizeSubmissionEnvelope } = await import('../../functions/shared/submissionIngestion.mjs');
const { buildSubmissionEnvelope } = await import('../../functions/shared/submissionEnvelope.mjs');

const EVIDENCE = Object.freeze({ techniqueId: 'testTheAnswerChoices', choicesChecked: 3 });
const USAGE = Object.freeze({ calculatorUsed: true, accommodations: [], modifications: [], hintUsed: false });
const withEvidence = { ...USAGE, calculatorTechniqueEvidence: EVIDENCE };

const ITEM = Object.freeze({
  questionId: 'q-mc',
  type: 'multipleChoice',
  prompt: 'Which value of x makes 3x + 2 = 14 true?',
  calculatorPolicy: 'graphing',
  answerFields: [{ id: 'a', inputProfile: 'choice', options: ['2', '4', '6', '8'] }],
  correctAnswer: '4',
  acceptedAnswers: ['4'],
});
const assignment = () => ({
  id: 'A1', schemaVersion: 5, title: 'STAAR review', assignedClassIds: ['class-a'], releaseAt: '2026-09-01T00:00:00Z', dueAt: '2026-09-20', lateDueAt: '2026-09-21',
  sections: [{ id: 's-practice', role: 'practice', questions: [ITEM] }],
});
const ingest = (supportUsage) => buildIngestedAttempt({
  envelope: normalizeSubmissionEnvelope(buildSubmissionEnvelope({
    actionId: 'act-mc', kind: 'ordinarySubmission', studentId: 'S1', assignmentId: 'A1', questionIndex: 0, questionId: ITEM.questionId,
    activityRole: 'practice', capturedAt: Date.parse('2026-09-14T15:20:00Z'), previousTotalAttempts: 0,
    record: { status: 'correct', attemptCount: 1, totalAttempts: 1, partialCredit: 100, bestPartialCredit: 100, supportUsage },
    response: { fields: { a: '4' }, answer: '4' },
    supportUsage,
  })),
  assignment: assignment(),
  question: { ...ITEM, activityRole: 'practice' },
  canonicalRecord: null,
  gradeDocument: { studentId: 'S1', classId: 'class-a', gradesByAssignment: {} },
  ingestedAt: Date.parse('2026-09-14T15:20:05Z'),
});

test('the switch is off as shipped', () => {
  assert.equal(CALCULATOR_TECHNIQUES, false);
  assert.equal(calculatorTechniquesOn(), false);
});

test('off: the attempt policy stores exactly what it stores today, evidence or none', () => {
  const at = '2026-09-14T15:20:00.000Z';
  const without = recordQuestionAttempt({ record: null, isCorrect: true, supportUsage: USAGE, occurredAt: at });
  const carried = recordQuestionAttempt({ record: null, isCorrect: true, supportUsage: withEvidence, occurredAt: at });
  assert.equal(JSON.stringify(carried), JSON.stringify(without));
  assert.equal('calculatorTechniqueEvidence' in carried.record.supportUsage, false);
  const stored = { status: 'correct', attemptCount: 1, supportUsage: withEvidence };
  assert.equal(JSON.stringify(normalizeQuestionRecord(stored)), JSON.stringify(normalizeQuestionRecord({ ...stored, supportUsage: USAGE })));
});

test('off: the server\'s ingestion stores a byte-identical attempt, evidence or none', () => {
  const without = ingest(USAGE);
  const carried = ingest(withEvidence);
  assert.equal(without.blocked, false, without.reason);
  assert.equal(without.record.supportUsage.calculatorUsed, true, 'the support usage does reach the stored attempt');
  assert.equal(JSON.stringify(carried.record), JSON.stringify(without.record));
  assert.equal(JSON.stringify(carried.evidenceEvent), JSON.stringify(without.evidenceEvent));
  assert.equal(JSON.stringify(carried.supportUsage), JSON.stringify(without.supportUsage));
  assert.doesNotMatch(JSON.stringify(carried), /calculatorTechniqueEvidence|testTheAnswerChoices/);
});

test('off: the browser builds no evidence; its one line is guarded by the build constant first', () => {
  const source = fs.readFileSync(new URL('../../src/QuestionEngine.jsx', import.meta.url), 'utf8');
  const uses = source.split('\n').filter((line) => /answerChoicesEvidence\(processedQuestion\)/.test(line));
  assert.equal(uses.length, 1);
  assert.match(source, /supportUsage: globalThis\.__CALCULATOR_TECHNIQUES__ && calculatorUsed && graphingCalculatorOffered\n\s+\? \{ \.\.\.supportUsage, \.\.\.answerChoicesEvidence\(processedQuestion\) \}\n\s+: supportUsage,/);
  const policy = fs.readFileSync(new URL('../../functions/shared/attemptPolicy.mjs', import.meta.url), 'utf8');
  const keeps = policy.split('\n').filter((line) => /keepTechniqueEvidence\(/.test(line));
  assert.equal(keeps.length, 2);
  for (const line of keeps) assert.match(line, /^\s+if \(\(globalThis\.__CALCULATOR_TECHNIQUES__ \?\? CALCULATOR_TECHNIQUES\)/);
});
