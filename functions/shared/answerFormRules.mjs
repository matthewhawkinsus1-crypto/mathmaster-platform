/*
 * TWO FORMS A BOX MAY ASK FOR, ON TOP OF THE VALUE (the owner, Q51 and Q52,
 * 2026-12-20; docs/plans/2026-12-19-answer-checker-survey.md, "Three proposed
 * checker rules").
 *
 * A box opts in with its own setting, `answerForm`, and only a box the author
 * set is read this way: nothing here looks at a letter `i` or at the word
 * "fraction" in a prompt. A box without the setting is graded as before.
 *
 *   complexStandardForm  a complex number with nothing left to do: at most one
 *                        real term and one imaginary term, in either order,
 *                        and nothing left to combine or multiply. `6-9i`,
 *                        `6+-9i`, `-9i+6`, `6+(-9)i` and the key's own
 *                        `6+(-9)*i` are in it; `5+1+(-9)i`, `i+i` and the
 *                        prompt's own `(3+(-9)i)+(3+(0)i)` are not. A zero
 *                        part may be written, in either order (`0+4i`,
 *                        `61+0i` as the keys are written, and `-9i+0`, `0i+61`:
 *                        the A2.7A fidelity test takes the key's terms in
 *                        either order). One pair of brackets around the whole
 *                        entry is allowed: `(2i)`, `(6-9i)`.
 *   fraction             a fraction: `p/q`, `\frac{p}{q}`, a mixed number, or
 *                        a whole number (a value that is whole stays right
 *                        written whole: `1` for 100/100). Never a decimal and
 *                        never a calculation.
 *
 * The rule says only whether the entry is written in the form. Whether it is
 * the right value is the field's own comparison, unchanged. The screen holds
 * an entry that is not in the form back with a sentence, before it is sent,
 * so no try is spent (src/platform/interaction/answerShapeGuard.js,
 * src/platform/path/pathResponseEntry.js); the graders refuse the same
 * entries if one is sent all the same (answerUtils matchesFieldAnswer,
 * mathPath valuesEquivalent). An entry written exactly as one of the box's
 * keys is never refused.
 *
 * This module imports nothing, so the Path screen can load it without the
 * graders.
 */

export const COMPLEX_STANDARD_FORM = 'complexStandardForm';
export const FRACTION_FORM = 'fraction';
export const ANSWER_FORM_RULES = Object.freeze([COMPLEX_STANDARD_FORM, FRACTION_FORM]);

export const ANSWER_FORM_MESSAGES = Object.freeze({
  [COMPLEX_STANDARD_FORM]: 'Combine the real parts and the imaginary parts: write it as one complex number, a + bi.',
  // A term that is not yet a number (a root, a product): the same box.
  simplifyComplex: 'Simplify it to one number, a + bi.',
  [FRACTION_FORM]: 'Write it as a fraction, not a decimal or a calculation.',
});

/** The form rule a field asks for, or null. */
export const answerFormRuleOf = (field = {}) => (ANSWER_FORM_RULES.includes(field?.answerForm) ? field.answerForm : null);

// The editor's spellings of the same characters (MathLive 0.110): products,
// brackets, minus signs and spacing commands.
const plain = (value) => String(value ?? '')
  .replace(/\\left|\\right/g, '')
  .replace(/\\cdot|\\times|[·×⋅∙*]/g, '*')
  .replace(/[−–—]/g, '-')
  .replace(/\\[,;:! ]|\\quad|\\qquad/g, '')
  .replace(/\s+/g, '');

// A plain number: 9, 2.5, \frac{3}{2} (a coefficient may be any of these).
const NUMBER = String.raw`(?:\d+(?:\.\d+)?|\\[dt]?frac\{\d+(?:\.\d+)?\}\{\d+(?:\.\d+)?\})`;
const SIGNS = '[+-]{0,2}';
// One term: its sign, then a real number or an imaginary one. A bracketed
// coefficient carries its own sign: `(-9)i`, `(-9)*i`.
const COEFFICIENT = String.raw`(?:${NUMBER}|\(${SIGNS}${NUMBER}\)|\{${SIGNS}${NUMBER}\})`;
// An imaginary term is written with its coefficient before or after `i`, as
// the graders take both (the integrator's ruling, 2026-12-20): `9i`, `9*i`,
// `(-9)i`, `i`, `i9`, `i*9`, `i(-9)`, `i*(-9)`, `i*-9`.
const TERM = new RegExp(String.raw`^(${SIGNS})(?:(${COEFFICIENT})\*?(i)|(i)\*?(?:${COEFFICIENT}|(?<=\*)[+-]${NUMBER})|(i)|(${COEFFICIENT}))`);

