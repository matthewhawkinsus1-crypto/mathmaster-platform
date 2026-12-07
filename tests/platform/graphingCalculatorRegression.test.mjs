// A model fitted to a table in the graphing calculator (Desmos-like calculator, phase 6):
// src/platform/assessment/graphingCalculatorRegression.js (fitModel) and
// graphingCalculatorModel.js (readRegression, parseCalculatorRows' `regression`).
// Browser-proven by tests/browser/graphingCalculatorDesmos.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MAX_LETTERS, fitModel } from '../../src/platform/assessment/graphingCalculatorRegression.js';
import { ENTRY_KINDS, parseCalculatorRows, parseGraphEntry } from '../../src/platform/assessment/graphingCalculatorModel.js';
import { pointsOfInterest } from '../../src/platform/assessment/graphingCalculatorPoints.js';
import { calculatorKeyPointsShown, calculatorSolutionHintsShown, resolveCalculatorPolicy, CALCULATOR_MODES } from '../../src/platform/policies/calculatorPolicy.js';
import { getEffectiveActivityPolicy } from '../../src/platform/policies/activityPolicies.js';
import { KEYPAD_TABS } from '../../src/platform/assessment/graphingCalculatorKeypad.js';
import { executableSource, region } from './helpers/sourceContract.mjs';

const points = (pairs) => pairs.map(([x, y]) => ({ x, y }));
const close = (actual, expected, message) => assert.ok(Math.abs(actual - expected) < 1e-6, `${message}: ${actual} vs ${expected}`);
const table = (pairs) => ({ type: 'table', x: pairs.map(([x]) => String(x)), y: pairs.map(([, y]) => String(y)) });
const SCATTER = [[1, 2], [2, 3], [3, 5], [4, 4]];
const read = (rows, regression = true) => parseCalculatorRows(rows, { regression });

test('a straight line is fitted by least squares, with r² and r', () => {
  const exact = fitModel((x, [m, b]) => m * x + b, ['m', 'b'], points([[1, 3], [2, 5], [3, 7]]));
  assert.deepEqual(exact, { values: [2, 1], r2: 1, r: 1 });
  // By hand: x̄ = 2.5, ȳ = 3.5, Sxy = 4, Sxx = 5: m = 0.8, b = 1.5, r = 0.8.
  const fit = fitModel((x, [m, b]) => m * x + b, ['m', 'b'], points(SCATTER));
  assert.deepEqual(fit, { values: [0.8, 1.5], r2: 0.64, r: 0.8 });
  // A falling line has a negative r.
  assert.equal(fitModel((x, [m, b]) => m * x + b, ['m', 'b'], points([[1, 9], [2, 7], [3, 6], [4, 2]])).r < 0, true);
  // Through the origin: one letter.
  close(fitModel((x, [k]) => k * x, ['k'], points([[1, 2], [2, 4.2], [3, 5.8]])).values[0], 27.8 / 14, 'k = Σxy / Σx²');
  // r is the data's correlation (Pearson's r), never just ±√r². A line through the origin has an r² that is not the
  // correlation squared, so it gets no r (review of #747: it was given √r², which is not the data's r).
  const scatter = points([[1, 1], [2, 3], [3, 2], [4, 5], [5, 4]]);
  const free = fitModel((x, [m, b]) => m * x + b, ['m', 'b'], scatter);
  close(free.r, 0.8, 'Sxy = 8, Sxx = 10, Syy = 10: r = 8 / 10');
  close(free.r2, 0.64, 'r² = r·r for y ~ mx + b');
  const origin = fitModel((x, [k]) => k * x, ['k'], scatter);
  assert.equal(origin.r, null, `no r through the origin (r² ${origin.r2})`);
});

test('a quadratic is solved exactly, an exponential step by step; r is for a straight line only', () => {
  const parabola = fitModel((x, [a, b, c]) => a * x * x + b * x + c, ['a', 'b', 'c'], points([[0, 1], [1, 0], [2, 1], [3, 4]]));
  assert.deepEqual(parabola, { values: [1, -2, 1], r2: 1, r: null });
  const doubling = fitModel((x, [a, b]) => a * b ** x, ['a', 'b'], points([[0, 3], [1, 6], [2, 12], [3, 24]]));
  assert.deepEqual(doubling, { values: [3, 2], r2: 1, r: null });
  const noisy = fitModel((x, [a, b]) => a * b ** x, ['a', 'b'], points([[0, 2.9], [1, 6.2], [2, 11.8], [3, 24.5]]));
  close(noisy.values[0], 2.924365872, 'a');
  close(noisy.values[1], 2.029386754, 'b');
  assert.ok(noisy.r2 > 0.999 && noisy.r2 < 1);
  // The letters in the other order are found too.
  const swapped = fitModel((x, [b, a]) => a * b ** x, ['b', 'a'], points([[0, 3], [1, 6], [2, 12], [3, 24]]));
  close(swapped.values[0], 2, 'b');
  close(swapped.values[1], 3, 'a');
});

