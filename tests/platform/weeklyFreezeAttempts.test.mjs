// ONE TRY AT A TIME TO FREEZE A STUDENT'S WEEK, AND NONE FOR A MINUTE AFTER ONE FAILS
// (src/platform/path/weeklyFreezeAttempts.js). A failing resolveWeeklyPathGoalSnapshot was called again on
// every render of My Math Path that rebuilt the proposal; tests/browser/myPathFreezeFailure.mjs shows it on
// the real page (22 calls in 6 seconds before, 1 after).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { createWeeklyFreezeAttempts, WEEKLY_FREEZE_RETRY_MS } from '../../src/platform/path/weeklyFreezeAttempts.js';

const clock = () => {
  let at = 1_000_000;
  return { now: () => at, advance: (ms) => { at += ms; } };
};

test('a failing freeze, asked for by every render, is tried once and reported once; the renders get null', async () => {
  const time = clock();
  const errors = [];
  const attempts = createWeeklyFreezeAttempts({ now: time.now, onError: (error) => errors.push(error.message) });
  let calls = 0;
  const failing = () => { calls += 1; return Promise.reject(new Error('callable failed')); };
  const first = await Promise.all(Array.from({ length: 5 }, () => attempts.attempt('S1|2026-12-07', failing)));
  assert.deepEqual(first, [null, null, null, null, null]);
  // Renders after it failed, within the minute: no new call.
  for (let render = 0; render < 20; render += 1) {
    time.advance(1000);
    // eslint-disable-next-line no-await-in-loop
    assert.equal(await attempts.attempt('S1|2026-12-07', failing), null);
  }
  assert.equal(calls, 1, 'the callable was called once');
  assert.deepEqual(errors, ['callable failed'], 'and its failure reported once');
});

test('a minute after it failed, the same week is tried again; another week or student at once', async () => {
  const time = clock();
  const attempts = createWeeklyFreezeAttempts({ now: time.now });
  let calls = 0;
  const failing = () => { calls += 1; throw new Error('callable failed'); };
  await attempts.attempt('S1|2026-12-07', failing);
  time.advance(WEEKLY_FREEZE_RETRY_MS - 1);
  await attempts.attempt('S1|2026-12-07', failing);
  assert.equal(calls, 1, 'not before the minute is up');
  time.advance(1);
  await attempts.attempt('S1|2026-12-07', failing);
  assert.equal(calls, 2, 'tried again once it is');
  await attempts.attempt('S1|2026-12-14', failing);
  await attempts.attempt('S2|2026-12-07', failing);
  assert.equal(calls, 4, 'another week, another student: tried at once');
});

test('a freeze on its way, or one that froze the week, is shared and never asked for again', async () => {
  const time = clock();
  const attempts = createWeeklyFreezeAttempts({ now: time.now });
  let calls = 0;
  let answer;
  const snapshot = { weekKey: '2026-12-07', sessions: [] };
  const freeze = () => { calls += 1; return new Promise((resolve) => { answer = resolve; }); };
  const waiting = [attempts.attempt('S1|2026-12-07', freeze), attempts.attempt('S1|2026-12-07', freeze)];
  await Promise.resolve();
  answer(snapshot);
  assert.deepEqual(await Promise.all(waiting), [snapshot, snapshot]);
  time.advance(10 * WEEKLY_FREEZE_RETRY_MS);
  assert.equal(await attempts.attempt('S1|2026-12-07', freeze), snapshot);
  assert.equal(calls, 1);
});

test('an answer with no week is held like a failure: null, and tried again after a minute', async () => {
  const time = clock();
  const errors = [];
  const attempts = createWeeklyFreezeAttempts({ now: time.now, onError: (error) => errors.push(error) });
  let calls = 0;
  const empty = async () => { calls += 1; return null; };
  assert.equal(await attempts.attempt('S1|2026-12-07', empty), null);
  assert.equal(await attempts.attempt('S1|2026-12-07', empty), null);
  assert.equal(calls, 1);
  time.advance(WEEKLY_FREEZE_RETRY_MS);
  await attempts.attempt('S1|2026-12-07', empty);
  assert.equal(calls, 2);
  assert.deepEqual(errors, [], 'no week is not an error');
});

test('My Math Path freezes its week only through one attempts keeper per page, keyed by student and week', () => {
  const app = readFileSync(new URL('../../src/components/student/MyMathPathApp.jsx', import.meta.url), 'utf8');
  assert.match(app, /import \{ createWeeklyFreezeAttempts \} from '\.\.\/\.\.\/platform\/path\/weeklyFreezeAttempts\.js';/);
  // Made once, held in a ref, so every render shares it.
  assert.match(app, /const weeklyFreezeAttemptsRef = useRef\(null\);\s*if \(!weeklyFreezeAttemptsRef\.current\) \{\s*weeklyFreezeAttemptsRef\.current = createWeeklyFreezeAttempts\(/);
  assert.match(app, /weeklyFreezeAttemptsRef\.current\s*\.attempt\(`\$\{proposedWeeklyGoal\.studentId \|\| ''\}\|\$\{proposedWeeklyGoal\.weekKey\}`, \(\) => \(liveWeek \? liveWeek\.resolve\(proposedWeeklyGoal\) : resolveWeeklyPathGoalSnapshot\(proposedWeeklyGoal\)\)\)/);
  // Nothing calls the freeze outside it.
  assert.equal((app.match(/liveWeek\.resolve\(/g) || []).length, 1, 'liveWeek.resolve is called in one place');
  assert.equal((app.match(/resolveWeeklyPathGoalSnapshot\(/g) || []).length, 1, 'resolveWeeklyPathGoalSnapshot is called in one place');
});