// One pair of brackets around the whole entry changes nothing: `(2i)` is
// `2i`. Taking the outer characters off `(2)+(3i)` leaves `2)+(3i`, which no
// shape below reads, so its brackets still count.
const withoutOuterBrackets = (text) => (text.startsWith('(') && text.endsWith(')') ? text.slice(1, -1) : text);

/**
 * What keeps the entry from being one complex number in standard form, or
 * null: 'combine' when it is real and imaginary terms with some left to put
 * together (`5+1-9i`, `i+i`), 'simplify' when a term is not yet a number
 * (`\sqrt{4}i`, `2\sqrt{-1}`, `2*3i`, a bracketed sum).
 */
export const complexStandardFormIssue = (value) => {
  let rest = withoutOuterBrackets(plain(value));
  if (!rest) return 'simplify';
  const terms = [];
  while (rest) {
    const match = TERM.exec(rest);
    if (!match || (terms.length && !match[1])) return 'simplify';
    terms.push({ imaginary: Boolean(match[3] || match[4] || match[5]) });
    rest = rest.slice(match[0].length);
  }
  // At most one real and one imaginary term.
  if (terms.length > 2 || (terms.length === 2 && terms[0].imaginary === terms[1].imaginary)) return 'combine';
  return null;
};

/** Is the entry one complex number in standard form (see above)? */
export const isComplexStandardForm = (value) => complexStandardFormIssue(value) === null;

const INTEGER = String.raw`[+-]?\d+`;
const FRACTION_SHAPES = [
  new RegExp(String.raw`^[+-]?\d+$`),
  new RegExp(String.raw`^[+-]?\(?${INTEGER}\)?/\(?${INTEGER}\)?$`),
  new RegExp(String.raw`^[+-]?\\[dt]?frac\{${INTEGER}\}\{${INTEGER}\}$`),
  new RegExp(String.raw`^[+-]?\\[dt]?frac\d\d$`),
];
// A mixed number as the graders read one (answerEquivalence mixedNumberShape):
// `2 1/9`, or the editor's `2\frac{1}{9}`.
const MIXED_SHAPES = [
  /^[+-]?\d+\s+\d+\s*\/\s*\d+$/,
  /^[+-]?\d+\s*\\[dt]?frac\{\d+\}\{\d+\}$/,
];

/** Is the entry written as a fraction, a mixed number or a whole number? */
export const isFractionForm = (value) => {
  const text = String(value ?? '').replace(/[−–—]/g, '-').replace(/\\left|\\right/g, '').trim();
  if (!text) return false;
  if (MIXED_SHAPES.some((shape) => shape.test(text))) return true;
  // Spaces go, except between two digits: `2 1/9` is a mixed number (above),
  // never the fraction 21/9.
  const compact = text.replace(/(?<!\d)\s+|\s+(?!\d)/g, '');
  return FRACTION_SHAPES.some((shape) => shape.test(compact));
};

const sameAsWritten = (value, key) => plain(value) === plain(key);

/**
 * The rule this entry breaks, or null. `keys` are the box's own keys where
 * they are known (the lesson screen and every grader); an entry written as
 * one of them is never refused. The Path screen has no keys, and every key
 * a box with a rule has is in its form (Pre-Flight, gradingContract.js).
 */
export const answerFormProblem = (field = {}, value = '', keys = []) => {
  const rule = answerFormRuleOf(field);
  if (!rule || !String(value ?? '').trim()) return null;
  if ((Array.isArray(keys) ? keys : []).some((key) => sameAsWritten(value, key))) return null;
  if (rule === COMPLEX_STANDARD_FORM) return isComplexStandardForm(value) ? null : rule;
  return isFractionForm(value) ? null : rule;
};

/** The sentence the screen shows for an entry that breaks its box's form, or ''. */
export const answerFormMessage = (field = {}, value = '', keys = []) => {
  const problem = answerFormProblem(field, value, keys);
  if (!problem) return '';
  // The sentence says what the entry lacks: terms to combine, or a term to simplify.
  if (problem === COMPLEX_STANDARD_FORM && complexStandardFormIssue(value) === 'simplify') return ANSWER_FORM_MESSAGES.simplifyComplex;
  return ANSWER_FORM_MESSAGES[problem];
};
