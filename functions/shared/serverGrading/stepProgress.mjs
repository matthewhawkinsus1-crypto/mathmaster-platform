/*
 * DOES THIS ALGEBRA STEP BRING THE WORK CLOSER TO A SOLUTION?
 *
 * Step credit is for progress. A step can be correct and make none: it earns
 * nothing then, is never called wrong, spends no try, and the work goes on
 * from it. The workspaces and the server both ask here
 * (stepAlgebraStepVerification.mjs), so both record the same credit.
 *
 * A REWRITE makes progress when it leaves less to do on its side of the
 * equation: fewer numbers and letters, or one fewer sum to multiply out or
 * divide through, or a smaller denominator, or fewer brackets. So does writing
 * a perfect square as a square. Some useful rewrites do not (terms put in
 * another order, a common factor taken out, a middle term split, fractions
 * given one denominator): those earn from a small allowance for the whole
 * question (SHAPE_ALLOWANCE).
 *
 * A BALANCED MOVE makes progress when the simplified work is smaller than it
 * has ever been, or a letter is alone on its side for the first time. One the engine calls productive, or that makes the numbers
 * smaller or turns a term like -x round, spends TURN_ALLOWANCE when the work is no smaller. One that adds
 * what completes a square, or clears a denominator, spends the reshaping
 * allowance. One that comes back to work already seen makes none.
 *
 * Progress is measured from the furthest each side has been, so taking work
 * apart and putting it back earns nothing, and what follows a step that earned
 * nothing earns as soon as it goes further; the arithmetic after such a move
 * spends the reshaping allowance. Multiplying out leaves small steps
 * to tidy, and TIDY_STEPS of them earn.
 *
 * `algebraState.progress` keeps this between steps:
 *   start            the equation the work opens on, in short
 *   shapes, turns    what each allowance has used
 *   tidy             the small steps multiplying out has left
 *   low              for each side, the least of each measure written since the
 *                    last move that earned, and whether its square was written
 *   best, numbers    the least simplified size reached, and its numbers multiplied
 *   away             the fewest terms like -x reached
 *   alone            the most letters left alone on a side
 *   idle             whether the last move earned nothing
 *   seen             the simplified work each move reached, in short
 */
import { applyBalancedOperation, simplifyExpression, splitAdditiveTerms } from '../algebra/algebraAstEngine.mjs';
import { parse } from '../algebra/safeMath.mjs';

/** What reshaping may use on one question: 1 each, or 2 where the work has no fraction, power or root. */
export const SHAPE_ALLOWANCE = 2;
/** How many productive moves that get no further may earn on one question. */
export const TURN_ALLOWANCE = 2;
/** How many small tidying steps each sum multiplied out leaves. */
export const TIDY_STEPS = 2;
/** How many reached states a question remembers. */
export const SEEN_LIMIT = 40;

const read = (expression) => {
  try {
    return parse(String(expression));
  } catch {
    return null;
  }
};
const unwrap = (node) => {
  let current = node;
  while (current?.isParenthesisNode) current = current.content;
  return current;
};
const isSum = (node) => {
  const inner = unwrap(node);
  return Boolean(inner?.isOperatorNode) && ['add', 'subtract'].includes(inner.fn) && inner.args.length === 2;
};

/**
 * What is left to do in these expressions: `leaves`, the numbers and letters
 * written; `groups`, the sums that sit inside a product, a fraction, a power
 * or after a minus sign; `denominator`, the numeric denominators multiplied;
 * `brackets`, the brackets written;
 * `letters`, the letters used; `structured`, whether there is a fraction, decimal, power, root or absolute
 * value.
 */
