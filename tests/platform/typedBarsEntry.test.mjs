import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { forgetsBars, spaceAfterBars, spaceInBars, typeBar } from '../../src/platform/math/typedBarsEntry.js';

// y = 2|x - 3| + 4 typed with its spaces was marked wrong (audit ten,
// 2026-12-23). The typing itself is pinned against real MathLive in
// tests/browser/mathEntryContract.mjs; this pins the rules it goes by.

// One pair of bars holding `held`, then `rest`, at the top level. Positions as
// MathLive counts them: 0, the opening bar, one per character held, the
// closing bar, one per character of `rest`.
const BARS_END = (held) => held.length + 2;
const fieldWith = (held, rest = '') => {
  const end = BARS_END(held);
  const group = `\\left|${held}\\right|`;
  return {
    position: end + rest.length,
    selection: null,
    inserted: [],
    getElementInfo(p) {
      if (p === 0) return { depth: 0, latex: '' };
      if (p < end) return { depth: 1, latex: held[p - 2] || '' };
      return { depth: 0, latex: p === end ? group : rest[p - end - 1] };
    },
    getValue(from, to) {
      if (to < end) return held.slice(Math.max(0, from - 1), to - 1);
      return (from < end ? group : '') + rest.slice(Math.max(0, from - end), to - end);
    },
    executeCommand() { if (this.position < end) this.position = end; },
    insert(latex) { this.inserted.push(latex); },
  };
};
const afterSpaceIn = (held) => {
  const field = fieldWith(held);
  field.position = BARS_END(held);
  return { field, result: spaceInBars(field, BARS_END(held) - 1) };
};

test('a space leaves finished bars and stays in empty bars or after an operator', () => {
  const left = afterSpaceIn('x');
  assert.deepEqual(left.result, { stay: false, left: { end: 3, latex: '\\left|x\\right|' } });
  assert.equal(left.field.position, 3);
  for (const held of ['', 'x-', 'x+', '-']) {
    const { field, result } = afterSpaceIn(held);
    assert.deepEqual(result, { stay: true, left: null }, `|${held}`);
    assert.equal(field.position, BARS_END(held) - 1);
  }
  const still = fieldWith('x');
  assert.equal(spaceInBars(still, still.position), null, 'the caret did not move: nothing was left');
});

test('the closing bar takes in what followed the bars the space left', () => {
  const left = { end: 3, latex: '\\left|x\\right|' };
  const close = (rest, remembered = left) => {
    const field = fieldWith('x', rest);
    const done = typeBar(field, remembered);
    assert.equal(done === null, field.inserted.length === 0);
    return done ? field.inserted[0] : null;
  };
  assert.equal(close('-3'), '\\left|x-3\\right|');
  assert.equal(close(''), '\\left|x\\right|', '|x |');
  const pulled = { end: 3, latex: '\\left|x\\right|', was: '\\left|x\\right|+2' };
  assert.equal(close('y', pulled), '\\left|x\\right|+2\\left|y\\right|', 'one more bar after an item: |x + 2|y|');
  assert.equal(close('', pulled), null, '|x + 1||x - 2|: the next bars open');
  assert.equal(close('+', pulled), null, '|x + 1| + |y|: the next bars open');
  assert.equal(close('-2', pulled), null, '3|x + 1| - 2|y|: the next bars open');
  assert.equal(close('+'), null, 'after an operator a bar opens: |x + |y|');
  assert.equal(close('=3'), null, 'nothing is taken across an equals sign');
  assert.equal(close(',3'), null, 'nor a comma');
  assert.equal(close('-3', null), null, 'no space left any bars: MathLive has the key, as before');
  assert.equal(close('-3', { end: 3, latex: '\\left|y\\right|' }), null, 'the bars were changed since');
});

test('a space that then leaves a bracket is undone by the closing bar; a move elsewhere forgets the bars', () => {
  const left = { end: 3, latex: 'g' };
  assert.deepEqual(spaceAfterBars({ position: 7 }, 5, left), { ...left, leftFrom: 5, leftAt: 7 });
  assert.equal(spaceAfterBars({ position: 5 }, 5, left), left);
  assert.equal(spaceAfterBars({ position: 7 }, 5, null), null);
  for (const key of ['ArrowLeft', 'Home', 'Tab', 'Enter']) assert.equal(forgetsBars({ key }), true, key);
  for (const key of ['x', '3', '|', 'Shift', 'Backspace']) assert.equal(forgetsBars({ key }), false, key);
  assert.equal(forgetsBars({ key: 'z', ctrlKey: true }), true);
});

test('the answer box asks these rules for every space and bar', () => {
  const box = readFileSync(new URL('../../src/MathInput.jsx', import.meta.url), 'utf8');
  assert.match(box, /leftBarsRef\.current = bars \? bars\.left : spaceAfterBars\(mathField, before, leftBarsRef\.current\);/);
  assert.match(box, /const typed = typeBar\(mathField, leftBarsRef\.current\);\s+leftBarsRef\.current = typed \? typed\.left : null;/);
  assert.ok((box.match(/leftBarsRef\.current = null;/g) || []).length >= 6, 'a click, a keypad press and a reset forget the bars');
});
