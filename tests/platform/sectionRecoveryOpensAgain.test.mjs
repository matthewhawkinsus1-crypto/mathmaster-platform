// A TURNED-IN RECOVERY OPENS AGAIN WHEN A TEACHER GIVES MORE TIME (the owner, 2026-12-23, question 2.3).
//
// WRITTEN AHEAD OF THE CODE, AND RED ON PURPOSE: it needs cut 1
// (sectionRecoveryTurnIn.mjs) and the second grading cut
// (docs/plans/2026-12-23-recovery-opens-again-design.md). Not offered for merge.
//
// The rule only. A made-up lesson, class and student; no Firestore.

import test from 'node:test';
import assert from 'node:assert/strict';

import { RECOVERY_STATE } from '../../functions/shared/sectionRecoveryEligibility.mjs';
import { RECOVERY_ACTION, buildSectionRecoveryContext, nextRecoveryPracticeItem } from '../../functions/shared/sectionRecoveryService.mjs';
import { runSectionRecoveryAction, submitRecoveryAnswers } from '../../functions/shared/sectionRecoveryActions.mjs';
import { decideRecoveryTurnIn } from '../../functions/shared/sectionRecoveryTurnIn.mjs';
import { reproduceFamilyQuestionFromPin } from '../../functions/shared/questionFamilyInstance.mjs';
import { planSeatAdditions } from '../../functions/shared/questionGenerationIdentity.mjs';
import { getStoredAssignmentQuestions } from '../../src/platform/contract/storedAssignmentV5.js';

const CLASS = 'class-A';
const STUDENT = 'student-07';
const CLOSE = Date.parse('2026-10-01T23:00:00Z');
const BEFORE = CLOSE - 3_600_000;
const NEW_CLOSE = CLOSE + 3 * 86_400_000;
const DURING = CLOSE + 86_400_000;
const AFTER = NEW_CLOSE + 60_000;
const iso = (ms) => new Date(ms).toISOString();

const zeros = (questionId, questionWeight) => ({ questionId, type: 'multiAnswer', prompt: 'Find the zeros.', questionWeight, questionFamily: { id: 'functions.identifyZeros' } });
// The only question on its skill: when it cannot be graded, today's rule holds the whole Recovery.
const intercepts = (questionId, questionWeight, constraints) => ({ questionId, type: 'multiAnswer', prompt: 'Find both intercepts.', questionWeight, questionFamily: { id: 'functions.identifyIntercepts', ...(constraints ? { constraints } : {}) } });
const lesson = (closesAtMs, retuned) => {
  const assignment = {
    id: 'asg-opens-again', schemaVersion: 5, title: 'Opens again (synthetic)', assignedClassIds: [CLASS],
    dueAt: '2026-09-01T20:00:00Z', lateDueAt: iso(closesAtMs), dol: { instructionDate: '2026-09-01' },
    sections: [{ id: 'dol', role: 'dol', title: 'DOL', questions: [zeros('d1', 4), zeros('d2', 3), intercepts('d3', 3, retuned)] }],
  };
  assignment.generationSeats = { byClassId: { [CLASS]: planSeatAdditions({ assignment, classId: CLASS, studentIds: ['student-01', STUDENT] }) } };
  return assignment;
};
const missed = { status: 'expired', attemptCount: 1, totalAttempts: 1, variantIndex: 0 };
const context = ({ closesAtMs = NEW_CLOSE, now = DURING, record, privateOverride, retuned } = {}) => {
  const assignment = lesson(closesAtMs, retuned);
  const questions = getStoredAssignmentQuestions(assignment);
  return buildSectionRecoveryContext({
    assignment, section: 'dol', questions, tracker: { 0: missed, 1: missed, 2: missed },
    sectionEntries: questions.map((question, storageIndex) => ({ storageIndex, question })),
    sectionOriginal: { score: 0, attempted: 3, total: 3 },
    record, studentId: STUDENT, classId: CLASS, classPeriod: '1', schedule: null, supportEvents: [], privateOverride,
    sectionModeFor: () => 'personalized', nowValue: now,
  });
};
const answer = (item, right = true) => {
  const { instance } = reproduceFamilyQuestionFromPin({
    question: getStoredAssignmentQuestions(lesson(CLOSE))[item.storageIndex], assignmentId: 'asg-opens-again', storageIndex: item.storageIndex, pin: item.pin,
  });
  const points = instance.answer.kind === 'points';
  const ids = points ? ['xIntercept', 'yIntercept'] : ['smallerZero', 'largerZero'];
  const values = !right ? (points ? ['(9998, 0)', '(0, 9999)'] : ['9998', '9999'])
    : points ? [`(${instance.answer.value.xIntercept.join(', ')})`, `(${instance.answer.value.yIntercept.join(', ')})`]
      : [String(instance.values.low), String(instance.values.high)];
  return { kind: 'fields', type: 'multiAnswer', value: '', fields: ids.map((id, index) => ({ id, value: values[index], isComplete: true })) };
};
const submit = (record, responses, extra = {}) => runSectionRecoveryAction({ context: context({ record, ...extra }), action: RECOVERY_ACTION.SUBMIT, payload: { responses }, at: DURING });
const turnIn = (record, responses, closedAt, now) => submitRecoveryAnswers({ context: context({ record, closesAtMs: closedAt, now }), responses, turnedIn: { closedAt }, at: closedAt });

