// THE ANSWERS A COMPETENT STUDENT COULD WRITE, BUILT FROM A KEY.
//
// Pure: no grader in this repository is consulted here. Each probe says what
// it is (`kind`), which behaviour of the brief it tests (`behaviour`, B1..B9)
// and whether it is mathematically the same statement as the key
// (`sameMath`): true for a rewrite of the key, false for an answer that is
// wrong (a neighbouring grid point, a solved inequality where a model is
// asked is still sameMath: true, and the prompt decides; see classify.mjs).
//
// Every rewrite that is claimed to be the same statement is checked here by
// mathjs (sampled at fixed points), and dropped when the check cannot confirm
// it: a probe is never guessed.

import { create, all } from 'mathjs';
import Fraction from 'fraction.js';

const math = create(all, { number: 'number' });

/** A key or prompt spelling (ASCII or LaTeX) -> what mathjs parses, or null. */
export const toMathjs = (text) => {
  let value = String(text ?? '').trim();
  if (!value) return null;
  value = value
    .replace(/[−–—]/g, '-')
    .replace(/\\left|\\right/g, '')
    .replace(/\\cdot|\\times|·|×/g, '*')
    .replace(/\\div|÷/g, '/')
    .replace(/\\(ln|log|sin|cos|tan)\b/g, '$1')
    .replace(/([0-9A-Za-z)}])\\(?=d?frac|sqrt)/g, '$1*\\')
    .replace(/\\,|\\!|\\ |\\;/g, '');
  for (let guard = 0; guard < 8; guard += 1) {
    let next = value
      .replace(/\\d?frac\{([^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))')
      .replace(/\\sqrt\[3\]\{([^{}]*)\}/g, 'cbrt($1)')
      .replace(/\\sqrt\{([^{}]*)\}/g, 'sqrt($1)')
      .replace(/\^\{([^{}]*)\}/g, '^($1)');
    if (next === value) next = value.replace(/\{([^{}]*)\}/g, '($1)');
    if (next === value) break;
    value = next;
  }
  value = value
    .replace(/\|([^|]+)\|/g, 'abs($1)')
    .replace(/\bln\(/g, 'log(')
    .replace(/(^|[^a-z])([A-Za-z])\(/g, '$1$2*(')
    .replace(/(\d)([A-Za-z])/g, '$1*$2')
    .replace(/\)\s*\(/g, ')*(')
    .replace(/(\d)\s*\(/g, '$1*(')
    .replace(/\)([A-Za-z0-9])/g, ')*$1');
  if (/[{}\\<>=!%$]/.test(value)) return null;
  return value;
};

const evaluateAt = (expression, scope) => {
  try {
    const result = math.evaluate(expression, { ...scope });
    return typeof result === 'number' ? result : NaN;
  } catch {
    return NaN;
  }
};

export const lettersOf = (expression) => {
  try {
    return [...new Set(math.parse(expression)
      .filter((node, path, parent) => node.isSymbolNode && !(parent?.isFunctionNode && parent.fn === node))
      .map((node) => node.name))]
      .filter((name) => !['e', 'pi'].includes(name))
      .sort();
  } catch {
    return null;
  }
};

const SAMPLES = [0.731, -1.913, 2.417, 3.271, -0.389];
const scopeFor = (letters, round) => Object.fromEntries(letters.map((name, index) => [name, SAMPLES[(round + index * 2) % SAMPLES.length] + index * 0.113]));
const close = (a, b) => Math.abs(a - b) <= 1e-8 * Math.max(1, Math.abs(a), Math.abs(b));

// --- Relations ---------------------------------------------------------------

const RELATION = /(\\leq?(?![a-zA-Z])|\\geq?(?![a-zA-Z])|\\lt(?![a-zA-Z])|\\gt(?![a-zA-Z])|\\neq?(?![a-zA-Z])|<=|>=|≤|≥|≠|<|>|=)/;
const OP_OF = { '=': '=', '<': '<', '>': '>', '<=': '<=', '>=': '>=', '≤': '<=', '≥': '>=', '\\le': '<=', '\\leq': '<=', '\\ge': '>=', '\\geq': '>=', '\\lt': '<', '\\gt': '>' };
const FLIP = { '=': '=', '<': '>', '>': '<', '<=': '>=', '>=': '<=' };
// A LaTeX relation is followed by a space, so `\\ge abs(...)` never reads as `\\geabs`.
const WRITTEN = { '=': '=', '<': '<', '>': '>', '<=': '\\le ', '>=': '\\ge ' };

/** 'lhs op rhs' with exactly one relation, or null. */
export const splitRelation = (key) => {
  const text = String(key ?? '').trim();
  const parts = text.split(RELATION);
  if (parts.length !== 3) return null;
  const op = OP_OF[parts[1]];
  if (!op) return null;
  const left = parts[0].trim();
  const right = parts[2].trim();
  if (!left || !right) return null;
  return { left, op, written: parts[1], right };
};

/** a*v + b for a side linear in each of its letters, by sampling. */
const linearCoefficients = (expression, letters) => {
  const zero = Object.fromEntries(letters.map((name) => [name, 0]));
  const c0 = evaluateAt(expression, zero);
  if (!Number.isFinite(c0)) return null;
  const coefficients = {};
  for (const name of letters) {
    const value = evaluateAt(expression, { ...zero, [name]: 1 }) - c0;
    if (!Number.isFinite(value)) return null;
    coefficients[name] = value;
  }
  for (let round = 0; round < 3; round += 1) {
    const scope = scopeFor(letters, round);
    const predicted = c0 + letters.reduce((sum, name) => sum + coefficients[name] * scope[name], 0);
    if (!close(predicted, evaluateAt(expression, scope))) return null;
  }
  return { constant: c0, coefficients };
};

const fractionOf = (value) => {
  try {
    const raw = new Fraction(value).simplify(1e-9);
    const fraction = { n: Number(raw.n), d: Number(raw.d), s: Number(raw.s), valueOf: () => Number(raw.s) * Number(raw.n) / Number(raw.d) };
    if (fraction.d > 1000) return null;
    return fraction;
  } catch {
    return null;
  }
};

/** A number as a student writes it: an integer, a terminating decimal, or p/q. */
export const numberText = (value) => {
  if (Number.isInteger(value)) return String(value);
  const fraction = fractionOf(value);
  if (!fraction) return String(Number(value.toFixed(6)));
  const decimal = fraction.valueOf();
  const terminating = (() => { let d = fraction.d; while (d % 2 === 0) d /= 2; while (d % 5 === 0) d /= 5; return d === 1; })();
  if (terminating) return String(Number(decimal.toFixed(6)));
  return `${fraction.s < 0 ? '-' : ''}${fraction.n}/${fraction.d}`;
};

const term = (coefficient, letter, first) => {
  if (Math.abs(coefficient) < 1e-12) return '';
  const sign = coefficient < 0 ? '-' : (first ? '' : '+');
  const size = Math.abs(coefficient);
  const shown = close(size, 1) ? '' : numberText(size);
  const needsParens = shown.includes('/');
  return `${sign}${needsParens ? `(${shown})` : shown}${letter}`;
};

const constantTerm = (value, first) => {
  if (Math.abs(value) < 1e-12) return first ? '0' : '';
  const sign = value < 0 ? '-' : (first ? '' : '+');
  return `${sign}${numberText(Math.abs(value))}`;
};

const linearText = (coefficients, constant, letters) => {
  let out = '';
  for (const name of letters) {
    const piece = term(coefficients[name] || 0, name, out === '');
    out += piece;
  }
  const tail = constantTerm(constant, out === '');
  out += tail;
  return out || '0';
};

const integerScale = (values) => {
  const fractions = values.map(fractionOf);
  if (fractions.some((f) => !f)) return null;
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  const lcm = fractions.reduce((acc, f) => (acc * f.d) / gcd(acc, f.d), 1);
  const ints = fractions.map((f) => Math.round(f.valueOf() * lcm));
  const g = ints.reduce((acc, n) => gcd(acc, Math.abs(n)), 0) || 1;
  return lcm / g;
};

/** Does this candidate relation hold exactly where the key's does? (mathjs, sampled) */
export const sameRelation = (keyText, candidateText) => {
  const a = splitRelation(keyText);
  const b = splitRelation(candidateText);
  if (!a || !b) return false;
  const fa = toMathjs(`${a.left}`); const ga = toMathjs(a.right);
  const fb = toMathjs(`${b.left}`); const gb = toMathjs(b.right);
  if ([fa, ga, fb, gb].some((v) => v == null)) return false;
  const la = lettersOf(`(${fa})-(${ga})`); const lb = lettersOf(`(${fb})-(${gb})`);
  if (!la || !lb || la.join() !== lb.join() || !la.length) return false;
  if (a.op === '=' || b.op === '=') {
    if (a.op !== b.op) return false;
    // Same zero set for linear relations: proportional differences.
    const da = linearCoefficients(`(${fa})-(${ga})`, la);
    const db = linearCoefficients(`(${fb})-(${gb})`, lb);
    if (!da || !db) return false;
    const va = [da.constant, ...la.map((n) => da.coefficients[n])];
    const vb = [db.constant, ...lb.map((n) => db.coefficients[n])];
    const pivot = va.findIndex((v) => Math.abs(v) > 1e-12);
    if (pivot < 0 || Math.abs(vb[pivot]) < 1e-12) return false;
    const ratio = vb[pivot] / va[pivot];
    return va.every((v, i) => close(v * ratio, vb[i]));
  }
  const test = (r, f, g, scope) => {
    const left = evaluateAt(f, scope); const right = evaluateAt(g, scope);
    return { '<': left < right, '>': left > right, '<=': left <= right + 1e-12, '>=': left >= right - 1e-12 }[r.op];
  };
  const grid = [];
  for (let i = -40; i <= 40; i += 1) grid.push(i / 4 + 0.0137);
  if (la.length === 1) return grid.every((x) => test(a, fa, ga, { [la[0]]: x }) === test(b, fb, gb, { [la[0]]: x }));
  if (la.length === 2) {
    const coarse = grid.filter((_, i) => i % 3 === 0);
    return coarse.every((x) => coarse.every((y) => {
      const scope = { [la[0]]: x, [la[1]]: y };
      return test(a, fa, ga, scope) === test(b, fb, gb, scope);
    }));
  }
  return false;
};

// Letters a student might pick instead of the key's: the first not in the key or prompt.
const SPARE_LETTERS = ['n', 'm', 'k', 't', 'w', 'p', 'z'];

/** Replace one single-letter variable token, never inside a LaTeX command. */
export const renameLetter = (text, from, to) => String(text).replace(
  new RegExp(`(?<![A-Za-z\\\\])${from}(?![A-Za-z])`, 'g'),
  to,
);

/** Single-letter variable tokens of a key (outside LaTeX commands). */
export const keyLetters = (text) => {
  const stripped = String(text).replace(/\\[A-Za-z]+/g, ' ');
  // e and i are numbers (Euler's number, the imaginary unit), not letters a
  // student chooses.
  return [...new Set(stripped.match(/(?<![A-Za-z])[A-Za-z](?![A-Za-z])/g) || [])].filter((c) => c !== 'e' && c !== 'i');
};

/**
 * Probes for a typed equation, inequality or expression key.
 * `promptLetters`: letters the prompt itself uses (to pick a spare letter it does not).
 */
export const typedProbes = (key, { promptLetters = [] } = {}) => {
  const text = String(key ?? '').trim();
  const probes = [{ kind: 'key', behaviour: 'control', value: text, sameMath: true }];
  if (!text || /\{\{/.test(text)) return probes;
  probes.push({ kind: 'trailing-full-stop', behaviour: 'B2', value: `${text}.`, sameMath: true });
  const letters = keyLetters(text);
  const relation = splitRelation(text);
  if (letters.length === 1) {
    const spare = SPARE_LETTERS.find((c) => !letters.includes(c) && !promptLetters.includes(c) && !text.includes(c));
    if (spare) probes.push({ kind: 'other-letter', behaviour: 'B1', value: renameLetter(text, letters[0], spare), sameMath: true, letter: letters[0], spare });
  }
  const compound = compoundProbes(text);
  if (compound) return [...probes, ...compound];
  if (relation && !/^\s*\\?\{|\\mid|\|/.test(text)) {
    const swapped = `${relation.right}${WRITTEN[FLIP[relation.op]]}${relation.left}`;
    if (relation.op !== '=' || relation.left !== relation.right) probes.push({ kind: 'sides-swapped', behaviour: 'B9', value: swapped, sameMath: true });
    probes.push(...relationProbes(text, relation));
  } else {
    probes.push(...expressionProbes(text));
  }
  return probes.filter((probe, index, all) => all.findIndex((other) => other.value === probe.value) === index || probe.kind === 'key');
};

/**
 * A compound statement: `a<=y and y<=b` (also written `a<=y<=b`), a
 * set-builder list of conditions `{x|x!=a and x!=b}`, an `or`. The same
 * conditions in the other order, and a two-sided chain as a chain. Null when
 * the key is not compound.
 */
export const compoundProbes = (text) => {
  const setBuilder = /^\s*\{\s*([A-Za-z])\s*\|(.*)\}\s*$/.exec(text);
  const body = setBuilder ? setBuilder[2] : text;
  const joiner = /\s+and\s+/i.test(body) ? 'and' : (/\s+or\s+/i.test(body) ? 'or' : null);
  if (!joiner) return null;
  const parts = body.split(new RegExp(`\\s+${joiner}\\s+`, 'i')).map((part) => part.trim());
  if (parts.length < 2) return null;
  const wrap = (inner) => (setBuilder ? `{${setBuilder[1]}|${inner}}` : inner);
  const out = [{ kind: 'conditions-reordered', behaviour: 'B9', value: wrap([...parts].reverse().join(` ${joiner} `)), sameMath: true }];
  if (!setBuilder && joiner === 'and' && parts.length === 2) {
    const first = /^(.+?)(<=|<)\s*([A-Za-z])$/.exec(parts[0].replace(/\s+/g, ''));
    const second = /^([A-Za-z])(<=|<)(.+)$/.exec(parts[1].replace(/\s+/g, ''));
    if (first && second && first[3] === second[1]) {
      out.push({ kind: 'chain', behaviour: 'B9', value: `${first[1]}${first[2]}${first[3]}${second[2]}${second[3]}`, sameMath: true });
      const flip = { '<': '>', '<=': '>=' };
      out.push({ kind: 'chain-reversed', behaviour: 'B9', value: `${second[3]}${flip[second[2]]}${first[3]}${flip[first[2]]}${first[1]}`, sameMath: true });
    }
  }
  return out;
};

const relationProbes = (text, relation) => {
  const out = [];
  // Only polynomial-free linear statements are rewritten: an absolute value,
  // a root, a power or a set is not, because sampling cannot prove a
  // rewrite of it right everywhere.
  if (/abs|\||sqrt|cbrt|\\sqrt|\^|log|\{|\\frac\{[^}]*\}\{[^}]*[A-Za-z]/.test(text)) return out;
  const f = toMathjs(relation.left);
  const g = toMathjs(relation.right);
  if (f == null || g == null) return out;
  const letters = lettersOf(`(${f})-(${g})`);
  if (!letters || !letters.length || letters.length > 2) return out;
  const difference = linearCoefficients(`(${f})-(${g})`, letters);
  if (!difference) return out;
  const op = relation.op;
  const add = (probe) => {
    if (probe.sameMath && !sameRelation(text, probe.value)) return; // never guess
    if (!probe.sameMath && sameRelation(text, probe.value)) return;
    out.push(probe);
  };
  if (letters.length === 1) {
    const [v] = letters;
    const a = difference.coefficients[v];
    const b = difference.constant;
    if (Math.abs(a) < 1e-12) return out;
    const root = -b / a;
    const solvedOp = a < 0 ? FLIP[op] : op;
    const alreadySolved = [relation.left, relation.right].some((side) => String(side).trim() === v)
      && [relation.left, relation.right].some((side) => !/[A-Za-z]/.test(String(side).replace(/\\[A-Za-z]+/g, '')));
    if (!alreadySolved) add({ kind: 'solved', behaviour: op === '=' ? 'B6' : 'B4', value: `${v}${WRITTEN[solvedOp]}${numberText(root)}`, sameMath: true });
    // One term moved: everything on the left, = 0 (a rearranged model).
    const fLin = linearCoefficients(f, letters);
    const gLin = linearCoefficients(g, letters);
    if (fLin && gLin) {
      const movedLeft = linearText(difference.coefficients, difference.constant, letters);
      if (movedLeft !== String(relation.left).replace(/\s+/g, '')) add({ kind: 'all-on-one-side', behaviour: 'B6', value: `${movedLeft}${WRITTEN[op]}0`, sameMath: true });
      // Only the constants moved: the variable term alone on its side.
      if (Math.abs(gLin.coefficients[v]) < 1e-12 && Math.abs(fLin.constant) > 1e-12) {
        add({ kind: 'constant-moved', behaviour: 'B6', value: `${linearText(fLin.coefficients, 0, letters)}${WRITTEN[op]}${numberText(gLin.constant - fLin.constant)}`, sameMath: true });
      }
      // Both sides doubled, written out.
      add({ kind: 'scaled', behaviour: 'B6', value: `${linearText({ [v]: 2 * fLin.coefficients[v] }, 2 * fLin.constant, letters)}${WRITTEN[op]}${linearText({ [v]: 2 * gLin.coefficients[v] }, 2 * gLin.constant, letters)}`, sameMath: true });
    }
    return out;
  }
  // Two letters: the other forms of the same line (or half-plane). The
  // dependent letter is the one the key is solved for, else y, else the second.
  const leftAlone = /^[A-Za-z]$/.test(String(relation.left).trim()) ? String(relation.left).trim() : null;
  const w = leftAlone && letters.includes(leftAlone) ? leftAlone : (letters.includes('y') ? 'y' : letters[1]);
  const u = letters.find((name) => name !== w);
  const A = difference.coefficients[u];
  const B = difference.coefficients[w];
  const C = -difference.constant;
  const scale = integerScale([A, B, C]);
  if (scale) {
    let [a, b, c] = [A, B, C].map((x) => Math.round(x * scale * 1e9) / 1e9);
    const sign = (a < 0 || (a === 0 && b < 0)) ? -1 : 1;
    const flip = sign < 0 && op !== '=';
    [a, b, c] = [a * sign, b * sign, c * sign];
    const standardOp = flip ? FLIP[op] : op;
    add({ kind: 'standard-form', behaviour: 'B7', value: `${linearText({ [u]: a, [w]: b }, 0, [u, w])}${WRITTEN[standardOp]}${numberText(c)}`, sameMath: true });
    add({ kind: 'standard-form-doubled', behaviour: 'B7', value: `${linearText({ [u]: 2 * a, [w]: 2 * b }, 0, [u, w])}${WRITTEN[standardOp]}${numberText(2 * c)}`, sameMath: true });
  }
  if (Math.abs(B) > 1e-12) {
    const m = -A / B;
    const k = C / B;
    const solvedOp = B < 0 ? FLIP[op] : op;
    // Solved for the dependent letter, unless the key already is.
    if (!leftAlone) add({ kind: 'slope-intercept', behaviour: 'B7', value: `${w}${WRITTEN[solvedOp]}${linearText({ [u]: m }, k, [u])}`, sameMath: true });
    // Point-slope through a whole-number point.
    if (op === '=' && Math.abs(m) > 1e-12) {
      const slope = Number.isInteger(m) ? String(m) : `${m < 0 ? '-' : ''}(${numberText(Math.abs(m))})`;
      for (let x0 = 1; x0 <= 6; x0 += 1) {
        const y0 = Math.round((m * x0 + k) * 1e9) / 1e9;
        if (!Number.isInteger(y0) || (x0 === 0)) continue;
        const shift = y0 === 0 ? w : `${w}${y0 < 0 ? '+' : '-'}${Math.abs(y0)}`;
        add({ kind: 'point-slope', behaviour: 'B7', value: `${shift}=${slope === '1' ? '' : slope === '-1' ? '-' : slope}(${u}-${x0})`, sameMath: true });
        break;
      }
    }
  }
  return out;
};

const expressionProbes = (text) => {
  const out = [];
  const expression = toMathjs(text);
  if (expression == null) return out;
  const letters = lettersOf(expression);
  if (!letters) return out;
  if (letters.length === 0) {
    const value = evaluateAt(expression, {});
    const hasOperation = /[+\-*/^]|\\cdot|\\times|\\frac|sqrt/.test(text.replace(/^-/, ''));
    if (Number.isFinite(value) && hasOperation) {
      out.push({ kind: 'evaluated-number', behaviour: 'B5', value: numberText(value), sameMath: true });
    }
    return out;
  }
  // A product with brackets: the expanded polynomial, if it is one (one
  // letter only; the coefficients are found by interpolation and checked).
  // Only a product (a bracket times something) has an expanded form that differs.
  const isProduct = /\)\s*\(|[0-9A-Za-z)]\s*\*?\s*\(|\)\s*\^/.test(String(text).replace(/\\[A-Za-z]+/g, ' ').replace(/\b(sqrt|cbrt|abs|log|ln)\(/g, ' ('));
  if (/\(/.test(expression) && letters.length === 1 && isProduct) {
    const expanded = expandedPolynomial(expression, letters[0]);
    if (expanded && expanded.replace(/\*/g, '') !== text.replace(/\s+/g, '')) {
      out.push({ kind: 'expanded-form', behaviour: 'B5', value: expanded, sameMath: true });
    }
  }
  return out;
};

/** a polynomial in one letter, written out (x^3+5x+6), or null. */
export const expandedPolynomial = (expression, letter, maxDegree = 8) => {
  const n = maxDegree + 1;
  const xs = Array.from({ length: n }, (_, i) => i - 4);
  const ys = xs.map((x) => evaluateAt(expression, { [letter]: x }));
  if (ys.some((y) => !Number.isFinite(y))) return null;
  // Solve the Vandermonde system (Gaussian elimination, small n).
  const m = xs.map((x, i) => [...Array.from({ length: n }, (_, j) => x ** j), ys[i]]);
  for (let c = 0; c < n; c += 1) {
    let pivot = c;
    for (let r = c + 1; r < n; r += 1) if (Math.abs(m[r][c]) > Math.abs(m[pivot][c])) pivot = r;
    [m[c], m[pivot]] = [m[pivot], m[c]];
    for (let r = 0; r < n; r += 1) {
      if (r === c) continue;
      const f = m[r][c] / m[c][c];
      for (let k = c; k <= n; k += 1) m[r][k] -= f * m[c][k];
    }
  }
  const coefficients = m.map((row, i) => row[n] / row[i]).map((v) => (Math.abs(v - Math.round(v)) < 1e-6 ? Math.round(v) : NaN));
  if (coefficients.some((v) => !Number.isFinite(v))) return null;
  let out = '';
  for (let power = n - 1; power >= 0; power -= 1) {
    const c = coefficients[power];
    if (!c) continue;
    const sign = c < 0 ? '-' : (out ? '+' : '');
    const size = Math.abs(c);
    const body = power === 0 ? String(size) : `${size === 1 ? '' : size}${letter}${power > 1 ? `^${power}` : ''}`;
    out += sign + body;
  }
  if (!out) return null;
  // Check at points the interpolation did not use.
  return [0.5, 1.7, -2.3].every((x) => close(evaluateAt(toMathjs(out), { [letter]: x }), evaluateAt(expression, { [letter]: x }))) ? out : null;
};

// --- Plotted points ------------------------------------------------------------

/**
 * The grid points a student can place near a key point: the nearest grid
 * point (what a student aiming at the key places) and every grid point one
 * step from it. A key that is not on the grid is itself never placeable.
 */
const onGrid = (value, step) => Number((Math.round(value / step) * step).toFixed(6));
export const nearestGridPoint = ([x, y], step) => [onGrid(x, step), onGrid(y, step)];
export const gridNeighbours = ([x, y], step) => {
  const [gx, gy] = nearestGridPoint([x, y], step);
  const out = [];
  for (const dx of [-step, 0, step]) {
    for (const dy of [-step, 0, step]) {
      if (dx === 0 && dy === 0) continue;
      out.push([Number((gx + dx).toFixed(6)), Number((gy + dy).toFixed(6))]);
    }
  }
  return out;
};

/** The same function of the same letters (mathjs, sampled). */
export const sameExpression = (left, right) => {
  const a = toMathjs(left);
  const b = toMathjs(right);
  if (a == null || b == null) return false;
  const la = lettersOf(a);
  const lb = lettersOf(b);
  if (!la || !lb || la.join() !== lb.join()) return false;
  for (let round = 0; round < 4; round += 1) {
    const scope = scopeFor(la, round);
    const va = evaluateAt(a, scope);
    const vb = evaluateAt(b, scope);
    if (!Number.isFinite(va) || !Number.isFinite(vb) || !close(va, vb)) return false;
  }
  return true;
};

/**
 * The expression the prompt itself shows, when it is the key's value in
 * another form ("Rewrite $3(x+4)$ without parentheses": the student copies
 * $3(x+4)$). The same mathematics, so a grader that reads values accepts it;
 * whether it answers the question is the prompt's call (classify.mjs).
 */
export const promptExpressionProbes = (key, prompt) => {
  const k = String(key ?? '').trim();
  if (!k || splitRelation(k)) return [];
  const segments = [...String(prompt ?? '').matchAll(/\$([^$]+)\$|\\\(([\s\S]+?)\\\)/g)].map((m) => (m[1] ?? m[2]).trim());
  const norm = (s) => String(s).replace(/\s+/g, '').replace(/\\cdot|\*/g, '');
  const out = [];
  for (const segment of segments) {
    if (splitRelation(segment) || norm(segment) === norm(k)) continue;
    // The key's own factors in another order, or another spelling of the
    // key: not a different form.
    const shape = (v) => (toMathjs(v) || '').replace(/[\s()*]/g, '').split('').sort().join('');
    if (shape(segment) === shape(k)) continue;
    if (!/[+\-*/^()]|\\cdot|\\frac/.test(segment)) continue;
    if (sameExpression(segment, k)) out.push({ kind: 'prompt-expression-copied', behaviour: 'B5', value: segment, sameMath: true });
  }
  return out.filter((probe, index, all) => all.findIndex((other) => other.value === probe.value) === index);
};
