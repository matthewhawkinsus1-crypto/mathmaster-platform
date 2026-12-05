// WHAT A TYPED EXPONENT MEANS (two-digit exponents; audits of #702 and #714).
//
// Typing `x^10` in any math box drew x¹0: MathLive's smartSuperscript leaves
// an empty power after ONE digit, so the 0 landed after it. The grader read
// the box's "x^10" as x¹⁰ and marked it right, so a right answer was drawn
// wrong and a student could "fix" it. `x^(10)` drew x⁽¹⁰⁾, and `x^(10)+1` put
// the +1 in the power.
//
// These drive the pure state machine (src/platform/math/typedExponentEntry.js)
// the way MathInput and the calculator do: each key with the latex up to the
// caret, the field's whole latex and the caret's depth as the key arrives. The
// traces are what MathLive 0.110 reported, key by key, in Chromium, through the
// real MathInput; tests/browser/mathEntryContract.mjs types the same
// spellings into the real box and the real calculator.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import {
  continuesDigitExponent,
  typedExponentCommandStep,
  typedExponentKeyStep,
} from '../../src/platform/math/typedExponentEntry.js';
import { gradeServerResponse } from '../../functions/shared/serverGrading/serverResponseGrading.mjs';
import { gradeMultiAnswerResponse } from '../../functions/shared/ordinaryResponseGrading.mjs';
import '../../functions/shared/formSpecificFieldGrading.mjs';
import { executableSource, region } from './helpers/sourceContract.mjs';

// [key, latex up to the caret, the field's latex, caret depth]
const TRACES = {
  'x^10': [['x', '', '', 0], ['^', 'x', 'x', 0], ['1', 'x', 'x^{}', 1], ['0', 'x^1', 'x^1', 0]],
  'x^(10)+1': [
    ['x', '', '', 0], ['^', 'x', 'x', 0], ['(', 'x', 'x^{}', 1], ['1', 'x', 'x^{}', 1], ['0', 'x1', 'x^1', 1],
    [')', 'x10', 'x^{10}', 1], ['+', 'x^{10}', 'x^{10}', 0], ['1', 'x^{10}+', 'x^{10}+', 0],
  ],
  'x^( 10 )': [
    ['x', '', '', 0], ['^', 'x', 'x', 0], ['(', 'x', 'x^{}', 1], [' ', 'x', 'x^{}', 1], ['1', 'x', 'x^{}', 1],
    ['0', 'x1', 'x^1', 1], [' ', 'x10', 'x^{10}', 1], [')', 'x10', 'x^{10}', 1],
  ],
  'x^(2(n+1))-1': [
    ['x', '', '', 0], ['^', 'x', 'x', 0], ['(', 'x', 'x^{}', 1], ['2', 'x', 'x^{}', 1], ['(', 'x2', 'x^2', 1],
    ['n', 'x2', 'x^{2\\left(\\right)}', 2], ['+', 'x2n', 'x^{2\\left(n\\right)}', 2], ['1', 'x2n+', 'x^{2\\left(n+\\right)}', 2],
    [')', 'x2n+1', 'x^{2\\left(n+1\\right)}', 2], [')', 'x2\\left(n+1\\right)', 'x^{2\\left(n+1\\right)}', 1],
    ['-', 'x^{2\\left(n+1\\right)}', 'x^{2\\left(n+1\\right)}', 0], ['1', 'x^{2\\left(n+1\\right)}-', 'x^{2\\left(n+1\\right)}-', 0],
  ],
  'x^2y': [['x', '', '', 0], ['^', 'x', 'x', 0], ['2', 'x', 'x^{}', 1], ['y', 'x^2', 'x^2', 0]],
  'x^1{ArrowRight}0': [['x', '', '', 0], ['^', 'x', 'x', 0], ['1', 'x', 'x^{}', 1], ['ArrowRight', 'x^1', 'x^1', 0], ['0', 'x^1', 'x^1', 0]],
  'x^(1{Backspace}23)': [
    ['x', '', '', 0], ['^', 'x', 'x', 0], ['(', 'x', 'x^{}', 1], ['1', 'x', 'x^{}', 1], ['Backspace', 'x1', 'x^1', 1],
    ['2', 'x', 'x^{}', 1], ['3', 'x2', 'x^2', 1], [')', 'x23', 'x^{23}', 1],
  ],
};

