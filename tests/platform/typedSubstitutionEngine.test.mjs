// TYPED SUBSTITUTION: the one definition of what a typed box means
// (functions/shared/algebra/typedSubstitution.mjs; design
// docs/plans/2026-12-20-solver-typed-substitution-design.md, section 2.3, "the
// rule, exactly", on claude/lane-solver-substitution-design). Pure, and
// imported by nothing yet: the solver and the server reach it in later slices.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  MAX_BOX_LENGTH,
  SUBSTITUTION_REASONS as R,
  assembleSubstitutedLine,
  judgeSubstitutionBox,
  readTypedBox,
  substitutionBoxes,
} from '../../functions/shared/algebra/typedSubstitution.mjs';
import { substituteIntoEquation } from '../../functions/shared/toolMath/systemsWorkspace/algebraicSystemsEngine.mjs';

const judge = (equation, variable, typed, given, { boxIndex = 0, otherGivens = {} } = {}) => judgeSubstitutionBox({ equation, variable, boxIndex, typed, given, otherGivens });
const verdict = (...args) => {
  const { kind, reason } = judge(...args);
  return `${kind}:${reason}`;
};

test('a value in its pair is judged by value: right, wrong, or another variable\'s', () => {
  assert.equal(verdict('y = 2x + 5', 'x', '(-3)', '-3'), 'accepted:value');
  assert.equal(verdict('y = 2x + 5', 'x', '\\left(-3\\right)', '-3'), 'accepted:value', 'MathLive\'s own parentheses');
  assert.equal(verdict('y = 2x + 5', 'x', '( −3 )', '-3'), 'accepted:value', 'spaces and a typeset minus');
  assert.equal(verdict('y = 2x + 5', 'x', '\\cdot\\left(-3\\right)', '-3'), 'accepted:value', 'a redundant multiplication sign');
  assert.equal(verdict('y = 2x + 5', 'x', '*(-3)', '-3'), 'accepted:value');
  assert.equal(verdict('y = 2x + 5', 'x', '(-6/2)', '-3'), 'accepted:value', 'the inside is compared by value');
  assert.equal(verdict('y = 2x + 5', 'x', '(3)', '-3'), 'mistake:wrongValue');
  // Systems: the isolated y = 2x + 1 substituted at y, at x by mistake.
  assert.equal(verdict('3x + y = 11', 'y', '(2x + 1)', '2x + 1'), 'accepted:value');
  assert.equal(verdict('3x + y = 11', 'y', '(1 + 2x)', '2x + 1'), 'accepted:value', 'any equivalent inside');
  const wrongVariable = judge('3x + y = 11', 'x', '(2x + 1)', '4', { otherGivens: { y: '2x + 1' } });
  assert.deepEqual(wrongVariable, { kind: 'mistake', reason: R.WRONG_VARIABLE, variable: 'y' });
});

test('step 1: what is not yet readable is a reminder, checked before any value', () => {
  assert.equal(verdict('y = 2x + 5', 'x', '', '-3'), 'reminder:empty');
  assert.equal(verdict('y = 2x + 5', 'x', '()', '-3'), 'reminder:empty');
  assert.equal(verdict('y = 2x + 5', 'x', '(\\placeholder{})', '-3'), 'reminder:empty');
  assert.equal(verdict('y = 2x + 5', 'x', '(-', '-3'), 'reminder:unbalanced');
  assert.equal(verdict('y = 2x + 5', 'x', '(2x + 1', '-3'), 'reminder:unbalanced');
  assert.equal(verdict('y = 2x + 5', 'x', '(-3).', '-3'), 'reminder:fullStop', 'a full stop after the pair is never accepted by value');
  assert.equal(verdict('y = 2x + 5', 'x', '3.', '3'), 'reminder:fullStop', 'nor a bare one');
  assert.equal(verdict('y = 2x + 5', 'x', '(-3)+1', '-3'), 'reminder:outsidePair');
  assert.equal(verdict('y = 2x + 5', 'x', '(-3)(2)', '-6'), 'reminder:outsidePair');
  assert.equal(verdict('y = 2x + 5', 'x', '(3 +* 4)', '7'), 'reminder:unreadable');
});

