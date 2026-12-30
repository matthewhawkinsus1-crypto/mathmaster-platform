// An answer that a grader never finishes.
//
// simplify applies its rules until the expression comes back to a form it has already had. An expression that
// never comes back to one would keep it working for ever, so functions/shared/algebra/simplifyFirstMatch.mjs
// gives up with SimplifyDidNotSettleError: after SIMPLIFY_PASS_LIMIT passes, or sooner when the expression has
// grown past SIMPLIFY_GROWTH_FACTOR times its first length and SIMPLIFY_GROWTH_ROOM letters (a form that grows on
// every pass makes each pass slower, and the passes alone would not bound the time). The callers treat that as
// text they cannot read. An expression that settles gets the answer it always got.
//
// The expressions that never settle are made here: rules added for the test rewrite neverSettles(n) as
// neverSettles(n + 1), and keepsGrowing(n) as keepsGrowing(n) * keepsGrowing(n + 1), which doubles on every
// pass (helpers/simplifyWithARuleThatNeverSettles.mjs). They are registered before anything loads simplify,
// which is why every import below is a dynamic one.
import test from 'node:test';
import assert from 'node:assert/strict';
import { register } from 'node:module';
import { all, create } from 'mathjs';

register('./helpers/simplifyWithARuleThatNeverSettles.mjs', import.meta.url);

const {
  SIMPLIFY_DID_NOT_SETTLE, SIMPLIFY_GROWTH_FACTOR, SIMPLIFY_GROWTH_ROOM, SIMPLIFY_PASS_LIMIT, SimplifyDidNotSettleError,
} = await import('../../functions/shared/algebra/simplifyFirstMatch.mjs');
const { simplify: gradersSimplify } = await import('../../functions/shared/algebra/safeMath.mjs');
const { applyBalancedOperation } = await import('../../functions/shared/algebra/algebraAstEngine.mjs');
const { simplify: pageSimplify } = await import('../../src/platform/math/mathjs.js');
const { rehydrateAlgebraDraft, ALGEBRA_DRAFT_VERSION } = await import('../../src/algebraDraftState.js');
const { gradeWorkflow } = await import('../../functions/shared/toolMath/workflow/workflowGrading.mjs');

const NEVER_SETTLES = [
  'neverSettles(x)', '2 neverSettles(x) + 3', '(2x + 3) / neverSettles(1)', 'neverSettles(neverSettles(a))',
  'keepsGrowing(x)', 'keepsGrowing(a) * keepsGrowing(b) * keepsGrowing(c)', '3 + keepsGrowing(1) / 2',
];
const OPERANDS = ['neverSettles(x)', '3 neverSettles(2)', 'keepsGrowing(x)'];
// What giving up may cost: well inside what a person waits for a key press.
const MAY_TAKE_MS = 5000;

const tried = (run) => {
  const started = performance.now();
  let thrown = null;
  try { run(); } catch (error) { thrown = error; }
  return { thrown, ms: performance.now() - started };
};

test('simplify gives up on an expression that never settles', () => {
  for (const [name, simplify] of [['graders', gradersSimplify], ['page', pageSimplify]]) {
    for (const expression of NEVER_SETTLES) {
      const { thrown, ms } = tried(() => simplify(expression));
      assert.ok(thrown instanceof SimplifyDidNotSettleError, `${name}: ${expression} is refused, and was ${thrown ? thrown.message : 'answered'}`);
      assert.equal(thrown.code, SIMPLIFY_DID_NOT_SETTLE);
      assert.ok(ms < MAY_TAKE_MS, `${name}: ${expression} took ${Math.round(ms)} ms`);
    }
  }
});

test('it gives up at the limit and not before', () => {
  // A rule made here takes one from countdown(n) on each pass while n is above zero, so countdown(n) settles in
  // n passes and one more to see that it has.
  const oneLess = (node) => node.transform((part) => (part.isFunctionNode && part.fn.name === 'countdown' && part.args[0].value > 0
    ? new part.constructor(part.fn, [new part.args[0].constructor(part.args[0].value - 1)])
    : part));
  const countdownFrom = (start) => tried(() => gradersSimplify(`countdown(${start})`, [oneLess]));
  assert.equal(countdownFrom(SIMPLIFY_PASS_LIMIT - 1).thrown, null, 'the last pass allowed');
  assert.ok(countdownFrom(SIMPLIFY_PASS_LIMIT).thrown instanceof SimplifyDidNotSettleError, 'one pass more');
  // The most passes seen over the grader fuzz, the tests and the audit's sweep was 18 (30 December 2026).
  assert.ok(SIMPLIFY_PASS_LIMIT >= 10 * 18 && SIMPLIFY_PASS_LIMIT <= 1000, `${SIMPLIFY_PASS_LIMIT}`);
});

test('it gives up on growth and not before: the text may grow to twice its length and two hundred letters', () => {
  // A rule made here wraps grow(...) once more on each pass until it is `depth` deep, and then settles: a
  // form that grows by six letters a pass. grow(x) comes as 7 letters, so it may grow to 2 * 7 + 200 = 214.
  const depthOf = (node) => { let depth = 0; node.traverse((part) => { if (part.isFunctionNode && part.fn.name === 'grow') depth += 1; }); return depth; };
  const wrapUntil = (depth) => (node) => (depthOf(node) < depth ? new node.constructor(node.fn, [node]) : node);
  const grownTo = (depth) => tried(() => gradersSimplify('grow(x)', [wrapUntil(depth)]));
  const lettersAt = (depth) => `${'grow('.repeat(depth)}x${')'.repeat(depth)}`.length;
  const mayGrowTo = SIMPLIFY_GROWTH_FACTOR * lettersAt(1) + SIMPLIFY_GROWTH_ROOM;
  const deepest = Math.floor((mayGrowTo - 1) / 6);
  assert.ok(lettersAt(deepest) <= mayGrowTo && lettersAt(deepest + 1) > mayGrowTo);
  const settled = grownTo(deepest);
  assert.equal(settled.thrown, null, 'grown as far as it may');
  assert.ok(grownTo(deepest + 1).thrown instanceof SimplifyDidNotSettleError, 'one wrap more');
  assert.deepEqual([SIMPLIFY_GROWTH_FACTOR, SIMPLIFY_GROWTH_ROOM], [2, 200]);
});