// What the wiring is asked to do at each key, as "<index>:<key> <action>".
const actionsFor = (trace) => {
  let state = null;
  return trace.flatMap(([key, before, value, depth], index) => {
    const step = typedExponentKeyStep(state, { key }, { before, value, depth });
    state = step.state;
    return [
      ...(step.swallow ? [`${index}:${key} swallowed`] : []),
      ...(step.rejoin ? [`${index}:${key} into the power`] : []),
      ...(step.insertInPower ? [`${index}:${key} stays in the power`] : []),
      ...(step.climbTo !== null ? [`${index}:${key} climb to ${step.climbTo}`] : []),
    ];
  });
};

test('x^10: the second digit goes back into the power with the first, so the box draws x¹⁰', () => {
  assert.deepEqual(actionsFor(TRACES['x^10']), ['3:0 into the power']);
});

test('x^(10)+1: the bracket after ^ is the power\'s own: not drawn, and its ) leaves the power so +1 is outside', () => {
  assert.deepEqual(actionsFor(TRACES['x^(10)+1']), [
    '2:( swallowed',
    '3:1 stays in the power',
    '5:) swallowed',
    '5:) climb to 0',
  ]);
});

test('x^( 10 ): a space inside the exponent\'s bracket does not leave the power', () => {
  assert.deepEqual(actionsFor(TRACES['x^( 10 )']), [
    '2:( swallowed',
    '3:  swallowed',
    '4:1 stays in the power',
    '6:  swallowed',
    '7:) swallowed',
    '7:) climb to 0',
  ]);
});

test('x^(2(n+1))-1: brackets typed inside are kept and counted; only the last ) leaves', () => {
  assert.deepEqual(actionsFor(TRACES['x^(2(n+1))-1']), [
    '2:( swallowed',
    '3:2 stays in the power',
    '9:) swallowed',
    '9:) climb to 0',
  ]);
});

test('one digit still leaves the power at once: x^2y is x²y, and nothing is asked of the field', () => {
  assert.deepEqual(actionsFor(TRACES['x^2y']), []);
});

test('a key the rule does not follow ends it: after an arrow, the next digit goes where the caret is', () => {
  assert.deepEqual(actionsFor(TRACES['x^1{ArrowRight}0']), []);
});

test('Backspace inside the exponent\'s bracket keeps the watch, so the ) still closes it', () => {
  assert.deepEqual(actionsFor(TRACES['x^(1{Backspace}23)']), [
    '2:( swallowed',
    '3:1 stays in the power',
    '5:2 stays in the power',
    '7:) swallowed',
    '7:) climb to 0',
  ]);
});

test('a digit continues an exponent only right after a power of digits that the last key typed', () => {
  const digits = { phase: 'digits' };
  assert.equal(continuesDigitExponent(digits, '0', 'x^1'), true);
  assert.equal(continuesDigitExponent(digits, '0', '4a^{14}'), true);
  // The last digit went after the power (x²3), or the power is not all digits.
  assert.equal(continuesDigitExponent(digits, '0', 'x^23'), false);
  assert.equal(continuesDigitExponent(digits, '0', 'x^{-4}'), false);
  assert.equal(continuesDigitExponent(digits, '0', 'x^{n}'), false);
  // Not a digit, or the last key was not a digit of the run.
  assert.equal(continuesDigitExponent(digits, 'y', 'x^1'), false);
  assert.equal(continuesDigitExponent(null, '0', 'x^1'), false);
  // A keypad key ends every watch: keypad digits stay in a power by themselves.
  assert.equal(typedExponentCommandStep().state, null);
});

test('a ( that is not straight after ^ is an ordinary bracket', () => {
  // 3(x+1): no power is open.
  assert.equal(typedExponentKeyStep(null, { key: '(' }, { before: '3', value: '3', depth: 0 }).swallow, false);
  // x^2(…): the 2 left the power; the bracket is a factor.
  assert.equal(typedExponentKeyStep({ phase: 'digits' }, { key: '(' }, { before: 'x^2', value: 'x^2', depth: 0 }).swallow, false);
});

