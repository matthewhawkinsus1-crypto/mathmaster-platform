/*
 * THE TYPING SHORTCUTS A MATH FIELD KEEPS (classroom faults, CF1;
 * docs/plans/2026-12-18-five-classroom-faults.md, fault 4b/4c).
 *
 * MathLive 0.110 turns some typed character pairs into a symbol as the second
 * one lands (its `inlineShortcuts`). Two of them catch ordinary typing:
 *
 *   xx  → \times   a student typing a variable twice ("2xx" for 2x·x) got
 *                  "2×": the variable was gone, and the answer graded wrong
 *   +-  → \pm      "x+-3" for x + (−3) became "x±3", which grades wrong
 *
 * One Backspace then deleted the whole symbol, taking both typed characters
 * with it. A student who meant × or ± has a key for each.
 *
 * Every other MathLive default stays, by the owner's decision (2026-12-18):
 * <=, >= and != (they make the symbol the student meant), sqrt, pi, and
 * * → · (the grader reads · as ×).
 *
 * Applied to the field's own shortcut table rather than written over it, so
 * a field that adds its own (the secure test field's "and" / "or",
 * secureAnswerEntry.js) keeps them, whichever is applied first.
 */
export const DROPPED_INLINE_SHORTCUTS = Object.freeze(['xx', '+-']);

/*
 * A NUMBER BOX KEEPS THE WORDS TYPED IN IT (polish walk row 335, 2026-12-23).
 *
 * MathLive swaps 174 groups of letters for a sign, and does it inside a longer
 * word too: "40 visitors" became 40visit∨s, "40 candles" 40c∧les, "40 points"
 * 40po∫s. A number box takes a number and at most its unit, so there:
 *
 *   - only the letters a number can hold still make a sign: the roots, π, θ,
 *     ∞, °, log, ln, the sine family and "times" (1.5 times 10^3 is a number).
 *     Every other word stays as typed;
 *   - and only when they stand alone: never after a letter ("kilograms"), and
 *     the sign goes back to letters when the word goes on ("pies"). π followed
 *     by one letter is still π (2πr), and a function followed by p is still
 *     the function (sin π). π and × stay while what follows can be the next
 *     factor (3timespi, 2pi cos 0), and go back once it cannot (pilots,
 *     timesheets). × may follow a letter, for π times 2, but is not made at the
 *     end of a longer word (sometimes). The roots are as before, in every place;
 *   - the signs that are not letters (*, %, <=) stay as they are.
 *
 * "logs" is still read as log with an s: the log has a place to fill, and
 * MathLive forgets the letters that opened it.
 *
 * Every other box keeps the whole table: x<3orx>5 is mathematics there.
 * This narrows the owner's decision above, for number boxes only.
 */
const ROOTS = new Set(['sqrt', 'cbrt', 'nthroot']);
const FUNCTIONS = new Set(['sin', 'cos', 'tan', 'ln', 'arcsin', 'arccos', 'arctan']);
const NUMBER_SIGNS = new Set([...FUNCTIONS, 'log', 'sinh', 'cosh', 'tanh', 'pi', 'theta', 'infinity', 'infty', 'oo', 'deg', 'times']);
const TIMES_AFTER_A_SIGN = { pitimes: '\\pi\\times', thetatimes: '\\theta\\times' };
const startsAFactor = (letters) => [...NUMBER_SIGNS, ...ROOTS].some((sign) => sign.startsWith(letters));
const NOT_AFTER_A_LETTER = 'nothing+digit+function+frac+surd+binop+relop+operator+punct+array+openfence+closefence+space+text';

/** A number box's shortcuts: `shortcuts` without the words a number never holds. */
export const numberBoxShortcuts = (shortcuts) => Object.fromEntries(Object.entries(withoutTypingTraps(shortcuts) || {}).flatMap(([typed, sign]) => {
  if (!/^[A-Za-z]+$/.test(typed) || ROOTS.has(typed)) return [[typed, sign]];
  if (!NUMBER_SIGNS.has(typed)) return [];
  if (typed === 'times') return [[typed, sign]];
  const after = sign.after ? sign.after.split('+').filter((kind) => kind !== 'letter').join('+') : NOT_AFTER_A_LETTER;
  return [[typed, { after, value: sign.value || sign }]];
}));

/** MathLive asks this about letters that are no shortcut: what to put in their place, the letters themselves when a word goes on past a sign, or '' for nothing. */
export const wordGoesOn = (letters) => {
  if (/[A-Za-z]times$/.test(letters)) return TIMES_AFTER_A_SIGN[letters] || letters;
  // π and × stay while what follows can be the next factor; π also with any one letter.
  const [, sign, factor] = /^(pi|times)([A-Za-z]+)$/.exec(letters) || [];
  if (sign) {
    const sofar = factor.slice(0, -1);
    const couldBeOne = startsAFactor(sofar) || (sign === 'pi' && sofar.length === 1);
    return !couldBeOne || startsAFactor(factor) || NUMBER_SIGNS.has(sofar) || (sign === 'pi' && !sofar) ? '' : letters;
  }
  const [, begins, next] = /^([A-Za-z]+)([A-Za-z])$/.exec(letters) || [];
  return !NUMBER_SIGNS.has(begins) || (FUNCTIONS.has(begins) && next === 'p') ? '' : letters;
};

/** The shortcut table without the dropped pairs; anything that is not a table comes back as it was. */
export const withoutTypingTraps = (shortcuts) => {
  if (!shortcuts || typeof shortcuts !== 'object') return shortcuts;
  if (!DROPPED_INLINE_SHORTCUTS.some((trigger) => Object.prototype.hasOwnProperty.call(shortcuts, trigger))) return shortcuts;
  const kept = { ...shortcuts };
  DROPPED_INLINE_SHORTCUTS.forEach((trigger) => { delete kept[trigger]; });
  return kept;
};

/** Takes the two pairs out of one <math-field>'s table, now or once the element has upgraded. */
export const dropTypingTraps = (mathField) => {
  if (!mathField) return;
  const apply = () => {
    const current = mathField.inlineShortcuts;
    const next = withoutTypingTraps(current);
    if (next !== current) mathField.inlineShortcuts = next;
  };
  if (mathField.inlineShortcuts) apply();
  else globalThis.customElements?.whenDefined?.('math-field').then(apply);
};

// What a field had before it became a number box, to give back if it stops being one.
const beforeNumberBox = new WeakMap();

/**
 * Gives one <math-field> a number box's shortcuts, or gives back its own when
 * it is no number box. A field may be asked again, and may change kind.
 */
export const setNumberBoxTyping = (mathField, numberBox) => {
  if (!mathField) return;
  const apply = () => {
    const before = beforeNumberBox.get(mathField);
    if (numberBox && !before) {
      beforeNumberBox.set(mathField, { inlineShortcuts: mathField.inlineShortcuts, onInlineShortcut: mathField.onInlineShortcut });
      mathField.inlineShortcuts = numberBoxShortcuts(mathField.inlineShortcuts);
      mathField.onInlineShortcut = (_field, letters) => wordGoesOn(letters);
    } else if (!numberBox && before) {
      Object.assign(mathField, before);
      beforeNumberBox.delete(mathField);
    }
  };
  if (mathField.inlineShortcuts) apply();
  else globalThis.customElements?.whenDefined?.('math-field').then(apply);
};
