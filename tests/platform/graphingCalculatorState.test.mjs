// The graphing calculator's list and its undo history
// (src/platform/assessment/graphingCalculatorState.js; Desmos-like calculator, phase 2).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  HISTORY_LIMIT, ROW_COLORS, calculatorReducer, canAddRow, canRedo, canUndo, createCalculatorState, rowColor, rowsToKeep,
} from '../../src/platform/assessment/graphingCalculatorState.js';
import { GRAPHING_LIMITS } from '../../src/platform/assessment/graphingCalculatorModel.js';
import { KEYPAD_TABS, keypadLayout, keypadTab } from '../../src/platform/assessment/graphingCalculatorKeypad.js';
import { applyMathKey, parseMathText } from '../../src/platform/assessment/graphingMathText.js';
import { readGraphingRows, writeGraphingRows } from '../../src/components/calculator/graphingLineMemory.js';
import { executableSource, region } from './helpers/sourceContract.mjs';

const run = (state, ...actions) => actions.reduce(calculatorReducer, state);
const texts = (state) => state.rows.map((row) => row.text);

test('a fresh list has one empty row; kept rows come back with their colour and hidden state', () => {
  const fresh = createCalculatorState();
  assert.deepEqual(texts(fresh), ['']);
  assert.equal(canUndo(fresh), false);
  assert.equal(canRedo(fresh), false);
  const kept = createCalculatorState([{ text: 'y=2x', color: 'green', hidden: true }, 'y = 1/2x + 3', { text: 'y=4', color: 'not a colour' }]);
  assert.deepEqual(rowsToKeep(kept), [
    { text: 'y=2x', color: 'green', hidden: true },
    // A line kept from before this phase is read into the typed form, and gets the next colour round.
    { text: 'y=(1)/(2)x+3', color: 'red', hidden: false },
    { text: 'y=4', color: 'green', hidden: false },
  ]);
  assert.equal(createCalculatorState(Array.from({ length: 40 }, () => 'y=x')).rows.length, GRAPHING_LIMITS.maxEntries);
});

test('typing a whole line is one step; undo and redo walk the list back and forward', () => {
  let state = createCalculatorState();
  const [{ id }] = state.rows;
  for (const text of ['y', 'y=', 'y=2', 'y=2x']) state = calculatorReducer(state, { type: 'setText', id, text });
  assert.equal(state.past.length, 1, 'four keys, one step');
  state = run(state, { type: 'add' });
  const second = state.rows[1].id;
  state = run(state, { type: 'setText', id: second, text: 'y=7' });
  assert.deepEqual(texts(state), ['y=2x', 'y=7']);
  state = run(state, { type: 'undo' });
  assert.deepEqual(texts(state), ['y=2x', '']);
  state = run(state, { type: 'undo' }, { type: 'undo' });
  assert.deepEqual(texts(state), ['']);
  assert.equal(canUndo(state), false);
  state = run(state, { type: 'redo' }, { type: 'redo' }, { type: 'redo' });
  assert.deepEqual(texts(state), ['y=2x', 'y=7']);
  assert.equal(canRedo(state), false);
  // A new change after an undo drops what could have been redone.
  state = run(state, { type: 'undo' }, { type: 'setText', id, text: 'y=3x' });
  assert.equal(canRedo(state), false);
  // Leaving a row ends the step: coming back to type more is a new one.
  const before = state.past.length;
  state = run(state, { type: 'endEdit' }, { type: 'setText', id, text: 'y=3x+1' });
  assert.equal(state.past.length, before + 1);
  assert.equal(run(state, { type: 'setText', id, text: 'y=3x+1' }), state, 'typing nothing new is no step');
});

