// THE KINDS OF GOAL A CYCLE OFFERS, AND THE FIGURE OF EACH (functions/shared/goalKinds.mjs).
//
// Pure. Holds:
//   - a choice is checked against the kinds its cycle offers; a kind the teacher left off is refused;
//   - each figure is counted from records handed in, and says where it came from (its source);
//   - work turned in on time: only work due inside the goal's days counts; excused work is left out; finished after the
//     due time is late; due but unfinished is not finished; work not yet due is not counted at all;
//   - weekly Path: only weeks that had a Path to do count, and only weeks inside the goal;
//   - a Test score: the first Test turned in after the goal was set, and only once its teacher has given it back;
//   - the result at the end: reached, not yet, or nothing to count (never "reached" on nothing);
//   - no word of cause: nothing here says the goal, or MathMaster, made anything happen.
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CYCLE_GOAL_KIND, CYCLE_GOAL_RESULT, FIGURE_SOURCE, GOAL_AIMS,
  buildCycleGoalRecord, cycleGoalResult, onTimeFigure, pathWeeksFigure, publicCycleGoal, testScoreFigure, validateCycleGoalChoice,
} from '../../functions/shared/goalKinds.mjs';

const DAY = 86_400_000;
const T0 = Date.UTC(2027, 0, 4, 15);
const PLAN = { when: 'feelStuck', will: 'askMyTeacher' };
const ALL = ['skill', 'onTime', 'pathWeeks', 'testScore'];

test('a choice of each kind is checked and kept small', () => {
  assert.deepEqual(validateCycleGoalChoice({ kind: 'skill', standard: ' A.3C ', target: 'oneLevel', plan: PLAN, extra: 1 }, { kinds: ALL }),
    { ok: true, choice: { kind: 'skill', standard: 'A.3C', target: 'oneLevel', plan: PLAN } });
  assert.deepEqual(validateCycleGoalChoice({ kind: 'onTime', aim: 'all', plan: PLAN }, { kinds: ALL }),
    { ok: true, choice: { kind: 'onTime', aim: 'all', plan: PLAN } });
  assert.deepEqual(validateCycleGoalChoice({ kind: 'pathWeeks', aim: 'allButOne', plan: PLAN }, { kinds: ALL }),
    { ok: true, choice: { kind: 'pathWeeks', aim: 'allButOne', plan: PLAN } });
  assert.deepEqual(validateCycleGoalChoice({ kind: 'testScore', aim: 80, plan: PLAN }, { kinds: ALL }),
    { ok: true, choice: { kind: 'testScore', aim: 80, plan: PLAN } });
});

test('a kind the teacher left off, an aim nobody listed, or no plan is refused with a plain sentence', () => {
  const refused = [
    [{ kind: 'testScore', aim: 80, plan: PLAN }, ['skill', 'onTime']],
    [{ kind: 'rank', aim: 1, plan: PLAN }, ALL],
    [{ kind: 'testScore', aim: 85, plan: PLAN }, ALL],
    [{ kind: 'testScore', aim: '80', plan: PLAN }, ALL],
    [{ kind: 'onTime', aim: 'most', plan: PLAN }, ALL],
    [{ kind: 'pathWeeks', plan: PLAN }, ALL],
    [{ kind: 'skill', standard: 'A.3C', target: 'twoLevels', plan: PLAN }, ALL],
    [{ kind: 'skill', standard: '../x', target: 'oneLevel', plan: PLAN }, ALL],
    [{ kind: 'onTime', aim: 'all' }, ALL],
    [{ kind: 'onTime', aim: 'all', plan: { when: 'feelStuck', will: 'tryHarder' } }, ALL],
    [null, ALL],
  ];
  refused.forEach(([data, kinds]) => {
    const answer = validateCycleGoalChoice(data, { kinds });
    assert.equal(answer.ok, false, JSON.stringify(data));
    assert.ok(answer.message.length > 5, JSON.stringify(data));
  });
  assert.deepEqual(Object.keys(GOAL_AIMS).sort(), ['onTime', 'pathWeeks', 'testScore']);
});

