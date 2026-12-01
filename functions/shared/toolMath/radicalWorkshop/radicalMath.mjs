/*
 * THE RADICAL WORKSHOP'S EXACT MODEL — radicals and rational exponents as one
 * thing (docs/platform/RADICAL_EXPRESSIONS_TOOL.md §4).
 *
 * A monomial is a sign times a product of primes and variables, each raised to
 * a RATIONAL exponent:
 *
 *   72x⁵   = 2³ · 3² · x⁵
 *   6√2    = 2^(3/2) · 3
 *   x√x    = x^(3/2)  =  x^1.5  =  x^(3/2)
 *
 * so two answers are equal exactly when their maps are identical. Equality
 * never depends on how the answer was written (factor order, ·, ×, *, a space,
 * superscripts, |x| or abs(x)) and never on rounding. Absolute values are kept
 * per variable BESIDE the map: on the real line √(x²) is |x|, which the map
 * alone (x^1) cannot say. So is each variable's UNBARRED exponent (`plain`):
 * x·|x²| has the value map of |x³| but the sign of x, and only the unbarred
 * part decides whether a factor can be negative.
 *
 * Pure: no mathjs, no floats in a verdict, no clock. Integers are capped
 * (MAX_INTEGER) so factoring a hostile number stays bounded on the server.
 * Imported by the shared grader (serverGrading/tools/radicalWorkshop.mjs), the
 * tool, the schema validator and the V5 compiler.
 */

export const MAX_INTEGER = 1e10;
export const MAX_TEXT = 60;
export const MAX_EXPONENT = 99;
// Slice 1: simplifying takes square and cube roots; a conversion reads any
// index from 2 to 6 (its slots are numbers, its words need no root name).
export const SLICE_INDICES = Object.freeze([2, 3]);
export const CONVERSION_INDICES = Object.freeze([2, 3, 4, 5, 6]);

/* ---------------------------------------------------------------- rationals */

