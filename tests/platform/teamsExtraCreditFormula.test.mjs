// HOW TEAMS COUNTS EXTRA CREDIT, AS MEASURED ON THE LIVE TEAMS (2026-12-06).
//
// The owner entered scores on one student's extra credit assignment and read
// TEAMS's average after each. Measured: an assignment with "Assignment for
// Extra Credit Only?" Y adds score x #Count to its category's EARNED points
// and nothing to its points possible; #Count 0 has no effect. The average is
// the usual Daily 60% / Test 40%, rounded to a whole number.
//
//   before:  Daily 630 / 1600 points, Test 25 / 100          TEAMS Avg 34
//   ordinary (N) Daily score 100, #Count 1                   36  (35.76)
//   extra credit, score 100, #Count 1                        37  (37.375)
//   extra credit, score 40,  #Count 1                        35  (35.125)
//   extra credit, score 40,  #Count 2                        37  (36.625)
//   extra credit, score 40,  #Count 0                        34  (no effect)
//   another class: extra credit at #Count 0, scores 17 / 17 / 10: three
//   students' averages (40, 11, 45) unchanged.
//
// NOT measured, and so not guessed: a category with extra credit and no
// points possible (the card's sums answer null: no estimate for that
// student), extra credit in the Test category (assumed the same rule), and
// the parent view.
//
// The numbers are the measurement's; every name and ID below is invented.
import assert from 'node:assert/strict';
import test from 'node:test';

import { planMyTeamsGrades, teamsAverageOf, MY_TEAMS_STATUS } from '../../functions/shared/myTeamsGrades.mjs';
import { TEAMS_COPY_VERSION } from '../../functions/shared/teamsGradebookCopy.mjs';

// 16 Daily assignments out of 100 that add up to 630, and one Test at 25.
const DAILY_SCORES = [100, 90, 80, 70, 60, 50, 40, 30, 20, 20, 20, 20, 10, 10, 10, 0];
const entry = (category, score, { count = 1, max = 100, extraCredit = false } = {}) => ({ category, score, count, max, ...(extraCredit ? { extraCredit: true } : {}) });
const BEFORE = [...DAILY_SCORES.map((score) => entry('Daily', score)), entry('Test', 25)];
const round = (value) => Math.round(Number(value.toFixed(6)));

const MEASURED = [
  // [what was entered, the entry added, TEAMS's Avg, the unrounded sum]
  ['ordinary, 100 x 1', entry('Daily', 100), 36, 35.76],
  ['extra credit, 100 x 1', entry('Daily', 100, { extraCredit: true }), 37, 37.375],
  ['extra credit, 40 x 1', entry('Daily', 40, { extraCredit: true }), 35, 35.125],
  ['extra credit, 40 x 2', entry('Daily', 40, { count: 2, extraCredit: true }), 37, 36.625],
  ['extra credit, 40 x 0', entry('Daily', 40, { count: 0, extraCredit: true }), 34, 33.625],
];

test('the measured points: before, ordinary, and four extra credit entries give TEAMS\'s own averages', () => {
  assert.equal(DAILY_SCORES.reduce((total, score) => total + score, 0), 630);
  assert.equal(teamsAverageOf(BEFORE), 33.625);
  assert.equal(round(teamsAverageOf(BEFORE)), 34);
  for (const [label, added, avg, raw] of MEASURED) {
    const sum = teamsAverageOf([...BEFORE, added]);
    // (35.76 is 35.7647..., as written down to two places.)
    assert.ok(Math.abs(sum - raw) < 0.005, `${label}: ${sum}`);
    assert.equal(round(sum), avg, label);
  }
});

test('the other class: extra credit at #Count 0 changes no student\'s average', () => {
  // Three invented students whose TEAMS averages were 40, 11 and 45.
  const students = [
    [[entry('Daily', 40)], 17, 40],
    [[entry('Daily', 10), entry('Daily', 12)], 17, 11],
    [[entry('Daily', 45), entry('Test', 45)], 10, 45],
  ];
  for (const [entries, bonus, avg] of students) {
    assert.equal(round(teamsAverageOf(entries)), avg);
    assert.equal(round(teamsAverageOf([...entries, entry('Daily', bonus, { count: 0, extraCredit: true })])), avg);
  }
});

test('extra credit in a category with no points possible is not guessed: no average', () => {
  assert.equal(teamsAverageOf([entry('Daily', 80), entry('Test', 20, { extraCredit: true })]), null);
  assert.equal(teamsAverageOf([entry('Daily', 30, { extraCredit: true })]), null);
  // ... but at #Count 0 it is no extra credit at all.
  assert.equal(teamsAverageOf([entry('Daily', 80), entry('Test', 20, { count: 0, extraCredit: true })]), 80);
  // Test-category extra credit beside ordinary Test points: the same rule (ASSUMED, not measured).
  assert.equal(teamsAverageOf([entry('Daily', 80), entry('Test', 60), entry('Test', 20, { extraCredit: true })]), 0.6 * 80 + 0.4 * 80);
});

