// A Test answer's save: given up when no answer comes, and tried again (src/platform/assessment/saveAttempt.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LAST_TRY_MS, SAVE_WAIT_MS, answeredElsewhere, attemptSave, heldDraftKey, isFinalRefusal, retryDelayMs, saveWaitMs } from '../../src/platform/assessment/saveAttempt.js';
import { classifySecureExamError, finishedSummary } from '../../src/platform/assessment/secureExamNavigationModel.js';

const refusal = (code) => Object.assign(new Error(code), { code });
const after = (ms, value) => new Promise((resolve) => { setTimeout(() => resolve(value), ms); });

test('the waits grow: 5 seconds, 10, 20, then every 30, each a fifth either way so a class does not come back at once', () => {
  assert.deepEqual([0, 1, 2, 3, 9].map((tries) => retryDelayMs({ tries, random: 0.5 })), [5000, 10000, 20000, 30000, 30000]);
  assert.deepEqual([retryDelayMs({ tries: 0, random: 0 }), retryDelayMs({ tries: 0, random: 1 })], [4000, 6000]);
  const spread = new Set(Array.from({ length: 50 }, () => retryDelayMs({ tries: 3 })));
  assert.ok(spread.size > 10);
});

test('whatever the wait, one try falls in the last seconds before the end', () => {
  const endsAt = 1_000_000;
  for (const secondsLeft of [40, 25, 12, 6, 5]) {
    const now = endsAt - secondsLeft * 1000;
    const next = now + retryDelayMs({ tries: 9, endsAt, now, random: 1 });
    assert.ok(next <= endsAt - LAST_TRY_MS, `${secondsLeft} s left: the next try is at ${(endsAt - next) / 1000}`);
  }
  // That try made, or an untimed Test: the ordinary wait again.
  assert.equal(retryDelayMs({ tries: 0, endsAt, now: endsAt - LAST_TRY_MS, random: 0.5 }), 5000);
  assert.equal(retryDelayMs({ tries: 0, endsAt: null, random: 0.5 }), 5000);
});

test('a hanging request is given up, and never still hangs when the last try is due', () => {
  const endsAt = 1_000_000;
  assert.equal(saveWaitMs({ endsAt, now: endsAt - 60_000 }), SAVE_WAIT_MS);
  assert.equal(saveWaitMs({ endsAt, now: endsAt - 10_000 }), 10_000 - LAST_TRY_MS);
  assert.equal(saveWaitMs({ endsAt, now: endsAt - 3000 }), SAVE_WAIT_MS, 'the last try itself has its full wait');
  assert.equal(saveWaitMs(), SAVE_WAIT_MS);
});

test('a reply in time is the answer; none in time fails as a dropped connection does, and is heard if it comes after all', async () => {
  let late = null;
  const onLateReply = (result) => { late = result; };
  assert.equal(await attemptSave(() => after(5, 'saved'), { waitMs: 200, onLateReply }), 'saved');
  await assert.rejects(attemptSave(() => after(60, 'saved'), { waitMs: 10, onLateReply }), (error) => error.code === 'unavailable' && !isFinalRefusal(error));
  assert.equal(late, null);
  await after(80);
  assert.equal(late, 'saved');
  // A refusal in time is passed on; a late one says nothing.
  await assert.rejects(attemptSave(async () => { throw refusal('functions/not-found'); }, { waitMs: 200 }), /not-found/);
  await assert.rejects(attemptSave(() => after(30).then(() => { throw refusal('internal'); }), { waitMs: 5 }), /No answer/);
  await after(50);
  await assert.rejects(attemptSave(() => { throw refusal('internal'); }), /internal/, 'a send that throws at once');
});