test('step 1: a box reads a bounded entry and refuses what is longer without parsing it', () => {
  assert.equal(readTypedBox(`(${'1+'.repeat(MAX_BOX_LENGTH)}1)`).reason, R.TOO_LONG);
  assert.equal(verdict('y = 2x + 5', 'x', `(${'9'.repeat(MAX_BOX_LENGTH + 1)})`, '-3'), 'reminder:tooLong');
  // Within the bound, a name the hardened instance refuses is unreadable, not run.
  assert.equal(verdict('y = 2x + 5', 'x', '(evaluate(3))', '3'), 'reminder:unreadable');
});

test('step 2: a function\'s own parentheses are the pair; the student never writes f((−2))', () => {
  assert.equal(verdict('g = f(x) + 1', 'x', '-2', '-2'), 'accepted:value');
  assert.equal(verdict('g = f(x) + 1', 'x', '3', '-2'), 'mistake:wrongValue');
  // A variable already in parentheses on the board: 2(x).
  assert.equal(verdict('y = 2(x) + 5', 'x', '-3', '-3'), 'accepted:value');
  const [box] = substitutionBoxes('g = f(x) + 1', 'x');
  assert.equal(box.pairSupplied, true);
});

test('step 3: a variable that is a whole numerator, denominator, exponent or radicand is a reminder without the pair', () => {
  assert.equal(verdict('y = 3/x', 'x', '-3', '-3'), 'reminder:needsPair', '3/(−3) drawn as a fraction');
  assert.equal(verdict('y = 3/x', 'x', '2y + 1', '2y + 1'), 'reminder:needsPair', 'the fraction bar groups it');
  assert.equal(verdict('y = x/2', 'x', '-4', '-4'), 'reminder:needsPair');
  assert.equal(verdict('y = 2^x', 'x', '-3', '-3'), 'reminder:needsPair', 'a whole exponent');
  assert.equal(verdict('z = 2^x', 'x', 'y + 1', 'y + 1'), 'reminder:needsPair', '2 to the y + 1: the raised exponent groups it');
  assert.equal(substitutionBoxes('z = 2^x', 'x')[0].delimited, true);
  assert.equal(verdict('y = sqrt(x) + 1', 'x', '9', '9'), 'reminder:needsPair', 'a whole radicand');
  assert.equal(substitutionBoxes('y = 3/x', 'x')[0].delimited, true);
});

test('step 4: a factor inside a denominator is inline: 3/(2x) at x = −3 reads 3/(2 − 3)', () => {
  assert.equal(substitutionBoxes('y = 3/(2x)', 'x')[0].delimited, false);
  assert.equal(verdict('y = 3/(2x)', 'x', '-3', '-3'), 'mistake:meaningChanges');
  assert.equal(verdict('y = 3/(2x)', 'x', '(-3)', '-3'), 'accepted:value');
});

test('step 4: without the pair, a mistake only when the line\'s meaning changes', () => {
  assert.equal(verdict('y = 2x + 5', 'x', '-3', '-3'), 'mistake:meaningChanges', '2 − 3 subtracts 3');
  assert.equal(verdict('y = 2x + 5', 'x', '3', '3'), 'mistake:meaningChanges', '2 and 3 make 23');
  assert.equal(verdict('y = 2x + 5', 'x', '*3', '3'), 'reminder:needsPair', '2·3 is the same value');
  assert.equal(verdict('y = x + 5', 'x', '3', '3'), 'reminder:needsPair', 'a lone term');
  assert.equal(verdict('w = 3x', 'x', '2y + 1', '2y + 1'), 'mistake:meaningChanges', 'only the 2y would be multiplied');
  assert.equal(verdict('y = 5 - x', 'x', '-2', '-2'), 'reminder:needsPair', '5 − −2 is 7, as 5 − (−2) is: the same value');
  assert.equal(verdict('y = 5 - x', 'x', '2y + 1', '2y + 1'), 'mistake:meaningChanges', '5 − 2y + 1 is not 5 − (2y + 1)');
});

