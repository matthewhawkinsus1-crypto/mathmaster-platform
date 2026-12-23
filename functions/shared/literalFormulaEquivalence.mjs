/*
 * A FORMULA SOLVED FOR A LETTER IS RIGHT HOWEVER IT IS WRITTEN
 * (LITERAL-SAME-ALGEBRA).
 *
 * "Solve A = lw for w" was marked by its writing: against the key A/l, the
 * same answer typed `w = A/l` or `A ÷ l` was wrong, and against 5/9*(F-32) so
 * was the 5/9(F-32) the keypad writes. Two formulas are the same when they are
 * equal for every value of their letters.
 *
 * What stays wrong, besides every formula that is not equal:
 *   - an answer that still holds the letter solved for, or a letter the key
 *     does not have (the work is not finished);
 *   - an equation with neither side the letter solved for;
 *   - a decimal near a fraction (0.56 for 5/9).
 *
 * It refuses, rather than guesses, what can be read two ways: `A/2l` is A/(2l)
 * to one reader and (A/2)l to another, in a key as in an answer. A key with no
 * letter is a number, and numbers keep their own comparison.
 */
import { normalizeStructuralMathLive } from './answerEquivalence.mjs';

const MAX_LENGTH = 200;
const FUNCTION_NAMES = /(?:sin|cos|tan|log|ln|abs|exp|mod)/i;
const GREEK = /^\\(alpha|beta|gamma|delta|theta|lambda|mu|pi|rho|sigma|tau|phi|omega|Delta|Omega)(?![A-Za-z])/;
const GREEK_LETTERS = { π: 'pi', θ: 'theta', α: 'alpha', β: 'beta', λ: 'lambda', μ: 'mu', ρ: 'rho', Δ: 'Delta', ω: 'omega', σ: 'sigma', φ: 'phi' };

// Functions, where a caller reads them (sameFormulaValue).
const CALL = /^\\?(ln|log|sin|cos|tan|sec|csc|cot|abs|exp)(?![A-Za-z])(?:_(?:\{\s*(\d+)\s*\}|(\d+)))?/i;
const CALLS = {
  ln: Math.log, sin: Math.sin, cos: Math.cos, tan: Math.tan, abs: Math.abs, exp: Math.exp,
  sec: (value) => 1 / Math.cos(value), csc: (value) => 1 / Math.sin(value), cot: (value) => 1 / Math.tan(value),
};

const tokenize = (value, { functions = false } = {}) => {
  let rest = normalizeStructuralMathLive(value).replace(/\\left|\\right|\\[,;:! ]/g, '').trim();
  if (!rest || rest.length > MAX_LENGTH) return null;
  const tokens = [];
  while (rest) {
    const gap = /^\s+/.exec(rest);
    if (gap) {
      rest = rest.slice(gap[0].length);
      continue;
    }
    let match;
    if (functions && (match = CALL.exec(rest))) {
      const name = match[1].toLowerCase();
      const base = Number(match[2] ?? match[3] ?? 10);
      tokens.push({ kind: 'call', apply: name === 'log' ? (value) => Math.log(value) / Math.log(base) : CALLS[name] });
    } else if ((match = /^(?:\d+(?:\.\d+)?|\.\d+)/.exec(rest))) tokens.push({ kind: 'number', value: Number(match[0]) });
    else if ((match = /^\\(frac|sqrt)(?![A-Za-z])/.exec(rest))) tokens.push({ kind: match[1] });
    else if ((match = /^\\(?:cdot|times|ast)(?![A-Za-z])|^[*·×⋅]/.exec(rest))) tokens.push({ kind: '*' });
    else if ((match = /^\\div(?![A-Za-z])|^[/÷]/.exec(rest))) tokens.push({ kind: '/' });
    else if ((match = /^[-−]/.exec(rest))) tokens.push({ kind: '-' });
    else if ((match = /^[+^(){}[\]=]/.exec(rest))) tokens.push({ kind: match[0] });
    else {
      let name;
      if ((match = GREEK.exec(rest))) [, name] = match;
      else if ((match = /^[πθαβλμρΔωσφ]/.exec(rest))) name = GREEK_LETTERS[match[0]];
      else if ((match = /^[A-Za-z]/.exec(rest)) && !new RegExp(`^${FUNCTION_NAMES.source}`, 'i').test(rest)) [name] = match;
      else return null;
      let taken = match[0];
      const subscript = /^_(?:\{\s*([A-Za-z0-9]+)\s*\}|([A-Za-z0-9]))/.exec(rest.slice(taken.length));
      if (subscript) {
        taken += subscript[0];
        name += `_${subscript[1] ?? subscript[2]}`;
      }
      tokens.push({ kind: 'letter', name });
      rest = rest.slice(taken.length);
      continue;
    }
    rest = rest.slice(match[0].length);
  }
  return tokens;
};

const STARTS_FACTOR = new Set(['letter', '(', 'frac', 'sqrt', 'call']);

