/*
 * ONCE THE SOLUTIONS ARE OPEN, A LATER ANSWER DOES NOT COUNT.
 * The rule (functions/shared/solutionsOpened.mjs) and the page's side of it:
 * this device's own answers are sent before the solutions open.
 * Through the real callables: tests/integration/callableBoundaries/answersAfterSolutions.test.mjs
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { decideAfterSolutionsOpened, solutionsOpenedAt, SOLUTIONS_OPENED_REASON } from '../../functions/shared/solutionsOpened.mjs';
import { answersWaiting, createMemoryOutboxStorage, drainDurableActions, enqueueDurableAction, listDurableActions } from '../../src/platform/performance/durableActionOutbox.js';
import { readQueuedAnswers } from '../../src/platform/performance/outboxReader.js';
import { ANSWERS_STILL_SENDING, sendAnswersFirst } from '../../src/platform/student/answersBeforeSolutions.js';
import { describeReviewLoadError } from '../../src/platform/student/reviewMyWorkModel.js';

const CLOSE = Date.parse('2026-11-12T20:00:00Z');
const OPENED = CLOSE + 3_600_000;
const NOW = CLOSE + 7_200_000;
const ACCEPTED = { disposition: 'accepted', reason: null };
const REFUSED = { disposition: 'permanently-invalid', reason: SOLUTIONS_OPENED_REASON };
const decide = (over = {}) => decideAfterSolutionsOpened({ decision: ACCEPTED, openedAtMs: OPENED, finalCloseAtMs: CLOSE, ...over });

test('an answer that arrives after the solutions opened is refused', () => {
  assert.deepEqual(decide(), REFUSED);
  assert.deepEqual(decide({ decision: { disposition: 'retryable', reason: 'awaiting-earlier-attempt' } }), REFUSED, 'the second try behind a refused first one does not wait for ever');
});

test('everything else keeps its decision', () => {
  assert.equal(decide({ openedAtMs: null }), ACCEPTED, 'never opened');
  assert.equal(decide({ finalCloseAtMs: null }), ACCEPTED, 'never closes');
  assert.equal(decide({ finalCloseAtMs: OPENED + 1 }), ACCEPTED, 'reopened by the teacher after the opening');
  assert.equal(decide({ activityRole: 'warmup', warmupsWithheld: true }), ACCEPTED, 'a Warm-Up that was not shown');
  assert.deepEqual(decide({ activityRole: 'warmup' }), REFUSED, 'a Warm-Up that was');
  assert.deepEqual(decide({ activityRole: 'dol', warmupsWithheld: true }), REFUSED, 'only the Warm-Up was held back');
  for (const decision of [
    { disposition: 'duplicate', reason: 'already-canonical' },
    { disposition: 'superseded', reason: 'newer-canonical-attempt' },
    { disposition: 'needs-review', reason: 'question-identity-mismatch' },
    { disposition: 'retryable', reason: 'grade-record-missing' },
    { disposition: 'permanently-invalid', reason: 'assignment-closed-at-capture' },
  ]) assert.equal(decide({ decision }), decision, decision.reason);
});

test('the opening is read from the record, or from the unlock that replaced it', () => {
  assert.equal(solutionsOpenedAt({ now: NOW }), null);
  assert.equal(solutionsOpenedAt({ open: { firstOpenedAtMs: OPENED }, now: NOW }), OPENED);
  assert.equal(solutionsOpenedAt({ unlock: { unlocks: [{ solutionsFirstOpenedAtMs: 5 }, { solutionsFirstOpenedAtMs: OPENED, at: '2027-01-01T00:00:00Z' }] }, now: NOW }), OPENED, 'the latest unlock');
  assert.equal(solutionsOpenedAt({ open: { firstOpenedAtMs: OPENED + 9 }, unlock: { unlocks: [{ solutionsFirstOpenedAtMs: OPENED }] }, now: NOW }), OPENED + 9, 'opened again since');
  assert.equal(solutionsOpenedAt({ open: { firstOpenedAtMs: 5, lastOpenedAtMs: OPENED }, now: NOW }), OPENED, 'the latest opening');
  assert.equal(solutionsOpenedAt({ unlock: { unlocks: [{ solutionsFirstOpenedAtMs: 5, solutionsLastOpenedAtMs: OPENED }] }, now: NOW }), OPENED, 'and in the unlock');
  assert.equal(solutionsOpenedAt({ unlock: { unlocks: [{ at: new Date(OPENED).toISOString() }] }, now: NOW }), OPENED);
  for (const record of [{ open: {} }, { open: { firstOpenedAtMs: 'soon' } }, { unlock: {} }]) {
    assert.equal(solutionsOpenedAt({ ...record, now: NOW }), NOW, 'a record with no time still says they were opened');
  }
});

const queued = (over = {}) => ({ actionId: 'q1', kind: 'ordinarySubmission', studentId: 's1', assignmentId: 'a1', questionIndex: 0, ...over });
const sending = (lists) => {
  let pauses = 0;
  const run = sendAnswersFirst({
    studentId: 's1', assignmentId: 'a1', waitMs: 1000, everyMs: 400,
    list: async () => answersWaiting(lists[Math.min(pauses, lists.length - 1)]),
    pause: async () => { pauses += 1; },
  });
  return run.then(() => pauses);
};

test('the page waits for this assignment\'s queued answers, and for nothing else', async () => {
  assert.equal(await sending([[]]), 0);
  assert.equal(await sending([[queued()], [queued()], []]), 2, 'sent while it waited');
  assert.equal(await sending([[queued({ assignmentId: 'a2' })]]), 0, 'another assignment');
  assert.equal(await sending([[queued({ kind: 'responseCheckpoint' })]]), 0, 'a draft');
  assert.equal(await sending([[queued({ delivery: { disposition: 'needs-review' } })]]), 0, 'already with the teacher');
  assert.equal(await sending([[queued({ delivery: { disposition: 'retryable' } })], []]), 1);
});

test('a second try behind one a teacher has to look at does not keep the solutions shut', async () => {
  const storage = createMemoryOutboxStorage();
  const list = async (query) => answersWaiting(await listDurableActions({ ...query, storage }));
  const sent = [];
  const drain = () => drainDurableActions({ storage, studentId: 's1', reconcile: async ({ actionId }) => { sent.push(actionId); return { disposition: actionId === 'other' ? 'retryable' : 'needs-review', reason: 'section-close-time-unknown' }; } });
  const open = () => sendAnswersFirst({ studentId: 's1', assignmentId: 'a1', waitMs: 800, everyMs: 400, list, pause: drain });
  for (const [n, actionId] of ['first', 'second'].entries()) {
    await enqueueDurableAction({ actionId, kind: 'ordinarySubmission', studentId: 's1', assignmentId: 'a1', questionIndex: 0, capturedAt: 1_000 + n, payload: {} }, { storage });
  }
  assert.equal((await list({ studentId: 's1' })).length, 2, 'neither has been sent yet');
  await open();
  assert.deepEqual([...new Set(sent)], ['first'], 'the second try is still behind it');
  assert.equal((await listDurableActions({ storage, studentId: 's1' })).length, 2, 'and both are still on the device');

  await enqueueDurableAction({ actionId: 'other', kind: 'ordinarySubmission', studentId: 's1', assignmentId: 'a1', questionIndex: 1, capturedAt: 2_000, payload: {} }, { storage });
  await assert.rejects(open(), (error) => error.answersStillSending === true, 'an answer to another question is still waited for');
});

test('the outbox is what the page reads', async () => {
  // No browser storage here, so the outbox's own error is the proof.
  await assert.rejects(readQueuedAnswers({ studentId: 's1' }), /Durable browser storage is unavailable/);
});

test('answers that do not go in stop the solutions, in one sentence, with Try again', async () => {
  const failure = await sending([[queued()]]).then(() => null, (error) => error);
  assert.deepEqual(describeReviewLoadError(failure), { kind: 'refused', text: ANSWERS_STILL_SENDING, retry: true });
});

test('a queue that cannot be read, or no signed-in student, stops nothing', async () => {
  await sendAnswersFirst({ studentId: 's1', assignmentId: 'a1', list: async () => { throw new Error('blocked'); } });
  await sendAnswersFirst({ studentId: null, assignmentId: 'a1', list: async () => assert.fail('not read') });
});
