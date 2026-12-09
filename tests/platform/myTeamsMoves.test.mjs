// A student's next steps, the realistic what-if and the sandbox (owner
// 2026-12-04, docs/plans/2026-12-04-student-teams-gradebook-next.md).
//
//   functions/shared/myTeamsMoves.mjs    the steps: gathered by the work that
//                                        moves the grades, measured, ordered
//   functions/shared/myTeamsGrades.mjs   what each grade can still reach, the
//                                        what-if for a piece of work, the sandbox
//   functions/lib/myTeamsGrades.js       what the callable passes on
//
// Synthetic students and grades throughout.
import assert from 'node:assert/strict';
import test from 'node:test';
import { createRequire } from 'node:module';

import * as model from '../../functions/shared/myTeamsGrades.mjs';
import {
  planTeamsMoves, teamsMoveEffort, teamsMoveKey, TEAMS_GOALS, TEAMS_MOVE_EFFORT, TEAMS_MOVE_KINDS, TEAMS_MOVE_LIMIT, TEAMS_MOVE_PATHS,
} from '../../functions/shared/myTeamsMoves.mjs';
import { TEAMS_COPY_VERSION } from '../../functions/shared/teamsGradebookCopy.mjs';
import * as recoveryPolicy from '../../functions/shared/recoveryPolicy.mjs';
import * as testCyclePolicy from '../../functions/shared/testCyclePolicy.mjs';

const require = createRequire(import.meta.url);
const lib = require('../../functions/lib/myTeamsGrades.js');

const CLASS = 'alg1p1';
const SECTION = '15001/05';
const NOW = Date.parse('2026-12-03T18:00:00Z');
const ADA = { studentId: 'u-ada', sisStudentId: '150001', createdAt: '2026-08-13T14:00:00Z' };

const column = (id, name, extra = {}) => ({ id, name, category: 'Test', markingPeriod: 'MP3', assignedDate: '2026-11-10', dueDate: '2026-11-10', count: 1, max: 100, source: 'teams', lessonKey: '', ...extra });
const lesson = (key, name, grades = {}, extra = {}) => ({
  key, classId: CLASS, name, category: 'Daily', assignedDate: '2026-11-10', dueDate: '2026-11-12', closed: true, countedWeight: 1,
  rows: Object.entries(grades).map(([studentId, grade]) => ({ studentId, sisStudentId: ADA.sisStudentId, grade })),
  withheld: [], excused: [], unresolved: [], ...extra,
});
const rule = (extra = {}) => ({ options: [{ assignmentId: 'mu1', section: '', title: 'Unit 3 make-up' }], need: 1, cap: 70, effect: 'raise', at: '2026-12-03T00:00:00Z', by: 'teacher@example.org', ...extra });

const WARMUP = `${CLASS}__a1__warmup`;
const PRACTICE = `${CLASS}__a1__practice`;
const DOL = `${CLASS}__a2__dol`;
const MAKEUP = `${CLASS}__mu1`;
const key = (id) => `teams|${SECTION}|${id}`;
const WORK = TEAMS_MOVE_KINDS.WORK;
const MU_MOVE = teamsMoveKey(WORK, { assignmentId: 'mu1' });
const PRACTICE_MOVE = teamsMoveKey(WORK, { assignmentId: 'a1', section: 'practice' });
const DOL_MOVE = teamsMoveKey(WORK, { assignmentId: 'a2', section: 'dol' });
const RECOVERY_MOVE = teamsMoveKey(TEAMS_MOVE_KINDS.RECOVERY, { assignmentId: 'a1', section: 'warmup' });

// Ada in TEAMS: Homework 80 and Warm-Up 50 (Daily, 65), two paper tests 40 and
// 50 (Test, 45): 0.6 × 65 + 0.4 × 45 = 57.
// Still open: Lesson 1 Practice (due 12-05) and Lesson 2 DOL (due 12-04).
// One make-up, "Unit 3 make-up" (due 12-10), raises BOTH paper tests to 70 at most.
const columnsOf = () => [
  column('HW', 'Homework', { category: 'Daily' }),
  column('T1', 'Paper test 1'),
  column('T2', 'Paper test 2'),
  column('WU', 'Lesson 1 - Warm-Up', { category: 'Daily', source: 'created', lessonKey: WARMUP }),
];
const copyOf = ({ grades = { HW: 80, T1: 40, T2: 50, WU: 50 }, average = 57, columns = columnsOf() } = {}) => ({
  version: TEAMS_COPY_VERSION, sectionRef: SECTION, readAt: '2026-12-03T12:00:00.000Z', markingPeriod: 'MP3', averagesRead: true, columns,
  students: [{ sis: ADA.sisStudentId, average, grades }],
});
const targetsOf = ({ makeup = lesson(MAKEUP, 'Unit 3 make-up', {}, { closed: false, dueDate: '2026-12-10', category: 'Test' }) } = {}) => [
  lesson(WARMUP, 'Lesson 1 - Warm-Up', { 'u-ada': 50 }),
  lesson(PRACTICE, 'Lesson 1 - Practice', {}, { closed: false, dueDate: '2026-12-05' }),
  lesson(DOL, 'Lesson 2 - DOL', {}, { closed: false, dueDate: '2026-12-04' }),
  makeup,
];
const stateOf = (extra = {}) => ({
  sections: [{ sectionRef: SECTION, label: '' }],
  matchesReviewedAt: '2026-12-01T00:00:00Z',
  columnMap: { [`${WARMUP}@${SECTION}`]: 'WU' },
  makeupRules: { [`${SECTION}|T1`]: rule(), [`${SECTION}|T2`]: rule() },
  // The make-up stays in MathMaster: it is not a TEAMS grade of its own.
  routes: { [MAKEUP]: { post: 'none', at: '', by: '' } },
  ...extra,
});
const CAPS = { a1: { retest: null, recovery: { warmup: 85, dol: 90 } } };
const card = ({ classState = stateOf(), targets = targetsOf(), copy = copyOf(), options = {} } = {}) => {
  const plan = model.planMyTeamsGrades({ student: ADA, classId: CLASS, className: 'Algebra 1', classState, copies: [{ sectionRef: SECTION, copy }], targets, now: NOW });
  return plan.finish(CAPS, options).classes[0];
};
const moveOf = (answer, moveKey) => answer.moves.find((move) => move.key === moveKey);
const near = (actual, expected, message) => assert.ok(Math.abs(actual - expected) < 1e-9, `${message || ''} expected ${expected}, got ${actual}`);

