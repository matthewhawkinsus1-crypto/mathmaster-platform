/*
 * WHAT A BLANK PLANE SPACE ANSWER IS.
 * (functions/shared/serverGrading/declarations/planeSpace.mjs `planeSpaceBlankRule`.)
 *
 * Build it: the three planes exactly as the question opened them. Turn the
 * planes: no moves. Read by blankWork.mjs, held in blankRules.mjs beside every
 * other tool's rule, and asked here of the bound grader too, switch on.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';

// Set before the modules that ask it at import.
globalThis.__PLANE_SPACE__ = true;

const { planeSpaceBlankRule, planeSpaceDeclaration } = await import('../../functions/shared/serverGrading/declarations/planeSpace.mjs');
const { buildStartOf } = await import('../../functions/shared/toolMath/planeSpace/planeSpaceMath.mjs');
const { workIsBlank } = await import('../../functions/shared/serverGrading/blankWork.mjs');
const { BLANK_RULES } = await import('../../functions/shared/serverGrading/blankRules.mjs');
const { gradeToolWork } = await import('../../functions/shared/serverGrading/serverResponseGrading.mjs');

const rule = planeSpaceBlankRule();
const FLOORS = [[0, 0, 1, -3], [0, 0, 1, 0], [0, 0, 1, 3]];
const BUILD = { mode: 'build', goal: 'onePoint', startPlanes: { A: [1, 0, 1, 2], B: [0, 1, 0, 0], C: [0, 0, 1, 3] } };
const TURN = { mode: 'turn', system: { A: [1, 1, 1, 6], B: [2, -1, 1, 3], C: [1, 2, -1, 2] } };

test('the declaration carries the rule in the shape the blank-submit rule reads', () => {
  assert.deepEqual(BLANK_RULES.planeSpace.opening(BUILD, 'build'), rule.opening(BUILD, 'build'));
  assert.deepEqual(rule.ignore, []);
  assert.equal(typeof rule.opening, 'function');
  assert.deepEqual(Object.keys(planeSpaceDeclaration().modes), ['build', 'turn']);
});

test('the opening planes are the ones the tool opens on, however the question writes them', () => {
  const questions = [
    BUILD,
    { mode: 'build', startPlanes: [[1, 0, 1, 2], [0, 1, 0, 0], [0, 0, 1, 3]] },
    { mode: 'build' },
    { mode: 'build', startPlanes: 'nonsense' },
    { mode: 'build', startPlanes: { A: [1, 0, 0, 15], B: [0, 1, 0, -15], C: [0, 0, 1, 9] } },
    { mode: 'build', startPlanes: { A: [9, 0, 0, 1], B: [0, 1, 0, 0], C: [0, 0, 1, 3] } },
    { mode: 'build', startPlanes: { A: [0, 0, 0, 1], B: [0, 1, 0, 0], C: [0, 0, 1, 3] } },
    { mode: 'build', startPlanes: { A: [1, 0, 0, 16], B: [0, 1, 0, 0], C: [0, 0, 1, 3] } },
    { mode: 'build', startPlanes: [[1, 0, 0, 1], [0, 1, 0, 0]] },
    {},
  ];
  for (const question of questions) assert.deepEqual(rule.opening(question, 'build').planes, buildStartOf(question), JSON.stringify(question));
  assert.equal(rule.opening(TURN, 'turn'), null);
});

test('Build it: the planes as they opened are blank; one number changed is an answer', () => {
  const blank = (question, planes) => workIsBlank({ rule, question, mode: 'build', work: { planes } });
  assert.equal(blank(BUILD, [[1, 0, 1, 2], [0, 1, 0, 0], [0, 0, 1, 3]]), true);
  assert.equal(blank(BUILD, [[1, 0, 1, 2], [0, 1, 0, 0], [0, 0, 1, 4]]), false);
  assert.equal(blank(BUILD, [[1, 0, 1, 2], [0, 1, 0, 1], [0, 0, 1, 3]]), false);
  assert.equal(blank({ mode: 'build' }, FLOORS), true);
  assert.equal(blank({ mode: 'build' }, [[1, 0, 0, 1], [0, 1, 0, 2], [0, 0, 1, 3]]), false);
  // The same planes in another order are a change the student made.
  assert.equal(blank({ mode: 'build' }, [FLOORS[1], FLOORS[0], FLOORS[2]]), false);
  assert.equal(workIsBlank({ rule, question: BUILD, mode: 'build', work: null }), true);
  assert.equal(workIsBlank({ rule, question: BUILD, mode: 'build', work: {} }), true);
});

test('Turn the planes: no moves is blank; one move is an answer, legal or not', () => {
  const blank = (moves) => workIsBlank({ rule, question: TURN, mode: 'turn', work: { moves } });
  assert.equal(blank([]), true);
  assert.equal(blank([{ type: 'add', target: 1, source: 0, k: -2 }]), false);
  assert.equal(blank([{ type: 'scale', target: 0, k: 0 }]), false);
  assert.equal(workIsBlank({ rule, question: TURN, mode: 'turn', work: null }), true);
});

test('the grader calls the same work blank: nothing entered is never finished, and a change is an answer', () => {
  const graded = (question, work) => gradeToolWork({ toolId: 'planeSpace', question, work });
  const OPEN = { mode: 'build', goal: 'onePoint' };
  for (const [question, work] of [[OPEN, { planes: FLOORS }], [TURN, { moves: [] }]]) {
    const result = graded(question, work);
    assert.equal(result.graded, true, question.mode);
    assert.equal(result.blank, true, question.mode);
    assert.equal(result.isComplete, false, question.mode);
  }
  for (const [question, work] of [
    [OPEN, { planes: [FLOORS[0], FLOORS[1], [0, 0, 1, 4]] }],
    [TURN, { moves: [{ type: 'add', target: 1, source: 0, k: -2 }] }],
  ]) {
    const result = graded(question, work);
    assert.equal(result.graded, true, question.mode);
    assert.equal(result.blank, undefined, question.mode);
    assert.equal(result.isComplete, true, question.mode);
  }
});
