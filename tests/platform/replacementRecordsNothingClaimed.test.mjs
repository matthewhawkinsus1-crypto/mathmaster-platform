/*
 * A REPLACEMENT DELIVERY EITHER STARTS A NEW VERSION OR CHANGES NOTHING.
 *
 * It carries no answer, so the server has nothing in it to grade, and no part
 * of the record it carries is written unless the server's own record
 * authorizes the reset (functions/shared/submissionIngestion.mjs,
 * buildIngestedAttempt). The callable is proven on the emulator in
 * tests/integration/callableBoundaries/replacementVerdictIngestion.test.mjs.
 */
import test from 'node:test';
import assert from 'node:assert/strict';

import { buildIngestedAttempt, buildSubmissionEnvelope, decideSubmissionIngestion, normalizeSubmissionEnvelope } from '../../functions/shared/submissionIngestion.mjs';
import { normalizeQuestionRecord, requestReplacementQuestion } from '../../functions/shared/attemptPolicy.mjs';
import { SUBMISSION_DISPOSITION, retainsStudentWork } from '../../functions/shared/studentSubmissionDisposition.mjs';

const ASSIGNMENT = Object.freeze({ id: 'A1', schemaVersion: 5, releaseAt: '2026-09-01T00:00:00Z' });
const CAPTURED_AT = Date.parse('2026-09-14T15:00:00Z');
const ROLES = ['dol', 'classwork', 'practice', 'warmup', 'quiz'];
const questionFor = (role) => ({ questionId: 'q-1', type: 'literal', prompt: 'Solve A = bh for h.', equation: 'A = bh', solveFor: 'h', acceptedAnswers: ['A/b'], activityRole: role });
let serial = 0;

const envelopeFor = ({ role = 'classwork', kind = 'questionReplacement', record, previousTotalAttempts = 0, variantIndex = record?.variantIndex || 0, response = null }) => (
  normalizeSubmissionEnvelope(buildSubmissionEnvelope({
    actionId: `act-replacement-${(serial += 1)}`, kind, studentId: 'S1', assignmentId: ASSIGNMENT.id,
    questionIndex: 0, questionId: 'q-1', variantIndex, activityRole: role, capturedAt: CAPTURED_AT,
    previousTotalAttempts, record, response,
  }))
);
const build = ({ role = 'classwork', canonical, ...rest }) => buildIngestedAttempt({
  envelope: envelopeFor({ role, ...rest }), assignment: ASSIGNMENT, question: questionFor(role), canonicalRecord: canonical,
  gradeDocument: {}, ingestedAt: CAPTURED_AT + 1000,
});
const decide = ({ canonical, envelope }) => decideSubmissionIngestion({
  envelope, assignmentExists: true, gradeRecordExists: true, authorizedForClass: true, assignmentClosedAtCapture: false,
  question: questionFor('classwork'), canonicalRecord: canonical, now: CAPTURED_AT + 1000,
});

const CLAIMS = { status: 'correct', partialCredit: 100, bestPartialCredit: 100, attemptCount: 1, totalAttempts: 1, stepGrades: [{ kind: 'x', earned: 1, possible: 1 }], partGrades: [{ id: 'a', score: 1 }] };
const NOT_EXPIRED = [
  ['no record yet', null],
  ['viewed only', { status: 'unattempted', timeSpent: 40 }],
  ['wrong once', { status: 'attempted', attemptCount: 1, totalAttempts: 1, partialCredit: 25, bestPartialCredit: 25, lastSubmissionId: 'act-original', gradedBy: 'server' }],
  ['already correct', { status: 'correct', attemptCount: 1, totalAttempts: 1, partialCredit: 100, bestPartialCredit: 100, lastSubmissionId: 'act-original', gradedBy: 'server' }],
];

test('in every role, a replacement for a question that is not expired leaves the server\'s record as it stands', () => {
  for (const role of ROLES) for (const [name, canonical] of NOT_EXPIRED) for (const variantIndex of [0, 1]) {
    const built = build({ role, canonical, record: { ...CLAIMS, variantIndex }, previousTotalAttempts: canonical?.totalAttempts || 0 });
    const label = `${role}, ${name}, version ${variantIndex}`;
    assert.equal(built.final, true, label);
    assert.equal(built.reason, 'replacement-not-authorized', label);
    assert.equal(built.gradedBy, null, label);
    assert.deepEqual(built.record, normalizeQuestionRecord(canonical), label);
    for (const field of ['gradingEvidence', 'evidenceEvent', 'classworkGrade', 'dolGrade', 'assignmentTracker']) assert.equal(built[field], undefined, `${label}: ${field}`);
  }
});