test('what cannot be fitted says why, and nothing is guessed', () => {
  const line = (x, [m, b]) => m * x + b;
  assert.equal(fitModel(line, ['m', 'b'], points([[1, 3]])).error, 'The table needs at least 2 points for this.');
  assert.equal(fitModel(line, ['m', 'b'], points([[1, 3], [1, 5]])).error, 'These points do not pin the letters down. Add points with different x values.');
  assert.equal(fitModel((x, [a, b, c]) => a * x * x + b * x + c, ['a', 'b', 'c'], points([[1, 3], [2, 5]])).error, 'The table needs at least 3 points for this.');
  assert.equal(fitModel(line, [], points(SCATTER)).error, 'Use a letter to find, like y1 ~ mx1 + b.');
  assert.match(fitModel(line, ['a', 'b', 'c', 'd', 'f'], points(SCATTER)).error, new RegExp(`at most ${MAX_LETTERS} letters`));
  assert.ok(fitModel((x, [a]) => a / (x - 2), ['a'], points([[1, 1], [2, 2], [3, 3]])).error, 'a rule with no value at one of the x values');
  assert.equal(fitModel(line, ['m', 'b'], null).error, 'The table needs at least 2 points for this.');
  // Every point the same height: the fit is that height, and r² is 1 (nothing is left over), not a division by zero.
  // r is the data's correlation, and points that do not vary have none: no r (review of #747; it said r = 1).
  assert.deepEqual(fitModel(line, ['m', 'b'], points([[1, 4], [2, 4], [3, 4]])), { values: [0, 4], r2: 1, r: null });
});

test('y1 ~ mx1 + b on the list is fitted to table 1 and drawn as a line', () => {
  const [, fit] = read([table(SCATTER), { text: 'y1~mx1+b' }]);
  assert.equal(fit.kind, ENTRY_KINDS.FUNCTION, 'drawn, tapped and traced like any line');
  assert.deepEqual(fit.fit, { names: ['m', 'b'], values: [0.8, 1.5], r2: 0.64, r: 0.8, table: 1 });
  close(fit.evaluate(5), 5.5, 'the fitted line at x = 5');
  // The second table is x2 and y2; an exponential and a quadratic are typed as they are written.
  const rows = read([table(SCATTER), table([[0, 3], [1, 6], [2, 12], [3, 24]]), { text: 'y2~ab^(x2)' }, { text: 'y1~ax1^(2)+bx1+c' }]);
  assert.deepEqual(rows[2].fit.values, [3, 2]);
  assert.equal(rows[2].fit.table, 2);
  assert.equal(rows[3].fit.names.length, 3);
  // A letter that already has a number keeps it: only the others are found.
  const [, , held] = read([table(SCATTER), { text: 'b=1.5' }, { text: 'y1~mx1+b' }]);
  assert.deepEqual([held.fit.names, held.fit.values], [['m'], [0.8]]);
  // Its intercepts are a line's, where key points are on.
  const entries = read([table(SCATTER), { text: 'y1~mx1+b' }]);
  assert.ok(pointsOfInterest(entries, 1, [-10, 10, 10, -10]).some((point) => point.y === 1.5 && point.x === 0), 'the y-intercept is b');
  // Refused with a sentence.
  const said = (text, rowsBefore = [table(SCATTER)]) => read([...rowsBefore, { text }]).pop().error;
  assert.equal(said('y3~mx3+b'), 'There is no table 3 yet. Add a table and type its points first.');
  assert.equal(said('y1~mx+b'), 'Use x1, the table\'s x column, in the rule: y1 ~ mx1 + b.');
  assert.equal(said('y1~2x1+1'), 'Use a letter to find, like m and b in y1 ~ mx1 + b.');
  assert.match(said('m~x1'), /Write it like y1 ~ mx1 \+ b/);
  assert.match(said('y1~mx1~b'), /Write it like y1 ~ mx1 \+ b/);
  assert.equal(said('y1~mx1+b', [table([[1, 2]])]), 'The table needs at least 2 points for this.');
  assert.equal(parseGraphEntry('y1~mx1+b').kind, ENTRY_KINDS.ERROR, 'a line read on its own has no table');
});

