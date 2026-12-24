/*
 * A NUMBER BOX TAKES THE EXACT ANSWER TOO (EXACT-FORM-IS-RIGHT).
 *
 * 3^x = 1/9 has x = -2, but 8^x = 4 has x = 2/3, and |1 + 2i| is √5. A box that
 * read decimals alone marked `2/3` and `√5` wrong and 0.667 right.
 *
 * An exact form is right only when it IS the key, not when it is near it: a
 * fraction or a mixed number, or, when the key is irrational, a form with a
 * square root over plain numbers. What the student was asked to work out is
 * not an answer to it: `2^3` for 8, `√25` for 5, and `√(4+1)` for √5 are not
 * read. Decimals are not read here either; they keep their own tolerance.
 */
import { normalizeAnswer } from '../../answerEquivalence.mjs';
import { exactConstantValue } from '../../exactConstantValue.mjs';
import { parseNumericAnswer } from './toolMath.mjs';

// Room for the arithmetic of the key and the entry, and for nothing else.
const SAME = 1e-9;
const same = (value, key) => Math.abs(value - key) <= SAME * Math.max(1, Math.abs(key));

// Two numbers with only a space between them are a mixed number or nothing:
// the reader of roots takes the space out, and `1 5/4` would be 15/4.
const NUMBERS_APART = /\d\s+\d/;
const WHOLE_FRACTION = /^[+-]?\d+\s*\/\s*[+-]?\d+$/;
// `\frac{3}{4}`, and `1\frac{1}{4}`, are 3/4 and 1 1/4.
const LATEX_FRACTION = /^([+-]?)(\d+)?\s*\\[dt]?frac\s*\{(\d+)\}\s*\{(\d+)\}$/;
const PLAIN_RADICAND = /^(?:\d+|\\frac\{\d+\}\{\d+\})$/;

// Every fraction a key of these tools can be, to a denominator no student types past.
const LARGEST_DENOMINATOR = 1000;
const isFraction = (key) => {
  for (let denominator = 1; denominator <= LARGEST_DENOMINATOR; denominator += 1) {
    if (same(Math.round(key * denominator) / denominator, key)) return true;
  }
  return false;
};

/** Is this typed text an exact form equal to the key? */
export const exactEntryEquals = (entry, expected) => {
  const key = Number(expected);
  if (typeof entry !== 'string' || !Number.isFinite(key)) return false;
  const typed = entry.trim().replace(/−/g, '-').toLowerCase()
    .replace(LATEX_FRACTION, (match, sign, whole, top, bottom) => `${sign}${whole ? `${whole} ` : ''}${top}/${bottom}`);
  if (WHOLE_FRACTION.test(typed) || NUMBERS_APART.test(typed)) {
    const value = parseNumericAnswer(typed);
    return value !== null && same(value, key);
  }
  const text = normalizeAnswer(typed);
  const radicands = [...text.matchAll(/\\sqrt\{((?:[^{}]|\{[^{}]*\})*)\}/g)].map((match) => match[1]);
  if (text.includes('^') || !radicands.every((radicand) => PLAIN_RADICAND.test(radicand))) return false;
  const read = exactConstantValue(text);
  return Boolean(read?.radical) && same(read.value, key) && !isFraction(key);
};