test('hide, colour, delete, clear all and split are each one step that undo takes back', () => {
  let state = createCalculatorState(['y=2x+3', '2x+3=7']);
  const [first, second] = state.rows.map((row) => row.id);
  state = run(state, { type: 'toggleHidden', id: first });
  assert.equal(state.rows[0].hidden, true);
  state = run(state, { type: 'setColor', id: first, color: 'purple' });
  assert.equal(state.rows[0].color, 'purple');
  assert.equal(run(state, { type: 'setColor', id: first, color: 'plaid' }), state, 'only the colours there are');
  state = run(state, { type: 'split', id: second, texts: ['y=2x+3', 'y=7'] });
  assert.deepEqual(texts(state), ['y=2x+3', 'y=2x+3', 'y=7']);
  assert.equal(state.rows[1].id, second, 'the row keeps its place and its id');
  state = run(state, { type: 'remove', id: first });
  assert.deepEqual(texts(state), ['y=2x+3', 'y=7']);
  state = run(state, { type: 'clear' });
  assert.deepEqual(texts(state), ['']);
  assert.equal(run(state, { type: 'clear' }), state, 'clearing an empty list is no step');
  // Five steps back: everything as it was.
  state = run(state, ...Array.from({ length: 5 }, () => ({ type: 'undo' })));
  assert.deepEqual(rowsToKeep(state), [{ text: 'y=2x+3', color: 'blue', hidden: false }, { text: '2x+3=7', color: 'red', hidden: false }]);
  assert.equal(canUndo(state), false);
});

test('there is always a row to type in, never more than the limit, and ids are never reused', () => {
  let state = createCalculatorState(['y=x']);
  state = run(state, { type: 'remove', id: state.rows[0].id });
  assert.deepEqual(texts(state), [''], 'the last row is emptied, not removed');
  assert.notEqual(state.rows[0].id, 1);
  assert.equal(run(state, { type: 'remove', id: state.rows[0].id }), state);
  for (let n = 0; n < 40; n += 1) state = run(state, { type: 'add' });
  assert.equal(state.rows.length, GRAPHING_LIMITS.maxEntries);
  assert.equal(canAddRow(state), false);
  assert.equal(new Set(state.rows.map((row) => row.id)).size, state.rows.length);
  assert.equal(run(state, { type: 'split', id: state.rows[0].id, texts: ['a', 'b'] }), state, 'a split that would pass the limit does nothing');
  // A new row goes after the one asked for, in the next colour round.
  let pair = createCalculatorState(['y=1', 'y=2']);
  pair = run(pair, { type: 'add', afterId: pair.rows[0].id, text: 'y=9' });
  assert.deepEqual(texts(pair), ['y=1', 'y=9', 'y=2']);
  assert.equal(pair.rows[1].color, 'green');
  // The history is bounded.
  let long = createCalculatorState();
  for (let n = 0; n < HISTORY_LIMIT + 30; n += 1) long = run(long, { type: 'toggleHidden', id: long.rows[0].id });
  assert.equal(long.past.length, HISTORY_LIMIT);
  assert.equal(run(long, { type: 'nonsense' }), long);
  assert.equal(long.rows[0].text.length <= GRAPHING_LIMITS.maxInputLength, true);
  assert.equal(run(createCalculatorState(), { type: 'setText', id: 1, text: 'x'.repeat(500) }).rows[0].text.length, GRAPHING_LIMITS.maxInputLength);
});