test('which answers are for good, and which are worth another try', () => {
  for (const code of ['permission-denied', 'not-found', 'invalid-argument', 'failed-precondition']) {
    assert.equal(isFinalRefusal(refusal(code)), true, code);
    assert.equal(isFinalRefusal(refusal(`functions/${code}`)), true, code);
  }
  for (const code of ['unauthenticated', 'unavailable', 'internal', 'deadline-exceeded', 'resource-exhausted', 'unknown', 'aborted', 'cancelled', '']) assert.equal(isFinalRefusal(refusal(code)), false, code);
  assert.equal(isFinalRefusal(new TypeError('Failed to fetch')), false);
  // Refused because the Test is paused, locked, out of time or turned in: another screen says so, and a retry asks for it again.
  for (const [details, message] of [[{ status: 'locked_proctor' }, 'The exam is locked.'], [{ availability: 'unpublished' }, 'Paused.'], [{}, 'This exam was already submitted.']]) {
    const error = Object.assign(refusal('failed-precondition'), { details, message });
    assert.equal(isFinalRefusal(error, classifySecureExamError(error).kind), false, message);
  }
  assert.equal(isFinalRefusal(refusal('failed-precondition'), 'navigation'), true, 'a module that is closed');
});

test('the finished screen says so only when time ran out on an answer not known to be saved', () => {
  const session = { status: 'time_expired', requiredQuestions: 3, answeredQuestions: 0 };
  const said = (extra, unsavedAtEnd) => finishedSummary({ ...session, ...extra }, { courseTest: true, unsavedAtEnd }).message;
  assert.match(said({}, true), /^Your saved answers were turned in when time ran out\. Your last answer may not have reached MathMaster in time\. Tell your teacher\. You answered 0 of 3 questions\./);
  assert.doesNotMatch(said({}, false), /last answer/);
  assert.doesNotMatch(said({ status: 'submitted' }, true), /last answer/);
});

test('whose draft the server holds: this page\'s, the one it opened with, or another device\'s', () => {
  const mine = { draftWriter: 'page_thisdevice', draftRevision: 3, responsePayload: { responses: { a: '4' } } };
  const theirs = { draftWriter: 'page_otherdevice', draftRevision: 1, responsePayload: { responses: { a: '5' } } };
  const elsewhere = (held, opened) => answeredElsewhere(held, { writer: 'page_thisdevice', openedWith: heldDraftKey(opened) });
  assert.equal(elsewhere(null, null), false, 'nothing held, as when it was opened');
  assert.equal(elsewhere(mine, null), false, 'this page\'s own, though it never heard so');
  assert.equal(elsewhere(theirs, theirs), false, 'the other device\'s, from before this page opened it');
  assert.equal(elsewhere(theirs, null), true);
  assert.equal(elsewhere({ ...theirs, draftRevision: 2 }, theirs), true, 'the other device went on');
  assert.equal(elsewhere(theirs, mine), true);
  // A draft without a stamp (an older page) is known by what it says.
  const plain = { responsePayload: { responses: { a: '5' } } };
  assert.equal(elsewhere(plain, plain), false);
  assert.equal(elsewhere(plain, { responsePayload: { responses: { a: '6' } } }), true);
});

test('what a harness can do to the sandbox, no real call can meet: every hook is inside `if (isMock())`', () => {
  const service = readFileSync(new URL('../../src/services/secureExamService.js', import.meta.url), 'utf8');
  assert.match(service, /^const isMock = \(\) => getExecutionMode\(\) === EXECUTION_MODES\.MOCK_LOCAL;$/m);
  // Every use in the file is counted, so that a new one has to be looked at and added here.
  const uses = {};
  for (const [name] of service.matchAll(/__secureSandbox\w*/g)) uses[name] = (uses[name] || 0) + 1;
  assert.deepEqual(uses, { __secureSandboxBeforeFinalize: 1, __secureSandboxBeforeIssue: 1, __secureSandboxBeforeSave: 1, __secureSandboxDelays: 1, __secureSandboxStarted: 1 });
  for (const { index: at, 0: hook } of service.matchAll(/__secureSandbox\w*/g)) {
    // The nearest `if (isMock()) {` before it is still open: no line back at that `if`'s own indent has closed it.
    const opened = service.lastIndexOf('\n  if (isMock()) {\n', at);
    assert.ok(opened > 0 && !/\n {0,2}\S/.test(service.slice(opened + '\n  if (isMock()) {'.length, at)), `${hook} runs in the sandbox only`);
  }
});
