// f(-x) is a function's value, not f times -x, so it is not -f(x).
//
// The readers of algebra take a letter before a bracket as a product, and most
// of the time it is one: x(x+1), a(b+c), h(2x+h). So nothing about them changes
// here. Each asks one thing more before it says a typed answer is the key: with
// every function's value given a name of its own, are the two still the same?
//
// The KEY says whether a letter is a function. This only ever takes a "same"
// away. It never makes an answer right.

import { sameValue } from './answerEquivalence.mjs';
import { sameEquivalentExpression } from './equivalentExpression.mjs';

// Read whole: the g in log(x) is no function's name, and in xlog(x) it is not either.
const NAME = '(?<![a-zA-Z])(?:(?:arc)?(?:sin|cos|tan|csc|sec|cot)|log|ln|exp|sqrt|cbrt|root|abs|pi)(?![a-zA-Z])|[Ll][Oo][Gg](?=\\s*\\()';
const SPARE_LETTERS = [...'kmnpqrswzbcdjvyalu'];

const plain = (value) => String(value ?? '')
  .replace(/\\(?:left|right)(?![a-zA-Z])/g, '')
  .replace(/\\(?:operatorname|mathrm|mathit|text)\{([a-zA-Z])\}/g, '$1')
  .replace(/(?<!\\)\\[,;:! ]/g, ' ')
  .replace(/⁻¹/g, '^{-1}')
  .replace(/\s*\^\s*\{?\s*\(?\s*-\s*1\s*\)?\s*\}?(?=\s*\()/g, '^{-1}');

const closingBracket = (text, start) => {
  let depth = 0;
  for (let index = start; index < text.length; index += 1) {
    if (text[index] === '(') depth += 1;
    else if (text[index] === ')' && (depth -= 1) === 0) return index;
  }
  return -1;
};

/** Every letter in the text that is not part of a command, with what it is taken of (null when nothing). */
const lettersIn = (text) => {
  const found = [];
  for (const match of text.matchAll(new RegExp(`\\\\[a-zA-Z]+|${NAME}|([a-zA-Z])(\\^\\{-1\\})?(\\s*\\()?`, 'g'))) {
    if (!match[1]) continue;
    const open = match[3] ? match.index + match[0].length - 1 : -1;
    const close = open < 0 ? -1 : closingBracket(text, open);
    found.push({ letter: match[1].toLowerCase(), capital: match[1] !== match[1].toLowerCase(), index: match.index, inverse: Boolean(match[2]), end: close + 1, argument: close < 0 ? null : text.slice(open + 1, close) });
  }
  return found;
};

/*
 * Is the letter a function in this key? f, g and h are when each one in the key
 * is taken of a number, another function or something in x or t; small f and g of anything.
 * Any of them standing alone, h(2x+h), is a quantity. Another letter is a
 * function only as a capital taken of x or t with at most a number before it,
 * P(-t), and only if it stands alone nowhere in the answer either: Q = I(t) may
 * be a product, and P(1+rt) is one.
 */
const isFunctionIn = (letter, key, typed) => {
  const uses = key.filter((entry) => entry.letter === letter);
  if (!uses.length || uses.some((entry) => entry.argument === null)) return false;
  if (/[fgh]/.test(letter)) {
    // hx+2h for h(x+2): the bracket multiplied out, and h alone throughout. A height.
    const used = typed.filter((entry) => entry.letter === letter);
    if (letter !== 'f' && used.length && used.every((entry) => entry.argument === null) && uses.every((entry) => /\S\s*[+-]/.test(entry.argument))) return false;
    return uses.every(({ argument, capital }) => {
      const inside = argument.replace(/\\[a-zA-Z]+/g, '');
      return /[xt]|[fgh]\(/i.test(inside) || !/[a-z]/i.test(inside) || (letter !== 'h' && !capital);
    });
  }
  return [...uses, ...typed.filter((entry) => entry.letter === letter)].every((entry) => entry.capital && /^-?\d*\.?\d*[xt]$/i.test((entry.argument ?? '').replace(/\s/g, '')));
};

/** The same value, in any form: the reader that asks has already judged the form. */
const sameInValue = (left, right) => (
  left === right || sameEquivalentExpression(left, right) || sameValue(left, right, 1e-6, { typed: true })
);

/*
 * What a stand-in is taken of, when the function is of a letter and of a number.
 * Each box reads some and not others, so agreeing with one is enough. It is always
 * a function: they take f(x)\log(x) in either order but not k\log(x). `own` is a
 * letter in neither text, so x f(\sqrt{x}) does not become x k(x), and f(x)^2 is
 * not x f(x). Of a number, f(2)=(x-3)/2 stays a line; a box may take k(2) as 2k,
 * which would make f(2)^2 and 2f(2) one, so it is a number an answer will hardly
 * have. The fractions are for a box that reads e^x-f(x/2) for its fraction alone.
 */
const STAND_INS = [(own) => [own, own], (own) => [own, '97'], () => ['\\frac{x}{97}', '\\frac{1}{97}']];

/**
 * Does `same`, which calls `typed` and `key` the same, still do so with each
 * function's value read as a value? True at once when the key has none.
 */
export const agreesOnFunctionValues = (typed, key, same) => {
  if (typeof key !== 'string' || !/[a-z}\d)]\s*(?:\\left)?\s*\(/i.test(key)) return true;
  const texts = [typed, key].map(plain);
  const [typedLetters, keyLetters] = texts.map(lettersIn);
  const functions = new Set(keyLetters.map((entry) => entry.letter).filter((letter) => isFunctionIn(letter, keyLetters, typedLetters)));
  if (!functions.size) return true;
  // (f+g)(x) for f(x)+g(x): a sum of functions taken of x, which only the product reading knows.
  if (/\([^()]*[a-z]\s*\)\s*\(/i.test(texts[0]) && typedLetters.some((entry) => functions.has(entry.letter) && entry.argument === null)) return true;

  const used = [typedLetters, keyLetters].flat().map((entry) => entry.letter).join('');
  const free = SPARE_LETTERS.filter((letter) => !used.includes(letter));
  const values = [];
  const named = (standIn) => texts.map((text, side) => {
    let out = '';
    let at = 0;
    for (const entry of [typedLetters, keyLetters][side]) {
      if (entry.index < at || !functions.has(entry.letter) || entry.argument === null) continue;
      let value = values.find((known) => known.letter === entry.letter && known.inverse === entry.inverse && sameInValue(entry.argument, known.argument));
      if (!value) {
        value = { ...entry, name: free[values.length] ?? '?' };
        values.push(value);
      }
      out += text.slice(at, entry.index);
      const [ofLetter, ofNumber] = standIn(free[free.length - 1 - values.indexOf(value)] ?? 'x');
      // A name of its own, an inverse still an inverse: f^{-1}(x)=(x-3)/2 has a reader of its own.
      out += `${value.name}${value.inverse ? '^{-1}' : ''}(${/[a-z]/i.test(value.argument.replace(/\\[a-zA-Z]+/g, '')) ? ofLetter : ofNumber})`;
      at = entry.end;
    }
    return out + text.slice(at);
  });
  return STAND_INS.some((standIn) => same(...named(standIn)));
};
