/*
 * A STUDENT'S JOIN THAT FAILS IS RETRIED WITH A PAUSE, NOT IN A LOOP.
 *
 * The student screen joins the room on its own (LiveChallengeStudent.jsx, the
 * effect that calls joinLiveChallenge). A refusal that will not change (the
 * game ended, this student is not on its roster) stops it. Any other failure,
 * a function that answers `internal`, `unavailable` or `aborted`, a dropped
 * connection, is meant to be tried again. The effect depends on `joining`, and
 * the failure path sets `joining` back to false, so the effect used to run
 * again at once: from one device, about 58 joins a second, with no pause
 * (3,102 in 15 seconds in the Graph Feature Rush driver; 5,657 refused joins
 * from a class of twelve in 20 seconds). That load keeps a struggling function
 * struggling, and keeps every phone out of the lobby.
 *
 * The pause itself (challengeJoinRetry.js) is plain code and is run here, with
 * the clock held. Node cannot render the .jsx, so the wiring that connects it
 * to the screen is read, each assertion anchored to the line that does the
 * work: with the wake-up left out of the effect's dependencies a student whose
 * first try failed is never asked again and is out of the game for good.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { executableSource, region } from './helpers/sourceContract.mjs';
import {
  JOIN_RETRY_MAX_MS, JOIN_RETRY_MIN_MS, createJoinRetry, hostedRoomIsGone, isFinalJoinRefusal, joinRetryDelayMs,
} from '../../src/platform/liveChallenge/challengeJoinRetry.js';

const student = readFileSync(new URL('../../src/components/liveChallenge/LiveChallengeStudent.jsx', import.meta.url), 'utf8');
const code = executableSource(student);
const joinEffect = executableSource(region(student, "if (!roomId || joining || !room || room.roomId !== roomId || !['lobby', 'running'].includes(room.status)) return;", '\n  // MISSED ROUNDS.', 'the automatic join'));

/* ------------------------------ the pause itself ----------------------------- */

test('the pause is 1 s, 2, 4, then 8 s and no more (literals, not the constants compared with themselves)', () => {
  assert.equal(JOIN_RETRY_MIN_MS, 1_000);
  assert.equal(JOIN_RETRY_MAX_MS, 8_000);
  const longest = [1, 2, 3, 4, 5, 6, 20, 1_000].map((failures) => joinRetryDelayMs(failures, () => 1));
  assert.deepEqual(longest, [1_000, 2_000, 4_000, 8_000, 8_000, 8_000, 8_000, 8_000]);
  // At no spread it is half of that, never zero: a class's phones land across the pause.
  assert.deepEqual([1, 2, 3, 4, 5].map((failures) => joinRetryDelayMs(failures, () => 0)), [500, 1_000, 2_000, 4_000, 4_000]);
});

test('over a minute of constant failure a device asks a handful of times, not thousands', () => {
  for (const random of [() => 0, () => 0.5, () => 1]) {
    let waited = 0;
    let asks = 0;
    for (let failures = 1; waited < 60_000; failures += 1) { waited += joinRetryDelayMs(failures, random); asks += 1; }
    assert.ok(asks <= 20, `${asks} joins in a minute`);
  }
});

test('the refusals that will not change stop the join; everything else is tried again', () => {
  for (const code of ['permission-denied', 'failed-precondition', 'not-found', 'invalid-argument', 'functions/permission-denied', 'functions/failed-precondition', 'functions/not-found', 'functions/invalid-argument']) {
    assert.equal(isFinalJoinRefusal({ code }), true, code);
  }
  for (const code of ['internal', 'functions/internal', 'unavailable', 'functions/unavailable', 'aborted', 'deadline-exceeded', 'unknown', '3', '', undefined]) {
    assert.equal(isFinalJoinRefusal({ code }), false, String(code));
  }
  assert.equal(isFinalJoinRefusal(null), false);
});

const heldClock = () => {
  const timers = [];
  return {
    timers,
    setTimer: (callback, milliseconds) => { const timer = { callback, milliseconds, cleared: false }; timers.push(timer); return timer; },
    clearTimer: (timer) => { if (timer) timer.cleared = true; },
    fire: () => { const live = timers.filter((timer) => !timer.cleared && !timer.fired); live.forEach((timer) => { timer.fired = true; timer.callback(); }); return live.length; },
  };
};