// What the grader reads. The box used to hold "x^10" and now holds "x^{10}":
// both are x¹⁰ to the real server grader, and a wrong exponent stays wrong.
const exponentQuestion = (answer, gradingMode) => ({
  questionId: 'two-digit-exponent',
  type: 'multiAnswer',
  prompt: 'Simplify. Write the answer with positive exponents.',
  answerFields: [{ id: 'simplified', label: 'Simplified', answer, inputProfile: 'expression', answerFormat: 'expression', ...(gradingMode ? { gradingMode } : {}) }],
});
const serverVerdict = (question, value) => gradeServerResponse({ question, response: { kind: 'fields', fields: [{ id: 'simplified', value }] } }).isCorrect === true;

test('the server grader reads the box\'s new x^{10} as it read x^10, and a wrong exponent stays wrong', () => {
  for (const gradingMode of [null, 'simplestRadicalForm']) {
    for (const [key, right, wrong] of [
      ['x^10', ['x^{10}', 'x^10'], ['x^{11}', 'x^{01}', 'x^{1}0x', 'x^{1}']],
      ['4a^14', ['4a^{14}', '4a^14'], ['4a^{41}', '4a^{4}', '4a^{-14}']],
      ['-30c^13', ['-30c^{13}'], ['30c^{13}', '-30c^{31}']],
      ['x^10+1', ['x^{10}+1'], ['x^{10+1}', 'x^{11}']],
    ]) {
      const question = exponentQuestion(key, gradingMode);
      right.forEach((value) => assert.equal(serverVerdict(question, value), true, `${gradingMode}: ${value} for ${key}`));
      wrong.forEach((value) => assert.equal(serverVerdict(question, value), false, `${gradingMode}: ${value} for ${key}`));
      // The browser's own grader agrees.
      right.forEach((value) => assert.equal(gradeMultiAnswerResponse(question, { simplified: value }).isCorrect, true, `browser ${value}`));
    }
  }
});

// The wiring: every math box and the calculator ask the rule at each key,
// before any other typing rule moves the caret, and act on all of it.
test('MathInput and the calculator ask the exponent rule at each key and do what it says', () => {
  const mathInput = executableSource(readFileSync(new URL('../../src/MathInput.jsx', import.meta.url), 'utf8'));
  const keys = region(mathInput, 'const preventUnusedModes = (event) => {', 'const preventContextMenu', 'MathInput keydown');
  const exponentAt = keys.indexOf('typedExponentKeyStep(');
  assert.ok(exponentAt >= 0, 'MathInput asks typedExponentKeyStep at each key');
  assert.ok(exponentAt < keys.indexOf('mixedNumberKeyStep('), 'before the mixed-number rule');
  assert.ok(exponentAt < keys.indexOf('typedFractionKeyStep('), 'before the typed-fraction rule');
  for (const action of ['rejoinDigitExponent(mathField', 'insertIntoPower(mathField', 'climbToDepth(mathField, exponentStep.climbTo)', 'event.preventDefault()']) {
    assert.ok(keys.includes(action), `MathInput does ${action}`);
  }
  // A root typed as `sqrt(` is still watched while its exponent is typed, so
  // its `)` closes it: sqrt(x^10)/2 is √(x¹⁰)/2 (PR #724 review). The exponent
  // branch hands the digit to the root rule; it never forgets the root.
  const exponentBranch = region(keys, 'if (exponentStep.swallow', 'emit(mathField.value)', 'exponent branch');
  assert.ok(exponentBranch.includes('typedRootKeyStep(typedRootRef.current, event'), 'the root rule sees the exponent digit');
  assert.doesNotMatch(exponentBranch, /typedRootRef\.current\s*=\s*null/, 'the root watch is not reset');
  const calculator = executableSource(readFileSync(new URL('../../src/components/CalculatorPanel.jsx', import.meta.url), 'utf8'));
  const calculatorKeys = region(calculator, 'const leaveTypedFraction = (event) => {', 'const replacePlaceholder', 'calculator keydown');
  assert.ok(calculatorKeys.indexOf('typedExponentKeyStep(') >= 0 && calculatorKeys.indexOf('typedExponentKeyStep(') < calculatorKeys.indexOf('typedFractionKeyStep('));
  for (const action of ['rejoinDigitExponent(mathField', 'insertIntoPower(mathField', 'climbToDepth(mathField, exponentStep.climbTo)']) {
    assert.ok(calculatorKeys.includes(action), `the calculator does ${action}`);
  }
});
