// MAKE-UP RULES, PHASE 3 (plan 2026-12-03; owner's ask of Dec 3): several
// options per rule — "any one", "any N", "all" — one make-up for several
// assignments, an option under review, and a confirmed zero on an option.
//
// The arithmetic is functions/shared/teamsMakeupRules.mjs; the publish and
// the student's card both call it. Synthetic students only.
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { executableSource } from './helpers/sourceContract.mjs';

import * as rules from '../../functions/shared/teamsMakeupRules.mjs';
import * as card from '../../functions/shared/myTeamsGrades.mjs';
import { answerAll } from './fixtures/teamsMakeupOneOptionScenarios.mjs';
import { normalizeMyTeamsGrades } from '../../src/platform/student/myTeamsGrades.js';
import { buildTeamsGradebook } from '../../src/platform/student/teamsGradebookModel.js';
import { buildTeamsNextSteps, realisticBoxes } from '../../src/platform/student/teamsNextStepsModel.js';

/* ───────────── backward compatible ───────────── */

// EVERY ONE-OPTION RULE BEHAVES EXACTLY AS BEFORE. The golden answers were
// made by the code on main before phase 3 (commit 1142d8b), from the same
// scenarios: the publish's targets, raises, record and report, and the
// student's whole card with its what-if and next steps.
//
// One field is stored in a new SHAPE, not with new answers: the record of
// which make-ups raised a lesson (makeupRaisedBy) is kept per student since
// the owner's "Track per student" (2026-12-05). The golden file holds the
// older list a lesson; with one option, every student on that lesson was
// raised by that one make-up, so the per-student record must name exactly
// the make-ups the old list named, and nothing else may differ.
const byLesson = (record = {}) => Object.fromEntries(Object.entries(record).map(([targetKey, value]) => [
  targetKey, [...new Set(Array.isArray(value) ? value : Object.values(value).flat())].sort(),
]));
const withRecordByLesson = (scenario) => ({ ...scenario, result: { ...scenario.result, makeupRaisedBy: byLesson(scenario.result.makeupRaisedBy) } });
// One field is NEW on a next step, with no answer changed: `due`, the work's
// own due date beside `closes` (2026-12-08, for the due date in a family
// message; myTeamsMoves.mjs). The golden file was made before it, so a step
// is compared without it, after checking it is a date no later than the day
// the step closes (or absent with it).
const withoutStepDue = (scenario) => ({
  ...scenario,
  answer: {
    ...scenario.answer,
    classes: (scenario.answer?.classes || []).map((entry) => ({
      ...entry,
      moves: (entry.moves || []).map(({ due, ...move }) => {
        assert.ok(due === null || (/^\d{4}-\d{2}-\d{2}$/.test(due) && move.closes && due <= move.closes), `card: ${scenario.name}: ${move.key} is due no later than it closes`);
        return move;
      }),
    })),
  },
});
// Two fields are NEW on a make-up that has closed for the student, with no
// answer changed: `closed: true` and `latePass` (2026-12-09, so the card says
// "is closed" and not "You can raise this grade"; myTeamsGrades.mjs,
// tests/platform/latePassWoven.test.mjs). The golden file was made before
// them, so a make-up is compared without them, after checking their shape:
// `closed` only ever true, and `latePass` a boolean only beside it.
const withoutClosedMakeup = (scenario) => ({
  ...scenario,
  answer: {
    ...scenario.answer,
    classes: (scenario.answer?.classes || []).map((entry) => ({
      ...entry,
      items: (entry.items || []).map((item) => {
        if (!item.makeup) return item;
        const { closed, latePass, ...makeup } = item.makeup;
        assert.ok(closed === undefined ? latePass === undefined : (closed === true && typeof latePass === 'boolean'), `card: ${scenario.name}: ${item.name}: a closed make-up says so, and whether a Late Pass may reopen it`);
        return { ...item, makeup };
      }),
    })),
  },
});
test('every one-option rule gives exactly the answers it gave before phase 3', () => {
  const golden = JSON.parse(readFileSync(new URL('./fixtures/teamsMakeupOneOptionGolden.json', import.meta.url), 'utf8'));
  const now = answerAll({ rules, card });
  assert.equal(now.publish.length, golden.publish.length);
  now.publish.forEach((scenario, index) => {
    // Every student the record names was raised (the record is per student).
    Object.entries(scenario.result.makeupRaisedBy).forEach(([targetKey, students]) => {
      assert.ok(!Array.isArray(students), `publish: ${scenario.name}: the record is per student`);
      Object.keys(students).forEach((studentId) => assert.ok(Number.isInteger(scenario.result.makeupRaised[targetKey]?.[studentId]), `publish: ${scenario.name}: ${studentId} has a raise`));
    });
    assert.deepEqual(withRecordByLesson(scenario), withRecordByLesson(golden.publish[index]), `publish: ${scenario.name}`);
  });
  assert.equal(now.cards.length, golden.cards.length);
  now.cards.forEach((scenario, index) => assert.deepEqual(withoutClosedMakeup(withoutStepDue(scenario)), golden.cards[index], `card: ${scenario.name}`));
});

/* ───────────── a synthetic class ───────────── */

const CLASS = 'alg1p1';
const SECTION = '15001/05';
const SECOND = '15001/55';
const NOW = Date.parse('2026-12-05T18:00:00Z');
const ROSTER = new Map([['u-ada', '150001'], ['u-ben', '150002'], ['u-cal', '150003'], ['u-dee', '150004'], ['u-eli', '150005']]);
const QUIZ = `${CLASS}__quiz3`;
const QUIZ4 = `${CLASS}__quiz4`;
const KEY = { A: `${CLASS}__muA`, B: `${CLASS}__muB`, C: `${CLASS}__muC` };
const TITLE = { muA: 'Practice A', muB: 'Practice B', muC: 'Practice C' };
const NO_GRADE = 'No finalized canonical grade';
const lesson = (key, name, grades = {}, extra = {}, flags = {}) => ({
  key, classId: CLASS, name, category: 'Daily', assignedDate: '2026-11-10', dueDate: extra.closed === false ? '2026-12-12' : '2026-11-12', closed: true, countedWeight: 1,
  rows: Object.entries(grades).map(([studentId, grade]) => ({ studentId, sisStudentId: ROSTER.get(studentId), grade, ...flags[studentId] })),
  withheld: [], excused: [], unresolved: [], ...extra,
});
const option = (letter, extra = {}) => lesson(KEY[letter], TITLE[`mu${letter}`], extra.grades || {}, extra.target || {}, extra.flags || {});
const multi = (need = 1, letters = ['A', 'B', 'C'], extra = {}) => ({
  options: letters.map((letter) => ({ assignmentId: `mu${letter}`, section: '', title: TITLE[`mu${letter}`] })), need, cap: 70, effect: 'raise', at: '2026-12-05T00:00:00Z', by: 'teacher@example.org', ...extra,
});
const stateOf = (rule = multi(), extra = {}) => ({
  sections: [{ sectionRef: SECTION, label: '' }],
  matchesReviewedAt: '2026-12-01T00:00:00Z',
  columnMap: { [`${QUIZ}@${SECTION}`]: 'C3', [`${QUIZ4}@${SECTION}`]: 'C4' },
  makeupRules: { [`${SECTION}|C3`]: rule },
  // The make-ups stay in MathMaster: not TEAMS grades of their own.
  routes: Object.fromEntries(Object.values(KEY).map((key) => [key, { post: 'none', at: '', by: '' }])),
  ...extra,
});
const apply = (targets, classState, more = {}) => rules.applyTeamsMakeupRules({ classId: CLASS, classState, targets, roster: ROSTER, ...more });
const rowsOf = (result, key) => Object.fromEntries(result.targets.find((target) => target.key === key).rows.map((row) => [row.studentId, row.grade]));
const scoreOf = (rule, targets, studentId = 'u-ben') => rules.teamsMakeupOptionScore({ classId: CLASS, rule: rules.effectiveTeamsMakeupRules({ makeupRules: { x: rule } }).x, targetOf: new Map(targets.map((target) => [target.key, target])), studentId });
const pick = ({ final, score, used, done, need }) => ({ final, score, used, done, need });

/* ───────────── the make-up score: every combination ───────────── */

test('"any one": the best final option counts', () => {
  const all = [option('A', { grades: { 'u-ben': 60 } }), option('B', { grades: { 'u-ben': 90 } }), option('C', { grades: {} })];
  assert.deepEqual(pick(scoreOf(multi(1), all)), { final: true, score: 90, used: [KEY.B], done: 2, need: 1 });
  // Only one done: that one.
  assert.deepEqual(pick(scoreOf(multi(1), [all[0]])), { final: true, score: 60, used: [KEY.A], done: 1, need: 1 });
  // None done: nothing yet.
  assert.deepEqual(pick(scoreOf(multi(1), [option('A'), option('B')])), { final: false, score: null, used: [], done: 0, need: 1 });
});

