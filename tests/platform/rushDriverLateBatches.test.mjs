/*
 * Graph Feature Rush's driver fails a page on any console error. A student's
 * 400 is the round's rule working only when the bridge refused that student's
 * batch of taps as late, with the server's reason
 * (tests/browser/support/lateRushBatches.mjs). Anything else stays.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { explainLateBatches, isLateBatchRefusal } from '../browser/support/lateRushBatches.mjs';
import { createRefusalLog } from '../browser/support/refusalLog.mjs';

const LOAD_400 = 'Failed to load resource: the server responded with a status of 400 (Bad Request)';
const refused = (studentId, overrides = {}) => ({
  name: 'submitGraphFeatureRushAttempts',
  identity: { studentId },
  at: 1_000,
  ms: 40,
  ok: false,
  code: 'deadline-exceeded',
  reason: 'arrival_window_expired',
  message: 'Time was up before your answer arrived, so it was not counted.',
  ...overrides,
});
const explain = (calls, extra = {}) => explainLateBatches({ errors: [LOAD_400], calls, studentId: 's2', since: 0, ...extra });

test('a 400 that a late batch explains is not a finding', () => {
  const out = explain([refused('s2')]);
  assert.deepEqual(out.kept, []);
  assert.equal(out.explained, 1);
  assert.match(out.refusals[0], /^submitGraphFeatureRushAttempts: deadline-exceeded \(arrival_window_expired\)/);
  assert.ok(isLateBatchRefusal(refused('s2')));
});

test('what a late batch does not explain stays', () => {
  // A refusal of another call, even with the same code and reason.
  for (const name of ['joinLiveChallenge', 'calibrateLiveChallengeClock', 'getGraphFeatureRushRound', 'startLiveChallenge']) {
    assert.deepEqual(explain([refused('s2', { name })]).kept, [LOAD_400], name);
  }
  // The same call refused for another kind of reason: not time being up.
  for (const code of ['internal', 'aborted', 'failed-precondition', 'invalid-argument', 'permission-denied', 'not-found']) {
    assert.deepEqual(explain([refused('s2', { code, reason: undefined })]).kept, [LOAD_400], code);
  }
  // deadline-exceeded with no reason, or a reason that is not time being up: a client timeout looks the same.
  assert.deepEqual(explain([refused('s2', { reason: undefined })]).kept, [LOAD_400]);
  assert.deepEqual(explain([refused('s2', { reason: 'round_paused' })]).kept, [LOAD_400]);
  // invalid_timeline is a round whose start and end are not a valid span: a broken record, not lateness.
  assert.deepEqual(explain([refused('s2', { reason: 'invalid_timeline' })]).kept, [LOAD_400]);
  // Another student's refusal, a 400 with no refusal at all, and a refusal from before this scenario.
  assert.deepEqual(explain([refused('s1')]).kept, [LOAD_400]);
  assert.deepEqual(explain([]).kept, [LOAD_400]);
  assert.deepEqual(explain([refused('s2', { at: 500 })], { since: 2_000 }).kept, [LOAD_400]);
  // An error that is not a 400, a refusal that was answered (ok), and the teacher's page (no student id).
  assert.deepEqual(explainLateBatches({ errors: ['TypeError: x is undefined'], calls: [refused('s2')], studentId: 's2', since: 0 }).kept, ['TypeError: x is undefined']);
  assert.deepEqual(explain([refused('s2', { ok: true })]).kept, [LOAD_400]);
  assert.deepEqual(explainLateBatches({ errors: [LOAD_400], calls: [refused('s2')], studentId: undefined, since: 0 }).kept, [LOAD_400]);
});

test('one late batch accounts for one 400', () => {
  const out = explainLateBatches({ errors: [LOAD_400, LOAD_400], calls: [refused('s2')], studentId: 's2', since: 0 });
  assert.deepEqual(out.kept, [LOAD_400]);
  assert.equal(out.explained, 1);
});

test('the driver records why each call was refused and asks the rule about every page', () => {
  const driver = readFileSync(new URL('../browser/graphFeatureRushGame.mjs', import.meta.url), 'utf8');
  assert.match(driver, /import \{ explainLateBatches \} from '\.\/support\/lateRushBatches\.mjs';/);
  // The bridge keeps when, the code, the server's reason and its words for a refused call.
  assert.match(driver, /bridgeCalls\.push\(\{ name, identity, at: started, ms: Date\.now\(\) - started, ok: false, code: error\?\.code, reason: error\?\.details\?\.reason/);
  assert.match(driver, /explainLateBatches\(\{ errors: handle\.errors, calls: bridgeCalls, studentId: handle\.studentId, since: scenarioStartedAt \}\)/);
  // No page is checked by a bare count of its console errors any more.
  assert.doesNotMatch(driver, /check\(S, handle\.errors\.length === 0/);
});

test('a page refused again and again is kept in full five times, then counted', () => {
  const log = createRefusalLog();
  const kept = Array.from({ length: 3_502 }, () => log.record({ as: 's1', name: 'joinLiveChallenge' })).filter(Boolean).length;
  assert.equal(kept, 5);
  assert.equal(log.kept.length, 5);
  assert.deepEqual(log.totals(), [{ as: 's1', name: 'joinLiveChallenge', refused: 3_502, shown: 5 }]);
  // Another page, and another call on the same page, each get their own five.
  assert.equal(log.record({ as: 's2', name: 'joinLiveChallenge' }), true);
  assert.equal(log.record({ as: 's1', name: 'calibrateLiveChallengeClock' }), true);
  assert.equal(log.totals().length, 3);
});

test('the driver keeps refusals through the capped log, and counts what the cap hides', () => {
  const driver = readFileSync(new URL('../browser/graphFeatureRushGame.mjs', import.meta.url), 'utf8');
  assert.match(driver, /if \(refusals\.record\(refusal\)\) log\(/);
  assert.match(driver, /refusedTotals: refusals\.totals\(\)/);
  assert.doesNotMatch(driver, /refusedCalls\.push\(/);
});
