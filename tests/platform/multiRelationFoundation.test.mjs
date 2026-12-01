import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

import {
  OTHER_ALGEBRA_OPERATIONS,
  absoluteValueSplitInputModel,
  applyBalancedOperationToBranches,
  applyBalancedOperationToRelation,
  buildAbsoluteValueSplit,
  buildStudentAuthoredAbsoluteValueEqualitySplit,
  describeAbsoluteValueExpression,
  needsMultiRelationWorkspace,
  parseRelationSource,
  relationContainsInvisibleNegativeAbsolute,
  relationExpressionsEquivalent,
  relationSolutionSummary,
  relationStateContainsAbsoluteValue,
  relationStateToText,
  verifyRelationCandidates,
  takeSquareRootOfRelation,
} from '../../src/algebraRelationFoundation.js';
import { ALGEBRA_WORKSPACE_ROUTES, resolveAlgebraWorkspaceRoute } from '../../src/platform/algebra/algebraWorkspaceRoute.js';
import { region } from './helpers/sourceContract.mjs';
import { multiRelationSource } from './helpers/solverSource.mjs';

test('single inequalities parse as two-part relations', () => {
  const state = parseRelationSource('-3*x + 5 > 14', 'x');
  assert.equal(state.branches[0].expressions.length, 2);
  assert.deepEqual(state.branches[0].relations, ['>']);
});

test('compound inequalities keep three expressions and two relations', () => {
  const state = parseRelationSource('-7 < 2*x + 1 <= 9', 'x');
  assert.equal(state.branches[0].expressions.length, 3);
  assert.deepEqual(state.branches[0].relations, ['<', '<=']);
});

test('negative division requires the student to choose reversed inequality symbols', () => {
  const state = parseRelationSource('-6 < -2*x <= 10', 'x');
  const result = applyBalancedOperationToRelation(state, 'divide', '-2');
  assert.deepEqual(result.state.branches[0].relations, ['<', '<=']);
  assert.equal(result.requiresInequalityFlip, true);
  assert.deepEqual(result.expectedRelations, ['>', '>=']);
});

test('ordinary subtraction does not reverse inequality signs', () => {
  const state = parseRelationSource('-7 < 2*x + 1 <= 9', 'x');
  const result = applyBalancedOperationToRelation(state, 'subtract', '1');
  assert.deepEqual(result.state.branches[0].relations, ['<', '<=']);
});

test('absolute value bars parse without requiring abs() author syntax', () => {
  const state = parseRelationSource('|2*x - 3| = 7', 'x');
  const descriptor = describeAbsoluteValueExpression(state.branches[0].expressions[0]);
  assert.equal(descriptor.coefficient, 1);
  assert.match(descriptor.inner.replace(/\s+/g, ''), /2\*x-3/);
});

test('an invisible negative one before absolute value is recognized', () => {
  const state = parseRelationSource('-|2*x - 3| = -7', 'x');
  assert.equal(relationContainsInvisibleNegativeAbsolute(state), true);
  assert.equal(describeAbsoluteValueExpression(state.branches[0].expressions[0]).coefficient, -1);
});

test('an explicit negative one before absolute value is recognized', () => {
  const state = parseRelationSource('-1|x + 4| <= -8', 'x');
  assert.equal(describeAbsoluteValueExpression(state.branches[0].expressions[0]).coefficient, -1);
});

test('absolute value equality splits into two OR equation branches', () => {
  const split = buildAbsoluteValueSplit(parseRelationSource('|2*x - 3| = 7', 'x'), 0, 'or');
  assert.equal(split.ready, true);
  assert.equal(split.state.connective, 'OR');
  assert.equal(split.state.branches.length, 2);
  assert.deepEqual(split.state.branches.map((branch) => branch.relations), [['='], ['=']]);
});

test('absolute-value equation split editor exposes the inside expression but not the negative branch', () => {
  const state = parseRelationSource('|k + 6| = 9', 'k');
  const model = absoluteValueSplitInputModel(state);
  assert.equal(model.ready, true);
  assert.equal(model.studentAuthorsBranchValues, true);
  assert.equal(model.expectedStructure, 'or');
  assert.match(model.inner.replace(/\s+/g, ''), /k\+6/);
  assert.equal(model.bound, '9');
});

