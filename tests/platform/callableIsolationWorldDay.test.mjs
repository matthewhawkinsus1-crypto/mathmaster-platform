// THE CALLABLE ISOLATION WORLD'S "TODAY" IS THE CASES' "TODAY", AT ANY HOUR (no emulator).
//
// The world seeded district A's violations an hour before "now"; the
// discipline cases ask for today's discipline day (the district's time zone,
// America/Chicago, disciplineDateKey). In the first hour after midnight in
// Chicago those were different days: nothing of today was found, and the
// control's queueFamilyMessages wrote nothing (the export lane's gate run,
// 2026-12-11 06:05 UTC). Both now come from one "now" the runner passes to
// the seed and to the request, and the violations fall earlier on that same
// day. Proven here with "now" placed at 00:10 Chicago through the seed's own
// nowMs, in winter (UTC-6) and in summer (UTC-5); the clock is not faked.

import test from 'node:test';
import assert from 'node:assert/strict';

import { A, earlierToday, isolationWorld } from '../integration/callableIsolation/callableIsolationWorld.mjs';
import { disciplineDateKey } from '../../functions/shared/disciplineTracker.mjs';

const MINUTE = 60000;
// 00:10 in Chicago: 06:10 UTC in December (CST), 05:10 UTC in July (CDT); and noon, and a minute after midnight.
const NOWS = {
  'just after midnight, winter': Date.UTC(2026, 11, 11, 6, 10),
  'just after midnight, summer': Date.UTC(2026, 6, 15, 5, 10),
  'a minute after midnight': Date.UTC(2026, 11, 11, 6, 1),
  noon: Date.UTC(2026, 11, 11, 18, 0),
};

test('at 00:10 in Chicago an hour ago is yesterday there: the case the world used to get wrong', () => {
  for (const label of ['just after midnight, winter', 'just after midnight, summer']) {
    const nowMs = NOWS[label];
    assert.notEqual(disciplineDateKey(nowMs - 60 * MINUTE), disciplineDateKey(nowMs), label);
  }
});

test('a violation seeded "earlier today" is on the same discipline day as now, and not after now, at every hour', () => {
  for (const [label, nowMs] of Object.entries(NOWS)) {
    const at = earlierToday(nowMs);
    assert.equal(disciplineDateKey(at), disciplineDateKey(nowMs), label);
    assert.ok(at <= nowMs, label);
  }
  // At noon it is still an hour before.
  assert.equal(earlierToday(NOWS.noon), NOWS.noon - 60 * MINUTE);
  // Every minute of a whole day in Chicago, both seasons.
  for (const start of [Date.UTC(2026, 11, 11, 6, 0), Date.UTC(2026, 6, 15, 5, 0)]) {
    for (let minute = 0; minute < 24 * 60; minute += 1) {
      const nowMs = start + minute * MINUTE;
      assert.equal(disciplineDateKey(earlierToday(nowMs)), disciplineDateKey(nowMs), new Date(nowMs).toISOString());
    }
  }
});

test('the world seeded at 00:10 in Chicago holds district A\'s violations on that day', () => {
  for (const label of ['just after midnight, winter', 'just after midnight, summer', 'a minute after midnight']) {
    const nowMs = NOWS[label];
    const incidents = isolationWorld({ nowMs }).filter(([path]) => path === `disciplineIncidents/${A.unknownIncident}` || path === `disciplineIncidents/${A.pendingIncident}`);
    assert.equal(incidents.length, 2, label);
    for (const [, data] of incidents) {
      assert.equal(data.dateKey, disciplineDateKey(nowMs), label);
      assert.equal(disciplineDateKey(data.occurredAtMs), disciplineDateKey(nowMs), label);
    }
  }
});