/* ───────────── a step is a piece of work ───────────── */

test('one make-up that raises two grades is ONE step, and its gain moves both grades together', () => {
  const answer = card();
  const makeup = moveOf(answer, MU_MOVE);
  assert.deepEqual(makeup.raises, [
    { key: key('T1'), name: 'Paper test 1', from: 40, to: 70, max: 100 },
    { key: key('T2'), name: 'Paper test 2', from: 50, to: 70, max: 100 },
  ]);
  assert.deepEqual(makeup.open, { assignmentId: 'mu1', section: null, kind: WORK });
  assert.equal(makeup.label, 'Unit 3 make-up');
  assert.equal(makeup.cap, 70, 'the cap is said on the step');
  assert.equal(makeup.closes, '2026-12-10', 'the make-up\'s own closing date');
  // Nothing more done: Daily 130/400, Test 90/200 → 19.5 + 18 = 37.5.
  // With the make-up: Test 140/200 → 19.5 + 28 = 47.5.
  near(makeup.gain, 10);
  // Never the two grades' gains added up from a list of single grades.
  assert.equal(answer.moves.filter((move) => move.open.assignmentId === 'mu1').length, 1);
});

test('every step: what it opens, what it raises, how long it takes and when it closes', () => {
  const answer = card();
  assert.deepEqual(answer.moves.map((move) => move.key).sort(), [DOL_MOVE, MU_MOVE, PRACTICE_MOVE, RECOVERY_MOVE].sort());
  for (const move of answer.moves) {
    // `due` (2026-12-08): the work's own due date, beside `closes` (the last
    // day it counts, later than `due` only when late work is accepted). A
    // family message says the due date (familyOutreach.mjs stepWhen); the
    // student's card still shows `closes`.
    assert.deepEqual(Object.keys(move), ['key', 'kind', 'label', 'open', 'raises', 'cap', 'gain', 'closes', 'due', 'effort', 'unlocks', 'unlockGain']);
  }
  // With no late window, the due date is the day it closes; a second try has neither.
  assert.deepEqual(answer.moves.map((move) => move.due), answer.moves.map((move) => move.closes));
  const practice = moveOf(answer, PRACTICE_MOVE);
  assert.deepEqual([practice.kind, practice.label, practice.closes, practice.effort, practice.cap], [WORK, 'Lesson 1 - Practice', '2026-12-05', TEAMS_MOVE_EFFORT.MEDIUM, null]);
  near(practice.gain, 15, 'Daily 230/400 → 34.5 + 18 = 52.5, from 37.5');
  const dol = moveOf(answer, DOL_MOVE);
  assert.deepEqual([dol.label, dol.closes, dol.effort], ['Lesson 2 - DOL', '2026-12-04', TEAMS_MOVE_EFFORT.SHORT]);
  const recovery = moveOf(answer, RECOVERY_MOVE);
  assert.deepEqual([recovery.kind, recovery.label, recovery.closes, recovery.cap, recovery.effort], [TEAMS_MOVE_KINDS.RECOVERY, 'Warm-Up Recovery', null, 85, TEAMS_MOVE_EFFORT.MEDIUM]);
  assert.deepEqual(recovery.open, { assignmentId: 'a1', section: 'warmup', kind: TEAMS_MOVE_KINDS.RECOVERY });
  near(recovery.gain, 5.25, 'the Warm-Up 50 → 85, its Recovery cap');
});

test('Practice says which second tries it opens, and is ordered by what it opens too', () => {
  const answer = card();
  const practice = moveOf(answer, PRACTICE_MOVE);
  assert.deepEqual(practice.unlocks, [RECOVERY_MOVE]);
  near(practice.unlockGain, 5.25);
  // Another assignment's Practice opens nothing here.
  assert.deepEqual(moveOf(answer, DOL_MOVE).unlocks, []);
  // 15 for the DOL beats Practice's own 15 only on the closing date; with what
  // Practice opens (15 + 5.25) Practice comes first.
  assert.equal(answer.paths.impact[0], PRACTICE_MOVE);
});

