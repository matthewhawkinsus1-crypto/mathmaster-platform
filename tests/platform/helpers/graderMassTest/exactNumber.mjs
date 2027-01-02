/*
 * AN EXACT READING OF A TYPED NUMBER, FOR THE GRADER MASS TEST.
 *
 * The mass test (tests/platform/helpers/graderMassTest/cli.mjs) types thousands of spellings
 * of each key and asks every grader for a verdict. Whether a spelling IS the
 * key's value cannot be asked of a grader, so it is read here: with BigInt
 * fractions, nothing of the platform's answer layer and no floating point.
 *
 *   readNumber(text) -> { n, d, percent, unit } | null
 *
 * n/d is in lowest terms with d > 0. It reads what the variant generator
 * writes and nothing cleverer: an optional sign in any face, digits with
 * thousands commas, a decimal, a fraction (a/b, \frac{a}{b}), a mixed number
 * (a b/c, a\frac{b}{c}), a power of ten (1.2e3, 1.2*10^3), a percent sign,
 * a leading currency sign or a trailing unit word. Anything else is null,
 * and the generator then drops the variant instead of guessing.
 *
 * Pure.
 */

const gcd = (a, b) => { let x = a < 0n ? -a : a; let y = b < 0n ? -b : b; while (y) [x, y] = [y, x % y]; return x; };

export const fraction = (n, d = 1n) => {
  if (d === 0n) return null;
  const sign = d < 0n ? -1n : 1n;
  const g = gcd(n, d) || 1n;
  return { n: (sign * n) / g, d: (sign * d) / g };
};
export const sameFraction = (a, b) => Boolean(a && b) && a.n === b.n && a.d === b.d;
export const add = (a, b) => fraction(a.n * b.d + b.n * a.d, a.d * b.d);
export const multiply = (a, b) => fraction(a.n * b.n, a.d * b.d);
export const negate = (a) => ({ n: -a.n, d: a.d });
export const isWhole = (a) => a.d === 1n;
/** A fraction as a number, for tolerances only. */
export const approximate = (a) => Number(a.n) / Number(a.d);
/** Whether n/d ends as a decimal, and that decimal's text (no sign handling surprises). */
export const terminatingDecimal = (a) => {
  let d = a.d;
  let places = 0;
  for (const prime of [2n, 5n]) while (d % prime === 0n) d /= prime;
  if (d !== 1n) return null;
  let scaled = a.n < 0n ? -a.n : a.n;
  let denominator = a.d;
  while (denominator !== 1n) {
    scaled *= 10n;
    const g = gcd(scaled, denominator);
    scaled /= g; denominator /= g;
    places += 1;
    if (places > 40) return null;
  }
  const digits = scaled.toString().padStart(places + 1, '0');
  const text = places ? `${digits.slice(0, -places)}.${digits.slice(-places)}` : digits;
  return `${a.n < 0n ? '-' : ''}${text}`;
};

const MINUS = /[\u2212\u2013\u2014\u2010\u2011\u2012\uFE63\uFF0D]/g;
const INVISIBLE = /[\u200B\u200C\u200D\u200E\u2060\u00AD\uFEFF]/g;
const SPACE = /[\u00A0\u2000-\u200B\u202F\u205F\u3000\uFEFF\t]/g;
const FULL_WIDTH = /[\uFF01-\uFF5E]/g;

const plainFaces = (text) => String(text)
  .replace(FULL_WIDTH, (character) => String.fromCharCode(character.charCodeAt(0) - 0xFEE0))
  .replace(/[\u{1D7CE}-\u{1D7FF}]/gu, (character) => String((character.codePointAt(0) - 0x1D7CE) % 10))
  .replace(INVISIBLE, '')
  .replace(MINUS, '-')
  .replace(SPACE, ' ')
  .replace(/[\u2044\u2215]/g, '/');

const decimalOf = (digits) => {
  const match = /^(\d*)(?:\.(\d*))?$/.exec(digits);
  if (!match || (!match[1] && !match[2])) return null;
  const places = (match[2] || '').length;
  return fraction(BigInt(`${match[1] || '0'}${match[2] || ''}`), 10n ** BigInt(places));
};

