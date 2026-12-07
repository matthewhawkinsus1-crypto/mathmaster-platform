// Sliders and named functions in the graphing calculator (Desmos-like calculator, phase 5):
// src/platform/assessment/graphingCalculatorModel.js (parseCalculatorRows' scope),
// graphingMathText.js (letters side by side are a product) and graphingCalculatorState.js.
// Browser-proven by tests/browser/graphingCalculatorDesmos.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ENTRY_KINDS, GRAPHING_LIMITS, isFreeLetter, parseCalculatorRows, parseGraphEntry } from '../../src/platform/assessment/graphingCalculatorModel.js';
import { evaluationText, lettersIn } from '../../src/platform/assessment/graphingMathText.js';
import { calculatorReducer, createCalculatorState } from '../../src/platform/assessment/graphingCalculatorState.js';
import { pointsOfInterest } from '../../src/platform/assessment/graphingCalculatorPoints.js';
import { executableSource, region } from './helpers/sourceContract.mjs';

const rows = (...texts) => parseCalculatorRows(texts.map((text) => ({ text })));

test('letters side by side are a product, and a word the calculator knows stays whole', () => {
  assert.equal(evaluationText('y=mx+b'), 'y=m*x+b');
  assert.equal(evaluationText('y=abx'), 'y=a*b*x');
  assert.equal(evaluationText('y=2pix'), 'y=2pi*x', 'pi is one thing');
  assert.equal(evaluationText('y=sin(x)'), 'y=sin(x)');
  assert.equal(evaluationText('y=sinx'), 'y=sin*x');
  assert.equal(parseGraphEntry('y=sinx').code, 'needs-brackets', 'still told to put brackets after sin');
  assert.equal(evaluationText('y=x1+y1'), 'y=x1+y1', 'x1 is a name');
  assert.equal(evaluationText('x1y1'), 'x1*y1');
  assert.equal(evaluationText('y=a(x-h)^(2)+k'), 'y=a(x-h)^(2)+k');
  assert.equal(parseGraphEntry('y=xx').evaluate(3), 9);
  // The single letters a line uses, for the sliders it is offered.
  assert.deepEqual(lettersIn('y=mx+b'), ['y', 'm', 'x', 'b']);
  assert.deepEqual(lettersIn('y=a(x-h)^(2)+k').sort(), ['a', 'h', 'k', 'x', 'y']);
  assert.deepEqual(lettersIn('y=2pix+sin(x)+x1'), ['y', 'x'], 'not pi, not a function\'s name, not x1');
  assert.deepEqual(['a', 'm', 'z', 'x', 'y', 'e', 'ab', '1', 'M'].map(isFreeLetter), [true, true, true, false, false, false, false, false, false]);
});

test('a letter given a number on one line is that number on every other line', () => {
  const [line, m, b] = rows('y=mx+b', 'm=2', 'b=-1');
  assert.deepEqual([m.kind, m.name, m.value], [ENTRY_KINDS.SLIDER, 'm', 2]);
  assert.deepEqual([line.kind, line.evaluate(0), line.evaluate(3)], [ENTRY_KINDS.FUNCTION, -1, 5]);
  assert.equal(b.value, -1);
  // Below or above the line that uses it; a number the way any line reads one.
  assert.equal(rows('a=(1)/(2)', 'y=ax')[1].evaluate(4), 2);
  // A letter beside a bracket is a product: vertex form.
  const [vertex] = rows('y=a(x-h)^(2)+k', 'a=2', 'h=1', 'k=-3');
  assert.deepEqual([vertex.evaluate(1), vertex.evaluate(3)], [-3, 5]);
  // Without a number the line says so; alone (no list) it always does.
  assert.equal(rows('y=mx+b', 'm=2')[0].error, '"b" has no value yet. Give it one on its own line, like b = 1.');
  assert.equal(parseGraphEntry('y=mx+b').code, 'unknown-symbol');
  // A letter set twice keeps its first value, and the second line says where.
  const twice = rows('m=2', 'y=mx', 'm=5');
  assert.equal(twice[1].evaluate(1), 2);
  assert.deepEqual([twice[2].kind, twice[2].error], [ENTRY_KINDS.ERROR, 'm already has a value on line 1.']);
  // Only a number: never a rule in x, never x, y or e.
  assert.equal(rows('q=2x')[0].code, 'left-side');
  // A letter may be given another letter's number (review of #746): it shows that value, with no slider.
  assert.deepEqual(['kind', 'value', 'adjustable'].map((key) => rows('m=n', 'n=2')[0][key]), [ENTRY_KINDS.SLIDER, 2, false]);
  assert.equal(rows('e=5')[0].kind, ENTRY_KINDS.ERROR);
  assert.equal(rows('x=5')[0].kind, ENTRY_KINDS.VERTICAL, 'x = 5 is still a vertical line');
  // Inequalities, restrictions, points and tables use the letters too.
  assert.equal(rows('y<mx', 'm=2')[0].boundary.evaluate(3), 6);
  assert.equal(rows('y=x{x>c}', 'c=1')[0].evaluate(0), null);
  assert.deepEqual(rows('(a,2a)', 'a=3')[0].points, [{ x: 3, y: 6 }]);
  assert.deepEqual(parseCalculatorRows([{ text: 'm=3' }, { type: 'table', x: ['2'], formula: 'mx' }])[1].points, [{ x: 2, y: 6 }]);
});