test('the three paths: biggest boost, quickest, closing soon', () => {
  const answer = card();
  assert.deepEqual(Object.keys(answer.paths), [TEAMS_MOVE_PATHS.IMPACT, TEAMS_MOVE_PATHS.FAST, TEAMS_MOVE_PATHS.SOON]);
  assert.deepEqual(answer.paths.impact, [PRACTICE_MOVE, DOL_MOVE, MU_MOVE, RECOVERY_MOVE]);
  assert.deepEqual(answer.paths.fast, [DOL_MOVE, PRACTICE_MOVE, RECOVERY_MOVE, MU_MOVE]);
  assert.deepEqual(answer.paths.soon, [DOL_MOVE, PRACTICE_MOVE, MU_MOVE, RECOVERY_MOVE]);
  // Every path lists the same steps.
  for (const path of Object.values(answer.paths)) assert.deepEqual([...path].sort(), answer.moves.map((move) => move.key).sort());
});

/* ───────────── ties ───────────── */

const reach = (itemKey, extra = {}) => ({ itemKey, name: itemKey, floor: 0, ceiling: 100, max: 100, kind: WORK, work: { assignmentId: itemKey, section: 'classwork' }, label: itemKey, closes: null, cap: null, category: 'Daily', ...extra });
// Every grade counts the same: the average is the mean of the scores handed in.
const meanOf = (fixed = []) => (scores) => {
  const all = [...fixed, ...scores.values()];
  return all.length ? all.reduce((sum, value) => sum + value, 0) / all.length : null;
};

test('a tie on gain goes to the step that closes sooner, then the one that opens more', () => {
  const plan = planTeamsMoves({ reaches: [reach('later', { closes: '2026-12-12' }), reach('sooner', { closes: '2026-12-05' }), reach('never')], averageWith: meanOf() });
  assert.deepEqual(plan.paths.impact.map((moveKey) => moveKey.split('|')[1]), ['sooner', 'later', 'never'], 'no closing date sorts last');
  // Same gain, same date: the Practice that opens a Recovery first.
  const opening = planTeamsMoves({
    reaches: [
      reach('plain', { closes: '2026-12-05', work: { assignmentId: 'plain', section: 'practice' } }),
      reach('opener', { closes: '2026-12-05', work: { assignmentId: 'z-lesson', section: 'practice' } }),
      // (A Recovery that can add almost nothing, so the tie on gain holds.)
      reach('second-try', { kind: TEAMS_MOVE_KINDS.RECOVERY, work: { assignmentId: 'z-lesson', section: 'dol' }, floor: 99.99, ceiling: 100 }),
    ],
    averageWith: meanOf(),
  });
  assert.equal(opening.paths.impact[0], teamsMoveKey(WORK, { assignmentId: 'z-lesson', section: 'practice' }), 'not the first by name');
  // On the quickest path the tie on time goes to the bigger gain.
  const quick = planTeamsMoves({ reaches: [reach('small', { ceiling: 40, work: { assignmentId: 'small', section: 'dol' } }), reach('big', { work: { assignmentId: 'big', section: 'dol' } })], averageWith: meanOf() });
  assert.deepEqual(quick.paths.fast.map((moveKey) => moveKey.split('|')[1]), ['big', 'small']);
});

test('how long a step takes is read from the kind of work', () => {
  const effort = (kind, section, category = 'Daily') => teamsMoveEffort({ kind, work: { section }, category });
  assert.deepEqual([effort(WORK, 'warmup'), effort(WORK, 'dol')], [TEAMS_MOVE_EFFORT.SHORT, TEAMS_MOVE_EFFORT.SHORT]);
  assert.deepEqual([effort(WORK, 'practice'), effort(TEAMS_MOVE_KINDS.RECOVERY, 'dol')], [TEAMS_MOVE_EFFORT.MEDIUM, TEAMS_MOVE_EFFORT.MEDIUM]);
  assert.deepEqual([effort(WORK, 'classwork'), effort(WORK, ''), effort(TEAMS_MOVE_KINDS.RETEST, ''), effort(WORK, 'dol', 'Test')], Array(4).fill(TEAMS_MOVE_EFFORT.LONG));
});

test('a step that can add nothing is not a step, and the list is bounded', () => {
  const none = planTeamsMoves({ reaches: [reach('flat', { floor: 100 }), reach('tiny', { floor: 99.99 })], averageWith: meanOf([50, 50, 50, 50, 50, 50, 50, 50]) });
  assert.deepEqual(none.moves, []);
  const many = planTeamsMoves({ reaches: Array.from({ length: 20 }, (_, index) => reach(`w${String(index).padStart(2, '0')}`, { floor: 90, ceiling: 100 - index * 0.4 })), averageWith: meanOf() });
  // (A student at 90 has no goal, so no goal names a step beyond the twelve.)
  assert.deepEqual(many.goals, []);
  assert.equal(many.moves.length, TEAMS_MOVE_LIMIT);
  assert.equal(many.paths.impact[0], teamsMoveKey(WORK, { assignmentId: 'w00', section: 'classwork' }), 'the biggest are the ones kept');
  for (const path of Object.values(many.paths)) assert.equal(path.length, TEAMS_MOVE_LIMIT);
});

