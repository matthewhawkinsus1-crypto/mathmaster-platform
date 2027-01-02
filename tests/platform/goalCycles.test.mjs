// A CLASS GOAL CYCLE AND ITS SETTINGS: THE RULE (functions/shared/goalCycles.mjs).
//
// Pure: no database, no clock of its own. Holds:
//   - the switch ships off, and a test can stand in for it without touching the shipped value;
//   - a cycle ends where a week ends, so its last day is a Sunday and a skill goal's result is read from whole weeks;
//   - the settings a teacher can change are a list with a label, the values allowed and a default for each, so a
//     change is one { key, value } that anything (a screen, or later the built-in helper) can propose and the one
//     function checks; a change nobody listed is refused, and a refused change changes nothing;
//   - what a student is sent of a cycle never names the teacher.
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  GOAL_CYCLES, GOAL_CYCLE_SETTINGS, GOAL_CYCLE_STATE, GOAL_KINDS_OFFERED,
  applyCycleSettingChanges, buildCycleRecord, cycleEndsAt, cycleSettingsList, cycleState,
  defaultCycleSettings, goalCyclesOn, normalizeCycleSettings, publicCycle, standInGoalCyclesForTest,
} from '../../functions/shared/goalCycles.mjs';
import { weekStartInstant } from '../../functions/shared/studentGoals.mjs';
import { weekKeyFor } from '../../functions/shared/weeklyPathGrade.mjs';

const DAY = 86_400_000;
// Monday 4 January 2027, 00:00 in the weeks' time zone (Central, UTC-6 in January).
const MONDAY = weekStartInstant('2027-01-04');

test('the switch ships off, and a stand-in is put back', () => {
  assert.equal(GOAL_CYCLES.on, false);
  assert.equal(Object.isFrozen(GOAL_CYCLES), true);
  assert.equal(goalCyclesOn(), false);
  const restore = standInGoalCyclesForTest({ on: true });
  assert.equal(goalCyclesOn(), true);
  restore();
  assert.equal(goalCyclesOn(), false);
});

test('a cycle started early in a week counts that week; its end is the start of a week', () => {
  // Started Monday morning, 4 weeks: ends at the start of the Monday four weeks on; the last day is the Sunday.
  const end = cycleEndsAt(MONDAY + 9 * 3_600_000, 4);
  assert.equal(end, weekStartInstant('2027-02-01'));
  assert.equal(weekKeyFor(end - 60_000), '2027-01-25');
  // Started Wednesday: still counts its own week.
  assert.equal(cycleEndsAt(MONDAY + 2 * DAY + 3_600_000, 4), weekStartInstant('2027-02-01'));
});

test('a cycle started late in a week starts counting the next week, so no cycle is short by most of a week', () => {
  // Thursday: the four weeks are the next four whole weeks.
  assert.equal(cycleEndsAt(MONDAY + 3 * DAY + 3_600_000, 4), weekStartInstant('2027-02-08'));
  assert.equal(cycleEndsAt(MONDAY + 6 * DAY + 23 * 3_600_000, 2), weekStartInstant('2027-01-25'));
});

test('every setting has a label, the values allowed and a default that is one of them', () => {
  const list = cycleSettingsList();
  assert.deepEqual(list.map((entry) => entry.key).sort(), Object.keys(GOAL_CYCLE_SETTINGS).sort());
  list.forEach((entry) => {
    assert.ok(entry.label && typeof entry.label === 'string', entry.key);
    assert.ok(entry.help && typeof entry.help === 'string', entry.key);
    assert.ok(['choice', 'yesNo', 'set'].includes(entry.type), entry.key);
    const applied = applyCycleSettingChanges(defaultCycleSettings(), [{ key: entry.key, value: entry.default }]);
    assert.equal(applied.ok, true, entry.key);
  });
});

test('the defaults: four weeks, the Test-score kind not offered, a student does not change a goal alone', () => {
  const settings = defaultCycleSettings();
  assert.equal(settings.weeks, 4);
  assert.deepEqual(settings.kinds, ['skill', 'onTime', 'pathWeeks']);
  assert.equal(GOAL_KINDS_OFFERED.includes('testScore'), true);
  assert.equal(settings.studentMayChangeAlone, false);
  assert.equal(settings.reflectionOpensDaysBefore, 3);
  assert.equal(settings.conferenceNotes, true);
});

test('a change is one key and value; it is checked, and the answer says what changed', () => {
  const applied = applyCycleSettingChanges(defaultCycleSettings(), [
    { key: 'weeks', value: 6 },
    { key: 'kinds', value: ['testScore', 'skill'] },
    { key: 'conferenceNotes', value: true },
  ]);
  assert.equal(applied.ok, true);
  assert.equal(applied.settings.weeks, 6);
  // Kept in the list's own order, whatever order they were sent in.
  assert.deepEqual(applied.settings.kinds, ['skill', 'testScore']);
  assert.deepEqual(applied.changed, ['weeks', 'kinds']);
});