test('"any N": the average of the best N final options (decision 8), and nothing until N are final', () => {
  const two = multi(2);
  assert.deepEqual(pick(scoreOf(two, [option('A', { grades: { 'u-ben': 90 } }), option('B'), option('C')])), { final: false, score: null, used: [], done: 1, need: 2 }, 'one of two: nothing yet');
  assert.deepEqual(pick(scoreOf(two, [option('A', { grades: { 'u-ben': 90 } }), option('B', { grades: { 'u-ben': 60 } }), option('C')])), { final: true, score: 75, used: [KEY.A, KEY.B], done: 2, need: 2 });
  // Three done: the best two, not all three (60 is left out).
  assert.deepEqual(pick(scoreOf(two, [option('A', { grades: { 'u-ben': 90 } }), option('B', { grades: { 'u-ben': 60 } }), option('C', { grades: { 'u-ben': 85 } })])), { final: true, score: 88, used: [KEY.A, KEY.C], done: 3, need: 2 }, '(90 + 85) / 2 = 87.5, rounded up');
  // Not the lowest of them (the stricter alternative decision 8 turned down).
  assert.notEqual(scoreOf(two, [option('A', { grades: { 'u-ben': 90 } }), option('B', { grades: { 'u-ben': 60 } }), option('C')]).score, 60);
});

test('"all": every option must be final, and their average counts', () => {
  const all = multi('all');
  const done = (a, b, c) => [option('A', { grades: a === null ? {} : { 'u-ben': a } }), option('B', { grades: b === null ? {} : { 'u-ben': b } }), option('C', { grades: c === null ? {} : { 'u-ben': c } })];
  assert.deepEqual(pick(scoreOf(all, done(100, 100, null))), { final: false, score: null, used: [], done: 2, need: 3 }, 'two of three: nothing');
  assert.deepEqual(pick(scoreOf(all, done(70, 71, 90))), { final: true, score: 77, used: [KEY.C, KEY.B, KEY.A], done: 3, need: 3 });
  // Rounding: .5 goes up.
  assert.equal(scoreOf(multi('all', ['A', 'B']), done(70, 71, null)).score, 71);
  // "All" of one option is "any one": the plan's one-option rule.
  assert.equal(rules.effectiveTeamsMakeupRules({ makeupRules: { x: multi('all', ['A']) } }).x.need, 1);
  assert.equal(rules.effectiveTeamsMakeupRules({ makeupRules: { x: multi('all') } }).x.need, 'all');
});

test('ties: equal scores are taken in the rule\'s order, and the average is the same whichever is used', () => {
  const tied = [option('A', { grades: { 'u-ben': 80 } }), option('B', { grades: { 'u-ben': 80 } }), option('C', { grades: { 'u-ben': 50 } })];
  assert.deepEqual(pick(scoreOf(multi(1), tied)), { final: true, score: 80, used: [KEY.A], done: 3, need: 1 });
  assert.deepEqual(pick(scoreOf(multi(2), tied)), { final: true, score: 80, used: [KEY.A, KEY.B], done: 3, need: 2 });
  // The same rule listed in another order uses its own first.
  assert.deepEqual(scoreOf(multi(1, ['B', 'A', 'C']), tied).used, [KEY.B]);
  // Every order of the options gives the same score.
  for (const order of [['A', 'B', 'C'], ['C', 'B', 'A'], ['B', 'C', 'A']]) {
    assert.equal(scoreOf(multi(2, order), tied).score, 80, order.join());
  }
});

test('a missing option: not published, closed with nothing turned in, or a row a rule made', () => {
  // B is not published at all; C closed and Ben did nothing.
  const targets = [option('A', { grades: { 'u-ben': 90 } }), option('C', { grades: {}, target: { unresolved: [{ studentId: 'u-ben', sisStudentId: '150002', reason: NO_GRADE }] } })];
  assert.deepEqual(pick(scoreOf(multi(1), targets)), { final: true, score: 90, used: [KEY.A], done: 1, need: 1 }, 'any one: A is enough');
  assert.equal(scoreOf(multi(2), targets).final, false, 'any two: only one is final');
  assert.equal(scoreOf(multi('all'), targets).final, false, 'all: B and C are not final, so nothing');
  // A row a rule raised for a student who turned nothing in is no score.
  const madeUp = [option('A', { grades: { 'u-ben': 70 }, flags: { 'u-ben': { makeup: { from: 0, missing: true } } } }), option('B', { grades: { 'u-ben': 60 } })];
  assert.deepEqual(pick(scoreOf(multi(1, ['A', 'B']), madeUp)), { final: true, score: 60, used: [KEY.B], done: 1, need: 1 });
});

test('an option that becomes final later: open, then closed with a grade', () => {
  const rule = multi(2, ['A', 'B']);
  const openB = [option('A', { grades: { 'u-ben': 90 } }), option('B', { grades: { 'u-ben': 100 }, target: { closed: false } })];
  assert.equal(scoreOf(rule, openB).final, false, 'B still open: its 100 is not final');
  assert.equal(scoreOf(rule, openB).done, 1);
  const closedB = [openB[0], option('B', { grades: { 'u-ben': 100 } })];
  assert.deepEqual(pick(scoreOf(rule, closedB)), { final: true, score: 95, used: [KEY.B, KEY.A], done: 2, need: 2 });
  // The publish: nothing, then a raise to the cap.
  const quiz = lesson(QUIZ, 'Quiz 3', { 'u-ben': 40 });
  assert.deepEqual(rowsOf(apply([quiz, ...openB], stateOf(rule)), QUIZ), { 'u-ben': 40 });
  assert.deepEqual(rowsOf(apply([quiz, ...closedB], stateOf(rule)), QUIZ), { 'u-ben': 70 });
});

test('integrity: an option under review does not count; a confirmed zero is a final 0', () => {
  const review = { 'u-ben': { holdRaise: true } };
  const zero = { 'u-ben': { verdict: true } };
  // Any one: the option under review is left out, the other counts.
  const held = [option('A', { grades: { 'u-ben': 95 }, flags: review }), option('B', { grades: { 'u-ben': 60 } })];
  const any = scoreOf(multi(1, ['A', 'B']), held);
  assert.deepEqual([any.final, any.score, any.used, any.review], [true, 60, [KEY.B], true]);
  // All: one under review holds the whole rule.
  assert.deepEqual(pick(scoreOf(multi('all', ['A', 'B']), held)), { final: false, score: null, used: [], done: 1, need: 2 });
  // A confirmed zero is final at 0: "any one" uses the other; "all" averages the 0 in.
  const zeroed = [option('A', { grades: { 'u-ben': 0 }, flags: zero }), option('B', { grades: { 'u-ben': 80 } })];
  assert.deepEqual(pick(scoreOf(multi(1, ['A', 'B']), zeroed)), { final: true, score: 80, used: [KEY.B], done: 2, need: 1 });
  assert.deepEqual(pick(scoreOf(multi('all', ['A', 'B']), zeroed)), { final: true, score: 40, used: [KEY.B, KEY.A], done: 2, need: 2 });
});

/* ───────────── the publish ───────────── */

test('the publish raises with several options, and records the options that made the score', () => {
  const targets = [
    lesson(QUIZ, 'Quiz 3', { 'u-ada': 82, 'u-ben': 40, 'u-cal': 40, 'u-dee': 40 }),
    option('A', { grades: { 'u-ben': 95, 'u-cal': 50, 'u-dee': 30 } }),
    option('B', { grades: { 'u-ben': 60, 'u-cal': 64 } }),
    option('C', { grades: { 'u-dee': 100 } }),
  ];
  const any = apply(targets, stateOf(multi(1)));
  assert.deepEqual(rowsOf(any, QUIZ), { 'u-ada': 82, 'u-ben': 70, 'u-cal': 64, 'u-dee': 70 });
  assert.deepEqual(any.makeupRaisedBy[QUIZ], { 'u-ben': [KEY.A], 'u-cal': [KEY.B], 'u-dee': [KEY.C] }, 'for each student, the option that made their raise');
  const two = apply(targets, stateOf(multi(2)));
  // Ben (95, 60) = 78 → 70; Cal (50, 64) = 57; Dee (30, 100) = 65.
  assert.deepEqual(rowsOf(two, QUIZ), { 'u-ada': 82, 'u-ben': 70, 'u-cal': 57, 'u-dee': 65 });
  const all = apply(targets, stateOf(multi('all')));
  assert.deepEqual(rowsOf(all, QUIZ), { 'u-ada': 82, 'u-ben': 40, 'u-cal': 40, 'u-dee': 40 }, 'all: nobody finished all three');
  assert.equal(all.raised, 0);
  assert.equal(all.raisedChanged, false, 'nothing to record, nothing written');
  // Finished all three: their average.
  const finished = apply([targets[0], option('A', { grades: { 'u-ben': 95 } }), option('B', { grades: { 'u-ben': 60 } }), option('C', { grades: { 'u-ben': 50 } })], stateOf(multi('all')));
  assert.deepEqual(rowsOf(finished, QUIZ), { 'u-ada': 82, 'u-ben': 68, 'u-cal': 40, 'u-dee': 40 });
  assert.deepEqual(finished.targets.find((target) => target.key === QUIZ).rows[1].makeup, { from: 40 });
  // Every option that made Ben's score is recorded for Ben, so a confirmed zero on any of them takes his raise back.
  assert.deepEqual(finished.makeupRaisedBy[QUIZ], { 'u-ben': [KEY.A, KEY.B, KEY.C] });
});

