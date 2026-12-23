/*
 * THE WHOLE-BANK CHECKER'S OWN READING OF MATHEMATICS.
 *
 * A small parser for the arithmetic and algebra the banks print, plain or
 * LaTeX: `3 \times (-4)`, `\frac{3}{4}x + 1`, `2^{3}`, `√50`, `15%`. It shares
 * no code with any grader in this repository, so a grader and this reader can
 * only agree by both being right. Anything it cannot read is null, never a
 * guess: words, units, a pair, a list.
 *
 *   readMath(text) -> { names, valueAt(scope) } | null
 *   numberIn(text) -> the number a closed expression is worth, or null
 *
 * Two readings of one text exist in print: `1/2x` is half of x or 1 over 2x,
 * `2\frac{1}{2}` is 2.5 or 1, and `2^12` in LaTeX raises one character.
 * `readings(text)` gives each; a claim is wrong only when NO reading of it is
 * right. Pure.
 */

const FUNCTIONS = {
  sqrt: Math.sqrt, cbrt: Math.cbrt, abs: Math.abs, ln: Math.log, log: Math.log10, sin: Math.sin, cos: Math.cos, tan: Math.tan,
};
const SUPERSCRIPT = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-' };

const DIGITS = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const plainText = (input) => String(input ?? '')
  .replace(/[−–]/g, '-')
  // ⁵√243 is a fifth root; x²√3 is x² times √3.
  .replace(/(?<![\w)\]}⁰¹²³⁴⁵⁶⁷⁸⁹])([⁰¹²³⁴⁵⁶⁷⁸⁹]+)√/g, (match, run) => `\\sqrt[${[...run].map((mark) => DIGITS.indexOf(mark)).join('')}]`)
  .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, (run) => `^{${[...run].map((mark) => SUPERSCRIPT[mark]).join('')}}`)
  .replace(/\\(?:left|right|displaystyle|bigl?|bigr?|Bigl?|Bigr?)(?![A-Za-z])/g, '')
  .replace(/\\[,;:! ]|~/g, ' ')
  .replace(/\\\$/g, '')
  .replace(/\\%/g, '%')
  .replace(/\\(?:cdot|times|ast)(?![A-Za-z])|[×·∙]/g, '*')
  .replace(/\\div(?![A-Za-z])|÷/g, '/')
  .replace(/\\[dt]?frac(?![A-Za-z])/g, '\\frac')
  .replace(/√/g, '\\sqrt').replace(/∛/g, '\\cbrt')
  .replace(/\\pi(?![A-Za-z])|π/g, ' π ')
  .replace(/(\d)\{,\}(?=\d{3})/g, '$1')
  .replace(/(?<![\d,])(\d{1,3}(?:,\d{3})+)(?![\d,])/g, (run) => run.replace(/,/g, ''));

const tokenize = (input, { oneDigitPowers = false } = {}) => {
  const text = plainText(input);
  const tokens = [];
  let index = 0;
  while (index < text.length) {
    const mark = text[index];
    if (/\s/.test(mark)) { index += 1; continue; }
    if (/[\d.]/.test(mark)) {
      const raisesOne = oneDigitPowers && tokens.at(-1)?.kind === '^';
      const run = raisesOne ? /^\d/.exec(text.slice(index)) : /^(?:\d+\.?\d*|\.\d+)/.exec(text.slice(index));
      if (!run) return null;
      tokens.push({ kind: 'number', value: Number(run[0]), integer: /^\d+$/.test(run[0]) });
      index += run[0].length;
      continue;
    }
    if (mark === '\\') {
      const run = /^\\([A-Za-z]+)/.exec(text.slice(index));
      if (!run) return null;
      index += run[0].length;
      if (run[1] === 'frac') tokens.push({ kind: 'frac' });
      else if (FUNCTIONS[run[1]]) tokens.push({ kind: 'function', name: run[1] });
      else return null;
      continue;
    }
    if (/[A-Za-zπ]/.test(mark)) {
      const run = /^[A-Za-z]+/.exec(text.slice(index))?.[0] || mark;
      if (FUNCTIONS[run]) { tokens.push({ kind: 'function', name: run }); index += run.length; continue; }
      if (run.length > 3) return null; // a word
      for (const letter of run) tokens.push({ kind: 'letter', name: letter });
      index += run.length;
      continue;
    }
    if ('+-*/^(){}[]|%'.includes(mark)) { tokens.push({ kind: mark }); index += 1; continue; }
    return null;
  }
  return tokens;
};

