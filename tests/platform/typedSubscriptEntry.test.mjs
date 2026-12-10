// WHAT A TYPED LOG BASE OR SUBSCRIPT MEANS (secure Tests' math editor, #756).
//
// Characters typed into a math field build the expression they mean as
// written text (src/platform/math/typedSubscriptEntry.js). These drive the
// pure state machine the way MathInput does: each key with the field's latex
// and the caret's depth as the key arrives. The traces below are what
// MathLive 0.110 reported, key by key, in a browser with the rule wired in;
// tests/browser/secureAccessParity.mjs types the same answers straight
// through into the real secure answer field and grades what it sends.
//
// Before the rule, typed straight through:
//   log_2(32)=5      \log_{_{2\left(32\right)}}=5     a base inside the base
//   log(100)=2       \log_{\left(100\right)}=2        the argument as the base
//   P=P_0(1.05)^t    P=P_{0\left(1.05\right)^{t}}
//   a_n=a_(n-1)+3    a_{n}=a_{\left(n-1\right)+3}
// each marked wrong against its own key.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

import {
  inEmptyTypedLogBase,
  replaceWithCommonLog,
  typedSubscriptCommandStep,
  typedSubscriptKeyStep,
} from '../../src/platform/math/typedSubscriptEntry.js';
import { executableSource, region } from './helpers/sourceContract.mjs';

const require = createRequire(import.meta.url);
const mathPath = require('../../functions/lib/mathPath.js');
const secureItems = require('../../functions/lib/secureItems.js');

// What the wiring is asked to do at each key: "<index>:<key> swallowed",
// "<index>:<key> common log" or "<index>:<key> climb to <depth>".
const actionsFor = (trace) => {
  let state = null;
  return trace.flatMap(([key, value, depth], index) => {
    const step = typedSubscriptKeyStep(state, { key }, { value, depth });
    state = step.state;
    return [
      ...(step.swallow ? [`${index}:${key} swallowed`] : []),
      ...(step.commonLog ? [`${index}:${key} common log`] : []),
      ...(step.climbTo !== null ? [`${index}:${key} climb to ${step.climbTo}`] : []),
    ];
  });
};

// [key, the field's latex as the key arrives, the caret's depth], recorded.
const TRACES = {
  'log_2(32)=5': [['l', '', 0], ['o', 'l', 0], ['g', 'lo', 0], ['_', '\\log_{\\placeholder{}}', 1], ['2', '\\log_{\\placeholder{}}', 1], ['(', '\\log_2', 1], ['3', '\\log_2\\left(\\right)', 1], ['2', '\\log_2\\left(3\\right)', 1], [')', '\\log_2\\left(32\\right)', 1], ['=', '\\log_2\\left(32\\right)', 0], ['5', '\\log_2\\left(32\\right)=', 0]],
  'log(100)=2': [['l', '', 0], ['o', 'l', 0], ['g', 'lo', 0], ['(', '\\log_{\\placeholder{}}', 1], ['1', '\\log\\left(\\right)', 1], ['0', '\\log\\left(1\\right)', 1], ['0', '\\log\\left(10\\right)', 1], [')', '\\log\\left(100\\right)', 1], ['=', '\\log\\left(100\\right)', 0], ['2', '\\log\\left(100\\right)=', 0]],
  'P=P_0(1.05)^t': [['P', '', 0], ['=', 'P', 0], ['P', 'P=', 0], ['_', 'P=P', 0], ['0', 'P=P_{}', 1], ['(', 'P=P_0', 1], ['1', 'P=P_0\\left(\\right)', 1], ['.', 'P=P_0\\left(1\\right)', 1], ['0', 'P=P_0\\left(1.\\right)', 1], ['5', 'P=P_0\\left(1.0\\right)', 1], [')', 'P=P_0\\left(1.05\\right)', 1], ['^', 'P=P_0\\left(1.05\\right)', 0], ['t', 'P=P_0\\left(1.05\\right)^{}', 1]],
  'a_n=a_(n-1)+3': [['a', '', 0], ['_', 'a', 0], ['n', 'a_{}', 1], ['=', 'a_{n}', 1], ['a', 'a_{n}=', 0], ['_', 'a_{n}=a', 0], ['(', 'a_{n}=a_{}', 1], ['n', 'a_{n}=a_{\\left(\\right)}', 2], ['-', 'a_{n}=a_{\\left(n\\right)}', 2], ['1', 'a_{n}=a_{\\left(n-\\right)}', 2], [')', 'a_{n}=a_{\\left(n-1\\right)}', 2], ['+', 'a_{n}=a_{\\left(n-1\\right)}', 1], ['3', 'a_{n}=a_{\\left(n-1\\right)}+', 0]],
  'log_(1/2)(x)=3': [['l', '', 0], ['o', 'l', 0], ['g', 'lo', 0], ['_', '\\log_{\\placeholder{}}', 1], ['(', '\\log_{\\placeholder{}}', 1], ['1', '\\log_{\\left(\\right)}', 2], ['/', '\\log_{\\left(1\\right)}', 2], ['2', '\\log_{\\left(\\frac{1}{\\placeholder{}}\\right)}', 3], [')', '\\log_{\\left(\\frac12\\right)}', 3], ['(', '\\log_{\\left(\\frac12\\right)}', 1], ['x', '\\log_{\\left(\\frac12\\right)}\\left(\\right)', 1], [')', '\\log_{\\left(\\frac12\\right)}\\left(x\\right)', 1], ['=', '\\log_{\\left(\\frac12\\right)}\\left(x\\right)', 0], ['3', '\\log_{\\left(\\frac12\\right)}\\left(x\\right)=', 0]],
};