const gcd = (a, b) => {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y) [x, y] = [y, x % y];
  return x || 1;
};
export const rational = (n, d = 1) => {
  if (d === 0) return null;
  const sign = d < 0 ? -1 : 1;
  const g = gcd(n, d);
  return [sign * n / g, sign * d / g];
};
const addR = (a, b) => rational(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
const mulR = (a, b) => rational(a[0] * b[0], a[1] * b[1]);
const isZeroR = (a) => a[0] === 0;
const isWholeR = (a) => a[1] === 1;
const rText = (a) => (a[1] === 1 ? String(a[0]) : `${a[0]}/${a[1]}`);

/* ----------------------------------------------------------------- integers */

/** The prime factorization of a positive safe integer: { p: exponent }. */
export const primeFactors = (value) => {
  let n = Math.abs(Math.trunc(value));
  const factors = {};
  if (n < 2) return factors;
  for (let p = 2; p * p <= n; p += p === 2 ? 1 : 2) {
    while (n % p === 0) {
      factors[p] = (factors[p] || 0) + 1;
      n /= p;
    }
  }
  if (n > 1) factors[n] = (factors[n] || 0) + 1;
  return factors;
};

/* ---------------------------------------------------------------- monomials */

// { sign: -1 | 0 | 1, primes: { p: [n, d] }, vars: { x: [n, d] }, abs: [letters], plain: { x: [n, d] } }
// `vars` is each variable's whole exponent (the value); `plain` is the part of
// it written outside absolute-value bars (the sign); `abs` lists the
// variables with a barred part.
const ZERO = Object.freeze({ sign: 0, primes: {}, vars: {}, abs: [], plain: {} });
export const ONE = Object.freeze({ sign: 1, primes: {}, vars: {}, abs: [], plain: {} });

const clean = (map) => Object.fromEntries(Object.entries(map).filter(([, r]) => !isZeroR(r)));

export const fromInteger = (value) => {
  if (value === 0) return ZERO;
  const primes = Object.fromEntries(Object.entries(primeFactors(value)).map(([p, e]) => [p, [e, 1]]));
  return { sign: value < 0 ? -1 : 1, primes, vars: {}, abs: [], plain: {} };
};
const fromVariable = (letter) => ({ sign: 1, primes: {}, vars: { [letter]: [1, 1] }, abs: [], plain: { [letter]: [1, 1] } });
const plainOf = (m) => m?.plain || {};

const mergeMaps = (a, b) => {
  const out = { ...a };
  Object.entries(b).forEach(([key, r]) => { out[key] = out[key] ? addR(out[key], r) : r; });
  return clean(out);
};
export const multiply = (a, b) => {
  if (!a || !b) return null;
  if (a.sign === 0 || b.sign === 0) return ZERO;
  return {
    sign: a.sign * b.sign,
    primes: mergeMaps(a.primes, b.primes),
    vars: mergeMaps(a.vars, b.vars),
    abs: [...new Set([...a.abs, ...b.abs])].sort(),
    plain: mergeMaps(plainOf(a), plainOf(b)),
  };
};

/**
 * `m` raised to the rational power r. A negative base is real only for an
 * odd denominator; otherwise the result is null (not a real number).
 */
export const raise = (m, r) => {
  if (!m || !r) return null;
  if (m.sign === 0) return r[0] > 0 ? ZERO : null;
  let sign = 1;
  if (m.sign < 0) {
    if (r[1] % 2 === 0) return null;
    sign = Math.abs(r[0]) % 2 === 1 ? -1 : 1;
  }
  const scale = (map) => clean(Object.fromEntries(Object.entries(map).map(([key, e]) => [key, mulR(e, r)])));
  return { sign, primes: scale(m.primes), vars: scale(m.vars), abs: [...m.abs], plain: scale(plainOf(m)) };
};

const withAbs = (m) => (m.sign === 0 ? m : { ...m, sign: 1, abs: [...new Set([...m.abs, ...Object.keys(m.vars)])].sort(), plain: {} });

/**
 * The variables that make a monomial's sign depend on theirs: an odd whole
 * unbarred exponent (x, x³, x·|x²|), or one that is not whole.
 */
export const signedVariables = (m) => Object.entries(plainOf(m))
  .filter(([, e]) => !isWholeR(e) || Math.abs(e[0]) % 2 === 1)
  .map(([letter]) => letter)
  .sort();

/** A canonical key for the VALUE, ignoring absolute-value bars. */
export const valueKey = (m) => {
  if (!m) return 'unreadable';
  if (m.sign === 0) return '0';
  const part = (map) => Object.keys(map).sort((a, b) => (Number(a) - Number(b)) || a.localeCompare(b)).map((key) => `${key}^${rText(map[key])}`).join(',');
  return `${m.sign}|${part(m.primes)}|${part(m.vars)}`;
};
export const sameValue = (a, b) => Boolean(a && b) && valueKey(a) === valueKey(b);

/** The integer part of a monomial with whole non-negative prime exponents. */
export const integerOf = (m) => {
  if (!m) return null;
  if (m.sign === 0) return 0;
  let value = 1;
  for (const [p, e] of Object.entries(m.primes)) {
    if (!isWholeR(e) || e[0] < 0) return null;
    value *= Number(p) ** e[0];
    if (value > MAX_INTEGER) return null;
  }
  return m.sign * value;
};
export const numericPart = (m) => (m ? { sign: m.sign, primes: m.primes, vars: {}, abs: [], plain: {} } : null);
export const variablePart = (m, letter) => (m && m.vars[letter] ? { sign: 1, primes: {}, vars: { [letter]: m.vars[letter] }, abs: [], plain: {} } : ONE);
export const variablesOf = (...monomials) => [...new Set(monomials.filter(Boolean).flatMap((m) => Object.keys(m.vars)))].sort();

/** Every exponent a whole number ≥ 0 (a monomial a slot may hold). */
export const hasWholeExponents = (m) => Boolean(m) && [...Object.values(m.primes), ...Object.values(m.vars)].every((e) => isWholeR(e) && e[0] >= 0);

/* ------------------------------------------------------------------ reading */

const SUPERSCRIPTS = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-' };

const normalizeText = (text) => String(text)
  .replace(/\\left|\\right/g, '')
  .replace(/\\lvert|\\rvert|\\vert|\\mid/g, '|')
  .replace(/\\cdot|\\times|\\ast/g, '*')
  .replace(/\\,|\\;|\\!|~/g, ' ')
  .replace(/[{]/g, '(')
  .replace(/[}]/g, ')')
  .replace(/[−–—﹣－]/g, '-')
  .replace(/[·×⋅∙•]/g, '*')
  .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, (run) => `^(${[...run].map((ch) => SUPERSCRIPTS[ch]).join('')})`);