export const measureWork = (expressions) => {
  const size = { leaves: 0, groups: 0, denominator: 1, brackets: 0, letters: new Set(), structured: false };
  expressions.forEach((expression) => {
    const root = read(expression);
    if (!root) { size.leaves += String(expression).length; return; }
    root.traverse((node, path, parent) => {
      if (node.isParenthesisNode) size.brackets += 1;
      if (node.isConstantNode) {
        size.leaves += 1;
        if (!Number.isInteger(Number(node.value))) size.structured = true;
      }
      if (node.isSymbolNode && !(parent?.isFunctionNode && path === 'fn')) {
        size.leaves += 1;
        size.letters.add(node.name);
      }
      if (node.isFunctionNode) size.structured = true;
      if (!node.isOperatorNode) return;
      if (node.fn === 'pow') size.structured = true;
      if (node.fn === 'divide') {
        size.structured = true;
        let below = unwrap(node.args[1]);
        if (below?.isOperatorNode && below.fn === 'unaryMinus') below = unwrap(below.args[0]);
        if (below?.isConstantNode) size.denominator *= Math.max(1, Math.abs(Number(below.value)) || 1);
      }
      if (['multiply', 'divide', 'pow', 'unaryMinus'].includes(node.fn)) size.groups += node.args.filter(isSum).length;
      if (node.fn === 'subtract' && isSum(node.args[1])) size.groups += 1;
    });
  });
  return size;
};

const hasLetter = (expression) => {
  let found = false;
  read(expression)?.traverse((node, path, parent) => {
    if (node.isSymbolNode && !(parent?.isFunctionNode && path === 'fn')) found = true;
  });
  return found;
};

const simplified = (expressions) => expressions.map((expression) => {
  try {
    return simplifyExpression(expression);
  } catch {
    return expression;
  }
});
/** The size of the work once each side is simplified. */
export const simplifiedSize = (expressions) => measureWork(simplified(expressions)).leaves;

/** A text short enough to keep forty of. */
const short = (value) => {
  let hash = 5381;
  for (const character of String(value).replace(/\s/g, '')) hash = (hash * 33 + character.codePointAt(0)) % 2 ** 48;
  return hash.toString(36);
};
const workKey = (expressions) => short(simplified(expressions).join('|'));

/** The whole numbers written, multiplied: 4x = 16 is 64, and 2x = 8 is 16. */
const numbersWritten = (expressions) => {
  let product = 1;
  simplified(expressions).forEach((expression) => read(expression)?.traverse((node) => {
    if (node.isConstantNode) product *= Math.max(1, Math.abs(Number(node.value)) || 1);
  }));
  return product;
};

/** The terms that take a letter away, as in 3 - x. */
const lettersTakenAway = (expressions) => simplified(expressions).reduce((count, expression) => {
  try {
    return count + splitAdditiveTerms(expression).filter((term) => term.sign < 0 && hasLetter(term.magnitudeText)).length;
  } catch {
    return count;
  }
}, 0);

/** How many sides are one letter, found nowhere else: x = 36/11 has one, x = 5 - x none. */
const lettersAlone = (expressions) => {
  const sides = simplified(expressions).map((expression) => unwrap(read(expression)));
  const uses = {};
  sides.forEach((side) => side?.traverse((node) => { if (node.isSymbolNode) uses[node.name] = (uses[node.name] || 0) + 1; }));
  const alone = sides.filter((side) => side?.isSymbolNode).map((side) => side.name);
  return alone.filter((name) => alone.filter((other) => other === name).length === uses[name]).length;
};

/** Is a sum with a letter in it written as a power here, as (x + 3)^2 is? */
const writesSquare = (expression) => {
  let found = false;
  read(expression)?.traverse((node) => {
    if (node.isOperatorNode && node.fn === 'pow' && isSum(node.args[0]) && hasLetter(node.args[0].toString()) && Number(unwrap(node.args[1])?.value) >= 2) found = true;
  });
  return found;
};
/** Is this only numbers, added, with a fraction among them? */
const isFractionSum = (expression) => !hasLetter(expression) && isSum(read(expression)) && measureWork([expression]).denominator > 1;