// THROUGH THE STUDENT'S CARD (planMyTeamsGrades): the same five points, with
// TEAMS's own average beside them. The projection shows only when the sums
// give TEAMS's number, as for any class.
const CLASS = 'alg1-p7';
const SECTION = '15001/07';
const NOW = Date.parse('2026-12-06T17:00:00Z');
const ME = { studentId: 'u-kim', sisStudentId: '170001', createdAt: '2026-08-13T14:00:00Z' };
const OTHER = { studentId: 'u-lee', sisStudentId: '170002' };
const column = (id, category, extra = {}) => ({ id, name: `Assignment ${id}`, category, markingPeriod: '3', assignedDate: '2026-11-02', dueDate: '2026-11-03', count: 1, max: 100, source: 'teams', lessonKey: '', extraCredit: false, ...extra });
const BASE_COLUMNS = [...DAILY_SCORES.map((_, index) => column(`D${index}`, 'Daily')), column('T1', 'Test')];
const BASE_GRADES = { ...Object.fromEntries(DAILY_SCORES.map((score, index) => [`D${index}`, score])), T1: 25 };

const cardFor = ({ columns = [], grades = {}, average, others = [], targets = [], routes = {}, capabilities, whatIfScores = null }) => planMyTeamsGrades({
  student: ME, classId: CLASS, className: 'Algebra I', now: NOW,
  classState: {
    sections: [{ sectionRef: SECTION, label: '' }],
    matchesReviewedAt: '2026-11-01T00:00:00Z',
    routes,
    ...(capabilities !== undefined ? { capabilities } : {}),
  },
  copies: [{
    sectionRef: SECTION,
    copy: {
      version: TEAMS_COPY_VERSION, sectionRef: SECTION, readAt: '2026-12-06T00:00:00.000Z', markingPeriod: '3', averagesRead: true,
      columns: [...BASE_COLUMNS, ...columns],
      students: [{ sis: ME.sisStudentId, average, grades: { ...BASE_GRADES, ...grades } }, ...others],
    },
  }],
  targets,
}).finish({}, whatIfScores ? { whatIfScores } : {}).classes[0];

test('the card: each measured point, with TEAMS\'s average, shows the projection (the sums agree)', () => {
  assert.deepEqual([cardFor({ average: 34 }).projected.shown, cardFor({ average: 34 }).projected.value], [true, 34]);
  for (const [label, added, avg] of MEASURED) {
    const bonus = column('EC', 'Daily', { count: added.count, extraCredit: added.extraCredit === true });
    const answer = cardFor({ columns: [bonus], grades: { EC: added.score }, average: avg });
    assert.deepEqual([answer.projected.shown, answer.projected.value], [true, avg], label);
    const item = answer.items.find((entry) => entry.name === 'Assignment EC');
    assert.equal(item.extraCredit === true, added.extraCredit === true, label);
    assert.equal(item.impact, 0, `${label}: nothing to lose`);
  }
  // Read as ordinary, the extra credit 100 x 1 would be 36, not TEAMS's 37: no estimate is offered on a sum that disagrees.
  const misread = cardFor({ columns: [column('EC', 'Daily')], grades: { EC: 100 }, average: 37 });
  assert.equal(misread.projected.shown, false);
});

test('the card: a blank extra credit grade is never missing and never a 0', () => {
  const answer = cardFor({
    columns: [column('EC', 'Daily', { extraCredit: true })],
    average: 34,
    // Someone else has a grade on it, so ordinary work would be missing.
    others: [{ sis: OTHER.sisStudentId, average: 90, grades: { ...BASE_GRADES, EC: 90 } }],
  });
  const item = answer.items.find((entry) => entry.name === 'Assignment EC');
  assert.deepEqual([item.status, item.score, item.impact], [MY_TEAMS_STATUS.EXTRA_CREDIT, null, 0]);
  assert.deepEqual([answer.projected.shown, answer.projected.value], [true, 34], 'the estimate is not lowered by it');
});