test('step 4: the base of a power: an even power changes, an odd one does not', () => {
  assert.equal(verdict('y = x^2 + 1', 'x', '-2', '-2'), 'mistake:meaningChanges', '−2² = −4, (−2)² = 4');
  assert.equal(verdict('y = x^3 + 1', 'x', '-2', '-2'), 'reminder:needsPair', '−2³ = (−2)³ = −8');
  assert.equal(verdict('y = -x^3', 'x', '-2', '-2'), 'reminder:needsPair');
});

test('step 4: with no letters left the readings may coincide (x² at 1/2); the box still cannot commit without the pair', () => {
  const result = judge('y = x^2', 'x', '1/2', '1/2');
  assert.deepEqual(result, { kind: 'reminder', reason: R.NEEDS_PAIR }, '1/2^2 and (1/2)^2 are both 1/4');
  assert.notEqual(result.kind, 'accepted', 'a coincidence never gives credit');
  assert.equal(verdict('y = x^2', 'x', '(1/2)', '1/2'), 'accepted:value');
});

test('3/5x is read as (3/5)·x, so the box is a factor: its position comes from the tree, not the text', () => {
  const [box] = substitutionBoxes('y = 3/5x', 'x');
  assert.equal(box.delimited, false, 'not a denominator');
  assert.equal(verdict('y = 3/5x', 'x', '-5', '-5'), 'mistake:meaningChanges', '3/5 − 5 is not (3/5)(−5)');
  assert.equal(verdict('y = 3/5x', 'x', '(-5)', '-5'), 'accepted:value');
});

test('a negated variable: −x at x = −8 without the pair reads −−8, the same value, so a reminder', () => {
  assert.equal(verdict('y = -x + 6', 'x', '-8', '-8'), 'reminder:needsPair');
  assert.equal(verdict('y = -x + 6', 'x', '(-8)', '-8'), 'accepted:value');
});

test('several places: one box per occurrence, left side first, each judged on its own', () => {
  const boxes = substitutionBoxes('f = x^2 + 3x - 4', 'x');
  assert.equal(boxes.length, 2);
  assert.deepEqual(boxes.map((box) => box.side), ['right', 'right']);
  assert.equal(verdict('f = x^2 + 3x - 4', 'x', '(-2)', '-2', { boxIndex: 0 }), 'accepted:value');
  assert.equal(verdict('f = x^2 + 3x - 4', 'x', '-2', '-2', { boxIndex: 0 }), 'mistake:meaningChanges');
  assert.equal(verdict('f = x^2 + 3x - 4', 'x', '-2', '-2', { boxIndex: 1 }), 'mistake:meaningChanges', '3 − 2');
  assert.equal(substitutionBoxes('2x + 1 = x - 3', 'x').map((box) => box.side).join(), 'left,right');
  assert.throws(() => judge('y = 2x + 5', 'x', '(1)', '1', { boxIndex: 1 }), /no box 1/);
});

test('the committed line is the one the systems workspace has always written', () => {
  const cases = [
    ['3x + y = 11', 'y', '2x + 1'],
    ['3x - y = 4', 'y', '-4x + 12'],
    ['-y + 2x = 5', 'y', '6 - x'],
    ['y + 2 = 3x', 'y', '-2x + 1'],
    ['2x + 3y = 12', 'x', '-3'],
    ['y = 2x + 5', 'x', '-3'],
    ['x + y + z = 6', 'z', '6 - x - y'],
    ['4x - 2y = 8', 'x', '\\frac{1}{2}y + 2'],
  ];
  for (const [equation, variable, value] of cases) {
    assert.equal(assembleSubstitutedLine(equation, variable, value), substituteIntoEquation(equation, variable, value), `${equation} with ${variable} = ${value}`);
  }
  assert.equal(assembleSubstitutedLine('y = 2x + 5', 'x', '-3'), 'y = 2 * (-3) + 5');
  assert.equal(assembleSubstitutedLine('3x + y = 11', 'y', '2x + 1'), '3 * x + 1 * (2 * x + 1) = 11', 'the group stays one term');
});