/** What this module keeps on a saved state, for a caller that replaces the rest of it. */
export const keptProgress = (record) => {
  const progress = record?.algebraState?.progress;
  return progress ? { progress } : {};
};

const PROGRESS = 'progress';
const SHAPE = 'shape';
const NONE = 'none';

/** What a rewrite of `before` into `after` (matching lists of expressions) does. */
export const rewriteEffect = (before, after) => {
  const from = measureWork(before);
  const to = measureWork(after);
  if (to.groups < from.groups && to.leaves <= 2 * from.leaves + 2) return PROGRESS;
  if (to.groups === from.groups) {
    if (to.leaves < from.leaves) return PROGRESS;
    // Halved at least: a fraction brought down one factor at a time is one simplification.
    if (to.leaves === from.leaves && to.denominator * 1.9 < from.denominator) return PROGRESS;
    if (to.leaves === from.leaves && to.denominator === from.denominator && to.brackets < from.brackets) return PROGRESS;
  }
  // A side that is only numbers is reshaped only to add fractions; anything
  // longer helps only where there is a fraction, power or root to work on.
  const useful = after.every((expression, index) => expression === before[index] || hasLetter(expression) || isFractionSum(before[index]));
  return useful && (to.leaves <= from.leaves || (from.structured && to.leaves <= 2 * from.leaves + 2)) ? SHAPE : NONE;
};

/** Is this balanced operation the engine's idea of a helpful one, on any pair of neighbouring expressions? */
export const relationMoveIsProductive = ({ before, transition }) => {
  const chosen = Array.isArray(transition.branchIndices) ? transition.branchIndices : null;
  return (before?.branches || []).some((branch, index) => (!chosen || chosen.includes(index))
    && branch.expressions.slice(1).some((right, position) => {
      try {
        return applyBalancedOperation({
          equationState: { left: branch.expressions[position], right, variable: before.variable },
          operation: transition.operation,
          operand: transition.operandExpression,
        }).productive;
      } catch {
        return false;
      }
    }));
};

const MEASURES = ['groups', 'leaves', 'denominator', 'brackets'];
const lowOf = (expression) => [...MEASURES.map((name) => measureWork([expression])[name]), writesSquare(expression) ? 1 : 0];
const lower = (one, other) => one.map((value, index) => (index < MEASURES.length ? Math.min(value, other[index]) : Math.max(value, other[index])));

const storedNumber = (value) => (Number.isFinite(value) && value > 0 ? value : 0);
/** What the record keeps, or a fresh start from the line in front of the student where it keeps nothing. */
const readProgress = (record, before, start) => {
  const kept = record?.algebraState?.progress || {};
  // Another equation of the same question (the second intercept) has its own
  // way to go; what the allowances have used stays used.
  const saved = kept.start === start ? kept : { shapes: kept.shapes, turns: kept.turns, seen: kept.seen };
  const low = Array.isArray(saved.low) && saved.low.length === before.length
    && saved.low.every((entry) => Array.isArray(entry?.side) && entry.side.length === MEASURES.length + 1 && entry.side.every((value) => Number.isFinite(value) && value >= 0));
  return {
    start,
    shapes: storedNumber(saved.shapes),
    turns: storedNumber(saved.turns),
    tidy: storedNumber(saved.tidy),
    // One object a side: Firestore does not store a list inside a list.
    low: low ? saved.low : before.map((expression) => ({ side: lowOf(expression) })),
    best: storedNumber(saved.best) || simplifiedSize(before),
    numbers: storedNumber(saved.numbers) || numbersWritten(before),
    away: Number.isFinite(saved.away) && saved.away >= 0 ? saved.away : lettersTakenAway(before),
    alone: Number.isFinite(saved.alone) && saved.alone >= 0 ? saved.alone : lettersAlone(before),
    idle: saved.idle === true,
    seen: Array.isArray(saved.seen) && saved.seen.length ? saved.seen.map(String) : [workKey(before)],
  };
};