test('missing original work counts as 0: a finished set of make-ups gives their score held to the cap', () => {
  const quiz = lesson(QUIZ, 'Quiz 3', { 'u-ada': 82 }, { unresolved: ['u-ben', 'u-cal'].map((studentId) => ({ studentId, sisStudentId: ROSTER.get(studentId), reason: NO_GRADE })) });
  const result = apply([quiz, option('A', { grades: { 'u-ben': 80, 'u-cal': 90 } }), option('B', { grades: { 'u-ben': 50 } })], stateOf(multi('all', ['A', 'B'])));
  assert.deepEqual(rowsOf(result, QUIZ), { 'u-ada': 82, 'u-ben': 65 }, 'Ben (80 + 50) / 2; Cal did one of two: still nothing turned in');
  assert.deepEqual(result.targets.find((target) => target.key === QUIZ).unresolved.map((entry) => entry.studentId), ['u-cal']);
});

test('a confirmed zero on an option takes back what it gave, recomputed from the options left', () => {
  const quiz = lesson(QUIZ, 'Quiz 3', { 'u-ben': 40, 'u-cal': 40 });
  // Before: any one, A 95 raised Ben to 70; B 60 raised Cal to 60.
  const state = stateOf(multi(1, ['A', 'B']), { makeupRaised: { [QUIZ]: { 'u-ben': 70, 'u-cal': 60 } }, makeupRaisedBy: { [QUIZ]: [KEY.A, KEY.B] } });
  // The teacher confirms a zero on A for Ben. His B is 55: his grade is worked out again from B.
  const after = apply([quiz, option('A', { grades: { 'u-ben': 0 }, flags: { 'u-ben': { verdict: true } } }), option('B', { grades: { 'u-ben': 55, 'u-cal': 60 } })], state);
  assert.deepEqual(rowsOf(after, QUIZ), { 'u-ben': 55, 'u-cal': 60 });
  assert.deepEqual(after.makeupRaised[QUIZ], { 'u-cal': 60, 'u-ben': 55 });
  assert.equal(after.raisedChanged, true);
  // No other option done: the raise is gone.
  const gone = apply([quiz, option('A', { grades: { 'u-ben': 0 }, flags: { 'u-ben': { verdict: true } } }), option('B', { grades: { 'u-cal': 60 } })], state);
  assert.deepEqual(rowsOf(gone, QUIZ), { 'u-ben': 40, 'u-cal': 60 });
  assert.equal(gone.makeupRaised[QUIZ]['u-ben'], undefined);
  // "All": the 0 is averaged in. (A 0, B 90) = 45.
  const allState = stateOf(multi('all', ['A', 'B']), { makeupRaised: { [QUIZ]: { 'u-ben': 70 } }, makeupRaisedBy: { [QUIZ]: [KEY.A, KEY.B] } });
  assert.deepEqual(rowsOf(apply([quiz, option('A', { grades: { 'u-ben': 0 }, flags: { 'u-ben': { verdict: true } } }), option('B', { grades: { 'u-ben': 90 } })], allState), QUIZ), { 'u-ben': 45, 'u-cal': 40 });
  // A zero on an option that gave Ben nothing (his raise came from B): the
  // grade worked out again is the same. The record now names B alone, and the
  // next publish has nothing to write.
  const other = stateOf(multi(1, ['A', 'B']), { makeupRaised: { [QUIZ]: { 'u-ben': 70 } }, makeupRaisedBy: { [QUIZ]: [KEY.A, KEY.B] } });
  const zeroOnA = [quiz, option('A', { grades: { 'u-ben': 0 }, flags: { 'u-ben': { verdict: true } } }), option('B', { grades: { 'u-ben': 90 } })];
  const same = apply(zeroOnA, other);
  assert.deepEqual(rowsOf(same, QUIZ), { 'u-ben': 70, 'u-cal': 40 });
  assert.deepEqual([same.makeupRaised[QUIZ], same.makeupRaisedBy[QUIZ]], [{ 'u-ben': 70 }, { 'u-ben': [KEY.B] }]);
  const next = apply(zeroOnA, { ...other, makeupRaised: same.makeupRaised, makeupRaisedBy: same.makeupRaisedBy });
  assert.deepEqual([rowsOf(next, QUIZ), next.raisedChanged], [{ 'u-ben': 70, 'u-cal': 40 }, false]);
  // Taken back and given again in one publish: the grades are the same, and
  // the record now names the option that made Ben's raise (B), so it is written.
  const twoStudents = stateOf(multi(1, ['A', 'B']), { makeupRaised: { [QUIZ]: { 'u-ben': 70, 'u-cal': 60 } }, makeupRaisedBy: { [QUIZ]: { 'u-ben': [KEY.A], 'u-cal': [KEY.B] } } });
  const again = apply([quiz, option('A', { grades: { 'u-ben': 0 }, flags: { 'u-ben': { verdict: true } } }), option('B', { grades: { 'u-ben': 90, 'u-cal': 60 } })], twoStudents);
  assert.deepEqual([rowsOf(again, QUIZ), again.raisedChanged, again.makeupRaisedBy[QUIZ]], [{ 'u-ben': 70, 'u-cal': 60 }, true, { 'u-ben': [KEY.B], 'u-cal': [KEY.B] }]);
  const settled = apply([quiz, option('A', { grades: { 'u-ben': 0 }, flags: { 'u-ben': { verdict: true } } }), option('B', { grades: { 'u-ben': 90, 'u-cal': 60 } })], { ...twoStudents, makeupRaised: again.makeupRaised, makeupRaisedBy: again.makeupRaisedBy });
  assert.equal(settled.raisedChanged, false, 'the next publish has nothing to write');
});

// REVIEW ROUND 2 OF #727 (HIGH): a raise taken back and given again in one
// publish must not count against the record's size twice. An "all" rule with
// a confirmed zero on one option does exactly that on every publish (the
// zeroed option is always among the options used). With the stored record
// near its limit, the second record was refused, the grade fell back to the
// original, and Sync lowered its own TEAMS grade on every other publish.
test('a record near its size limit: a raise taken back and given again in one publish is kept, publish after publish', () => {
  const quiz = lesson(QUIZ, 'Quiz 3', { 'u-ben': 30 });
  const targets = [quiz, option('A', { grades: { 'u-ben': 0 }, flags: { 'u-ben': { verdict: true } } }), option('B', { grades: { 'u-ben': 100 } })];
  // Pad the record so that one more entry for Ben fits, but two would not.
  const limit = rules.TEAMS_MAKEUP_RULE_LIMITS.raisedBytes;
  const filler = {};
  const size = () => JSON.stringify({ [`${CLASS}__other`]: filler }).length;
  for (let index = 0; size() <= limit - 61; index += 1) filler[`u-filler-${String(index).padStart(6, '0')}`] = 70;
  assert.ok(size() <= limit - 32, 'room for exactly one more entry');
  let record = { makeupRaised: { [`${CLASS}__other`]: filler } };
  const grades = [];
  for (let publish = 0; publish < 4; publish += 1) {
    const result = apply(targets, stateOf(multi('all', ['A', 'B']), record));
    grades.push(rowsOf(result, QUIZ)['u-ben']);
    assert.deepEqual(result.skipped, [], `publish ${publish + 1}: nothing refused`);
    record = { makeupRaised: result.makeupRaised, makeupRaisedBy: result.makeupRaisedBy };
  }
  // (0 + 100) / 2 = 50 under the cap of 70; the confirmed 0 is averaged in, as built.
  assert.deepEqual(grades, [50, 50, 50, 50], 'never lowered back to 30');
});

// A STUDENT'S LIST EXPANDED FROM AN OLDER RECORD (up to raisedByPerTarget
// keys) reads back whole, so a confirmed zero on any key it names still takes
// the raise back after the list has been written per student.
test('an older record with more keys than a rule holds reads back whole once written per student', () => {
  const quiz = lesson(QUIZ, 'Quiz 3', { 'u-ben': 40, 'u-cal': 40 });
  const many = Array.from({ length: rules.TEAMS_MAKEUP_RULE_LIMITS.optionsPerRule + 2 }, (_, index) => `${CLASS}__old${index}`);
  const old = { makeupRaised: { [QUIZ]: { 'u-ben': 70, 'u-cal': 70 } }, makeupRaisedBy: { [QUIZ]: many } };
  const expanded = rules.teamsMakeupRaisedByState(old);
  assert.deepEqual(expanded[QUIZ]['u-ben'], many);
  // Written as it stands (per student), then read back: nothing is dropped.
  assert.deepEqual(rules.teamsMakeupRaisedByState({ ...old, makeupRaisedBy: expanded }), expanded);
  // A confirmed zero on the last key still takes Ben's raise back.
  const last = lesson(many.at(-1), 'Old make-up', { 'u-ben': 0 }, {}, { 'u-ben': { verdict: true } });
  const result = apply([quiz, last], { ...stateOf(multi(1, ['A']), { makeupRaised: old.makeupRaised, makeupRaisedBy: expanded }), makeupRules: {} });
  assert.deepEqual(rowsOf(result, QUIZ), { 'u-ben': 40, 'u-cal': 70 });
});

