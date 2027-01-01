/*
 * A TABLET TURNED ON ITS SIDE AND BACK KEEPS THE KEYPAD ON ITS FRACTION BOXES.
 *
 * The phone layout marks every number box for MathMaster's keypad and takes
 * the mark off when it ends. A fraction box is a text box that comes marked,
 * and the mark is the only thing it is found by; with it gone, the box had no
 * MathMaster keypad for the rest of the question.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FRACTION_ENTRY_PROPS, keypadBoxes } from '../../src/platform/interaction/numberEntry.js';

const container = readFileSync(new URL('../../src/components/student/MobileViewportContainer.jsx', import.meta.url), 'utf8');
const SELECTOR = container.match(/const NUMERIC_SELECTOR = '([^']+)';/)[1];

const box = (attributes) => {
  const held = new Map(Object.entries(attributes));
  return {
    isConnected: true,
    getAttribute: (name) => held.get(name) ?? null,
    hasAttribute: (name) => held.has(name),
    setAttribute: (name, value) => { held.set(name, String(value)); },
    removeAttribute: (name) => { held.delete(name); },
    // The selector is a list of input[name="value"].
    matches: (selector) => selector.split(',').some((part) => { const [, name, value] = part.trim().match(/^input\[([\w-]+)="([^"]*)"\]$/); return held.get(name) === value; }),
    now: () => Object.fromEntries(held),
  };
};
const question = (...boxes) => ({ querySelectorAll: (selector) => boxes.filter((one) => one.matches(selector)) });

const fractionBox = () => box({ type: FRACTION_ENTRY_PROPS.type, inputmode: FRACTION_ENTRY_PROPS.inputMode, 'data-mathmaster-mobile-keypad': FRACTION_ENTRY_PROPS['data-mathmaster-mobile-keypad'] });

test('upright, on its side, upright again: a fraction box and a number box both open the keypad', () => {
  const fraction = fractionBox();
  const number = box({ type: 'number' });
  const root = question(fraction, number);
  for (const turn of ['first', 'second', 'third']) {
    const before = [fraction.now(), number.now()];
    const boxes = keypadBoxes(SELECTOR);
    boxes.take(root);
    for (const one of [fraction, number]) {
      assert.equal(one.getAttribute('data-mathmaster-mobile-keypad'), 'true', `${turn} time upright`);
      assert.equal(one.getAttribute('inputmode'), 'none', `${turn} time upright: not the device's own keyboard as well`);
    }
    boxes.giveBack();
    assert.deepEqual([fraction.now(), number.now()], before, 'each box is as it came');
  }
});

test('a box that arrives marked twice is still given back as it first came', () => {
  const number = box({ type: 'text', inputmode: 'decimal' });
  const boxes = keypadBoxes(SELECTOR);
  boxes.take(question(number));
  boxes.take(number);
  boxes.giveBack();
  assert.deepEqual(number.now(), { type: 'text', inputmode: 'decimal' });
});

test('the phone question takes and gives back its boxes through it', () => {
  assert.match(container, /const boxes = keypadBoxes\(NUMERIC_SELECTOR\);\s*boxes\.take\(root\);/);
  assert.match(container, /observer\.disconnect\(\);\s*boxes\.giveBack\(\);/);
  assert.doesNotMatch(container, /removeAttribute\('data-mathmaster-mobile-keypad'\)/);
});
