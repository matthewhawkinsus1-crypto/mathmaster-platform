// THE TOOL THAT CLOSES MATHMASTER: what it finds, and what it refuses
// (scripts/lib/maintenanceMode.mjs; docs/plans/2026-12-28-maintenance-mode.md,
// section 6; the owner's answers Q661 to Q669). Its reads and its one write
// run against the emulator in tests/rules/maintenanceTool.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

import {
  findingsIn, guardReceiptProblems, isDayWithoutClasses, plannedHoursProblems, planClosing, planConfirm, planExtend, planLetIn, planReopen, schoolTimeMs, timesInside,
} from '../../scripts/lib/maintenanceMode.mjs';
import { maintenanceStateOf } from '../../functions/shared/maintenance.mjs';

const secureExam = createRequire(import.meta.url)('../../functions/lib/secureExam.js');
const MIN = 60_000;
const HOUR = 60 * MIN;
const stamp = (ms) => ({ toMillis: () => ms, seconds: Math.floor(ms / 1000), nanoseconds: (ms % 1000) * 1e6 });
const t = (text) => {
  const ms = schoolTimeMs(text);
  assert.ok(ms, text);
  return ms;
};
// Wednesday 13 January 2027, a school night.
const CLOSES = t('2027-01-13 22:30');
const REOPENS = t('2027-01-14 00:30');
const DAY_BEFORE = CLOSES - 25 * HOUR;
const period = { enabled: true, start: '08:00', end: '09:30' };
const SCHEDULE = { version: 2, daySchedules: { A: { periods: { 'Period 1': period } }, B: { periods: { 'Period 2': period } } } };
const facts = (changes = {}) => ({
  records: { assignments: [], studentAssignmentOverrides: [], testCycleRecords: [], ...changes.records },
  classes: [{ id: 'c1', data: { period: 'Period 1' } }],
  students: [{ id: 'S1', data: { classId: 'c1' } }, { id: 'S2', data: { classId: 'c1' } }, { id: 'S3', data: { classId: 'c2' } }],
  sessions: [], rooms: [], schedules: [SCHEDULE], seenLately: 0, ...Object.fromEntries(Object.entries(changes).filter(([key]) => key !== 'records')),
});
const none = { exists: false, data: null, updateTime: null };
const plan = (changes = {}) => planClosing({ project: 'demo-x', kind: 'release', closesAtMs: CLOSES, reopensAtMs: REOPENS, found: none, facts: facts(), nowMs: DAY_BEFORE, stamp, ...changes });
const announced = (changes = {}) => ({ exists: true, data: { ...plan().after.data, ...changes }, updateTime: '5.000000001' });
const look = (changes, times = {}) => findingsIn(facts(changes), { closesAtMs: CLOSES, reopensAtMs: REOPENS, nowMs: CLOSES - 10 * MIN, ...times });

test('school times: read in the school\'s zone, winter and summer; a wrong or skipped time is none', () => {
  assert.equal(new Date(t('2027-01-13 22:30')).toISOString(), '2027-01-14T04:30:00.000Z');
  assert.equal(new Date(t('2027-04-13 22:30')).toISOString(), '2027-04-14T03:30:00.000Z');
  for (const wrong of ['', '2027-01-13', '2027-13-01 10:00', '2027-02-30 10:00', '2027-01-13 25:00', 'tomorrow', '2027-03-14 02:30']) assert.equal(schoolTimeMs(wrong), null, wrong);
});