// TRACK PER STUDENT (owner 2026-12-05). The record names, for each student,
// the options that made THEIR raise. A confirmed zero takes back only a raise
// that option made; a rule removed or changed never lowers a grade otherwise.
test('per student: a confirmed zero takes back only a raise that option made for that student', () => {
  const quiz = lesson(QUIZ, 'Quiz 3', { 'u-ben': 40, 'u-cal': 40 });
  // Any one of A, B: A raised Ben (95), B raised Cal (64). Ben also did B (50), Cal also did A (30).
  const before = apply([quiz, option('A', { grades: { 'u-ben': 95, 'u-cal': 30 } }), option('B', { grades: { 'u-ben': 50, 'u-cal': 64 } })], stateOf(multi(1, ['A', 'B'])));
  assert.deepEqual(rowsOf(before, QUIZ), { 'u-ben': 70, 'u-cal': 64 });
  assert.deepEqual(before.makeupRaisedBy[QUIZ], { 'u-ben': [KEY.A], 'u-cal': [KEY.B] });
  const kept = { makeupRaised: before.makeupRaised, makeupRaisedBy: before.makeupRaisedBy };
  // The teacher removes the rule, then confirms a zero on B for Ben (B gave
  // Ben nothing) and on A for Cal (A gave Cal nothing): both keep their raise.
  const cheatOnOther = [quiz, option('A', { grades: { 'u-ben': 95, 'u-cal': 0 }, flags: { 'u-cal': { verdict: true } } }), option('B', { grades: { 'u-ben': 0, 'u-cal': 64 }, flags: { 'u-ben': { verdict: true } } })];
  for (const classState of [stateOf(multi(1, ['A', 'B']), kept), { ...stateOf(multi(1, ['A', 'B']), kept), makeupRules: {} }, stateOf({ ...multi(1, ['A', 'B']), effect: 'link' }, kept), stateOf(multi(1, ['C']), kept)]) {
    const result = apply(cheatOnOther, classState);
    assert.deepEqual(rowsOf(result, QUIZ), { 'u-ben': 70, 'u-cal': 64 }, 'a zero on an option that did not make the raise takes nothing back');
    assert.deepEqual(result.makeupRaised[QUIZ], { 'u-ben': 70, 'u-cal': 64 });
  }
  // A confirmed zero on the option that DID make the raise, with the rule removed: taken back.
  const cheatOnOwn = [quiz, option('A', { grades: { 'u-ben': 0, 'u-cal': 30 }, flags: { 'u-ben': { verdict: true } } }), option('B', { grades: { 'u-ben': 50, 'u-cal': 64 } })];
  const removed = apply(cheatOnOwn, { ...stateOf(multi(1, ['A', 'B']), kept), makeupRules: {} });
  assert.deepEqual(rowsOf(removed, QUIZ), { 'u-ben': 40, 'u-cal': 64 });
  assert.deepEqual([removed.makeupRaised[QUIZ], removed.makeupRaisedBy[QUIZ]], [{ 'u-cal': 64 }, { 'u-cal': [KEY.B] }]);
  // With the rule still set, it is worked out again from what is left: B's 50.
  const stillSet = apply(cheatOnOwn, stateOf(multi(1, ['A', 'B']), kept));
  assert.deepEqual(rowsOf(stillSet, QUIZ), { 'u-ben': 50, 'u-cal': 64 });
  assert.deepEqual(stillSet.makeupRaisedBy[QUIZ], { 'u-ben': [KEY.B], 'u-cal': [KEY.B] });
  // A higher raise later replaces the list: Ben's 60 from B, then 70 from A.
  const first = apply([quiz, option('A'), option('B', { grades: { 'u-ben': 60 } })], stateOf(multi(1, ['A', 'B'])));
  const higher = apply([quiz, option('A', { grades: { 'u-ben': 95 } }), option('B', { grades: { 'u-ben': 60 } })], stateOf(multi(1, ['A', 'B']), { makeupRaised: first.makeupRaised, makeupRaisedBy: first.makeupRaisedBy }));
  assert.deepEqual([rowsOf(higher, QUIZ)['u-ben'], higher.makeupRaisedBy[QUIZ]['u-ben']], [70, [KEY.A]]);
});

test('per student: an older record (one list a lesson) still takes back a raise on a confirmed zero (ASSUMED 2026-12-05)', () => {
  const quiz = lesson(QUIZ, 'Quiz 3', { 'u-ben': 40, 'u-cal': 40 });
  // One make-up named: exact, as phase 1b always was.
  const one = { makeupRaised: { [QUIZ]: { 'u-ben': 70, 'u-cal': 70 } }, makeupRaisedBy: { [QUIZ]: [KEY.A] } };
  const result = apply([quiz, option('A', { grades: { 'u-ben': 0, 'u-cal': 95 }, flags: { 'u-ben': { verdict: true } } })], { ...stateOf(multi(1, ['A']), one), makeupRules: {} });
  assert.deepEqual(rowsOf(result, QUIZ), { 'u-ben': 40, 'u-cal': 70 });
  assert.deepEqual(result.makeupRaisedBy[QUIZ], { 'u-cal': [KEY.A] }, 'written per student from now on');
  // Several named, with no record of which raised whom: a confirmed zero on
  // any of them takes the raise back, as before (never keeps a cheating raise).
  const several = { makeupRaised: { [QUIZ]: { 'u-ben': 70 } }, makeupRaisedBy: { [QUIZ]: [KEY.A, KEY.B] } };
  const old = apply([quiz, option('A', { grades: { 'u-ben': 95 } }), option('B', { grades: { 'u-ben': 0 }, flags: { 'u-ben': { verdict: true } } })], { ...stateOf(multi(1, ['A', 'B']), several), makeupRules: {} });
  assert.deepEqual(rowsOf(old, QUIZ), { 'u-ben': 40, 'u-cal': 40 });
});

test('an option under review holds nothing else: a raise given before stays, and "all" waits', () => {
  const quiz = lesson(QUIZ, 'Quiz 3', { 'u-ben': 40 });
  const review = { 'u-ben': { holdRaise: true } };
  const waiting = apply([quiz, option('A', { grades: { 'u-ben': 95 }, flags: review }), option('B', { grades: { 'u-ben': 90 } })], stateOf(multi('all', ['A', 'B'])));
  assert.deepEqual(rowsOf(waiting, QUIZ), { 'u-ben': 40 });
  // Closed with no consequence: the next publish raises.
  assert.deepEqual(rowsOf(apply([quiz, option('A', { grades: { 'u-ben': 95 } }), option('B', { grades: { 'u-ben': 90 } })], stateOf(multi('all', ['A', 'B']))), QUIZ), { 'u-ben': 70 });
  // A review opened after a raise was given does not take it back.
  const kept = stateOf(multi('all', ['A', 'B']), { makeupRaised: { [QUIZ]: { 'u-ben': 70 } }, makeupRaisedBy: { [QUIZ]: [KEY.A, KEY.B] } });
  assert.deepEqual(rowsOf(apply([quiz, option('A', { grades: { 'u-ben': 95 }, flags: review }), option('B', { grades: { 'u-ben': 90 } })], kept), QUIZ), { 'u-ben': 70 });
});

test('one make-up for several assignments: each rule is worked out on its own', () => {
  const targets = [lesson(QUIZ, 'Quiz 3', { 'u-ben': 40, 'u-cal': 65 }), lesson(QUIZ4, 'Quiz 4', { 'u-ben': 30, 'u-cal': 20 }), option('A', { grades: { 'u-ben': 95, 'u-cal': 60 } }), option('B', { grades: { 'u-ben': 50 } })];
  // A single make-up (A) on both; and a set (any one of A, B) on Quiz 4 with its own cap.
  const single = { ...multi(1, ['A']) };
  const both = apply(targets, stateOf(single, { makeupRules: { [`${SECTION}|C3`]: single, [`${SECTION}|C4`]: { ...multi(1, ['A', 'B']), cap: 80 } } }));
  assert.deepEqual(rowsOf(both, QUIZ), { 'u-ben': 70, 'u-cal': 65 });
  assert.deepEqual(rowsOf(both, QUIZ4), { 'u-ben': 80, 'u-cal': 60 });
  assert.deepEqual([both.makeupRaisedBy[QUIZ], both.makeupRaisedBy[QUIZ4]], [{ 'u-ben': [KEY.A] }, { 'u-ben': [KEY.A], 'u-cal': [KEY.A] }]);
  // One confirmed zero on A takes back both raises, each worked out again.
  const zeroed = apply([targets[0], targets[1], option('A', { grades: { 'u-ben': 0, 'u-cal': 60 }, flags: { 'u-ben': { verdict: true } } }), targets[3]], {
    ...stateOf(single, { makeupRules: { [`${SECTION}|C3`]: single, [`${SECTION}|C4`]: { ...multi(1, ['A', 'B']), cap: 80 } } }),
    makeupRaised: both.makeupRaised, makeupRaisedBy: both.makeupRaisedBy,
  });
  assert.deepEqual(rowsOf(zeroed, QUIZ), { 'u-ben': 40, 'u-cal': 65 });
  assert.deepEqual(rowsOf(zeroed, QUIZ4), { 'u-ben': 50, 'u-cal': 60 }, 'Quiz 4 keeps what B gives');
});

