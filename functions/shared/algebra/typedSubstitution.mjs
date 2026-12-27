/*
 * TYPED SUBSTITUTION: WHERE THE BOXES GO, WHAT A TYPED BOX MEANS, AND THE LINE IT MAKES.
 *
 * The student picks a variable; every occurrence of it becomes an empty box;
 * the student types the parentheses and the value into each box. This module
 * is the one definition of that step (design:
 * docs/plans/2026-12-20-solver-typed-substitution-design.md, section 2.3 "the
 * rule, exactly"). The device runs it to answer each box at once; the server's
 * step verifier will run the same function on the raw step (a later slice).
 * Pure: the hardened mathjs instance and the shared algebra engine.
 *
 * A box is judged in this order:
 *
 *   1. Readable first. Empty, too long, unreadable, unbalanced, a trailing
 *      full stop, or anything outside the pair -> a REMINDER, never compared
 *      by value.
 *   2. Has the pair? The typed text is "(u)", optionally after a · or *, or
 *      the variable's parent already draws the parentheses (a function's
 *      argument, f(x); a variable already in parentheses, 2(x)) -> judged by
 *      value: u equal to the given -> ACCEPTED; equal to another given
 *      variable's value -> MISTAKE (wrong variable); else MISTAKE (wrong value).
 *   3. No pair, delimited position: the variable's own node is the whole group
 *      (a whole numerator or denominator, a whole exponent, a whole radicand).
 *      The drawn line already groups it -> REMINDER.
 *   4. No pair, inline position (a factor, a term, the right of a minus, the
 *      base of a power, a factor inside a denominator). The typed text is
 *      spliced in the variable's place within the innermost delimited group,
 *      written the way the board draws it (a number before a letter with no
 *      sign between them), and that reading is compared with the same group
 *      holding "(u)", both evaluated at fixed sample points (every other
 *      letter sampled). Any difference, or a reading that cannot be parsed ->
 *      MISTAKE; all agree -> REMINDER. When no letter remains the line is
 *      evaluated once and the readings can coincide (x² at x = 1/2); that is
 *      bounded, because a box commits only with its pair.
 *
 * Student text is data: every typed entry is bounded in length before it is
 * parsed, and parsed only by the hardened instance (safeMath.mjs).
 */
import { OperatorNode, ParenthesisNode, SymbolNode, evaluate, parse } from './safeMath.mjs';
import { expressionsEquivalent, latexToExpression } from './algebraAstEngine.mjs';

export const SUBSTITUTION_VERDICTS = Object.freeze({ ACCEPTED: 'accepted', REMINDER: 'reminder', MISTAKE: 'mistake' });
const { ACCEPTED, REMINDER, MISTAKE } = SUBSTITUTION_VERDICTS;

/** The reasons a box is answered with, by verdict. */
export const SUBSTITUTION_REASONS = Object.freeze({
  // accepted
  VALUE: 'value',
  // reminders: nothing is wrong with the mathematics yet
  EMPTY: 'empty',
  TOO_LONG: 'tooLong',
  UNREADABLE: 'unreadable',
  UNBALANCED: 'unbalanced',
  FULL_STOP: 'fullStop',
  OUTSIDE_PAIR: 'outsidePair',
  NEEDS_PAIR: 'needsPair',
  // mistakes
  WRONG_VALUE: 'wrongValue',
  WRONG_VARIABLE: 'wrongVariable',
  MEANING_CHANGES: 'meaningChanges',
});
const R = SUBSTITUTION_REASONS;

/** The longest entry a box reads; longer is a reminder, never parsed. */
export const MAX_BOX_LENGTH = 160;

// Functions the board draws without parentheses: the argument is delimited by
// the radical sign or the bars. Every other function draws its own parentheses.
const DRAWN_WITHOUT_PARENTHESES = new Set(['sqrt', 'nthRoot', 'cbrt', 'abs']);
const PLACEHOLDER = 'MMSUBSTITUTIONBOX';
const SAMPLE_PROBES = Object.freeze([-7, -3, -1, 2, 5, 11]);
const TOLERANCE = 1e-9;

const text = (value) => String(value ?? '');

// --- reading the board --------------------------------------------------------------

const splitEquation = (equation) => {
  const raw = text(equation);
  const parts = raw.split('=');
  if (parts.length !== 2) throw new Error('A substitution needs one equation with one equals sign.');
  return { left: latexToExpression(parts[0].trim()), right: latexToExpression(parts[1].trim()) };
};

const isVariableNode = (node, variable) => node?.type === 'SymbolNode' && node.name === variable;