test('a fit is worked out only where the host allows it: off by default, and off on assessment work', () => {
  const rows = [table(SCATTER), { text: 'y1~mx1+b' }];
  for (const options of [undefined, {}, { regression: false }, { regression: 'yes' }]) {
    const [, entry] = parseCalculatorRows(rows, options);
    assert.deepEqual([entry.kind, entry.code, entry.error], [ENTRY_KINDS.ERROR, 'regression-withheld', 'A best-fit line is not shown on this kind of work.'], JSON.stringify(options));
    assert.equal(entry.fit, undefined, 'nothing was computed');
    assert.equal(entry.evaluate, undefined);
  }
  // The table's own points are still plotted: they are what the student typed.
  assert.equal(parseCalculatorRows(rows)[0].points.length, 4);
  // The panel passes the calculator policy's SOLUTION HINTS (key points and solutionHints: `solutions`), which are
  // off on an exit ticket, a quiz, a test and every secure exam, and on in practice. (Review of #747: it passed key
  // points alone, which a secure practice exam's panel has, so a best-fit line was worked out there.)
  const panel = readFileSync(new URL('../../src/components/assessment/GraphingCalculatorPanel.jsx', import.meta.url), 'utf8');
  assert.match(panel, /\(\) => parseCalculatorRows\(lines, \{ angleMode, regression: solutions === true \}\),/);
  assert.match(panel, /const solutions = keyPoints === true && solutionHints === true;/);
  const policyFor = (role, questionSpec = {}) => resolveCalculatorPolicy({ questionSpec, activityPolicy: getEffectiveActivityPolicy(role), assignmentCalculatorMode: CALCULATOR_MODES.GRAPHING });
  assert.equal(calculatorSolutionHintsShown({ policy: policyFor('practice') }), true, 'practice: solution hints, so a fit');
  assert.equal(calculatorKeyPointsShown({ policy: policyFor('practice') }), true, 'practice: a fit is shown');
  const exitTicket = policyFor('dol', { calculatorPolicy: CALCULATOR_MODES.TEACHER_CHOICE });
  assert.equal(exitTicket.mode, CALCULATOR_MODES.GRAPHING);
  assert.equal(calculatorKeyPointsShown({ policy: exitTicket }), false, 'an exit ticket with the graphing calculator: no fit');
  assert.equal(calculatorSolutionHintsShown({ policy: exitTicket }), false);
  // A secure exam's panel is given key points (outside a course test) but never solutionHints: so no fit there.
  const secure = readFileSync(new URL('../../src/components/assessment/SecureExamContainer.jsx', import.meta.url), 'utf8');
  const mount = region(executableSource(secure), '<GraphingCalculatorPanel', '/>', 'the secure exam\'s calculator');
  assert.doesNotMatch(mount, /solutionHints/, 'a secure exam never turns solution hints on');
  // The fit's numbers are shown from the model's entry, never worked out in the panel.
  const shown = region(panel, '<div className="gc-fit" data-graphing-fit-result="">', '</div>', 'the fit under the row');
  assert.match(shown, /labelNumber\(entry\.fit\.values\[at\]\)/);
  assert.doesNotMatch(executableSource(panel), /\bfitModel\(/, 'the panel does no fitting of its own');
  // The keys have ~.
  assert.ok(KEYPAD_TABS.find((tab) => tab.id === 'functions').keys.some((key) => key.key === '~'));
});

test('a quadratic fitted to years keeps its digits, a named function is not a letter to find, and a table may use one', () => {
  // x in years: x², x and 1 are nearly the same column. The fit still goes through the points.
  const truth = (x) => 0.5 * (x - 2010) ** 2 + 3 * (x - 2010) + 7;
  const points = Array.from({ length: 21 }, (unused, index) => ({ x: 2000 + index, y: truth(2000 + index) }));
  const fit = fitModel((x, [a, b, c]) => a * x * x + b * x + c, ['a', 'b', 'c'], points);
  assert.ok(!fit.error, fit.error);
  assert.ok(Math.abs(fit.values[0] - 0.5) < 1e-6, `a = ${fit.values[0]}`);
  for (const { x, y } of points) {
    const [a, b, c] = fit.values;
    assert.ok(Math.abs(a * x * x + b * x + c - y) < 1e-3, `at ${x}: ${a * x * x + b * x + c} for ${y}`);
  }
  assert.ok(fit.r2 > 0.999999, `r² = ${fit.r2}`);
  // Points that do not pin the letters down still say so.
  assert.ok(fitModel((x, [m, b]) => m * x + b, ['m', 'b'], [{ x: 2, y: 1 }, { x: 2, y: 5 }, { x: 2, y: 9 }]).error);

  // f is the function on line 1, not a third letter: y1 ~ a·f(x1) + b finds a and b only.
  const rows = parseCalculatorRows([
    { text: 'f(x)=x^(2)' },
    { type: 'table', x: ['1', '2', '3'], y: ['5', '11', '21'] },
    { text: 'y1~af(x1)+b' },
  ], { regression: true });
  assert.equal(rows[2].kind, ENTRY_KINDS.FUNCTION, rows[2].error);
  assert.deepEqual(rows[2].fit.names, ['a', 'b']);
  assert.ok(Math.abs(rows[2].fit.values[0] - 2) < 1e-9 && Math.abs(rows[2].fit.values[1] - 3) < 1e-9, String(rows[2].fit.values));

  // A table whose y column is a rule that calls a named function gives the fit real points, wherever that line is.
  const made = parseCalculatorRows([
    { type: 'table', x: ['1', '2', '3'], y: [], formula: 'g(x)' },
    { text: 'y1~mx1+b' },
    { text: 'g(x)=2x+1' },
  ], { regression: true });
  assert.equal(made[1].kind, ENTRY_KINDS.FUNCTION, made[1].error);
  assert.ok(Math.abs(made[1].fit.values[0] - 2) < 1e-9 && Math.abs(made[1].fit.values[1] - 1) < 1e-9, String(made[1].fit.values));
});