test('two TEAMS sections must agree on the options and on how many are needed', () => {
  const targets = [lesson(QUIZ, 'Quiz 3', { 'u-ben': 40 }), option('A', { grades: { 'u-ben': 95 } }), option('B', { grades: { 'u-ben': 90 } })];
  const two = (left, right) => stateOf(left, { sections: [{ sectionRef: SECTION }, { sectionRef: SECOND }], columnMap: { [`${QUIZ}@${SECTION}`]: 'C3', [`${QUIZ}@${SECOND}`]: 'D3' }, makeupRules: { [`${SECTION}|C3`]: left, [`${SECOND}|D3`]: right } });
  assert.deepEqual(rowsOf(apply(targets, two(multi(2, ['A', 'B']), multi(2, ['A', 'B']))), QUIZ), { 'u-ben': 70 });
  const differ = apply(targets, two(multi(2, ['A', 'B']), multi(1, ['A', 'B'])));
  assert.deepEqual(rowsOf(differ, QUIZ), { 'u-ben': 40 });
  assert.deepEqual(differ.skipped, [{ key: QUIZ, reason: rules.TEAMS_MAKEUP_SKIPPED.SECTIONS_DIFFER }]);
});

test('a hand-made TEAMS assignment is raised by a set of options too, only where TEAMS holds a number', () => {
  const copy = { columns: [{ id: 'HAND', name: 'Paper test', category: 'Test', dueDate: '2026-11-10', max: 100 }], students: [['150002', 40], ['150003', 30], ['150004', '']].map(([sis, value]) => ({ sis, grades: value === '' ? {} : { HAND: value } })) };
  const state = stateOf(multi(2), { columnMap: {}, makeupRules: { [`${SECTION}|HAND`]: multi(2) } });
  const result = apply([option('A', { grades: { 'u-ben': 80, 'u-cal': 90, 'u-dee': 90 } }), option('B', { grades: { 'u-ben': 50, 'u-dee': 90 } }), option('C', { grades: { 'u-ben': 60 } })], state, { copies: { [SECTION]: copy } });
  const raise = result.targets.find((target) => target.raiseOnly);
  // Ben: best two of 80, 50, 60 = 70. Cal: one of two. Dee: a blank stays blank.
  assert.deepEqual(raise.rows.map((row) => [row.studentId, row.grade, row.makeup.from]), [['u-ben', 70, 40]]);
});

/* ───────────── the stored rule and the request ───────────── */

test('a rule with several options is stored with how many are needed, and a bad one is refused', () => {
  const sections = [{ sectionRef: SECTION }];
  const columns = [{ sectionRef: SECTION, columnId: 'C3' }];
  const ask = (rule) => rules.normalizeTeamsMakeupRuleRequest({ columns, rule }, { sections }).rule;
  const two = [{ assignmentId: 'muA' }, { assignmentId: 'muB', section: 'dol' }];
  assert.deepEqual(ask({ options: two }), { options: [{ assignmentId: 'muA', section: '' }, { assignmentId: 'muB', section: 'dol' }], need: 1, cap: 70, effect: 'raise' }, 'any one, unless said');
  assert.equal(ask({ options: two, need: 2 }).need, 2);
  assert.equal(ask({ options: two, need: 'all' }).need, 'all');
  assert.equal(ask({ options: [two[0]], need: 'all' }).need, 1, 'all of one is one');
  // The same work in two parts is two options.
  assert.equal(ask({ options: [{ assignmentId: 'muA', section: 'warmup' }, { assignmentId: 'muA', section: 'dol' }] }).options.length, 2);
  for (const [bad, message] of [
    [{ options: two, need: 3 }, /from 1 to 2, or all/],
    [{ options: two, need: 'most' }, /from 1 to 2, or all/],
    [{ options: [...two, two[0]] }, /listed twice/],
  ]) assert.throws(() => ask(bad), (error) => error instanceof rules.TeamsMakeupRuleError && message.test(error.message), JSON.stringify(bad));
  const saved = rules.applyTeamsMakeupRuleRequest({ sections }, { columns, rule: ask({ options: two, need: 'all', cap: 80 }) }, { classId: CLASS, titles: { muA: 'Practice A', muB: 'Practice B' }, by: 't@example.org', at: 'now' });
  assert.deepEqual(saved.makeupRules[`${SECTION}|C3`], { options: [{ assignmentId: 'muA', section: '', title: 'Practice A' }, { assignmentId: 'muB', section: 'dol', title: 'Practice B' }], need: 'all', cap: 80, effect: 'raise', at: 'now', by: 't@example.org' });
  // A make-up cannot make up itself, whichever option names it.
  assert.throws(() => rules.applyTeamsMakeupRuleRequest({ sections, columnMap: { [`${KEY.B}@${SECTION}`]: 'C3' } }, { columns, rule: ask({ options: [{ assignmentId: 'muA' }, { assignmentId: 'muB' }] }) }, { classId: CLASS }), /its own TEAMS assignment/);
});

/* ───────────── the student's card ───────────── */

const column = (id, name, extra = {}) => ({ id, name, category: 'Daily', markingPeriod: 'MP3', assignedDate: '2026-11-10', dueDate: '2026-11-12', count: 1, max: 100, source: 'teams', lessonKey: '', ...extra });
// Ben: Quiz 3 40 and Homework 80 (Daily), Unit test 60 (Test): 0.6 × 60 + 0.4 × 60 = 60.
const cardCopy = (quiz = 40) => ({
  version: 1, sectionRef: SECTION, readAt: '2026-12-05T12:00:00.000Z', markingPeriod: 'MP3', averagesRead: true,
  columns: [column('C3', 'Quiz 3', { source: 'created', lessonKey: QUIZ }), column('HW', 'Homework'), column('T1', 'Unit test', { category: 'Test' })],
  students: [{ sis: '150002', average: Math.round(0.6 * ((quiz + 80) / 2) + 0.4 * 60), grades: { C3: quiz, HW: 80, T1: 60 } }],
});
const cardOf = ({ classState, targets, copy = cardCopy(), whatIfScores = null, whatIfMoves = null }) => card.planMyTeamsGrades({
  student: { studentId: 'u-ben', sisStudentId: '150002', createdAt: '2026-08-13T14:00:00Z' }, classId: CLASS, className: 'Algebra I', classState, copies: [{ sectionRef: SECTION, copy }], targets, now: NOW,
}).finish({}, { whatIfScores, whatIfMoves }).classes[0];
const quizItem = (answer) => answer.items.find((item) => item.name === 'Quiz 3');
const openOption = (letter, grades = {}) => option(letter, { grades, target: { closed: false } });
// What the student's screen is built from: the server's answer, read as the app reads it.
const studentWords = (answer) => buildTeamsGradebook(normalizeMyTeamsGrades({ classes: [answer] }).classes[0], { now: new Date(NOW) });
const studentSteps = (answer) => buildTeamsNextSteps(normalizeMyTeamsGrades({ classes: [answer] }).classes[0], { now: new Date(NOW) });

test('the card: "Finish 1 more of these to raise Quiz 3 (up to 70)", one step for the set, and a what-if up to the cap', () => {
  const targets = [lesson(QUIZ, 'Quiz 3', { 'u-ben': 40 }), openOption('A'), openOption('B'), option('C')];
  const answer = cardOf({ classState: stateOf(multi(1)), targets });
  const quiz = quizItem(answer);
  assert.deepEqual(quiz.makeup, {
    assignmentId: 'muA', section: null, kind: 'assignment', label: 'Practice A',
    choices: [
      { assignmentId: 'muA', section: null, label: 'Practice A', done: false, open: true },
      { assignmentId: 'muB', section: null, label: 'Practice B', done: false, open: true },
      // Closed for the student, nothing final on it: said as closed (2026-12-09),
      // and no Late Pass on it (the teacher's switch is not set on this make-up).
      { assignmentId: 'muC', section: null, label: 'Practice C', done: false, open: false, closed: true, latePass: false },
    ],
    need: 1, more: 1, cap: 70,
  });
  assert.deepEqual(quiz.whatIf, { min: 40, max: 70 });
  // Next steps: ONE step for the set, raising Quiz 3 up to 70.
  const steps = answer.moves.filter((move) => move.needs);
  assert.equal(steps.length, 1);
  assert.deepEqual([steps[0].label, steps[0].needs, steps[0].cap, steps[0].raises.map((raise) => [raise.name, raise.to])], ['Make-up for Quiz 3', { more: 1, of: ['Practice A', 'Practice B'] }, 70, [['Quiz 3', 70]]]);
  assert.equal(answer.moves.some((move) => move.key === 'assignment|muA|' || move.key === 'assignment|muB|'), false, 'no one option is claimed to raise it alone');
  // In plain words, on the grade and on the step.
  const view = studentWords(answer);
  const item = view.items.find((entry) => entry.name === 'Quiz 3');
  assert.equal(item.raiseLine, 'Finish 1 more of these to raise Quiz 3 (up to 70): Practice A or Practice B.');
  // A button for each option still open, first; then the quiz itself.
  assert.deepEqual(item.actions.map((action) => [action.label, action.target.assignmentId]), [['Practice A', 'muA'], ['Practice B', 'muB'], ['Open this work', 'quiz3']]);
  const step = studentSteps(answer).stepsFor('impact').find((entry) => entry.key === steps[0].key);
  assert.ok(step.notes.includes('Finish 1 more of these to raise Quiz 3 (up to 70): Practice A or Practice B.'), step.notes.join(' | '));
  // The what-if by the set: 95 is held to 70, the sync's own cap.
  const typed = cardOf({ classState: stateOf(multi(1)), targets, whatIfMoves: { [steps[0].key]: 95 } });
  const sent = cardOf({ classState: stateOf(multi(1)), targets, whatIfScores: { [`teams|${SECTION}|C3`]: 70 } });
  assert.equal(typed.whatIf.average, sent.whatIf.average);
});

