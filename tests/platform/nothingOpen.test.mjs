// The morning after a lesson (src/platform/teacher/liveAttendance.js): polish walk row 459.
import test from 'node:test';
import assert from 'node:assert/strict';

import { LIVE_SEVERITY, summarizeLiveClass } from '../../src/livePresence.js';
import { withLeftLessons } from '../../src/platform/teacher/leftTheLesson.js';
import { calmWhenNothingOpen, liveToday, startOfDay } from '../../src/platform/teacher/liveAttendance.js';
import { ROOM_FILTER, buildHomeRoom, roomRowsFor } from '../../src/platform/teacher/nextView/homeModel.js';

const NOW = new Date(2026, 11, 9, 9, 30).getTime();
const HOUR = 3_600_000;
const live = (updatedAt, extra = {}) => ({
  assignmentId: 'a1', assignmentTitle: 'Lesson 3', activityRole: 'classwork', questionIndex: 0, questionCount: 4, questionStates: 'c...',
  updatedAt, lastInteractionAt: updatedAt, startedAt: updatedAt, pageVisible: true, ...extra,
});
const student = (id, liveStatus = null) => ({ id, firstName: `S${id}`, lastName: 'Test', classId: 'c3', classPeriod: 'Period 3', liveStatus });
const summary = (students) => summarizeLiveClass(students, { nowValue: NOW });

test('a record last heard from before today is not today\'s; this morning\'s is, even once disconnected', () => {
  const day = startOfDay(NOW);
  assert.equal(day, new Date(2026, 11, 9).getTime());
  assert.equal(startOfDay(NOW + 5 * HOUR), day, 'the same all day');
  assert.equal(liveToday(live(NOW - 20 * HOUR), day), null);
  const thisMorning = live(NOW - 2 * HOUR);
  assert.equal(liveToday(thisMorning, day), thisMorning, 'a laptop closed an hour ago is still worth showing');
  assert.equal(liveToday(undefined, day), null);
  const stamp = (at) => live({ toMillis: () => at });
  assert.equal(liveToday(stamp(NOW - 20 * HOUR), day), null, 'a stored time object is read too');
  assert.ok(liveToday(stamp(NOW - 2 * HOUR), day));
  const noStamp = live(undefined);
  assert.equal(liveToday(noStamp, day), noStamp, 'a record with no time on it is left as it was');
});

test('with nothing for the class to open, a student with nothing open is calm and is not counted', () => {
  const before = summary([student('1'), student('2'), student('3', live(NOW, { helpRequestedAt: NOW }))]);
  assert.equal(before.counts.needsAttention, 3);
  const after = calmWhenNothingOpen(before, true);
  assert.equal(after.counts.needsAttention, 1, 'the raised hand only');
  assert.equal(after.counts.total, 3, 'nobody is dropped');
  assert.equal(after.rows[0].id, '3', 'and it comes first');
  after.rows.slice(1).forEach((row) => {
    assert.equal(row.headline, 'No assignment open');
    assert.equal(row.severity, LIVE_SEVERITY.OK);
    assert.deepEqual(row.flags, []);
  });
  assert.equal(before.rows.filter((row) => row.headline === 'Not started').length, 2, 'the summary it was given is not changed');
});

test('while the class has a lesson open, "Not started" is what it was', () => {
  const before = summary([student('1')]);
  assert.equal(calmWhenNothingOpen(before, false), before);
});

test('the new Home: nobody needs you, nobody is late, and everybody is still listed', () => {
  const classEntry = { classId: 'c3', classPeriod: 'Period 3', startMs: NOW - 20 * 60_000, endMs: NOW + 30 * 60_000 };
  const room = (nothingOpen) => buildHomeRoom({
    students: [student('1'), student('2')], classes: [{ classId: 'c3', period: 'Period 3' }], classEntry, nowValue: NOW, dateKey: '2026-12-09', nothingOpen,
  });
  const calm = room(true);
  assert.deepEqual([calm.counts.needsYou, calm.counts.working, calm.counts.notStarted, calm.counts.total], [0, 0, 0, 2]);
  assert.deepEqual(roomRowsFor(calm, ROOM_FILTER.ALL).map((row) => [row.status, row.tone]), [['No assignment open', 'ok'], ['No assignment open', 'ok']]);
  assert.equal(room(false).counts.needsYou, 2, 'with a lesson open, twenty minutes in, both need the teacher');
});

test('with yesterday\'s record dropped first, a student who worked today and left is shown as that, whatever is open', () => {
  const classEntry = { classId: 'c3', classPeriod: 'Period 3', startMs: NOW - 20 * 60_000, endMs: NOW + 30 * 60_000 };
  const visit = { studentId: '1', assignmentId: 'a2', assignmentTitle: 'Warm-Up', endedAt: NOW - 5 * 60_000, answered: 3 };
  const today = [student('1', live(NOW - 20 * HOUR)), student('2', live(NOW - 20 * HOUR))].map((one) => ({ ...one, liveStatus: liveToday(one.liveStatus, startOfDay(NOW)) }));
  const room = (nothingOpen) => buildHomeRoom({
    students: withLeftLessons(today, [visit], classEntry.startMs), classes: [{ classId: 'c3', period: 'Period 3' }], classEntry, nowValue: NOW, dateKey: '2026-12-09', nothingOpen,
  });
  const words = (shown) => Object.fromEntries(roomRowsFor(shown, ROOM_FILTER.ALL).map((row) => [row.id, row.status]));
  assert.deepEqual(words(room(true)), { 1: 'No assignment open · 3 answered', 2: 'No assignment open' });
  assert.deepEqual([room(true).counts.needsYou, room(true).counts.working], [0, 0]);
  assert.deepEqual(roomRowsFor(room(true), ROOM_FILTER.ALL).map((row) => [row.id, row.tone]).sort(), [['1', 'warning'], ['2', 'ok']], 'amber for the one who worked and left, plain for the other');
  assert.deepEqual(words(room(false)), { 1: 'No assignment open · 3 answered', 2: 'Not started' });
  assert.equal(room(false).counts.needsYou, 1, 'only the one who has not started');
  assert.deepEqual(roomRowsFor(room('test'), ROOM_FILTER.ALL).map((row) => [row.id, row.status, row.tone]).sort(), [['1', 'Not in a lesson · 3 answered', 'ok'], ['2', 'Not in a lesson', 'ok']], 'in a Test both read the same, and plain');
});