/* ───────────── what is possible ───────────── */

test('the best the student can still reach, and where they land with nothing more done', () => {
  const answer = card();
  assert.deepEqual(answer.projected.value, 57);
  // Every step taken: Daily (80 + 85 + 100 + 100)/400, Test 140/200 → 54.75 + 28 = 82.75.
  assert.deepEqual(answer.possible, { shown: true, best: 83, ifNothing: 38, askTeacher: 0 });
  // Missing work only the teacher can accept (a teacher's own assignment, past
  // due, that a classmate has a grade for) is not in "best": it is counted apart.
  const paper = copyOf({ columns: [...columnsOf(), column('NB', 'Notebook check', { category: 'Daily' })] });
  paper.students.push({ sis: '150002', average: 90, grades: { NB: 90 } });
  const withPaper = card({ copy: paper });
  assert.equal(withPaper.items.find((item) => item.name === 'Notebook check').status, model.MY_TEAMS_STATUS.MISSING);
  // Best: Daily (80 + 85 + 100 + 100 + 0)/500, Test 140/200 → 43.8 + 28 = 71.8.
  assert.deepEqual(withPaper.possible, { shown: true, best: 72, ifNothing: 34, askTeacher: 1 });
  assert.equal(withPaper.moves.some((move) => move.raises.some((raise) => raise.name === 'Notebook check')), false, 'and it is no step');
  // No estimate, no steps: TEAMS's average is not the one these sums give.
  const disagrees = card({ copy: copyOf({ average: 71 }) });
  assert.deepEqual(disagrees.possible, { shown: false, best: null, ifNothing: null, askTeacher: 0 });
  assert.deepEqual([disagrees.moves, disagrees.goals], [[], []]);
  assert.deepEqual(disagrees.paths, { impact: [], fast: [], soon: [] });
});

test('goals: the fewest steps, biggest first, to the next averages up; never promised when out of reach', () => {
  const answer = card();
  assert.deepEqual(TEAMS_GOALS, [70, 80, 90]);
  assert.deepEqual(answer.goals, [
    // Practice 52.5, + DOL 67.5 (68, not 70 yet), + the make-up 77.5.
    { target: 70, reachable: true, steps: [PRACTICE_MOVE, DOL_MOVE, MU_MOVE], withOther: 0, reaches: 78 },
    { target: 80, reachable: true, steps: [PRACTICE_MOVE, DOL_MOVE, MU_MOVE, RECOVERY_MOVE], withOther: 0, reaches: 83 },
  ]);
  // With the make-up closed and not done, 80 cannot be reached: said, with the most that can be.
  const shut = card({ targets: targetsOf({ makeup: lesson(MAKEUP, 'Unit 3 make-up', {}, { category: 'Test', unresolved: [{ ...ADA, reason: model.NO_GRADE_REASON }] }) }) });
  assert.deepEqual(shut.goals, [
    { target: 70, reachable: true, steps: [PRACTICE_MOVE, DOL_MOVE, RECOVERY_MOVE], withOther: 0, reaches: 73 },
    { target: 80, reachable: false, steps: [], withOther: 0, reaches: 73 },
  ]);
  // A student already at 90 or above has no goal to list.
  const high = card({ copy: copyOf({ grades: { HW: 95, T1: 92, T2: 94, WU: 91 }, average: 93 }) });
  assert.deepEqual(high.goals, []);
});

test('a grade already at its ceiling still counts in every average', () => {
  // One Daily grade of 50 and one open lesson. Finishing the lesson at 100
  // must not make the estimates fall: (50 + 100) / 2 either way.
  const plan = (soFar) => planTeamsMoves({ reaches: [reach('open', { floor: soFar })], averageWith: meanOf([50]) });
  assert.deepEqual([plan(99).ifNothing, plan(99).best], [74.5, 75]);
  assert.deepEqual([plan(100).ifNothing, plan(100).best], [75, 75], 'finished at full marks: still in the sums');
  assert.deepEqual(plan(100).moves, [], 'and no longer a step');
  // On the card: the open Practice done so far at 100.
  const done = card({ targets: targetsOf().map((target) => (target.key === PRACTICE ? { ...target, rows: [{ ...ADA, grade: 100 }] } : target)) });
  // Daily (80 + 50 + 100 + 0)/400 → 34.5 + 18 = 52.5 with nothing more done.
  assert.equal(done.possible.ifNothing, 53);
  assert.equal(done.possible.best, 83, 'the same best as before the Practice was done');
  assert.equal(moveOf(done, PRACTICE_MOVE), undefined);
});

test('a goal never names a step the answer does not carry', () => {
  // One grade of 50 and 20 open lessons: 70 needs more than the 12 steps listed.
  const many = planTeamsMoves({ reaches: Array.from({ length: 20 }, (_, index) => reach(`w${String(index).padStart(2, '0')}`)), averageWith: meanOf([50]), projected: 50 });
  const listed = new Set(many.moves.map((move) => move.key));
  assert.ok(many.goals.length && many.goals.every((goal) => goal.reachable && goal.steps.length > TEAMS_MOVE_LIMIT));
  for (const goal of many.goals) assert.ok(goal.steps.every((step) => listed.has(step)), `every step to ${goal.target} is in the answer`);
  for (const path of Object.values(many.paths)) assert.deepEqual([...path].sort(), [...listed].sort(), 'and in every path');
});