test('planned hours: 22:05 to 05:00, any hour on a day without classes, and nothing from 5 to 8 January', () => {
  const allowed = (from, to, schedules = [SCHEDULE]) => plannedHoursProblems({ closesAtMs: t(from), reopensAtMs: t(to), schedules }).length === 0;
  assert.equal(allowed('2027-01-13 22:05', '2027-01-14 02:05'), true);
  assert.equal(allowed('2027-01-14 01:00', '2027-01-14 05:00'), true);
  assert.equal(allowed('2027-01-13 22:04', '2027-01-14 00:00'), false);
  assert.equal(allowed('2027-01-14 02:00', '2027-01-14 05:01'), false);
  assert.equal(allowed('2027-01-16 10:00', '2027-01-16 14:00'), true, 'a Saturday');
  assert.equal(allowed('2027-01-18 10:00', '2027-01-18 14:00'), true, 'a holiday');
  assert.equal(allowed('2027-01-17 22:05', '2027-01-18 09:00'), true, 'into a holiday');
  assert.equal(allowed('2027-01-18 22:05', '2027-01-19 05:30'), false, 'a holiday night into a school morning');
  assert.equal(allowed('2027-01-04 10:00', '2027-01-04 12:00'), true, '4 January, no students');
  for (const day of ['05', '06', '07', '08']) assert.equal(allowed(`2027-01-${day} 01:00`, `2027-01-${day} 02:00`), false, day);
  assert.equal(allowed('2027-01-04 23:00', '2027-01-05 01:00'), false);
  assert.equal(allowed('2027-01-04 23:00', '2027-01-05 00:00'), true);
  const saturdaySchool = { ...SCHEDULE, modifiedSchedules: { '2027-01-16': { periods: { 'Period 1': period } } } };
  assert.equal(isDayWithoutClasses('2027-01-16', [SCHEDULE]), true);
  assert.equal(isDayWithoutClasses('2027-01-16', [saturdaySchool]), false, 'classes set on a Saturday');
});

test('a time inside is found in any field; one that only says when something began is not', () => {
  const window = { fromMs: CLOSES - 10 * MIN, toMs: REOPENS + 10 * MIN };
  const inside = (record) => timesInside(record, window).map(({ where }) => where);
  const when = CLOSES + MIN;
  assert.deepEqual(inside({ dueAt: stamp(when) }), ['dueAt']);
  assert.deepEqual(inside({ lateDueAt: new Date(when).toISOString() }), ['lateDueAt']);
  assert.deepEqual(inside({ dueDate: '2027-01-13' }), ['dueDate'], 'a date alone is its end of day');
  assert.deepEqual(inside({ dueDate: '2027-01-14' }), []);
  assert.deepEqual(inside({ instructionDate: '2027-01-13' }), []);
  assert.deepEqual(inside({ some: { newThing: [{ whenever: when }] } }), ['some.newThing[].whenever'], 'a field nobody told it about');
  assert.deepEqual(inside({ releaseAt: when, createdAt: stamp(when), openAt: when }), []);
  assert.deepEqual(inside({ w: { opensAt: CLOSES - 5 * HOUR, closesAt: REOPENS + 5 * HOUR } }), ['w.closesAt'], 'a window around it');
  assert.deepEqual(inside({ w: { opensAt: when, closesAt: REOPENS + 5 * HOUR } }), ['w.opensAt'], 'a window opening in it');
  assert.deepEqual(inside({ a: CLOSES - 10 * MIN }), ['a'], 'ten minutes before');
  assert.deepEqual(inside({ a: CLOSES - 10 * MIN - 1, b: REOPENS + 10 * MIN + 1 }), []);
});

test('each student\'s own deadline counts: an extension, and extra time worked out from their plan', () => {
  const assignment = { id: 'a1', data: { assignedClassIds: ['c1'], dueAt: new Date(CLOSES - 48 * HOUR).toISOString() } };
  assert.deepEqual(look({ records: { assignments: [assignment] } }).inside, []);
  const extended = look({ records: { assignments: [assignment], studentAssignmentOverrides: [{ id: 'o1', data: { assignmentId: 'a1', studentId: 'S1', lateDueAt: new Date(CLOSES + HOUR).toISOString() } }] } }).inside;
  assert.ok(extended.some((entry) => /A deadline of 1 student\(s\) is inside it \(assignments\/a1\)/.test(entry)), extended.join('\n'));
  const plan48 = { supportPlan: { windows: [{ accommodations: [{ id: 'extra-time', params: { dueDateExtension: { mode: 'hours', value: 49 } } }] }] } };
  const extra = look({ records: { assignments: [assignment] }, students: [{ id: 'S1', data: { classId: 'c1', profile: plan48 } }, { id: 'S2', data: { classId: 'c1' } }] }).inside;
  assert.ok(extra.some((entry) => /A deadline of 1 student\(s\) is inside it \(assignments\/a1\)/.test(entry)), `extra time: ${extra.join('\n')}`);
  const due = { id: 'a2', data: { assignedClassIds: ['c1'], dueAt: new Date(CLOSES + MIN).toISOString() } };
  assert.ok(look({ records: { assignments: [due] } }).inside.some((entry) => /A deadline of 2 student\(s\)/.test(entry)), 'the class, not another class');
  const one = look({ records: { assignments: [due] }, students: [{ id: 'S1', data: { classId: 'c1' } }, { id: 'S2', data: { classId: 'c1', status: 'archived' } }] }).inside;
  assert.ok(one.some((entry) => /A deadline of 1 student\(s\)/.test(entry)), 'not one who has left');
  assert.doesNotMatch(JSON.stringify(look({ records: { assignments: [due] } })), /S1|S2/, 'no student is named');
});

