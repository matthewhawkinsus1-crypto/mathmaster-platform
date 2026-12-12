// ACTIVE TIME ON MY MATH PATH: what counts, the bound the server puts on what a browser reports, and the switch,
// off as shipped (F7 of docs/plans/2026-12-11-my-path-journey.md; the owner, 2026-12-11).

import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';

import {
  PATH_ACTIVE_IDLE_MS, PATH_ACTIVE_MAX_SECONDS_PER_ANSWER, boundedActiveSeconds, countsAsActiveSecond, weeklyActiveSeconds,
} from '../../functions/shared/pathActiveTime.mjs';
import { executableSource } from './helpers/sourceContract.mjs';

const require = createRequire(import.meta.url);
const { PATH_ACTIVE_TIME_SWITCHES, recordingPathActiveTime, standInPathActiveTimeSwitchesForTest } = require('../../functions/lib/pathActiveTime.js');

test('a second counts while the tab is visible and the student did something in the last two minutes (as assignments count)', () => {
  const now = 1_000_000;
  assert.equal(PATH_ACTIVE_IDLE_MS, 120000);
  assert.equal(countsAsActiveSecond({ hidden: false, lastInputAt: now - 1000, now }), true);
  assert.equal(countsAsActiveSecond({ hidden: false, lastInputAt: now - 120000, now }), true);
  assert.equal(countsAsActiveSecond({ hidden: false, lastInputAt: now - 120001, now }), false, 'idle');
  assert.equal(countsAsActiveSecond({ hidden: true, lastInputAt: now, now }), false, 'tab hidden');
  assert.equal(countsAsActiveSecond({ hidden: false, lastInputAt: null, now }), false);
  // The assignment clock's own rule, for comparison.
  assert.match(readFileSync(new URL('../../src/app/student/useActiveTimeClock.js', import.meta.url), 'utf8'), /if \(document\.hidden\) return;\s*if \(Date\.now\(\) - lastActivityRef\.current > 120000\)/);
});

test('the server keeps what was reported, never more than the wall clock since the last counted answer, nor fifteen minutes', () => {
  const since = 0;
  assert.equal(PATH_ACTIVE_MAX_SECONDS_PER_ANSWER, 900);
  assert.equal(boundedActiveSeconds({ reported: 40, since, now: 60_000 }), 40);
  assert.equal(boundedActiveSeconds({ reported: 999_999, since, now: 60_000 }), 60, 'a forged claim: the wall clock');
  assert.equal(boundedActiveSeconds({ reported: 999_999, since, now: 3_600_000 }), 900, 'and the cap');
  for (const reported of [-5, 0, 'x', null, undefined, Number.NaN]) assert.equal(boundedActiveSeconds({ reported, since, now: 60_000 }), 0, String(reported));
  assert.equal(boundedActiveSeconds({ reported: 10, since: 60_000, now: 60_000 }), 0, 'no time has passed');
  assert.equal(boundedActiveSeconds({ reported: 12.9, since, now: 60_000 }), 12, 'whole seconds');
  assert.equal(weeklyActiveSeconds([{ activeSeconds: 40 }, { activeSeconds: 60 }, {}, { activeSeconds: -3 }]), 100);
});

test('the switch is off as shipped, and only the stand-in turns it on', () => {
  assert.deepEqual(PATH_ACTIVE_TIME_SWITCHES, { record: false });
  assert.equal(recordingPathActiveTime(), false);
  const putBack = standInPathActiveTimeSwitchesForTest({ record: true });
  assert.equal(recordingPathActiveTime(), true);
  putBack();
  assert.equal(recordingPathActiveTime(), false);
});

test('submitPathResponse writes active time only with the switch on, bounded, on the session; no new callable', () => {
  const source = executableSource(readFileSync(new URL('../../functions/mathPathFunctions.js', import.meta.url), 'utf8'));
  const submit = source.slice(source.indexOf('exports.submitPathResponse'), source.indexOf('exports.getMyPathSessionRecap'));
  assert.match(submit, /const recordActiveTime = require\("\.\/lib\/pathActiveTime"\)\.recordingPathActiveTime\(\);/);
  assert.match(submit, /const activeTime = recordActiveTime \? await import\("\.\/shared\/pathActiveTime\.mjs"\) : null;/);
  assert.match(submit, /\.\.\.\(activeTime \? \{\s*activeSeconds: \(Number\(session\.activeSeconds\) \|\| 0\) \+ activeTime\.boundedActiveSeconds\(\{/);
  assert.equal((source.match(/exports\.\w+\s*=\s*onCall/g) || []).filter((m) => /ActiveTime|activeTime/.test(m)).length, 0, 'no callable of its own');
});