// How a node sits in a parent that is not a parenthesis: does the parent draw
// a group around it?
const relationInParent = (parent, node) => {
  if (!parent) return 'inline';
  if (parent.type === 'FunctionNode') {
    return DRAWN_WITHOUT_PARENTHESES.has(parent.fn?.name) ? 'delimited' : 'parenthesised';
  }
  if (parent.type === 'OperatorNode') {
    if (parent.fn === 'divide') return 'delimited';
    if (parent.fn === 'pow') return parent.args[1] === node ? 'delimited' : 'inline';
  }
  return 'inline';
};

/*
 * How chain[index] sits in chain[index - 1] (chain: the root, its descendants,
 * down to a node). A parenthesis is a pair the board draws, EXCEPT where it
 * stands for a fraction part, an exponent or a radicand: the LaTeX reader
 * (latexToExpression) writes \frac{3}{x} as ((3)/(x)) and 2^{x} as 2^(x), and
 * the board draws a bar or a raised exponent there, never parentheses. So a run
 * of parentheses directly under a fraction bar, an exponent or a radical is
 * that position's own grouping ("delimited"): a value typed into it without
 * its own pair is a reminder, never accepted. Only a parenthesis anywhere else
 * (2(x), (x)^2, f(x)) is a pair the student does not have to type again.
 *
 * An author who really typed parentheses in a denominator (\frac{3}{(x)},
 * \frac{3}{\left(x\right)}) cannot be told apart from the reader's own
 * wrapping by the tree alone, and need not be: there a bare value is a
 * reminder (the student is asked for the pair, which is never wrong), and a
 * value in its pair is accepted. Only the stricter reading is ever applied.
 */
const relationOf = (chain, index) => {
  const parent = chain[index - 1];
  const node = chain[index];
  if (!parent) return 'inline';
  if (parent.type !== 'ParenthesisNode') return relationInParent(parent, node);
  let outermost = index - 1;
  while (outermost > 0 && chain[outermost - 1].type === 'ParenthesisNode') outermost -= 1;
  return relationInParent(chain[outermost - 1], chain[outermost]) === 'delimited' ? 'delimited' : 'parenthesised';
};

// Every occurrence of the variable on a side, in reading order, with the chain
// of ancestors from the side's root to it.
const occurrences = (root, variable) => {
  const found = [];
  const walk = (node, ancestors) => {
    if (isVariableNode(node, variable)) {
      found.push({ node, ancestors });
      return;
    }
    const children = node.type === 'ParenthesisNode' ? [node.content]
      : Array.isArray(node.args) ? node.args
        : [];
    for (const child of children) walk(child, [...ancestors, node]);
  };
  walk(root, []);
  return found;
};

/**
 * Where the boxes go: every occurrence of `variable` in the equation, left side
 * first, in reading order. Each says whether its parent already groups it
 * ("delimited": a whole numerator, denominator, exponent or radicand) or draws
 * the parentheses itself ("pairSupplied": a function's argument, a variable
 * already in parentheses).
 */
export const substitutionBoxes = (equation, variable) => {
  const sides = splitEquation(equation);
  const boxes = [];
  for (const side of ['left', 'right']) {
    for (const { node, ancestors } of occurrences(parse(sides[side]), variable)) {
      const relation = relationOf([...ancestors, node], ancestors.length);
      boxes.push({ index: boxes.length, side, delimited: relation === 'delimited', pairSupplied: relation === 'parenthesised' });
    }
  }
  return boxes;
};

// --- reading a typed box ------------------------------------------------------------

// Light normalisation of what the box holds, keeping its parentheses as typed.
const normaliseTyped = (raw) => text(raw)
  .replace(/\\left\s*\(/g, '(')
  .replace(/\\right\s*\)/g, ')')
  .replace(/\\cdot|\\times|[×·∙⋅]/g, '*')
  .replace(/[−–]/g, '-')
  .replace(/\\placeholder\{\}/g, '')
  .replace(/[\u00a0\u200b-\u200d\u2060\ufeff]/g, ' ')
  .trim();

const balanced = (value) => {
  let depth = 0;
  for (const character of value) {
    if (character === '(') depth += 1;
    if (character === ')') depth -= 1;
    if (depth < 0) return false;
  }
  return depth === 0;
};

// The index of the parenthesis that closes the one at `start`.
const closingIndex = (value, start) => {
  let depth = 0;
  for (let index = start; index < value.length; index += 1) {
    if (value[index] === '(') depth += 1;
    if (value[index] === ')') {
      depth -= 1;
      if (depth === 0) return index;
    }
  }
  return -1;
};

const readable = (expression) => {
  try {
    parse(expression);
    return true;
  } catch {
    return false;
  }
};

/**
 * What a box holds: { reason } when it is not yet readable (a reminder), or
 * { paired, inner, bare } where `inner` is the expression inside the pair (or
 * the whole entry when there is none) and `bare` the entry as the parser reads
 * it without the pair.
 */