test('a typed log base or subscript ends where the typed text ends it (browser traces)', () => {
  assert.deepEqual(actionsFor(TRACES['log_2(32)=5']), ['3:_ swallowed', '5:( climb to 0'], 'the `_` names the base the caret is in; the `(` starts the argument');
  assert.deepEqual(actionsFor(TRACES['log(100)=2']), ['3:( common log'], 'log( is the common log, not a log whose base is (100)');
  assert.deepEqual(actionsFor(TRACES['P=P_0(1.05)^t']), ['5:( climb to 0'], 'P_0(1.05) is P₀ times (1.05)');
  assert.deepEqual(actionsFor(TRACES['a_n=a_(n-1)+3']), ['11:+ climb to 0'], 'the subscript\'s own bracket ends it: a₍ₙ₋₁₎ + 3');
  assert.deepEqual(actionsFor(TRACES['log_(1/2)(x)=3']), ['3:_ swallowed', '9:( climb to 0'], 'a bracketed base ends at its `)`, a fraction inside it included');
});

test('what the old behaviour already got right is left to it', () => {
  // A bracket typed into an EMPTY subscript is the subscript's own: P_(n-1).
  assert.deepEqual(actionsFor([['_', 'P', 0], ['(', 'P_{}', 1], ['n', 'P_{\\left(\\right)}', 2], ['-', 'P_{\\left(n\\right)}', 2], ['1', 'P_{\\left(n-\\right)}', 2], [')', 'P_{\\left(n-1\\right)}', 2]]), []);
  // log2 already put the 2 in the base; the `(` still starts the argument.
  assert.deepEqual(actionsFor([['l', '', 0], ['o', 'l', 0], ['g', 'lo', 0], ['2', '\\log_{\\placeholder{}}', 1], ['(', '\\log_2', 1]]), ['4:( climb to 0']);
  // A plus inside a subscript stays there: x_n+1 is unchanged (the student sees it).
  assert.deepEqual(actionsFor([['x', '', 0], ['_', 'x', 0], ['n', 'x_{}', 1], ['+', 'x_{n}', 1], ['1', 'x_{n+}', 1]]), []);
  // An arrow, Backspace or a space ends the watch where the caret stands.
  for (const key of ['ArrowRight', 'Backspace', ' ']) {
    const opened = typedSubscriptKeyStep({ phase: 'base', log: false, filled: true, open: 0, bracketed: false, baseDepth: 1 }, { key }, { value: '\\log_2', depth: 1 });
    assert.equal(opened.state, null, key);
    assert.equal(opened.climbTo, null, key);
  }
  // Shift on the way to `(` or `_` keeps the watch.
  const base = typedSubscriptKeyStep(null, { key: '_' }, { value: 'P', depth: 0 }).state;
  assert.equal(typedSubscriptKeyStep(base, { key: 'Shift' }, { value: 'P_{}', depth: 1 }).state, base);
});

test('only the empty base `log` just built is the common log\'s', () => {
  assert.equal(inEmptyTypedLogBase('y=\\log_{\\placeholder{}}'), true);
  assert.equal(inEmptyTypedLogBase('\\log_2'), false, 'a base with something in it');
  assert.equal(inEmptyTypedLogBase('\\frac{\\placeholder{}}{2}+\\log_{\\placeholder{}}'), false, 'another empty box: the caret may be there');
  const opening = typedSubscriptKeyStep(typedSubscriptKeyStep(typedSubscriptKeyStep(null, { key: 'l' }).state, { key: 'o' }).state, { key: 'g' }).state;
  assert.equal(opening?.phase, 'opening');
  // The letters did not build a log (another shortcut, a word): nothing happens.
  const step = typedSubscriptKeyStep(opening, { key: '(' }, { value: 'blog', depth: 0 });
  assert.equal(step.commonLog, false);
  assert.equal(step.climbTo, null);
  // `_` after log_ is the base again, so log_( keeps its bracket in the base.
  const named = typedSubscriptKeyStep(opening, { key: '_' }, { value: '\\log_{\\placeholder{}}', depth: 1 });
  assert.equal(named.swallow, true);
  const bracket = typedSubscriptKeyStep(named.state, { key: '(' }, { value: '\\log_{\\placeholder{}}', depth: 1 });
  assert.equal(bracket.commonLog, false);
  assert.equal(bracket.climbTo, null);
});