test('a function named on one line can be used on another', () => {
  const [f, value, shifted, g, gAt] = rows('f(x)=x^(2)-4', 'f(3)', 'y=f(x)+2', 'g(x)=f(x-1)', 'g(1)');
  assert.deepEqual([f.kind, f.defines, f.evaluate(3)], [ENTRY_KINDS.FUNCTION, 'f', 5]);
  assert.deepEqual([value.kind, value.value], [ENTRY_KINDS.VALUE, 5]);
  assert.deepEqual([shifted.evaluate(0), shifted.evaluate(3)], [-2, 7]);
  assert.deepEqual([g.evaluate(1), gAt.value], [-4, -4]);
  // Used above the line that names it.
  assert.equal(rows('h(2)', 'h(x)=3x')[0].value, 6);
  // A function that calls itself, or two that call each other, has no value: it is not followed for ever.
  assert.equal(rows('p(x)=p(x)+1')[0].evaluate(2), null);
  const [a, b] = rows('a(x)=b(x)', 'b(x)=a(x)');
  assert.deepEqual([a.evaluate(1), b.evaluate(1)], [null, null]);
  assert.equal(rows('p(x)=p(x)+1', 'p(2)')[1].kind, ENTRY_KINDS.ERROR);
  // Where it has no value (1/x at 0), what uses it has none.
  assert.equal(rows('r(x)=(1)/(x)', 'y=r(x)+1')[1].evaluate(0), null);
  // Its gray points are a line's, under the same guards.
  const entries = rows('f(x)=x^(2)-4', 'y=f(x)+4');
  assert.deepEqual(pointsOfInterest(entries, 1, [-10, 10, 10, -10]).map(({ x, y }) => [x, y]), [[0, 0]]);
  // A name with no line, and y or x(…) as before.
  assert.equal(rows('w(3)')[0].code, 'unknown-symbol');
  assert.equal(parseGraphEntry('y=x(x+1)').evaluate(2), 6);
  // A letter beside a bracket multiplies the POWER of the bracket: x(x + 1)^2 at 2 is 2 · 9, never (2 · 3)^2.
  assert.equal(parseGraphEntry('y=x(x+1)^(2)').evaluate(2), 18);
  assert.equal(parseGraphEntry('y=2x(x+1)^(2)').evaluate(2), 36);
  // Nothing is left behind for the next line read on its own.
  assert.equal(parseGraphEntry('f(3)').kind, ENTRY_KINDS.ERROR);
  assert.equal(parseGraphEntry('y=mx').kind, ENTRY_KINDS.ERROR);
});

