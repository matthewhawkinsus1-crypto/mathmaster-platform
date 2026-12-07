/*
 * THE GRAPHING CALCULATOR'S ON-SCREEN KEYS
 * (Desmos-like calculator, phase 2: docs/plans/2026-12-05-desmos-like-calculator.md).
 *
 * The test-day calculator is used with its own keypad: three sets of keys —
 * numbers and the algebra signs, the named functions, and the letters — with a
 * fraction key and a power key. A phone has no ^ or √ within reach, and a
 * Chromebook student should find the same keys in the same kind of place on
 * test day, so the keypad here is laid out the same way: our own keys, drawn
 * by the platform, no artwork of anyone else's.
 *
 * A key is data: what is printed on it, what a screen reader calls it, and
 * what it types. `key` is exactly what graphingMathText.js applyMathKey takes
 * (a character, a key name, or { insert, inside }), so a pressed key and a
 * typed key do the same thing. 'Enter' is the panel's: the next row.
 *
 * Pure: no DOM.
 */

const key = (id, label, name, press, extra = null) => Object.freeze({ id, label, name, key: press, ...extra });
const char = (ch, name = ch, label = ch) => key(`char-${ch}`, label, name, ch);
const fn = (name, said, label = name) => key(`fn-${name}`, label, said, Object.freeze({ insert: `${name}()`, inside: name.length + 1 }));

const LEFT = key('left', '←', 'Move left', 'ArrowLeft', { kind: 'action' });
const RIGHT = key('right', '→', 'Move right', 'ArrowRight', { kind: 'action' });
const BACKSPACE = key('backspace', '⌫', 'Delete', 'Backspace', { kind: 'action' });
const ENTER = key('enter', '↵', 'Next line', 'Enter', { kind: 'action' });

const digit = (n) => key(`digit-${n}`, String(n), String(n), String(n), { kind: 'digit' });

export const KEYPAD_TABS = Object.freeze([
  Object.freeze({
    id: 'numbers',
    label: '123',
    name: 'Numbers and signs',
    columns: 9,
    keys: Object.freeze([
      char('x'), char('y'),
      key('square', 'a²', 'Squared', Object.freeze({ insert: '^(2)', inside: 4 })),
      key('power', 'aᵇ', 'Power', '^'),
      digit(7), digit(8), digit(9),
      key('fraction', '÷', 'Fraction', '/', { kind: 'operator', glyph: 'fraction' }),
      LEFT,

      char('(', 'Open bracket'), char(')', 'Close bracket'),
      char('<', 'Less than'), char('>', 'Greater than'),
      digit(4), digit(5), digit(6),
      key('times', '×', 'Times', '*', { kind: 'operator' }),
      RIGHT,

      key('abs', '|a|', 'Absolute value', '|'),
      char(',', 'Comma'),
      char('≤', 'Less than or equal to'), char('≥', 'Greater than or equal to'),
      digit(1), digit(2), digit(3),
      key('minus', '−', 'Minus', '-', { kind: 'operator' }),
      BACKSPACE,

      key('sqrt', '√', 'Square root', Object.freeze({ insert: 'sqrt()', inside: 5 })),
      key('cbrt', '∛', 'Cube root', Object.freeze({ insert: 'cbrt()', inside: 5 })),
      char('π', 'Pi'), char('e', 'e'),
      digit(0),
      key('point', '.', 'Decimal point', '.', { kind: 'digit' }),
      key('equals', '=', 'Equals', '=', { kind: 'operator' }),
      key('plus', '+', 'Plus', '+', { kind: 'operator' }),
      ENTER,
    ]),
  }),
  Object.freeze({
    id: 'functions',
    label: 'f(x)',
    name: 'Functions',
    columns: 4,
    keys: Object.freeze([
      fn('sin', 'Sine'), fn('cos', 'Cosine'), fn('tan', 'Tangent'), LEFT,
      fn('asin', 'Inverse sine', 'sin⁻¹'), fn('acos', 'Inverse cosine', 'cos⁻¹'), fn('atan', 'Inverse tangent', 'tan⁻¹'), RIGHT,
      fn('ln', 'Natural log'), fn('log', 'Log base 10'), fn('exp', 'e to a power'), BACKSPACE,
      fn('abs', 'Absolute value'), fn('round', 'Round'), fn('floor', 'Round down'), ENTER,
    ]),
  }),
  Object.freeze({
    id: 'letters',
    label: 'ABC',
    name: 'Letters',
    columns: 10,
    keys: Object.freeze([
      ...'qwertyuiop'.split('').map((letter) => char(letter)),
      ...'asdfghjkl'.split('').map((letter) => char(letter)), BACKSPACE,
      ...'zxcvbnm'.split('').map((letter) => char(letter)), char('(', 'Open bracket'), char(')', 'Close bracket'), char(',', 'Comma'),
      char('=', 'Equals'), char('<', 'Less than'), char('>', 'Greater than'), char('+', 'Plus'), key('letters-minus', '−', 'Minus', '-'),
      LEFT, RIGHT, key('letters-fraction', '÷', 'Fraction', '/', { glyph: 'fraction' }), key('letters-power', 'aᵇ', 'Power', '^'), ENTER,
    ]),
  }),
]);

export const keypadTab = (id) => KEYPAD_TABS.find((tab) => tab.id === id) || KEYPAD_TABS[0];
