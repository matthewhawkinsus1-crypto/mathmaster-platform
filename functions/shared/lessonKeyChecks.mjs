// THE MATH ENGINE'S CHECK OF A DRAFTED ANSWER KEY, FOR THE TWO ACTIONS IT CHECKS BEST
// (docs/plans/2026-12-17-platform-ai-proposal.md, A3 and F5): solve an equation, and solve a linear system.
//
// The model proposes a key; this code decides whether it is right. The key is put back into every equation; a
// system must have exactly one solution. Anything this cannot judge (a quadratic with two answers, an inequality,
// words, a key it cannot read) is "unchecked", never passed silently, and the teacher sees it as "needs your look".
// A key that is checked and wrong is "failed", with the sentence that goes back to the model. Pure; mathjs only.

import { parse } from './algebra/safeMath.mjs';

const EPSILON = 1e-9;
const close = (a, b) => Math.abs(a - b) <= EPSILON * Math.max(1, Math.abs(a), Math.abs(b));

const CHECKED = (detail) => ({ status: 'checked', detail });
const UNCHECKED = (reason) => ({ status: 'unchecked', reason });
const FAILED = (reason) => ({ status: 'failed', reason });

/** A number from text: 4, -3, 1.5, 3/4, -3/4, 2 1/2 is not read. null when it is not one number. */
export const readNumber = (text) => {
  const raw = String(text ?? '').trim().replace(/^\+/, '');
  // "2 1/2" is a mixed number, not 21/2: two runs of digits split by a space are not one number.
  if (/\d\s+\d/.test(raw)) return null;
  const clean = raw.replace(/\s+/g, '');
  let match = /^(-?\d+(?:\.\d+)?)$/.exec(clean);
  if (match) return Number(match[1]);
  match = /^(-?\d+)\/(\d+)$/.exec(clean);
  if (match && Number(match[2]) !== 0) return Number(match[1]) / Number(match[2]);
  return null;
};

const sidesOf = (equation) => {
  const parts = String(equation ?? '').split('=');
  if (parts.length !== 2 || !parts[0].trim() || !parts[1].trim()) return null;
  try {
    return parts.map((side) => parse(side.replace(/[×·]/g, '*').replace(/÷/g, '/').replace(/−/g, '-')).compile());
  } catch {
    return null;
  }
};
const symbolsOf = (equation) => {
  const names = new Set();
  String(equation).split('=').forEach((side) => {
    try {
      parse(side.replace(/[×·]/g, '*').replace(/÷/g, '/').replace(/−/g, '-')).traverse((node) => { if (node.isSymbolNode && !['pi', 'e'].includes(node.name)) names.add(node.name); });
    } catch { /* an unreadable side is reported by sidesOf */ }
  });
  return [...names];
};
const valueAt = (sides, scope) => {
  try {
    const [left, right] = sides.map((side) => side.evaluate({ ...scope }));
    return typeof left === 'number' && typeof right === 'number' && Number.isFinite(left) && Number.isFinite(right) ? left - right : null;
  } catch {
    return null;
  }
};
// Far to both sides of zero, and not only 0, 1 and 2: x³ − 3x² + 3x − 5 = 0 sits on a straight line there, and is not one.
const TEST_POINTS = Object.freeze([2, -1, -3.5, 7.25, -1009, 997]);
const show = (value) => (Number.isInteger(value) ? String(value) : String(Number(value.toPrecision(10))));

/** The one solution of a linear equation in one unknown, { unknown, value, residual }, or { reason } when this cannot say. */
export const linearSolutionOf = (equation) => {
  const sides = sidesOf(equation);
  if (!sides) return { reason: 'the equation could not be read as two sides with an equals sign' };
  const symbols = symbolsOf(equation);
  if (symbols.length !== 1) return { reason: symbols.length === 0 ? 'the equation has no unknown' : 'the equation has more than one unknown' };
  const [unknown] = symbols;
  // Linear in the unknown: the difference of the sides lies on one line at every test point, so there is one solution.
  const at = [0, 1, ...TEST_POINTS].map((point) => valueAt(sides, { [unknown]: point }));
  if (at.some((value) => value === null)) return { unknown, reason: 'the equation could not be evaluated' };
  const slope = at[1] - at[0];
  if (!TEST_POINTS.every((point, index) => close(at[index + 2], at[0] + slope * point))) return { unknown, reason: 'the equation is not linear, so it may have more than one solution' };
  if (close(slope, 0)) return { unknown, reason: close(at[0], 0) ? 'every value solves this equation' : 'no value solves this equation' };
  return { unknown, value: -at[0] / slope, residual: (value) => valueAt(sides, { [unknown]: value }) };
};

/** One equation in one unknown, and the key a single number: checked by substitution, and by the equation being linear (one solution). */
export const checkSolveEquation = ({ equation, answer }) => {
  const solved = linearSolutionOf(equation);
  if (!solved.unknown) return UNCHECKED(solved.reason);
  const { unknown } = solved;
  const keyText = String(answer ?? '').replace(new RegExp(`^\\s*${unknown}\\s*=\\s*`), '');
  const key = readNumber(keyText);
  if (key === null) return UNCHECKED('the answer is not a single number or fraction');
  if (solved.reason) return UNCHECKED(solved.reason);
  const residual = solved.residual(key);
  if (residual === null) return UNCHECKED('the answer could not be put back into the equation');
  if (!close(residual, 0)) {
    return FAILED(`${unknown} = ${show(key)} does not satisfy ${String(equation).trim()}; the solution of that equation is ${unknown} = ${show(solved.value)}`);
  }
  return CHECKED(`${unknown} = ${show(key)} satisfies ${String(equation).trim()}, which has exactly one solution`);
};