const unsigned = (source) => {
  let text = source.trim();
  // 1,200 and 1,200.50: commas only between groups of three.
  if (/^\d{1,3}(,\d{3})+(\.\d*)?$/.test(text)) text = text.replace(/,/g, '');
  const simple = decimalOf(text);
  if (simple) return simple;
  let match = /^(\d+(?:\.\d+)?)\s*(?:e|E)\s*([+-]?\d+)$/.exec(text) || /^(\d+(?:\.\d+)?)\s*(?:\*|×|·|\\times|\\cdot|x)\s*10\s*\^\s*\{?\(?\s*([+-]?\d+)\s*\)?\}?$/.exec(text);
  if (match) {
    const base = decimalOf(match[1]);
    const power = BigInt(match[2]);
    if (power > 60n || power < -60n) return null;
    return power >= 0n ? multiply(base, fraction(10n ** power)) : multiply(base, fraction(1n, 10n ** -power));
  }
  match = /^(\d+)\s*\/\s*(\d+)$/.exec(text) || /^\\d?frac\s*\{\s*(\d+)\s*\}\s*\{\s*(\d+)\s*\}$/.exec(text);
  if (match) return fraction(BigInt(match[1]), BigInt(match[2]));
  match = /^(\d+)\s+(\d+)\s*\/\s*(\d+)$/.exec(text) || /^(\d+)\s*\\d?frac\s*\{\s*(\d+)\s*\}\s*\{\s*(\d+)\s*\}$/.exec(text);
  if (match) {
    const part = fraction(BigInt(match[2]), BigInt(match[3]));
    return part && add(fraction(BigInt(match[1])), part);
  }
  return null;
};

/** The value of a typed number, or null when this reader does not read it. */
export const readNumber = (input) => {
  let text = plainFaces(input).trim().replace(/\.$/, (dot, at, whole) => (/\d\.$/.test(whole) && !/\.\d*\.$/.test(whole) ? '' : dot));
  let unit = null;
  let percent = false;
  const currency = /^([+-]?)\s*\$\s*/.exec(text);
  if (currency) { unit = '$'; text = `${currency[1]}${text.slice(currency[0].length)}`; }
  if (/%$/.test(text)) { percent = true; text = text.slice(0, -1).trim(); }
  const degrees = /\s*(°|deg|degrees)$/.exec(text);
  if (degrees) { unit = '°'; text = text.slice(0, degrees.index); }
  const word = /^([^A-Za-z]*\d[^A-Za-z]*?)\s*([A-Za-z]{1,12}(?:\^?[23]|[²³])?)$/.exec(text);
  if (word && !/[eE]$/.test(word[2]) && !/^x$/.test(word[2])) { unit = word[2]; text = word[1].trim(); }
  let sign = 1n;
  const wrapped = /^\(\s*(.*)\s*\)$/.exec(text);
  if (wrapped && !/[()]/.test(wrapped[1])) text = wrapped[1];
  const signed = /^([+-])\s*(.*)$/.exec(text);
  if (signed) { if (signed[1] === '-') sign = -1n; text = signed[2]; }
  const inner = /^\(\s*(.*)\s*\)$/.exec(text);
  if (inner && !/[()]/.test(inner[1])) text = inner[1];
  // A sign inside a fraction: 3/-4, (-3)/4, \frac{-3}{4}.
  let value = unsigned(text);
  if (!value) {
    const parts = /^\(?\s*([+-]?)\s*(\d+)\s*\)?\s*\/\s*\(?\s*([+-]?)\s*(\d+)\s*\)?$/.exec(text) || /^\\d?frac\s*\{\s*([+-]?)\s*(\d+)\s*\}\s*\{\s*([+-]?)\s*(\d+)\s*\}$/.exec(text);
    if (parts) {
      value = fraction(BigInt(parts[2]), BigInt(parts[4]));
      if (value && (parts[1] === '-') !== (parts[3] === '-')) value = negate(value);
    }
  }
  if (!value) return null;
  if (sign < 0n) value = negate(value);
  if (percent) value = multiply(value, fraction(1n, 100n));
  return { ...value, percent, unit };
};
