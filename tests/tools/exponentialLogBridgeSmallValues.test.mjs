// The bridge allowed 0.01 either way however small the value, so 0 was right for 5^-3.
import assert from 'node:assert/strict';
import test from 'node:test';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import exponentialLogGrader from '../../functions/shared/serverGrading/tools/exponentialLogBridge.mjs';
import { gradeWorkWithGrader } from '../../functions/shared/serverGrading/toolWorkGrading.mjs';
import { decimalTolerance, nearlyEqual, roundForScreen } from '../../functions/shared/toolMath/shared/toolMath.mjs';

const marksOf = (question, work) => Object.fromEntries(gradeWorkWithGrader({ grader: exponentialLogGrader, question: { type: 'exponentialLogBridge', ...question }, work }).parts.map((part) => [part.id, part.isCorrect]));
const mark = (question, work) => gradeWorkWithGrader({ grader: exponentialLogGrader, question: { type: 'exponentialLogBridge', ...question }, work }).isCorrect;
const power = (base, exponent, typed) => mark({ mode: 'equivalentForms', base, exponent }, { logAnswer: String(exponent), expAnswer: typed });

const POWERS = [
  [5, -3, ['0.008', '0.0080', '.0081', '1/125'], ['0', '0.0', '0.001', '-0.001', '0.01', '0.018']],
  [10, -3, ['0.001', '1/1000'], ['0', '0.01', '-0.005', '0.002']],
  [2, -7, ['0.0078125', '0.0078', '0.008', '1/128'], ['0', '0.01', '0.017']],
  [3, -4, ['0.0123', '0.012', '1/81'], ['0', '0.01', '0.02']],
  [2, -4, ['0.0625', '0.063', '0.06', '1/16'], ['0', '0.055', '0.07']],
  [2, -3, ['0.125', '0.13', '0.12', '1/8'], ['0', '0.1', '0.115']],
  [4, -1, ['0.25', '0.259', '0.241', '1/4'], ['0', '0.23', '0.27']],
  [2, 3, ['8', '8.009', '7.991'], ['0', '8.02', '7.98']],
  [10, -10, ['0.0000000001'], ['0', '0.000001']],
  [10, -16, ['0.0000000000000001', '1e-16'], ['0', '0.01']],
];

test('a small power is right only near its own size, and never as 0', () => {
  for (const [base, exponent, right, wrong] of POWERS) {
    for (const typed of right) assert.equal(power(base, exponent, typed), true, `${base}^${exponent} typed ${typed}`);
    for (const typed of wrong) assert.equal(power(base, exponent, typed), false, `${base}^${exponent} typed ${typed}`);
  }
});

test('an answer that is zero still takes 0, and what was allowed near it', () => {
  // log base 5 of 1 is 0; 2^x = 1 gives x = 0.
  for (const typed of ['0', '0.0', '-0', '0.005']) {
    assert.equal(mark({ mode: 'equivalentForms', base: 5, exponent: 0 }, { logAnswer: typed, expAnswer: '1' }), true, typed);
    assert.equal(mark({ mode: 'solveExponential', equation: { base: 2, m: 1, c: 0, rhs: 1 } }, { xAnswer: typed, exponentAnswer: '0' }), true, typed);
  }
  assert.equal(mark({ mode: 'equivalentForms', base: 5, exponent: 0 }, { logAnswer: '0.02', expAnswer: '1' }), false);
});

test('the other views read a small value the same way', () => {
  // log base 2 of x = -7: the argument is 2^-7.
  const small = { mode: 'solveLogarithmic', equation: { base: 2, m: 1, c: 0, result: -7 } };
  assert.equal(mark(small, { argumentAnswer: '0.0078', xAnswer: '0.0078' }), true);
  assert.equal(mark(small, { argumentAnswer: '0', xAnswer: '0' }), false);
  const composed = { mode: 'composition', function: { a: 1, base: 2, h: 0, k: 0 }, x: 1, y: 0.005 };
  assert.equal(mark(composed, { inverseAfterForward: '1', forwardAfterInverse: '0.005' }), true);
  assert.equal(mark(composed, { inverseAfterForward: '1', forwardAfterInverse: '0' }), false);
});