/** The key of a system, "x=3, y=2", "(3, 2)" or { x: 3, y: 2 }, as a map from unknown to number; null when it is not that. */
const readSystemKey = (answer, unknowns) => {
  if (answer && typeof answer === 'object' && !Array.isArray(answer)) {
    const entries = Object.entries(answer).map(([name, value]) => [name, readNumber(String(value))]);
    return entries.length === unknowns.length && entries.every(([name, value]) => unknowns.includes(name) && value !== null) ? Object.fromEntries(entries) : null;
  }
  const text = String(answer ?? '').trim();
  const named = [...text.matchAll(/([A-Za-z])\s*=\s*(-?\d+(?:\.\d+)?(?:\/\d+)?)/g)];
  if (named.length === unknowns.length) {
    const out = Object.fromEntries(named.map(([, name, value]) => [name, readNumber(value)]));
    return unknowns.every((name) => out[name] !== undefined && out[name] !== null) ? out : null;
  }
  const pair = /^\(\s*(-?[\d./]+)\s*,\s*(-?[\d./]+)\s*\)$/.exec(text);
  if (pair && unknowns.length === 2) {
    const [first, second] = [readNumber(pair[1]), readNumber(pair[2])];
    if (first !== null && second !== null) return { [[...unknowns].sort()[0]]: first, [[...unknowns].sort()[1]]: second };
  }
  return null;
};

/** The one solution of two linear equations in two unknowns, { unknowns, solution, parsed }, or { reason } when this cannot say. */
export const linearSystemSolutionOf = (equations) => {
  if (!Array.isArray(equations) || equations.length !== 2) return UNCHECKED('only a system of two equations is checked');
  const parsed = equations.map((equation) => sidesOf(equation));
  if (parsed.some((sides) => !sides)) return UNCHECKED('an equation could not be read as two sides with an equals sign');
  const unknowns = [...new Set(equations.flatMap((equation) => symbolsOf(equation)))].sort();
  if (unknowns.length !== 2) return UNCHECKED('the system must have exactly two unknowns');
  const [u, v] = unknowns;
  // Each equation is a1*u + b1*v = c1: read the coefficients from its values at three points, and refuse one that is not linear.
  const coefficients = [];
  for (const sides of parsed) {
    const f00 = valueAt(sides, { [u]: 0, [v]: 0 });
    const f10 = valueAt(sides, { [u]: 1, [v]: 0 });
    const f01 = valueAt(sides, { [u]: 0, [v]: 1 });
    const f11 = valueAt(sides, { [u]: 1, [v]: 1 });
    const f20 = valueAt(sides, { [u]: 2, [v]: 0 });
    if ([f00, f10, f01, f11, f20].some((value) => value === null)) return UNCHECKED('an equation could not be evaluated');
    const a = f10 - f00;
    const b = f01 - f00;
    if (!close(f11 - f00, a + b) || !close(f20 - f10, a)) return UNCHECKED('an equation is not linear');
    // The same far points for each unknown, and for both together.
    const straight = TEST_POINTS.every((point) => [[point, 0], [0, point], [point, 2 - point], [point, point]].every(([x, y]) => {
      const value = valueAt(sides, { [u]: x, [v]: y });
      return value !== null && close(value, f00 + a * x + b * y);
    }));
    if (!straight) return UNCHECKED('an equation is not linear');
    coefficients.push({ a, b, c: -f00 });
  }
  const determinant = coefficients[0].a * coefficients[1].b - coefficients[1].a * coefficients[0].b;
  if (close(determinant, 0)) return UNCHECKED('the system does not have exactly one solution');
  const solution = {
    [u]: (coefficients[0].c * coefficients[1].b - coefficients[1].c * coefficients[0].b) / determinant,
    [v]: (coefficients[0].a * coefficients[1].c - coefficients[1].a * coefficients[0].c) / determinant,
  };
  return { unknowns, solution, parsed };
};

/** Two linear equations in two unknowns with exactly one solution, and a key that satisfies both. */
export const checkSolveLinearSystem = ({ equations, answer }) => {
  const solved = linearSystemSolutionOf(equations);
  if (!solved.solution) return solved;
  const { unknowns, solution, parsed } = solved;
  const [u, v] = unknowns;
  const key = readSystemKey(answer, unknowns);
  if (!key) return UNCHECKED(`the answer is not a value for each of ${u} and ${v}`);
  for (let index = 0; index < 2; index += 1) {
    const residual = valueAt(parsed[index], key);
    if (residual === null) return UNCHECKED('the answer could not be put back into the equations');
    if (!close(residual, 0)) {
      return FAILED(`${u} = ${show(key[u])}, ${v} = ${show(key[v])} does not satisfy ${String(equations[index]).trim()}; the one solution of the system is ${u} = ${show(solution[u])}, ${v} = ${show(solution[v])}`);
    }
  }
  return CHECKED(`${u} = ${show(key[u])}, ${v} = ${show(key[v])} satisfies both equations, and the system has exactly one solution`);
};
