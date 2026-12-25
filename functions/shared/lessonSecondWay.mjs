/*
 * SOLVING A LESSON'S QUESTION A SECOND WAY (slice A5 of docs/plans/2026-12-22-built-in-ai-design.md; used by
 * lessonAnswerCheck.mjs). It shares no solving code with the tools or their marking, so when both give one answer, that says something.
 *
 *   solveRelation       one unknown; straight-line expressions, with absolute values if there are any; =, <, >, ≤, ≥; chains
 *                       (−3 ≤ x < 5), "and", "or". The answer is the whole solution set, as intervals of the number line.
 *   solveLinearSystem   as many straight-line equations as unknowns, two or three.
 *   linearRow           two sides of a relation as numbers beside the unknowns, for lessonHalfPlanes.mjs.
 *
 * Neither guesses: what cannot be read or is not made of straight lines gives { reason }. Pure; mathjs only.
 */
import { latexToExpression } from './algebra/latexToExpression.mjs';
import { parse } from './algebra/safeMath.mjs';

const EPSILON = 1e-9;
const close = (a, b) => Math.abs(a - b) <= EPSILON * Math.max(1, Math.abs(a), Math.abs(b));

/** The signs an author may write, as one plain spelling. */
export const plainRelation = (value) => String(value ?? '')
  .replace(/\\left|\\right/g, '').replace(/\\(?:leq|le)(?![a-z])/g, '<=').replace(/\\(?:geq|ge)(?![a-z])/g, '>=').replace(/\\lt(?![a-z])/g, '<').replace(/\\gt(?![a-z])/g, '>')
  .replace(/\\lor(?![a-z])|\\(?:text|mathrm)\s*\{\s*or\s*\}/g, ' or ').replace(/\\land(?![a-z])|\\(?:text|mathrm)\s*\{\s*and\s*\}/g, ' and ')
  .replace(/≤/g, '<=').replace(/≥/g, '>=').replace(/−/g, '-').replace(/\\[,;: ]/g, ' ');

/*
 * Dividing by the unknown is not read: (x² − 49)/(x − 7) is a straight line everywhere except at 7, where it is nothing at all,
 * and points between the marks would never notice. The same for a power other than 1, 2, 3 … of the unknown.
 */
const SIGNS = new Set(['+', '-', '*', '/', '^']);
const holdsUnknown = (node) => node.filter((one) => one.type === 'SymbolNode' && one.name !== 'pi').length > 0;
const isPositiveWhole = (node) => node.type === 'ConstantNode' && Number.isInteger(node.value) && node.value > 0;
const hasAHole = ({ op, args }) => (op === '/' && holdsUnknown(args[1])) || (op === '^' && args.some(holdsUnknown) && !isPositiveWhole(args[1]));

const ALLOWED = new Set(['OperatorNode', 'ParenthesisNode', 'ConstantNode', 'SymbolNode', 'FunctionNode']);

/** A side of a relation: its value at a number, its unknowns, and what stands inside each absolute value, innermost first. */
const readSide = (source) => {
  const bars = latexToExpression(source).replace(/−/g, '-').replace(/\|([^|]+)\|/g, 'abs($1)');
  if (!bars.trim() || bars.includes('|')) return null;
  let tree;
  try { tree = parse(bars); } catch { return null; }
  const names = new Set();
  const insides = [];
  let readable = true;
  tree.traverse((node, path, parent) => {
    if (!ALLOWED.has(node.type)) readable = false;
    if (node.type === 'OperatorNode' && (!SIGNS.has(node.op) || hasAHole(node))) readable = false;
    if (node.type === 'FunctionNode') {
      if (node.fn?.name === 'abs' && node.args.length === 1) insides.unshift(node.args[0]);
      else readable = false;
    }
    if (node.type === 'SymbolNode' && !(parent?.type === 'FunctionNode' && path === 'fn') && node.name !== 'pi') names.add(node.name);
  });
  if (!readable) return null;
  return { code: tree.compile(), names, insides: insides.map((node) => node.compile()) };
};
const valueOf = (code, scope) => {
  try {
    const value = code.evaluate({ ...scope });
    return typeof value === 'number' && Number.isFinite(value) ? value : null;
  } catch { return null; }
};

