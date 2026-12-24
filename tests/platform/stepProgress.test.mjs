/*
 * STEP CREDIT IS FOR PROGRESS.
 *
 * functions/shared/serverGrading/stepProgress.mjs decides whether a verified
 * step brings the work closer to a solution. Each path below is played through
 * the server's own step check and the attempt policy, one step at a time.
 *
 *   USUAL WORK    the whole solve, with the credit it earned before the
 *                 progress rule existed, to the point;
 *   OTHER WORK    correct steps that get no closer: accepted, no try spent,
 *                 no credit, and the solve can still be finished from there.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { emptyQuestionRecord, recordQuestionStep } from '../../functions/shared/attemptPolicy.mjs';
import { applyBalancedOperation, parseEquationInput, splitAdditiveTerms } from '../../functions/shared/algebra/algebraAstEngine.mjs';
import { resolveEquationAfterMove } from '../../functions/shared/algebra/algebraSupportLevels.mjs';
import {
  applyBalancedOperationToBranches,
  buildStudentAuthoredAbsoluteValueSplit,
  cloneRelationState,
  parseRelationSource,
  takeSquareRootOfRelation,
  validateRelationTransition,
} from '../../functions/shared/toolMath/algebra-relations/algebraRelationFoundation.mjs';
import {
  STEP_ACTIONS,
  equationStepWork,
  interceptSubEquationQuestion,
  relationStepWork,
  verifyStepAlgebraStep,
} from '../../functions/shared/serverGrading/stepAlgebraStepVerification.mjs';
import { SHAPE_ALLOWANCE, TIDY_STEPS, TURN_ALLOWANCE, measureWork, relationMoveIsProductive, rewriteEffect, stepProgress } from '../../functions/shared/serverGrading/stepProgress.mjs';
import { resolveStandardCoefficients } from '../../functions/shared/toolMath/stepAlgebra2/linearInterceptsMath.mjs';
import { executableSource } from './helpers/sourceContract.mjs';
import { honestPath } from './helpers/radicalHonestPath.mjs';

const question = (equation, extra = {}) => ({ questionId: 'q', type: 'stepAlgebra', prompt: 'Solve.', equation, ...extra });
const QUADRATIC = { relationWorkspace: true, algebraTools: ['factor', 'zeroProduct'] };

const newWork = (item, kept = true) => ({ item, kept, record: emptyQuestionRecord(), credits: [], earned: [] });
const send = (work, stepWork, label) => {
  const verdict = verifyStepAlgebraStep({ question: work.item, record: work.kept ? work.record : { ...emptyQuestionRecord(), algebraState: { relationState: stepWork.before } }, stepWork: JSON.parse(JSON.stringify(stepWork)) });
  assert.equal(verdict.verified, true, `${label}: ${verdict.reason}`);
  assert.equal(verdict.stepGrade.accepted, true, `${label}: a correct step is accepted`);
  work.record = recordQuestionStep({ record: work.record, ...verdict, maximumAttempts: 3 }).record;
  work.earned.push(verdict.stepGrade.earned);
  assert.equal(work.record.attemptCount, 0, `${label}: no try is spent`);
  work.credits.push(work.record.partialCredit);
};

// --- The equation board: ['left' | 'right', text] rewrites, ['add', '6'] moves,
// ['reset'], and ['undo', n]: back to the line the n-th step reached.
const onBoard = (work, zeroVariable = null) => {
  const { item } = work;
  const opened = zeroVariable ? interceptSubEquationQuestion(item, resolveStandardCoefficients(item), zeroVariable) : item;
  const start = parseEquationInput(opened);
  let equation = start;
  const lines = [];
  const play = (steps) => {
    steps.forEach(([what, value]) => {
      if (what === 'reset') { equation = start; return; }
      if (what === 'undo') { equation = lines[value - 1]; return; }
      const before = equation;
      if (what === 'left' || what === 'right') {
        equation = { ...before, [what]: value };
        send(work, equationStepWork({ action: STEP_ACTIONS.REWRITE, kind: 'student-rewrite', label: 'x', before, after: equation, supportLevel: 3, zeroVariable }), `${what} = ${value}`);
        lines.push(equation);
        return;
      }
      const move = { ...applyBalancedOperation({ equationState: before, operation: what, operand: value }), placementBySide: {} };
      equation = resolveEquationAfterMove(move, 3, move.requiredCancellationSides);
      send(work, equationStepWork({ action: STEP_ACTIONS.BALANCED_MOVE, before, after: equation, move, supportLevel: 3, zeroVariable }), `${what} ${value}`);
      lines.push(equation);
    });
    return work.record.partialCredit;
  };
  return play;
};
const board = (item, steps) => {
  const work = newWork(item);
  onBoard(work)(steps);
  return work;
};

// --- The relation board: 'reset', [branch, side, text] rewrites, ['add', '6', branches] moves, or a function of the state.
const relation = (item, steps, kept = true) => {
  const work = newWork(item, kept);
  let state = parseRelationSource(item.equation, 'x');
  const start = state;
  const commit = (after, transition, label, kind = 'relation-step') => {
    const checked = validateRelationTransition(state, after, transition);
    assert.equal(checked.valid, true, `${label}: ${checked.reason}`);
    send(work, relationStepWork({ kind, label, before: state, after, transition }), label);
    state = after;
  };
  steps.forEach((entry) => {
    if (entry === 'reset') { state = start; return; }
    if (typeof entry === 'function') { const [after, transition, kind] = entry(state); commit(after, transition, kind, kind); return; }
    const [first, second, third = [0]] = entry;
    if (typeof first === 'number') {
      const after = cloneRelationState(state);
      after.branches[first].expressions[second] = third;
      commit(after, { kind: 'equivalentRewrite' }, third, 'student-rewrite');
      return;
    }
    const placementByBranch = Object.fromEntries(third.map((branch) => [branch, Object.fromEntries(state.branches[branch].expressions.map((expression, side) => [side,
      ['add', 'subtract'].includes(first) ? { kind: 'end', termIndex: splitAdditiveTerms(expression).length - 1 } : { kind: 'whole-operation' }]))]));
    const applied = applyBalancedOperationToBranches(state, first, second, { branchIndices: third, placementByBranch, requireExplicitPlacement: true });
    const after = cloneRelationState(applied.state);
    applied.branchResults.forEach((result, position) => { if (result.requiresInequalityFlip) after.branches[third[position]].relations = result.expectedRelations; });
    commit(after, { kind: 'balancedOperation', operation: first, operandExpression: second, branchIndices: third }, `${first} ${second}`);
  });
  return work;
};
const factored = (text) => (state) => {
  const after = cloneRelationState(state);
  after.branches[0].expressions[0] = text;
  return [after, { kind: 'factor', branchIndex: 0 }, 'factor'];
};
const zeroProduct = (...factors) => (state) => [
  { ...state, branches: factors.map((factor) => ({ expressions: [factor, '0'], relations: ['='] })), connective: 'OR' },
  { kind: 'zeroProduct', branchIndex: 0 },
  'zero-product',
];
const squareRoot = (state) => [takeSquareRootOfRelation(state, 0).state, { kind: 'squareRoot', branchIndex: 0 }, 'square-root'];
const split = (value) => (state) => [
  buildStudentAuthoredAbsoluteValueSplit(state, 0, 'or', { branches: [{ value, relation: '=' }, { value: `-${value}`, relation: '=' }] }).state,
  { kind: 'absoluteSplit', branchIndex: 0, structure: 'or' },
  'absolute-value-split',
];

// The credit on the right of each row is what the same steps earned before.
const USUAL_ON_THE_BOARD = [
  ['two steps', question('3x + 6 = 21'), [['subtract', '6'], ['right', '15'], ['divide', '3']], 83],
  ['two steps, all simplified', question('3x + 6 = 21'), [['subtract', '6'], ['right', '15'], ['divide', '3'], ['right', '5']], 90],
  ['a common factor first', question('3x + 6 = 21'), [['left', '3*(x + 2)'], ['divide', '3'], ['right', '7'], ['subtract', '2']], 90],
  ['the number taken off in two goes, solved', question('3x + 6 = 21'), [['subtract', '3'], ['left', '3x + 3'], ['right', '18'], ['subtract', '3'], ['right', '15'], ['divide', '3'], ['right', '5']], 90],
  ['a slip, then the way back', question('3x + 6 = 21'), [['add', '6'], ['right', '27'], ['subtract', '12'], ['left', '3x'], ['right', '15'], ['divide', '3'], ['right', '5']], 90],
  ['distributing in small steps', question('3(2x - 4) + 5x = 24'), [['left', '3*2x - 3*4 + 5x'], ['left', '6x - 12 + 5x'], ['left', '11x - 12']], 50],
  ['terms put in order', question('4 + 3x + 2 = 18'), [['left', '3x + 4 + 2'], ['left', '3x + 6'], ['subtract', '6']], 67],
  ['a common denominator', question('x/2 + x/3 = 5'), [['left', '3x/6 + 2x/6'], ['left', '5x/6'], ['multiply', '6']], 67],
  ['clearing decimals', question('0.5x + 1.5 = 4'), [['multiply', '10'], ['left', '5x + 15'], ['right', '40'], ['subtract', '15']], 67],
  ['multiplying out two sums', question('2(x + 3) + 4(x - 1) = 26'), [['left', '2*x + 2*3 + 4*x - 4*1'], ['left', '2x + 6 + 4x - 4'], ['left', '2x + 4x + 6 - 4'], ['left', '6x + 2']], 67],
  ['clearing denominators', question('x/2 + x/3 = 5'), [['multiply', '6'], ['left', '6*(x/2) + 6*(x/3)'], ['left', '3x + 2x'], ['left', '5x']], 50],
  ['a formula', question('P = 2l + 2w', { solveFor: 'w', variable: 'w' }), [['subtract', '2l'], ['divide', '2']], 67],
  ['dividing in two goes', question('4x = 16'), [['divide', '2'], ['left', '2x'], ['right', '8'], ['divide', '2'], ['right', '4']], 83],
  ['dividing in three goes', question('8x + 8 = 40'), [['subtract', '8'], ['right', '32'], ['divide', '2'], ['left', '4x'], ['right', '16'], ['divide', '2'], ['left', '2x'], ['right', '8'], ['divide', '2'], ['right', '4']], 90],
  ['the arithmetic after a slip', question('2x = 10'), [['multiply', '2'], ['left', '4x'], ['right', '20'], ['divide', '4'], ['right', '5']], 83],
  ['fractions added beside a finished letter', question('x - 1/2 = 3'), [['add', '1/2'], ['right', '6/2 + 1/2'], ['right', '7/2']], 67],
  ['like terms by a common factor', question('2x + 3x = 20'), [['left', '(2 + 3)*x'], ['left', '5x'], ['divide', '5'], ['right', '4']], 83],
  ['the signs turned round first', question('-x + 3 = 5'), [['multiply', '-1'], ['left', 'x - 3'], ['right', '-5'], ['add', '3'], ['right', '-2']], 83],
  ['an answer that is a fraction', question('11x - 12 = 24'), [['add', '12'], ['right', '36'], ['divide', '11']], 83],
  ['the opposite added', question('3x - 5 = 7'), [['left', '3x + -5'], ['add', '5'], ['right', '12'], ['divide', '3'], ['right', '4']], 90],
  ['terms put in order twice', question('4 + 3x + 2 + x = 18'), [['left', '3x + 4 + 2 + x'], ['left', '3x + x + 4 + 2'], ['left', '4x + 6'], ['subtract', '6'], ['right', '12'], ['divide', '4'], ['right', '3']], 90],
  ['slope-intercept form', question('5x + 2y = 6', { targetForm: 'slopeIntercept' }), [['subtract', '5x'], ['divide', '2'], ['right', '6/2 - 5x/2'], ['right', '3 - 5x/2']], 90],
];
const USUAL_ON_THE_RELATION_BOARD = [
  ['an inequality', question('-2x + 3 > 7'), [['subtract', '3'], [0, 0, '-2x'], [0, 1, '4'], ['divide', '-2'], [0, 0, 'x'], [0, 1, '-2']], 75],
  ['an absolute value', question('|2x - 3| = 7'), [split('7'), ['add', '3', [0, 1]], [0, 0, '2x'], [0, 1, '10'], [1, 0, '2x'], [1, 1, '-4']], 75],
  ['completing the square', question('x^2 + 6x = 7', QUADRATIC), [['add', '9'], [0, 0, 'x^2 + 6x + 9'], [0, 0, '(x + 3)^2'], [0, 1, '16'], squareRoot], 50],
  ['dividing, then completing the square', question('2x^2 + 12x = 14', QUADRATIC), [['divide', '2'], [0, 0, 'x^2 + 6x'], [0, 1, '7'], ['add', '9'], [0, 0, '(x + 3)^2'], [0, 1, '16'], squareRoot], 88],
  ['a square with fractions', question('x^2 + 3x = 4', QUADRATIC), [['add', '9/4'], [0, 0, 'x^2 + 3x + 9/4'], [0, 0, '(x + 3/2)^2'], [0, 1, '16/4 + 9/4'], [0, 1, '25/4'], squareRoot], 63],
  ['a square by way of two factors', question('x^2 + 6x - 7 = 0', QUADRATIC), [['add', '7'], ['add', '9'], [0, 0, 'x^2 + 6x + 9'], [0, 0, '(x + 3)*(x + 3)'], [0, 0, '(x + 3)^2'], [0, 1, '16'], squareRoot], 88],
  ['factoring by grouping', question('x^2 - 5x + 6 = 0', QUADRATIC), [[0, 0, 'x^2 - 2x - 3x + 6'], [0, 0, 'x*(x - 2) - 3*(x - 2)'], factored('(x - 2)*(x - 3)'), zeroProduct('x - 2', 'x - 3')], 50],
  ['standard form, then factoring', question('x^2 = 5x - 6', QUADRATIC), [['subtract', '5x'], [0, 1, '-6'], ['add', '6'], [0, 1, '0'], factored('(x - 2)*(x - 3)'), zeroProduct('x - 2', 'x - 3')], 75],
];

test('usual work on the equation board earns what it earned before', () => {
  USUAL_ON_THE_BOARD.forEach(([name, item, steps, credit]) => assert.equal(board(item, steps).record.partialCredit, credit, name));
});

test('usual work on the relation board earns what it earned before', () => {
  USUAL_ON_THE_RELATION_BOARD.forEach(([name, item, steps, credit]) => assert.equal(relation(item, steps).record.partialCredit, credit, name));
});

test('a record that keeps nothing of the steps before starts from the line in front of the student', () => {
  // Work saved before this rule, and a host that keeps no step record.
  USUAL_ON_THE_RELATION_BOARD.forEach(([name, item, steps]) => {
    assert.deepEqual(relation(item, steps, false).earned, relation(item, steps).earned, name);
  });
});

test('every step of a radical equation\'s path earns its credit', () => {
  ['2 sqrt(x - 3) + 1 = 9', 'sqrt(x + 7) = x + 1', 'nthRoot(x + 1, 3) = 2'].forEach((source) => {
    const { steps } = honestPath(source);
    const work = relation(question(source, { relationWorkspace: true, solveFor: 'x' }), steps.map((entry) => () => [entry.after, entry.transition, entry.kind]));
    assert.ok(work.record.stepGrades.every((entry) => entry.productive && entry.earned === 1), source);
  });
});

test('equation steps that get no closer are accepted and earn nothing', () => {
  const numbers = (sides) => sides.map((side) => ['right', side]);
  [
    ['a number written another way', numbers(['20 + 1', '19 + 2', '18 + 3', '17 + 4'])],
    ['a number written longer, then shorter', numbers(['5 + 5 + 5 + 5 + 1', '10 + 5 + 5 + 1', '15 + 5 + 1', '17 + 4'])],
    ['a number written as a fraction', numbers(['42/2', '336/16', '168/8', '84/4'])],
    ['each time from the start', numbers(['20 + 1', '19 + 2', '18 + 3']).flatMap((entry) => [['reset'], entry])],
    ['moves away', [['add', '1'], ['add', '2'], ['add', '3']]],
    ['both sides made larger, then smaller', [['multiply', '2'], ['multiply', '3'], ['divide', '2'], ['multiply', '5'], ['divide', '3']]],
  ].forEach(([name, steps]) => {
    const work = board(question('3x + 6 = 21'), steps);
    assert.equal(work.record.partialCredit, 0, name);
  });
});

test('relation steps that get no closer are accepted and earn nothing', () => {
  [
    ['a number written another way', [[0, 1, '6 + 1'], [0, 1, '5 + 2'], [0, 1, '4 + 3']]],
    ['moves away', [['add', '1'], ['add', '2'], ['add', '3']]],
    ['both sides made larger', [['multiply', '2'], ['multiply', '3']]],
  ].forEach(([name, steps]) => assert.equal(relation(question('-2x + 3 > 7'), steps).record.partialCredit, 0, name));
  assert.equal(relation(question('-2x + 3 > 7'), [['add', '1'], [0, 0, '-2x + 4'], [0, 1, '8'], ['add', '2'], [0, 0, '-2x + 6'], [0, 1, '10']]).record.partialCredit, 25, 'the arithmetic after them uses the one allowance');
  assert.equal(board(question('3x + 6 = 21'), [['add', '1'], ['left', '3x + 7'], ['right', '22'], ['add', '2'], ['left', '3x + 9'], ['right', '24']]).record.partialCredit, 33);
});

test('reshaping earns from one allowance for the whole question', () => {
  const order = ['3x + 4 + 2', '2 + 3x + 4', '4 + 2 + 3x', '2 + 4 + 3x'];
  assert.equal(board(question('4 + 3x + 2 = 18'), order.map((side) => ['left', side])).record.partialCredit, 17);
  assert.equal(board(question('4 + 3x + 2 = 18'), order.flatMap((side) => [['reset'], ['left', side]])).record.partialCredit, 17, 'Reset does not renew it');
  const denominators = ['3x/6 + 2x/6', '6x/12 + 4x/12', '9x/18 + 6x/18', '12x/24 + 8x/24'];
  assert.equal(board(question('x/2 + x/3 = 5'), denominators.map((side) => ['left', side])).record.algebraState.progress.shapes, SHAPE_ALLOWANCE);
  const work = relation(question('x^2 - 5x + 6 = 0', QUADRATIC), [
    factored('(x - 2)*(x - 3)'), [0, 0, '6 - 5x + x^2'], factored('(x - 3)*(x - 2)'), [0, 0, 'x^2 + 6 - 5x'], factored('(2 - x)*(3 - x)'), [0, 0, '6 + x^2 - 5x'],
  ]);
  assert.equal(work.record.partialCredit, 25, 'factoring and multiplying out again stops earning');
  const orders = ['(x - 2)*(x - 3)', '(x - 3)*(x - 2)', '(2 - x)*(3 - x)', '(3 - x)*(2 - x)'];
  assert.equal(relation(question('x^2 - 5x + 6 = 0', QUADRATIC), orders.flatMap((order) => ['reset', factored(order)])).record.partialCredit, 25, 'the Factor tool uses it too');
});

test('writing the square earns once', () => {
  const work = relation(question('x^2 + 6x + 9 = 16', QUADRATIC), [[0, 0, '(x + 3)^2'], [0, 0, '9 + 6x + x^2'], [0, 0, '(3 + x)^2'], [0, 0, '6x + 9 + x^2'], [0, 0, '(3 + x)^2 + 0']]);
  assert.deepEqual(work.earned.map((points) => points > 0), [true, false, true, false, true], 'the square, then the allowance');
  assert.equal(work.record.algebraState.progress.shapes, SHAPE_ALLOWANCE);
});

test('relation moves that lead nowhere use the one allowance', () => {
  const work = relation(question('x/2 + 5 > 9'), [['add', '1'], ['add', '2'], ['add', '3'], ['add', '7']]);
  assert.equal(work.earned.filter((points) => points > 0).length, SHAPE_ALLOWANCE);
});

test('coming back towards the furthest point is not progress', () => {
  const sides = (list) => list.map((side) => ['left', side]);
  [
    ['written longer, then tidied', sides(['x/2 + 1 + 1 + 1 + 1 + 1', 'x/2 + 2 + 1 + 1 + 1', 'x/2 + 3 + 1 + 1', 'x/2 + 4 + 1']), 17],
    ['a large denominator, then a smaller one', sides(['64x/128 + 5', '32x/64 + 5', '16x/32 + 5', '8x/16 + 5', '4x/8 + 5']), 17],
  ].forEach(([name, steps, most]) => assert.equal(board(question('x/2 + 5 = 9'), steps).record.partialCredit, most, name));
  const around = [['subtract', '3x'], ['subtract', '21'], ['add', '15'], ['add', '3x'], ['subtract', '15'], ['subtract', '3x']];
  assert.equal(board(question('3x + 6 = 21'), around).record.partialCredit, 33, 'the terms carried from side to side');
  assert.equal(board(question('x + 1 = 6'), [['subtract', '1'], ['subtract', 'x'], ['subtract', '5'], ['multiply', '-1']]).record.partialCredit, 33, 'past the solution');
});

test('work that left the route earns again once it is closer than where it left', () => {
  const work = board(question('3x + 6 = 21'), [['right', '20 + 1'], ['right', '18 + 3'], ['subtract', '6'], ['right', '15'], ['divide', '3'], ['right', '5']]);
  assert.deepEqual(work.credits.slice(0, 2), [0, 0]);
  assert.equal(work.record.partialCredit, 90);
  assert.equal(work.record.algebraState.progress.offRoute, undefined, 'the mark is gone');
  // Undo back to a state on the route returns at once.
  const undone = board(question('3x + 6 = 21'), [['right', '20 + 1'], ['reset'], ['subtract', '6'], ['right', '15']]);
  assert.equal(undone.record.partialCredit, 50);
  const midway = board(question('3x + 6 = 21'), [['subtract', '6'], ['right', '20 - 5'], ['right', '19 - 4'], ['undo', 1], ['right', '15']]);
  assert.equal(midway.record.stepGrades.at(-1).earned, 1, 'a line in the middle of the route');
  // Undo to a line off the route is off the route.
  const away = board(question('3x + 6 = 21'), [['add', '1'], ['reset'], ['left', '3*(x + 2)'], ['undo', 1], ['subtract', '3x']]);
  assert.deepEqual(away.credits, [0, 17, 17]);
});

test('both intercept sub-solves use the question\'s one allowance', () => {
  const item = question('3x + 4y = 24', { mode: 'linearIntercepts' });
  const work = newWork(item);
  onBoard(work, 'y')([['left', 'x * 3']]);
  const after = work.record.stepGrades.filter((entry) => entry.earned > 0).length;
  onBoard(work, 'x')([['left', 'y * 4']]);
  assert.equal(work.record.stepGrades.filter((entry) => entry.earned > 0).length, after);
  const solved = newWork(item);
  onBoard(solved, 'y')([['divide', '3'], ['right', '8']]);
  onBoard(solved, 'x')([['divide', '4'], ['right', '6']]);
  assert.ok(solved.record.stepGrades.every((entry) => entry.earned > 0));
});

test('moves that get no further, and small tidying steps, earn a fixed number of times', () => {
  let sides = ['64x', '640'];
  let record = {};
  const halved = [1, 2, 3, 4, 5].map(() => {
    const after = sides.map((side) => `(${side}) / 2`);
    const { earns, progress } = stepProgress({ record, kind: 'move', before: sides, after, productive: true });
    record = { algebraState: { progress } };
    sides = after;
    return earns;
  });
  assert.deepEqual(halved, [true, true, false, false, false]);
  assert.equal(TURN_ALLOWANCE, 2);
  const slowly = board(question('3(x + 2) = 21'), ['x + x + x + 2 + 2 + 2', '2x + x + 2 + 2 + 2', '3x + 2 + 2 + 2', '3x + 4 + 2', '3x + 6'].map((side) => ['left', side]));
  assert.equal(slowly.record.partialCredit, 67);
  assert.equal(TIDY_STEPS, 2);
});

test('a move is measured against the furthest the work has been', () => {
  const play = (sides, moves) => {
    let before = sides;
    let record = {};
    return moves.map(([after, productive = true]) => {
      const { earns, progress } = stepProgress({ record, kind: 'move', before, after, productive });
      record = { algebraState: { progress } };
      before = after;
      return [earns, progress];
    });
  };
  const earned = (...args) => play(...args).map(([earns]) => earns);
  assert.deepEqual(earned(['x/2 + 5', '9'], [[['5', '9 - x/2']], [['x/2 + 5', '9']]]), [true, false], 'back to a line already seen');
  const [there, back] = [['5x', '6 - 2y'], ['5x + 2y', '6']];
  assert.deepEqual(earned(back, [[there], [back], [there]]), [true, false, false], 'there, back and there again');
  assert.deepEqual([['x', '5 - x'], ['x', '5/2']].map((after) => play(['2x', '5'], [[after]])[0][1].alone), [0, 1], 'x on both sides is not alone');
  assert.deepEqual(earned(['3x + 6', '21'], [[['3x + 9', '24']], [['3x + 7', '22']]]), [false, false], 'nearer than the line before, further than the start');
  assert.deepEqual(earned(['-x + 3', '5'], [[['x - 3', '-5'], false]]), [true], 'the letter no longer taken away');
  assert.deepEqual(play(['x/2 + 5', '9'], [[['3x/2 + 15', '27'], false]]).map(([earns, progress]) => [earns, progress.best]), [[true, 4]], 'the furthest point stays');
});

test('what a record keeps is read with care', () => {
  const reorder = (progress) => stepProgress({ record: { algebraState: { progress } }, kind: 'rewrite', before: ['4 + 3x', '18'], after: ['3x + 4', '18'] });
  const { start } = reorder(undefined).progress;
  const kept = { start, shapes: SHAPE_ALLOWANCE, turns: 0, tidy: 0, best: 4 };
  assert.equal(reorder(kept).earns, false);
  assert.equal(reorder({ ...kept, start: 'another equation' }).earns, false, 'the allowance is the question\'s');
  assert.equal(reorder({ ...kept, shapes: -5 }).progress.shapes, SHAPE_ALLOWANCE, 'a number below nothing counts as nothing');
  assert.deepEqual(reorder({ ...kept, shapes: 0, low: [{ side: [0, 1] }, null] }).progress.low.map((entry) => entry.side.length), [5, 5]);
});

test('a move is judged on the branches it was made on', () => {
  const state = { variable: 'x', branches: [{ expressions: ['x + 3', '5'], relations: ['='] }, { expressions: ['x', '9'], relations: ['='] }] };
  const productive = (branchIndices) => relationMoveIsProductive({ before: state, transition: { kind: 'balancedOperation', operation: 'subtract', operandExpression: '3', branchIndices } });
  assert.deepEqual([productive([0]), productive([1]), productive(undefined)], [true, false, true]);
});

test('what a rewrite does is read from the numbers and letters written', () => {
  const effect = (before, after) => rewriteEffect([before], [after]);
  assert.equal(effect('3*(x + 2)', '3x + 6'), 'progress');
  assert.equal(effect('(5x + 3) - (2x)', '5x + 3 - 2x'), 'progress', 'brackets tidied');
  assert.equal(effect('10/4', '5/2'), 'progress');
  assert.equal(effect('(5) / (-3)', '-5/3'), 'progress', 'the sign moved off the denominator');
  assert.equal(effect('3x + 6', '6 + 3x'), 'shape');
  assert.equal(effect('21', '20 + 1'), 'none');
  assert.equal(effect('4/2 + 19', '19 + 6/3'), 'shape');
  assert.equal(effect('42/2', '5 + 5 + 11'), 'none', 'a side that is only numbers');
  assert.equal(rewriteEffect(['x/2', '9'], ['x/2', '4 + 5']), 'none');
  assert.equal(effect('3 + 1/2', '6/2 + 1/2'), 'shape', 'fractions to be added');
  assert.equal(effect('x/2 + 5', 'x/2 + 4 + 1'), 'shape');
  assert.equal(measureWork(['(x + 3)^2']).groups, 1);
  assert.deepEqual([measureWork(['0.5x + 1']).structured, measureWork(['5x + 1']).structured], [true, false], 'a decimal is worth clearing');
});

test('both workspaces finish a committed step with the shared progress', () => {
  const source = (file) => executableSource(readFileSync(new URL(`../../src/${file}`, import.meta.url), 'utf8'));
  assert.equal(source('StepByStepAlgebraCore.jsx').match(/equationStepWithProgress\(\{/g)?.length, 2);
  assert.equal(source('MultiRelationAlgebraCore.jsx').match(/relationStepWithProgress\(\{/g)?.length, 1);
  assert.match(source('LinearInterceptsOrchestrator.jsx'), /algebraState: keptProgress\(questionRecord\)/);
});