test('a goal the teacher\'s own coming work can reach is not called out of reach', () => {
  // One Daily grade of 50 and one coming assignment of the teacher's own
  // (no MathMaster work): best is 75, so 70 can be reached, with that work.
  const coming = reach('paper', { kind: null, work: null });
  const plan = planTeamsMoves({ reaches: [coming], averageWith: meanOf([50]), projected: 50 });
  assert.equal(plan.best, 75);
  assert.deepEqual(plan.goals, [
    { target: 70, reachable: true, steps: [], withOther: 1, reaches: 75 },
    { target: 80, reachable: false, steps: [], withOther: 0, reaches: 75 },
  ]);
  // With a step as well: the steps first, and the teacher's work named beside them.
  const both = planTeamsMoves({ reaches: [coming, reach('lesson', { ceiling: 60 })], averageWith: meanOf([50]), projected: 50 });
  assert.deepEqual(both.goals[0], { target: 70, reachable: true, steps: [teamsMoveKey(WORK, { assignmentId: 'lesson', section: 'classwork' })], withOther: 1, reaches: 70 });
  // Missing work only the teacher can accept never makes a goal reachable.
  const ask = planTeamsMoves({ reaches: [reach('late', { kind: null, work: null, askTeacher: true })], averageWith: meanOf([50]), projected: 50 });
  assert.deepEqual(ask.goals.map((goal) => goal.reachable), [false, false]);
});

/* ───────────── the realistic what-if ───────────── */

test('a what-if for a piece of work moves every grade it raises, each held to its own range', () => {
  const ask = (percent) => card({ options: { whatIfMoves: { [MU_MOVE]: percent } } }).whatIf;
  // 95 on the make-up is 70 on both tests: 0.6 × 65 + 0.4 × 70 = 67.
  assert.deepEqual(ask(95), { average: 67, disclaimer: model.WHAT_IF_DISCLAIMER });
  assert.equal(ask(100).average, 67, 'never past the cap');
  assert.equal(ask(60).average, 63, '60 on both: 39 + 24');
  // 45 raises the 40 to 45 and leaves the 50 alone: a make-up never lowers a grade.
  assert.equal(ask(45).average, Math.round(39 + 0.4 * 47.5));
  // A score typed on one grade wins over the work's score for that grade.
  assert.equal(card({ options: { whatIfMoves: { [MU_MOVE]: 95 }, whatIfScores: { [key('T1')]: 50 } } }).whatIf.average, 63, '50 and 70: 39 + 24');
  // A step that is not the student's, or not a number, changes nothing.
  for (const whatIfMoves of [{ 'assignment|someone-else|': 100 }, { [MU_MOVE]: '95' }, {}]) {
    assert.equal(card({ options: { whatIfMoves } }).whatIf.average, null);
  }
});

test('a make-up that has closed without being done is not offered: no range, no step', () => {
  const closedNotDone = lesson(MAKEUP, 'Unit 3 make-up', {}, { category: 'Test', unresolved: [{ ...ADA, reason: model.NO_GRADE_REASON }] });
  const answer = card({ targets: targetsOf({ makeup: closedNotDone }) });
  const item = (name) => answer.items.find((entry) => entry.name === name);
  assert.equal(item('Paper test 1').whatIf, null);
  assert.equal(item('Paper test 2').whatIf, null);
  assert.equal(moveOf(answer, MU_MOVE), undefined);
  assert.equal(item('Paper test 1').makeup.assignmentId, 'mu1', 'the link to it is still shown');
  // Open again for this student alone (an extension): offered again.
  const extended = card({ targets: targetsOf({ makeup: { ...closedNotDone, unresolved: [], withheld: [{ ...ADA, reason: model.WITHHELD_REASONS.EXTENSION }] } }) });
  assert.deepEqual(extended.items.find((entry) => entry.name === 'Paper test 1').whatIf, { min: 40, max: 70 });
});

test('a make-up that also counts in TEAMS on its own is still one step: its own grade and the grades it raises', () => {
  const answer = card({ classState: stateOf({ routes: {} }) });
  const makeup = moveOf(answer, MU_MOVE);
  assert.deepEqual(makeup.raises.map((raise) => [raise.name, raise.from, raise.to]), [['Paper test 1', 40, 70], ['Paper test 2', 50, 70], ['Unit 3 make-up', 0, 100]]);
  assert.equal(makeup.label, 'Unit 3 make-up');
  // One score for the work: 80 is 70 on each test and 80 on the make-up itself.
  // Daily 65, Test (70 + 70 + 80)/300 → 39 + 29.33.
  assert.equal(card({ classState: stateOf({ routes: {} }), options: { whatIfMoves: { [MU_MOVE]: 80 } } }).whatIf.average, 68);
});