test('Add sliders puts a line for each letter under the line that needs them, as one step', () => {
  const run = (state, ...actions) => actions.reduce(calculatorReducer, state);
  let state = createCalculatorState(['y=mx+b', 'y=4']);
  state = run(state, { type: 'addSliders', afterId: state.rows[0].id, names: ['m', 'b', 'm', 'x', 'pi'] });
  assert.deepEqual(state.rows.map((row) => row.text), ['y=mx+b', 'm=1', 'b=1', 'y=4'], 'each free letter once, never x');
  assert.equal(state.past.length, 1);
  assert.deepEqual(run(state, { type: 'undo' }).rows.map((row) => row.text), ['y=mx+b', 'y=4']);
  assert.equal(run(state, { type: 'addSliders', afterId: 1, names: [] }), state);
  let full = createCalculatorState(Array.from({ length: GRAPHING_LIMITS.maxEntries - 1 }, () => 'y=x'));
  assert.equal(run(full, { type: 'addSliders', afterId: 1, names: ['m', 'b'] }), full, 'not past the limit');
  full = run(full, { type: 'addSliders', afterId: 1, names: ['m'] });
  assert.equal(full.rows.length, GRAPHING_LIMITS.maxEntries);
});

test('the panel offers sliders only for letters with no number, and a slider writes its own line', () => {
  const panel = readFileSync(new URL('../../src/components/assessment/GraphingCalculatorPanel.jsx', import.meta.url), 'utf8');
  assert.match(panel, /const wanted = entry\?\.code === 'unknown-symbol' && !line\.text\.includes\('~'\)\s*\? lettersIn\(line\.text\)\.filter\(\(name\) => isFreeLetter\(name\) && name !== ownName && !definedLetters\.has\(name\)\)\s*: \[\];/);
  assert.match(panel, /dispatch\(\{ type: 'addSliders', afterId: line\.id, names: wanted \}\);/);
  const slider = region(panel, 'data-graphing-slider={entry.name}', '/>', 'the slider');
  assert.match(panel, /<input\s+type="range"\s+className="gc-slider"/);
  assert.match(slider, /aria-valuetext=\{`\$\{entry\.name\} is \$\{formatNumber\(entry\.value\)\}`\}/);
  assert.match(slider, /onChange=\{\(event\) => updateLine\(line\.id, `\$\{entry\.name\}=\$\{Number\(event\.target\.valueAsNumber\.toFixed\(1\)\)\}`\)\}/, 'through the list, so it is undone like typing');
  // The model holds the scope only while a line is read, and still never evaluates text as code.
  const model = executableSource(readFileSync(new URL('../../src/platform/assessment/graphingCalculatorModel.js', import.meta.url), 'utf8'));
  assert.match(model, /\} finally \{\s*activeScope = outer;\s*\}/);
  assert.doesNotMatch(model, /\beval\s*\(|new\s+Function\b|\bFunction\s*\(/);
});

test('a function that calls itself many times over gives no value quickly, and does not freeze the page', () => {
  const started = Date.now();
  const [entry, value] = parseCalculatorRows([{ text: 'f(x)=f(x)+f(x)+f(x)+f(x)+f(x)+f(x)' }, { text: 'f(1)' }]);
  if (entry.kind === ENTRY_KINDS.FUNCTION) {
    for (let x = -10; x <= 10; x += 0.01) assert.equal(entry.evaluate(x), null);
  }
  assert.notEqual(value.kind, ENTRY_KINDS.VALUE);
  assert.ok(Date.now() - started < 2000, `took ${Date.now() - started} ms`);
  // The budget is for one value: a long honest chain still works.
  const rows = parseCalculatorRows([{ text: 'g(x)=x+1' }, { text: 'g(g(g(g(g(g(g(g(1))))))))+g(2)+g(3)+g(4)' }]);
  assert.equal(rows[1].value, 9 + 3 + 4 + 5);
});

test('a function that needs another function to be read at all can still be called', () => {
  const rows = parseCalculatorRows([{ text: 'h(2)' }, { text: 'h(x)=x+1{x<f(2)}' }, { text: 'f(x)=3x' }]);
  assert.equal(rows[1].kind, ENTRY_KINDS.FUNCTION);
  assert.equal(rows[0].kind, ENTRY_KINDS.VALUE);
  assert.equal(rows[0].value, 3);
});