const tokenize = (text) => {
  const tokens = [];
  let i = 0;
  while (i < text.length) {
    const ch = text[i];
    if (/\s/.test(ch)) { i += 1; tokens.push({ t: 'space' }); continue; }
    if (/[0-9.]/.test(ch)) {
      let j = i;
      while (j < text.length && /[0-9.]/.test(text[j])) j += 1;
      tokens.push({ t: 'num', v: text.slice(i, j) });
      i = j;
      continue;
    }
    if (text.startsWith('abs', i) && text[i + 3] === '(') { tokens.push({ t: 'abs' }); i += 3; continue; }
    if (/[A-Za-z]/.test(ch)) { tokens.push({ t: 'var', v: ch }); i += 1; continue; }
    if ('^()|*/+-'.includes(ch)) { tokens.push({ t: ch }); i += 1; continue; }
    return null;
  }
  // A space only separates; two numbers side by side ("2 3") are not a product
  // anyone writes on purpose, so they stay unreadable.
  const out = [];
  tokens.forEach((token, index) => {
    if (token.t !== 'space') { out.push(token); return; }
    const before = out[out.length - 1];
    let after = tokens[index + 1];
    for (let k = index + 1; after && after.t === 'space'; k += 1) after = tokens[k + 1];
    if (before?.t === 'num' && after?.t === 'num') out.push({ t: 'bad' });
  });
  return out;
};

class Unreadable extends Error {
  constructor(reason) { super(reason); this.reason = reason; }
}

const decimalRational = (text) => {
  if (!/^(\d+(\.\d*)?|\.\d+)$/.test(text)) throw new Unreadable('unreadable');
  const [whole, frac = ''] = text.split('.');
  if (frac.length > 6) throw new Unreadable('unreadable');
  const den = 10 ** frac.length;
  const num = Number(`${whole || '0'}${frac}`);
  if (!Number.isSafeInteger(num) || num > MAX_INTEGER) throw new Unreadable('tooLarge');
  return rational(num, den);
};