test('the allowance never grows, is the old one from 0.2 up, and is below the value itself', () => {
  for (const value of [1e-8, 0.001, 0.008, 0.05, 0.19, 0.2, 0.5, 3, -0.008, -4]) {
    const allowed = decimalTolerance(value);
    assert.ok(allowed > 0 && allowed <= 0.01 && allowed < Math.abs(value), String(value));
    if (Math.abs(value) >= 0.2) assert.equal(allowed, 0.01, String(value));
  }
  assert.equal(decimalTolerance(0), 0.01);
  assert.equal(decimalTolerance(4e-13), 0.01, 'what subtraction leaves where zero is meant');
  assert.ok(decimalTolerance(1e-16, 0.01, 0) < 1e-16, 'a value known exactly');
  // f(x) = -3 * 6^(x - 3) - 5 at x = 0: composing back leaves 1e-13, not 0.
  const back = { mode: 'composition', function: { a: -3, base: 6, h: 3, k: -5 }, x: 0 };
  assert.equal(mark(back, { inverseAfterForward: '0', forwardAfterInverse: '-5.0833' }), true);
});

test('a decimal exactly a twentieth off is right, whatever the machine makes of the subtraction', () => {
  const found = { under: 0, over: 0 };
  for (let bottom = 6; bottom <= 1050; bottom += 1) {
    for (let top = 1; top * 5 < bottom; top += 1) {
      for (const [places, side] of [1, 2, 3].flatMap((count) => [[count, 'under'], [count, 'over']])) {
        const digits = Math.round((top / bottom) * (side === 'under' ? 0.95 : 1.05) * 10 ** places);
        // |digits/10^places - top/bottom| against (top/bottom)/20, in whole numbers.
        const off = (digits * bottom - top * 10 ** places) * (side === 'under' ? -20 : 20);
        const limit = top * 10 ** places;
        if (off !== limit) continue;
        found[side] += 1;
        const value = top / bottom;
        const typed = (digits / 10 ** places).toFixed(places);
        assert.equal(nearlyEqual(typed, value, decimalTolerance(value)), true, `${typed} for ${top}/${bottom}`);
        assert.equal(nearlyEqual(`-${typed}`, -value, decimalTolerance(-value)), true, `-${typed} for -${top}/${bottom}`);
      }
    }
  }
  assert.ok(found.under > 300 && found.over > 300, JSON.stringify(found));
  // Through the tool's own grader: 15^-1, and y = -1/15. The next decimal out is refused.
  const negative = { mode: 'composition', function: { a: -1, base: 2, h: 0, k: 0 }, x: 1, y: -1 / 15 };
  for (const [typed, right] of [['0.07', true], ['0.0701', false], ['0.0633', false], ['0.0634', true]]) {
    assert.equal(power(15, -1, typed), right, typed);
    assert.equal(marksOf(negative, { inverseAfterForward: '1', forwardAfterInverse: `-${typed}` })['forward-after-inverse'], right, `-${typed}`);
  }
  for (const [typed, right] of [['0.05', true], ['0.0499', false]]) assert.equal(power(19, -1, typed), right, `${typed} for 1/19`);
});