/** One reading: tight = `1/2x` is 1/(2x); mixed = `2\frac12` is two and a half. */
const parse = (input, reading) => {
  const tokens = tokenize(input, reading);
  if (!tokens?.length) return null;
  const names = new Set();
  let at = 0;
  let failed = false;
  let bars = 0;
  const fail = () => { failed = true; return () => NaN; };
  const kind = (offset = 0) => tokens[at + offset]?.kind;
  const CLOSE = { '(': ')', '[': ']', '{': '}' };
  let sum;
  const group = () => {
    const open = kind();
    at += 1;
    const inner = sum();
    if (kind() !== CLOSE[open]) return fail();
    at += 1;
    return inner;
  };
  const argument = () => {
    if (['(', '{', '['].includes(kind())) return group();
    if (kind() === 'number') { const { value } = tokens[at]; at += 1; return () => value; }
    if (kind() === 'letter') return atom();
    if (kind() === 'function' || kind() === 'frac') return atom();
    return fail();
  };
  const startsFactor = () => ['number', 'letter', '(', '{', '[', 'function', 'frac'].includes(kind()) || (kind() === '|' && bars === 0);
  function atom() {
    const token = tokens[at];
    if (!token) return fail();
    if (token.kind === 'number') {
      at += 1;
      if (reading.mixed && token.integer && kind() === 'frac') { const part = atom(); return () => token.value + part(); }
      return () => token.value;
    }
    if (token.kind === 'letter') {
      at += 1;
      if (token.name === 'π') return () => Math.PI;
      names.add(token.name);
      return (scope) => scope[token.name];
    }
    if (token.kind === 'frac') {
      at += 1;
      const top = argument();
      const bottom = argument();
      return (scope) => top(scope) / bottom(scope);
    }
    if (token.kind === 'function') {
      at += 1;
      let index = null;
      if (token.name === 'sqrt' && kind() === '[') index = group();
      let power = null;
      if (kind() === '^') { at += 1; power = argument(); }
      const inner = argument();
      const apply = FUNCTIONS[token.name];
      if (index) {
        return (scope) => {
          const n = index(scope);
          const value = inner(scope);
          return value < 0 && Math.abs(n % 2) === 1 ? -((-value) ** (1 / n)) : value ** (1 / n);
        };
      }
      return power ? (scope) => apply(inner(scope)) ** power(scope) : (scope) => apply(inner(scope));
    }
    if (token.kind === '|') {
      at += 1;
      bars += 1;
      const inner = sum();
      bars -= 1;
      if (kind() !== '|') return fail();
      at += 1;
      return (scope) => Math.abs(inner(scope));
    }
    if (CLOSE[token.kind]) return group();
    return fail();
  }
  const powered = () => {
    const base = atom();
    let value = base;
    if (kind() === '^') {
      at += 1;
      let exponent;
      if (kind() === '-') { at += 1; const inner = argument(); exponent = (scope) => -inner(scope); } else exponent = argument();
      value = (scope) => {
        const b = base(scope);
        const e = exponent(scope);
        // On paper (-8)^(1/3) is -2 and (-8)^(2/3) is 4.
        if (b < 0 && !Number.isInteger(e)) {
          const root = [3, 5, 7, 9].find((n) => Math.abs(e * n - Math.round(e * n)) < 1e-9);
          return root ? (Math.round(e * root) % 2 ? -1 : 1) * (-b) ** e : NaN;
        }
        return b ** e;
      };
    }
    while (kind() === '%') { at += 1; const inner = value; value = (scope) => inner(scope) / 100; }
    return value;
  };
  const signed = () => {
    if (kind() === '-') { at += 1; const inner = signed(); return (scope) => -inner(scope); }
    if (kind() === '+') { at += 1; return signed(); }
    return powered();
  };
  // `2^26^2`, one character raised at a time, is 2² times 6².
  const sideBySideNumbers = () => kind() === 'number' && kind(-1) === 'number' && !(reading.oneDigitPowers && kind(-2) === '^');
  const run = () => { // factors side by side
    let value = signed();
    while (!failed && startsFactor()) {
      // Two numbers side by side are not a product ("3 4"), except `3(4)`.
      if (sideBySideNumbers()) return fail();
      const left = value;
      const right = powered();
      value = (scope) => left(scope) * right(scope);
    }
    return value;
  };
  const product = () => {
    let value = reading.tight ? run() : signed();
    for (;;) {
      if (failed) return value;
      const left = value;
      if (kind() === '*') { at += 1; const right = reading.tight ? run() : signed(); value = (scope) => left(scope) * right(scope); } else if (kind() === '/') { at += 1; const right = reading.tight ? run() : signed(); value = (scope) => left(scope) / right(scope); } else if (!reading.tight && startsFactor()) {
        if (sideBySideNumbers()) return fail();
        const right = powered();
        value = (scope) => left(scope) * right(scope);
      } else return value;
    }
  };
  sum = () => {
    let value = product();
    for (;;) {
      if (failed) return value;
      const left = value;
      if (kind() === '+') { at += 1; const right = product(); value = (scope) => left(scope) + right(scope); } else if (kind() === '-') { at += 1; const right = product(); value = (scope) => left(scope) - right(scope); } else return value;
    }
  };
  const valueAt = sum();
  if (failed || at !== tokens.length) return null;
  return { names: [...names].sort(), valueAt: (scope = {}) => valueAt(scope) };
};