test('a running timed Test stops it, always; a paused or finished one does not; what is open now matters only soon', () => {
  const session = (changes = {}) => ({ id: 's1', data: { status: 'in_progress', startedAt: CLOSES - 30 * MIN, timeLimitSeconds: 3600, updatedAt: CLOSES - 11 * MIN, ...changes } });
  assert.equal(look({ sessions: [session()] }).running.length, 1);
  assert.equal(look({ sessions: [session({ status: 'locked_proctor' })] }).running.length, 1, 'a locked one\'s clock runs too');
  assert.equal(look({ sessions: [session({ startedAt: CLOSES - 5 * HOUR })] }).running.length, 0, 'its time is over');
  assert.equal(look({ sessions: [session({ teacherPause: { since: CLOSES - 20 * MIN, holds: ['assignment'] } })] }).running.length, 0, 'paused');
  // Its clock ends 11 minutes before; the server still takes its answers for the grace it gives after that.
  const grace = secureExam.AUTO_FINALIZE_GRACE_MS;
  assert.ok(grace > 0);
  const endingAt = (ms) => look({ sessions: [session({ startedAt: ms - 30 * MIN, timeLimitSeconds: 30 * 60 })] }, { nowMs: ms - MIN }).running.length;
  assert.deepEqual([endingAt(CLOSES - 10 * MIN - grace), endingAt(CLOSES - 10 * MIN - grace - 1)], [1, 0]);
  assert.equal(look({ sessions: [session({ startedAt: CLOSES - 90 * MIN, timeLimitSeconds: 30 * 60 })] }, { nowMs: CLOSES - 65 * MIN }).running.length, 0, 'it ends long before');
  const untimed = session({ timeLimitSeconds: null });
  assert.equal(look({ sessions: [untimed] }).inside.length, 1);
  assert.equal(look({ sessions: [session({ timeLimitSeconds: null, updatedAt: CLOSES - 24 * HOUR })] }).inside.length, 0);
  assert.equal(look({ rooms: ['r1'] }).inside.length, 1);
  assert.equal(look({ rooms: ['r1'] }, { nowMs: DAY_BEFORE }).inside.length, 0, 'a room open the day before is a number');
  const refused = plan({ facts: facts({ sessions: [session()] }), nowMs: CLOSES - 40 * MIN, emergency: 'The grades are being lost right now' });
  assert.match(refused.reasons.join('\n'), /Nothing passes over a running Test/);
});

test('class periods, the My Path week and Monday\'s grades', () => {
  const findings = (from, to, schedules = [SCHEDULE]) => findingsIn(facts({ schedules }), { closesAtMs: t(from), reopensAtMs: t(to), nowMs: t(from) - 48 * HOUR }).inside.join('\n');
  assert.match(findings('2027-01-13 09:00', '2027-01-13 10:00'), /A class period meets/);
  assert.match(findings('2027-01-13 05:00', '2027-01-13 07:55'), /A class period meets/, 'ten minutes before the bell');
  assert.equal(findings('2027-01-13 10:00', '2027-01-13 11:00'), '');
  assert.equal(findings('2027-01-18 08:00', '2027-01-18 09:00').includes('class period'), false, 'a holiday Monday');
  assert.match(findings('2027-01-17 23:00', '2027-01-18 01:00'), /week ends/);
  assert.match(findings('2027-01-18 06:00', '2027-01-18 07:30'), /Monday 07:00/);
  assert.match(findings('2027-01-13 22:30', '2027-01-13 23:30', []), /No timetable could be read/);
  const testDay = { id: 'a1', data: { assignedClassIds: ['c1'], testAvailability: { version: 1, policy: 'classTime', classWindows: { c1: [{ id: 'w', mode: 'custom', opensAt: CLOSES - 5 * HOUR, closesAt: CLOSES + HOUR }] } } } };
  assert.match(look({ records: { assignments: [testDay] } }).inside.join('\n'), /Test time is inside it/);
});