test('a make-up that another rule raised counts at the score it had: rules do not chain on the card either', () => {
  // The stored make-up: the student earned 20, and a rule on the make-up itself raised it to 70.
  const raised = { ...lesson(MAKEUP, 'Unit 3 make-up', {}, { category: 'Test' }), rows: [{ ...ADA, grade: 70, makeup: { from: 20 } }] };
  const answer = card({ targets: targetsOf({ makeup: raised }) });
  // 20 raises neither the 40 nor the 50: the projection is TEAMS's own 57, as the sync would leave it.
  assert.equal(answer.projected.value, 57);
  // Had the make-up really earned 70, both tests would be 70: 0.6 × 65 + 0.4 × 70.
  const earned = { ...raised, rows: [{ ...ADA, grade: 70 }] };
  assert.equal(card({ targets: targetsOf({ makeup: earned }) }).projected.value, 67);
  // A row a rule made for a student who turned nothing in is no score at all.
  const missing = { ...raised, rows: [{ ...ADA, grade: 70, makeup: { from: 0, missing: true } }] };
  assert.equal(card({ targets: targetsOf({ makeup: missing }) }).projected.value, 57);
});

/* ───────────── never promise a grade the sync will not send (review of #686, 2026-12-04) ───────────── */

const T1_KEY = key('T1');
const T2_KEY = key('T2');
const LESSON3 = `${CLASS}__a3`;
// Ada's grades as before, and a blank on one more TEAMS assignment that
// someone else has a grade on (so the blank is missing work).
const withBlank = (extra) => {
  const columns = [...columnsOf(), extra];
  return {
    ...copyOf({ columns }),
    students: [
      { sis: ADA.sisStudentId, average: 57, grades: { HW: 80, T1: 40, T2: 50, WU: 50 } },
      { sis: '150002', average: 90, grades: { HW: 90, T1: 90, T2: 90, WU: 90, [extra.id]: 90 } },
    ],
  };
};
const raisedKeys = (answer) => (moveOf(answer, MU_MOVE)?.raises || []).map((raise) => raise.key).sort();

test('finding 1: a blank on a TEAMS assignment the teacher made is no step, whatever its rule', () => {
  const copy = withBlank(column('T3', 'Paper test 3'));
  for (const effect of ['raise', 'link']) {
    const classState = stateOf({ makeupRules: { ...stateOf().makeupRules, [`${SECTION}|T3`]: rule({ effect }) } });
    const answer = card({ classState, copy });
    const blank = answer.items.find((item) => item.name === 'Paper test 3');
    assert.equal(blank.status, model.MY_TEAMS_STATUS.MISSING);
    assert.equal(blank.makeup?.assignmentId, 'mu1', `${effect}: the link is still shown`);
    // The sync never fills a blank there, so the make-up's step raises only the two paper tests.
    assert.deepEqual(raisedKeys(answer), [T1_KEY, T2_KEY], effect);
    assert.equal(answer.possible.askTeacher, 1, `${effect}: it is the teacher's to accept`);
    // The work's what-if never reaches it: 95 on the make-up gives what it gives without the rule.
    const without = card({ copy, options: { whatIfMoves: { [MU_MOVE]: 95 } } }).whatIf.average;
    assert.equal(card({ classState, copy, options: { whatIfMoves: { [MU_MOVE]: 95 } } }).whatIf.average, without, effect);
    assert.equal(answer.possible.best, card({ copy }).possible.best, `${effect}: "best" does not count it`);
  }
});

test('finding 1: a lesson "Not sent", a "Link only" rule and #Count 0 give no step; a counted lesson\'s missing grade does, up to the cap', () => {
  const blankLesson = column('L3', 'Lesson 3', { category: 'Test', source: 'created', lessonKey: LESSON3 });
  const copy = withBlank(blankLesson);
  const missing = lesson(LESSON3, 'Lesson 3', {}, { category: 'Test', unresolved: [{ ...ADA, reason: model.NO_GRADE_REASON }] });
  const targets = [...targetsOf(), missing];
  const base = { columnMap: { ...stateOf().columnMap, [`${LESSON3}@${SECTION}`]: 'L3' } };
  const withRule = (extra = {}, ruleExtra = {}) => stateOf({ ...base, makeupRules: { ...stateOf().makeupRules, [`${SECTION}|L3`]: rule(ruleExtra) }, ...extra });
  const L3_KEY = key('L3');
  // Counted: nothing turned in counts as 0, and the make-up raises it, up to the cap.
  const counted = card({ classState: withRule(), targets, copy });
  assert.deepEqual(raisedKeys(counted), [L3_KEY, T1_KEY, T2_KEY].sort());
  assert.equal(moveOf(counted, MU_MOVE).raises.find((raise) => raise.key === L3_KEY).to, 70);
  // "Link only": no raise.
  assert.deepEqual(raisedKeys(card({ classState: withRule({}, { effect: 'link' }), targets, copy })), [T1_KEY, T2_KEY]);
  // "Not sent": the sync sends nothing for it.
  const notSent = withRule({ routes: { ...stateOf().routes, [LESSON3]: { post: 'none', at: '', by: '' } } });
  const answer = card({ classState: notSent, targets, copy });
  assert.deepEqual(raisedKeys(answer), [T1_KEY, T2_KEY]);
  assert.equal(answer.possible.askTeacher, 1);
  // #Count 0: it never counts in the average, so it is no step either.
  const zeroCopy = withBlank({ ...blankLesson, count: 0 });
  const zero = withRule({ routes: { ...stateOf().routes, [LESSON3]: { post: 'zero', at: '', by: '' } } });
  assert.deepEqual(raisedKeys(card({ classState: zero, targets, copy: zeroCopy })), [T1_KEY, T2_KEY]);
});