test('a number copied from the screen is always right, and no nonzero number is printed as 0', () => {
  assert.equal(roundForScreen(2 ** -14), 0.00006104);
  assert.equal(roundForScreen(0.00055), 0.00055);
  assert.equal(roundForScreen(10 ** -6), 0.000001);
  assert.equal(roundForScreen(4e-16), 0);
  for (const value of [0.123456, 0.5, 7 / 3, -12.34567]) assert.equal(roundForScreen(value), Math.round(value * 1e4) / 1e4, 'four places from 0.1 up, as before');
  for (const base of [0.3, 2, 3, 5, 7, 10]) {
    for (let exponent = -11; exponent <= 4; exponent += 1) {
      const value = base ** exponent;
      assert.notEqual(roundForScreen(value), 0);
      assert.equal(power(base, exponent, String(roundForScreen(value))), true, `${base}^${exponent}`);
      const composed = { mode: 'composition', function: { a: 1, base: 2, h: 0, k: 0 }, x: 1, y: value };
      assert.equal(mark(composed, { inverseAfterForward: '1', forwardAfterInverse: String(roundForScreen(value)) }), true, `y = ${value}`);
    }
  }
});

test('a key the question fixes exactly is never matched by 0, and a zero left by arithmetic still is', () => {
  // log base 10 of x = -10: the argument is 1e-10, under what a computed key may call zero.
  const argument = { mode: 'solveLogarithmic', equation: { base: 10, m: 1, c: 0, result: -10 } };
  assert.deepEqual(marksOf(argument, { argumentAnswer: '0', xAnswer: '5' }), { argument: false, x: false });
  assert.equal(marksOf(argument, { argumentAnswer: '0.0000000001', xAnswer: '5' }).argument, true);
  const f = { a: 1, base: 2, h: 0, k: 0 };
  assert.equal(marksOf({ mode: 'inverse', function: f, x: 1e-10 }, { inverseAnswer: '0', asymptote: '0', domainSide: 'greater' })['inverse-value'], false);
  assert.equal(marksOf({ mode: 'composition', function: f, x: 1e-10, y: 1 }, { inverseAfterForward: '0', forwardAfterInverse: '1' })['inverse-after-forward'], false);
  // y = 3 * 1.1^2 - 3.63 is meant as 0; the machine leaves 9e-16.
  const zero = { mode: 'composition', function: { a: 3, base: 1.1, h: 0, k: -3.63 }, x: 1 };
  assert.notEqual(3 * 1.1 ** 2 - 3.63, 0);
  assert.equal(marksOf(zero, { inverseAfterForward: '1', forwardAfterInverse: '0' })['forward-after-inverse'], true);
});

test('the tool itself prints these numbers, in plain digits, and marks a copied one right', async () => {
  const server = await createServer({
    root: process.cwd(), configFile: false, appType: 'custom', logLevel: 'error',
    cacheDir: join(tmpdir(), 'mathmaster-vite-ssr'), server: { middlewareMode: true, hmr: false, ws: false },
  });
  try {
    const { default: Bridge } = await server.ssrLoadModule('/src/tools/exponentialLog/ExponentialLogBridge.jsx');
    const text = (question) => renderToStaticMarkup(React.createElement(Bridge, { questionData: { type: 'exponentialLogBridge', ...question } }))
      .replace(/<sup>([^<]*)<\/sup>/g, '^$1').replace(/<[^>]*>/g, '');
    for (const [base, exponent, printed] of [[3, -7, '0.0004572'], [2, -14, '0.00006104'], [10, -7, '0.0000001'], [5, -3, '0.008'], [2, -3, '0.125'], [3, -1, '0.3333'], [2, 3, '8']]) {
      const page = text({ mode: 'equivalentForms', base, exponent });
      const shown = page.match(/\^-?\d+ = ([\d.e-]+)/)?.[1].replace(/\.$/, '');
      assert.equal(shown, printed, `${base}^${exponent}`);
      assert.equal(power(base, exponent, shown), true, `${base}^${exponent} copied from the screen`);
    }
    const page = text({ mode: 'composition', function: { a: 1, base: 2, h: 0, k: 0 }, x: 1, y: 0.00055 });
    assert.ok(page.includes('y = 0.00055'), page.slice(0, 400));
  } finally {
    await server.close();
  }
});
