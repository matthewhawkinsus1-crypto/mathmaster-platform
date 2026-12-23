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
import { awaitsRecoveryTurnIn, decideRecoveryTurnIn } from '../../functions/shared/sectionRecoveryTurnIn.mjs';
import { reproduceFamilyQuestionFromPin } from '../../functions/shared/questionFamilyInstance.mjs';
import { studentAssignmentView } from '../../functions/shared/studentAssignmentOverrides.mjs';
import { completedSectionRecoveries } from '../../functions/shared/sectionRecoveryProjection.mjs';
import { buildSectionRecoveryGradeState } from '../../functions/shared/sectionRecoveryGrade.mjs';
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

const zeros = (questionId, questionWeight, constraints) => ({ questionId, type: 'multiAnswer', prompt: 'Find the zeros.', questionWeight, questionFamily: { id: 'functions.identifyZeros', ...(constraints ? { constraints } : {}) } });
// The only question on its skill: when it cannot be graded, today's rule holds the whole Recovery.
const intercepts = (questionId, questionWeight, constraints) => ({ questionId, type: 'multiAnswer', prompt: 'Find both intercepts.', questionWeight, questionFamily: { id: 'functions.identifyIntercepts', ...(constraints ? { constraints } : {}) } });
/** `retuned` changes Q3's question and `retunedQ2` Q2's, so neither replays from its pin; `d3Weight` and `cap` are a teacher's later edits. */
const lesson = (closesAtMs, { retuned, retunedQ2, d3Weight = 3, cap } = {}) => {
  const assignment = {
    id: 'asg-opens-again', schemaVersion: 5, title: 'Opens again (synthetic)', assignedClassIds: [CLASS],
    dueAt: '2026-09-01T20:00:00Z', lateDueAt: closesAtMs === null ? null : iso(closesAtMs), ...(cap === undefined ? {} : { recoveryPolicy: { dol: { maxRecordedScore: cap } } }), dol: { instructionDate: '2026-09-01' },
    sections: [{ id: 'dol', role: 'dol', title: 'DOL', questions: [zeros('d1', 4), zeros('d2', 3, retunedQ2), intercepts('d3', d3Weight, retuned)] }],
  };
  assignment.generationSeats = { byClassId: { [CLASS]: planSeatAdditions({ assignment, classId: CLASS, studentIds: ['student-01', STUDENT] }) } };
  return assignment;
};
const missed = { status: 'expired', attemptCount: 1, totalAttempts: 1, variantIndex: 0 };
const context = ({ closesAtMs = NEW_CLOSE, now = DURING, record, privateOverride, original = 0, ...edits } = {}) => {
  const assignment = lesson(closesAtMs, edits);
  const questions = getStoredAssignmentQuestions(assignment);
  return buildSectionRecoveryContext({
    assignment, section: 'dol', questions, tracker: { 0: missed, 1: missed, 2: missed },
    sectionEntries: questions.map((question, storageIndex) => ({ storageIndex, question })),
    sectionOriginal: { score: original, attempted: 3, total: 3 },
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
const turnIn = (record, responses, closedAt, now, extra = {}) => submitRecoveryAnswers({ context: context({ record, closesAtMs: closedAt, now, ...extra }), responses, turnedIn: { closedAt }, at: closedAt });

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
const RETUNED = { retuned: { interceptRange: [-3, 3] } };
const stateOf = (options) => context(options).eligibility.state;
/** What the gradebook and Classroom read: worked out from the raw score, the record's own cap and today's original. */
const gradeOf = (record, originalScore) => buildSectionRecoveryGradeState({ section: 'dol', originalScore, rawRecoveryScore: completedSectionRecoveries({ dol: record }).dol?.rawScore ?? null, type: record.type, capOverride: record.cap }).recordedScore;
/** One right answer of three saved, turned in as time ended: 4 of 10. */
const turnedIn = turnIn(started, { [r1.itemId]: answer(r1) }, CLOSE, CLOSE + 30_000).record;

test('the fixture: one of three turned in, and nothing is open while the date stands', () => {
  assert.equal(turnedIn.status, 'completed');
  assert.equal(turnedIn.rawScore, 40);
  assert.equal(turnedIn.turnedInAtClose.closedAt, iso(CLOSE));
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
  const first = submit({ ...started }, { [r1.itemId]: answer(r1), [r3.itemId]: answer(r3) }, RETUNED).record;
  assert.equal(first.status, 'held', 'the fixture: on a first submission this is a hold, with no score');
  const { record } = submit(turnedIn, { [r3.itemId]: answer(r3) }, RETUNED);
  assert.equal(record.status, 'completed');
  assert.equal(record.rawScore, 40);
  assert.equal(record.recordedScoreAtCompletion, 40);
});

test('the new time ends: new saved answers are turned in, and with none nothing is written', () => {
  const closed = context({ record: turnedIn, now: AFTER });
  assert.deepEqual(decideRecoveryTurnIn({ context: closed }), { action: 'turn-in', closesAtMs: NEW_CLOSE });
  const outcome = turnIn(turnedIn, { [r1.itemId]: answer(r1), [r3.itemId]: answer(r3) }, NEW_CLOSE, AFTER);
  assert.equal(outcome.record.rawScore, 70);
  assert.equal(outcome.record.turnedInAtClose.closedAt, iso(NEW_CLOSE));
  assert.equal(stateOf({ record: outcome.record }), RECOVERY_STATE.COMPLETED, 'closed at the new date');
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

/* ------------------------------------------------ audit one's points, 2026-12-23 (G1 to G5) and one more (G6) */

test('G2: a second Submit closes it: the same questions cannot be sent again and again', () => {
  const { record } = submit(turnedIn, { [r2.itemId]: answer(r2) });
  assert.equal(record.rawScore, 70);
  assert.equal(stateOf({ record }), RECOVERY_STATE.COMPLETED);
  assert.throws(() => submit(record, { [r3.itemId]: answer(r3) }), { code: 'recovery-not-in-progress' });
});

test('G1, G2: a second completion that would score less keeps the score, says so, and still closes', () => {
  // A record whose score its own stored marks no longer add up to: the guard's only way to fire.
  const damaged = { ...turnedIn, rawScore: 90, recordedScoreAtCompletion: 90 };
  const { record } = submit(damaged, { [r2.itemId]: answer(r2) });
  assert.equal(record.rawScore, 90);
  assert.equal(record.status, 'completed');
  assert.equal(stateOf({ record }), RECOVERY_STATE.COMPLETED);
  assert.equal(record.history.length, damaged.history.length + 1, 'the history says the new time was used');
});

test('G1: a cap lowered in between: the raw score still rises, and the grade with it', () => {
  const { record } = submit(turnedIn, { [r2.itemId]: answer(r2) }, { cap: 30 });
  assert.equal(record.rawScore, 70);
  assert.equal(gradeOf(record, 0), 70, 'the cap is the one the Recovery started under');
  assert.equal(record.recordedScoreAtCompletion, 70, 'and the record says what the gradebook says');
});

test('G1: a blank\'s weight raised in between: a wrong answer moves nothing, whatever the original is', () => {
  const { record } = submit(turnedIn, { [r3.itemId]: answer(r3, false) }, { d3Weight: 20, original: 60 });
  assert.equal(record.rawScore, 40, 'the weights are the ones the first turn-in stored');
  assert.equal(record.results[r3.itemId].weight, 3);
  assert.equal(gradeOf(record, 60), 60);
  assert.equal(gradeOf(record, 20), 40, 'the original corrected down later: the Recovery still counts what it earned');
});

test('G1: the raw score rises under a higher original, though the grade does not move yet', () => {
  const { record } = submit(turnedIn, { [r2.itemId]: answer(r2) }, { original: 80 });
  assert.equal(record.rawScore, 70);
  assert.equal(gradeOf(record, 80), 80);
  assert.equal(gradeOf(record, 20), 70);
});

test('G3: one right and one MathMaster cannot grade: the right one counts, and nothing is held', () => {
  const { record } = submit(turnedIn, { [r2.itemId]: answer(r2), [r3.itemId]: answer(r3) }, RETUNED);
  assert.equal(record.status, 'completed');
  assert.equal(record.rawScore, 70);
  assert.equal(record.results[r3.itemId].status, 'unanswered', 'it stays the blank it was, worth 0');
  assert.equal(record.results[r3.itemId].credit, 0);
  assert.equal(stateOf({ record, ...RETUNED }), RECOVERY_STATE.COMPLETED);
});

test('G4: a question left out of the first score stays left out', () => {
  const retunedQ2 = { retunedQ2: { zeroRange: [-2, 2] } };
  const first = turnIn(started, { [r1.itemId]: answer(r1) }, CLOSE, CLOSE + 30_000, retunedQ2).record;
  assert.equal(first.results[r2.itemId].status, 'platform-unavailable', 'the fixture: Q2 could not be shown again');
  assert.equal(first.rawScore, 57);
  // The teacher put Q2 back since: MathMaster could mark it now, and it still is not asked.
  const { record } = submit(first, { [r2.itemId]: answer(r2, false), [r3.itemId]: answer(r3) });
  assert.deepEqual(record.results[r2.itemId], first.results[r2.itemId]);
  assert.equal(record.rawScore, 100);
});

test('G5: a class date moved inside a Late Pass opens it, until the class date and not the pass', () => {
  const HOUR = 3_600_000;
  const pass = CLOSE + 24 * HOUR;
  const moved = CLOSE + 6 * HOUR;
  const privateOverride = { studentId: STUDENT, assignmentId: 'asg-opens-again', lateDueAt: iso(pass), latePass: { lateDueAt: iso(pass), cutoffBefore: iso(CLOSE) } };
  const at = (now, closesAtMs = moved) => context({ record: turnedIn, closesAtMs, privateOverride, now }).eligibility;
  assert.equal(at(CLOSE + HOUR).state, RECOVERY_STATE.IN_PROGRESS);
  assert.equal(at(CLOSE + HOUR).endsAtMs, moved);
  assert.equal(at(moved + HOUR).state, RECOVERY_STATE.COMPLETED, 'the pass runs on; the teacher\'s time is over');
  assert.equal(at(CLOSE + HOUR, CLOSE).state, RECOVERY_STATE.COMPLETED, 'the pass alone');
  assert.deepEqual(decideRecoveryTurnIn({ context: context({ record: turnedIn, closesAtMs: moved, privateOverride, now: moved + HOUR }) }), { action: 'turn-in', closesAtMs: moved });
});

test('the final date removed: not opened (the owner to confirm)', () => {
  assert.equal(stateOf({ record: turnedIn, closesAtMs: null }), RECOVERY_STATE.COMPLETED);
});

test('a student briefly out of the class: the Recovery still waits for its new close, so its row is not given up on', () => {
  const dates = (closesAtMs) => ({ assignment: lesson(closesAtMs), studentId: STUDENT, studentProfile: null, privateOverride: null });
  assert.equal(awaitsRecoveryTurnIn(turnedIn, dates(NEW_CLOSE)), true);
  assert.equal(awaitsRecoveryTurnIn(turnedIn, dates(CLOSE)), false);
});

test('a teacher\'s own decision on a held Recovery is not opened by a date', () => {
  const settled = { ...turnedIn, hold: { reason: 'needs-review', resolution: { action: 'finalizeGraded' } } };
  const replaced = { ...turnedIn, holdHistory: [{ reason: 'needs-review', resolution: { action: 'issueReplacement' } }] };
  assert.equal(stateOf({ record: settled }), RECOVERY_STATE.COMPLETED);
  assert.equal(stateOf({ record: replaced }), RECOVERY_STATE.COMPLETED);
});

test('a row woken for a Recovery that does not open can be woken again by a later date', () => {
  const decision = decideRecoveryTurnIn({ context: context({ record: turnedIn, closesAtMs: CLOSE }) });
  assert.equal(decision.action, 'retire');
  assert.equal(decision.status, 'recovery-turned-in', 'not "not waiting", which nothing wakes');
});

test('G6: the page can tell a Late Pass from a teacher\'s time, as the server can', () => {
  const pass = iso(CLOSE + 86_400_000);
  const privateOverride = { studentId: STUDENT, assignmentId: 'asg-opens-again', lateDueAt: pass, latePass: { lateDueAt: pass, cutoffBefore: iso(CLOSE) } };
  const seen = studentAssignmentView(lesson(CLOSE), { studentId: STUDENT, privateOverride }).studentOverrides[STUDENT];
  assert.deepEqual(seen.latePass, { lateDueAt: pass, cutoffBefore: iso(CLOSE) });
});