test('a planned closing: a day of notice, its limit, nothing inside; an emergency: 30 minutes and a typed reason', () => {
  assert.deepEqual(plan().reasons, []);
  const written = plan().after.data;
  assert.equal(maintenanceStateOf(written, DAY_BEFORE).phase, 'announced');
  assert.equal(maintenanceStateOf(written, CLOSES + 1).phase, 'open', 'announcing alone closes nothing');
  const why = (changes) => plan(changes).reasons.join('\n');
  assert.match(why({ nowMs: CLOSES - 24 * HOUR + 1 }), /full day of notice/);
  assert.match(why({ kind: 'other' }), /--kind release/);
  const byDay = { closesAtMs: t('2027-01-13 15:00'), reopensAtMs: t('2027-01-13 16:00') };
  assert.match(why(byDay), /between 22:05 and 05:00/, 'a school afternoon is not planned');
  assert.doesNotMatch(why({ ...byDay, emergency: 'Saved work is being lost right now' }), /22:05/, 'an emergency may be then');
  assert.match(why({ reopensAtMs: CLOSES + 4 * HOUR + MIN }), /at most 4 hours/);
  assert.match(why({ kind: 'data', reopensAtMs: CLOSES + 12 * HOUR + MIN }), /at most 12 hours/);
  assert.match(why({ reopensAtMs: CLOSES }), /reopen before it closes/);
  assert.match(why({ closesAtMs: Number.NaN }), /--closes-at/);
  assert.match(why({ found: announced() }), /already announced/);
  assert.deepEqual(plan({ found: announced(), nowMs: DAY_BEFORE + 40 * 24 * HOUR, closesAtMs: CLOSES + 42 * 24 * HOUR, reopensAtMs: REOPENS + 42 * 24 * HOUR }).reasons, [], 'an old record is written over');
  const due = facts({ records: { assignments: [{ id: 'a2', data: { assignedClassIds: ['c1'], dueAt: new Date(CLOSES + MIN).toISOString() } }] } });
  assert.match(why({ facts: due }), /Choose another time/);
  const emergency = 'Saved work is being lost right now';
  const urgent = { facts: due, nowMs: CLOSES - 31 * MIN, emergency };
  assert.deepEqual(plan(urgent).reasons, []);
  assert.ok(plan(urgent).findings.inside.length > 0, 'and what it passes over is listed');
  assert.match(why({ ...urgent, nowMs: CLOSES - 29 * MIN }), /30 minutes/);
  assert.match(why({ ...urgent, emergency: 'broken' }), /a sentence/);
  assert.notEqual(plan(urgent).fingerprint, plan({ ...urgent, facts: facts() }).fingerprint, 'the fingerprint is of what it passes over too');
});

test('a closing for data work also says what it would run into if nobody opened it: a number to see, never a stop', () => {
  const said = plan({ kind: 'data' });
  assert.deepEqual(said.reasons, []);
  assert.match(said.findings.notes.join('\n'), /stays closed after 2027-01-14 12:30 AM until somebody opens it, to 2027-01-14 10:30 AM at the latest\..*A class period meets/);
  assert.doesNotMatch(plan().findings.notes.join('\n'), /stays closed/, 'a release opens by itself');
  const night = { closesAtMs: t('2027-01-15 22:30'), reopensAtMs: t('2027-01-16 02:00'), kind: 'data' };
  assert.doesNotMatch(plan(night).findings.notes.join('\n'), /stays closed/, 'into a Saturday, nothing');
});

