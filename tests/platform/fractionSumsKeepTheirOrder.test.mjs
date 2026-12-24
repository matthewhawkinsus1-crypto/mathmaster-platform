import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { matchesFieldAnswer } from '../../functions/shared/answerUtils.mjs';
import { sameFractionSum } from '../../functions/shared/fractionSums.mjs';
import { gradeServerResponse } from '../../functions/shared/serverGrading/serverResponseGrading.mjs';

const { gradeResponse } = createRequire(import.meta.url)('../../functions/lib/mathPath.js');

const verdicts = async (key, typed) => {
  const field = { id: 'a', answer: key, gradingMode: 'equivalentExpression' };
  const server = gradeServerResponse({ question: { type: 'multiAnswer', answerFields: [field] }, response: { kind: 'fields', fields: [{ id: 'a', value: typed }] } });
  const path = await gradeResponse({ fields: [{ id: 'a', expected: key, equivalence: 'rationalExpression' }] }, { responses: { a: typed } });
  return [matchesFieldAnswer(typed, field), server.isCorrect, path.isCorrect];
};

// [key, right, wrong]
const CASES = [
  ['2/x+1', ['2/x+1', '\\frac{2}{x}+1', '1+2/x', '1+\\frac{2}{x}', '(2/x)+1'], ['2/(x+1)', '\\frac{2}{x+1}', '2/x-1', '2/x', '\\frac{x+2}{x}', '1/x+1', '3/x+1', '2/(x+5)+1']],
  ['\\frac{2}{x}+1', ['2/x+1', '1+2/x'], ['2/(x+1)', '\\frac{2}{x+1}']],
  ['(x+1)/x-2', ['\\frac{x+1}{x}-2', '-2+(1+x)/x'], ['(x+1)/(x-2)', '\\frac{x+1}{x-2}', '(x+1)/x+2']],
  ['x-1/x', ['x-\\frac{1}{x}', '-1/x+x'], ['(x-1)/x', 'x+1/x', '1/x-x']],
  ['1/x+1/(x+2)', ['\\frac{1}{x+2}+\\frac{1}{x}'], ['1/x+1/x', '1/(x+2)', '1/x+1/(x+2)+1/x', '1/x+1/(x+2)+3', '(2x+2)/(x(x+2))']],
  ['1/x+1/x', ['1/x+1/x'], ['1/x+1/(x+2)', '1/x']],
  ['2/x*(x+1)', ['\\frac{2}{x}*(x+1)+0', '(x+1)*2/x+0'], ['2/(x(x+1))', '\\frac{2}{x(x+1)}']],
  ['3\\frac{2}{x}+1', ['1+6/x', '\\frac{2}{x}3+1'], ['\\frac{2}{x}+1', '2/x+4']],
  ['1/x+1/(x+2)+3', ['3+1/(x+2)+1/x'], ['1/x+3', '1/(x+2)+3']],
  // A single fraction keeps its reading, and a sum never stands for it.
  ['2/(x+1)', ['\\frac{2}{x+1}', '2/(1+x)'], ['2/x+1', '\\frac{2}{x}+1']],
  ['(x+1)/(x-2)', ['\\frac{x+1}{x-2}', '\\frac{1+x}{-2+x}'], ['x+1/x-2', '1+3/(x-2)']],
  ['5/(xy)', ['5/xy', '\\frac{5}{xy}'], ['5/x*y', '5/x+y']],
  // Fractions with no letter underneath were always read in this order.
  ['x/2+1', ['\\frac{x}{2}+1', '1+x/2', '0.5x+1'], ['x/3', '(x+1)/2']],
];

test('a fraction in a sum is read in the usual order: device, server and My Math Path', async () => {
  for (const [key, right, wrong] of CASES) {
    for (const typed of right) assert.deepEqual(await verdicts(key, typed), [true, true, true], `${typed} for ${key}`);
    for (const typed of wrong) assert.deepEqual(await verdicts(key, typed), [false, false, false], `${typed} for ${key}`);
  }
});

test('it reads only such expressions, and refuses what it cannot read', () => {
  for (const [left, right] of [['2/(x+1)', '2/(x+1)'], ['x+1', 'x+1'], ['5*2/x', '10/x'], ['-2/x', '-2/x'], ['x^(-1)/y', 'x^(-1)/y'], ['', ''], ['y=2/x+1', 'y=2/x+1'], ['2/x+1)', '2/x+1)'], ['(2/x+1', '(2/x+1']]) {
    assert.equal(sameFractionSum(left, right), undefined, `${left} and ${right}`);
  }
  for (const unread of ['2/x+1/', '2/(x-x)+1', '2/x+', '(1/x+1)/x+2', '(1/x)^2+1', '2/x+*3', '2/x+(1/x+1)', '2/x+(1/x*2)', '1+3(1/x+1)']) {
    assert.equal(sameFractionSum(unread, unread), true, `${unread} as the key writes it`);
    assert.equal(sameFractionSum(unread, '5/x+7'), false, unread);
    assert.equal(sameFractionSum('5/x+7', unread), false, unread);
    assert.equal(sameFractionSum(unread, `${unread}+0`), false, unread);
  }
  assert.equal(sameFractionSum('2/x/3+1', '2/(3x)+1'), true);
  assert.equal(sameFractionSum('(2/x+1)', '2/x+1'), true);
  assert.equal(sameFractionSum('2/x^-1+1', '3/x+1'), false);
  assert.equal(sameFractionSum('2/x*-3+1', '-6/x+1'), true);
});
