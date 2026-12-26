/*
 * ONE NUMBER, HOWEVER IT IS WRITTEN, IN AN ANSWER WITH A POWER (polish row 573).
 *
 * `(.5)^t`, `(50/100)^t` and `(1/2)^t` were refused for the key `(0.5)^t`: no
 * reader works out a power with a letter in it, so its numbers were compared
 * as text. Three rewrites, each naming the same number, made on both sides:
 *
 *   - a decimal without its spare zeros and with its leading one: `.50` is 0.5;
 *   - the opposite of one letter as a power, `e^(-t)`, as the editor's `e^{-t}`,
 *     unless a `/` follows: `e^(-t)/2` keeps the reading it is drawn with (GR04);
 *   - a base that is one number, raised to a power with a letter in it, as a
 *     fraction in lowest terms: (0.5)^t, 0.5^t and (2/4)^t are (1/2)^t.
 *
 * Nothing else moves. `(1+0.05)^t` is a sum and is not worked out, `(0.33)^t`
 * is not (1/3)^t, and `-0.5^t` is still the opposite of 0.5^t. A text with no
 * power is returned as it came, so `Lesson 1.10` is never `Lesson 1.1`.
 */
const NUMBER = '\\d+(?:\\.\\d+)?';
const QUOTIENT = `(${NUMBER})\\s*\\/\\s*(${NUMBER})|\\\\[dt]?frac\\s*(?:\\{\\s*(${NUMBER})\\s*\\}\\s*\\{\\s*(${NUMBER})\\s*\\}|(\\d)\\s*(\\d))`;
const BASE = new RegExp(`(?:(?:\\\\left)?\\(\\s*(-?)\\s*(?:${QUOTIENT}|(${NUMBER}))\\s*(?:\\\\right)?\\)|(?<![\\w.)}\\]])(\\d+\\.\\d+))(?=\\s*\\^)`, 'g');
const COMMAND = /\\[A-Za-z]+/g;
const MAX_DIGITS = 9;

/** Whether the power that starts at `text[at]`, its `^`, holds a letter. */
const powerHoldsLetter = (text, at) => {
  const power = text.slice(at).replace(/^\s*\^\s*/, '');
  if (!/^[({]|^\\left\(/.test(power)) return /^[A-Za-z]/.test(power);
  let depth = 0;
  for (let index = 0; index < power.length; index += 1) {
    if ('({'.includes(power[index])) depth += 1;
    else if (')}'.includes(power[index])) {
      depth -= 1;
      if (depth === 0) return /[A-Za-z]/.test(power.slice(0, index).replace(COMMAND, ''));
    }
  }
  return false;
};

/** `value` as a whole number over a power of ten, or null when it is too long to trust. */
const overTen = (value) => {
  const [whole, places = ''] = value.split('.');
  return whole.length + places.length > MAX_DIGITS ? null : [Number(whole + places), 10 ** places.length];
};
const greatestDivisor = (a, b) => (b ? greatestDivisor(b, a % b) : a);

const asLowestFraction = (sign, top, bottom) => {
  const [over, under] = [overTen(top), overTen(bottom)];
  if (!over || !under || !under[0]) return null;
  const [numerator, denominator] = [over[0] * under[1], over[1] * under[0]];
  const shared = greatestDivisor(numerator, denominator);
  // (-2)^n is not -2^n, and the readers drop the brackets round -2: it stays a fraction.
  return denominator === shared && !sign ? `(${numerator / shared})` : `(${sign}\\frac{${numerator / shared}}{${denominator / shared}})`;
};

/** An answer with a power: its decimals in their shortest spelling, and `^(-t)` as `^{-t}`. */
const decimalsOfPowers = (value) => {
  const text = String(value ?? '');
  if (!text.includes('^')) return text;
  return text
    .replace(/(?<![\d.])\.(?=\d)/g, '0.')
    .replace(/(?<![\d.])(\d+)\.(\d+)(?![\d.])/g, (match, whole, places) => {
      const kept = places.replace(/0+$/, '');
      return kept ? `${whole}.${kept}` : whole;
    })
    .replace(/\^\s*(?:\\left)?\(\s*-\s*([A-Za-z])\s*(?:\\right)?\)(?!\s*\/)/g, '^{-$1}');
};

/** The same, and each number raised to a power with a letter in it as a fraction in lowest terms. */
export const numbersOfPowers = (value) => decimalsOfPowers(value)
  .replace(BASE, (match, sign, a, b, c, d, e, f, single, bare, at, all) => {
    if (!powerHoldsLetter(all, at + match.length)) return match;
    return asLowestFraction(sign || '', a ?? c ?? e ?? single ?? bare, b ?? d ?? f ?? '1') ?? match;
  });