test('a change nobody listed, or a value not allowed, is refused and changes nothing', () => {
  const start = defaultCycleSettings();
  const cases = [
    [{ key: 'weeks', value: 52 }],
    [{ key: 'weeks', value: '4' }],
    [{ key: 'kinds', value: [] }],
    [{ key: 'kinds', value: ['skill', 'rank'] }],
    [{ key: 'kinds', value: 'skill' }],
    [{ key: 'studentMayChangeAlone', value: 'yes' }],
    [{ key: 'teacherEmail', value: 'x' }],
    [{ key: '__proto__', value: {} }],
    [{ key: 'weeks', value: 6 }, { key: 'nothing', value: 1 }],
    'weeks',
    [null],
  ];
  cases.forEach((changes) => {
    const applied = applyCycleSettingChanges(start, changes);
    assert.equal(applied.ok, false, JSON.stringify(changes));
    assert.ok(applied.message, JSON.stringify(changes));
    assert.equal(applied.settings, undefined);
  });
  assert.deepEqual(start, defaultCycleSettings());
});

test('stored settings are read through the list: a missing or broken one reads as its default', () => {
  assert.deepEqual(normalizeCycleSettings(null), defaultCycleSettings());
  assert.deepEqual(
    normalizeCycleSettings({ weeks: 9, kinds: ['pathWeeks', 'nonsense'], studentMayChangeAlone: true, extra: 1 }),
    { ...defaultCycleSettings(), weeks: 9, kinds: ['pathWeeks'], studentMayChangeAlone: true },
  );
  assert.deepEqual(normalizeCycleSettings({ kinds: ['nonsense'] }).kinds, defaultCycleSettings().kinds);
});

test('a cycle record: its class, its teacher, its number, its dates and its settings', () => {
  const now = MONDAY + 9 * 3_600_000;
  const record = buildCycleRecord({ classId: 'class-a', teacherEmail: 'Teacher@Example.Test', number: 2, settings: { ...defaultCycleSettings(), weeks: 3 }, now });
  assert.deepEqual(record, {
    schemaVersion: 1,
    classId: 'class-a',
    teacherEmail: 'teacher@example.test',
    number: 2,
    settings: { ...defaultCycleSettings(), weeks: 3 },
    startsAt: now,
    endsAt: weekStartInstant('2027-01-25'),
    status: 'open',
    closedAt: null,
    createdAt: now,
    updatedAt: now,
  });
});

test('a cycle is running, then open for looking back, then ended; closing it early ends it', () => {
  const now = MONDAY + 9 * 3_600_000;
  const cycle = buildCycleRecord({ classId: 'class-a', teacherEmail: 't@example.test', number: 1, settings: defaultCycleSettings(), now });
  assert.equal(cycleState(cycle, now), GOAL_CYCLE_STATE.RUNNING);
  assert.equal(cycleState(cycle, cycle.endsAt - 3 * DAY - 1), GOAL_CYCLE_STATE.RUNNING);
  assert.equal(cycleState(cycle, cycle.endsAt - 3 * DAY), GOAL_CYCLE_STATE.LOOKING_BACK);
  assert.equal(cycleState(cycle, cycle.endsAt - 1), GOAL_CYCLE_STATE.LOOKING_BACK);
  assert.equal(cycleState(cycle, cycle.endsAt), GOAL_CYCLE_STATE.ENDED);
  assert.equal(cycleState({ ...cycle, status: 'closed', closedAt: now + DAY }, now + DAY), GOAL_CYCLE_STATE.ENDED);
  // With looking back opening on the last day only.
  const late = { ...cycle, settings: { ...cycle.settings, reflectionOpensDaysBefore: 0 } };
  assert.equal(cycleState(late, cycle.endsAt - 1), GOAL_CYCLE_STATE.RUNNING);
});

test('what a student is sent of a cycle never names the teacher', () => {
  const now = MONDAY;
  const cycle = buildCycleRecord({ classId: 'class-a', teacherEmail: 't@example.test', number: 1, settings: defaultCycleSettings(), now });
  const sent = publicCycle({ id: 'c1', cycle, now });
  assert.deepEqual(sent, {
    id: 'c1',
    number: 1,
    startsAt: cycle.startsAt,
    endsAt: cycle.endsAt,
    state: GOAL_CYCLE_STATE.RUNNING,
    kinds: ['skill', 'onTime', 'pathWeeks'],
    studentMayChangeAlone: false,
  });
  assert.equal(JSON.stringify(sent).includes('example.test'), false);
});