export const readTypedBox = (typed) => {
  const raw = text(typed);
  if (raw.length > MAX_BOX_LENGTH) return { reason: R.TOO_LONG };
  const value = normaliseTyped(raw);
  if (!value) return { reason: R.EMPTY };
  if (!balanced(value)) return { reason: R.UNBALANCED };
  if (/\.\s*$/.test(value)) return { reason: R.FULL_STOP };
  const lead = value.match(/^\*\s*/)?.[0] || '';
  const body = value.slice(lead.length);
  if (body.startsWith('(')) {
    const close = closingIndex(body, 0);
    if (close !== body.length - 1) return { reason: R.OUTSIDE_PAIR };
    const innerRaw = body.slice(1, -1).trim();
    if (!innerRaw) return { reason: R.EMPTY };
    const inner = latexToExpression(innerRaw);
    if (!readable(inner)) return { reason: R.UNREADABLE };
    return { paired: true, inner, bare: inner };
  }
  if (lead) {
    // "*3": a sign and no pair. The value is read, and the box asks for the pair.
    const inner = latexToExpression(body);
    if (!readable(inner)) return { reason: R.UNREADABLE };
    return { paired: false, inner, bare: `*${inner}` };
  }
  const inner = latexToExpression(body);
  if (!readable(inner)) return { reason: R.UNREADABLE };
  return { paired: false, inner, bare: inner };
};

// --- comparing two readings -----------------------------------------------------------

const symbolsOf = (expression) => {
  const names = new Set();
  parse(expression).traverse((node) => {
    if (node.type === 'SymbolNode' && !['e', 'pi', 'i'].includes(node.name)) names.add(node.name);
  });
  // A function's own name is not a value to sample.
  parse(expression).traverse((node) => { if (node.type === 'FunctionNode') names.delete(node.fn?.name); });
  return [...names].sort();
};

const close = (a, b) => Math.abs(a - b) <= TOLERANCE * Math.max(1, Math.abs(a), Math.abs(b));

/**
 * Do two readings have the same value everywhere they are sampled? Readings
 * that cannot be parsed or evaluated anywhere are `null` (not known).
 */
const sameEverywhere = (first, second) => {
  let symbols;
  try {
    symbols = [...new Set([...symbolsOf(first), ...symbolsOf(second)])];
  } catch {
    return false;
  }
  const scopes = symbols.length
    ? SAMPLE_PROBES.map((_, row) => Object.fromEntries(symbols.map((name, column) => [name, SAMPLE_PROBES[(row + column) % SAMPLE_PROBES.length] + 0.37 * column])))
    : [{}];
  let compared = 0;
  for (const scope of scopes) {
    let a;
    let b;
    try {
      a = Number(evaluate(first, scope));
      b = Number(evaluate(second, scope));
    } catch {
      return false;
    }
    if (!Number.isFinite(a) || !Number.isFinite(b)) continue;
    compared += 1;
    if (!close(a, b)) return false;
  }
  return compared ? true : null;
};

// --- the box -------------------------------------------------------------------------

// The innermost delimited group holding this occurrence (the whole side when
// none does).
const innermostGroup = (sideRoot, occurrence) => {
  const chain = [...occurrence.ancestors, occurrence.node];
  for (let index = chain.length - 1; index > 0; index -= 1) {
    if (relationOf(chain, index) !== 'inline') return chain[index];
  }
  return sideRoot;
};

// The group as the student sees it: written the way the board draws it (a
// number before a letter with no sign between them), the box's text in the
// variable's place, character for character.
const readingAsSeen = (group, node, bare) => group
  .transform((candidate) => (candidate === node ? new SymbolNode(PLACEHOLDER) : candidate))
  .toString({ parenthesis: 'keep', implicit: 'hide' })
  .replace(new RegExp(`\\s*${PLACEHOLDER}\\s*`), () => bare);

// The group with the value in its pair, built on the tree (never re-read from
// text), and written with every multiplication shown so it reads back the same.
const readingWithPair = (group, node, inner) => group
  .transform((candidate) => (candidate === node ? new ParenthesisNode(parse(inner)) : candidate))
  .toString({ parenthesis: 'keep', implicit: 'show' });

const valueVerdict = (inner, given, otherGivens) => {
  if (expressionsEquivalent(inner, latexToExpression(text(given)))) return { kind: ACCEPTED, reason: R.VALUE };
  for (const [name, value] of Object.entries(otherGivens || {})) {
    if (expressionsEquivalent(inner, latexToExpression(text(value)))) return { kind: MISTAKE, reason: R.WRONG_VARIABLE, variable: name };
  }
  return { kind: MISTAKE, reason: R.WRONG_VALUE };
};

/**
 * Judge one typed box. `equation` is the board's equation, `variable` the
 * letter being replaced, `boxIndex` the box (substitutionBoxes order),
 * `typed` what the student typed, `given` the variable's value, and
 * `otherGivens` the values of the other given variables ({ y: '2x + 1' }).
 * Returns { kind: 'accepted' | 'reminder' | 'mistake', reason, variable? }.
 */