test('every colour has a name and a tone for light and dark surfaces', () => {
  assert.equal(new Set(ROW_COLORS.map((color) => color.id)).size, ROW_COLORS.length);
  for (const color of ROW_COLORS) {
    assert.match(color.light, /^#[0-9a-f]{6}$/);
    assert.match(color.dark, /^#[0-9a-f]{6}$/);
    assert.ok(color.name);
  }
  assert.equal(rowColor('nope'), ROW_COLORS[0]);
});

test('the rows are kept with colour and hidden state, and rows kept before this phase still read', () => {
  const items = new Map();
  const storage = { getItem: (key) => (items.has(key) ? items.get(key) : null), setItem: (key, value) => items.set(key, value), removeItem: (key) => items.delete(key) };
  writeGraphingRows('k', [{ text: 'y=2x', color: 'green', hidden: true }, { text: 'y=7', color: 'red', hidden: false, extra: 'dropped' }], storage);
  assert.deepEqual(readGraphingRows('k', storage), [{ text: 'y=2x', color: 'green', hidden: true }, { text: 'y=7', color: 'red' }]);
  storage.setItem('k', JSON.stringify(['y = x', 'y = 2']));
  assert.deepEqual(readGraphingRows('k', storage), [{ text: 'y = x' }, { text: 'y = 2' }], 'plain strings, as kept before');
  writeGraphingRows('k', [{ text: '  ', color: 'red' }], storage);
  assert.equal(items.has('k'), false, 'nothing typed, nothing kept');
});

// ─── The keypad ─────────────────────────────────────────────────────────────

test('the keypad has three tabs, and every key types something the line can hold', () => {
  assert.deepEqual(KEYPAD_TABS.map((tab) => tab.label), ['123', 'f(x)', 'ABC']);
  assert.equal(keypadTab('nope'), KEYPAD_TABS[0]);
  for (const tab of KEYPAD_TABS) {
    for (const narrow of [false, true]) {
      const { columns, keys } = keypadLayout(tab, { narrow });
      const where = `${tab.id}${narrow ? ' (narrow)' : ''}`;
      assert.equal(keys.length % columns, 0, `${where}: full rows`);
      // Seven across at most on a phone: 44px keys on a 360px screen (the platform's size for anything pressed).
      if (narrow) assert.ok(columns <= 7, `${where}: ${columns} across`);
      for (const key of keys) {
        assert.ok(key.name && key.label, `${where}/${key.id} has a name and a face`);
        if (key.key === 'Enter') continue;
        // After an x, so a power and a fraction have something to work on.
        const typed = applyMathKey('x', 1, key.key);
        assert.equal(parseMathText(typed.text).balanced, true, `${where}/${key.id} leaves brackets paired`);
        assert.ok(typed.caret >= 0 && typed.caret <= typed.text.length);
      }
    }
  }
  // A phone's 123 has every key the panel's has but the cube root (on f(x)); its letters are all 26.
  const wide = new Set(keypadTab('numbers').keys.map((key) => key.id));
  const phone = new Set(keypadLayout(keypadTab('numbers'), { narrow: true }).keys.map((key) => key.id));
  assert.deepEqual([...wide].filter((id) => !phone.has(id)), ['cbrt']);
  assert.ok(keypadTab('functions').keys.some((key) => key.id === 'cbrt'));
  assert.equal(keypadLayout(keypadTab('letters'), { narrow: true }).keys.filter((key) => /^char-[a-z]$/.test(key.id)).length, 26);
  const numbers = keypadTab('numbers');
  const ids = numbers.keys.map((key) => key.id);
  for (const id of ['digit-0', 'digit-9', 'fraction', 'power', 'square', 'sqrt', 'abs', 'char-≤', 'char-≥', 'char-x', 'char-y', 'equals', 'backspace', 'left', 'right', 'enter']) {
    assert.ok(ids.includes(id), `123 has ${id}`);
  }
  assert.equal(new Set(ids).size, ids.length, 'no key twice on 123');
  // The fraction key makes a fraction of what is before it; the square key steps out after the 2.
  assert.deepEqual(applyMathKey('2x', 2, numbers.keys.find((key) => key.id === 'fraction').key), { text: '(2x)/()', caret: 6 });
  assert.deepEqual(applyMathKey('x', 1, numbers.keys.find((key) => key.id === 'square').key), { text: 'x^(2)', caret: 5 });
  assert.deepEqual(applyMathKey('', 0, keypadTab('functions').keys.find((key) => key.id === 'fn-sin').key), { text: 'sin()', caret: 4 });
});

test('a pressed key and a typed key go through the same function, and a key press keeps the cursor in the line', () => {
  const line = readFileSync(new URL('../../src/components/calculator/graphing/MathLine.jsx', import.meta.url), 'utf8');
  const press = region(line, 'const press = useCallback((key) => {', '}, [allSelected, commit', 'press');
  assert.match(press, /commit\(applyMathKey\(replaces \? '' : value, replaces \? 0 : shownCaret, key, \{ maxLength \}\)\);/);
  // The keyboard calls press with the key's own name; the keypad calls the same press through the handle.
  assert.match(line, /event\.preventDefault\(\);\s*if \(allSelected && \[[^\]]*\]\.includes\(event\.key\)\) \{[\s\S]*?\}\s*press\(event\.key\);/);
  assert.match(line, /useImperativeHandle\(handleRef, \(\) => \(\{\s*press,/);
  const keypad = executableSource(readFileSync(new URL('../../src/components/calculator/graphing/GraphingKeypad.jsx', import.meta.url), 'utf8'));
  const button = region(keypad, 'className="gc-key"', '</button>', 'a key');
  assert.match(button, /onPointerDown=\{\(event\) => event\.preventDefault\(\)\}/, 'the press does not take focus from the line');
  assert.match(button, /onClick=\{\(\) => onKey\(entry\.key\)\}/);
  assert.match(button, /aria-label=\{entry\.name\}/);
  // Every keypad tab is a Tab stop (a secure test's tab-order check reaches each control by Tab alone).
  const tabButton = region(keypad, 'role="tab"', '</button>', 'a keypad tab');
  assert.doesNotMatch(tabButton, /tabIndex/);
  assert.match(tabButton, /onKeyDown=\{tabKeys\}/);
  const panel = readFileSync(new URL('../../src/components/assessment/GraphingCalculatorPanel.jsx', import.meta.url), 'utf8');
  const pressKey = region(panel, 'const pressKey = (key) => {', '\n  };', 'pressKey');
  assert.match(pressKey, /handle\.focus\(\);\s*handle\.press\(key\);/);
  // Text that arrives whole (a paste, a phone's own keyboard) is read into the typed form.
  assert.match(line, /const text = canonicalMathText\(event\.target\.value\)\.slice\(0, maxLength\);/);
  // The real text box is there for a screen reader: labelled, described, never a number input.
  const input = region(line, '<input\n', '/>', 'the text box');
  assert.match(input, /type="text"/);
  assert.match(input, /aria-label=\{label\}/);
  assert.match(input, /aria-describedby=\{describedBy\}/);
});

test('the list buttons go through the reducer, and undo and redo are off when there is nothing to undo or redo', () => {
  const panel = readFileSync(new URL('../../src/components/assessment/GraphingCalculatorPanel.jsx', import.meta.url), 'utf8');
  const bar = region(panel, '<div className="gc-listbar" role="toolbar" aria-label="List">', '</div>', 'the list bar');
  const button = (name) => region(bar, `aria-label="${name}"`, '</button>', name);
  assert.match(button('Undo'), /onClick=\{undo\} disabled=\{!canUndo\(calculator\)\}/);
  assert.match(button('Redo'), /onClick=\{redo\} disabled=\{!canRedo\(calculator\)\}/);
  // Add opens a menu of two (a line, a table: phase 3), and is off when the list is full.
  assert.match(button('Add'), /onClick=\{\(\) => setAddMenuOpen\(\(value\) => !value\)\} disabled=\{!canAddRow\(calculator\)\}/);
  assert.match(panel, /role="menuitem" data-graphing-add-line="" onClick=\{\(\) => \{ setAddMenuOpen\(false\); addLine\(\); \}\}/);
  assert.match(panel, /role="menuitem" data-graphing-add-table="" onClick=\{\(\) => \{ setAddMenuOpen\(false\); addTable\(\); \}\}/);
  assert.match(panel, /const undo = \(\) => \{\s*if \(!canUndo\(calculator\)\) return;\s*dispatch\(\{ type: 'undo' \}\);/);
  assert.match(panel, /const redo = \(\) => \{\s*if \(!canRedo\(calculator\)\) return;\s*dispatch\(\{ type: 'redo' \}\);/);
  assert.match(panel, /dispatch\(\{ type: 'toggleHidden', id: line\.id \}\);/);
  assert.match(panel, /onChange=\{\(\) => dispatch\(\{ type: 'setColor', id: line\.id, color: color\.id \}\)\}/);
  const clear = region(panel, 'const clearAll = () => {', '\n  };', 'clearAll');
  assert.match(clear, /dispatch\(\{ type: 'clear' \}\);/);
  // Ctrl+Z in a line is the list's undo, not the text box's own.
  const line = readFileSync(new URL('../../src/components/calculator/graphing/MathLine.jsx', import.meta.url), 'utf8');
  assert.match(line, /event\.preventDefault\(\);\s*if \(key === 'y' \|\| event\.shiftKey\) onRedo\?\.\(\); else onUndo\?\.\(\);/);
});
