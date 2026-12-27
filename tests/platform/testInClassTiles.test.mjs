// Home while a class sits a Test (src/platform/teacher/liveAttendance.js testOpenLine, calmWhenNothingOpen).
// A student in a Test sends Home no live record, so Home called every one of them late.
import test from 'node:test';
import assert from 'node:assert/strict';

import { getPeriodWindow } from '../../src/assignmentLifecycle.js';
import { LIVE_SEVERITY, summarizeLiveClass } from '../../src/livePresence.js';
import { calmWhenNothingOpen, localAttendanceDateKey, testOpenLine } from '../../src/platform/teacher/liveAttendance.js';
import { ROOM_FILTER, buildHomeRoom, roomRowsFor } from '../../src/platform/teacher/nextView/homeModel.js';
import { resolveClassWindows, resolveTestWindowStatus } from '../../functions/shared/testCycleAvailability.mjs';

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const NOW = new Date(2026, 11, 9, 9, 30).getTime();
const TODAY = localAttendanceDateKey(NOW);
const PERIOD = { start: NOW - 20 * MINUTE, end: NOW + 30 * MINUTE };
const testWith = (windows, extra = {}) => ({
  id: 't1', title: 'Unit 3 Test', assessmentPolicy: { mode: 'testCycle' }, testAvailability: { classWindows: { c3: windows }, ...extra },
});
const LINE = 'Unit 3 Test is open. Home cannot see who is testing. Open the Test to see each student.';
const day = (extra = {}) => ({ id: 'd', mode: 'classPeriod', dateKey: TODAY, ...extra });
const found = (assignment, period = PERIOD, now = NOW, classId = 'c3') => testOpenLine([{ id: 'lesson' }, assignment], classId, period, now);

test('the Test whose class time is now is found, beside an open lesson too', () => {
  assert.equal(found(testWith([day()])), LINE);
  assert.equal(found(testWith([{ mode: 'custom', opensAt: NOW - HOUR, closesAt: NOW + HOUR }]), null), LINE, 'times the teacher typed');
  assert.equal(found(testWith([day({ closesAtOverride: NOW + 40 * MINUTE })]), PERIOD, NOW + 35 * MINUTE), LINE, 'extra time past the bell');
});

test('no Test is found outside its class time, or where Home cannot know it', () => {
  assert.equal(found(testWith([day({ dateKey: '2026-12-08' })])), undefined, 'yesterday\'s Test: Corrections and Retest days');
  assert.equal(found(testWith([day()]), PERIOD, NOW + 31 * MINUTE), undefined, 'after the bell');
  assert.equal(found(testWith([day()]), PERIOD, NOW - 21 * MINUTE), undefined, 'before the class begins');
  assert.equal(found(testWith([day()]), null), undefined, 'the class does not meet');
  assert.equal(found(testWith([day()]), PERIOD, NOW, 'c4'), undefined, 'another class\'s Test day');
  assert.equal(found(testWith([])), undefined, 'no time set');
  const DAY = 24 * HOUR;
  [[2 * DAY, 2 * DAY], [2 * DAY, HOUR], [HOUR, 2 * DAY]].forEach(([before, after]) => (
    assert.equal(found(testWith([{ mode: 'custom', opensAt: NOW - before, closesAt: NOW + after }])), undefined, 'typed times over several days: every lesson in them would read calm')));
  assert.equal(found(testWith([{ mode: 'custom', opensAt: NOW + HOUR, closesAt: NOW + 2 * HOUR }])), undefined, 'typed times later today');
  assert.equal(found({ id: 't1', assessmentPolicy: { mode: 'testCycle' } }), undefined, 'never touched');
  assert.equal(found(testWith([day()], { policy: 'alwaysOpen' })), undefined, 'open at any time');
  assert.equal(found({ ...testWith([day()]), assessmentPolicy: { mode: 'practice' } }), undefined, 'not a Test');
});

// Periods 1 to 4 on A days and 5 to 8 on B days, 90 minutes each. Friday has no A/B day; Thursday has its own times.
const bells = (first, times) => ({ periods: Object.fromEntries(times.map(([start, end], at) => [`Period ${first + at}`, { enabled: true, start, end }])) });
const USUAL = [['08:00', '09:30'], ['09:40', '11:10'], ['12:00', '13:30'], ['13:40', '15:10']];
const BELLS = {
  version: 2, weeklyDayTypes: { 1: 'A', 2: 'B', 3: 'A', 4: 'B' }, daySchedules: { A: bells(1, USUAL), B: bells(5, USUAL) },
  modifiedSchedules: { '2026-12-10': bells(5, [['08:00', '08:40'], ['08:50', '09:30'], ['09:40', '10:20'], ['10:30', '11:10']]) },
};

test('a damaged saved time is passed over, as the server passes over it', () => {
  assert.equal(found(testWith([null, undefined, 'x', 7, {}, day()])), LINE);
  [null, 'Period 3', 7, {}, { 0: day() }, [null]].forEach((windows) => assert.equal(found(testWith(windows)), undefined, JSON.stringify(windows)));
  assert.equal(testOpenLine([{ ...testWith([]), testAvailability: { classWindows: null } }], 'c3', PERIOD, NOW), undefined);
});