test('work turned in on time: what was due in the goal\'s days, and how much of it was finished by its due time', () => {
  const work = [
    { assignmentId: 'a', dueAtMs: T0 + 2 * DAY, complete: true, finishedAtMs: T0 + DAY, excused: false },
    { assignmentId: 'b', dueAtMs: T0 + 3 * DAY, complete: true, finishedAtMs: T0 + 3 * DAY + 1, excused: false },
    { assignmentId: 'c', dueAtMs: T0 + 4 * DAY, complete: false, finishedAtMs: null, excused: false },
    { assignmentId: 'd', dueAtMs: T0 + 5 * DAY, complete: false, finishedAtMs: null, excused: true },
    // Due before the goal was set, and not due yet: neither counts.
    { assignmentId: 'e', dueAtMs: T0 - DAY, complete: false, finishedAtMs: null, excused: false },
    { assignmentId: 'f', dueAtMs: T0 + 9 * DAY, complete: false, finishedAtMs: null, excused: false },
    // No due time: cannot be on time or late.
    { assignmentId: 'g', dueAtMs: null, complete: true, finishedAtMs: T0 + DAY, excused: false },
  ];
  assert.deepEqual(onTimeFigure({ work, from: T0, to: T0 + 6 * DAY }), { kind: 'onTime', due: 3, onTime: 1, late: 1, notFinished: 1, source: FIGURE_SOURCE.onTime });
  // Finished exactly at the due time is on time.
  assert.equal(onTimeFigure({ work: [{ assignmentId: 'x', dueAtMs: T0 + DAY, complete: true, finishedAtMs: T0 + DAY }], from: T0, to: T0 + 2 * DAY }).onTime, 1);
  assert.deepEqual(onTimeFigure({ work: [], from: T0, to: T0 + DAY }), { kind: 'onTime', due: 0, onTime: 0, late: 0, notFinished: 0, source: FIGURE_SOURCE.onTime });
});

test('weekly Path: the weeks inside the goal that had a Path to do, and how many were finished', () => {
  const weeks = [
    { weekKey: '2026-12-28', required: 4, hit: true },
    { weekKey: '2027-01-04', required: 4, hit: true },
    { weekKey: '2027-01-11', required: 4, hit: false },
    { weekKey: '2027-01-18', required: 0, hit: false },
    { weekKey: '2027-01-25', required: 3, hit: true },
    { weekKey: '2027-02-01', required: 4, hit: true },
  ];
  assert.deepEqual(pathWeeksFigure({ weeks, fromWeek: '2027-01-04', toWeek: '2027-01-25' }), { kind: 'pathWeeks', weeks: 3, hit: 2, source: FIGURE_SOURCE.pathWeeks });
  assert.deepEqual(pathWeeksFigure({ weeks: [], fromWeek: '2027-01-04', toWeek: '2027-01-25' }), { kind: 'pathWeeks', weeks: 0, hit: 0, source: FIGURE_SOURCE.pathWeeks });
});

test('a Test score: the first Test turned in after the goal was set, only once it has been given back', () => {
  const tests = [
    { assignmentId: 'before', score: 95, submittedAt: T0 - DAY, releasedAt: T0 },
    { assignmentId: 'held', score: 40, submittedAt: T0 + DAY, releasedAt: null },
    { assignmentId: 'first', score: 82.4, submittedAt: T0 + 2 * DAY, releasedAt: T0 + 3 * DAY },
    { assignmentId: 'second', score: 99, submittedAt: T0 + 5 * DAY, releasedAt: T0 + 6 * DAY },
  ];
  // The held Test is the first turned in: until it is given back, there is nothing to show (and its score is not).
  const held = testScoreFigure({ tests, from: T0, to: T0 + 10 * DAY });
  assert.deepEqual(held, { kind: 'testScore', score: null, source: FIGURE_SOURCE.testScore });
  assert.equal(JSON.stringify(held).includes('40'), false);
  const released = testScoreFigure({ tests: tests.map((entry) => (entry.assignmentId === 'held' ? { ...entry, releasedAt: T0 + 4 * DAY } : entry)), from: T0, to: T0 + 10 * DAY });
  assert.deepEqual(released, { kind: 'testScore', score: 40, source: FIGURE_SOURCE.testScore });
  // With none held: the first turned in after the goal was set, whole numbers only.
  assert.equal(testScoreFigure({ tests: tests.filter((entry) => entry.assignmentId !== 'held'), from: T0, to: T0 + 10 * DAY }).score, 82);
  // A Test given back after the goal's days ended is not counted.
  assert.equal(testScoreFigure({ tests: tests.filter((entry) => entry.assignmentId === 'first'), from: T0, to: T0 + 2.5 * DAY }).score, null);
});