test('student must author both absolute-value equation branch values', () => {
  const state = parseRelationSource('|k + 6| = 9', 'k');

  const incomplete = buildStudentAuthoredAbsoluteValueEqualitySplit(state, 0, 'or', ['9', '']);
  assert.equal(incomplete.ready, false);
  assert.equal(incomplete.needsStudentValues, true);

  const wrong = buildStudentAuthoredAbsoluteValueEqualitySplit(state, 0, 'or', ['9', '9']);
  assert.equal(wrong.ready, false);
  assert.equal(wrong.rejectedStudentSplit, true);

  const correct = buildStudentAuthoredAbsoluteValueEqualitySplit(state, 0, 'or', ['9', '-9']);
  assert.equal(correct.ready, true);
  assert.equal(correct.state.connective, 'OR');
  assert.equal(correct.state.branches.length, 2);
  assert.deepEqual(correct.state.branches.map((branch) => branch.expressions[1]), ['9', '-9']);
});

test('student-authored symbolic split accepts B and -B without creating either for the student', () => {
  const state = parseRelationSource('|8 + p| = 2*p - 3', 'p');
  const split = buildStudentAuthoredAbsoluteValueEqualitySplit(
    state,
    0,
    'or',
    ['2p - 3', '-(2p - 3)'],
  );
  assert.equal(split.ready, true);
  assert.equal(split.state.branches.length, 2);
});

test('attempting to split an absolute value equal to a negative number is rejected without auto-declaring no solution', () => {
  const state = parseRelationSource('|5*x - 4| = -6', 'x');
  const attempted = buildStudentAuthoredAbsoluteValueEqualitySplit(state, 0, 'or', ['-6', '6']);
  assert.equal(attempted.ready, false);
  assert.equal(attempted.rejectedStudentSplit, true);
  assert.equal(attempted.state, undefined);
  assert.doesNotMatch(attempted.reason, /no solution/i);
});