/** Points that lie between the marks, near and far, for one stretch of the number line. */
const pointsBetween = (from, to) => {
  if (from === null && to === null) return [-1009, -3.5, 0, 1, 7.25, 997];
  if (from === null) return [to - 1009, to - 7.25, to - 2, to - 0.5];
  if (to === null) return [from + 0.5, from + 2, from + 7.25, from + 1009];
  return [0.1, 0.35, 0.5, 0.9].map((part) => from + (to - from) * part);
};
const stretches = (marks) => [...marks, null].map((to, index) => [index === 0 ? null : marks[index - 1], to]);
const sorted = (marks) => marks.slice().sort((a, b) => a - b).filter((mark, index, all) => index === 0 || !close(mark, all[index - 1]));

/** Where a function made of straight pieces, bending only at `bends`, is zero. null when it is not made of straight pieces. */
const zerosOf = (at, bends) => {
  const zeros = [];
  for (const [from, to] of stretches(bends)) {
    const points = pointsBetween(from, to);
    const values = points.map(at);
    if (values.some((value) => value === null)) return null;
    const [x0, x1] = [points[0], points.at(-1)];
    const slope = (values.at(-1) - values[0]) / (x1 - x0);
    if (!points.every((x, index) => close(values[index], values[0] + slope * (x - x0)))) return null;
    if (close(values[0], values.at(-1)) && Math.abs(slope) < EPSILON) continue;
    const zero = x0 - values[0] / slope;
    if ((from === null || zero >= from - EPSILON) && (to === null || zero <= to + EPSILON)) zeros.push(zero);
  }
  return zeros;
};

const HOLDS = { '=': (d) => d === 0, '<': (d) => d < 0, '>': (d) => d > 0, '<=': (d) => d <= 0, '>=': (d) => d >= 0 };

/** { unknown, pieces, equation } with pieces [{ min, max, minClosed, maxClosed }], null for no end; or { reason }. */
export const solveRelation = (source) => {
  const clauses = plainRelation(source).split(/\s+or\s+/i).map((clause) => clause.split(/\s+and\s+/i));
  const tests = [];
  const names = new Set();
  const insides = [];
  for (const clause of clauses) {
    const group = [];
    for (const chain of clause) {
      const parts = chain.split(/(<=|>=|=|<|>)/);
      if (parts.length < 3) return { reason: 'it could not be read as an equation or an inequality' };
      const sides = parts.filter((_, index) => index % 2 === 0).map(readSide);
      if (sides.some((side) => !side)) return { reason: 'it is not made of straight-line expressions and absolute values' };
      sides.forEach((side) => { side.names.forEach((name) => names.add(name)); insides.push(...side.insides); });
      parts.forEach((sign, index) => { if (index % 2) group.push({ sign, left: sides[(index - 1) / 2].code, right: sides[(index + 1) / 2].code }); });
    }
    tests.push(group);
  }
  if (names.size !== 1) return { reason: names.size ? 'it has more than one unknown' : 'it has no unknown' };
  const [unknown] = names;
  const NOT_STRAIGHT = { reason: 'it is not made of straight-line expressions and absolute values' };
  let bends = [];
  for (const inside of insides) {
    const zeros = zerosOf((x) => valueOf(inside, { [unknown]: x }), bends);
    if (!zeros) return NOT_STRAIGHT;
    bends = sorted([...bends, ...zeros]);
  }
  const difference = ({ left, right }, x) => {
    const [a, b] = [left, right].map((code) => valueOf(code, { [unknown]: x }));
    if (a === null || b === null) return null;
    return close(a, b) ? 0 : a - b;
  };
  // A bend needs no mark of its own: the answer can change only where two sides are equal.
  let marks = [];
  for (const one of tests.flat()) {
    const zeros = zerosOf((x) => difference(one, x), bends);
    if (!zeros) return NOT_STRAIGHT;
    marks = [...marks, ...zeros];
  }
  marks = sorted(marks);
  const holds = (x) => tests.some((group) => group.every((one) => HOLDS[one.sign](difference(one, x))));
  // The number line in order: stretch, mark, stretch, mark … each in or out of the solution set.
  const pieces = [];
  let open = null;
  stretches(marks).forEach(([from, to]) => {
    const inside = holds(pointsBetween(from, to)[1]);
    if (inside && !open) open = { min: from, minClosed: false };
    if (!inside && open) { pieces.push({ ...open, max: from, maxClosed: true }); open = null; }
    if (to === null) { if (open) pieces.push({ ...open, max: null, maxClosed: false }); return; }
    const onMark = holds(to);
    if (onMark && !open) open = { min: to, minClosed: true };
    if (!onMark && open) { pieces.push({ ...open, max: to, maxClosed: false }); open = null; }
  });
  return { unknown, pieces, equation: tests.flat().every((one) => one.sign === '=') };
};

