// A key with a power of a function in the simplified-fraction reader (`equivalence:
// 'rationalExpression'`). A function counted as two letters in the reader's limit of six, so
// `cln(3)^3` was refused even typed as the key (audit ten, December 2026).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sameRationalExpression } from '../../functions/shared/rationalExpressionEquivalence.mjs';

const same = (typed, key) => sameRationalExpression(typed, key);

test('every key is right for itself, with a letter in front, at every power', () => {
  const wrong = [];
  for (const name of ['sin', 'cos', 'tan', 'csc', 'sec', 'cot', 'ln', 'log', 'exp', 'abs']) { // no square root: this reader has never read one
    for (const inner of ['2', '3', 'x', '2x']) for (const power of [1, 2, 3, 4, 8]) {
      const f = `${name}(${inner})^${power}`;
      for (const key of [`c${f}`, `${f}X`, `(c${f})/(x+1)`, `(x+1)/(c${f})`, `c${f}+1`]) if (!same(key, key)) wrong.push(key);
      if (!same(`c*${f}`, `c${f}`)) wrong.push(`c*${f}`);
    }
  }
  assert.deepEqual(wrong, []);
});

test('another power, function or letter is still wrong', () => {
  for (const [typed, key] of [
    ['cln(3)^3', 'cln(3)^4'], ['cln(3)^4', 'cln(3)^3'], ['cln(x)^3', 'cln(x^3)'], ['cln(2)^3', 'cln(3)^3'], ['clog(3)^3', 'cln(3)^3'],
    ['c^2ln(3)^3', 'cln(3)^3'], ['2cln(3)^3', 'cln(3)^3'], ['3cln(x)', 'cln(x)^3'],
    // An extra factor that cancels is an extra hole, as it always was.
    ['(c*x*ln(3)^3)/(x)', 'cln(3)^3'],
  ]) assert.equal(same(typed, key), false, `${typed} for ${key}`);
});

test('the limit of six letters is where it was', () => {
  assert.equal(same('x^6', 'x^6'), true);
  assert.equal(same('x^7', 'x^7'), false);
  assert.equal(same('x^7ln(3)', 'x^7ln(3)'), false);
  assert.equal(same('(1)/(x^6)', '(1)/(x^6)'), true);
  assert.equal(same('(1)/(x^7)', '(1)/(x^7)'), false, 'below the line too');
});