test('a failure holds the effect back, the end of the pause wakes it once, and the next failure waits longer', () => {
  const clock = heldClock();
  let wakes = 0;
  const retry = createJoinRetry({ onWake: () => { wakes += 1; }, random: () => 1, ...clock });
  assert.equal(retry.waiting, false);
  assert.equal(retry.failed(), 1_000);
  assert.equal(retry.waiting, true);
  assert.equal(wakes, 0, 'nothing wakes before the pause ends');
  clock.fire();
  assert.equal(wakes, 1);
  assert.equal(retry.waiting, false, 'the effect may try again');
  assert.equal(retry.failed(), 2_000);
  clock.fire();
  assert.equal(wakes, 2);
});

test('a join that succeeds starts the count over', () => {
  const retry = createJoinRetry({ random: () => 1, ...heldClock() });
  retry.failed(); retry.failed(); retry.failed();
  assert.equal(retry.failures, 3);
  retry.succeeded();
  assert.equal(retry.failed(), 1_000, 'the next trouble starts from the shortest pause');
});

test('leaving the screen ends the pause: the timer is cleared and nothing wakes a screen that is gone', () => {
  const clock = heldClock();
  let wakes = 0;
  const retry = createJoinRetry({ onWake: () => { wakes += 1; }, ...clock });
  retry.failed();
  retry.dispose();
  assert.equal(clock.timers[0].cleared, true);
  assert.equal(retry.waiting, false);
  assert.equal(clock.fire(), 0);
  assert.equal(wakes, 0);
});

/* ------------------------- the wiring on the student's screen ------------------------- */

test('the effect starts again when a pause ends: joinWake is in its dependencies', () => {
  // Without it a student whose first try failed is never asked again: out of the game for good.
  const dependencies = joinEffect.match(/\n\s*\}, \[([^\]]*)\]\);\s*$/);
  assert.ok(dependencies, 'the effect ends with its dependency list');
  assert.deepEqual(dependencies[1].split(',').map((name) => name.trim()), ['roomId', 'room', 'joining', 'selfRow?.joined', 'joinWake']);
  assert.match(code, /createJoinRetry\(\{ onWake: \(\) => setJoinWake\(\(value\) => value \+ 1\) \}\)/, 'the end of a pause changes joinWake');
});

test('the effect does not start a join while a pause is running', () => {
  assert.match(joinEffect, /if \(joinRetryRef\.current\.waiting\) return;/);
});

test('a failure that is not final starts a pause; a final one stops the join for the room', () => {
  const failure = region(joinEffect, '.catch((joinError) => {', '.finally(', 'the failure path');
  assert.match(failure, /if \(isFinalJoinRefusal\(joinError\)\) \{\s*joinRefusedForRef\.current = roomId;\s*\} else \{[^}]*joinRetryRef\.current\.failed\(\);/);
});

test('a join that succeeds clears the count, and takes down the sentence a failed try put up', () => {
  const success = region(joinEffect, '.then(() => { joinedRoomRef.current = roomId; })', '.catch(', 'the success path');
  assert.match(success, /joinRetryRef\.current\.succeeded\(\)/);
  // The failed error is taken BEFORE the ref is cleared: React runs the setter after the line that
  // follows it (a version that read the ref inside the setter compared against the fallback and
  // left the sentence up).
  assert.match(success, /const failed = joinErrorRef\.current;\s*joinErrorRef\.current = null;\s*if \(failed\) setError\(/);
});

test('leaving the screen clears a pause that is running', () => {
  assert.match(code, /useEffect\(\(\) => \(\) => joinRetryRef\.current\.dispose\(\), \[\]\);/);
});

test('a host\'s remembered room that no longer exists is refused, not absent: it is forgotten, but a room on screen never is',  () => {
  const refused = { code: 'permission-denied' };
  assert.equal(hostedRoomIsGone(refused), true);
  assert.equal(hostedRoomIsGone(refused, { everRead: true }), false, 'a running game survives a refusal (a sign-in renewing)');
  for (const error of [{ code: 'unavailable' }, { code: 'unauthenticated' }, new Error('offline'), null]) assert.equal(hostedRoomIsGone(error), false);

  const host = executableSource(readFileSync(new URL('../../src/components/liveChallenge/LiveChallengeTeacher.jsx', import.meta.url), 'utf8'));
  const watch = region(host, 'return watchLiveChallengeRoom(roomId, (next) => {', '}, [roomId]);', 'the host\'s room listener');
  assert.match(watch, /everRead = everRead \|\| Boolean\(next\);/);
  // Before the error sentence, and the same state a room that reads as absent sets.
  assert.match(watch, /if \(hostedRoomIsGone\(error, \{ everRead \}\)\) \{ setRoomMissing\(true\); return; \}\s*setMessage\(/);
  assert.match(host, /if \(!roomMissing \|\| !roomId\) return;\s*missingRoomsRef\.current\.add\(roomId\);\s*forgetHostedRoom\(\);/);
});
