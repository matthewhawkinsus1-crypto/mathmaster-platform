// The live room while a class settles in (polish walk row 48): five minutes before "Not started" is
// an alert, and then said once on the card, with the follow-up buttons behind "More…".
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

import { LIVE_SEVERITY, summarizeLiveClass } from '../../src/livePresence.js';
import { NOT_STARTED_GRACE_MS, calmWhenNothingOpen, liveRoomCounts, settleRows } from '../../src/platform/teacher/liveAttendance.js';
import { withLeftLessons } from '../../src/platform/teacher/leftTheLesson.js';

const START = new Date(2026, 7, 31, 8, 0, 0).getTime(); // Monday
const live = (nowValue, extra = {}) => ({ assignmentId: 'a1', updatedAt: nowValue, lastInteractionAt: nowValue, questionStates: 'cc....', questionIndex: 2, ...extra });
const room = (nowValue) => [
  { id: 's1', firstName: 'Avery', lastName: 'One', displayName: 'Avery One', classId: 'c1', classPeriod: 'Period 1' },
  { id: 's2', firstName: 'Blake', lastName: 'Two', displayName: 'Blake Two', classId: 'c1', classPeriod: 'Period 1', liveStatus: live(nowValue) },
  { id: 's3', firstName: 'Casey', lastName: 'Three', displayName: 'Casey Three', classId: 'c1', classPeriod: 'Period 1', liveStatus: live(nowValue, { helpRequestedAt: nowValue - 1000 }) },
];
const PERIOD = { start: new Date(START), end: new Date(START + 90 * 60_000) };
const settled = (nowValue, period = PERIOD, students = room(nowValue)) => {
  const { rows } = summarizeLiveClass(students, { nowValue });
  return { rows: settleRows(rows, period, nowValue), counted: liveRoomCounts(rows, period, nowValue) };
};
const byId = (summary, id) => summary.rows.find((row) => row.id === id);
const alerts = (summary) => summary.rows.filter((row) => row.severity === LIVE_SEVERITY.ALERT).length;

test('until five minutes in, a student who has not started is shown and not counted as needing a look', () => {
  for (const nowValue of [START, START + NOT_STARTED_GRACE_MS - 1]) {
    const summary = settled(nowValue);
    assert.equal(summary.rows.length, 3, 'nobody is left out');
    assert.equal(byId(summary, 's1').headline, 'Not started');
    assert.equal(byId(summary, 's1').severity, LIVE_SEVERITY.OK);
    assert.equal(byId(summary, 's3').severity, LIVE_SEVERITY.ALERT, 'a raised hand is an alert from the first second');
    assert.equal(alerts(summary), 1);
    assert.deepEqual(summary.counted, { working: 1, needsYou: 1 }, 'as many red cards as the line above them counts');
  }
});

test('from five minutes in, before the bell, or with no class time to go by, it is the alert it was', () => {
  for (const [nowValue, period] of [[START + NOT_STARTED_GRACE_MS, PERIOD], [START - 60_000, PERIOD], [START, null]]) {
    const summary = settled(nowValue, period);
    assert.equal(byId(summary, 's1').severity, LIVE_SEVERITY.ALERT);
    assert.equal(alerts(summary), 2);
    assert.equal(summary.counted.needsYou, 2);
  }
});

test('only a student who has not started settles in: one who worked and left, or has nothing to open, is as they were', () => {
  const [left] = withLeftLessons([{ id: 's1' }], [{ studentId: 's1', endedAt: START + 30_000, answered: 4, assignmentId: 'a1', assignmentTitle: 'Slope' }], START);
  const nowValue = START + 60_000;
  const students = room(nowValue).map((student, index) => (index ? student : { ...student, ...left }));
  const before = summarizeLiveClass(students, { nowValue }).rows;
  assert.deepEqual(settleRows(before, PERIOD, nowValue), before);
  const { rows: calmed } = calmWhenNothingOpen(summarizeLiveClass(room(nowValue), { nowValue }), true);
  assert.deepEqual(settleRows(calmed, PERIOD, nowValue), calmed);
});