/** Tokens to a function of the letters' values; throws on anything it will not read. */
const compile = (tokens) => {
  let position = 0;
  const peek = () => tokens[position]?.kind;
  const take = (kind) => {
    if (peek() !== kind) throw new Error('unreadable');
    position += 1;
  };
  const group = (open, close) => {
    take(open);
    const value = sum();
    take(close);
    return value;
  };
  const primary = () => {
    const token = tokens[position];
    if (token?.kind === 'number') { position += 1; return () => token.value; }
    if (token?.kind === 'letter') { position += 1; return (values) => values[token.name]; }
    if (token?.kind === '(') return group('(', ')');
    if (token?.kind === '{') return group('{', '}');
    if (token?.kind === 'call') {
      position += 1;
      const inside = primary();
      return (values) => token.apply(inside(values));
    }
    if (token?.kind === 'frac') {
      position += 1;
      const top = group('{', '}');
      const bottom = group('{', '}');
      return (values) => top(values) / bottom(values);
    }
    if (token?.kind === 'sqrt') {
      position += 1;
      const index = peek() === '[' ? group('[', ']') : () => 2;
      const inside = group('{', '}');
      return (values) => inside(values) ** (1 / index(values));
    }
    throw new Error('unreadable');
  };
  const power = () => {
    const base = primary();
    if (peek() !== '^') return base;
    position += 1;
    const negative = peek() === '-';
    if (negative) position += 1;
    const exponent = primary();
    return (values) => base(values) ** (negative ? -exponent(values) : exponent(values));
  };
  const signed = () => {
    if (peek() === '-') { position += 1; const value = signed(); return (values) => -value(values); }
    if (peek() === '+') { position += 1; return signed(); }
    return power();
  };
  const product = () => {
    let value = signed();
    // The one factor just divided by, when nothing has followed it yet.
    let dividedBy = null;
    let before = tokens[position - 1]?.kind;
    for (;;) {
      const left = value;
      if (peek() === '*' || peek() === '/') {
        const divides = peek() === '/';
        position += 1;
        const start = position;
        const right = signed();
        value = divides ? (values) => left(values) / right(values) : (values) => left(values) * right(values);
        // `5/9(F-32)`: two plain numbers and a bracket read one way only.
        dividedBy = divides ? { plain: before === 'number' && position === start + 1 && tokens[start].kind === 'number' } : null;
      } else if (STARTS_FACTOR.has(peek())) {
        if (dividedBy && !(dividedBy.plain && peek() === '(')) throw new Error('two readings');
        const right = power();
        value = (values) => left(values) * right(values);
        dividedBy = null;
      } else return value;
      before = tokens[position - 1]?.kind;
    }
  };
  function sum() {
    let value = product();
    while (peek() === '+' || peek() === '-') {
      const sign = peek() === '+' ? 1 : -1;
      position += 1;
      const left = value;
      const right = product();
      value = (values) => left(values) + sign * right(values);
    }
    return value;
  }
  const value = sum();
  if (position !== tokens.length) throw new Error('unreadable');
  return value;
};

const lettersOf = (tokens) => new Set(tokens.filter(({ kind }) => kind === 'letter').map(({ name }) => name));

/** The formula an answer or a key gives for the letter: itself, or the other side of `w = …` or `… = w`. */
const formulaFor = (value, variable) => {
  const tokens = tokenize(value);
  if (!tokens) return null;
  const equals = tokens.flatMap(({ kind }, index) => (kind === '=' ? [index] : []));
  let formula = tokens;
  if (equals.length) {
    const sides = [tokens.slice(0, equals[0]), tokens.slice(equals[0] + 1)];
    const own = sides.findIndex((side) => side.length === 1 && side[0].name === variable);
    if (own < 0) return null;
    formula = sides[1 - own];
  }
  if (!formula.length || lettersOf(formula).has(variable)) return null;
  try {
    return { letters: lettersOf(formula), at: compile(formula) };
  } catch {
    return null;
  }
};

// Values with nothing in common, so formulas that differ do not meet by chance.
// The first eight are positive, as lengths and rates are. The rest give the
// first three letters every mix of signs, so a square root of a square is not
// the number itself, whichever letter it is.
const SAMPLES = 16;
const sampleValue = (letter, sample) => {
  const size = 0.37 + ((Math.sqrt(2 + letter * 3) * (sample + 1.7) * 7.31) % 9);
  return sample >= 8 && ((sample - 8) >> (letter % 3)) % 2 ? -size : size;
};
const close = (left, right) => Math.abs(left - right) <= 1e-9 * Math.max(1e-6, Math.abs(left), Math.abs(right));

/** Are two formulas equal at every sample where the key has a value? */
const equalAtSamples = (answer, expected) => {
  const letters = [...expected.letters];
  let compared = 0;
  for (let sample = 0; sample < SAMPLES; sample += 1) {
    const values = Object.fromEntries(letters.map((letter, index) => [letter, sampleValue(index, sample)]));
    const [left, right] = [answer.at(values), expected.at(values)];
    if (Number.isFinite(left) && Number.isFinite(right)) {
      if (!close(left, right)) return false;
      compared += 1;
    } else if (sample < 8 && Number.isFinite(left) !== Number.isFinite(right)) return false;
  }
  return compared >= 4;
};

/**
 * Have two expressions the same value for every value of their letters, each
 * capital its own letter? Reads functions too. False for what it cannot read.
 */
export const sameFormulaValue = (left, right) => {
  const read = (value) => {
    const tokens = tokenize(value, { functions: true });
    try {
      return tokens?.length ? { letters: lettersOf(tokens), at: compile(tokens) } : null;
    } catch {
      return null;
    }
  };
  const [one, two] = [read(left), read(right)];
  return Boolean(one && two) && one.letters.size === two.letters.size
    && [...one.letters].every((letter) => two.letters.has(letter)) && equalAtSamples(one, two);
};

/**
 * Is `typed` the same formula for `solveFor` as `key`? False for anything
 * either cannot be read as.
 */
export const sameLiteralFormula = (typed, key, solveFor) => {
  const named = tokenize(solveFor);
  if (named?.length !== 1 || named[0].kind !== 'letter') return false;
  const variable = named[0].name;
  const expected = formulaFor(key, variable);
  if (!expected?.letters.size) return false;
  const answer = formulaFor(typed, variable);
  if (!answer || [...answer.letters].some((letter) => !expected.letters.has(letter))) return false;
  return equalAtSamples(answer, expected);
};

export default sameLiteralFormula;
