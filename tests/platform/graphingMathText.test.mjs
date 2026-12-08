// How a line of the graphing calculator is typed and drawn as math
// (src/platform/assessment/graphingMathText.js; Desmos-like calculator, phase 2).
// Browser-proven by tests/browser/graphingCalculatorDesmos.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyMathKey, canonicalMathText, caretStops, evaluationText, parseMathText, snapCaret, spokenMathText,
} from '../../src/platform/assessment/graphingMathText.js';
import { parseGraphEntry } from '../../src/platform/assessment/graphingCalculatorModel.js';
import { parse } from '../../src/platform/math/mathjs.js';

const type = (keys, start = { text: '', caret: 0 }) => keys.reduce((state, key) => applyMathKey(state.text, state.caret, key), start);
const show = (state) => `${state.text.slice(0, state.caret)}|${state.text.slice(state.caret)}`;

test('a fraction is typed with "/" and the cursor stays in its bottom until the right arrow', () => {
  // The test-day habit: y = 2/3 → x + 1.
  assert.equal(show(type([...'y=2/3', 'ArrowRight', ...'x+1'])), 'y=(2)/(3)x+1|');
  // Without the arrow, x + 1 is in the bottom, as on test day.
  assert.equal(show(type([...'y=2/3x+1'])), 'y=(2)/(3x+1|)');
  // The whole term before the slash is the top: 2x, a bracket, a root.
  assert.equal(show(type([...'2x/3'])), '(2x)/(3|)');
  assert.equal(show(type([...'y=1+2x/3'])), 'y=1+(2x)/(3|)');
  assert.equal(show(type(['(', ...'x+1', ')', '/', '2'])), '(x+1)/(2|)');
  assert.equal(show(type([...'sqrt', 'x', ')', '/', '2'])), '(sqrt(x))/(2|)');
  // Nothing before it: an empty fraction, the cursor in its top.
  assert.equal(show(type(['/'])), '(|)/()');
  assert.equal(show(type([...'y=', '/'])), 'y=(|)/()');
});

test('a power is typed with "^" and the cursor stays in the exponent until the right arrow', () => {
  assert.equal(show(type([...'y=x^2', 'ArrowRight', ...'-4'])), 'y=x^(2)-4|');
  assert.equal(show(type([...'y=x^2-4'])), 'y=x^(2-4|)', 'no arrow: still in the exponent');
  assert.equal(show(type(['^'])), '|', 'nothing to raise');
  assert.equal(show(type([...'x+', '^'])), 'x+|');
  // The a² key types the 2 and steps out.
  assert.equal(show(type(['x', { insert: '^(2)', inside: 4 }, '+', '1'])), 'x^(2)+1|');
});

test('brackets come in pairs, a typed closing bracket steps over the one that is there, and words become symbols', () => {
  assert.equal(show(type(['2', '('])), '2(|)');
  assert.equal(show(type(['2', '(', 'x', ')'])), '2(x)|');
  assert.equal(show(type([')'])), '|', 'a closing bracket with nothing to close is not typed');
  assert.equal(show(type([...'y=|x-2|+3'])), 'y=abs(x-2)+3|');
  assert.equal(show(type([...'sqrt', '9'])), 'sqrt(9|)');
  assert.equal(show(type([...'2pi'])), '2π|');
  assert.equal(show(type([...'y<=2'])), 'y≤2|');
  assert.equal(show(type([...'y>=2'])), 'y≥2|');
  assert.equal(show(type(['x', ' ', '+'])), 'x+|', 'a space types nothing');
  assert.equal(show(type(['{', 'x', '}'])), '{x}|');
});

test('backspace takes a character, steps into a fraction or a power, and at its start takes it apart', () => {
  let state = type([...'y=2/3']);
  state = type(['Backspace'], state);
  assert.equal(show(state), 'y=(2)/(|)');
  state = type(['Backspace'], state);
  assert.equal(show(state), 'y=2|', 'at the start of the bottom the fraction goes and its top stays');
  // After a fraction, backspace steps into it instead of deleting all of it.
  assert.equal(show(type([...'2/3', 'ArrowRight', 'Backspace'])), '(2)/(3|)');
  // A power: its exponent, then the power itself.
  assert.equal(show(type([...'x^2', 'Backspace'])), 'x^(|)');
  assert.equal(show(type([...'x^2', 'Backspace', 'Backspace'])), 'x|');
  assert.equal(show(type([...'x^23', 'ArrowLeft', 'ArrowLeft', 'Backspace'])), 'x|23', 'what was in the exponent stays');
  // A function and a bracket are taken apart the same way.
  assert.equal(show(type([...'sin(x', 'Backspace', 'Backspace'])), '|');
  assert.equal(show(type(['(', 'x', 'ArrowLeft', 'Backspace'])), '|x');
  assert.equal(show(type(['x', 'Delete'])), 'x|');
  assert.equal(show(type(['x', 'y', 'Home', 'Delete'])), '|y');
});