const parseTokens = (tokens) => {
  let at = 0;
  const peek = () => tokens[at];
  const take = (type) => {
    if (peek()?.t !== type) throw new Unreadable('unreadable');
    at += 1;
    return tokens[at - 1];
  };

  const exponent = () => {
    const token = peek();
    if (token?.t === '(') {
      take('(');
      let sign = 1;
      if (peek()?.t === '-') { take('-'); sign = -1; }
      let value = decimalRational(take('num').v);
      if (peek()?.t === '/') {
        take('/');
        const den = decimalRational(take('num').v);
        if (isZeroR(den)) throw new Unreadable('zeroDenominator');
        value = rational(value[0] * den[1], value[1] * den[0]);
      }
      take(')');
      return rational(sign * value[0], value[1]);
    }
    let sign = 1;
    if (token?.t === '-') { take('-'); sign = -1; }
    const value = decimalRational(take('num').v);
    return rational(sign * value[0], value[1]);
  };

  // Bars cannot nest in a monomial, so a '|' inside bars closes them and a
  // '|' outside bars opens a new |…| factor ("x|y|", "|x||y|").
  let insideBars = false;
  const signedProduct = () => {
    let sign = 1;
    if (peek()?.t === '-') { take('-'); sign = -1; } else if (peek()?.t === '+') take('+');
    const value = product();
    return sign < 0 ? multiply(fromInteger(-1), value) : value;
  };

  const bars = () => {
    if (insideBars) throw new Unreadable('unreadable');
    take('|');
    insideBars = true;
    const inner = signedProduct();
    take('|');
    insideBars = false;
    return withAbs(inner);
  };

  const atom = () => {
    const token = peek();
    if (!token) throw new Unreadable('unreadable');
    if (token.t === 'num') {
      take('num');
      if (!/^\d+$/.test(token.v)) throw new Unreadable('decimal');
      const value = Number(token.v);
      if (!Number.isSafeInteger(value) || value > MAX_INTEGER) throw new Unreadable('tooLarge');
      return fromInteger(value);
    }
    if (token.t === 'var') { take('var'); return fromVariable(token.v); }
    if (token.t === '(') { take('('); const inner = signedProduct(); take(')'); return inner; }
    if (token.t === 'abs') { take('abs'); take('('); const inner = signedProduct(); take(')'); return withAbs(inner); }
    if (token.t === '|') return bars();
    throw new Unreadable('unreadable');
  };

  const factor = () => {
    let base = atom();
    while (peek()?.t === '^') {
      take('^');
      const e = exponent();
      if (Math.abs(e[0]) > MAX_EXPONENT * e[1] || e[1] > MAX_EXPONENT) throw new Unreadable('tooLarge');
      base = raise(base, e);
      if (!base) throw new Unreadable('notReal');
    }
    return base;
  };

  function product() {
    let value = factor();
    for (;;) {
      const token = peek();
      if (!token || token.t === ')' || (token.t === '|' && insideBars)) return value;
      if (token.t === '*') take('*');
      else if (!['num', 'var', '(', 'abs', '|'].includes(token.t)) throw new Unreadable('unreadable');
      value = multiply(value, factor());
    }
  }

  const value = signedProduct();
  if (at !== tokens.length) throw new Unreadable('unreadable');
  return value;
};

/**
 * Read one typed monomial. `{ ok: true, value }`, or `{ ok: false, reason }`
 * with reason 'blank' | 'unreadable' | 'decimal' | 'tooLarge' | 'notReal' |
 * 'zeroDenominator'. Never throws.
 */
export const readMonomial = (input) => {
  if (typeof input === 'number' && Number.isFinite(input)) return readMonomial(String(input));
  if (typeof input !== 'string') return { ok: false, reason: 'blank' };
  const text = input.trim();
  if (!text) return { ok: false, reason: 'blank' };
  if (text.length > MAX_TEXT) return { ok: false, reason: 'tooLarge' };
  const tokens = tokenize(normalizeText(text));
  if (!tokens || tokens.some((token) => token.t === 'bad')) return { ok: false, reason: 'unreadable' };
  try {
    const value = parseTokens(tokens);
    return value ? { ok: true, value } : { ok: false, reason: 'unreadable' };
  } catch (error) {
    if (error instanceof Unreadable) return { ok: false, reason: error.reason };
    return { ok: false, reason: 'unreadable' };
  }
};

/** Read a whole number typed in a slot (an index, a power, a numerator). */
export const readWholeNumber = (input, { allowNegative = false } = {}) => {
  const text = typeof input === 'number' && Number.isFinite(input) ? String(input) : (typeof input === 'string' ? input.trim().replace(/[−–]/g, '-') : '');
  if (!text) return { ok: false, reason: 'blank' };
  if (!(allowNegative ? /^-?\d{1,6}$/ : /^\d{1,6}$/).test(text)) return { ok: false, reason: 'unreadable' };
  return { ok: true, value: Number(text) };
};

/* ---------------------------------------------------------------- writing */

const SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '-': '⁻' };
export const superscript = (n) => String(n).split('').map((ch) => SUP[ch] || ch).join('');

/**
 * A monomial with whole exponents as LaTeX: "6x^{2}\\left|y\\right|". Variables
 * in `abs` are written in bars: |x^{3}|.
 */
export const monomialLatex = (m) => {
  if (!m) return '';
  if (m.sign === 0) return '0';
  const number = Object.entries(m.primes).reduce((value, [p, e]) => (isWholeR(e) && e[0] >= 0 ? value * Number(p) ** e[0] : value), 1);
  const powerOf = (letter, e) => (isWholeR(e) ? (e[0] === 1 ? letter : `${letter}^{${e[0]}}`) : `${letter}^{${rText(e)}}`);
  const letters = Object.keys(m.vars).sort().map((letter) => {
    const e = m.vars[letter];
    if (!m.abs.includes(letter)) return powerOf(letter, e);
    // The unbarred part first, then the barred part in bars: x|x^{2}|.
    const plain = plainOf(m)[letter] || [0, 1];
    const barred = addR(e, [-plain[0], plain[1]]);
    return `${isZeroR(plain) ? '' : powerOf(letter, plain)}${isZeroR(barred) ? '' : `\\left|${powerOf(letter, barred)}\\right|`}`;
  }).join('');
  const lead = number === 1 && letters ? '' : String(number);
  return `${m.sign < 0 ? '-' : ''}${lead}${letters}`;
};

/** The same monomial as a typed answer would show it: "6x^2|y|". */
export const monomialText = (m) => monomialLatex(m).replace(/\\left\||\\right\|/g, '|').replace(/\^\{([^}]*)\}/g, '^$1');

/** ⁿ√ as LaTeX: \sqrt{…} or \sqrt[3]{…}. */
export const rootLatex = (index, radicandLatex) => (Number(index) === 2 ? `\\sqrt{${radicandLatex}}` : `\\sqrt[${index}]{${radicandLatex}}`);

export const ROOT_WORDS = Object.freeze({ 2: 'square', 3: 'cube', 4: 'fourth', 5: 'fifth' });
export const rootWord = (index) => ROOT_WORDS[index] || `${index}th`;

/* --------------------------------------------------------- simplification */

/**
 * The simplest radical form of c·ⁿ√R (R a monomial with an integer
 * coefficient and whole exponents).
 *
 *   outside   c · (the nth root of the largest perfect nth power in R)
 *   inside    what is left, every exponent below n, no perfect nth power left
 *   perfect   that largest perfect nth power (the factoring step's answer)
 *   leftover  R ÷ perfect
 *   absVars   variables the outside must show in absolute value
 *
 *   oddVars   the variables with an odd exponent in R (see below)
 *
 * A negative radicand under an odd root gives its sign to the outside.
 *
 * ABSOLUTE VALUE UNDER AN EVEN ROOT (unless every variable is positive). The
 * root is never negative, so the outside's sign must not depend on any
 * variable's sign where the radical is defined. The radicand is ≥ 0 there,
 * which says only that the PRODUCT of the signs of its odd-exponent variables
 * (oddVars) is not negative — never one variable's sign on its own when there
 * are two (√(x³y) is defined at x = y = −1, where x√(xy) would be −1). So the
 * variables an odd extracted power leaves signed outside must be either none
 * or exactly oddVars (whose product of signs is that of the radicand):
 *
 *   √(x²y)  → |x|√y        (x is not in oddVars)
 *   √(x³)   → x√x          (oddVars = {x}: x ≥ 0 wherever it is defined)
 *   √(x³y³) → xy√(xy)      (oddVars = {x, y}, both left signed)
 *   √(x³y)  → |x|√(xy)     (y comes out with an even power: x alone is signed)
 *
 * The simplest form uses the fewest bars: oddVars unbarred when every one of
 * them comes out with an odd power, otherwise every odd extracted power barred.
 */