test('the card: extra credit with no points possible in its category hides the estimate for that student only', () => {
  const testBonus = column('TB', 'Test', { extraCredit: true });
  // This student has no ordinary Test grade: Test is 0 possible, and extra credit earned in it.
  const alone = cardFor({ columns: [testBonus], grades: { T1: undefined, TB: 20 }, average: 39 });
  assert.equal(alone.projected.shown, false);
  assert.equal(alone.average, 39, 'TEAMS\'s own average is still shown');
  // The same class, a student with an ordinary Test grade beside it: shown.
  const beside = cardFor({ columns: [testBonus], grades: { TB: 20 }, average: 42 });
  // Daily 630 / 1600 = 39.375; Test (25 + 20) / 100 = 45; 0.6 x 39.375 + 0.4 x 45 = 41.625 -> 42.
  assert.deepEqual([beside.projected.shown, beside.projected.value], [true, 42]);
});

test('the card: open extra credit work can only help, with its gain from the formula, in next steps and the what-if', () => {
  const key = `${CLASS}__a-bonus__practice`;
  const target = {
    key, classId: CLASS, name: 'Bonus: Puzzle practice', category: 'Daily', assignedDate: '2026-12-01', dueDate: '2026-12-12', closed: false, countedWeight: 1,
    rows: [], withheld: [], excused: [], unresolved: [],
  };
  const routes = { [key]: { post: 'extra', at: '2026-12-01T00:00:00Z', by: 'teacher@example.org' } };
  const answer = cardFor({ average: 34, targets: [target], routes });
  const item = answer.items.find((entry) => entry.name === 'Bonus: Puzzle practice');
  assert.deepEqual([item.status, item.extraCredit, item.whatIf], [MY_TEAMS_STATUS.NOT_DUE_YET, true, { min: 0, max: 100 }]);
  assert.deepEqual([answer.projected.value, answer.possible.ifNothing], [34, 34], 'not done, it costs nothing');
  const move = answer.moves.find((entry) => entry.raises.some((raise) => raise.key === item.key));
  assert.equal(move.extraCredit, true);
  // 100 on it: Daily (630 + 100) / 1600 -> 37.375; from 33.625, a gain of 3.75.
  assert.ok(Math.abs(move.gain - 3.75) < 1e-9, String(move.gain));
  assert.equal(answer.possible.best, 37);
  // The realistic what-if holds the score to 0..Maximum Value.
  assert.equal(cardFor({ average: 34, targets: [target], routes, whatIfScores: { [item.key]: 150 } }).whatIf.average, 37);
  assert.equal(cardFor({ average: 34, targets: [target], routes, whatIfScores: { [item.key]: 40 } }).whatIf.average, 35);
  assert.equal(cardFor({ average: 34, targets: [target], routes, whatIfScores: { [item.key]: -20 } }).whatIf.average, 34, 'never below where it starts');
  // As ordinary (Counted) work, the same lesson left at 0 would lower the average.
  const ordinary = cardFor({ average: 34, targets: [target], routes: {} });
  assert.ok(ordinary.possible.ifNothing < 34);
  // A class whose stored writes are off: the route goes as Counted.
  assert.equal(cardFor({ average: 34, targets: [target], routes, capabilities: { extraCreditWrites: false } }).items.find((entry) => entry.name === 'Bonus: Puzzle practice').extraCredit, undefined);
});

// Review of #738 (Codex): a lesson matched to the teacher's own extra credit
// assignment at #Count 0, its final MathMaster grade not in TEAMS yet. The
// sync never changes a teacher's own #Count, so that grade will never count:
// the estimate must not add it (it once made 80 into 180).
test('the card: a pending grade on the teacher\'s own extra credit assignment at #Count 0 adds nothing', () => {
  const key = `${CLASS}__a-own-bonus`;
  const target = {
    key, classId: CLASS, name: 'Own bonus', category: 'Daily', assignedDate: '2026-11-02', dueDate: '2026-11-03', closed: true, countedWeight: 1,
    rows: [{ studentId: ME.studentId, sisStudentId: ME.sisStudentId, grade: 100 }], withheld: [], excused: [], unresolved: [],
  };
  const own = (source, count) => cardFor({ columns: [column('OB', 'Daily', { name: 'Own bonus', count, source, lessonKey: key, extraCredit: true })], average: 34, targets: [target] });
  const teachers = own('matched', 0);
  const item = teachers.items.find((entry) => entry.name === 'Own bonus');
  assert.equal(item.status, MY_TEAMS_STATUS.TURNED_IN_NOT_IN_TEAMS);
  assert.deepEqual([teachers.projected.value, teachers.possible.best], [34, 34], 'at #Count 0 it stays out');
  // The same grade on an assignment the sync made: #Count 1 on closure, so it counts (Daily 730 / 1600 -> 37).
  assert.equal(own('created', 0).projected.value, 37);
  // The teacher's own at #Count 1: it counts as TEAMS will count it.
  assert.equal(own('matched', 1).projected.value, 37);
});