test('finding 2: a closed make-up under integrity review is shut: no range, no step', () => {
  const underReview = lesson(MAKEUP, 'Unit 3 make-up', {}, { category: 'Test', rows: [{ ...ADA, grade: 95, holdRaise: true }] });
  const answer = card({ targets: targetsOf({ makeup: underReview }) });
  assert.equal(moveOf(answer, MU_MOVE), undefined);
  assert.equal(answer.items.find((item) => item.name === 'Paper test 1').whatIf, null);
  // Nothing is raised yet, either: the review holds it.
  assert.equal(answer.projected.value, 57);
});

test('finding 3: work past its due date is not open, whatever a stale `closed` flag says', () => {
  // Published as open, but due 12-01 and today is 12-03.
  const stale = { closed: false, dueDate: '2026-12-01' };
  const targets = targetsOf().map((target) => (target.key === PRACTICE ? { ...target, ...stale } : target));
  const answer = card({ targets });
  assert.equal(moveOf(answer, PRACTICE_MOVE), undefined);
  const practice = answer.items.find((item) => item.name === 'Lesson 1 - Practice');
  assert.equal(practice?.whatIf ?? null, null);
  // Due today is still open.
  const today = card({ targets: targetsOf().map((target) => (target.key === PRACTICE ? { ...target, dueDate: '2026-12-03' } : target)) });
  assert.ok(moveOf(today, PRACTICE_MOVE));
  // A make-up past its due date is shut the same way.
  const lateMakeup = lesson(MAKEUP, 'Unit 3 make-up', {}, { category: 'Test', ...stale });
  assert.equal(moveOf(card({ targets: targetsOf({ makeup: lateMakeup }) }), MU_MOVE), undefined);
});

test('a late window: work past its due date but inside its late window is still open, until its last day (owner 2026-12-04)', () => {
  // Due 12-01, late window to 12-05; today is 12-03.
  const late = { closed: false, dueDate: '2026-12-01', closesOn: '2026-12-05' };
  const answer = card({ targets: targetsOf().map((target) => (target.key === PRACTICE ? { ...target, ...late } : target)) });
  const practice = moveOf(answer, PRACTICE_MOVE);
  assert.ok(practice, 'still a step');
  assert.equal(practice.closes, '2026-12-05', 'closes on the last day work counts');
  // Its late window over too: not open.
  const over = { closed: false, dueDate: '2026-11-28', closesOn: '2026-12-02' };
  assert.equal(moveOf(card({ targets: targetsOf().map((target) => (target.key === PRACTICE ? { ...target, ...over } : target)) }), PRACTICE_MOVE), undefined);
  // A make-up in its late window is offered, and closes then.
  const makeup = lesson(MAKEUP, 'Unit 3 make-up', {}, { category: 'Test', ...late });
  assert.equal(moveOf(card({ targets: targetsOf({ makeup }) }), MU_MOVE).closes, '2026-12-05');
});

test('finding 4: a per-student reopen opens nothing; only an extension does', () => {
  const closedDol = (reason) => targetsOf().map((target) => (target.key === DOL ? { ...target, closed: true, dueDate: '2026-12-01', withheld: [{ ...ADA, reason }] } : target));
  const reopened = card({ targets: closedDol(model.WITHHELD_REASONS.REOPENED) });
  assert.equal(moveOf(reopened, DOL_MOVE), undefined);
  assert.equal(reopened.items.find((item) => item.name === 'Lesson 2 - DOL')?.status, model.MY_TEAMS_STATUS.NOT_COUNTED_YET);
  assert.ok(moveOf(card({ targets: closedDol(model.WITHHELD_REASONS.EXTENSION) }), DOL_MOVE));
  // A make-up reopened for the student is shut too.
  const makeup = lesson(MAKEUP, 'Unit 3 make-up', {}, { category: 'Test', withheld: [{ ...ADA, reason: model.WITHHELD_REASONS.REOPENED }] });
  assert.equal(moveOf(card({ targets: targetsOf({ makeup }) }), MU_MOVE), undefined);
});

/* ───────────── the sandbox ───────────── */