export const sameSolutionSet = (one, other) => one.length === other.length && one.every((piece, index) => (
  ['min', 'max'].every((end) => (piece[end] === null || other[index][end] === null ? piece[end] === other[index][end] : close(piece[end], other[index][end])))
  && piece.minClosed === other[index].minClosed && piece.maxClosed === other[index].maxClosed));

const readEquation = (equation) => {
  const sides = plainRelation(equation).split('=').map(readSide);
  return sides.length === 2 && sides.every((side) => side && !side.insides.length) ? sides : null;
};
/** The numbers beside the unknowns, and the number alone: 2x + 3y = 7 is [2, 3, 7]. null when the equation is not linear. */
const rowOf = ([left, right], unknowns) => {
  const at = (point) => {
    const scope = Object.fromEntries(unknowns.map((name, index) => [name, point[index] ?? 0]));
    const [a, b] = [left, right].map((side) => valueOf(side.code, scope));
    return a === null || b === null ? null : a - b;
  };
  const start = at(unknowns.map(() => 0));
  const slopes = unknowns.map((_, index) => at(unknowns.map((__, other) => (other === index ? 1 : 0))) - start);
  const straight = start !== null && [[2, 3, -5], [-7.5, 11, 0.25], [1009, 997, -983], [-3, -3, -3]].every((point) => {
    const value = at(point);
    return value !== null && close(value, slopes.reduce((sum, slope, index) => sum + slope * point[index], start));
  });
  return straight ? [...slopes, -start] : null;
};

/** [2, 3, 7] for 2x + 3y and 7, or null when a side is not a straight-line expression in these unknowns only. */
export const linearRow = (left, right, unknowns) => {
  const sides = [left, right].map(readSide);
  if (sides.some((side) => !side || side.insides.length || [...side.names].some((name) => !unknowns.includes(name)))) return null;
  return rowOf(sides, unknowns);
};

/** Are the two lists the same equations, in any order and in any form (2x + 2y = 4 is x + y = 2)? null when one cannot be read. */
export const sameEquations = (one, other, unknowns) => {
  const [left, right] = [one, other].map((equations) => equations.map((equation) => {
    const sides = readEquation(equation);
    if (!sides || sides.some((side) => [...side.names].some((name) => !unknowns.includes(name)))) return null;
    const row = rowOf(sides, unknowns);
    const lead = row?.slice(0, -1).find((value) => Math.abs(value) > EPSILON);
    return lead ? row.map((value) => value / lead) : null;
  }));
  if ([...left, ...right].some((row) => !row)) return null;
  const has = (rows, row) => rows.some((candidate) => candidate.every((value, index) => close(value, row[index])));
  return left.every((row) => has(right, row)) && right.every((row) => has(left, row));
};

/** { unknowns, kind: 'one' | 'none' | 'infinite', solution }, or { reason }. */
export const solveLinearSystem = (equations) => {
  const count = equations.length;
  if (count < 2 || count > 3) return { reason: 'only two or three equations are solved' };
  const read = equations.map(readEquation);
  if (read.some((sides) => !sides)) return { reason: 'an equation could not be read' };
  const unknowns = [...new Set(read.flat().flatMap((side) => [...side.names]))].sort();
  if (unknowns.length !== count) return { reason: `it has ${count} equations and ${unknowns.length} unknowns` };
  const matrix = read.map((sides) => rowOf(sides, unknowns));
  if (matrix.some((row) => !row)) return { reason: 'an equation is not linear' };
  // Clear one column at a time, from the largest number in it.
  let rank = 0;
  for (let column = 0; column < count; column += 1) {
    const best = matrix.slice(rank).reduce((at, row, index) => (Math.abs(row[column]) > Math.abs(matrix[at][column]) ? rank + index : at), rank);
    if (rank >= count || Math.abs(matrix[best][column]) < EPSILON) continue;
    [matrix[rank], matrix[best]] = [matrix[best], matrix[rank]];
    matrix[rank] = matrix[rank].map((value) => value / matrix[rank][column]);
    matrix.forEach((row, index) => { if (index !== rank) matrix[index] = row.map((value, at) => value - row[column] * matrix[rank][at]); });
    rank += 1;
  }
  if (rank < count) return { unknowns, kind: matrix.slice(rank).some((row) => Math.abs(row[count]) > EPSILON) ? 'none' : 'infinite' };
  return { unknowns, kind: 'one', solution: Object.fromEntries(unknowns.map((name, index) => [name, matrix[index][count]])) };
};