test('an expired question whose version does not move forward is left as it stands too', () => {
  const canonical = { status: 'expired', attemptCount: 3, totalAttempts: 3, partialCredit: 40, bestPartialCredit: 40, variantIndex: 2, lastSubmissionId: 'act-third' };
  const built = build({ canonical, record: { ...CLAIMS, variantIndex: 2 }, previousTotalAttempts: 3 });
  assert.equal(built.reason, 'replacement-not-authorized');
  assert.deepEqual(built.record, normalizeQuestionRecord(canonical));
});

test('the authorized reset still starts the new version, and takes no credit from the claim', () => {
  const canonical = { status: 'expired', attemptCount: 3, totalAttempts: 3, partialCredit: 40, bestPartialCredit: 40, variantIndex: 0 };
  const honest = build({ canonical, record: requestReplacementQuestion(canonical), previousTotalAttempts: 3 });
  assert.equal(honest.final, undefined);
  assert.deepEqual([honest.record.status, honest.record.variantIndex, honest.record.attemptCount, honest.record.totalAttempts, honest.record.bestPartialCredit], ['unattempted', 1, 0, 3, 40]);
  const claiming = build({ canonical, record: { ...CLAIMS, variantIndex: 1 }, previousTotalAttempts: 3 });
  assert.equal(claiming.record.status, 'unattempted');
  assert.equal(claiming.record.partialCredit, 0);
  assert.equal(claiming.record.bestPartialCredit, 40, 'never above what the server already held');
});

test('an honest second tap sends a copy of the reset the server already has, and changes nothing', () => {
  const first = requestReplacementQuestion({ status: 'expired', attemptCount: 3, totalAttempts: 3, partialCredit: 40, bestPartialCredit: 40 });
  const second = requestReplacementQuestion(first);
  assert.deepEqual(second, first, 'the device sends the record it has');
  const built = build({ canonical: first, record: second, previousTotalAttempts: 3 });
  assert.equal(built.final, true);
  assert.deepEqual(built.record, first);
});

/* THE HELD CASE. The student's last try was kept for a teacher, so the server
 * has not counted it: its record is not expired, though the device's is. */
test('a replacement that arrives after a try held for review waits in the queue, and is honoured once that try is recorded', () => {
  const twoTries = { status: 'attempted', attemptCount: 2, totalAttempts: 2, partialCredit: 0 };
  const onDevice = { status: 'expired', attemptCount: 3, totalAttempts: 3, partialCredit: 0 };
  const envelope = envelopeFor({ record: requestReplacementQuestion(onDevice), previousTotalAttempts: 3 });

  const waiting = decide({ canonical: twoTries, envelope });
  assert.equal(waiting.disposition, SUBMISSION_DISPOSITION.RETRYABLE);
  assert.equal(waiting.reason, 'awaiting-earlier-attempt');

  assert.equal(decide({ canonical: onDevice, envelope }).disposition, SUBMISSION_DISPOSITION.ACCEPTED);
  const built = build({ canonical: onDevice, record: requestReplacementQuestion(onDevice), previousTotalAttempts: 3 });
  assert.equal(built.final, undefined);
  assert.equal(built.record.variantIndex, 1);
});

test('an answer to a version the server never started is kept for the teacher, never dropped', () => {
  const canonical = { status: 'attempted', attemptCount: 3, totalAttempts: 3, partialCredit: 0, variantIndex: 0 };
  const answer = envelopeFor({ kind: 'ordinarySubmission', record: { status: 'attempted', totalAttempts: 4, variantIndex: 1 }, previousTotalAttempts: 3, variantIndex: 1, response: { kind: 'scalar', type: 'literal', value: 'A/b', fields: [] } });
  const decided = decide({ canonical, envelope: answer });
  assert.equal(decided.disposition, SUBMISSION_DISPOSITION.NEEDS_REVIEW);
  assert.equal(retainsStudentWork(decided.disposition), true);
});