test('the sandbox takes any score on any grade that counts, and always says it is pretend', () => {
  const answer = card();
  assert.equal(answer.sandboxWarning, model.SANDBOX_WARNING);
  const range = (name) => answer.items.find((item) => item.name === name).sandbox;
  assert.deepEqual(range('Homework'), { min: 0, max: 100 }, 'a grade that cannot change any more');
  assert.deepEqual(range('Paper test 1'), { min: 0, max: 100 }, 'past its cap');
  // "If I had scored 100 on that test": 0.6 × 65 + 0.4 × 75 = 69. Held to what
  // can still be earned (70) it is 63, and the answer says both.
  const pretend = card({ options: { whatIfScores: { [key('T1')]: 100 }, sandbox: true } }).whatIf;
  assert.deepEqual(pretend, { sandbox: true, average: 69, realistic: 63, disclaimer: model.SANDBOX_DISCLAIMER });
  // Without the sandbox the same typed score is the realistic one.
  assert.deepEqual(card({ options: { whatIfScores: { [key('T1')]: 100 } } }).whatIf, { average: 63, disclaimer: model.WHAT_IF_DISCLAIMER });
  // A grade with no realistic range: the sandbox answers, and "realistic" is none.
  assert.deepEqual(card({ options: { whatIfScores: { [key('HW')]: 100 }, sandbox: true } }).whatIf, { sandbox: true, average: 63, realistic: null, disclaimer: model.SANDBOX_DISCLAIMER });
  assert.equal(card({ options: { whatIfScores: { [key('HW')]: 100 } } }).whatIf.average, null, 'not outside the sandbox');
  // Held to 0 and to what the assignment is out of.
  assert.equal(card({ options: { whatIfScores: { [key('HW')]: 900 }, sandbox: true } }).whatIf.average, 63);
  assert.equal(card({ options: { whatIfScores: { [key('HW')]: -5 }, sandbox: true } }).whatIf.average, Math.round(0.6 * 25 + 18));
});

test('the sandbox never offers a code the teacher typed, a grade that does not count, or anything when TEAMS disagrees', () => {
  const columns = [...columnsOf(), column('EX', 'Field day', { category: 'Daily' }), column('Z', 'Survey', { category: 'Daily', count: 0 })];
  const answer = card({ copy: copyOf({ columns, grades: { HW: 80, T1: 40, T2: 50, WU: 50, EX: 'EX', Z: 100 } }) });
  const range = (name) => answer.items.find((item) => item.name === name).sandbox;
  assert.deepEqual([range('Field day'), range('Survey')], [null, null]);
  assert.equal(card({ copy: copyOf({ columns, grades: { HW: 80, T1: 40, T2: 50, WU: 50, EX: 'EX', Z: 100 } }), options: { whatIfScores: { [key('EX')]: 100, [key('Z')]: 0 }, sandbox: true } }).whatIf.average, null);
  const disagrees = card({ copy: copyOf({ average: 71 }), options: { whatIfScores: { [key('HW')]: 100 }, sandbox: true } });
  assert.ok(disagrees.items.every((item) => item.sandbox === null));
  assert.equal(disagrees.whatIf.average, null);
});

/* ───────────── the callable ───────────── */

test('the callable passes a work score and the sandbox on only inside the student\'s own what-if', async () => {
  const seen = [];
  const original = model.planMyTeamsGrades;
  const modules = {
    model: { ...model, planMyTeamsGrades: (input) => { const plan = original(input); return { ...plan, finish: (caps, options) => { seen.push(options); return plan.finish(caps, options); } }; } },
    districtIds: { isMergedStudentRecord: () => false, effectiveDistrictStudentId: (record) => record.sisStudentId, isValidDistrictStudentId: () => true, districtStudentIdVariants: (sis) => [sis], sameDistrictStudentId: (a, b) => a === b },
    server: { parseTeamsGradebookCopy: (copy) => copy },
  };
  const doc = (data) => ({ exists: data !== undefined, data: () => data });
  const db = {
    collection: (name) => ({
      doc: (id) => ({ path: `${name}/${id}`, get: async () => doc(name === 'grades' ? { classId: CLASS, sisStudentId: ADA.sisStudentId, createdAt: ADA.createdAt } : name === 'teamsSyncClasses' ? stateOf() : { name: 'Algebra 1' }) }),
      where: () => ({ select: () => ({ limit: () => ({ get: async () => ({ docs: [] }) }) }), get: async () => ({ docs: targetsOf().map((target) => ({ data: () => ({ target }) })) }) }),
    }),
    getAll: async (...refs) => refs.filter((ref) => ref && ref.path).map((ref) => (ref.path.startsWith('copy/') ? doc({ copy: copyOf() }) : doc(undefined))),
  };
  const call = (data) => lib.getMyTeamsGrades({ db, studentId: ADA.studentId, data, now: NOW, cache: lib.createMyTeamsGradesCache(), modules: { ...modules, recoveryPolicy, testCyclePolicy }, copyDoc: () => ({ path: 'copy/one' }) });
  const plain = await call({});
  assert.equal(plain.classes[0].whatIf, undefined);
  assert.equal(plain.classes[0].moves.length > 0, true, 'a plain load carries the steps: no second call');
  const asked = await call({ whatIf: { classId: CLASS, moves: { [MU_MOVE]: 95 }, sandbox: true } });
  assert.deepEqual(seen.at(-1), { whatIfScores: {}, whatIfMoves: { [MU_MOVE]: 95 }, sandbox: true });
  assert.equal(asked.classes[0].whatIf.sandbox, true);
  // Anything that is not exactly `true` is the realistic what-if; another class's what-if is no what-if.
  await call({ whatIf: { classId: CLASS, scores: { [key('T1')]: 100 }, sandbox: 'yes', moves: [1] } });
  assert.deepEqual(seen.at(-1), { whatIfScores: { [key('T1')]: 100 }, whatIfMoves: {}, sandbox: false });
  await call({ whatIf: { classId: 'another', scores: { [key('T1')]: 100 }, sandbox: true } });
  assert.deepEqual(seen.at(-1), {});
});