test('the keypad: a single character is the key, a template ends the watch', () => {
  const filled = { phase: 'base', log: false, filled: true, open: 0, bracketed: false, baseDepth: 1 };
  assert.equal(typedSubscriptCommandStep(filled, '(', { value: '\\log_2', depth: 1 }).climbTo, 0, 'the keypad ( after a typed log_2 starts the argument');
  const template = typedSubscriptCommandStep(filled, '\\frac{#0}{#?}', { value: '\\log_2', depth: 1 });
  assert.equal(template.state, null);
  assert.equal(template.climbTo, null);
  // The common log in place of the empty base: Backspace there removes the
  // whole log in MathLive, and a log with no base goes back in.
  const calls = [];
  replaceWithCommonLog({ executeCommand: (name) => calls.push(name), insert: (latex, options) => calls.push([latex, options.selectionMode]) });
  assert.deepEqual(calls, ['deleteBackward', ['\\log', 'after']]);
});

test('every answer the rule builds grades right against its key, and the wrong answer beside it stays wrong', async () => {
  const grades = async (response, expected, profile = 'equation') => {
    const grading = mathPath.privateGradingDefinition({ responseFields: [{ id: 'answer', inputProfile: profile, expected }] });
    return (await secureItems.gradeItem(grading, { responses: { answer: response } })).isCorrect === true;
  };
  const wrong = [];
  for (const [built, key, misses] of [
    ['\\log_2\\left(32\\right)=5', 'log_2(32)=5', ['\\log_2\\left(32\\right)=6', '\\log_3\\left(32\\right)=5', '\\log_{_{2\\left(32\\right)}}=5']],
    ['\\log\\left(100\\right)=2', 'log(100)=2', ['\\log\\left(100\\right)=3', '\\log_{\\left(100\\right)}=2']],
    ['L=10\\log_{10}\\left(\\frac{I}{3}\\right)', 'L=10log_10(I/3)', ['L=10\\log_{10}\\left(\\frac{I}{4}\\right)', 'L=10\\log_{_{10\\left(\\frac{I}{3}\\right)}}']],
    ['y=\\log_3\\left(x-1\\right)+2', 'y=log_3(x-1)+2', ['y=\\log_3\\left(x-1\\right)+3', 'y=\\log_{_{3\\left(x-1\\right)+2}}']],
    ['P=P_0\\left(1.05\\right)^{t}', 'P=P_0(1.05)^t', ['P=P_1\\left(1.05\\right)^{t}', 'P=P_{0\\left(1.05\\right)^{t}}']],
    ['a_{n}=a_{\\left(n-1\\right)}+3', 'a_n=a_(n-1)+3', ['a_{n}=a_{\\left(n+1\\right)}+3', 'a_{n}=a_{\\left(n-1\\right)+3}']],
    ['\\log_{\\left(\\frac12\\right)}\\left(x\\right)=3', 'log_(1/2)(x)=3', ['\\log_{\\left(\\frac13\\right)}\\left(x\\right)=3']],
  ]) {
    // eslint-disable-next-line no-await-in-loop
    if (!(await grades(built, key))) wrong.push(`refused: ${built} for ${key}`);
    for (const miss of misses) {
      // eslint-disable-next-line no-await-in-loop
      if (await grades(miss, key)) wrong.push(`accepted: ${miss} for ${key}`);
    }
  }
  assert.deepEqual(wrong, []);
});

// The wiring: every math box asks the rule at each key, after the root rule,
// and does all it says; the keypad asks it too; anything that moves the caret
// some other way forgets the watch.
test('MathInput asks the log-base and subscript rule at each key and keypad press, and does what it says', () => {
  const mathInput = executableSource(readFileSync(new URL('../../src/MathInput.jsx', import.meta.url), 'utf8'));
  const keys = region(mathInput, 'const preventUnusedModes = (event) => {', 'const preventContextMenu', 'MathInput keydown');
  const ruleAt = keys.indexOf('typedSubscriptKeyStep(typedSubscriptRef.current, event');
  assert.ok(ruleAt >= 0, 'MathInput asks typedSubscriptKeyStep at each key');
  assert.ok(ruleAt > keys.indexOf('typedRootKeyStep(typedRootRef.current, event, { value: mathField.value, depth: caretDepth() });'), 'after the root rule has moved the caret');
  const acting = keys.slice(ruleAt, keys.indexOf("if (event.key === 'Enter'"));
  for (const action of ['if (subscriptStep.swallow)', 'event.preventDefault()', 'replaceWithCommonLog(mathField)', 'climbToDepth(mathField, subscriptStep.climbTo)']) {
    assert.ok(acting.includes(action), `MathInput does ${action}`);
  }
  const keypad = region(mathInput, 'const insert = useCallback((command, action = null) => {', 'const pressTool', 'keypad insert');
  const keypadRule = keypad.indexOf('typedSubscriptCommandStep(typedSubscriptRef.current, command');
  assert.ok(keypadRule >= 0 && keypadRule < keypad.indexOf('mathField.insert(command'), 'the keypad asks the rule before it inserts');
  assert.ok(keypad.includes('climbToDepth(mathField, subscriptStep.climbTo)'));
  const forget = region(mathInput, 'const forgetTypedFraction = () => {', '};', 'click forgets');
  assert.match(forget, /typedSubscriptRef\.current\s*=\s*null/, 'a click forgets the watch');
});
