/*
 * THE RELATION WORKSPACE TAKES A SQUARE ROOT OF A SQUARE HOWEVER ITS EXPONENT IS BRACKETED.
 *
 * A square that reaches the relation workspace as LaTeX (b^{2}: a question authored in LaTeX, or a
 * side a student pastes into Simplify) is read by latexToExpression as `b ^ (2)`. The square-root
 * step (takeSquareRootOfRelation) decides "this side is a square" in squareBase, which read the
 * exponent with constantNodeValue and did not look through the bracket, so it refused with "cannot
 * prove this step preserves the real solution set" what it accepts for `b ^ 2`. The browser driver
 * tests/browser/relationSquareRoot.mjs shows the same refusal on screen.
 *
 * Accepted as a square: an exponent that is the number 2 itself, inside any number of brackets
 * (`2`, `(2)`, `((2))`, `{2}` from LaTeX, `2.0` which is the same number, `+2`). Refused, as before:
 * anything else, even an expression whose value is 2 (`(4/2)`, `(1+1)`): the workspace never
 * evaluates an exponent to decide this, plain or bracketed, and a student can simplify it first.
 * Every refusal that protects the solution set stays (a cube, a negative right side, x^2 = -4).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { parseRelationSource, takeSquareRootOfRelation } from '../../functions/shared/toolMath/algebra-relations/algebraRelationFoundation.mjs';

const REFUSED = /cannot prove this step preserves the real solution set/;
const root = (source, variable = 'x') => takeSquareRootOfRelation(parseRelationSource(source, variable), 0);
// The only difference allowed between the two: a bracket around an exponent of 2.
const sameSpelling = (value) => value.replace(/\s+/g, '').replace(/\^\(2\)/g, '^2');
const text = (result) => result.state.branches.map((branch) => branch.expressions.join(` ${branch.relations[0]} `)).join(' | ');

test('a square written in LaTeX is taken to its square root, as its plain spelling is', () => {
  for (const [latex, plain, variable] of [
    ['b^{2}=64', 'b^2=64', 'b'],
    ['x^{2}=49', 'x^2=49', 'x'],
    ['(b)^{2}=64', '(b)^2=64', 'b'],
    ['(x+1)^{2}=9', '(x+1)^2=9', 'x'],
    ['(2x)^{2}=36', '(2x)^2=36', 'x'],
    ['(-x)^{2}=25', '(-x)^2=25', 'x'],
    ['\\left(x-3\\right)^{2}=16', '(x-3)^2=16', 'x'],
    ['c^{2}=6^{2}+8^{2}', 'c^2=6^2+8^2', 'c'],
    ['36=b^{2}', '36=b^2', 'b'],
  ]) {
    const fromLatex = root(latex, variable);
    const fromPlain = root(plain, variable);
    assert.equal(fromPlain.ready, true, `precondition: ${plain} is accepted today`);
    assert.equal(fromLatex.ready, true, `${latex} was refused: ${fromLatex.reason}`);
    assert.equal(sameSpelling(text(fromLatex)), sameSpelling(text(fromPlain)), `${latex} gives what ${plain} gives`);
  }
});

test('the exponent is a square when it is the number 2 inside any brackets, and only then', () => {
  for (const exponent of ['(2)', '((2))', '(2.0)', '(+2)', '{2}']) {
    const result = root(`x^${exponent}=49`);
    assert.equal(result.ready, true, `x^${exponent} = 49 is a square: ${result.reason}`);
    assert.match(text(result), /abs\(x\) = sqrt\(49\)/);
  }
  for (const exponent of ['(3)', '{3}', '((3))', '(-2)', '(4/2)', '(1+1)', '(0.5)', '(x)']) {
    const result = root(`x^${exponent}=49`);
    assert.equal(result.ready, false, `x^${exponent} = 49 is not proven a square and must be refused`);
    assert.match(result.reason, REFUSED);
  }
});

test('every refusal that protects the real solution set stays', () => {
  for (const source of ['x^{2}=-4', 'x^{2}=x+2', 'x^{3}=27', 'x^{2}+1=10', '2x^{2}=18']) {
    const result = root(source);
    assert.equal(result.ready, false, `${source} must be refused`);
  }
  // A two-branch or inequality relation is out of the square-root step's scope, bracket or not.
  assert.equal(root('x^{2}<9').ready, false);
});