let vite = null;
after(async () => { await vite?.close(); });
const schedule = {
  version: 2, periods: {}, dayTypeOverrides: {}, modifiedSchedules: {}, weeklyDayTypes: { 1: 'A', 2: 'B', 3: 'A', 4: 'B', 5: null },
  daySchedules: { A: { periods: { 'Period 1': { enabled: true, start: '08:00', end: '09:30' } } }, B: { periods: {} } },
};
const LESSON = { id: 'a1', title: 'Slope', status: 'published', assignedClassIds: ['c1'], problems: [{ id: 'p1' }] };
const card = async (nowValue, first = {}, assignments = [LESSON]) => {
  vite ||= await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  const { default: LiveClassMonitor } = await vite.ssrLoadModule('/src/components/teacher/LiveClassMonitor.jsx');
  const markup = renderToStaticMarkup(React.createElement(LiveClassMonitor, {
    students: room(nowValue).map((student, index) => (index ? student : { ...student, ...first })), assignments, classPeriods: ['Period 1'], initialClassPeriod: 'Period 1', nowValue, classSchedule: schedule,
    activeClassId: 'c1', classes: [{ classId: 'c1', name: 'Algebra', period: 'Period 1' }], onOpenStudent() {}, onRecordSupportEvent() {}, onOpenWeeklyPath() {},
  }));
  const tile = markup.slice(markup.indexOf('data-live-tile="s1"')).split('data-live-tile=')[1];
  return { markup, tile, says: tile.replace(/<[^>]+>/g, ' ').match(/not started/gi)?.length || 0 };
};

test('the card in the first minutes: calm, one "Not started", nothing to press about it', async () => {
  const { markup, tile, says } = await card(START + 60_000);
  assert.equal(says, 1);
  assert.doesNotMatch(tile, /Use this move|Parent follow-up|mm-error-subtle/);
  assert.match(markup, />Attention · 1</, 'only the raised hand is counted');
  assert.match(markup, /· 1 need a look/);
  assert.doesNotMatch(tile, /No assignment open/, 'the name row already says it');
});

test('the card after five minutes: the alert, one "Not started", and every button still there behind "More…"', async () => {
  const { markup, tile, says } = await card(START + 6 * 60_000);
  assert.equal(says, 1);
  assert.match(tile, /mm-error-subtle/);
  assert.match(markup, />Attention · 2</);
  assert.doesNotMatch(tile, /No assignment open/);
  assert.match(tile, /Use this move/);
  const more = tile.match(/<details class="tw-more"[^>]*>([\s\S]*?)<\/details>/)[1];
  for (const label of ['More…', 'Watch Practice', 'Adjust Path', 'Small-group candidate', 'Parent follow-up']) assert.ok(more.includes(label), label);
});

test('a student who worked, then left the lesson: what they did is still said, and "No assignment open" once', async () => {
  const minute = 60_000;
  const [left] = withLeftLessons([{ id: 's1' }], [{ studentId: 's1', endedAt: START + minute, answered: 4, assignmentId: 'a1', assignmentTitle: 'Slope' }], START);
  for (const nowValue of [START + 2 * minute, START + 6 * minute]) {
    const { tile, says } = await card(nowValue, { leftRow: left.leftRow });
    const text = tile.replace(/<[^>]+>/g, ' ');
    assert.match(text, /Slope · 4 answered/);
    assert.equal(text.match(/No assignment open/g).length, 1);
    assert.equal(says, 0);
  }
});

test('with nothing for the class to open, the card says that and not "Not started", also in the first minutes', async () => {
  for (const nowValue of [START + 60_000, START + 6 * 60_000]) {
    const { tile, says } = await card(nowValue, {}, []);
    assert.equal(says, 0);
    assert.equal(tile.replace(/<[^>]+>/g, ' ').match(/No assignment open/g).length, 1);
  }
});

test('while the class sits a Test, the card keeps that line, also in the first minutes', async () => {
  const minute = 60_000;
  const sitting = { ...LESSON, assessmentPolicy: { mode: 'testCycle' }, testAvailability: { classWindows: { c1: [{ mode: 'custom', opensAt: START - minute, closesAt: START + 60 * minute }] } } };
  for (const nowValue of [START + minute, START + 6 * minute]) {
    const { tile, says } = await card(nowValue, {}, [sitting]);
    assert.equal(says, 0);
    assert.equal(tile.replace(/<[^>]+>/g, ' ').match(/Not in a lesson/g)?.length, 1);
  }
});
