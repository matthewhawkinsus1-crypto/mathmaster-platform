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

const X = char('x');
const Y = char('y');
const SQUARE = key('square', 'a²', 'Squared', Object.freeze({ insert: '^(2)', inside: 4 }));
const POWER = key('power', 'aᵇ', 'Power', '^');
const FRACTION = key('fraction', '÷', 'Fraction', '/', { kind: 'operator', glyph: 'fraction' });
const TIMES = key('times', '×', 'Times', '*', { kind: 'operator' });
const MINUS = key('minus', '−', 'Minus', '-', { kind: 'operator' });
const PLUS = key('plus', '+', 'Plus', '+', { kind: 'operator' });
const EQUALS = key('equals', '=', 'Equals', '=', { kind: 'operator' });
const POINT = key('point', '.', 'Decimal point', '.', { kind: 'digit' });
const OPEN = char('(', 'Open bracket');
const CLOSE = char(')', 'Close bracket');
const LESS = char('<', 'Less than');
const GREATER = char('>', 'Greater than');
const AT_MOST = char('≤', 'Less than or equal to');
const AT_LEAST = char('≥', 'Greater than or equal to');
const COMMA = char(',', 'Comma');
const ABS = key('abs', '|a|', 'Absolute value', '|');
const SQRT = key('sqrt', '√', 'Square root', Object.freeze({ insert: 'sqrt()', inside: 5 }));
const CBRT = key('cbrt', '∛', 'Cube root', Object.freeze({ insert: 'cbrt()', inside: 5 }));
const PI = char('π', 'Pi');
const E = char('e', 'e');
const letters = (text) => text.split('').map((letter) => char(letter));

/*
 * Each tab has two layouts: `keys` in `columns` for the panel (604px: nine or
 * ten across), and `narrow` for a phone or the secure test's drawer — seven
 * across, so a key is never under 44px wide on a 360px screen. The letters
 * are a keyboard's rows in the panel and in a–z order on a phone, where ten
 * across would make each key too small to press.
 */
export const KEYPAD_TABS = Object.freeze([
  Object.freeze({
    id: 'numbers',
    label: '123',
    name: 'Numbers and signs',
    columns: 9,
    keys: Object.freeze([
      X, Y, SQUARE, POWER, digit(7), digit(8), digit(9), FRACTION, LEFT,
      OPEN, CLOSE, LESS, GREATER, digit(4), digit(5), digit(6), TIMES, RIGHT,
      ABS, COMMA, AT_MOST, AT_LEAST, digit(1), digit(2), digit(3), MINUS, BACKSPACE,
      SQRT, CBRT, PI, E, digit(0), POINT, EQUALS, PLUS, ENTER,
    ]),
    narrow: Object.freeze({
      columns: 7,
      keys: Object.freeze([
        X, Y, SQUARE, POWER, OPEN, CLOSE, BACKSPACE,
        LESS, GREATER, digit(7), digit(8), digit(9), FRACTION, LEFT,
        AT_MOST, AT_LEAST, digit(4), digit(5), digit(6), TIMES, RIGHT,
        ABS, COMMA, digit(1), digit(2), digit(3), MINUS, SQRT,
        PI, E, digit(0), POINT, EQUALS, PLUS, ENTER,
      ]),
    }),
  }),
  Object.freeze({
    id: 'functions',
    label: 'f(x)',
    name: 'Functions',
    columns: 5,
    keys: Object.freeze([
      fn('sin', 'Sine'), fn('cos', 'Cosine'), fn('tan', 'Tangent'), SQRT, LEFT,
      fn('asin', 'Inverse sine', 'sin⁻¹'), fn('acos', 'Inverse cosine', 'cos⁻¹'), fn('atan', 'Inverse tangent', 'tan⁻¹'), CBRT, RIGHT,
      fn('ln', 'Natural log'), fn('log', 'Log base 10'), fn('exp', 'e to a power'), ABS, BACKSPACE,
      fn('round', 'Round'), fn('floor', 'Round down'), fn('ceil', 'Round up'), COMMA, ENTER,
      // For a restriction, y = 2x + 1 {0 ≤ x ≤ 16} (phase 4).
      // …and ~ for a fit to a table, y1 ~ mx1 + b (phase 6).
      char('{', 'Open brace'), char('}', 'Close brace'), AT_MOST, AT_LEAST, char('~', 'Fit to a table'),
    ]),
  }),
  Object.freeze({
    id: 'letters',
    label: 'ABC',
    name: 'Letters',
    columns: 10,
    keys: Object.freeze([
      ...letters('qwertyuiop'),
      ...letters('asdfghjkl'), BACKSPACE,
      ...letters('zxcvbnm'), OPEN, CLOSE, COMMA,
      EQUALS, LESS, GREATER, PLUS, MINUS, LEFT, RIGHT, FRACTION, POWER, ENTER,
    ]),
    narrow: Object.freeze({
      columns: 7,
      keys: Object.freeze([
        ...letters('abcdefghijklmnopqrstuvwxyz'), COMMA, BACKSPACE,
        OPEN, CLOSE, EQUALS, POWER, LEFT, RIGHT, ENTER,
      ]),
    }),
  }),
]);

export const keypadTab = (id) => KEYPAD_TABS.find((tab) => tab.id === id) || KEYPAD_TABS[0];

/** The keys of a tab as laid out: { columns, keys }, seven across where `narrow`. */
export const keypadLayout = (tab, { narrow = false } = {}) => (
  narrow && tab?.narrow ? tab.narrow : { columns: tab.columns, keys: tab.keys }
);

/**
 * What a keypad key does to a table cell (a plain text box, not a math line): a character goes in where the cursor
 * is (over anything selected), ⌫ takes one away, ← and → move. `{ move: 'down' }` for the Enter key.
 *
 * @returns {{ text, caret } | { move: 'down' }}
 */
export const applyCellKey = (text, start, end, press, { maxLength = 24 } = {}) => {
  const value = String(text ?? '');
  const from = Math.max(0, Math.min(value.length, Number.isInteger(start) ? start : value.length));
  const to = Math.max(from, Math.min(value.length, Number.isInteger(end) ? end : from));
  const put = (typed, inside = typed.length) => {
    const next = `${value.slice(0, from)}${typed}${value.slice(to)}`;
    return next.length > maxLength ? { text: value, caret: to } : { text: next, caret: from + inside };
  };
  if (press && typeof press === 'object') return put(String(press.insert ?? ''), press.inside ?? String(press.insert ?? '').length);
  switch (press) {
    case 'Enter': return { move: 'down' };
    case 'ArrowLeft': return { text: value, caret: from === to ? Math.max(0, from - 1) : from };
    case 'ArrowRight': return { text: value, caret: from === to ? Math.min(value.length, to + 1) : to };
    case 'Backspace':
      if (from !== to) return put('');
      return from === 0 ? { text: value, caret: 0 } : { text: `${value.slice(0, from - 1)}${value.slice(from)}`, caret: from - 1 };
    case '|': return put('abs()', 4);
    default: return typeof press === 'string' && press.length === 1 ? put(press) : { text: value, caret: to };
  }
};