const started = (() => {
  let record = null;
  for (let step = 0; step < 24; step += 1) {
    const now = context({ closesAtMs: CLOSE, now: BEFORE, record });
    if (now.eligibility.state !== RECOVERY_STATE.LOCKED) break;
    const item = nextRecoveryPracticeItem(now);
    record = runSectionRecoveryAction({ context: now, action: RECOVERY_ACTION.PRACTICE, payload: { pin: item.pin, practiceIndex: item.practiceIndex, response: answer(item) }, at: BEFORE + step }).record;
  }
  return runSectionRecoveryAction({ context: context({ closesAtMs: CLOSE, now: BEFORE, record }), action: RECOVERY_ACTION.START, at: BEFORE + 100 }).record;
})();
const [r1, r2, r3] = started.plan.items;
/** One right answer of three saved, turned in as time ended: 4 of 10. */
const turnedIn = turnIn(started, { [r1.itemId]: answer(r1) }, CLOSE, CLOSE + 30_000).record;

test('the fixture: one of three turned in, and nothing is open while the date stands', () => {
  assert.equal(turnedIn.status, 'completed');
  assert.equal(turnedIn.rawScore, 40);
  assert.deepEqual(turnedIn.turnedInAtClose, { closedAt: iso(CLOSE) });
  assert.equal(context({ closesAtMs: CLOSE, record: turnedIn }).eligibility.state, RECOVERY_STATE.COMPLETED);
});

test('a later date opens it again, and the score already earned is not touched', () => {
  const again = context({ record: turnedIn });
  assert.equal(again.eligibility.state, RECOVERY_STATE.IN_PROGRESS);
  assert.equal(again.eligibility.endsAtMs, NEW_CLOSE);
  assert.equal(again.record.status, 'completed', 'worked out from the dates: nothing is written, so the grade stands meanwhile');
  assert.equal(again.record.rawScore, 40);
});

test('only the blanks are open: a marked answer is kept byte for byte, whatever is sent for it', () => {
  const { record } = submit(turnedIn, { [r1.itemId]: answer(r1, false), [r2.itemId]: answer(r2) });
  assert.deepEqual(record.results[r1.itemId], turnedIn.results[r1.itemId]);
  assert.equal(record.results[r2.itemId].isCorrect, true);
  assert.equal(record.rawScore, 70);
  assert.equal(record.recordedScoreAtCompletion, 70);
});

test('wrong answers in the new time do not lower the score', () => {
  const { record } = submit(turnedIn, { [r2.itemId]: answer(r2, false), [r3.itemId]: answer(r3, false) });
  assert.equal(record.rawScore, 40);
  assert.equal(record.recordedScoreAtCompletion, 40);
});

test('an answer MathMaster cannot grade does not take the earned score away', () => {
  // The teacher re-tuned Q3 meanwhile: its question no longer replays, and nothing else covers its skill.
  const retuned = { interceptRange: [-3, 3] };
  const first = submit({ ...started }, { [r1.itemId]: answer(r1), [r3.itemId]: answer(r3) }, { retuned }).record;
  assert.equal(first.status, 'held', 'the fixture: on a first submission this is a hold, with no score');
  const { record } = submit(turnedIn, { [r3.itemId]: answer(r3) }, { retuned });
  assert.equal(record.status, 'completed');
  assert.equal(record.rawScore, 40);
  assert.equal(record.recordedScoreAtCompletion, 40);
});

test('the new time ends: new saved answers are turned in, and with none nothing is written', () => {
  const closed = context({ record: turnedIn, now: AFTER });
  assert.deepEqual(decideRecoveryTurnIn({ context: closed }), { action: 'turn-in', closesAtMs: NEW_CLOSE });
  const outcome = turnIn(turnedIn, { [r1.itemId]: answer(r1), [r3.itemId]: answer(r3) }, NEW_CLOSE, AFTER);
  assert.equal(outcome.record.rawScore, 70);
  assert.deepEqual(outcome.record.turnedInAtClose, { closedAt: iso(NEW_CLOSE) });
  assert.equal(turnIn(turnedIn, { [r1.itemId]: answer(r1) }, NEW_CLOSE, AFTER), null, 'only the answer already turned in');
});

test('not opened: submitted by the student, every question answered, or the date moved back', () => {
  const all = { [r1.itemId]: answer(r1), [r2.itemId]: answer(r2, false), [r3.itemId]: answer(r3, false) };
  const submitted = runSectionRecoveryAction({ context: context({ closesAtMs: CLOSE, now: BEFORE, record: started }), action: RECOVERY_ACTION.SUBMIT, payload: { responses: { [r1.itemId]: answer(r1) } }, at: BEFORE }).record;
  for (const [why, options] of [
    ['the student pressed Submit', { record: submitted }],
    ['nothing was left blank', { record: turnIn(started, all, CLOSE, CLOSE + 30_000).record }],
    ['the date is the one it closed at', { record: turnedIn, closesAtMs: CLOSE }],
  ]) assert.equal(context(options).eligibility.state, RECOVERY_STATE.COMPLETED, why);
});

test('a student\'s own later date opens it; a Late Pass does not', () => {
  const own = (extra) => ({ studentId: STUDENT, assignmentId: 'asg-opens-again', lateDueAt: iso(NEW_CLOSE), ...extra });
  const state = (privateOverride) => context({ closesAtMs: CLOSE, record: turnedIn, privateOverride }).eligibility.state;
  assert.equal(state(own()), RECOVERY_STATE.IN_PROGRESS);
  assert.equal(state(own({ latePass: { lateDueAt: iso(NEW_CLOSE), cutoffBefore: iso(CLOSE) } })), RECOVERY_STATE.COMPLETED);
});