test('the cursor never stands inside "sqrt(", between "^" and "(", or between the halves of a fraction', () => {
  assert.deepEqual(caretStops(parseMathText('(1)/(2)x^(2)')), [0, 1, 2, 5, 6, 7, 8, 10, 11, 12]);
  assert.deepEqual(caretStops(parseMathText('sqrt(x)')), [0, 5, 6, 7]);
  assert.deepEqual(caretStops(parseMathText('')), [0]);
  assert.ok([0, 5].includes(snapCaret(parseMathText('sqrt(x)'), 2)));
  // Arrows walk the stops, in and out of each part.
  const walk = [];
  let state = { text: '(1)/(2)x', caret: 0 };
  for (let step = 0; step < 6; step += 1) {
    walk.push(state.caret);
    state = applyMathKey(state.text, state.caret, 'ArrowRight');
  }
  assert.deepEqual(walk, [0, 1, 2, 5, 6, 7]);
  assert.equal(applyMathKey('(1)/(2)x', 5, 'ArrowLeft').caret, 2);
  assert.equal(applyMathKey('abc', 1, 'End').caret, 3);
  assert.equal(applyMathKey('abc', 1, 'Home').caret, 0);
});

test('what is evaluated is what is drawn: a typed fraction is one thing', () => {
  assert.equal(evaluationText('y=(1)/(2)x+3'), 'y=((1)/(2))x+3');
  // The parser alone reads (1)/(2)x as 1 over 2x.
  assert.equal(parse('(1)/(2)x').toString({ parenthesis: 'all' }), '1 / (2 x)');
  assert.equal(parseGraphEntry('y=(1)/(2)x+3').evaluate(4), 5);
  assert.equal(parseGraphEntry('y=(x+1)/(x-2)').evaluate(5), 2);
  assert.equal(parseGraphEntry('y=((1)/(2))/(4)').evaluate(0), 0.125);
  assert.equal(parseGraphEntry('y=x^((1)/(3))').evaluate(-8), -2);
  assert.equal(parseGraphEntry('y=2^(x+1)').evaluate(3), 16);
  assert.equal(evaluationText('y=2x+('), 'y=2x+(', 'brackets that do not pair are left as typed, for the model to explain');
});

test('a line typed on one line keeps its meaning when it is read into the typed form', () => {
  // Lines kept from before this phase, and pasted lines. "/" as the model's parser reads it.
  const cases = {
    'y = 1/2x + 3': 'y=(1)/(2)x+3',
    'y=x^2+3': 'y=x^(2)+3',
    '2x/3y': '(2x)/(3y)',
    'x/2x': '(x)/(2x)',
    'y=x^-1': 'y=x^(-1)',
    'y=2x²': 'y=2x^(2)',
    'y=|x-2|': 'y=abs(x-2)',
    'y = (x+1)/(x-2)': 'y=(x+1)/(x-2)',
    'y=1/2x^2': 'y=(1)/(2)x^(2)',
    'y=-1/2x': 'y=-(1)/(2)x',
    '2^x/4': '(2^(x))/(4)',
    'y = √(x+1) · 3 ÷ 2': 'y=sqrt(x+1)*(3)/(2)',
    'y <= 2x': 'y≤2x',
    '3x + 2y = 6': '3x+2y=6',
    'y=2pi': 'y=2π',
    '2(x + 4) = 3(x + 9)': '2(x+4)=3(x+9)',
  };
  for (const [typed, canonical] of Object.entries(cases)) assert.equal(canonicalMathText(typed), canonical, typed);
  // The same function before and after: every one of these draws the same graph.
  for (const typed of ['y = 1/2x + 3', 'y=x^2+3', 'y=x/2x', 'y=1/2x^2', 'y=-1/2x', 'y=2^x/4', 'y=3/x', 'y=x^2x', 'y=sqrt(x)/2', 'y=2x/3', 'y=1/x^2', 'y=6/2(1+2)x', 'y=x^1/2', 'y=1/-2x', 'y=x^-2^2', 'y=2^3^2', 'y=2^-x^2']) {
    const before = parseGraphEntry(typed);
    const after = parseGraphEntry(canonicalMathText(typed));
    assert.equal(after.kind, before.kind, typed);
    for (const x of [-2.5, 0.75, 3, 7]) assert.equal(after.evaluate(x), before.evaluate(x), `${typed} at x = ${x}`);
  }
  assert.equal(canonicalMathText(canonicalMathText('y = 1/2x + 3')), 'y=(1)/(2)x+3', 'reading it twice changes nothing');
  assert.equal(canonicalMathText('y=/2'), 'y=/2', 'a slash with nothing above it stays as typed');
  assert.equal(canonicalMathText('y=2x+('), 'y=2x+(', 'so does a line whose brackets do not pair');
});

test('a key never makes a line longer than allowed, and a line is said aloud as math', () => {
  const full = 'x'.repeat(120);
  assert.equal(applyMathKey(full, 120, '+').text, full);
  assert.equal(applyMathKey(full, 120, '/').text, full);
  assert.equal(applyMathKey('x', 1, '+', { maxLength: 1 }).text, 'x');
  assert.equal(spokenMathText('y=(2)/(3)x^(2)-sqrt(x)'), 'y equals fraction 2 over 3 end fraction x to the power 2 end power minus square root of x end root');
  assert.equal(spokenMathText('abs(x-2)≤4'), 'absolute value of x minus 2 end absolute value is less than or equal to 4');
});

test('digits after a letter are part of its name (x1), and a name with a bracket is one piece', () => {
  const tree = parseMathText('y1=x1+sin(x)');
  const subs = tree.nodes.filter((node) => node.sub).map((node) => node.ch);
  assert.deepEqual(subs, ['1', '1']);
  assert.equal(tree.nodes.find((node) => node.k === 'f').name, 'sin');
  assert.equal(parseMathText('arcsin(x)').nodes[0].name, 'arcsin', 'the longest name wins');
  assert.equal(parseMathText('2(').balanced, false);
});
