// THE GRAPHING CALCULATOR'S MATHEMATICS (src/platform/assessment/graphingCalculatorModel.js).
//
// What a student types into the secure practice test's graphing calculator is
// read as mathematics and never run as code: mathjs parses it, an allowlist
// checks the tree, and plain closures over Math.* compute it. These tests hold
// the three promises that makes — it graphs what a student means, it refuses
// everything that is not plain mathematics with a sentence they can act on,
// and nothing typed can make it do unbounded work.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  ANGLE_MODES, DEFAULT_VIEWPORT, ENTRY_KINDS, GRAPHING_LIMITS, evaluateAt, findGraphFeatures, findIntersections, formatNumber,
  normalizeEntryText, panViewport, parseGraphEntries, parseGraphEntry, readNumberEntry, tableOfValues, tapTraceText, zoomViewport,
} from '../../src/platform/assessment/graphingCalculatorModel.js';
import { executableSource } from './helpers/sourceContract.mjs';

const at = (text, xs, options) => {
  const entry = parseGraphEntry(text, options);
  assert.equal(entry.kind, ENTRY_KINDS.FUNCTION, `${text}: ${entry.error || entry.kind}`);
  return xs.map((x) => entry.evaluate(x));
};
const close = (actual, expected, message) => assert.ok(Math.abs(actual - expected) < 1e-9, `${message}: ${actual} vs ${expected}`);

test('the ways a student writes a graph all graph, as functions of x', () => {
  assert.deepEqual(at('y = 2x + 1', [-2, 0, 3]), [-3, 1, 7]);
  assert.deepEqual(at('Y = 2X + 1', [1]), [3], 'a phone capitalising the first letter changes nothing');
  assert.deepEqual(at('x^2 - 3', [-2, 0, 2]), [1, -3, 1], 'a bare expression in x is graphed');
  assert.deepEqual(at('f(x) = x^2', [3]), [9]);
  assert.deepEqual(at('y = 3', [-5, 5]), [3, 3], 'y = a number is a horizontal line');
  assert.deepEqual(at('x(x + 1)', [2]), [6], 'x(…) is a product, as on paper');
  assert.deepEqual(at('1/2x', [4]), [2], '1/2x is (1/2)x — the platform\'s typed-fraction reading');
  assert.deepEqual(at('2x²', [3]), [18]);
  assert.deepEqual(at('|x - 2|', [0, 5]), [2, 3]);
  assert.deepEqual(at('||x| - 2|', [-1]), [1]);
  assert.deepEqual(at('√x', [9]), [3]);
  assert.deepEqual(at('y = −x + 4', [1]), [3], 'a phone\'s minus sign');
  assert.deepEqual(at('y = 2·x ÷ 4', [2]), [1]);
  close(at('y = log(x)', [100])[0], 2, 'log is base 10');
  close(at('ln(x)', [Math.E])[0], 1, 'ln is natural');
  close(at('log(x, 2)', [8])[0], 3, 'log with a base');
  close(at('e^x', [1])[0], Math.E, 'e');
  close(at('2pi x', [1])[0], 2 * Math.PI, 'pi');
});

test('x = a number is a vertical line, and a line without x is a value', () => {
  assert.deepEqual(parseGraphEntry('x = 4'), { kind: ENTRY_KINDS.VERTICAL, text: 'x = 4', x: 4 });
  assert.equal(parseGraphEntry('x = 2 + 2').x, 4);
  assert.equal(parseGraphEntry('x = 3x').kind, ENTRY_KINDS.ERROR);
  assert.deepEqual(parseGraphEntry('(3 + 4)/2'), { kind: ENTRY_KINDS.VALUE, text: '(3 + 4)/2', value: 3.5 });
  assert.equal(parseGraphEntry('2^10').value, 1024);
  assert.equal(parseGraphEntry('sqrt(2)^2').value, 2.0000000000000004);
  assert.equal(parseGraphEntry('   ').kind, ENTRY_KINDS.EMPTY);
});