export const judgeSubstitutionBox = ({ equation, variable, boxIndex, typed, given, otherGivens = {} } = {}) => {
  const read = readTypedBox(typed);
  if (read.reason) return { kind: REMINDER, reason: read.reason };

  const sides = splitEquation(equation);
  const located = ['left', 'right'].flatMap((side) => {
    const root = parse(sides[side]);
    return occurrences(root, variable).map((occurrence) => ({ ...occurrence, root }));
  });
  const occurrence = located[boxIndex];
  if (!occurrence) throw new Error(`There is no box ${boxIndex} for ${variable}.`);
  const relation = relationOf([...occurrence.ancestors, occurrence.node], occurrence.ancestors.length);

  if (read.paired || relation === 'parenthesised') return valueVerdict(read.inner, given, otherGivens);
  if (relation === 'delimited') return { kind: REMINDER, reason: R.NEEDS_PAIR };

  const group = innermostGroup(occurrence.root, occurrence);
  const asSeen = readingAsSeen(group, occurrence.node, read.bare);
  const withPair = readingWithPair(group, occurrence.node, read.inner);
  if (!readable(asSeen)) return { kind: MISTAKE, reason: R.MEANING_CHANGES };
  const same = sameEverywhere(asSeen, withPair);
  return same === false ? { kind: MISTAKE, reason: R.MEANING_CHANGES } : { kind: REMINDER, reason: R.NEEDS_PAIR };
};

// --- the committed line ----------------------------------------------------------------

// The same canonical form the systems engine gives a substitution token
// (algebraicSystemsEngine.mjs normalizeSubstitutionBoundaryExpression).
const boundaryExpression = (rawValue) => {
  let value = latexToExpression(rawValue)
    .replace(/\u00a0/g, ' ')
    .replace(/[\u200b-\u200d\u2060\ufeff]/g, '')
    .replace(/[×·∙⋅]/g, '*')
    .trim();
  value = value.replace(/\)\s*\(/g, ')*(');
  if (!value) throw new Error('Substitution expression is empty.');
  return parse(value).toString({ parenthesis: 'keep', implicit: 'show' });
};

const additiveTermCount = (value) => {
  const count = (node) => {
    if (node.type === 'ParenthesisNode') return count(node.content);
    if (node.type === 'OperatorNode' && ['add', 'subtract'].includes(node.fn) && node.args.length === 2) return count(node.args[0]) + count(node.args[1]);
    return 1;
  };
  try {
    return count(parse(text(value)));
  } catch {
    return 1;
  }
};

/**
 * One side with every `variable` replaced by `(value)`. A multi-term value
 * replacing a negated, subtracted or added variable is written as the product
 * 1(…) or -1(…), so the group stays one visible term for the student to remove
 * (the same line the systems workspace has always written).
 */
export const substituteIntoSide = (sideText, variable, value) => {
  const node = parse(text(sideText));
  const replacementText = boundaryExpression(value);
  const replacement = parse(`(${replacementText})`);
  const isVariable = (candidate) => isVariableNode(candidate, variable);
  const grouped = additiveTermCount(replacementText) > 1;
  const substitute = (candidate) => {
    if (grouped && candidate.type === 'OperatorNode' && candidate.fn === 'unaryMinus' && isVariable(candidate.args[0])) {
      return parse(`-1 * (${replacementText})`);
    }
    if (grouped && candidate.type === 'OperatorNode' && candidate.fn === 'subtract' && candidate.args.length === 2 && isVariable(candidate.args[1])) {
      return new OperatorNode('-', 'subtract', [candidate.args[0].transform(substitute), parse(`1 * (${replacementText})`)]);
    }
    if (grouped && candidate.type === 'OperatorNode' && candidate.fn === 'add' && candidate.args.length === 2 && (isVariable(candidate.args[0]) || isVariable(candidate.args[1]))) {
      const side = (arg) => (isVariable(arg) ? parse(`1 * (${replacementText})`) : arg.transform(substitute));
      return new OperatorNode('+', 'add', [side(candidate.args[0]), side(candidate.args[1])]);
    }
    return isVariable(candidate) ? replacement : candidate;
  };
  return node.transform(substitute).toString({ parenthesis: 'keep', implicit: 'show' });
};

/** The committed line: the equation with every `variable` replaced by `(value)`. */
export const assembleSubstitutedLine = (equation, variable, value) => {
  const parts = text(equation).split('=');
  if (parts.length !== 2) throw new Error('A substitution needs one equation with one equals sign.');
  return `${substituteIntoSide(parts[0].trim(), variable, value)} = ${substituteIntoSide(parts[1].trim(), variable, value)}`;
};