test('advanced UI requires typed split values and keeps no-solution as a student choice', () => {
  const src = multiRelationSource();
  assert.match(src, /Type the right side of both equations/);
  assert.match(src, /Branch A right side/);
  assert.match(src, /Branch B right side/);
  assert.match(src, /Check split/);
  assert.match(src, /buildStudentAuthoredAbsoluteValueSplit/);
  assert.doesNotMatch(src, /setRelationState\([^\n]*special:\s*['"]noSolution/);
});

test('absolute value less-than becomes one three-part between inequality', () => {
  const split = buildAbsoluteValueSplit(parseRelationSource('|2*x - 3| < 7', 'x'), 0, 'and');
  assert.equal(split.ready, true);
  assert.equal(split.state.branches.length, 1);
  assert.equal(split.state.branches[0].expressions.length, 3);
  assert.deepEqual(split.state.branches[0].relations, ['<', '<']);
});

test('absolute value greater-than becomes two outside OR branches', () => {
  const split = buildAbsoluteValueSplit(parseRelationSource('|2*x - 3| >= 7', 'x'), 0, 'or');
  assert.equal(split.ready, true);
  assert.equal(split.state.connective, 'OR');
  assert.equal(split.state.branches.length, 2);
  assert.deepEqual(split.state.branches.map((branch) => branch.relations), [['<='], ['>=']]);
});

test('invisible negative one must be handled before reversing the bars', () => {
  const split = buildAbsoluteValueSplit(parseRelationSource('-|x - 1| > -5', 'x'), 0, 'or');
  assert.equal(split.ready, false);
  assert.match(split.reason, /negative one/i);
});

test('square root of a completed square keeps the absolute-value consequence', () => {
  const rooted = takeSquareRootOfRelation(parseRelationSource('(x + 3)^2 = 16', 'x'));
  assert.equal(rooted.ready, true);
  assert.match(relationStateToText(rooted.state), /abs/);
  assert.match(relationStateToText(rooted.state), /sqrt/);
});

test('isolated inequality becomes an interval for the existing number-line tool', () => {
  const summary = relationSolutionSummary(parseRelationSource('x >= -4', 'x'));
  assert.equal(summary.solved, true);
  assert.equal(summary.kind, 'intervals');
  assert.deepEqual(summary.intervals, [{
    min: -4,
    max: Number.POSITIVE_INFINITY,
    minClosed: true,
    maxClosed: false,
  }]);
});

test('compound inequality becomes one bounded interval', () => {
  const summary = relationSolutionSummary(parseRelationSource('-4 < x <= 4', 'x'));
  assert.equal(summary.solved, true);
  assert.deepEqual(summary.intervals, [{
    min: -4,
    max: 4,
    minClosed: false,
    maxClosed: true,
  }]);
});

test('two isolated equation branches become two solution values', () => {
  const summary = relationSolutionSummary(parseRelationSource('x = 5 OR x = -2', 'x'));
  assert.equal(summary.solved, true);
  assert.equal(summary.kind, 'values');
  assert.deepEqual(summary.values, [-2, 5]);
});

test('numeric relation summaries preserve exact candidate expressions for student verification', () => {
  const summary = relationSolutionSummary(parseRelationSource('p = 11 OR p = -5/3', 'p'));
  assert.deepEqual(summary.values, [-5 / 3, 11]);
  assert.deepEqual(summary.valueExpressions, ['-5 / 3', '11']);
});

test('absolute-value candidates are checked against the original equation for extraneous values', () => {
  const original = parseRelationSource('|8 + p| = 2*p - 3', 'p');
  assert.equal(relationStateContainsAbsoluteValue(original), true);
  assert.deepEqual(
    verifyRelationCandidates(original, [-5 / 3, 11], 'p').map(({ valid }) => valid),
    [false, true],
  );
});

test('ordinary absolute-value equations verify both legitimate branches', () => {
  const original = parseRelationSource('|x| = 2', 'x');
  assert.deepEqual(
    verifyRelationCandidates(original, [-2, 2], 'x').map(({ valid }) => valid),
    [true, true],
  );
});

test('advanced absolute-value UI requires the student to classify candidates in the original equation', () => {
  const src = multiRelationSource();
  assert.match(src, /Check each candidate in the original equation/);
  assert.match(src, /Valid solution/);
  assert.match(src, /Extraneous/);
  assert.match(src, /candidateVerificationCorrect/);
});

test('Other operations is stable rather than contextually revealing a strategy', () => {
  assert.deepEqual(
    OTHER_ALGEBRA_OPERATIONS.map((item) => item.id),
    ['squareRoot', 'reverseAbsolute', 'completeSquare', 'noSolution', 'allReals'],
  );
});

test('advanced relations route internally without a new public question type', () => {
  assert.equal(needsMultiRelationWorkspace({ type: 'stepAlgebra', equation: '|x| = 4' }), true);
  assert.equal(needsMultiRelationWorkspace({ type: 'stepAlgebra', equation: '-7 < x <= 9' }), true);
  assert.equal(needsMultiRelationWorkspace({ type: 'stepAlgebra', equation: 'x^2 + 6*x = 7' }), true);
  assert.equal(needsMultiRelationWorkspace({ type: 'stepAlgebra', equation: '4*x - 7 = 9' }), false);
});

test('QuestionEngine preserves stepAlgebra and internally routes advanced work', () => {
  // Behaviour: a stepAlgebra relation keeps its public type and opens the
  // relation workspace; a plain equation opens the mature Step Algebra engine.
  // The resolver QuestionEngine consults is the decision, so call it.
  assert.equal(resolveAlgebraWorkspaceRoute({ type: 'stepAlgebra', equation: '|x| = 4' }).route, ALGEBRA_WORKSPACE_ROUTES.RELATION);
  assert.equal(resolveAlgebraWorkspaceRoute({ type: 'stepAlgebra', equation: '4*x - 7 = 9' }).route, ALGEBRA_WORKSPACE_ROUTES.STEP_ALGEBRA);

  const src = fs.readFileSync('src/QuestionEngine.jsx', 'utf8');
  assert.match(src, /import MultiRelationAlgebra from '\.\/MultiRelationAlgebra'/);
  const stepAlgebraCase = region(src, "case 'stepAlgebra':", "case 'algebra':", 'the stepAlgebra case');
  const relationBranch = region(stepAlgebraCase, 'ALGEBRA_WORKSPACE_ROUTES.RELATION', '/>', 'the relation branch');
  assert.match(relationBranch, /<MultiRelationAlgebra/);
  assert.match(stepAlgebraCase, /<StepByStepAlgebra/);
});

test('advanced workspace always exposes Other operations and reuses IntervalNumberLine', () => {
  const src = multiRelationSource();
  assert.match(src, /Other operations/);
  // The rail draws the operations this relation can use, read once from the
  // question as given (never from progress), so it stays stable: otherOperationsFit.js.
  assert.match(src, /const otherOperations = useMemo\(\(\) => otherOperationsFor\(pristine\), \[pristine\]\);[\s\S]*\{otherOperations\.map\(\(item\) =>/);
  assert.match(src, /IntervalNumberLine/);
  assert.match(src, /inequalitySolutionRepresentationStages\(question\)/);
  assert.match(src, /ask: solutionRepresentationAsk/);
});

test('advanced solver opens Other operations by the same rule on load and reset', () => {
  const src = multiRelationSource();
  // The host's word if it gives one, otherwise the relation's (open where it
  // can use a tool beyond the two conclusions: otherOperationsFit.js, tested
  // in stepAlgebraPacketPolish.test.mjs); on load and on every reset alike.
  assert.match(src, /\n\s*otherOperationsOpenByDefault = null,/);
  assert.match(src, /const otherOpenInitially = otherOperationsOpenByDefault \?\? \(otherOperationsOpenFor\(pristine\) \|\| radicalTools\.length > 0\);/);
  assert.match(src, /const \[otherOpen, setOtherOpen\] = useState\(otherOpenInitially\)/);
  assert.match(src, /setSimplifyTool\(null\);\s*setStructurePanel\(null\);\s*setOtherOpen\(otherOpenInitially\);\s*setCompleteSquareOpen\(false\);/);
  const resetStart = src.indexOf('const reset = () =>');
  const resetEnd = src.indexOf('const active =', resetStart);
  assert.ok(resetStart >= 0 && resetEnd > resetStart);
  assert.match(src.slice(resetStart, resetEnd), /setOtherOpen\(otherOpenInitially\)/);
  assert.doesNotMatch(src, /setOtherOpen\(true\)/, 'no reset reopens it behind the host\'s back');
  // The one host that says closed whatever the relation: the Systems Workspace
  // rewrite to y = mx + b, which only ever needs + − × ÷.
  const root = new URL('../../src/', import.meta.url);
  const sources = (dir) => fs.readdirSync(new URL(dir, root), { withFileTypes: true }).flatMap((entry) => (
    entry.isDirectory() ? sources(`${dir}${entry.name}/`) : /\.(jsx|js)$/.test(entry.name) ? [`${dir}${entry.name}`] : []
  ));
  const hosts = sources('').filter((file) => fs.readFileSync(new URL(file, root), 'utf8').includes('otherOperationsOpenByDefault='));
  assert.deepEqual(hosts, ['tools/systemsWorkspace/EmbeddedInequalityRewrite.jsx']);
  assert.match(fs.readFileSync(new URL('tools/systemsWorkspace/EmbeddedInequalityRewrite.jsx', root), 'utf8'), /otherOperationsOpenByDefault=\{false\}/);
});


test('one balanced operation can be committed across two fully staged split equations', () => {
  const state = parseRelationSource(
    'p + 8 = 2*p - 3 OR p + 8 = -2*p + 3',
    'p',
  );
  const placement = {
    0: { kind: 'end' },
    1: { kind: 'end' },
  };
  const result = applyBalancedOperationToBranches(
    state,
    'subtract',
    '8',
    {
      branchIndices: [0, 1],
      placementByBranch: {
        0: placement,
        1: placement,
      },
      requireExplicitPlacement: true,
    },
  );

  assert.equal(result.branchResults.length, 2);
  assert.equal(result.requiresInequalityFlip, false);
  assert.equal(result.state.branches.length, 2);
  assert.equal(
    relationExpressionsEquivalent(result.state.branches[0].expressions[0], 'p + 8 - 8', 'p'),
    true,
  );
  assert.equal(
    relationExpressionsEquivalent(result.state.branches[1].expressions[0], 'p + 8 - 8', 'p'),
    true,
  );
});

test('multi-branch operation helper rejects incomplete explicit placement', () => {
  const state = parseRelationSource('x + 2 = 5 OR x + 2 = -5', 'x');
  assert.throws(
    () => applyBalancedOperationToBranches(
      state,
      'subtract',
      '2',
      {
        branchIndices: [0, 1],
        placementByBranch: {
          0: { 0: { kind: 'end' }, 1: { kind: 'end' } },
          1: { 0: { kind: 'end' } },
        },
        requireExplicitPlacement: true,
      },
    ),
    /every expression region/i,
  );
});

test('choosing a new algebra operation closes an open rewrite field', () => {
  const src = multiRelationSource();
  const operationsStart = src.indexOf('BASIC_OPERATIONS.map');
  const operationsEnd = src.indexOf('{operation && (', operationsStart);
  assert.ok(operationsStart >= 0 && operationsEnd > operationsStart);
  const operationButtons = src.slice(operationsStart, operationsEnd);
  // Simplify (job Q: what the rewrite field became) closes with it.
  assert.match(operationButtons, /setSimplifyTool\(null\)/);

  const otherOperationStart = src.indexOf('const chooseOtherOperation = async');
  const otherOperationEnd = src.indexOf('const applyCompleteSquareValue', otherOperationStart);
  assert.ok(otherOperationStart >= 0 && otherOperationEnd > otherOperationStart);
  assert.match(src.slice(otherOperationStart, otherOperationEnd), /setSimplifyTool\(null\)/);
});

test('split branches can stage placements simultaneously before one commit', () => {
  const src = multiRelationSource();
  assert.match(src, /placementMode=\{placementMode\}/);
  assert.doesNotMatch(src, /placementMode=\{activeBranch === branchIndex && placementMode\}/);
  assert.match(src, /applyBalancedOperationToBranches/);
  assert.match(src, /multi-branch-relation-step/);
  assert.match(src, /Balanced operation committed on \$\{branchCount\} branches at the same time/);
});