test('Degrees mode converts exactly where an angle goes in or comes out', () => {
  close(parseGraphEntry('sin(30)', { angleMode: ANGLE_MODES.DEGREES }).value, 0.5, 'sin 30°');
  close(parseGraphEntry('cos(60)', { angleMode: ANGLE_MODES.DEGREES }).value, 0.5, 'cos 60°');
  close(parseGraphEntry('asin(1)', { angleMode: ANGLE_MODES.DEGREES }).value, 90, 'asin 1 in degrees');
  close(parseGraphEntry('sin(pi/6)').value, 0.5, 'radians by default');
  close(parseGraphEntry('sqrt(16)', { angleMode: ANGLE_MODES.DEGREES }).value, 4, 'non-trig functions untouched');
});

test('undefined points are gaps, never Infinity or a complex number', () => {
  const sqrt = parseGraphEntry('sqrt(x)');
  assert.equal(sqrt.evaluate(-4), null);
  assert.equal(sqrt.evaluate(4), 2);
  const reciprocal = parseGraphEntry('1/x');
  assert.equal(reciprocal.evaluate(0), null);
  assert.equal(evaluateAt(reciprocal, 2), 0.5);
  assert.equal(evaluateAt(parseGraphEntry('5'), 2), null, 'a value line has no y at x');
  assert.equal(parseGraphEntry('1/0').kind, ENTRY_KINDS.ERROR);
  assert.equal(parseGraphEntry('sqrt(-1)').kind, ENTRY_KINDS.ERROR);
  assert.equal(parseGraphEntry('asin(2)').kind, ENTRY_KINDS.ERROR);
});

