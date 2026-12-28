/*
 * An answer that arrives after the close waits for the teacher
 * (functions/shared/lateArrivals.mjs), and what the student and the teacher
 * are told. With real sign-ins and a real database:
 * tests/integration/callableBoundaries/lateArrivals.test.mjs.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  LATE_ARRIVAL_ALLOWANCE_MS, MAX_HELD_ENVELOPE_LENGTH, answerSavedBeforeClose, arrivedAfterClose, decideLateArrival, heldEnvelopeOf, heldReceiptFields, numberedWithoutDeclined, sameAnswer, savedBeforeClose,
} from '../../functions/shared/lateArrivals.mjs';
import { SUBMISSION_DISPOSITION as D, isTerminalDisposition, normalizeReconcileOutcome } from '../../functions/shared/studentSubmissionDisposition.mjs';
import { createMemoryOutboxStorage, drainDurableActions, enqueueDurableAction, listDurableActions } from '../../src/platform/performance/durableActionOutbox.js';
import {
  describeRuntimeSaveLine, describeSaveStatus, initialSaveSubject, nextSaveSubject, persistenceStatusAfterDrain, persistenceStatusOnAssignmentChange, saveLineIsRoutine,
} from '../../src/platform/student/saveStatusModel.js';
import { decisionText, groupLateAnswers, lateAnswerStudentIds, movedText, questionsText } from '../../src/platform/teacher/lateAnswers.js';
import { executableSource } from './helpers/sourceContract.mjs';
import { functionsBackendSource, topLevelDeclaration } from './helpers/functionsBackendSource.mjs';

const CLOSE = 1_800_000_000_000;
const HOUR = 3_600_000;
const typed = (value) => ({ kind: 'scalar', type: 'literal', value, fields: [] });
const envelope = { kind: 'ordinarySubmission', studentId: 's1', assignmentId: 'a1', questionIndex: 0, variantIndex: 0, capturedAt: CLOSE - HOUR, response: typed('2x+1') };
const saved = (over = {}, savedAtMs = CLOSE) => ({ savedAtMs, data: { studentId: 's1', assignmentId: 'a1', questionIndex: 0, variantIndex: 0, isComplete: true, response: typed('2x+1'), ...over } });
const HELD = { disposition: D.HELD_FOR_TEACHER, reason: 'arrived-after-close' };

test('late is judged by the time the server received it, past a ten-minute allowance', () => {
  const at = (now, over = {}) => arrivedAfterClose({ capturedAt: CLOSE - HOUR, finalCloseAtMs: CLOSE, now, ...over });
  assert.equal(LATE_ARRIVAL_ALLOWANCE_MS, 600_000);
  assert.deepEqual([at(CLOSE - 1), at(CLOSE + LATE_ARRIVAL_ALLOWANCE_MS), at(CLOSE + LATE_ARRIVAL_ALLOWANCE_MS + 1), at(CLOSE + 24 * HOUR)], [false, false, true, true]);
  assert.equal(at(CLOSE + HOUR, { finalCloseAtMs: null }), false, 'an assignment with no close is never late');
  assert.equal(at(CLOSE + HOUR, { finalCloseAtMs: CLOSE + 2 * HOUR }), false, 'more time from the teacher');
  assert.equal(at(CLOSE + HOUR, { capturedAt: CLOSE + 1 }), false, 'a section the teacher reopened judges its own answers');
});

test('only the same answer, saved by the server before the close, is proof', () => {
  const proof = (checkpoint, over = {}) => savedBeforeClose({ envelope: { ...envelope, ...over }, finalCloseAtMs: CLOSE, checkpoint });
  assert.equal(proof(saved()), true);
  for (const [why, checkpoint] of Object.entries({
    'no save': null, 'saved after the close': saved({}, CLOSE + 1), 'no server time': saved({}, null), 'another answer': saved({ response: typed('2x-1') }),
    unfinished: saved({ isComplete: false }), "a classmate's": saved({ studentId: 's2' }), 'another assignment': saved({ assignmentId: 'a2' }),
    'another question': saved({ questionIndex: 1 }), 'an earlier version of the question': saved({ variantIndex: 1 }),
  })) assert.equal(proof(checkpoint), false, why);
  assert.equal(proof(saved(), { response: null }), false, 'an answer with nothing to compare');
  assert.equal(proof(saved(), { kind: 'stepSubmission' }), false, 'one step of a question');

  const draft = (over = {}, savedAtMs = CLOSE) => savedBeforeClose({ envelope, finalCloseAtMs: CLOSE, drafts: { savedAtMs, entries: [{ questionIndex: 0, variantIndex: 0, response: typed('2x+1'), ...over }] } });
  assert.deepEqual([draft(), draft({}, CLOSE + 1), draft({ response: null }), draft({ questionIndex: 1 }), draft({ questionIndex: null }), draft({ variantIndex: 1 })], [true, false, false, false, false, false]);
});

test('a checkpoint was saved when the database last wrote it, and saved work is read only when it is needed', async () => {
  const stamp = (ms) => ({ toMillis: () => ms });
  const checkpoint = (writtenAt, says = CLOSE - HOUR) => ({ exists: true, updateTime: stamp(writtenAt), data: () => ({ ...saved().data, serverAcknowledgedAt: stamp(says) }) });
  const none = { exists: false };
  const work = (updatedAt, over = {}) => ({ exists: true, data: () => ({
    studentId: 's1', updatedAt: stamp(updatedAt), entries: [{ key: 'draft:live:s1:a1:0:0:literal', valueJson: '"2x+1"', questionIndex: 0, variantIndex: 0, savedAt: updatedAt }], ...over,
  }) });
  const ask = async (checkpointSnapshot, draft = none, over = {}) => {
    let reads = 0;
    const proved = await answerSavedBeforeClose({ envelope: { ...envelope, ...over }, finalCloseAtMs: CLOSE, checkpointSnapshot, readDraft: async () => { reads += 1; return draft; } });
    return [proved, reads];
  };
  assert.deepEqual(await ask(checkpoint(CLOSE)), [true, 0]);
  assert.deepEqual(await ask(checkpoint(CLOSE, CLOSE + HOUR)), [true, 0], 'whatever the document says');
  assert.deepEqual(await ask(checkpoint(CLOSE + 1)), [false, 1]);
  assert.deepEqual(await ask(none, work(CLOSE)), [true, 1]);
  assert.deepEqual(await ask(null, work(CLOSE + 1)), [false, 1]);
  assert.deepEqual(await ask(none, work(CLOSE, { studentId: 's2' })), [false, 1], "a classmate's");
  assert.deepEqual(await ask(checkpoint(CLOSE), work(CLOSE), { kind: 'stepSubmission' }), [false, 0], 'one step of a question');
});

test('ingestion asks with the stored checkpoint, for a late answer only', () => {
  const body = executableSource(topLevelDeclaration(functionsBackendSource(), 'function ingestOneSubmission'));
  assert.match(body, /saved: late && await lateArrivals\.answerSavedBeforeClose\(\{\s*envelope, finalCloseAtMs: sectionCloseAtMs, checkpointSnapshot,/);
});

test("an answer's parts are compared, not the page's notes about them", () => {
  const fields = (value, isComplete) => ({ kind: 'fields', type: 'table', value: '', fields: [{ id: 'a', value: '1', isComplete }, { id: 'b', value, isComplete }] });
  assert.equal(sameAnswer(fields('2', true), fields('2', false)), true);
  assert.equal(sameAnswer(fields('2', true), fields('3', true)), false);
  assert.equal(sameAnswer(null, null), false);
});

test('a late answer that would count is held; every other decision stands', () => {
  const late = (decision) => decideLateArrival({ decision, late: true });
  assert.deepEqual(late({ disposition: D.ACCEPTED, reason: null }), HELD);
  assert.deepEqual(late({ disposition: D.RETRYABLE, reason: 'awaiting-earlier-attempt' }), HELD);
  assert.deepEqual(late({ disposition: D.NEEDS_REVIEW, reason: 'variant-superseded' }), HELD);
  for (const decision of [
    { disposition: D.DUPLICATE, reason: 'already-canonical' }, { disposition: D.SUPERSEDED, reason: 'newer-canonical-attempt' },
    { disposition: D.PERMANENTLY_INVALID, reason: 'solutions-already-opened' }, { disposition: D.RETRYABLE, reason: 'grade-record-missing' },
  ]) assert.equal(late(decision), decision);
  const accepted = { disposition: D.ACCEPTED, reason: null };
  assert.equal(decideLateArrival({ decision: accepted, late: false }), accepted);
  assert.equal(decideLateArrival({ decision: accepted, late: true, saved: true }), accepted);
});

test('a held receipt keeps the whole answer, lists inside lists included', () => {
  const work = { ...envelope, response: { points: [[1, 2], [3, 4]] } };
  const fields = heldReceiptFields({ envelope: work, classId: 'c1', finalCloseAtMs: CLOSE });
  assert.deepEqual([fields.classId, fields.closedAt.getTime()], ['c1', CLOSE]);
  assert.deepEqual(heldEnvelopeOf({ ...fields, disposition: D.HELD_FOR_TEACHER }), work);
  assert.equal(heldEnvelopeOf({ ...fields, disposition: D.PERMANENTLY_INVALID }), null, 'decided: not offered again');
  assert.equal(heldReceiptFields({ envelope: { ...work, note: 'x'.repeat(MAX_HELD_ENVELOPE_LENGTH) }, classId: 'c1', finalCloseAtMs: CLOSE }), null);
});

test('a try the teacher did not count does not hold back the next one', () => {
  const receipt = (previousTotalAttempts, reason, over = {}) => ({
    disposition: reason ? D.PERMANENTLY_INVALID : D.HELD_FOR_TEACHER, reason: reason || 'arrived-after-close', heldEnvelope: JSON.stringify({ ...envelope, previousTotalAttempts, ...over }),
  });
  const NOT_COUNTED = 'teacher-did-not-count';
  const numbered = (previousTotalAttempts, receipts, totalAttempts = 0, over = {}) => numberedWithoutDeclined({
    envelope: { ...envelope, previousTotalAttempts, ...over }, canonicalRecord: totalAttempts ? { status: 'attempted', totalAttempts, attemptCount: totalAttempts } : null, receipts,
  })?.previousTotalAttempts ?? null;
  assert.equal(numbered(1, [receipt(0, NOT_COUNTED)]), 0);
  assert.equal(numbered(2, [receipt(0, NOT_COUNTED), receipt(1, NOT_COUNTED)]), 0);
  assert.equal(numbered(2, [receipt(0, NOT_COUNTED)], 1), 1, 'the second was counted');
  assert.equal(numbered(2, [receipt(0, NOT_COUNTED), receipt(0, NOT_COUNTED)]), null, 'two pages, one number: the next has not arrived');
  assert.equal(numbered(1, []), null, 'the first has not arrived');
  assert.equal(numbered(2, [receipt(0, NOT_COUNTED)]), null, 'the second has not arrived');
  assert.equal(numbered(2, [receipt(0, NOT_COUNTED), receipt(1)], 1), null, 'the second still waits for the teacher');
  assert.equal(numbered(1, [receipt(0, NOT_COUNTED), receipt(1)]), 0, 'its own receipt is not an earlier try');
  assert.equal(numbered(1, [receipt(0, 'solutions-already-opened')]), null, 'only what a teacher did not count');
  assert.equal(numbered(1, [receipt(0, NOT_COUNTED, { variantIndex: 1 })]), null, 'another version of the question');
  assert.equal(numbered(1, [{ disposition: D.ACCEPTED, reason: null }]), null, 'a receipt that keeps no answer');
});

test('the device lets go of a held answer and says who decides', async () => {
  assert.equal(isTerminalDisposition(D.HELD_FOR_TEACHER), true);
  assert.equal(normalizeReconcileOutcome(HELD).disposition, D.HELD_FOR_TEACHER);
  const storage = createMemoryOutboxStorage();
  await enqueueDurableAction({ actionId: 'one', kind: 'ordinarySubmission', studentId: 's1', assignmentId: 'a1', questionIndex: 0, payload: {} }, { storage });
  const drained = await drainDurableActions({ storage, studentId: 's1', reconcile: async () => HELD });
  assert.deepEqual([drained.tally.heldForTeacher, drained.tally.accepted, drained.remaining], [1, 0, 0]);
  assert.deepEqual(await listDurableActions({ storage, studentId: 's1' }), []);

  const status = persistenceStatusAfterDrain({ status: 'syncing', remaining: 0, tally: drained.tally });
  assert.equal(status, 'held');
  assert.equal(persistenceStatusAfterDrain({ status, remaining: 0, tally: {} }), 'held', 'the next, empty drain does not call it recorded');
  assert.equal(persistenceStatusOnAssignmentChange(status), 'idle');
  const subject = nextSaveSubject(nextSaveSubject(initialSaveSubject(), { type: 'answer-sent' }), { type: 'status', status });
  assert.equal(subject.pendingAnswer, false);
  assert.equal(describeRuntimeSaveLine({ persistenceStatus: status, subject }), 'Your answer arrived after the assignment closed. Your teacher will decide if it counts.');
  assert.equal(saveLineIsRoutine({ persistenceStatus: status }), false, 'shown on a phone too');
  assert.equal(describeSaveStatus({ persistenceStatus: status }).text, 'Your answer arrived after the assignment closed. Your teacher will decide if it counts.');
});

test("the teacher's list has one row per student and assignment", () => {
  const row = (receiptId, questionNumber, over = {}) => ({ receiptId, questionNumber, classId: 'c1', studentId: 's1', assignmentId: 'a1', arrivedAt: CLOSE + HOUR, deviceSaysAt: CLOSE - HOUR, closedAt: CLOSE, ...over });
  const rows = groupLateAnswers([row('r3', 3), row('r1', 1), row('r1b', 1, { deviceSaysAt: CLOSE - 1 }), row('r9', 1, { studentId: 's2', arrivedAt: CLOSE + 1 })]);
  assert.deepEqual(rows.map((entry) => [entry.studentId, entry.receiptIds, entry.questions, entry.deviceSaysAt]), [['s2', ['r9'], [1], CLOSE - HOUR], ['s1', ['r3', 'r1', 'r1b'], [1, 3], CLOSE - 1]]);
  assert.deepEqual([questionsText([1]), questionsText([1, 3])], ['Question 1', 'Questions 1, 3']);
  const results = (...dispositions) => dispositions.map((disposition) => ({ disposition }));
  assert.equal(decisionText({ count: true, results: results('accepted', 'accepted') }), '2 answers counted.');
  assert.equal(decisionText({ count: true, results: [{ disposition: 'needs-review', reason: 'variant-superseded' }] }), "1 answer cannot be counted: for a new version of the question that is not on the student's record.");
  assert.equal(decisionText({ count: false, results: results('permanently-invalid') }), '1 answer not counted.');
  assert.equal(decisionText({ count: true, results: [{ disposition: 'retryable', reason: 'student-changed-class' }] }), '1 answer not decided: the student has changed class.');
  assert.equal(decisionText({ count: true, results: results('accepted', 'superseded', 'retryable') }), '1 answer counted. 1 answer changed nothing: already decided, or the student has a newer answer. 1 answer could not be decided. Try again.');
});

test('a page asks for its students in the classes it lists, and the administrator for those in none', () => {
  const teacherOfRecord = 'teacher@example.com';
  const classes = [{ classId: 'c1', teacherOfRecord }, { classId: 'c2', teacherOfRecord }, { classId: 'old', status: 'archived', teacherOfRecord }, { classId: 'empty', teacherOfRecord: '' }];
  const students = [{ id: 's3', classId: 'c2' }, { id: 's1', classId: 'c1' }, { id: 's0', classId: null }, { id: 's9', classId: 'gone' }, { id: 's8', classId: 'old' }, { id: 's7', classId: 'empty' }, { id: 's2', classId: 'c1' }];
  assert.deepEqual(lateAnswerStudentIds({ students, classes, classIds: ['c1'] }), ['s1', 's2']);
  assert.deepEqual(lateAnswerStudentIds({ students, classes, classIds: ['c1'], noClass: true }), ['s0', 's1', 's2', 's7', 's9']);
  assert.deepEqual(lateAnswerStudentIds({ students, classIds: ['c2'] }), ['s3'], 'before the class list has loaded');
  assert.deepEqual(lateAnswerStudentIds(), []);
});

test('a row says when its answer came with the student from another class', () => {
  const [row] = groupLateAnswers([{ receiptId: 'r1', questionNumber: 1, classId: 'c2', studentId: 's1', assignmentId: 'a1', fromAnotherClass: true, assignmentTitle: 'Lines' }]);
  assert.deepEqual([row.assignmentTitle, movedText(row)], ['Lines', 'from the class they were in before']);
  assert.equal(movedText({ classId: 'c1', fromAnotherClass: false }), '');
  assert.equal(movedText({ classId: null, fromAnotherClass: true }), "not in a teacher's class now");
});
