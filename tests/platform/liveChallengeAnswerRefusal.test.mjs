// AN ANSWER THAT ARRIVES BEFORE GO IS NOT A CLOSED ROUND.
//
// A device whose synced clock runs a little ahead of the server's shows GO
// first. A student who answers at that GO can reach the server before the
// round has started there, and the server refuses the answer (it must: nothing
// counts before GO). The screen used to treat that refusal like a closed
// round: it threw the locked answer away and said "That round has closed",
// and the student had no answer for the round. In the launch certification
// the same happened to a simulated device, so the round never closed.
//
// The rule (src/platform/liveChallenge/challengeAnswerRefusal.js) is pinned
// here as behaviour. The screen and the simulated device both use it.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import {
  REFUSAL_OUTCOME,
  RESEND_AT_GO_MARGIN_MS,
  RESEND_AT_GO_MAX,
  ROUND_NOT_STARTED,
  RUSH_TIME_UP_WINDOW_MS,
  classifyAnswerRefusal,
  refusedBeforeGo,
  resendAtGoDelayMs,
  rushRefusalIsTimeUp,
} from '../../src/platform/liveChallenge/challengeAnswerRefusal.js';
import { buildRoundTimer, timerAcceptsArrival } from '../../functions/shared/liveChallengeTimer.mjs';
import { lockedAnswerLine } from '../../src/platform/liveChallenge/challengeShellModel.js';
import { executableSource, region } from './helpers/sourceContract.mjs';
import { functionsBackendSource } from './helpers/functionsBackendSource.mjs';

const server = executableSource(functionsBackendSource());
const refusalSource = region(server, 'const liveChallengeArrivalRefusal', ';\n', 'the arrival refusal');
const wordsSource = region(server, 'const LIVE_CHALLENGE_ARRIVAL_WORDS', '});\n', 'the arrival words');
const wordFor = (reason) => wordsSource.match(new RegExp(`${reason}: "([^"]+)"`))?.[1];
const notStartedMessage = wordFor('round_not_started');
const pausedMessage = wordFor('round_paused');
const [timeUpMessage] = [...refusalSource.matchAll(/"([^"]+\.)"/g)].map((match) => match[1]);

// What httpsCallable throws for an HttpsError: code `functions/<code>`, the
// server's message, and its details, untouched.
const callableError = (code, message, details) => Object.assign(new Error(message), { code: `functions/${code}`, details });
// What the server throws for an arrival outside the round (liveChallengeArrivalRefusal).
const serverRefusal = (arrival) => callableError('deadline-exceeded', ({ round_not_started: notStartedMessage, round_paused: pausedMessage })[arrival.reason] || timeUpMessage, { reason: arrival.reason || null });