test('the result at the end: reached, not yet, or nothing to count', () => {
  const result = (kind, aim, figure) => cycleGoalResult({ kind, aim, figure });
  assert.equal(result('onTime', 'all', { due: 4, onTime: 4 }), CYCLE_GOAL_RESULT.REACHED);
  assert.equal(result('onTime', 'all', { due: 4, onTime: 3 }), CYCLE_GOAL_RESULT.NOT_YET);
  assert.equal(result('onTime', 'allButOne', { due: 4, onTime: 3 }), CYCLE_GOAL_RESULT.REACHED);
  assert.equal(result('onTime', 'allButOne', { due: 4, onTime: 2 }), CYCLE_GOAL_RESULT.NOT_YET);
  assert.equal(result('onTime', 'all', { due: 0, onTime: 0 }), CYCLE_GOAL_RESULT.NOTHING_TO_COUNT);
  // "All but one" of a single piece of work is not reached by doing none of it.
  assert.equal(result('onTime', 'allButOne', { due: 1, onTime: 0 }), CYCLE_GOAL_RESULT.NOT_YET);
  assert.equal(result('pathWeeks', 'all', { weeks: 3, hit: 3 }), CYCLE_GOAL_RESULT.REACHED);
  assert.equal(result('pathWeeks', 'allButOne', { weeks: 3, hit: 2 }), CYCLE_GOAL_RESULT.REACHED);
  assert.equal(result('pathWeeks', 'all', { weeks: 0, hit: 0 }), CYCLE_GOAL_RESULT.NOTHING_TO_COUNT);
  assert.equal(result('testScore', 80, { score: 80 }), CYCLE_GOAL_RESULT.REACHED);
  assert.equal(result('testScore', 80, { score: 79 }), CYCLE_GOAL_RESULT.NOT_YET);
  assert.equal(result('testScore', 80, { score: null }), CYCLE_GOAL_RESULT.NOTHING_TO_COUNT);
});

test('a goal record of a cycle: its cycle, its kind and aim, its plan; nothing typed', () => {
  const record = buildCycleGoalRecord({
    studentId: 's1', classId: 'c1', cycleId: 'c1__1', choice: { kind: 'onTime', aim: 'all', plan: PLAN },
    now: T0, endsAt: T0 + 28 * DAY, teacherEmails: ['T@Example.Test', null, 't@example.test'],
  });
  assert.deepEqual(record, {
    schemaVersion: 1, studentId: 's1', classId: 'c1', cycleId: 'c1__1', authorizedTeacherEmails: ['t@example.test'],
    kind: 'onTime', standard: null, start: null, target: null, aim: 'all', plan: PLAN,
    hasOwnWords: false, suggestedBy: 'student', startsAt: T0, endsAt: T0 + 28 * DAY,
    status: 'active', verdictWeek: null, finalFigure: null, endedBy: null, createdAt: T0, updatedAt: T0,
  });
  const skill = buildCycleGoalRecord({
    studentId: 's1', classId: 'c1', cycleId: 'c1__1', choice: { kind: 'skill', standard: 'A.3C', target: 'mastered', plan: PLAN },
    start: { status: 'Developing', estimate: 61 }, now: T0, endsAt: T0 + 28 * DAY, teacherEmails: [],
  });
  assert.equal(skill.standard, 'A.3C');
  assert.deepEqual(skill.start, { status: 'Developing', estimate: 61 });
  assert.equal(skill.target, 'mastered');
  assert.equal(skill.aim, null);
});

test('what a student is sent of a goal: the goal and its figure with its source, never who may read it', () => {
  const record = buildCycleGoalRecord({ studentId: 's1', classId: 'c1', cycleId: 'c1__1', choice: { kind: 'pathWeeks', aim: 'all', plan: PLAN }, now: T0, endsAt: T0 + 28 * DAY, teacherEmails: ['t@example.test'] });
  const figure = pathWeeksFigure({ weeks: [{ weekKey: '2027-01-04', required: 4, hit: true }], fromWeek: '2027-01-04', toWeek: '2027-01-04' });
  const sent = publicCycleGoal({ id: 'g1', goal: record, figure });
  assert.deepEqual(sent, {
    id: 'g1', cycleId: 'c1__1', kind: 'pathWeeks', aim: 'all', plan: PLAN, startsAt: T0, endsAt: T0 + 28 * DAY, status: 'active',
    figure: { kind: 'pathWeeks', weeks: 1, hit: 1, source: FIGURE_SOURCE.pathWeeks },
  });
  assert.equal(JSON.stringify(sent).includes('example.test'), false);
});

test('every source says where the figure comes from, and none claims a cause', () => {
  Object.values(CYCLE_GOAL_KIND).forEach((kind) => assert.ok(FIGURE_SOURCE[kind]?.startsWith('From '), kind));
  Object.values(FIGURE_SOURCE).forEach((sentence) => assert.doesNotMatch(sentence, /because|caused|thanks to|led to|made you|improved by/i));
});