// Every case on a board authored as plain text and the same board authored as
// LaTeX (equationLatex, read through latexToExpression, which writes \frac{3}{x}
// as ((3)/(x)) and 2^{x} as 2^(x)): the verdict must not depend on how the
// board was authored.
const BOARD_FORMS = [
  // [plain, LaTeX, variable, typed, given, expected]
  ['y = 3/x', 'y = \\frac{3}{x}', 'x', '-3', '-3', 'reminder:needsPair'],
  ['y = 3/x', 'y = \\frac{3}{x}', 'x', '(-3)', '-3', 'accepted:value'],
  ['y = 2^x', 'y = 2^{x}', 'x', '-3', '-3', 'reminder:needsPair'],
  ['y = 2^x', 'y = 2^{x}', 'x', '(-3)', '-3', 'accepted:value'],
  ['y = x/2 + 1', 'y = \\frac{x}{2}+1', 'x', '-3', '-3', 'reminder:needsPair'],
  ['y = x/2 + 1', 'y = \\frac{x}{2}+1', 'x', '(-3)', '-3', 'accepted:value'],
  ['y = (2x)/3', 'y = \\frac{2x}{3}', 'x', '-3', '-3', 'mistake:meaningChanges'],
  ['y = (2x)/3', 'y = \\frac{2x}{3}', 'x', '(-3)', '-3', 'accepted:value'],
  ['y = 3/(2x)', 'y = \\frac{3}{2x}', 'x', '-3', '-3', 'mistake:meaningChanges'],
  ['y = 2x + 5', 'y = 2x+5', 'x', '-3', '-3', 'mistake:meaningChanges'],
  ['y = 2x + 5', 'y = 2x+5', 'x', '(-3)', '-3', 'accepted:value'],
  ['y = 2x + 5', 'y = 2x+5', 'x', '*3', '3', 'reminder:needsPair'],
  ['y = 2x + 5', 'y = 2x+5', 'x', '(3)', '-3', 'mistake:wrongValue'],
  ['y = x^2 + 1', 'y = x^{2}+1', 'x', '-2', '-2', 'mistake:meaningChanges'],
  ['y = x^3 + 1', 'y = x^{3}+1', 'x', '-2', '-2', 'reminder:needsPair'],
  ['y = x^2', 'y = x^{2}', 'x', '1/2', '1/2', 'reminder:needsPair'],
  ['y = sqrt(x) + 1', 'y = \\sqrt{x}+1', 'x', '9', '9', 'reminder:needsPair'],
  ['g = f(x) + 1', 'g = f\\left(x\\right)+1', 'x', '-2', '-2', 'accepted:value'],
  ['y = 2(x) + 5', 'y = 2\\left(x\\right)+5', 'x', '-3', '-3', 'accepted:value'],
  ['y = (x)^2', 'y = \\left(x\\right)^{2}', 'x', '-2', '-2', 'accepted:value'],
  ['y = -x + 6', 'y = -x+6', 'x', '-8', '-8', 'reminder:needsPair'],
  ['y = 5 - x', 'y = 5-x', 'x', '-3', '-3', 'reminder:needsPair'],
  ['y = 3/5x', 'y = \\frac{3}{5}x', 'x', '-5', '-5', 'mistake:meaningChanges'],
  ['w = 3x', 'w = 3x', 'x', '2y + 1', '2y + 1', 'mistake:meaningChanges'],
  ['y = 3/x', 'y = \\frac{3}{x}', 'x', '2y + 1', '2y + 1', 'reminder:needsPair'],
];

test('a board authored as LaTeX gives the same verdict as the same board as plain text', () => {
  const rows = BOARD_FORMS.map(([plain, latex, variable, typed, given, expected]) => ({
    plain: verdict(plain, variable, typed, given),
    latex: verdict(latex, variable, typed, given),
    expected,
    label: `${plain} | ${latex} | ${typed}`,
  }));
  for (const row of rows) {
    assert.equal(row.plain, row.expected, `plain ${row.label}`);
    assert.equal(row.latex, row.expected, `LaTeX ${row.label}`);
  }
});