test('the card for "any 2" and "all": how many more, what is done, and no promise once it cannot be met', () => {
  const quiz = lesson(QUIZ, 'Quiz 3', { 'u-ben': 40 });
  // All of three: A done, B and C open: 2 more.
  const all = cardOf({ classState: stateOf(multi('all')), targets: [quiz, option('A', { grades: { 'u-ben': 90 } }), openOption('B'), openOption('C')] });
  assert.deepEqual([quizItem(all).makeup.need, quizItem(all).makeup.more, quizItem(all).makeup.cap], ['all', 2, 70]);
  assert.equal(studentWords(all).items.find((entry) => entry.name === 'Quiz 3').raiseLine, 'Finish 2 more of these to raise Quiz 3 (up to 70): Practice B, Practice C. Done: Practice A.');
  // Any 2: A done, B shut and not done, C open: 1 more, C only.
  const two = cardOf({ classState: stateOf(multi(2)), targets: [quiz, option('A', { grades: { 'u-ben': 90 } }), option('B'), openOption('C')] });
  assert.equal(studentWords(two).items.find((entry) => entry.name === 'Quiz 3').raiseLine, 'Finish 1 more of these to raise Quiz 3 (up to 70): Practice C. Done: Practice A.');
  // All of three, one shut and not done: it can no longer be met. No promise,
  // no what-if, no step: the options are only named.
  const shut = cardOf({ classState: stateOf(multi('all')), targets: [quiz, option('A', { grades: { 'u-ben': 90 } }), option('B'), openOption('C')] });
  assert.deepEqual([quizItem(shut).makeup.more, quizItem(shut).makeup.cap, quizItem(shut).whatIf], [null, null, null]);
  assert.equal(shut.moves.filter((move) => move.needs).length, 0);
  assert.equal(studentWords(shut).items.find((entry) => entry.name === 'Quiz 3').raiseLine, 'Make-up for this grade: Practice A, Practice B, Practice C. Done: Practice A.');
  // An option under review is shut: "all" waits on the teacher, and nothing is promised.
  const held = cardOf({ classState: stateOf(multi('all', ['A', 'B'])), targets: [quiz, option('A', { grades: { 'u-ben': 90 }, flags: { 'u-ben': { holdRaise: true } } }), option('B', { grades: { 'u-ben': 90 } })] });
  assert.deepEqual([quizItem(held).makeup.cap, quizItem(held).whatIf], [null, null]);
  // A link with several options: named, never promised.
  const link = cardOf({ classState: stateOf(multi(1, ['A', 'B'], { effect: 'link' })), targets: [quiz, openOption('A'), openOption('B')] });
  assert.deepEqual([quizItem(link).makeup.choices.length, quizItem(link).makeup.cap, quizItem(link).whatIf], [2, null, null]);
});

test('the card is never promised what Sync will not send', () => {
  // For each rule and each state of its options: where the card offers a
  // ceiling, finishing the open options at 100 makes the publish send exactly
  // that ceiling; where it offers none, the publish raises nothing more; and
  // a grade the publish has raised is one the student can ask to send.
  const cases = [
    [multi(1), {}], [multi(1), { A: 95 }],
    [multi(2), { A: 95 }], [multi(2), { A: 95, B: 50 }], [multi(2), { A: 95, B: 50, C: 75 }], [multi(2), { A: 95, B: 'shut' }], [multi(2), { A: 'shut', B: 'shut' }],
    [multi('all'), { A: 60, B: 61 }], [multi('all'), { A: 60, B: 61, C: 62 }], [multi('all'), { A: 60, B: 'shut' }], [multi('all'), { A: 'review' }],
  ];
  const stateOfOption = (letter, value) => {
    if (value === undefined) return openOption(letter);
    if (value === 'shut') return option(letter);
    if (value === 'review') return option(letter, { grades: { 'u-ben': 90 }, flags: { 'u-ben': { holdRaise: true } } });
    return option(letter, { grades: { 'u-ben': value } });
  };
  for (const [rule, scores] of cases) {
    const label = `${rule.need} with ${JSON.stringify(scores)}`;
    const options = ['A', 'B', 'C'].map((letter) => stateOfOption(letter, scores[letter]));
    const published = apply([lesson(QUIZ, 'Quiz 3', { 'u-ben': 40 }), ...options], stateOf(rule)).targets;
    const grade = published.find((target) => target.key === QUIZ).rows[0].grade;
    const item = quizItem(cardOf({ classState: stateOf(rule), targets: published }));
    if (grade > 40) {
      // Raised: nothing more to earn, and the raised grade can be asked for.
      assert.deepEqual([item.whatIf, item.sendRequest.canRequest], [null, true], label);
      continue;
    }
    // Every open option finished at 100, the others as they are.
    const finished = ['A', 'B', 'C'].map((letter, index) => (scores[letter] === undefined ? option(letter, { grades: { 'u-ben': 100 } }) : options[index]));
    const best = apply([lesson(QUIZ, 'Quiz 3', { 'u-ben': 40 }), ...finished], stateOf(rule)).targets.find((target) => target.key === QUIZ).rows[0].grade;
    if (item.whatIf) assert.equal(item.whatIf.max, best, `${label}: the ceiling the card offers is what the sync would send`);
    else assert.equal(best, 40, `${label}: no ceiling offered, and the sync could raise nothing`);
  }
});

// ABOVE THE CURRENT GRADE (review of #727, 2026-12-05). The ceiling the card
// offers was compared only with the make-up's own score: a student at 65 on
// "all of 2" with A done at 20 and B open was told "Finish 1 more ... (up to
// 60)", which the sync would never send. Every starting grade now, and a
// TEAMS number higher than MathMaster's: the card offers a ceiling (sentence,
// step, what-if) only where the sync would send it.
test('the card never promises a raise to a grade at or below the student\'s current grade', () => {
  const stateOfOption = (letter, value) => {
    if (value === undefined) return openOption(letter);
    if (value === 'shut') return option(letter);
    return option(letter, { grades: { 'u-ben': value } });
  };
  const cases = [
    [multi('all', ['A', 'B']), { A: 20 }], [multi('all', ['A', 'B']), { A: 50 }], [multi('all', ['A', 'B']), { A: 39 }],
    [multi(2), { A: 30 }], [multi(2), {}], [multi(1), { A: 60 }], [multi(1), {}],
    [multi(1, ['A', 'B'], { cap: 60 }), {}], [multi(1, ['A'], { cap: 60 }), {}], [multi(1, ['A']), {}],
  ];
  // [MathMaster's grade, TEAMS's number]
  const starts = [[40, 40], [59, 59], [60, 60], [61, 61], [65, 65], [69, 69], [40, 65]];
  let offered = 0;
  let withheld = 0;
  for (const [rule, scores] of cases) {
    for (const [own, teams] of starts) {
      const label = `${rule.need} of ${rule.options.length} (cap ${rule.cap}) with ${JSON.stringify(scores)}, grade ${own}, TEAMS ${teams}`;
      const quiz = lesson(QUIZ, 'Quiz 3', { 'u-ben': own });
      const options = rule.options.map(({ assignmentId }) => assignmentId.slice(2)).map((letter) => stateOfOption(letter, scores[letter]));
      const published = apply([quiz, ...options], stateOf(rule)).targets;
      if (published.find((target) => target.key === QUIZ).rows[0].grade > own) continue;
      const answer = cardOf({ classState: stateOf(rule), targets: published, copy: cardCopy(teams) });
      const item = quizItem(answer);
      // Every open option finished at 100: what the publish would make, and
      // what the sync would then send over TEAMS's number (it only raises).
      const finished = rule.options.map(({ assignmentId }) => assignmentId.slice(2)).map((letter, index) => (scores[letter] === undefined ? option(letter, { grades: { 'u-ben': 100 } }) : options[index]));
      const best = apply([quiz, ...finished], stateOf(rule)).targets.find((target) => target.key === QUIZ).rows[0].grade;
      const sent = best > teams ? best : null;
      const words = studentWords(answer).items.find((entry) => entry.name === 'Quiz 3');
      const steps = answer.moves.filter((move) => move.raises.some((raise) => raise.name === 'Quiz 3'));
      if (sent === null) {
        withheld += 1;
        assert.equal(item.makeup?.cap ?? null, null, `${label}: no ceiling`);
        assert.equal(item.whatIf, null, `${label}: no what-if`);
        assert.equal(steps.length, 0, `${label}: no next step`);
        assert.doesNotMatch(words?.raiseLine || '', /up to|Finish/, `${label}: no promise in words`);
      } else {
        offered += 1;
        // (One option: no `cap` on the make-up, as before phase 3; the what-if holds it.)
        if (item.makeup.choices) assert.equal(item.makeup.cap, sent, `${label}: the ceiling is what the sync would send`);
        assert.equal(item.whatIf.max, sent, label);
      }
    }
  }
  assert.ok(offered > 10 && withheld > 10, `both sides are exercised (${offered} offered, ${withheld} withheld)`);
  // The example from the review, word for word.
  const quiz = lesson(QUIZ, 'Quiz 3', { 'u-ben': 65 });
  const answer = cardOf({ classState: stateOf(multi('all', ['A', 'B'])), targets: [quiz, option('A', { grades: { 'u-ben': 20 } }), openOption('B')], copy: cardCopy(65) });
  assert.deepEqual([quizItem(answer).makeup.cap, quizItem(answer).makeup.more, quizItem(answer).whatIf], [null, null, null]);
  assert.equal(studentWords(answer).items.find((entry) => entry.name === 'Quiz 3').raiseLine, 'Make-up for this grade: Practice A, Practice B. Done: Practice A.');
  // The same with a 40: (20 + 100) / 2 = 60 is a raise, and is offered.
  const low = cardOf({ classState: stateOf(multi('all', ['A', 'B'])), targets: [lesson(QUIZ, 'Quiz 3', { 'u-ben': 40 }), option('A', { grades: { 'u-ben': 20 } }), openOption('B')], copy: cardCopy(40) });
  assert.equal(studentWords(low).items.find((entry) => entry.name === 'Quiz 3').raiseLine, 'Finish 1 more of these to raise Quiz 3 (up to 60): Practice B. Done: Practice A.');
});