test('it answers as the server\'s Test timetable does, but for typed times over several days', () => {
  let seed = 456;
  const random = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let mixed = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
  const met = { open: 0, byBell: 0, byBellClosed: 0, extended: 0, overDays: 0 };
  for (let index = 0; index < 20000; index += 1) {
    const midnight = new Date(2026, 11, 7 + Math.floor(random() * 5)).getTime();
    const classPeriod = `Period ${1 + Math.floor(random() * 8)}`;
    const period = getPeriodWindow(BELLS, classPeriod, midnight + 12 * HOUR);
    // Mostly around the class's own bells, where the answer turns.
    const now = Math.round(period && random() < 0.7
      ? period.start.getTime() - HOUR + random() * (period.end - period.start + 2 * HOUR)
      : midnight + (7 + random() * 9.5) * HOUR);
    const windows = Array.from({ length: Math.floor(random() * 3) }, (_, at) => {
      if (random() < 0.3) {
        const opensAt = Math.round(now + (random() - 0.5) * 2 * HOUR);
        return { id: `c${at}`, mode: 'custom', opensAt, closesAt: Math.round(opensAt + 1 + random() * (random() < 0.2 ? 60 : 2) * HOUR) };
      }
      return {
        id: `d${at}`, mode: 'classPeriod', dateKey: localAttendanceDateKey(midnight + 12 * HOUR + (random() < 0.7 ? 0 : Math.floor(random() * 3) - 1) * 24 * HOUR),
        ...(period && random() < 0.3 ? { closesAtOverride: period.end.getTime() + random() * HOUR } : {}),
        ...(random() < 0.15 ? { at: now - random() * 2 * HOUR } : {}),
      };
    });
    const assignment = testWith(windows, { policy: random() < 0.1 ? 'alwaysOpen' : 'classTime' });
    const availability = assignment.testAvailability;
    const overDays = windows.some((window) => window.mode === 'custom' && localAttendanceDateKey(window.opensAt) !== localAttendanceDateKey(window.closesAt));
    if (overDays) { met.overDays += 1; continue; }
    const server = resolveTestWindowStatus({
      availability, now, classWindows: resolveClassWindows({ availability, classId: 'c3', classPeriod, schedule: BELLS }),
    }).state === 'open';
    const today = windows.filter((window) => window.mode === 'classPeriod' && window.dateKey === localAttendanceDateKey(now));
    if (server) met.open += 1;
    if (period && today.length === 1 && windows.length === 1) {
      met[server ? 'byBell' : 'byBellClosed'] += 1;
      if (server && now >= period.end) met.extended += 1;
    }
    assert.equal(Boolean(testOpenLine([assignment], 'c3', period, now)), server, JSON.stringify({ now, classPeriod, availability }));
  }
  Object.entries(met).forEach(([name, times]) => assert.ok(times > 20, `the cases reach "${name}" (${times})`));
});

const live = (extra = {}) => ({
  assignmentId: 'a1', assignmentTitle: 'Lesson 3', activityRole: 'classwork', questionIndex: 0, questionCount: 4, questionStates: 'c...',
  updatedAt: NOW, lastInteractionAt: NOW, startedAt: NOW, pageVisible: true, ...extra,
});
const student = (id, liveStatus = null) => ({ id, firstName: `S${id}`, lastName: 'Test', classId: 'c3', classPeriod: 'Period 3', liveStatus });

test('a student Home sees nothing from reads "Not in a lesson", without alarm; the rest are as they were', () => {
  const before = summarizeLiveClass([student('1'), student('2', live()), student('3', live({ helpRequestedAt: NOW }))], { nowValue: NOW });
  const after = calmWhenNothingOpen(before, 'test');
  const row = (summary, id) => summary.rows.find((entry) => entry.id === id);
  assert.equal(row(after, '1').headline, 'Not in a lesson');
  assert.equal(row(after, '1').severity, LIVE_SEVERITY.OK);
  assert.deepEqual(row(after, '1').flags, []);
  assert.equal(row(after, '2'), row(before, '2'), 'a student in a lesson');
  assert.equal(row(after, '3'), row(before, '3'), 'a raised hand');
  assert.equal(after.counts.needsAttention, 1);
});

test('the new Home: only the raised hand needs you, and all are listed', () => {
  const room = buildHomeRoom({
    students: [student('1'), student('2'), student('3', live({ helpRequestedAt: NOW }))], classes: [{ classId: 'c3', period: 'Period 3' }],
    classEntry: { classId: 'c3', classPeriod: 'Period 3', startMs: PERIOD.start, endMs: PERIOD.end }, nowValue: NOW, dateKey: TODAY, nothingOpen: 'test',
  });
  assert.deepEqual([room.counts.needsYou, room.counts.notStarted, room.counts.total], [1, 0, 3]);
  assert.equal(roomRowsFor(room, ROOM_FILTER.ALL).filter((entry) => entry.status === 'Not in a lesson').length, 2);
});