/**
 * One verified step.
 *
 *   kind        'rewrite', 'move' (a balanced operation), 'factor' (the
 *               Factor tool: at least a reshaping) or 'structure' (a split, a
 *               root, a power, a claim: always progress)
 *   before, after  the expressions of each state, in order
 *   startKey    the equation this work opens on
 *   productive  the engine's word on a balanced move
 *
 * Returns { earns, progress }: `progress` is what the saved algebraState carries.
 */
export const stepProgress = ({ record, kind, before, after, startKey = '', productive = false }) => {
  const saved = readProgress(record, before, short(startKey));
  if (kind === 'move' || kind === 'structure') {
    const key = workKey(after);
    const size = simplifiedSize(after);
    const numbers = numbersWritten(after);
    const away = lettersTakenAway(after);
    const alone = lettersAlone(after);
    const seen = [...saved.seen.filter((entry) => entry !== key), key].slice(-SEEN_LIMIT);
    // What was written is a new thing to tidy, so the low marks start again.
    const moved = (spent = {}, best = Math.min(saved.best, size)) => ({
      earns: true,
      progress: { ...saved, ...spent, low: after.map((expression) => ({ side: lowOf(expression) })), best, numbers: Math.min(saved.numbers, numbers), away: Math.min(saved.away, away), alone: Math.max(saved.alone, alone), idle: false, seen },
    });
    const none = { earns: false, progress: { ...saved, idle: true, seen } };
    // Branches, or a power multiplied out, are longer: a new stretch of work.
    if (kind === 'structure') return moved({}, size);
    if (saved.seen.includes(key)) return none;
    if (size < saved.best || alone > saved.alone) return moved();
    const work = measureWork(simplified(before));
    const from = work.leaves;
    const smaller = numbers < saved.numbers || away < saved.away;
    // With one letter and nothing structured, only a move that goes no further back can be a turn.
    const turn = work.structured || work.letters.size > 1
      ? productive || size < from || (size === from && smaller)
      : size === saved.best && size === from && smaller;
    if (turn && saved.turns < TURN_ALLOWANCE) return moved({ turns: saved.turns + 1 });
    return work.structured && saved.shapes < SHAPE_ALLOWANCE ? moved({ shapes: saved.shapes + 1 }) : none;
  }

  const sides = after.map((_, index) => index).filter((index) => after[index] !== before[index]);
  const pick = (list) => sides.map((index) => list[index]);
  const rewritten = (spent = {}) => ({
    earns: true,
    progress: { ...saved, ...spent, low: saved.low.map((entry, index) => (sides.includes(index) ? { side: lower(entry.side, lowOf(after[index])) } : entry)) },
  });
  const from = measureWork(pick(before));
  const effect = rewriteEffect(pick(before), pick(after));
  // Below everything written on that side since the last move, in a measure this lowers.
  const further = sides.some((index) => {
    const was = lowOf(before[index]);
    const now = lowOf(after[index]);
    return MEASURES.some((_, measure) => now[measure] < was[measure] && now[measure] < saved.low[index].side[measure]);
  });
  if (effect === PROGRESS && further) return rewritten(measureWork(pick(after)).groups < from.groups ? { tidy: saved.tidy + TIDY_STEPS } : {});
  if (sides.some((index) => writesSquare(after[index]) && !saved.low[index].side.at(-1))) return rewritten();
  if (effect === PROGRESS && saved.tidy) return rewritten({ tidy: saved.tidy - 1 });
  // The arithmetic after a move that earned nothing uses the reshaping allowance.
  const tidiesIdleMove = effect === PROGRESS && saved.idle;
  const cost = from.structured || tidiesIdleMove ? 1 : SHAPE_ALLOWANCE;
  if ((effect === SHAPE || tidiesIdleMove || kind === 'factor') && saved.shapes + cost <= SHAPE_ALLOWANCE) return rewritten({ shapes: saved.shapes + cost });
  return { earns: false, progress: saved };
};
