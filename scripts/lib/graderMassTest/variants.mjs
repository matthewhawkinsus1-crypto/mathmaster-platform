/*
 * WHAT A REAL STUDENT TYPES FOR ONE KEY, BY CLASS, FOR THE GRADER MASS TEST.
 *
 *   variantsFor({ key, kind, facts }) -> [{ text, cls, expect, note }]
 *
 * expect:
 *   'right'  the key's value in a spelling a student really types. Built from
 *            the key's exact value (exactNumber.mjs) or by a rewrite that
 *            cannot change the mathematics, and read back before it is kept.
 *   'wrong'  one slip away, and read back as another value.
 *   'open'   the same value in a form whose verdict is a RULE, not a fact:
 *            a fraction not in lowest terms, a division left unworked, a
 *            percent for a decimal, a unit added or left off, the answer
 *            written with its letter (`x = 5` in a number box). The mass test
 *            never calls a verdict on these wrong. It counts what each grader
 *            says and reports where two graders differ.
 *
 * This adds to the spellings the real-item audit and the equivalence sweep
 * already type (scripts/lib/typedAnswerSpellings.mjs, editorTypedSpelling.mjs):
 * those have spaces, a leading +, superscripts, product signs, implicit
 * products, redundant brackets, \frac, relation keys, reordered sums and
 * products and decimals. The classes here are the ones they leave out.
 *
 * kind: 'number' | 'pair' | 'solution' (letter = number) | 'bound' (letter,
 * a relation, number) | 'math' (anything else with letters: an expression or
 * an equation, rewritten as text and read back by the caller's oracle).
 *
 * Pure. Deterministic: no randomness at all.
 */
import { add, approximate, fraction, isWhole, multiply, negate, readNumber, sameFraction, terminatingDecimal } from './exactNumber.mjs';

const THIN = '\u2009';
const NBSP = '\u00A0';
const NARROW = '\u202F';
const ZERO_WIDTH = '\u200B';
const MINUS_FACES = [['\u2212', 'minus sign U+2212'], ['\u2013', 'en dash'], ['\u2014', 'em dash'], ['\u2010', 'hyphen U+2010'], ['\uFF0D', 'full-width minus'], ['\u2011', 'no-break hyphen U+2011'], ['\u2012', 'figure dash U+2012'], ['\uFE63', 'small hyphen-minus U+FE63']];
// Characters that take no room on the screen: a paste or an input method leaves them behind.
const INVISIBLE = [['\u200B', 'zero-width space'], ['\uFEFF', 'byte-order mark'], ['\u200C', 'zero-width non-joiner'], ['\u200D', 'zero-width joiner'], ['\u2060', 'word joiner'], ['\u00AD', 'soft hyphen'], ['\u200E', 'left-to-right mark']];
const abs = (value) => (value.n < 0n ? negate(value) : value);
const fullWidth = (text) => text.replace(/[!-~]/g, (character) => String.fromCharCode(character.charCodeAt(0) + 0xFEE0));
const boldDigits = (text) => text.replace(/\d/g, (digit) => String.fromCodePoint(0x1D7CE + Number(digit)));
const withThousands = (digits) => digits.replace(/\B(?=(\d{3})+(?!\d))/g, ',');

/* ------------------------------------------------------------------ a number */

const fractionText = (value) => `${value.n}/${value.d}`;
const mixedText = (value, scale = 1n) => {
  const positive = abs(value);
  const whole = positive.n / positive.d;
  const rest = positive.n % positive.d;
  if (whole === 0n || rest === 0n) return null;
  return `${value.n < 0n ? '-' : ''}${whole} ${rest * scale}/${positive.d * scale}`;
};

/**
 * Spellings of one exact value. `shape` is how the key itself is written
 * ('whole', 'decimal', 'fraction', 'mixed'), `facts` what the box asks for.
 */