// THE SET'S WHAT-IF BOX (review of #727, 2026-12-05). The number typed is the
// score on EACH make-up still to finish; the server puts it with the ones done
// as the rule does, and never shows more than the sync would send.
test('the set\'s what-if: the typed score is for each open option, counted with the ones done', () => {
  const targets = [lesson(QUIZ, 'Quiz 3', { 'u-ben': 40 }), option('A', { grades: { 'u-ben': 20 } }), openOption('B')];
  const classState = stateOf(multi('all', ['A', 'B']));
  const answer = cardOf({ classState, targets });
  const step = answer.moves.find((move) => move.needs);
  const asGrade = (grade) => cardOf({ classState, targets, whatIfScores: { [`teams|${SECTION}|C3`]: grade } }).whatIf.average;
  const typed = (each) => cardOf({ classState, targets, whatIfMoves: { [step.key]: each } }).whatIf.average;
  // All of A (20) and B: 100 on B gives (20 + 100) / 2 = 60, never 70.
  assert.equal(typed(100), asGrade(60));
  assert.notEqual(asGrade(50), asGrade(60), "the two are told apart");
  // 80 on B: (20 + 80) / 2 = 50.
  assert.equal(typed(80), asGrade(50));
  // "Any one" with A done at 60: 50 on the others changes nothing; 95 is held to the cap.
  const anyState = stateOf(multi(1, ['A', 'B']));
  const anyTargets = [lesson(QUIZ, 'Quiz 3', { 'u-ben': 40 }), option('A', { grades: { 'u-ben': 45 } }), openOption('B')];
  const anyStep = cardOf({ classState: anyState, targets: anyTargets }).moves.find((move) => move.needs);
  const anyTyped = (each) => cardOf({ classState: anyState, targets: anyTargets, whatIfMoves: { [anyStep.key]: each } }).whatIf.average;
  const anyGrade = (grade) => cardOf({ classState: anyState, targets: anyTargets, whatIfScores: { [`teams|${SECTION}|C3`]: grade } }).whatIf.average;
  assert.deepEqual([anyTyped(30), anyTyped(95)], [anyGrade(45), anyGrade(70)]);
  // The box says what the number is.
  const box = realisticBoxes(normalizeMyTeamsGrades({ classes: [answer] }).classes[0]).find((entry) => entry.key === step.key);
  assert.match(box.hint, /^Type the score you expect on each of these make-ups you still finish, 0 to 100\. It is counted with the ones you have done/);
});

/* ───────────── Grade Export ───────────── */

import {
  addMakeupOption, buildTeamsMakeupRows, changeMakeupOption, changeMakeupOptionPart, makeupAlsoFor, makeupNeedChoices, makeupRuleSummary, makeupRuleToSave,
  makeupMixedRefusal, MAKEUP_MIXED_SEVERAL, makeupChoiceOptions,
  makeupSavedText, setMakeupNeed,
} from '../../src/platform/gradeTransfer/teamsGradebookCopyView.js';

test('Grade Export: add options, choose any one / any N / all, and what is saved', () => {
  const one = { assignmentId: 'muA', effect: 'raise', cap: 80, section: '' };
  const two = addMakeupOption(one, 'muB', [{ section: 'warmup' }, { section: 'dol' }]);
  assert.deepEqual(two, { assignmentId: 'muA', effect: 'raise', cap: 80, section: '', options: [{ assignmentId: 'muA', section: '', title: '' }, { assignmentId: 'muB', section: 'warmup', title: '' }], need: 1 }, 'a second option starts as "any one"');
  assert.equal(addMakeupOption(two, 'muB', [{ section: 'warmup' }]), two, 'the same work and part is not added twice');
  const three = addMakeupOption(two, 'muC', []);
  assert.deepEqual(makeupNeedChoices(3).map((choice) => choice.label), ['Any one of them', 'Any 2 of them', 'All of them']);
  assert.deepEqual(makeupNeedChoices(2).map((choice) => choice.value), ['1', 'all']);
  assert.deepEqual(makeupNeedChoices(1), []);
  assert.deepEqual(makeupRuleToSave(setMakeupNeed(three, '2')), { options: [{ assignmentId: 'muA', section: '' }, { assignmentId: 'muB', section: 'warmup' }, { assignmentId: 'muC', section: '' }], need: 2, cap: 80, effect: 'raise' });
  assert.equal(makeupRuleToSave(setMakeupNeed(three, 'all')).need, 'all');
  assert.equal(makeupRuleToSave(changeMakeupOptionPart(three, 1, 'dol')).options[1].section, 'dol');
  // Removing options: "any 2" of two becomes "all"; one left is a one-option rule, saved as before.
  const anyTwo = setMakeupNeed(three, '2');
  assert.equal(makeupRuleToSave(changeMakeupOption(anyTwo, 2, '')).need, 'all');
  assert.deepEqual(makeupRuleToSave(changeMakeupOption(two, 1, '')), { options: [{ assignmentId: 'muA', section: '' }], cap: 80, effect: 'raise' });
  // Changing the first option keeps the rest.
  assert.deepEqual(makeupRuleToSave(changeMakeupOption(three, 0, 'muD', [])).options.map((option) => option.assignmentId), ['muD', 'muB', 'muC']);
  // Six at most.
  let six = one;
  ['muB', 'muC', 'muD', 'muE', 'muF', 'muG'].forEach((id) => { six = addMakeupOption(six, id, []); });
  assert.equal(makeupRuleToSave(six).options.length, 6);
});

test('Grade Export: one line per rule, in plain words', () => {
  const titleOf = (id) => TITLE[id] || '';
  const choice = (need, letters, extra = {}) => ({ assignmentId: `mu${letters[0]}`, effect: 'raise', cap: 70, section: '', ...(letters.length > 1 ? { options: letters.map((letter) => ({ assignmentId: `mu${letter}`, section: '', title: '' })), need } : {}), ...extra });
  assert.equal(makeupRuleSummary({ name: 'Quiz 3', choice: choice(1, ['A']), titleOf }), 'Raises Quiz 3 to the make-up score, at most 70, once a student finishes Practice A.');
  assert.equal(makeupRuleSummary({ name: 'Quiz 3', choice: choice(1, ['A', 'B', 'C']), titleOf }), 'Raises Quiz 3 to the best score, at most 70, once a student finishes any one of Practice A, Practice B or Practice C.');
  assert.equal(makeupRuleSummary({ name: 'Quiz 3', choice: choice(2, ['A', 'B', 'C']), titleOf }), 'Raises Quiz 3 to the average of the best 2, at most 70, once a student finishes any 2 of Practice A, Practice B, Practice C.');
  assert.equal(makeupRuleSummary({ name: 'Quiz 3', choice: choice('all', ['A', 'B']), titleOf }), 'Raises Quiz 3 to the average of all 2, at most 70, once a student finishes every one: Practice A and Practice B.');
  assert.equal(makeupRuleSummary({ name: 'Quiz 3', choice: choice(1, ['A', 'B'], { effect: 'link' }), titleOf }), 'Link only: students below 70 on Quiz 3 are sent to Practice A or Practice B. No grade changes.');
  assert.match(makeupSavedText({ name: 'Quiz 3', choice: choice('all', ['A', 'B']), titleOf }), /^Saved\. Raises Quiz 3 to the average of all 2, .* It never lowers a grade/);
});