export const simplestRadical = ({ index, coefficient = 1, radicand, assumePositive = false }) => {
  const n = Number(index);
  if (!radicand || !Number.isInteger(n) || n < 2 || !hasWholeExponents(radicand)) return null;
  if (radicand.sign === 0) return { outside: ZERO, inside: ONE, perfect: ZERO, leftover: ONE, absVars: [], oddVars: [], signsMatter: false };
  if (radicand.sign < 0 && n % 2 === 0) return null;
  const perfectPrimes = {};
  const insidePrimes = {};
  Object.entries(radicand.primes).forEach(([p, e]) => {
    const q = Math.floor(e[0] / n);
    if (q) perfectPrimes[p] = [q * n, 1];
    if (e[0] % n) insidePrimes[p] = [e[0] % n, 1];
  });
  const perfectVars = {};
  const insideVars = {};
  const oddPower = [];
  const oddVars = [];
  Object.entries(radicand.vars).forEach(([letter, e]) => {
    const q = Math.floor(e[0] / n);
    if (q) perfectVars[letter] = [q * n, 1];
    if (e[0] % n) insideVars[letter] = [e[0] % n, 1];
    if (q % 2 === 1) oddPower.push(letter);
    if (e[0] % 2 === 1) oddVars.push(letter);
  });
  const signsMatter = n % 2 === 0 && !assumePositive;
  const oddVarsStaySigned = oddVars.length > 0 && oddVars.every((letter) => oddPower.includes(letter));
  const absVars = !signsMatter ? [] : oddPower.filter((letter) => !(oddVarsStaySigned && oddVars.includes(letter)));
  const negativeOut = radicand.sign < 0;
  const perfect = { sign: negativeOut ? -1 : 1, primes: perfectPrimes, vars: perfectVars, abs: [], plain: { ...perfectVars } };
  const leftover = { sign: 1, primes: insidePrimes, vars: insideVars, abs: [], plain: { ...insideVars } };
  const root = raise(perfect, rational(1, n));
  const barred = { ...root, abs: [...absVars].sort(), plain: Object.fromEntries(Object.entries(root.plain).filter(([letter]) => !absVars.includes(letter))) };
  const outside = multiply(fromInteger(coefficient), barred);
  return {
    outside,
    inside: leftover,
    perfect,
    leftover,
    absVars: outside.sign === 0 ? [] : [...absVars].sort(),
    oddVars: signsMatter ? oddVars.sort() : [],
    signsMatter,
  };
};

/** Whether a monomial is a perfect nth power (every exponent a multiple of n; negative only for odd n). */
export const isPerfectPower = (m, n) => Boolean(m) && m.sign !== 0
  && (m.sign > 0 || n % 2 === 1)
  && [...Object.values(m.primes), ...Object.values(m.vars)].every((e) => isWholeR(e) && e[0] >= 0 && e[0] % n === 0);

/** The first piece of `m` that still holds an nth power: { kind: 'number'|'variable', ... } or null. */
export const extractablePiece = (m, n) => {
  if (!m || m.sign === 0) return null;
  const prime = Object.entries(m.primes).find(([, e]) => e[0] >= n * e[1]);
  if (prime) return { kind: 'number', prime: Number(prime[0]) };
  const letter = Object.keys(m.vars).sort().find((key) => m.vars[key][0] >= n * m.vars[key][1]);
  if (letter) return { kind: 'variable', letter, exponent: m.vars[letter] };
  return null;
};

/** The value of outside · ⁿ√inside, or null where it is not a real number. */
export const radicalValue = (outside, index, inside) => {
  const root = raise(inside, rational(1, Number(index)));
  return root ? multiply(outside, root) : null;
};

/** The number ⁿ√ applies to in c^n·R: what a student gets multiplying back. */
export const multipliedBack = (coefficient, index, radicand) => multiply(raise(fromInteger(coefficient), rational(Number(index), 1)), radicand);

export { rText as rationalText, isWholeR as isWholeRational };
