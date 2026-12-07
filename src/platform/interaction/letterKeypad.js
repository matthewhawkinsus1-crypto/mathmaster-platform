/*
 * THE LETTER LAYER: EVERY LETTER, ONE TAP AWAY, ON A KEYPAD THAT IS THE KEYBOARD.
 *
 * On a phone a math field opens no keyboard of its own (inputmode="none"): the
 * keypad is the keyboard. A keypad that offers only the letters a field
 * expects cannot type an answer whose letters the field does not name — the
 * a, b and c of y = ax² + bx + c, the v of "Let v be the speed" — so a
 * secure Test kept expression and equation answers in a plain text box
 * (secureAnswerEntry.js, SECURE_TEXT_PROFILE_REASONS before this layer).
 *
 * The layer is the phone keyboard's own pattern: an "abc" key swaps the grid
 * for the alphabet, "⇧" switches case, "123" comes back. It is the same on
 * every field that has it, so on a test it says nothing about the answer.
 *
 * The layer's three switching keys carry LAYER actions, which MathInput
 * handles itself (`isLetterLayerAction`); every other key inserts what it
 * says, as any keypad key does.
 */

export const LETTER_LAYER_ACTIONS = Object.freeze({
  SHOW_LETTERS: 'mmShowLetters',
  SHOW_MATH: 'mmShowMath',
  TOGGLE_CASE: 'mmToggleLetterCase',
});

const LAYER_ACTION_SET = new Set(Object.values(LETTER_LAYER_ACTIONS));
export const isLetterLayerAction = (action) => LAYER_ACTION_SET.has(action);

export const LETTER_LAYER_CASES = Object.freeze({ LOWER: 'lower', UPPER: 'upper' });

/** The key on the math layer that opens the letters. */
export const SHOW_LETTERS_KEY = Object.freeze({
  label: 'abc',
  action: LETTER_LAYER_ACTIONS.SHOW_LETTERS,
  ariaLabel: 'Show letter keys',
});

const SHOW_MATH_KEY = Object.freeze({
  label: '123',
  action: LETTER_LAYER_ACTIONS.SHOW_MATH,
  ariaLabel: 'Back to math keys',
});

const LOWERCASE = 'abcdefghijklmnopqrstuvwxyz'.split('');
const UPPERCASE = LOWERCASE.map((letter) => letter.toUpperCase());

const letterKey = (letter) => Object.freeze({
  label: letter,
  command: letter,
  ariaLabel: `Insert ${/[A-Z]/.test(letter) ? 'capital ' : ''}${letter}`,
});
const LOWER_KEYS = Object.freeze(LOWERCASE.map(letterKey));
const UPPER_KEYS = Object.freeze(UPPERCASE.map(letterKey));

const caseKey = (letterCase) => Object.freeze(letterCase === LETTER_LAYER_CASES.UPPER
  ? { label: '⇧ abc', action: LETTER_LAYER_ACTIONS.TOGGLE_CASE, ariaLabel: 'Show lowercase letters' }
  : { label: '⇧ ABC', action: LETTER_LAYER_ACTIONS.TOGGLE_CASE, ariaLabel: 'Show capital letters' });

/**
 * The letter layer's keys, in order: the alphabet in the case shown, the case
 * switch, and the way back to the math keys. A host adds its own backspace.
 */
export const letterLayerKeys = (letterCase = LETTER_LAYER_CASES.LOWER) => [
  ...(letterCase === LETTER_LAYER_CASES.UPPER ? UPPER_KEYS : LOWER_KEYS),
  caseKey(letterCase),
  SHOW_MATH_KEY,
];

/** Every letter the layer can type, in either case: what a test can rely on. */
export const LETTER_LAYER_LETTERS = Object.freeze([...LOWERCASE, ...UPPERCASE]);

/**
 * The math layer with the "abc" key added: before a trailing backspace, so
 * backspace keeps its fixed last place (mobileKeypadPolicy.js).
 */
export const withShowLettersKey = (tools = []) => {
  const list = (tools || []).filter((tool) => tool?.action !== LETTER_LAYER_ACTIONS.SHOW_LETTERS);
  const last = list[list.length - 1];
  return last?.action === 'deleteBackward'
    ? [...list.slice(0, -1), SHOW_LETTERS_KEY, last]
    : [...list, SHOW_LETTERS_KEY];
};

/**
 * The next layer state for a layer action: `null` is the math layer, otherwise
 * the case of the letters shown.
 */
export const nextLetterLayer = (current, action) => {
  if (action === LETTER_LAYER_ACTIONS.SHOW_LETTERS) return current || LETTER_LAYER_CASES.LOWER;
  if (action === LETTER_LAYER_ACTIONS.SHOW_MATH) return null;
  if (action === LETTER_LAYER_ACTIONS.TOGGLE_CASE) {
    return current === LETTER_LAYER_CASES.UPPER ? LETTER_LAYER_CASES.LOWER : LETTER_LAYER_CASES.UPPER;
  }
  return current;
};