test('Grade Export: rows read several options and how many are needed; one make-up for several assignments says "also makes up"', () => {
  const copies = [{ sectionRef: SECTION, read: true, columns: [
    { id: 'C3', name: 'Quiz 3', category: 'Daily', due: 'Nov 12', source: 'created' },
    { id: 'C4', name: 'Quiz 4', category: 'Daily', due: 'Nov 19', source: 'created' },
    { id: 'T1', name: 'Paper test', category: 'Test', due: 'Nov 20', source: 'teams' },
    { id: 'T2', name: 'Unit test', category: 'Test', due: 'Nov 21', source: 'teams' },
  ] }];
  const rows = buildTeamsMakeupRows({ copies, makeupRules: { [`${SECTION}|C3`]: multi(2), [`${SECTION}|C4`]: multi(1, ['A']), [`${SECTION}|T1`]: multi(1, ['C']) } });
  assert.deepEqual(rows[0].current, {
    assignmentId: 'muA', title: 'Practice A', section: '', effect: 'raise', cap: 70,
    options: ['A', 'B', 'C'].map((letter) => ({ assignmentId: `mu${letter}`, section: '', title: TITLE[`mu${letter}`] })), need: 2,
  });
  assert.deepEqual(rows[1].current, { assignmentId: 'muA', title: 'Practice A', section: '', effect: 'raise', cap: 70 }, 'one option reads as it always did');
  assert.deepEqual(makeupAlsoFor(rows), { 'quiz 3|daily': ['Quiz 4', 'Paper test'], 'quiz 4|daily': ['Quiz 3'], 'paper test|test': ['Quiz 3'], 'unit test|test': [] });
  // Two sections with the same options but a different "how many" are different.
  const two = [copies[0], { sectionRef: SECOND, read: true, columns: [{ id: 'D3', name: 'Quiz 3', category: 'Daily', due: 'Nov 12', source: 'created' }] }];
  assert.equal(buildTeamsMakeupRows({ copies: two, makeupRules: { [`${SECTION}|C3`]: multi(2), [`${SECOND}|D3`]: multi(1) } })[0].current, 'mixed');
  assert.notEqual(buildTeamsMakeupRows({ copies: two, makeupRules: { [`${SECTION}|C3`]: multi(2), [`${SECOND}|D3`]: multi(2) } })[0].current, 'mixed');
});

// Review round 2 of #727: a row whose sections differ is saved to every
// section, so it must never replace a several-option rule it does not show.
test('Grade Export: a row whose sections differ never replaces a several-option rule', () => {
  const two = [
    { sectionRef: SECTION, read: true, columns: [{ id: 'C3', name: 'Quiz 3', category: 'Daily', due: 'Nov 12', source: 'created' }] },
    { sectionRef: SECOND, read: true, columns: [{ id: 'D3', name: 'Quiz 3', category: 'Daily', due: 'Nov 12', source: 'created' }] },
  ];
  const [row] = buildTeamsMakeupRows({ copies: two, makeupRules: { [`${SECTION}|C3`]: multi('all'), [`${SECOND}|D3`]: multi(1, ['A']) } });
  assert.equal(row.current, 'mixed');
  assert.deepEqual(row.stored.map((entry) => [entry.sectionRef, makeupChoiceOptions(entry.choice).length]), [[SECTION, 3], [SECOND, 1]], 'each section\'s stored rule is kept on the row');
  const oneOption = { assignmentId: 'muA', section: '', effect: 'raise', cap: 70 };
  assert.equal(makeupMixedRefusal(row, oneOption), MAKEUP_MIXED_SEVERAL, 'one option for every section would narrow "all of A, B, C"');
  assert.equal(makeupMixedRefusal(row, null), MAKEUP_MIXED_SEVERAL, 'nor may it clear it');
  assert.equal(makeupMixedRefusal(row, row.stored[0].choice), '', 'the several-option rule itself may be given to every section');
  assert.equal(makeupMixedRefusal(row, { ...row.stored[0].choice, need: 1 }), MAKEUP_MIXED_SEVERAL, 'not with a different "how many"');
  // Sections that differ with one option each: as before, any choice saves.
  const [plain] = buildTeamsMakeupRows({ copies: two, makeupRules: { [`${SECTION}|C3`]: multi(1, ['A']), [`${SECOND}|D3`]: multi(1, ['B']) } });
  assert.equal([plain.current, makeupMixedRefusal(plain, oneOption)].join('|'), 'mixed|');
  // The screen asks before it saves (the refusal is the first thing chooseMakeup does).
  const source = executableSource(readFileSync(new URL('../../src/components/teacher/TeamsGradebookMirror.jsx', import.meta.url), 'utf8'));
  const choose = source.slice(source.indexOf('const chooseMakeup = useCallback'), source.indexOf('makeupQueue.current = makeupQueue.current.then'));
  assert.ok(choose.indexOf('makeupMixedRefusal(row, chosen)') > 0 && choose.indexOf('makeupMixedRefusal(row, chosen)') < choose.indexOf('setPendingMakeups'), 'refused before anything is shown or saved');
  assert.match(choose, /if \(refused\) \{ setNotice\(\{ tone: 'danger', text: refused \}\); return; \}/);
});

// Review of #727 (Codex): the card offers only what the rule can still give.
test('the card offers what the open options can still reach, keeps an "any" rule open to improvement, and links every open option', () => {
  const quiz = (grade = 40) => lesson(QUIZ, 'Quiz 3', { 'u-ben': grade });
  const publishThen = (rule, options, original = 40) => apply([quiz(original), ...options], stateOf(rule)).targets;
  // 1. "All" of two, A final at 0, B open: 100 on B gives (0 + 100) / 2 = 50, not 70.
  const allZero = quizItem(cardOf({ classState: stateOf(multi('all', ['A', 'B'])), targets: publishThen(multi('all', ['A', 'B']), [option('A', { grades: { 'u-ben': 0 } }), openOption('B')]) }));
  assert.deepEqual([allZero.makeup.more, allZero.makeup.cap, allZero.whatIf], [1, 50, { min: 40, max: 50 }]);
  // And Sync agrees: B at 100 sends 50.
  assert.deepEqual(rowsOf(apply([quiz(), option('A', { grades: { 'u-ben': 0 } }), option('B', { grades: { 'u-ben': 100 } })], stateOf(multi('all', ['A', 'B']))), QUIZ), { 'u-ben': 50 });
  // Nothing open can lift it past what the student has: nothing offered.
  const noHope = quizItem(cardOf({ classState: stateOf(multi('all', ['A', 'B'])), targets: publishThen(multi('all', ['A', 'B']), [option('A', { grades: { 'u-ben': 0 } }), openOption('B')], 55) , copy: cardCopy(55) }));
  assert.equal(noHope.whatIf, null, '55 now, 50 at best: no make-up step');
  // 2. "Any one", A final at 50 (the grade is raised to 50), B open: B can still reach 70.
  const targets = publishThen(multi(1, ['A', 'B']), [option('A', { grades: { 'u-ben': 50 } }), openOption('B')]);
  assert.equal(targets.find((target) => target.key === QUIZ).rows[0].grade, 50);
  const anyOne = cardOf({ classState: stateOf(multi(1, ['A', 'B'])), targets });
  assert.deepEqual([quizItem(anyOne).makeup.more, quizItem(anyOne).makeup.cap, quizItem(anyOne).whatIf], [1, 70, { min: 40, max: 70 }]);
  assert.equal(anyOne.moves.filter((move) => move.needs).length, 1, 'still a step');
  assert.equal(studentWords(anyOne).items.find((entry) => entry.name === 'Quiz 3').raiseLine, 'Finish 1 more of these to raise Quiz 3 (up to 70): Practice B. Done: Practice A.');
  // "Any 2", A and B final at 0, C and D... (three options: C open): 2 more would be needed but only 1 is open.
  const anyTwo = quizItem(cardOf({ classState: stateOf(multi(2)), targets: publishThen(multi(2), [option('A', { grades: { 'u-ben': 0 } }), option('B', { grades: { 'u-ben': 0 } }), openOption('C')]) }));
  assert.deepEqual([anyTwo.makeup.more, anyTwo.makeup.cap], [1, 50], 'best two of 0, 0, 100 is 50');
  // The fewest open options that reach the best: two of them here.
  const twoOpen = quizItem(cardOf({ classState: stateOf(multi(2)), targets: publishThen(multi(2), [option('A', { grades: { 'u-ben': 10 } }), openOption('B'), openOption('C')]) }));
  assert.deepEqual([twoOpen.makeup.more, twoOpen.makeup.cap], [2, 70]);
  // 3. "Link only" with several open options: a button for each.
  const link = cardOf({ classState: stateOf(multi(1, ['A', 'B'], { effect: 'link' })), targets: [quiz(), openOption('A'), openOption('B')] });
  assert.deepEqual(quizItem(link).makeup.choices.map((choice) => choice.open), [true, true]);
  assert.deepEqual([quizItem(link).makeup.cap, quizItem(link).whatIf], [null, null], 'a link promises nothing');
  assert.deepEqual(studentWords(link).items.find((entry) => entry.name === 'Quiz 3').actions.map((action) => action.target.assignmentId).slice(0, 2), ['muA', 'muB']);
});