test('anything that is not plain mathematics is refused, with a sentence to act on', () => {
  const refused = [
    // assignment and definitions
    // (a = 5 gives a letter a number since phase 5; a rule in x for a letter, and a letter with no number, are refused.)
    'a = 2x', 'y = mx + b', 'g = x', 'x == 1',
    // mathjs's own functions and objects
    'import(1)', 'evaluate("1")', 'createUnit("foo")', 'parse("x")', 'simplify(x)', 'derivative(x^2, x)', 'compile("x")',
    'config({})', 'typed(1)', 'help(sin)',
    // structures and syntax that are not arithmetic
    '[1, 2]', '{a: 1}', 'x.y', 'x[1]', '1:3', 'x ? 1 : 2', 'x; y', '"abc"', 'true', 'null', 'x\'',
    // operators outside + − × ÷ ^
    '3!', 'x % 2', '2 mod 3', 'x & 1', 'x or 1', 'not x', 'x xor 1', '5 to cm', 'x .* 2',
    // units, unknown names, broken lines, and inequalities that are not a region to shade
    // (y < 2x + 1 and x > 3 are read since phase 4: graphingCalculatorRegions.test.mjs)
    '2 cm', 'sin x', 'f(2)', '2x + 3 < 7', '-2 < x < 3', 'y =< 3', 'x != 1', '|x', 'y =', '= 5', '3.5.2', '1e400',
  ];
  for (const text of refused) {
    const entry = parseGraphEntry(text);
    assert.equal(entry.kind, ENTRY_KINDS.ERROR, `${text} must be refused, got ${entry.kind}`);
    assert.ok(typeof entry.error === 'string' && entry.error.length > 10 && !/undefined|TypeError|SyntaxError/.test(entry.error), `${text}: "${entry.error}" is not a sentence for a student`);
    assert.equal(entry.evaluate, undefined, `${text}: a refused line computes nothing`);
  }
  // Refused by the allowlist itself, not by an accident further down: a
  // mathjs function is named as not one of this calculator's.
  // Since phase 5 letters side by side are a product (mx is m times x), so a mathjs function's name never reaches
  // the parser as a name at all: import(1) is i·m·p·o·r·t(1), refused at its first letter with no value.
  for (const text of ['import(1)', 'evaluate("1")', 'createUnit("foo")', 'simplify(x)']) {
    const entry = parseGraphEntry(text);
    assert.equal(entry.kind, ENTRY_KINDS.ERROR, text);
    assert.match(entry.code, /^(unknown-symbol|symbol)$/, text);
  }
  // A name that does reach the parser (a letter with digits) is still refused by the allowlist itself.
  for (const text of ['e2(1)', 'x1(2)', 'q7(x)']) {
    const entry = parseGraphEntry(text);
    assert.equal(entry.code, 'unknown-function', text);
    assert.match(entry.error, /sin, cos, tan, sqrt/);
  }
  assert.equal(parseGraphEntry('a = 2x').code, 'left-side');
  assert.deepEqual([parseGraphEntry('a = 5').kind, parseGraphEntry('a = 5').value], [ENTRY_KINDS.SLIDER, 5]);
  assert.equal(parseGraphEntry('x % 2').code, 'unsupported-operator');
  // A character no key makes is named, in the keypad's words (TOOL-8, W6-4).
  assert.equal(parseGraphEntry('[1, 2]').code, 'symbol');
  assert.match(parseGraphEntry('[1, 2]').error, /It could not read “\[”\. Use x, numbers/);
});

test('f(x) = … labels a graph and defines nothing another line can call', () => {
  const [definition, use, other] = parseGraphEntries(['f(x) = x^2', 'f(3)', 'g(x) = f(x) + 1']);
  assert.equal(definition.kind, ENTRY_KINDS.FUNCTION);
  assert.equal(definition.label, 'f(x)');
  assert.equal(use.kind, ENTRY_KINDS.ERROR, 'no scope carries f from one line to the next');
  assert.equal(other.kind, ENTRY_KINDS.ERROR);
});

test('typing cannot make it do unbounded work', () => {
  assert.equal(parseGraphEntry('x+'.repeat(60) + 'x').code, 'too-long', 'more than 120 characters');
  const nodes = parseGraphEntry('1+'.repeat(52) + '1');
  assert.equal(nodes.kind, ENTRY_KINDS.ERROR, `${(52 * 2) + 1} chars but over ${GRAPHING_LIMITS.maxNodes} nodes`);
  assert.equal(parseGraphEntry('('.repeat(GRAPHING_LIMITS.maxDepth) + 'x' + ')'.repeat(GRAPHING_LIMITS.maxDepth)).kind, ENTRY_KINDS.FUNCTION);
  assert.equal(parseGraphEntry('('.repeat(GRAPHING_LIMITS.maxDepth + 1) + 'x' + ')'.repeat(GRAPHING_LIMITS.maxDepth + 1)).code, 'too-deep');
  assert.equal(parseGraphEntries(Array.from({ length: 20 }, () => 'x')).length, GRAPHING_LIMITS.maxEntries);
  const square = parseGraphEntry('x^2');
  assert.equal(tableOfValues(square, { rows: 10000 }).length, GRAPHING_LIMITS.maxTableRows);
  assert.deepEqual(tableOfValues(square, { step: 0 }), []);
  assert.deepEqual(tableOfValues(square, { start: 'abc' }), []);
  assert.deepEqual(tableOfValues(square, { start: 1e9 }), []);
  assert.deepEqual(tableOfValues(parseGraphEntry('7'), {}), [], 'only a graphed line has a table');
  assert.equal(GRAPHING_LIMITS.maxInputLength, 120);
});

test('the table of values steps cleanly and reports gaps', () => {
  assert.deepEqual(tableOfValues(parseGraphEntry('y = 2x + 1')), [-3, -2, -1, 0, 1, 2, 3].map((x) => ({ x, y: 2 * x + 1 })));
  assert.deepEqual(tableOfValues(parseGraphEntry('x^2'), { start: 0, step: 0.1, rows: 4 }).map((row) => row.x), [0, 0.1, 0.2, 0.3]);
  assert.deepEqual(tableOfValues(parseGraphEntry('1/x'), { start: -1, step: 1, rows: 3 }).map((row) => row.y), [-1, null, 1]);
});

test('numbers read the way a calculator shows them', () => {
  assert.equal(formatNumber(3.5), '3.5');
  assert.equal(formatNumber(-2.5), '−2.5');
  assert.equal(formatNumber(1 / 3), '0.3333333333');
  assert.equal(formatNumber(0.49999999999999994), '0.5');
  assert.equal(formatNumber(1e12), '1 × 10^12');
  assert.equal(formatNumber(-1e-7), '−1 × 10^−7');
  assert.equal(formatNumber(null), 'undefined');
  assert.equal(formatNumber(NaN), 'undefined');
  assert.equal(formatNumber(0), '0');
});

test('zoom and pan move the view and stop at the limits', () => {
  assert.deepEqual(zoomViewport(DEFAULT_VIEWPORT, 0.5), [-5, 5, 5, -5]);
  assert.deepEqual(zoomViewport(DEFAULT_VIEWPORT, 2), [-20, 20, 20, -20]);
  assert.deepEqual(panViewport(DEFAULT_VIEWPORT, 0.25, 0), [-5, 10, 15, -10]);
  assert.deepEqual(panViewport(DEFAULT_VIEWPORT, 0, -0.5), [-10, 0, 10, -20]);
  const tiny = [-0.0004, 0.0004, 0.0004, -0.0004];
  assert.deepEqual(zoomViewport(tiny, 0.5), tiny, 'no zooming in past the limit');
  const huge = [-9e5, 9e5, 9e5, -9e5];
  assert.deepEqual(zoomViewport(huge, 2), huge, 'no zooming out past the limit');
  assert.deepEqual(panViewport([9e5, 10, 9.9e5, -10], 1, 0), [9e5, 10, 9.9e5, -10], 'no panning off the plane');
  assert.deepEqual(zoomViewport(DEFAULT_VIEWPORT, -1), [...DEFAULT_VIEWPORT]);
});

test('normalization is typing only — the symbols a phone or a math keyboard makes', () => {
  assert.equal(normalizeEntryText('Y = −2X² + π'), 'y = -2x^2 + pi');
  assert.equal(normalizeEntryText('√(x+1) · 3 ÷ 2'), 'sqrt(x+1) * 3 / 2');
  assert.equal(normalizeEntryText('|x - 1| + |x|'), 'abs(x - 1) + abs(x)');
});

test('it never runs what was typed as code, and uses mathjs only to parse', () => {
  const source = readFileSync(new URL('../../src/platform/assessment/graphingCalculatorModel.js', import.meta.url), 'utf8');
  const code = executableSource(source);
  assert.doesNotMatch(code, /\beval\s*\(|new\s+Function\b|\bFunction\s*\(|setTimeout\s*\(\s*['"`]/, 'no eval, no Function constructor');
  const imports = [...code.matchAll(/^\s*import\s+[^;]+;/gm)].map((match) => match[0].trim());
  // Since W6-4 it also reads the keypad's refusal reasons, a module with no
  // imports of its own: mathjs still reaches it only as the parser.
  assert.deepEqual(imports, [
    "import { parse } from '../math/mathjs.js';",
    "import { bracketProblem, calculatorErrorMessage, firstUnreadable } from '../policies/calculatorErrorReasons.js';",
    // Phase 2: how a typed fraction is bracketed before it is parsed. Pure text, no imports of its own.
    "import { evaluationText, lettersIn } from './graphingMathText.js';",
    // Phase 6: the arithmetic of a fit to a table. Numbers in, numbers out, no imports of its own.
    "import { MAX_LETTERS, fitModel } from './graphingCalculatorRegression.js';",
  ], 'the only thing taken from mathjs is its parser');
  const fitting = executableSource(readFileSync(new URL('../../src/platform/assessment/graphingCalculatorRegression.js', import.meta.url), 'utf8'));
  assert.doesNotMatch(fitting, /^\s*import\b/m, 'the fitting module imports nothing');
  const mathText = executableSource(readFileSync(new URL('../../src/platform/assessment/graphingMathText.js', import.meta.url), 'utf8'));
  assert.doesNotMatch(mathText, /^\s*import\b/m, 'the typed-math module imports nothing');
  assert.doesNotMatch(mathText, /\beval\s*\(|new\s+Function\b|\bFunction\s*\(/);
  const reasons = executableSource(readFileSync(new URL('../../src/platform/policies/calculatorErrorReasons.js', import.meta.url), 'utf8'));
  assert.doesNotMatch(reasons, /^\s*import\b/m, 'the shared reasons import nothing');
  assert.doesNotMatch(code, /\bmath\.(evaluate|compile)|\.compile\(\)|\.evaluate\(\s*\{/, 'mathjs\'s evaluator is never called');
  // The allowlist is the whole surface: every operator and function by name.
  const operators = code.match(/const OPERATORS = Object\.freeze\(\{([\s\S]*?)\}\);/)[1];
  assert.deepEqual([...operators.matchAll(/^\s*(\w+):/gm)].map((match) => match[1]), ['add', 'subtract', 'multiply', 'divide', 'pow']);
});

test('a hostile line leaves no trace on the page', () => {
  const before = Object.keys(globalThis).sort();
  for (const text of ['import({x: 1}, {override: true})', 'createUnit("x")', 'x = 5', 'f(x) = x', 'evaluate("a = 1")']) parseGraphEntry(text);
  assert.deepEqual(Object.keys(globalThis).sort(), before);
  assert.equal(parseGraphEntry('x').evaluate(2), 2, 'x still means x');
});

test('a negative base with an odd-denominator exponent has its real root, as on a TI or Desmos', () => {
  // y = x^(1/3) is drawn on both sides of the axis, not only for x ≥ 0.
  assert.deepEqual(at('y = x^(1/3)', [-8, -1, 0, 1, 8]), [-2, -1, 0, 1, 2]);
  assert.deepEqual(at('x^(-1/3)', [-8, 8]), [-0.5, 0.5]);
  for (const [x, expected] of [[-8, 4], [8, 4]]) close(at('x^(2/3)', [x])[0], expected, `x^(2/3) at ${x} is never negative`);
  close(at('x^(5/3)', [-8])[0], -32, 'an odd numerator keeps the sign');
  assert.equal(parseGraphEntry('(-8)^(1/3)').value, -2);
  assert.equal(parseGraphEntry('(-2)^2').value, 4, 'whole powers unchanged');
  // An even root of a negative stays undefined, as everywhere.
  assert.deepEqual(at('x^(1/2)', [-4, 4]), [null, 2]);
  assert.equal(parseGraphEntry('(-2)^0.5').kind, ENTRY_KINDS.ERROR);
  assert.equal(parseGraphEntry('(-8)^(1/4)').kind, ENTRY_KINDS.ERROR);
});

test('tan is undefined at its asymptotes, in degrees and in radians — never a 16-digit number', () => {
  const tan90 = parseGraphEntry('tan(90)', { angleMode: ANGLE_MODES.DEGREES });
  assert.equal(tan90.kind, ENTRY_KINDS.ERROR);
  assert.equal(tan90.code, 'undefined');
  assert.equal(parseGraphEntry('tan(270)', { angleMode: ANGLE_MODES.DEGREES }).kind, ENTRY_KINDS.ERROR);
  assert.equal(parseGraphEntry('tan(pi/2)').kind, ENTRY_KINDS.ERROR);
  close(parseGraphEntry('tan(45)', { angleMode: ANGLE_MODES.DEGREES }).value, 1, 'tan 45°');
  close(parseGraphEntry('tan(pi/4)').value, 1, 'tan π/4');
  assert.equal(parseGraphEntry('y = tan(x)').evaluate(Math.PI / 2), null, 'a gap on the graph');
  close(parseGraphEntry('y = tan(x)').evaluate(1), Math.tan(1), 'elsewhere unchanged');
});

test('the trace and table boxes read numbers the way a line does, and an empty box is no number', () => {
  assert.equal(readNumberEntry('1/2'), 0.5);
  assert.equal(readNumberEntry('−3'), -3);
  assert.equal(readNumberEntry(' 2pi '), 2 * Math.PI);
  close(readNumberEntry('sqrt(2)'), Math.SQRT2, 'a root');
  for (const text of ['', '   ', 'x', 'y = 2', 'abc', '3,5', null, undefined]) assert.equal(readNumberEntry(text), null, JSON.stringify(text));
  const line = parseGraphEntry('y = 2x + 1');
  assert.deepEqual(tableOfValues(line, { start: null, step: 1 }), [], 'an empty start is not 0');
  assert.deepEqual(tableOfValues(line, { start: '', step: 1 }), []);
  assert.deepEqual(tableOfValues(line, { start: 0, step: null }), [], 'nor an empty step');
  assert.deepEqual(tableOfValues(line, { start: readNumberEntry('1/2'), step: readNumberEntry('1/2'), rows: 3 }).map((row) => row.y), [2, 3, 4]);
});


// TOOL-8 for the graphing calculator (W6-4). W5-4 gave the keypad a reason for
// each refusal; this calculator kept its own words, and a "#" silently cut the
// line short. The same diagnosis and sentences now serve both.
test('a refused line says what to change, in the keypad calculator\'s words', async () => {
  const { calculatorErrorMessage: keypadMessage } = await import('../../src/components/calculatorKeys.js');
  const { calculatorErrorMessage } = await import('../../src/platform/policies/calculatorErrorReasons.js');
  assert.equal(keypadMessage, calculatorErrorMessage, 'one function, not a copy');
  const said = (text) => parseGraphEntry(text);
  assert.deepEqual([said('y = (x + 2').code, said('y = (x + 2').error], ['bracket-open', 'A bracket is not closed. Add the missing “)”.']);
  assert.deepEqual([said('y = 2x)').code, said('y = 2x)').error], ['bracket-close', 'A “)” has no “(” to match it.']);
  assert.equal(said('y = 2x +').error, 'It could not read that. Check for a missing number, or two signs side by side.');
  // (Braces are a restriction since phase 4; one that is not a restriction says how to write one.)
  assert.deepEqual([said('y = x {2}').code, said('y = x {2}').error], ['restriction', 'Write a restriction like {0 ≤ x ≤ 16} or {x > 2}.']);
  for (const [text, symbol] of [['y = 2x;', ';'], ['y = [x]', '['], ['y = 2x # 3', '#'], ['# 3', '#']]) {
    const entry = said(text);
    assert.equal(entry.kind, ENTRY_KINDS.ERROR, `${text} is refused, never graphed`);
    assert.equal(entry.code, 'symbol', text);
    assert.equal(entry.error, `It could not read “${symbol}”. Use x, numbers, + − × ÷, brackets and the function keys.`, text);
  }
  // A sentence that already names the problem stands.
  // (Letters side by side are a product since phase 5: evaluate(1) is e·v·a·l…, refused at its first letter with no value.)
  assert.equal(said('evaluate(1)').code, 'unknown-symbol');
  assert.equal(said('nope2(1)').kind, ENTRY_KINDS.ERROR);
  assert.equal(said('x % 2').code, 'unsupported-operator');
  assert.equal(said('sin').code, 'needs-brackets');
  assert.match(said('1/0').error, /^That has no number answer\. Check for dividing by 0/);
  // Lines that are fine are unchanged.
  assert.equal(said('y = 2(x + 1)').kind, ENTRY_KINDS.FUNCTION);
  assert.equal(said('y = log(x, 2)').kind, ENTRY_KINDS.FUNCTION);
  assert.equal(said('|x - 2|').kind, ENTRY_KINDS.FUNCTION);
});

// A flat turn (W5-7's review note, W6-4). Near (x − 2.718)⁶ − 3's minimum every
// x within about 0.02 computes −3, so the shortest "as low" x was 2.7, and in a
// zoomed view that x failed the real-turn test and the minimum vanished.
test('a turn flatter than a parabola reads where it is, in every view', () => {
  const turns = (text, xMin = -10, xMax = 10) => {
    const found = findGraphFeatures(parseGraphEntry(text), { xMin, xMax });
    return { minima: found.minima, maxima: found.maxima, zeros: found.zeros };
  };
  for (const [xMin, xMax] of [[-10, 10], [-5, 5], [2, 4], [2.6, 2.8]]) {
    assert.deepEqual(turns('y = (x - 2.718)^6 - 3', xMin, xMax).minima, [{ x: 2.718, y: -3 }], `(x − 2.718)⁶ − 3 on [${xMin}, ${xMax}]`);
  }
  assert.deepEqual(turns('y = -(x + 0.577)^8 + 2').maxima, [{ x: -0.577, y: 2 }]);
  // A flat touch of y = 0 is that zero, exactly.
  assert.deepEqual(turns('y = (x - 1.234)^6'), { minima: [{ x: 1.234, y: 0 }], maxima: [], zeros: [1.234] });
  // A lopsided flat turn has no middle that is its turn: (x − 1)⁴ + 0.001(x − 1)³
  // turns at x = 1 − 0.00075, where the search finds it.
  assert.deepEqual(turns('y = (x - 1)^4 + 0.001(x - 1)^3', 0.5, 4).minima.map(({ x }) => x), [0.99925]);
  // Parabolas, a cubic's turns and corners are read as before (the integer
  // vertex sweep in assignmentCalculatorSetting covers 6,448 parabolas).
  assert.deepEqual(turns('y = x^3 - 3x'), { minima: [{ x: 1, y: -2 }], maxima: [{ x: -1, y: 2 }], zeros: turns('y = x^3 - 3x').zeros });
  assert.deepEqual(turns('y = abs(x - 0.3) - 2').minima, [{ x: 0.3, y: -2 }]);
  // A flat inflection is not a turn.
  assert.deepEqual([turns('y = (x - 2.718)^5 + 1').minima, turns('y = (x - 2.718)^5 + 1').maxima], [[], []]);
  // TL17: a flat turn reads to its own rounding error, not to the size of its
  // far walls (about 10^4 across [−10, 10], 10^10 across [−50, 50]), which
  // read 3.1416 and 3.142.
  for (const [xMin, xMax] of [[-10, 10], [-50, 50], [2, 4]]) {
    assert.deepEqual(turns('y = (x - 3.14159)^6 - 3', xMin, xMax).minima, [{ x: 3.14159, y: -3 }], `(x − 3.14159)⁶ − 3 on [${xMin}, ${xMax}]`);
  }
  assert.deepEqual(turns('y = (x - 7.654321)^6', -20, 20).minima, [{ x: 7.654321, y: 0 }]);
});

// Where two lines meet (TL18, the rest of #383 R3): the handheld's intersect,
// for the part of the graph on screen.
test('where two lines meet: the crossings on screen, with y at the crossing', () => {
  const view = { xMin: -10, xMax: 10, yMin: -10, yMax: 10 };
  const meet = (a, b, at = view) => findIntersections(parseGraphEntry(a), parseGraphEntry(b), at);
  const crossings = (a, b, at) => meet(a, b, at).points;
  assert.deepEqual(crossings('y = 2x + 1', 'y = -x + 4'), [{ x: 1, y: 3 }]);
  // x² − 4 = −(x − 1)² + 3 at x = (1 ± √13)/2; y is read at the crossing, not
  // at x rounded to 10 digits (which would move y's last digit).
  assert.deepEqual(crossings('f(x) = x^2 - 4', 'y = -(x - 1)^2 + 3'), [
    { x: -1.302775638, y: -2.302775638 },
    { x: 2.302775638, y: 1.302775638 },
  ]);
  // A tangent line touches once; a crossing at y = 0 is 0, not 10^−11.
  assert.deepEqual(crossings('y = x^2', 'y = 2x - 1'), [{ x: 1, y: 1 }]);
  assert.deepEqual(crossings('y = x - 1/3', 'y = 1/3 - x'), [{ x: 0.3333333333, y: 0 }]);
  assert.deepEqual(crossings('y = x^3', 'y = x'), [{ x: -1, y: -1 }, { x: 0, y: 0 }, { x: 1, y: 1 }]);
  assert.deepEqual(crossings('y = sqrt(x)', 'y = x'), [{ x: 0, y: 0 }, { x: 1, y: 1 }]);
  // Parallel lines, and a break (1/x jumps across y = 0 but never meets it).
  assert.deepEqual(meet('y = x', 'y = x + 1'), { points: [], more: false, together: false });
  assert.deepEqual(crossings('y = 1/x', 'y = 0'), []);
  // A vertical line meets a line of x once, when that is on screen.
  assert.deepEqual(crossings('x = 3', 'y = 2x'), [{ x: 3, y: 6 }]);
  assert.deepEqual(crossings('y = 2x', 'x = 30'), []);
  assert.deepEqual(meet('x = 2', 'x = 3'), { points: [], more: false, together: false });
  // At most a few, and "more" when the view holds more.
  const many = meet('y = sin(x)', 'y = 0', { xMin: -100, xMax: 100, yMin: -2, yMax: 2 });
  assert.equal(many.points.length, 8);
  assert.equal(many.more, true);
  // Only lines meet: a calculation, an error or an empty line is no line.
  assert.equal(meet('3 + 4', 'y = x'), null);
  assert.equal(meet('y = x', ''), null);
  assert.equal(meet('y = x', 'y = 2x', { xMin: 1, xMax: 1 }), null);
});

test('lines that are the same say so, instead of rounding error reading as crossings', () => {
  const meet = (a, b) => findIntersections(parseGraphEntry(a), parseGraphEntry(b), { xMin: -10, xMax: 10, yMin: -10, yMax: 10 });
  for (const [a, b] of [['y = 2(x + 1)', 'y = 2x + 2'], ['y = (x + 1)^2', 'y = x^2 + 2x + 1'], ['y = sin(x)^2 + cos(x)^2', 'y = 1'], ['x = 2', 'x = 2']]) {
    assert.deepEqual(meet(a, b), { points: [], more: false, together: 'all' }, `${a} and ${b}`);
  }
  // On top of each other for x ≥ 0 only.
  assert.deepEqual(meet('y = abs(x)', 'y = x'), { points: [], more: false, together: 'part' });
  // Close is not the same: 10^−7 apart is two lines.
  assert.equal(meet('y = 0.1x', 'y = 0.1x + 0.0000001').together, false);
});

test('a tap traces at the x it can mean: a pixel\'s worth of digits, a whole number when one is that close', () => {
  // A view 20 wide on 400 pixels: 0.05 a pixel.
  assert.equal(tapTraceText(3.14159, 0.05), '3.14');
  assert.equal(tapTraceText(-3.456, 0.05), '-3.46');
  assert.equal(tapTraceText(2.98, 0.05), '3');
  assert.equal(tapTraceText(-0.01, 0.05), '0');
  assert.equal(tapTraceText(0.123456, 0.001), '0.123');
  assert.equal(tapTraceText(7.5, 0.4), '7.5');
  // The trace box reads it back as the same number.
  assert.equal(readNumberEntry(tapTraceText(-3.456, 0.05)), -3.46);
  assert.equal(tapTraceText(Number.NaN, 0.05), '');
  assert.equal(tapTraceText(1, 0), '');
});