test('an answer that keeps growing is marked wrong, quickly, by the marking of a composed question', () => {
  for (const kind of ['equationInput', 'domainInput']) {
    const marked = (answer) => {
      let part;
      const { thrown, ms } = tried(() => { [part] = gradeWorkflow({ stages: [{ id: 'answer', kind }], grading: { answer: 'x + 1' }, responses: { answer } }).parts; });
      assert.equal(thrown, null, `${kind}: ${answer}`);
      assert.ok(ms < MAY_TAKE_MS, `${kind}: ${answer} took ${Math.round(ms)} ms`);
      return [part.isComplete, part.isCorrect];
    };
    const LONG = 'keepsGrowing(h) * keepsGrowing(k) * ((((u*g)^3+2)^h+5)^2) / ((((k+t)^3+q)^3-w)^3) * ((((q-9)^3-n)^5*c)^3) * ((p*s)^2-6)^3 * (((r-d)^a*r)^n*r)^2';
    for (const answer of ['keepsGrowing(a) * keepsGrowing(b) * keepsGrowing(c)', 'keepsGrowing(x)', 'neverSettles(x)', LONG]) assert.deepEqual(marked(answer), [true, false], `${kind}: ${answer}`);
    assert.deepEqual(marked('x + 1'), [true, true], kind);
    assert.deepEqual(marked('1 + x'), [true, true], kind);
    assert.deepEqual(marked('x + 2'), [true, false], kind);
  }
});

test('what it says is for a student to read: plain, with nothing of how it works', () => {
  const { message } = new SimplifyDidNotSettleError();
  assert.equal(message, 'This expression could not be worked out. Write it another way.');
  assert.doesNotMatch(message, /simplif|pass|limit|rule/i);
});

test('a move with such an operand is refused, whatever the operation, and the equation is left alone', () => {
  const equationState = { left: '2x + 3', right: '7' };
  for (const operand of OPERANDS) {
    for (const operation of ['add', 'subtract', 'multiply', 'divide']) {
      const { thrown, ms } = tried(() => applyBalancedOperation({ equationState, operation, operand, placementBySide: {} }));
      assert.ok(thrown instanceof SimplifyDidNotSettleError, `${operation} ${operand}: ${thrown ? thrown.message : 'a move was made'}`);
      assert.ok(ms < MAY_TAKE_MS, `${operation} ${operand} took ${Math.round(ms)} ms`);
    }
  }
  assert.deepEqual(equationState, { left: '2x + 3', right: '7' });
  for (const operand of ['2', 'x', '3x + 1', '1/2']) {
    assert.equal(typeof applyBalancedOperation({ equationState, operation: 'divide', operand, placementBySide: {} }).preservesSolution, 'boolean', operand);
  }
});

test('a saved draft that holds such a move reopens: the equation and the work are kept, the move is not', () => {
  const draftWith = (operandExpression) => ({
    algebraDraftVersion: ALGEBRA_DRAFT_VERSION,
    equation: { left: '2x + 3', right: '7' },
    pendingMove: { operation: 'divide', operandExpression },
    workSteps: [{ before: { left: '2x + 3', right: '7' }, after: { left: '2x', right: '4' }, description: 'Subtract 3 from both sides' }],
  });
  for (const operandExpression of OPERANDS) {
    let reopened;
    const { thrown, ms } = tried(() => { reopened = rehydrateAlgebraDraft({ draft: draftWith(operandExpression), initialEquation: { left: '2x + 3', right: '7' } }); });
    assert.equal(thrown, null, operandExpression);
    assert.ok(ms < MAY_TAKE_MS, `${operandExpression} took ${Math.round(ms)} ms`);
    assert.deepEqual(reopened.equation, { left: '2x + 3', right: '7' });
    assert.equal(reopened.pendingMove ?? null, null);
    assert.equal(reopened.workSteps.length, 1);
  }
  // The same draft with an ordinary operand keeps its move.
  assert.ok(rehydrateAlgebraDraft({ draft: draftWith('2'), initialEquation: { left: '2x + 3', right: '7' } }).pendingMove);
});

test('an expression that settles gets the answer it always got', () => {
  const mathjs = create(all);
  const SETTLES = [
    '2x + 3x', '(2x + 3) / 2', '(x + 1)(x - 1)', '3(x - 2) + 2x + 3', '(x + 2)/(x + 2)', 'x^2 * x^3', '5 - (x + 2)', '(2/3)^2 * x',
    '6x/3', 'sqrt(x)^2', '2(x + 3) - 2x', 'x/x', '(a + b) - (a - b)', '4x/2 + 6/3', '-(-(x))', '0 * x + 1 * x',
  ];
  const print = (node) => node.toString({ parenthesis: 'all' });
  for (const expression of SETTLES) {
    assert.equal(print(gradersSimplify(expression)), print(mathjs.simplify(expression)), expression);
    assert.equal(print(pageSimplify(expression)), print(mathjs.simplify(expression)), expression);
  }
});
