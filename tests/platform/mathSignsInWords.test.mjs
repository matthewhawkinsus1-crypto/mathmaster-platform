// Mathematics written as words and signs, for places that cannot draw it: a Live tile, and the names a screen reader
// reads for a choice, a field and a point. A sign that is not known there is read out as code: "x backslash ge 0".
import test from 'node:test';
import assert from 'node:assert/strict';
import { toPlainMath } from '../../src/components/common/mathSegments.js';
import { promptWords } from '../../src/platform/teacher/promptWords.js';
import { choiceAccessibleLabel } from '../../src/platform/interaction/choiceOptions.js';

const reads = (cases) => cases.forEach(([from, to]) => assert.equal(toPlainMath(from), to, from));

test('a sign is a sign whatever stands next to it', () => reads([
  ['$x\\ge0$', 'x≥0'],
  ['$x \\ge 0$', 'x ≥ 0'],
  ['$(x-2)(x+3)\\le0$', '(x-2)(x+3)≤0'],
  ['$3\\times2.5$', '3×2.5'],
  ['$\\dfrac{a}{b}\\cdot\\dfrac{b}{a}$', 'a/b×b/a'],
  ['$\\pi3$', 'π3'],
]));

test('the signs our questions use are known', () => reads([
  ['$40^\\circ$ and $5^{\\circ}$C', '40° and 5°C'],
  ['$5^\\circ$C', '5°C'],
  ['$(f\\circ g)(x)$', '(f∘ g)(x)'],
  ['$1 \\text{ in}\\approx2.5 \\text{ cm}$', '1 in≈2.5 cm'],
  ['$x=\\pm4$', 'x=±4'],
  ['$(x,y)\\to(3x,3y)$', '(x,y)→(3x,3y)'],
  ['$\\angle B$ and $\\theta$', '∠ B and θ'],
  ['Line $\\ell$', 'Line ℓ'],
  ['$\\varphi$ and $\\langle1,2\\rangle$', 'φ and ⟨1,2⟩'],
  ['$45\\%$ of $\\$20$', '45% of $20'],
  ['$x+1,\\ x+2$', 'x+1, x+2'],
  ['$\\Delta y/\\Delta x$', 'Δ y/Δ x'],
  ['$1, 2, \\ldots$', '1, 2, …'],
  ['$\\{y\\mid y>3\\}$', 'y| y>3'],
]));

test('log, ln, sin, cos and tan are words with room around them', () => reads([
  ['$y=\\log(x-2)$', 'y=log(x-2)'],
  ['$\\log_2(x)$', 'log_2(x)'],
  ['$3\\log x$', '3 log x'],
  ['$x=\\ln(5)/\\ln2$', 'x=ln(5)/ln 2'],
  ['$\\cos\\theta$', 'cos θ'],
]));

test('what was right stays as it was', () => reads([
  ['$\\frac{1}{2}$', '1/2'],
  ['$\\left(x+1\\right)^2$', '(x+1)²'],
  ['$20 grocery cards', '$20 grocery cards'],
  ['$\\begin{cases}y=x\\\\y=2x\\end{cases}$', 'y=x; y=2x'],
  ['$x^{-2/3}$', 'x^(-2/3)'],
]));

test('a choice is named by its signs', () => {
  assert.equal(choiceAccessibleLabel('$x\\ge0$ and $y\\le-3$'), 'x≥0 and y≤-3');
});

test('a tile shows no code: a table or a matrix is left out, as a formula too tall for one line is', () => {
  assert.equal(promptWords('Is $x\\ge0$ true at $40^\\circ$?'), 'Is x≥0 true at 40°?');
  assert.equal(promptWords('Write $45\\%$ of $\\$20$ as money.'), 'Write 45% of $20 as money.');
  assert.equal(promptWords('Let $A=\\begin{pmatrix}1&2\\\\3&4\\end{pmatrix}$. What is $A$?'), 'Let …. What is A?');
  assert.equal(promptWords('A sign we do not know, $a\\heartsuit b$, here'), 'A sign we do not know, …, here');
});
