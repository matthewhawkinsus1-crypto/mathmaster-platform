import test from 'node:test';
import assert from 'node:assert/strict';
import { deriveFunctionOperations, functionOperationAnswerMatches } from '../../functions/shared/toolMath/functionOperations/functionOperationsMath.mjs';

const right = (typed, key) => functionOperationAnswerMatches('quotient', typed, key);

test('a quotient typed without its brackets is read in the usual order, whatever its shape', () => {
  // [key, right, wrong]
  const cases = [
    ['(x - 1)/x', ['(x-1)/x', '\\frac{x-1}{x}', '(-1+x)/x', '(2x-2)/(2x)'], ['x-1/x', 'x - 1/x', 'x-\\frac{1}{x}', '-1+x/x']],
    ['(x + 1)/(x - 2)', ['(x+1)/(x-2)', '\\frac{x+1}{x-2}'], ['x+1/x-2', '(x+1)/x-2', 'x+1/(x-2)']],
    ['2/(x + 1)', ['2/(x+1)', '\\frac{2}{x+1}'], ['2/x+1', '2/1+x']],
    ['3/(x^2 + x)', ['3/(x(x+1))', '3/x(x+1)', '3/(x*(x+1))'], ['3/x*(x+1)', '3/x^2+x']],
    // Only numbers underneath: the usual order gives the quotient itself.
    ['(x + 2)/2', ['(x+2)/2', 'x/2+1', '1+x/2', '1/2*x+1'], ['x+2/2', 'x/2+2']],
    ['x + 1', ['x+1', '(2x+2)/2'], ['2x+2/2']],
  ];
  for (const [key, good, bad] of cases) {
    for (const typed of good) assert.equal(right(typed, key), true, `${typed} for ${key}`);
    for (const typed of bad) assert.equal(right(typed, key), false, `${typed} for ${key}`);
  }
});

test("every quotient's own key is right as the lab writes it", () => {
  const values = [-3, -1, 0, 0.5, 2];
  let checked = 0;
  for (const a of values) for (const b of values) for (const c of values) for (const d of values) for (const e of [0, 1]) {
    if (!c && !d && !e) continue;
    const { quotient } = deriveFunctionOperations({ f: { type: 'polynomial', coefficients: [1, a, b] }, g: { type: 'polynomial', coefficients: [e, c, d] }, operations: ['quotient'], restrictions: [0] });
    assert.equal(right(quotient.expression, quotient.expression), true, quotient.expression);
    checked += 1;
  }
  assert.equal(checked, 1225);
});