test('the server refuses an early answer with a reason this rule reads, and a message it can fall back on', () => {
  // The refusal carries the timer's own reason in its details.
  assert.match(refusalSource, /new HttpsError\(\s*"deadline-exceeded",/);
  assert.match(refusalSource, /\{ reason: arrival\?\.reason \|\| null \}/);
  assert.ok(notStartedMessage && pausedMessage && timeUpMessage, 'all three refusal messages were found');
  // A paused round is not "time was up" (LC06).
  assert.doesNotMatch(pausedMessage, /time (is|was) up/i);
  assert.match(pausedMessage, /paused/i);
  // The reason the server's timer gives an answer that arrived before GO is
  // the one this rule treats as "send it again at GO"; a late one is not.
  const timer = buildRoundTimer({ nowMs: 100_000, syncLeadMs: 3_500, durationMs: 30_000 });
  assert.equal(timerAcceptsArrival(timer, timer.startsAtMs - 1).reason, ROUND_NOT_STARTED);
  assert.notEqual(timerAcceptsArrival(timer, timer.endsAtMs + 60_000).reason, ROUND_NOT_STARTED);
  // The fallback, for a refusal that arrives without details, knows the
  // server's words for each case.
  assert.equal(refusedBeforeGo({ code: 'functions/deadline-exceeded', message: notStartedMessage }), true);
  assert.equal(refusedBeforeGo({ code: 'functions/deadline-exceeded', message: timeUpMessage }), false);
});

test('a refusal before GO is retried at GO; a closed, late or missing round is closed', () => {
  const timer = buildRoundTimer({ nowMs: 100_000, syncLeadMs: 3_500, durationMs: 30_000 });
  const early = serverRefusal(timerAcceptsArrival(timer, timer.startsAtMs - 20));
  const late = serverRefusal(timerAcceptsArrival(timer, timer.endsAtMs + 60_000));
  assert.equal(classifyAnswerRefusal(early), REFUSAL_OUTCOME.RETRY_AT_GO);
  assert.equal(classifyAnswerRefusal(late), REFUSAL_OUTCOME.CLOSED);
  // A paused round keeps the answer for its resume (LC06: it was closed).
  const paused = buildRoundTimer({ nowMs: 100_000, syncLeadMs: 3_500, durationMs: 30_000 });
  const pausedRefusal = serverRefusal(timerAcceptsArrival({ ...paused, pausedAtMs: paused.startsAtMs + 5_000 }, paused.startsAtMs + 6_000));
  assert.equal(pausedRefusal.details.reason, 'round_paused');
  assert.equal(classifyAnswerRefusal(pausedRefusal), REFUSAL_OUTCOME.PAUSED);
  // Every other way the server says the round is over for this answer.
  assert.equal(classifyAnswerRefusal(callableError('failed-precondition', 'This round is closed.')), REFUSAL_OUTCOME.CLOSED);
  assert.equal(classifyAnswerRefusal(callableError('not-found', 'That Live Challenge is no longer available.')), REFUSAL_OUTCOME.CLOSED);
  // "The challenge has not started" (a lobby) is a different refusal from a
  // round that has not reached GO: nothing is waiting to start for that answer.
  assert.equal(classifyAnswerRefusal(callableError('failed-precondition', 'The challenge has not started.')), REFUSAL_OUTCOME.CLOSED);
  // The round already holds this student's answer.
  assert.equal(classifyAnswerRefusal(callableError('already-exists', 'You already answered this round.')), REFUSAL_OUTCOME.ALREADY_RECORDED);
  // A dropped connection or a server hiccup keeps the envelope for a retry.
  for (const code of ['unavailable', 'internal', 'permission-denied', 'invalid-argument']) {
    assert.equal(classifyAnswerRefusal(callableError(code, 'x')), REFUSAL_OUTCOME.TRANSIENT, code);
  }
  assert.equal(classifyAnswerRefusal(new Error('Failed to fetch')), REFUSAL_OUTCOME.TRANSIENT);
  assert.equal(classifyAnswerRefusal(null), REFUSAL_OUTCOME.TRANSIENT);
});

test('the reason decides; the message is only a fallback', () => {
  // Without details (an older server, or a wrapper that dropped them), the
  // server's words for an early answer still mean "at GO".
  assert.equal(classifyAnswerRefusal(callableError('deadline-exceeded', notStartedMessage)), REFUSAL_OUTCOME.RETRY_AT_GO);
  // With a reason, the reason wins over the message, either way.
  assert.equal(classifyAnswerRefusal(callableError('deadline-exceeded', notStartedMessage, { reason: 'arrival_window_expired' })), REFUSAL_OUTCOME.CLOSED);
  assert.equal(classifyAnswerRefusal(callableError('deadline-exceeded', 'deadline-exceeded', { reason: ROUND_NOT_STARTED })), REFUSAL_OUTCOME.RETRY_AT_GO);
  // A client-side timeout (httpsCallable's own deadline-exceeded) says nothing
  // about the round: the envelope is kept for a retry (LC06: it was read as a
  // closed round, and the locked answer was dropped).
  assert.equal(classifyAnswerRefusal(callableError('deadline-exceeded', 'deadline-exceeded')), REFUSAL_OUTCOME.TRANSIENT);
  assert.equal(classifyAnswerRefusal(callableError('deadline-exceeded', '')), REFUSAL_OUTCOME.TRANSIENT);
  // The server's own "time is up" still closes it, with its reason or (from a
  // server older than the reasons) in its words.
  assert.equal(classifyAnswerRefusal(callableError('deadline-exceeded', timeUpMessage, { reason: 'arrival_window_expired' })), REFUSAL_OUTCOME.CLOSED);
  assert.equal(classifyAnswerRefusal(callableError('deadline-exceeded', 'deadline-exceeded', { reason: 'invalid_timeline' })), REFUSAL_OUTCOME.CLOSED);
  assert.equal(classifyAnswerRefusal(callableError('deadline-exceeded', timeUpMessage)), REFUSAL_OUTCOME.CLOSED);
  assert.equal(classifyAnswerRefusal(callableError('deadline-exceeded', 'Time is up for this round.')), REFUSAL_OUTCOME.CLOSED);
  // A pause, by its reason or its words.
  assert.equal(classifyAnswerRefusal(callableError('deadline-exceeded', 'deadline-exceeded', { reason: 'round_paused' })), REFUSAL_OUTCOME.PAUSED);
  assert.equal(classifyAnswerRefusal(callableError('deadline-exceeded', pausedMessage)), REFUSAL_OUTCOME.PAUSED);
  // Only a deadline-exceeded refusal can mean "before GO".
  assert.equal(classifyAnswerRefusal(callableError('failed-precondition', notStartedMessage, { reason: ROUND_NOT_STARTED })), REFUSAL_OUTCOME.CLOSED);
  // The simulated device's own wrapper uses the same code shape without a prefix too.
  assert.equal(classifyAnswerRefusal({ code: 'deadline-exceeded', details: { reason: ROUND_NOT_STARTED } }), REFUSAL_OUTCOME.RETRY_AT_GO);
});

test('the resend goes after GO plus the margin, never at or after the deadline, a few times at most', () => {
  const go = 1_000_000;
  const end = go + 30_000;
  // Never before GO plus the margin, on this device's server time.
  for (const serverNowMs of [go - 3_000, go - 1, go, go + 40, go + 249, go + 600]) {
    const delayMs = resendAtGoDelayMs({ serverNowMs, startsAtMs: go, endsAtMs: end, resendsSoFar: 0 });
    assert.ok(delayMs >= 0, `a delay for ${serverNowMs - go}`);
    assert.ok(serverNowMs + delayMs >= go + RESEND_AT_GO_MARGIN_MS, `${serverNowMs - go} ms after GO: resent at ${serverNowMs + delayMs - go}`);
  }
  // A refusal that comes back during the countdown waits for GO itself.
  assert.equal(resendAtGoDelayMs({ serverNowMs: go - 3_000, startsAtMs: go, endsAtMs: end }), 3_000 + RESEND_AT_GO_MARGIN_MS);
  // Each further refusal waits longer: a clock further ahead than the margin
  // gets spaced tries, not a burst.
  assert.deepEqual(
    [0, 1, 2].map((resendsSoFar) => resendAtGoDelayMs({ serverNowMs: go + 400, startsAtMs: go, endsAtMs: end, resendsSoFar })),
    [RESEND_AT_GO_MARGIN_MS, RESEND_AT_GO_MARGIN_MS * 2, RESEND_AT_GO_MARGIN_MS * 4],
  );
  // Bounded.
  assert.equal(resendAtGoDelayMs({ serverNowMs: go + 400, startsAtMs: go, endsAtMs: end, resendsSoFar: RESEND_AT_GO_MAX }), null);
  assert.equal(RESEND_AT_GO_MAX, 3);
  // Never at or after the student's deadline: a resend cannot buy time.
  assert.equal(resendAtGoDelayMs({ serverNowMs: end - 200, startsAtMs: go, endsAtMs: end }), null);
  assert.equal(resendAtGoDelayMs({ serverNowMs: end - RESEND_AT_GO_MARGIN_MS, startsAtMs: go, endsAtMs: end }), null);
  assert.equal(resendAtGoDelayMs({ serverNowMs: end - RESEND_AT_GO_MARGIN_MS - 1, startsAtMs: go, endsAtMs: end }), RESEND_AT_GO_MARGIN_MS);
  assert.equal(resendAtGoDelayMs({ serverNowMs: go, startsAtMs: go, endsAtMs: go + RESEND_AT_GO_MARGIN_MS }), null, 'a round shorter than the margin');
  // A round with no deadline (a Pace Race) is bounded by the count alone.
  assert.equal(resendAtGoDelayMs({ serverNowMs: go + 400, startsAtMs: go, endsAtMs: 0 }), RESEND_AT_GO_MARGIN_MS);
  // Without a known GO there is nothing to wait for: no automatic resend.
  for (const startsAtMs of [0, null, undefined, Number.NaN]) {
    assert.equal(resendAtGoDelayMs({ serverNowMs: go, startsAtMs, endsAtMs: end }), null, String(startsAtMs));
  }
  assert.equal(resendAtGoDelayMs({ serverNowMs: Number.NaN, startsAtMs: go, endsAtMs: end }), null);
});

// The whole exchange, on the server's own arrival rule: a device whose clock
// runs ahead answers at its GO, is refused, resends the same answer at GO,
// and that resend is accepted inside the round.
const playEarlyAnswer = ({ aheadMs, transitMs = 30, answeredAfterLocalGoMs = 11 }) => {
  const timer = buildRoundTimer({ nowMs: 100_000, syncLeadMs: 3_500, durationMs: 30_000 });
  const deviceServerNow = (realMs) => realMs + aheadMs;
  let sentAt = timer.startsAtMs - aheadMs + answeredAfterLocalGoMs;
  const sends = [];
  for (let resendsSoFar = 0; ; resendsSoFar += 1) {
    const arrival = timerAcceptsArrival(timer, sentAt + transitMs);
    sends.push({ arrivedAtMs: sentAt + transitMs, accepted: arrival.accepted });
    if (arrival.accepted) return { timer, sends };
    const outcome = classifyAnswerRefusal(serverRefusal(arrival));
    if (outcome !== REFUSAL_OUTCOME.RETRY_AT_GO) return { timer, sends, outcome };
    const refusedAt = sentAt + 2 * transitMs;
    const delayMs = resendAtGoDelayMs({ serverNowMs: deviceServerNow(refusedAt), startsAtMs: timer.startsAtMs, endsAtMs: timer.endsAtMs, resendsSoFar });
    if (delayMs === null) return { timer, sends, outcome: 'gave up' };
    sentAt = refusedAt + delayMs;
  }
};

test('a device 200 ms ahead: refused before GO, resent once, accepted just after GO', () => {
  const { timer, sends, outcome } = playEarlyAnswer({ aheadMs: 200 });
  assert.equal(outcome, undefined);
  assert.deepEqual(sends.map((send) => send.accepted), [false, true]);
  assert.ok(sends[0].arrivedAtMs < timer.startsAtMs, 'the first send really arrived before GO');
  assert.ok(sends[1].arrivedAtMs >= timer.startsAtMs && sends[1].arrivedAtMs - timer.startsAtMs < 1_000, `the resend arrived ${sends[1].arrivedAtMs - timer.startsAtMs} ms after GO`);
});

test('a clock up to a second ahead is still answered inside the bound; a device behind is never refused', () => {
  const second = playEarlyAnswer({ aheadMs: 1_000 });
  assert.equal(second.sends.at(-1).accepted, true, JSON.stringify(second));
  assert.ok(second.sends.length <= 1 + RESEND_AT_GO_MAX);
  assert.ok(second.sends.every((send) => send.arrivedAtMs < second.timer.endsAtMs), 'every send went inside the round');
  const behind = playEarlyAnswer({ aheadMs: -200 });
  assert.deepEqual(behind.sends.map((send) => send.accepted), [true]);
  // Far beyond what a calibrated clock gets wrong, it stops and keeps the
  // answer for the student's Retry rather than sending forever.
  assert.equal(playEarlyAnswer({ aheadMs: 10_000 }).outcome, 'gave up');
});

// THE STUDENT SCREEN (LiveChallengeStudent.jsx, ChallengeRound). Node cannot
// render it, so its wiring to the rule is read from source.
const screen = executableSource(await readFile(new URL('../../src/components/liveChallenge/LiveChallengeStudent.jsx', import.meta.url), 'utf8'));
const round = region(screen, 'export function ChallengeRound(', 'export default function LiveChallengeStudent', 'ChallengeRound');

test('the screen keeps an answer refused before GO, says so, and resends the same envelope at GO', () => {
  // Both ways an answer is sent read a refusal through the rule, and send a
  // refusal before GO to holdForGo, not to the closed-round path.
  const submit = region(round, 'const submit = async', 'const retryPending', 'submit');
  const retry = region(round, 'const retryPending = async () => {', 'useEffect(', 'retry');
  for (const [label, path] of [['submit', submit], ['retry', retry]]) {
    assert.match(path, /const outcome = classifyAnswerRefusal\(error\);/, label);
    assert.match(path, /else if \(outcome === REFUSAL_OUTCOME\.RETRY_AT_GO\) holdForGo\(\);/, label);
  }
  // Only a closed round drops the envelope and says the round has closed.
  const closed = region(retry, 'else if (outcome === REFUSAL_OUTCOME.CLOSED) {', '}', 'the closed branch');
  assert.match(closed, /window\.localStorage\.removeItem\(pendingKey\);/);
  assert.equal(retry.match(/That round has closed/g)?.length, 1, 'one closed message, in the closed branch');
  assert.match(closed, /That round has closed/);
  assert.doesNotMatch(submit, /removeItem\(pendingKey\)|setPending\(null\)/, 'the first send never drops the envelope');
  // holdForGo keeps the envelope and schedules the retry by the rule, from
  // the round's own GO and this student's own deadline.
  const hold = region(round, 'const holdForGo = () => {', '\n  };', 'holdForGo');
  assert.doesNotMatch(hold, /removeItem\(pendingKey\)|setPending\(|pendingRef\.current =/, 'waiting for GO keeps the envelope');
  assert.match(hold, /resendAtGoDelayMs\(\{\s*serverNowMs: startsAtMs \+ \(performance\.now\(\) - roundOriginMonoRef\.current\),\s*startsAtMs,\s*endsAtMs,\s*resendsSoFar: resendsAtGoRef\.current,\s*\}\)/);
  assert.match(hold, /resendsAtGoRef\.current \+= 1;/);
  assert.match(hold, /resendTimerRef\.current = window\.setTimeout\(\(\) => latestRetryRef\.current\?\.\(\), delayMs\);/);
  assert.match(hold, /if \(delayMs === null\) \{[^}]*setSubmitError\('[^']*Retry locked answer[^']*'\);/, 'out of tries, it asks for a tap on Retry');
  // A refusal during a pause keeps the envelope too, says so, and sends it
  // again once the round resumes (LC06).
  for (const [label, path] of [['submit', submit], ['retry', retry]]) {
    assert.match(path, /else if \(outcome === REFUSAL_OUTCOME\.PAUSED\) holdForResume\(\);/, label);
  }
  const resume = region(round, 'const holdForResume = () => {', '\n  }, [waitingForResume, roundPaused, pending, result]);', 'holdForResume');
  assert.doesNotMatch(resume, /removeItem\(pendingKey\)|setPending\(/, 'a pause keeps the envelope');
  assert.match(resume, /if \(!waitingForResume \|\| roundPaused \|\| !pending \|\| result\) return;/);
  assert.match(resume, /latestRetryRef\.current\?\.\(\);/);
  assert.match(round, /const roundPaused = Boolean\(timerFromRoom\(room \|\| \{\}\)\.pausedAtMs\);/);
  // The timer resends the same envelope: the retry sends `pending` itself.
  assert.match(round, /latestRetryRef\.current = retryPending;/);
  assert.match(retry, /await submitResponse\(pending\)/);
  // The student is told plainly while it waits (the words are the shell
  // model's, lockedAnswerLine), and the timer dies with the round.
  assert.match(lockedAnswerLine({ waitingForGo: true }).text, /locked in and will send at GO/);
  assert.match(lockedAnswerLine({ waitingForResume: true }).text, /paused.*locked in.*resumes/);
  assert.match(round, /lockedAnswerLine\(\{ waitingForGo, waitingForResume,/, 'the round shows the line for the state it is in');
  assert.match(retry, /setWaitingForGo\(false\);/);
  assert.match(round, /useEffect\(\(\) => \(\) => window\.clearTimeout\(resendTimerRef\.current\), \[\]\);/);
  assert.match(screen, /import \{ REFUSAL_OUTCOME, classifyAnswerRefusal, resendAtGoDelayMs \} from '\.\.\/\.\.\/platform\/liveChallenge\/challengeAnswerRefusal\.js';/);
});

// GRAPH FEATURE RUSH. Its server used to refuse a batch outside the round with
// a bare "Time is up for this round." whether it came late or before GO
// (LC06). It now gives the timer's reason, and the device's clock decides only
// when no reason came (a timeout, or an older server).
test('a refused rush batch is time up when the server says so, or by this device\'s clock without a reason', () => {
  const rushSubmit = region(server, 'exports.submitGraphFeatureRushAttempts', '\n});\n', 'the rush submit');
  assert.doesNotMatch(rushSubmit, /Time is up for this round/, 'no bare "time is up" for a tap before GO');
  assert.equal((rushSubmit.match(/throw liveChallengeArrivalRefusal\((arrival|arrivalCheck)\);/g) || []).length, 2, 'both refusals give the reason');
  assert.doesNotMatch(rushSubmit, /throw new HttpsError\("deadline-exceeded"/);
  // With the server's reason: only a late batch is time up, whatever this clock says.
  assert.equal(rushRefusalIsTimeUp('functions/deadline-exceeded', 59_000, 'arrival_window_expired'), true);
  assert.equal(rushRefusalIsTimeUp('functions/deadline-exceeded', -400, ROUND_NOT_STARTED), false);
  assert.equal(rushRefusalIsTimeUp('functions/deadline-exceeded', -400, 'round_paused'), false);
  // The rounds pass the reason through.
  for (const file of ['GraphFeatureRushRound.jsx', 'LineGraphRound.jsx']) {
    const source = executableSource(readFileSync(new URL(`../../src/components/liveChallenge/${file}`, import.meta.url), 'utf8'));
    assert.equal((source.match(/rushRefusalIsTimeUp\([^\n]*?, error\?\.details\?\.reason\)/g) || []).length, 2, file);
  }
  // Mid-round (a batch that arrived just before the server's GO, or a
  // client-side timeout): kept and sent again.
  assert.equal(rushRefusalIsTimeUp('functions/deadline-exceeded', 59_000), false);
  assert.equal(rushRefusalIsTimeUp('functions/deadline-exceeded', RUSH_TIME_UP_WINDOW_MS + 1), false);
  // At the end of the round: time is up.
  assert.equal(rushRefusalIsTimeUp('functions/deadline-exceeded', RUSH_TIME_UP_WINDOW_MS), true);
  assert.equal(rushRefusalIsTimeUp('functions/deadline-exceeded', -400), true);
  assert.equal(RUSH_TIME_UP_WINDOW_MS, 1_500);
  // Any other code is not this rule's to decide (the screen's isFinalRefusal is).
  assert.equal(rushRefusalIsTimeUp('functions/unavailable', -400), false);
  assert.equal(rushRefusalIsTimeUp(undefined, -400), false);
});

test('an answer the server found empty is dropped and the round opens again, silently at the buzzer', () => {
  const empty = { code: 'functions/failed-precondition', message: 'Nothing was entered, so no try was used. Enter an answer first.', details: { reason: 'blank-response' } };
  assert.equal(classifyAnswerRefusal(empty), REFUSAL_OUTCOME.NOTHING_ENTERED);
  assert.equal(classifyAnswerRefusal({ ...empty, details: {} }), REFUSAL_OUTCOME.CLOSED, 'any other failed precondition is still a closed round');
  const submit = region(round, 'const submit = async', 'const retryPending', 'submit');
  const retry = region(round, 'const retryPending = async () => {', 'useEffect(', 'retry');
  assert.match(submit, /outcome === REFUSAL_OUTCOME\.NOTHING_ENTERED\) reopenUnanswered\(error, \{ quietly: atRoundEnd \}\);/);
  assert.match(retry, /outcome === REFUSAL_OUTCOME\.NOTHING_ENTERED\) reopenUnanswered\(error, \{ quietly: pending\.autoFinalizedAtRoundEnd === true \}\);/);
  const reopen = region(round, 'const reopenUnanswered = ', '\n  };', 'reopenUnanswered');
  assert.match(reopen, /setPending\(null\);\s*pendingRef\.current = null;\s*window\.localStorage\.removeItem\(pendingKey\);/);
});