test('the LaTeX reader\'s own parentheses (a fraction part, an exponent) are not a typed pair: a bare value is a reminder', () => {
  for (const board of ['y = \\frac{3}{x}', 'y = 2^{x}', 'y = \\frac{x}{2}+1']) {
    assert.equal(verdict(board, 'x', '-3', '-3'), 'reminder:needsPair', board);
    assert.equal(verdict(board, 'x', '(-3)', '-3'), 'accepted:value', board);
    const [box] = substitutionBoxes(board, 'x');
    assert.deepEqual([box.delimited, box.pairSupplied], [true, false], board);
  }
  // An author who really typed parentheses in a denominator cannot be told
  // apart from the reader's wrapping, and need not be: the stricter reading.
  for (const board of ['y = \\frac{3}{(x)}', 'y = \\frac{3}{\\left(x\\right)}']) {
    assert.equal(verdict(board, 'x', '-3', '-3'), 'reminder:needsPair', board);
    assert.equal(verdict(board, 'x', '(-3)', '-3'), 'accepted:value', board);
  }
  // A parenthesis anywhere else is a pair the board draws.
  assert.deepEqual(substitutionBoxes('y = 2\\left(x\\right)+5', 'x').map((box) => box.pairSupplied), [true]);
});

test('a sign written before the pair: "+(-3)" after a coefficient is a different line, so a mistake', () => {
  // 2x with +(−3) typed reads 2 + (−3): adding, not multiplying.
  assert.equal(verdict('y = 2x + 5', 'x', '+(-3)', '-3'), 'mistake:meaningChanges');
});

// Byte for byte the line the systems workspace writes today, over a generated
// table: equations with subtraction, unary minus, a repeated variable, a
// quotient, a product, a square, an exponent and a decimal coefficient, by
// values that are sums, products, negations, fractions and decimals.
const PARITY_EQUATIONS = [
  '3x + y = 11', '3x - y = 4', '-y + 2x = 5', 'y + 2 = 3x', 'y - y/2 = x', 'x = y/2', '3(y + 1) = x',
  'y*y = x', '2^y = x', '0.5y + x = 3', 'x - 2y + y = 7', '-(y) = x', '4 - y = 2x', 'y = y + x - 1', '2y - 3 = -y',
];
const PARITY_VALUES = [
  '2x + 1', '-4x + 12', '6 - x', '-3', '7', '(x+1)(x-1)', '-(x-2)', '\\frac{x}{2}-1', '0.25x-7', '4-2x', 'x', '-x', '1/2',
];

test(`the committed line equals the systems workspace's over ${PARITY_EQUATIONS.length} equations × ${PARITY_VALUES.length} values`, () => {
  let compared = 0;
  for (const equation of PARITY_EQUATIONS) {
    for (const value of PARITY_VALUES) {
      let ours;
      let theirs;
      try { theirs = substituteIntoEquation(equation, 'y', value); } catch (error) { theirs = `throws: ${error.message}`; }
      try { ours = assembleSubstitutedLine(equation, 'y', value); } catch (error) { ours = `throws: ${error.message}`; }
      assert.equal(ours, theirs, `${equation} with y = ${value}`);
      compared += 1;
    }
  }
  assert.equal(compared, PARITY_EQUATIONS.length * PARITY_VALUES.length);
});

test('the engine is imported by nothing yet (a later slice wires it in)', () => {
  const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
  const importers = [];
  const walk = (directory) => {
    for (const name of readdirSync(directory)) {
      if (name === 'node_modules' || name.startsWith('.')) continue;
      const full = path.join(directory, name);
      if (statSync(full).isDirectory()) walk(full);
      else if (/\.(m?js|jsx)$/.test(name) && /typedSubstitution(\.mjs)?['"]/.test(readFileSync(full, 'utf8'))) importers.push(path.relative(repo, full));
    }
  };
  walk(path.join(repo, 'src'));
  walk(path.join(repo, 'functions'));
  assert.deepEqual(importers, []);
});