const numberVariants = (value, shape, facts = {}) => {
  const out = [];
  const push = (text, cls, expect = 'right', note = '') => out.push({ text, cls, expect, note });
  const negative = value.n < 0n;
  const positive = abs(value);
  const decimal = terminatingDecimal(value);
  const positiveDecimal = terminatingDecimal(positive);
  const whole = isWhole(value);
  const canonical = shape === 'fraction' || shape === 'mixed' || !decimal ? fractionText(value) : decimal;
  // What the box asks for decides which rewrites are a rule and which a fact.
  const decimalOpen = facts.fractionAsked || facts.formAsked ? 'open' : 'right';
  const fractionOpen = facts.decimalAsked || facts.formAsked ? 'open' : 'right';

  // ---- decimals
  if (decimal && !whole) {
    if (shape !== 'decimal') push(decimal, 'decimal for a fraction', decimalOpen);
    if (/^-?0\./.test(decimal)) push(decimal.replace(/^(-?)0\./, '$1.'), 'decimal with no leading zero', shape === 'decimal' ? 'right' : decimalOpen);
    push(`${decimal}0`, 'trailing zero', shape === 'decimal' ? 'right' : decimalOpen);
    push(`${decimal}00`, 'trailing zeros', shape === 'decimal' ? 'right' : decimalOpen);
  }
  if (whole) {
    push(`${value.n}.0`, 'trailing zero', 'right');
    push(`${value.n}.00`, 'trailing zeros', 'right');
    push(`${value.n}.`, 'trailing decimal point', 'right');
    if (positive.n >= 1n && positive.n <= 9999n) push(`${negative ? '-' : ''}0${positive.n}`, 'leading zero', 'right');
    if (positive.n >= 1000n) {
      push(`${negative ? '-' : ''}${withThousands(positive.n.toString())}`, 'thousands commas', 'right');
      push(`${negative ? '-' : ''}${withThousands(positive.n.toString()).replace(/,/g, ' ')}`, 'thousands spaces', 'open', 'a space is not a separator the platform promises');
      push(`${negative ? '-' : ''}${withThousands(positive.n.toString()).replace(/,/g, '.')}`, 'thousands written with points', 'wrong', 'reads as a decimal');
      push(`${negative ? '-' : ''}${withThousands(positive.n.toString())}.00`, 'thousands commas and cents', 'right');
    }
  } else if (decimal && positive.n / positive.d >= 1000n) {
    const [head, tail] = positiveDecimal.split('.');
    push(`${negative ? '-' : ''}${withThousands(head)}.${tail}`, 'thousands commas', shape === 'decimal' ? 'right' : decimalOpen);
  }

  // ---- fractions
  if (!whole) {
    if (shape !== 'fraction') push(fractionText(value), shape === 'decimal' ? 'fraction for a decimal' : 'improper fraction for a mixed number', shape === 'decimal' ? fractionOpen : 'right');
    for (const scale of [2n, 3n, 10n]) {
      push(`${value.n * scale}/${value.d * scale}`, 'fraction not in lowest terms', facts.simplestAsked || facts.formAsked ? 'open' : shape === 'decimal' ? fractionOpen : 'right', facts.simplestAsked ? 'the box asks for simplest form' : '');
      if (scale === 2n && !facts.simplestAsked) break;
    }
    const mixed = mixedText(value);
    if (mixed && shape !== 'mixed') {
      push(mixed, 'mixed number', facts.improperAsked ? 'open' : shape === 'decimal' ? fractionOpen : 'right');
      push(mixed.replace(' ', THIN), 'mixed number with a thin space', facts.improperAsked ? 'open' : shape === 'decimal' ? fractionOpen : 'right');
      push(mixedText(value, 2n), 'mixed number not in lowest terms', 'open');
      push(mixed.replace(' ', '+').replace(/^-(.*)$/, '-($1)'), 'mixed number written as a sum', 'open', 'arithmetic left unworked');
      push(mixed.replace(' ', ''), 'mixed number with its space lost', 'wrong', `reads as ${mixed.replace(' ', '')}`);
    }
    if (negative) {
      push(`${positive.n}/-${positive.d}`, 'minus sign in the denominator', 'right');
      push(`-(${positive.n}/${positive.d})`, 'minus sign outside brackets', 'right');
      push(`(-${positive.n})/${positive.d}`, 'minus sign in a bracketed numerator', 'right');
      push(`- ${positive.n}/${positive.d}`, 'space after the minus sign', 'right');
      push(`\\frac{-${positive.n}}{${positive.d}}`, 'editor fraction, minus sign in the numerator', 'right');
      push(`-\\frac{${positive.n}}{${positive.d}}`, 'editor fraction, minus sign in front', 'right');
    }
    push(`${negative ? '-' : ''}${positive.n} / ${positive.d}`, 'spaces round the fraction bar', 'right');
    push(`${negative ? '-' : ''}${positive.n}\u2044${positive.d}`, 'fraction slash U+2044', 'open', 'a look-alike the fold does not list');
    push(`${negative ? '-' : ''}${positive.n}\u2215${positive.d}`, 'division slash U+2215', 'open', 'a look-alike the fold does not list');
    push(`${negative ? '-' : ''}${positive.n}\uFF0F${positive.d}`, 'full-width slash', 'right');
    push(`${negative ? '-' : ''}${positive.n}÷${positive.d}`, 'division sign for the fraction bar', 'open', 'a division left unworked');
    push(`${negative ? '-' : ''}${positive.n}:${positive.d}`, 'ratio colon for the fraction bar', 'open');
  } else {
    // A whole number written as a division (the owner's Q928: a rule).
    push(`${value.n * 2n}/2`, 'unworked division that is a whole number', 'open', 'Q928');
    push(`${value.n}/1`, 'whole number over one', 'open', 'Q928');
  }

  // ---- the sign
  if (!negative) push(`+${canonical}`, 'leading plus', 'right');
  if (negative) {
    for (const [face, name] of MINUS_FACES) push(canonical.replace(/^-/, face), name, name === 'em dash' ? 'open' : 'right', name === 'em dash' ? 'an em dash is punctuation' : '');
    push(canonical.replace(/^-/, '- '), 'space after the minus sign', 'right');
    push(`(${canonical})`, 'brackets round a negative number', 'right');
    push(`-(${canonical.slice(1)})`, 'minus sign outside brackets', 'right');
  } else if (whole || decimal) {
    push(`(${canonical})`, 'brackets round the number', 'right');
  }

  // ---- spaces and faces
  push(` ${canonical} `, 'spaces round the answer', 'right');
  push(`${NBSP}${canonical}${NBSP}`, 'no-break spaces round the answer', 'right');
  push(`${THIN}${canonical}${THIN}`, 'thin spaces round the answer', 'right');
  for (const [character, name] of INVISIBLE) push(`${canonical}${character}`, `${name} after the answer`, 'right');
  if (canonical.length > 1) push(`${canonical.slice(0, 1)}${ZERO_WIDTH}${canonical.slice(1)}`, 'zero-width space inside the answer', 'right');
  push(`\t${canonical}`, 'tab before the answer', 'right');
  if (/^-?\d{2,}$/.test(canonical)) push(`${canonical.slice(0, -1)} ${canonical.slice(-1)}`, 'digits split by a space', 'open', 'a space inside a number');
  push(fullWidth(canonical), 'full-width characters', 'right');
  push(boldDigits(canonical), 'mathematical bold digits', 'right');
  push(`${canonical}.`, 'full stop after the answer', /\./.test(canonical) ? 'open' : 'right');
  push(`=${canonical}`, 'equals sign before the answer', 'open');
  if (!/\//.test(canonical)) push(canonical.replace('.', ','), 'decimal comma', /\./.test(canonical) ? 'open' : 'right', 'a comma is not a decimal point here');

  // ---- powers of ten
  if (decimal && !facts.fractionAsked) {
    const magnitude = approximate(positive);
    if (magnitude >= 1000 || (magnitude > 0 && magnitude < 0.01)) {
      const exponent = Math.floor(Math.log10(magnitude));
      const shifted = exponent >= 0 ? multiply(value, fraction(1n, 10n ** BigInt(exponent))) : multiply(value, fraction(10n ** BigInt(-exponent)));
      const mantissa = terminatingDecimal(shifted);
      if (mantissa) {
        push(`${mantissa}e${exponent}`, 'power of ten written with e', 'open');
        push(`${mantissa}*10^${exponent}`, 'scientific notation with *', 'open');
        push(`${mantissa}×10^${exponent}`, 'scientific notation with ×', 'open');
        push(`${mantissa} x 10^${exponent}`, 'scientific notation with the letter x', 'open');
        push(`${mantissa}\\times10^{${exponent}}`, 'scientific notation from the math editor', 'open');
      }
    }
  }

  // ---- percent, money, a unit that nothing asked for
  if (decimal) {
    const hundredfold = terminatingDecimal(multiply(value, fraction(100n)));
    if (hundredfold && !facts.percentKey) push(`${hundredfold}%`, 'percent for the number', 'open');
    push(`$${canonical}`.replace('$-', '-$'), 'currency sign nothing asked for', 'open');
  }

  // ---- one slip away
  const wrong = (candidate, cls, note = '') => push(candidate, cls, 'wrong', note);
  wrong(negative ? canonical.slice(1) : `-${canonical}`, 'sign error');
  const one = fraction(1n);
  wrong(decimal && shape !== 'fraction' && shape !== 'mixed' ? terminatingDecimal(add(value, one)) : fractionText(add(value, one)), 'off by one (up)');
  wrong(decimal && shape !== 'fraction' && shape !== 'mixed' ? terminatingDecimal(add(value, negate(one))) : fractionText(add(value, negate(one))), 'off by one (down)');
  if (decimal && !whole) {
    const places = (decimal.split('.')[1] || '').length;
    const step = fraction(1n, 10n ** BigInt(places));
    wrong(terminatingDecimal(add(value, step)), 'last digit off by one');
  }
  if (decimal) {
    wrong(terminatingDecimal(multiply(value, fraction(10n))), 'decimal point one place right');
    wrong(terminatingDecimal(multiply(value, fraction(1n, 10n))), 'decimal point one place left');
  }
  if (value.n !== 0n && !sameFraction(abs(value), one)) wrong(fractionText(fraction(value.d, value.n)), 'reciprocal');
  const digits = (decimal || '').replace(/^-/, '');
  if (/^\d{2,}$/.test(digits) && digits[0] !== digits[1] && digits[1] !== '0') wrong(`${negative ? '-' : ''}${digits[1]}${digits[0]}${digits.slice(2)}`, 'two digits swapped');
  if (!decimal) {
    // A repeating decimal cut short is another number unless the box rounds.
    const rounded = approximate(value).toFixed(2);
    push(rounded, 'repeating decimal cut to two places', facts.tolerance || facts.roundingAsked ? 'open' : 'wrong');
    push(approximate(value).toFixed(1), 'repeating decimal cut to one place', facts.tolerance || facts.roundingAsked ? 'open' : 'wrong');
  }
  if (facts.percentKey) {
    wrong(`${terminatingDecimal(multiply(value, fraction(100n))) ?? ''}`, 'percent sign dropped', '');
  }
  return out.filter((variant) => variant.text !== null && variant.text !== undefined && variant.text !== 'null');
};

/** How a numeric key is written. */
const shapeOf = (key) => {
  const text = String(key).trim();
  if (/^-?\d+\s+\d+\/\d+$/.test(text)) return 'mixed';
  if (/\//.test(text) || /\\d?frac/.test(text)) return 'fraction';
  if (/\./.test(text)) return 'decimal';
  return 'whole';
};

/* ------------------------------------------------------------------ the kinds */

const SOLUTION = /^\s*([A-Za-z])\s*=\s*([^=<>≤≥]+?)\s*$/;
const BOUND = /^\s*([A-Za-z])\s*(<=|>=|≤|≥|<|>)\s*([^=<>≤≥]+?)\s*$/;
const PAIR = /^\s*\(\s*([^,()]+?)\s*,\s*([^,()]+?)\s*\)\s*$/;

/** The kind the generator can rewrite a key as, and its parts; or null. */
export const readKey = (key) => {
  const text = String(key ?? '').trim();
  if (!text) return null;
  const pair = PAIR.exec(text);
  const number = pair ? null : readNumber(text);
  if (number && !number.unit) return { kind: 'number', value: number, shape: shapeOf(text.replace(/%$/, '')), percent: number.percent };
  if (pair) {
    const x = readNumber(pair[1]);
    const y = readNumber(pair[2]);
    if (x && y && !x.unit && !y.unit && !x.percent && !y.percent) return { kind: 'pair', x, y, xText: pair[1], yText: pair[2] };
  }
  const solution = SOLUTION.exec(text);
  if (solution) {
    const value = readNumber(solution[2]);
    if (value && !value.unit && !value.percent) return { kind: 'solution', letter: solution[1], value, shape: shapeOf(solution[2]) };
  }
  const bound = BOUND.exec(text);
  if (bound) {
    const value = readNumber(bound[3]);
    if (value && !value.unit && !value.percent) return { kind: 'bound', letter: bound[1], relation: bound[2].replace('≤', '<=').replace('≥', '>='), value, shape: shapeOf(bound[3]) };
  }
  if (/[A-Za-zπ√]/.test(text)) return { kind: 'math', text };
  return null;
};

const RELATION_FACES = {
  '<': [['<', 'key']],
  '>': [['>', 'key']],
  '<=': [['<=', 'typed <='], ['≤', '≤ sign'], ['=<', 'typed =<'], ['\\le', 'editor \\le'], ['\\leq', 'editor \\leq'], ['≦', 'look-alike ≦'], ['⩽', 'look-alike ⩽'], ['< =', 'typed < =']],
  '>=': [['>=', 'typed >='], ['≥', '≥ sign'], ['=>', 'typed =>'], ['\\ge', 'editor \\ge'], ['\\geq', 'editor \\geq'], ['≧', 'look-alike ≧'], ['⩾', 'look-alike ⩾'], ['> =', 'typed > =']],
};
const TURNED = { '<': '>', '>': '<', '<=': '>=', '>=': '<=' };
const OTHER_STRICTNESS = { '<': '<=', '>': '>=', '<=': '<', '>=': '>' };
const OPEN_RELATIONS = new Set(['typed =<', 'typed =>', 'look-alike ≦', 'look-alike ⩽', 'look-alike ≧', 'look-alike ⩾', 'typed < =', 'typed > =']);

const numberTextOf = (value, shape) => (shape === 'fraction' || shape === 'mixed' || !terminatingDecimal(value) ? fractionText(value) : terminatingDecimal(value));
/** A short, strong set of spellings of a number used inside a larger answer. */
const innerNumbers = (value, shape, facts) => numberVariants(value, shape, facts)
  .filter((variant) => [
    'decimal for a fraction', 'fraction for a decimal', 'trailing zero', 'fraction not in lowest terms', 'mixed number', 'minus sign U+2212', 'en dash', 'hyphen U+2010', 'zero-width space after the answer',
    'full-width characters', 'thousands commas', 'leading plus', 'space after the minus sign', 'improper fraction for a mixed number', 'unworked division that is a whole number',
    'sign error', 'off by one (up)', 'off by one (down)', 'reciprocal', 'decimal point one place right',
  ].includes(variant.cls));

const mathVariants = (text) => {
  const out = [];
  const push = (candidate, cls, expect = 'right', note = '') => { if (candidate && candidate !== text) out.push({ text: candidate, cls, expect, note }); };
  // Exponents, several ways.
  if (/\^\{?-?\d+\}?/.test(text) || /\^\(-?\d+\)/.test(text)) {
    const plain = text.replace(/\^\{(-?\d+)\}/g, '^$1').replace(/\^\((-?\d+)\)/g, '^$1');
    push(plain.replace(/\^(-?\d+)/g, '^($1)'), 'exponent in brackets');
    push(plain.replace(/\^(-?\d+)/g, '^{$1}'), 'exponent in braces');
    push(plain.replace(/\^(-?\d+)/g, '**$1'), 'exponent typed **', 'open', 'a programming spelling');
    push(plain.replace(/\^(-?\d+)/g, ' ^ $1'), 'spaces round the ^');
    push(plain.replace(/\^(-?\d+)/g, '\uFF3E$1'), 'full-width ^');
    if (/([a-z])\^2(?!\d)/.test(plain)) push(plain.replace(/([a-z])\^2(?!\d)/, '$1*$1'), 'square written as a product', 'open', 'a form rule may apply');
    if (/([a-z])\^2(?!\d)/.test(plain)) push(plain.replace(/([a-z])\^2(?!\d)/, '$12'), 'the ^ left out', 'wrong');
  }
  // Roots, several ways.
  const root = /√\(?(\d+|[a-z])\)?|\\sqrt\{(\d+|[a-z])\}|sqrt\((\d+|[a-z])\)/.exec(text);
  if (root) {
    const body = root[1] || root[2] || root[3];
    const put = (spelling) => `${text.slice(0, root.index)}${spelling}${text.slice(root.index + root[0].length)}`;
    push(put(`√${body}`), 'root sign with no brackets');
    push(put(`√(${body})`), 'root sign with brackets');
    push(put(`sqrt(${body})`), 'root typed sqrt()');
    push(put(`\\sqrt{${body}}`), 'root from the math editor');
    push(put(`sqrt ${body}`), 'root typed sqrt with a space', 'open');
    push(put(`(${body})^(1/2)`), 'root as the power 1/2', 'open', 'a form rule may apply');
    push(put(`${/[\dA-Za-z)]$/.test(text.slice(0, root.index)) ? '*' : ''}${body}^0.5`), 'root as the power 0.5', 'open', 'a form rule may apply');
    push(put(`rad(${body})`), 'root typed rad()', 'open');
    push(put(`\u221B${body}`), 'cube root sign for a square root', 'wrong');
  }
  // Pi, several ways.
  if (/π|\\pi|(?<![a-z])pi(?![a-z])/.test(text)) {
    const bare = text.replace(/\\pi\s?|(?<![a-z])pi(?![a-z])/g, 'π');
    push(bare.replace(/π/g, 'pi'), 'pi typed as a word');
    push(bare.replace(/π/g, '\\pi'), 'pi from the math editor');
    push(bare.replace(/(\d)π/g, '$1*π'), 'pi with a product sign');
    push(bare.replace(/(\d)π/g, '$1 π'), 'pi after a space');
    push(bare.replace(/(\d+)π/g, 'π$1'), 'pi before its number', 'open');
    push(bare.replace(/π/g, 'Π'), 'capital pi', 'open');
    push(bare.replace(/π/g, '𝜋'), 'mathematical italic pi', 'right');
    push(bare.replace(/π/g, '3.14'), 'pi replaced by 3.14', 'wrong');
  }
  // Faces.
  if (/-/.test(text)) for (const [face, name] of MINUS_FACES) push(text.replace(/-/g, face), name, name === 'em dash' ? 'open' : 'right');
  push(text.replace(/(<=|>=|!=|[+=<>-])/g, `${THIN}$1${THIN}`), 'thin spaces round the signs');
  push(text.replace(/(<=|>=|!=|[+=<>-])/g, `${NBSP}$1${NBSP}`), 'no-break spaces round the signs');
  push(text.replace(/(<=|>=|!=|[+=<>-])/g, `${NARROW}$1${NARROW}`), 'narrow no-break spaces round the signs');
  for (const [character, name] of INVISIBLE) push(`${text}${character}`, `${name} after the answer`);
  push(`${text.slice(0, 1)}${ZERO_WIDTH}${text.slice(1)}`, 'zero-width space inside the answer');
  push(text.replace(/(<=|>=|!=|[+=<>-])/g, ' $1 ').replace(/ {2,}/g, ' ').trim(), 'spaces round every sign');
  if (!/\\/.test(text)) push(fullWidth(text), 'full-width characters');
  if (/[a-z]/.test(text) && !/[a-z]{2}/.test(text)) {
    push(text.replace(/[a-z]/g, (letter) => String.fromCodePoint(0x1D44E + letter.charCodeAt(0) - 97).replace('\u{1D455}', 'ℎ')), 'mathematical italic letters');
    push(text.replace(/x/g, '\u0445').replace(/y/g, '\u0443').replace(/a/g, '\u0430'), 'Cyrillic look-alike letters', 'open', 'not on the fold list');
    push(text.replace(/x/g, '×'), 'the × sign for the letter x', 'open', 'not on the fold list');
    push(text.replace(/[a-z]/g, (letter) => letter.toUpperCase()), 'capital letters', 'open', 'the capitals rule');
  }
  // An equation read from the other side.
  const sides = text.split('=');
  if (sides.length === 2 && !/[<>≤≥]/.test(text) && sides[0].trim() && sides[1].trim()) {
    push(`${sides[1].trim()} = ${sides[0].trim()}`, 'sides of the equation swapped', 'open', 'right unless the box asks for a form');
  }
  // A coefficient of one, a product with the number last.
  if (/(^|[+\-=(\s])([a-z])(?![a-z(^])/.test(text)) push(text.replace(/(^|[+\-=(\s])([a-z])(?![a-z(^])/, '$11$2'), 'coefficient of one written', 'open', 'a form rule may apply');
  const term = /^(-?\d+)([a-z])$/.exec(text);
  if (term) {
    push(`${term[2]}${term[1].replace('-', '')}`.replace(/^/, term[1].startsWith('-') ? '-' : ''), 'number after the letter', 'open', 'x2 is not a usual spelling');
    push(`${term[2]}*${term[1]}`.replace('*-', '*(-').replace(/\(-(\d+)$/, '(-$1)'), 'letter times number', 'right');
  }
  const quotient = /^(-?)(\d*)([a-z])\/(\d+)$/.exec(text);
  if (quotient) {
    const [, sign, top, letter, bottom] = quotient;
    push(`${sign}(${top || 1}/${bottom})${letter}`, 'quotient written as a fraction times the letter', 'open', 'a form rule may apply');
    push(`${sign}${top}${letter}÷${bottom}`, 'division sign for the fraction bar', 'open');
    push(`${sign}\\frac{${top}${letter}}{${bottom}}`, 'editor fraction');
  }
  return out;
};

/**
 * Every variant for one key. `facts`: fractionAsked, decimalAsked,
 * simplestAsked, improperAsked, formAsked, roundingAsked, tolerance.
 */
export const variantsFor = ({ key, facts = {} }) => {
  const read = readKey(key);
  if (!read) return { kind: null, variants: [] };
  const seen = new Set([String(key)]);
  const variants = [];
  const keep = (variant) => {
    if (typeof variant.text !== 'string' || seen.has(variant.text)) return;
    seen.add(variant.text);
    variants.push(variant);
  };

  if (read.kind === 'number') {
    const localFacts = { ...facts, percentKey: read.percent };
    if (read.percent) {
      // A key written as a percent: the number of percent is what is typed.
      const shown = multiply(read.value, fraction(100n));
      for (const variant of numberVariants(shown, shapeOf(String(key).replace(/%$/, '')), localFacts)) {
        if (/percent|currency|power of ten|scientific/.test(variant.cls)) continue;
        keep({ ...variant, text: `${variant.text}%`, cls: `${variant.cls}, with %` });
      }
      const decimal = terminatingDecimal(read.value);
      keep({ text: `${terminatingDecimal(shown)} %`, cls: 'space before the percent sign', expect: 'right', note: '' });
      keep({ text: `${terminatingDecimal(shown)} percent`, cls: 'the word percent', expect: 'open', note: '' });
      if (decimal) keep({ text: decimal, cls: 'decimal for a percent', expect: 'open', note: '' });
      keep({ text: terminatingDecimal(shown), cls: 'percent sign dropped', expect: 'open', note: 'the box may show its own % sign' });
    } else {
      numberVariants(read.value, read.shape, localFacts).forEach(keep);
      keep({ text: `x = ${numberTextOf(read.value, read.shape)}`, cls: 'the answer written with a letter', expect: 'open', note: '' });
    }
  } else if (read.kind === 'pair') {
    const xText = numberTextOf(read.x, shapeOf(read.xText));
    const yText = numberTextOf(read.y, shapeOf(read.yText));
    const pair = (x, y) => `(${x}, ${y})`;
    for (const variant of innerNumbers(read.x, shapeOf(read.xText), facts)) keep({ ...variant, text: pair(variant.text, yText), cls: `first coordinate: ${variant.cls}` });
    for (const variant of innerNumbers(read.y, shapeOf(read.yText), facts)) keep({ ...variant, text: pair(xText, variant.text), cls: `second coordinate: ${variant.cls}` });
    keep({ text: `(${xText},${yText})`, cls: 'pair with no space', expect: 'right', note: '' });
    keep({ text: `( ${xText} , ${yText} )`, cls: 'pair with wide spaces', expect: 'right', note: '' });
    keep({ text: `(${xText},${THIN}${yText})`, cls: 'pair with a thin space', expect: 'right', note: '' });
    keep({ text: `(${xText},${NBSP}${yText})`, cls: 'pair with a no-break space', expect: 'right', note: '' });
    keep({ text: fullWidth(`(${xText},${yText})`), cls: 'full-width characters', expect: 'right', note: '' });
    keep({ text: `\\left(${xText},${yText}\\right)`, cls: 'pair from the math editor', expect: 'right', note: '' });
    keep({ text: `${xText}, ${yText}`, cls: 'pair with no brackets', expect: 'open', note: '' });
    keep({ text: `[${xText}, ${yText}]`, cls: 'pair in square brackets', expect: 'open', note: '' });
    keep({ text: `{${xText}, ${yText}}`, cls: 'pair in braces', expect: 'open', note: '' });
    keep({ text: `(${xText}; ${yText})`, cls: 'pair with a semicolon', expect: 'open', note: '' });
    keep({ text: `(${xText} ${yText})`, cls: 'pair with no comma', expect: 'open', note: '' });
    keep({ text: `x = ${xText}, y = ${yText}`, cls: 'pair written as two equations', expect: 'open', note: '' });
    keep({ text: `(x, y) = (${xText}, ${yText})`, cls: 'pair written with (x, y) =', expect: 'open', note: '' });
    keep({ text: `(${xText}, ${yText}).`, cls: 'full stop after the answer', expect: 'right', note: '' });
    if (!sameFraction(read.x, read.y)) keep({ text: pair(yText, xText), cls: 'coordinates swapped', expect: 'wrong', note: '' });
    keep({ text: pair(xText, xText), cls: 'first coordinate twice', expect: sameFraction(read.x, read.y) ? 'right' : 'wrong', note: '' });
  } else if (read.kind === 'solution') {
    const { letter, value, shape } = read;
    const canonical = numberTextOf(value, shape);
    for (const variant of innerNumbers(value, shape, facts)) keep({ ...variant, text: `${letter} = ${variant.text}` });
    keep({ text: `${letter}=${canonical}`, cls: 'no spaces', expect: 'right', note: '' });
    keep({ text: `${letter}${THIN}=${THIN}${canonical}`, cls: 'thin spaces round the signs', expect: 'right', note: '' });
    keep({ text: `${canonical} = ${letter}`, cls: 'sides of the equation swapped', expect: 'open', note: 'right unless the box asks for a form' });
    keep({ text: canonical, cls: 'the number without its letter', expect: 'open', note: '' });
    keep({ text: `${letter.toUpperCase()} = ${canonical}`, cls: 'capital letters', expect: 'open', note: 'the capitals rule' });
    keep({ text: fullWidth(`${letter}=${canonical}`), cls: 'full-width characters', expect: 'right', note: '' });
    keep({ text: `${letter} = ${canonical}.`, cls: 'full stop after the answer', expect: /\./.test(canonical) ? 'open' : 'right', note: '' });
    keep({ text: `${letter} == ${canonical}`, cls: 'two equals signs', expect: 'open', note: '' });
    keep({ text: `${letter}: ${canonical}`, cls: 'colon for the equals sign', expect: 'open', note: '' });
    keep({ text: `2${letter} = ${numberTextOf(multiply(value, fraction(2n)), shape)}`, cls: 'equation not solved', expect: 'open', note: 'the same solution, not in solved form' });
    keep({ text: `${letter === 'y' ? 'x' : 'y'} = ${canonical}`, cls: 'another letter', expect: 'wrong', note: '' });
  } else if (read.kind === 'bound') {
    const { letter, relation, value, shape } = read;
    const canonical = numberTextOf(value, shape);
    for (const [face, name] of RELATION_FACES[relation]) {
      keep({ text: `${letter} ${face} ${canonical}`, cls: name === 'key' ? 'spaces round the sign' : name, expect: OPEN_RELATIONS.has(name) ? 'open' : 'right', note: '' });
      keep({ text: `${letter}${face}${canonical}`, cls: `${name === 'key' ? 'sign' : name}, no spaces`, expect: OPEN_RELATIONS.has(name) ? 'open' : 'right', note: '' });
    }
    for (const [face, name] of RELATION_FACES[TURNED[relation]]) {
      if (OPEN_RELATIONS.has(name) || /editor/.test(name)) continue;
      keep({ text: `${canonical} ${face} ${letter}`, cls: `read from the other side (${name === 'key' ? 'sign' : name})`, expect: 'right', note: '' });
    }
    for (const variant of innerNumbers(value, shape, facts)) keep({ ...variant, text: `${letter} ${relation} ${variant.text}` });
    keep({ text: fullWidth(`${letter}${relation}${canonical}`), cls: 'full-width characters', expect: 'right', note: '' });
    keep({ text: `${letter}${THIN}${relation}${THIN}${canonical}`, cls: 'thin spaces round the signs', expect: 'right', note: '' });
    keep({ text: `${letter.toUpperCase()} ${relation} ${canonical}`, cls: 'capital letters', expect: 'open', note: 'the capitals rule' });
    keep({ text: `${letter} ${TURNED[relation]} ${canonical}`, cls: 'wrong direction', expect: 'wrong', note: '' });
    keep({ text: `${canonical} ${relation} ${letter}`, cls: 'sides swapped and the sign not turned', expect: 'wrong', note: '' });
    keep({ text: `${letter} ${OTHER_STRICTNESS[relation]} ${canonical}`, cls: 'strict and not strict swapped', expect: 'wrong', note: '' });
    keep({ text: `${letter} = ${canonical}`, cls: 'equals sign for the inequality', expect: 'wrong', note: '' });
    keep({ text: canonical, cls: 'the number without its letter and sign', expect: 'wrong', note: '' });
    keep({ text: `2${letter} ${relation} ${numberTextOf(multiply(value, fraction(2n)), shape)}`, cls: 'inequality not solved', expect: 'open', note: 'the owner: solved form is required' });
    keep({ text: `-${letter} ${TURNED[relation]} ${numberTextOf(negate(value), shape)}`, cls: 'inequality not solved (negative letter)', expect: 'open', note: 'the owner: solved form is required' });
  } else {
    mathVariants(read.text).forEach(keep);
  }
  return { kind: read.kind, variants };
};

/** The second pass: read a variant of a numeric kind back, exactly. 'same' | 'different' | 'unread'. */
export const readBack = (key, text) => {
  const read = readKey(key);
  if (!read) return 'unread';
  if (read.kind === 'number') {
    const typed = readNumber(text);
    if (!typed) return 'unread';
    return sameFraction(typed, read.value) ? 'same' : 'different';
  }
  if (read.kind === 'pair') {
    const typed = readKey(text.replace(/\\left|\\right/g, '').replace(/[.]\s*$/, (dot) => (/\)\.\s*$/.test(text) ? '' : dot)));
    if (!typed || typed.kind !== 'pair') return 'unread';
    return sameFraction(typed.x, read.x) && sameFraction(typed.y, read.y) ? 'same' : 'different';
  }
  return 'unread';
};