test('the last look: only in the last 15 minutes, and only it closes', () => {
  const confirm = (changes = {}) => planConfirm({ project: 'demo-x', found: announced(), facts: facts(), nowMs: CLOSES - 14 * MIN, stamp, ...changes });
  assert.deepEqual(confirm().reasons, []);
  assert.equal(maintenanceStateOf(confirm().after.data, CLOSES + 1).phase, 'closed');
  assert.match(confirm({ nowMs: CLOSES - 16 * MIN }).reasons[0], /in the last 15 minutes: from 2027-01-13 10:15 PM/);
  assert.match(confirm({ nowMs: CLOSES - 30_000 }).reasons[0], /less than a minute/);
  assert.match(confirm({ found: none }).reasons[0], /No closing/);
  assert.match(confirm({ facts: facts({ sessions: [{ id: 's', data: { status: 'in_progress', startedAt: CLOSES - HOUR, timeLimitSeconds: 7200 } }] }), emergency: 'Saved work is being lost right now' }).reasons.join(), /running Test/);
  assert.match(confirm({ facts: facts({ rooms: ['r1'] }) }).reasons.join(), /Live Challenge room is open/);
});

test('extending looks at the time it adds and keeps the limit from the closing; reopening is always allowed', () => {
  const extend = (to, changes = {}) => planExtend({ project: 'demo-x', reopensAtMs: t(to), found: announced({ confirmedAt: stamp(CLOSES - 5 * MIN) }), facts: facts(), nowMs: CLOSES + HOUR, stamp, ...changes });
  assert.deepEqual(extend('2027-01-14 02:00').reasons, []);
  const longer = extend('2027-01-14 02:00').after.data;
  assert.equal(maintenanceStateOf(longer, t('2027-01-14 01:59')).phase, 'closed');
  assert.equal(maintenanceStateOf(longer, t('2027-01-14 02:00')).phase, 'open');
  assert.match(extend('2027-01-14 02:31').reasons.join(), /at most 4 hours, counted from when it closed/);
  assert.match(extend('2027-01-14 00:00').reasons.join(), /To open earlier/);
  const late = announced({ closesAt: stamp(t('2027-01-14 03:00')), reopensAt: stamp(t('2027-01-14 04:30')), confirmedAt: stamp(t('2027-01-14 02:55')) });
  assert.match(extend('2027-01-14 05:30', { found: late, nowMs: t('2027-01-14 04:00') }).reasons.join(), /between 22:05 and 05:00/, 'not into the school morning');
  assert.match(extend('2027-01-14 02:00', { found: none }).reasons.join(), /No closing/);
  assert.match(extend('2027-01-14 02:00', { facts: facts({ records: { assignments: [{ id: 'a', data: { dueAt: t('2027-01-14 01:30') } }] } }) }).reasons.join(), /deadline/);
  assert.deepEqual(planReopen({ project: 'demo-x', found: announced({ closed: 'nonsense' }) }).reasons, []);
  assert.equal(planReopen({ project: 'demo-x', found: none }).reasons.length, 1);
});

test('the private list: at most ten, sorted, an empty one removes it; a guard takes only this closing\'s receipt', () => {
  assert.deepEqual(planLetIn({ project: 'p', uids: ['b', 'a', 'a'], found: none }).after.data, { uids: ['a', 'b'] });
  assert.equal(planLetIn({ project: 'p', uids: Array.from({ length: 11 }, (_, n) => `u${n}`), found: none }).reasons.length, 1);
  assert.equal(planLetIn({ project: 'p', uids: [], found: { exists: true, data: { uids: ['a'] }, updateTime: '1.0' } }).after.exists, false);
  const receipt = { kind: 'mathmaster-maintenance', action: 'confirm', status: 'written', project: 'p' };
  assert.deepEqual(guardReceiptProblems(receipt, 'p'), []);
  for (const wrong of [null, { ...receipt, action: 'close' }, { ...receipt, status: 'pending' }, { ...receipt, project: 'q' }]) assert.equal(guardReceiptProblems(wrong, 'p').length, 1);
});