const cache = new Map();
const LIMIT = 60000;
/** Every way the text can be read, the usual one first. [] when it cannot. */
export const readings = (text) => {
  const key = String(text ?? '');
  const known = cache.get(key);
  if (known) return known;
  const out = [];
  const first = parse(key, { mixed: true });
  if (first) {
    out.push(first);
    if (/\/\s*[\d(]*\d*\s*[A-Za-zπ(\\√]/.test(key)) out.push(parse(key, { tight: true, mixed: true }));
    if (/\d\s*\\[dt]?frac/.test(key)) out.push(parse(key, {}));
    if (/\^\d\d/.test(key)) out.push(parse(key, { oneDigitPowers: true, mixed: true }));
  } else if (/\^\d+\^/.test(key)) out.push(parse(key, { oneDigitPowers: true }));
  const read = out.filter(Boolean);
  if (cache.size > LIMIT) cache.clear();
  cache.set(key, read);
  return read;
};

export const readMath = (text) => readings(text)[0] || null;

const finite = (value) => typeof value === 'number' && Number.isFinite(value);
/** Every number a closed expression can be worth. */
export const numbersIn = (text) => readings(text).filter((entry) => !entry.names.length).map((entry) => entry.valueAt({})).filter(finite);
export const numberIn = (text) => numbersIn(text)[0] ?? null;

export const near = (left, right) => Math.abs(left - right) <= 1e-9 * Math.max(1, Math.abs(left), Math.abs(right));

const POINTS = [0.7315, 1.9173, 3.4127, 0.2871, 2.6619, 5.1313].map((base, round) => (name) => base + (name.charCodeAt(0) % 17) * 0.137 + round * 0.0191);
/** Same function of the same letters: 'same', 'different' or 'unknown'. */
export const compareExpressions = (left, right) => {
  const a = readMath(left);
  const b = readMath(right);
  if (!a || !b) return 'unknown';
  let compared = 0;
  // Roots and fractional powers are met with letters that stand for positive numbers.
  const rooted = /√|∛|sqrt|cbrt|root|\^\{?\(?\s*-?\d*\s*(?:\/|\\[dt]?frac|\.)/.test(`${left} ${right}`);
  for (const point of POINTS) {
    for (const sign of rooted ? [1] : [1, -1]) {
      const scope = Object.fromEntries([...a.names, ...b.names].map((name) => [name, sign * point(name)]));
      const x = a.valueAt(scope);
      const y = b.valueAt(scope);
      if (!finite(x) || !finite(y)) continue;
      if (Math.abs(x - y) > 1e-7 * Math.max(1, Math.abs(x), Math.abs(y))) return 'different';
      compared += 1;
    }
  }
  return compared >= 3 ? 'same' : 'unknown';
};

const RELATIONS = [['\\leq', '<='], ['\\geq', '>='], ['\\le', '<='], ['\\ge', '>='], ['\\approx', '~'], ['\\neq', '!='], ['\\ne', '!='], ['\\lt', '<'], ['\\gt', '>'], ['≤', '<='], ['≥', '>='], ['≈', '~'], ['≠', '!='], ['<=', '<='], ['>=', '>='], ['=', '='], ['<', '<'], ['>', '>']];
/** `a = b < c` -> { sides: [a, b, c], signs: ['=', '<'] }, split outside brackets. */
export const splitRelations = (input) => {
  const text = String(input ?? '');
  const sides = [];
  const signs = [];
  let depth = 0;
  let from = 0;
  for (let index = 0; index < text.length;) {
    const mark = text[index];
    if ('([{'.includes(mark)) depth += 1;
    else if (')]}'.includes(mark)) depth -= 1;
    const hit = depth <= 0 ? RELATIONS.find(([spelling]) => text.startsWith(spelling, index) && !(/^\\/.test(spelling) && /[A-Za-z]/.test(text[index + spelling.length] || ''))) : null;
    if (hit) {
      sides.push(text.slice(from, index).trim());
      signs.push(hit[1]);
      index += hit[0].length;
      from = index;
    } else index += 1;
  }
  sides.push(text.slice(from).trim());
  return { sides, signs };
};

export const holds = (left, sign, right) => ({
  '=': near(left, right), '!=': !near(left, right), '<': left < right && !near(left, right), '>': left > right && !near(left, right), '<=': left <= right || near(left, right), '>=': left >= right || near(left, right),
})[sign];
