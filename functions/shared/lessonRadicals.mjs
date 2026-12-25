/*
 * EQUATIONS WITH ONE ROOT, SOLVED A SECOND WAY (slice A5, part 7, of docs/plans/2026-12-22-built-in-ai-design.md; used by
 * lessonAnswerCheck.mjs). √(x + 4) + 2 = x, 2∛(3x − 1) = 4, (x − 2)^(1/2) = 5. It shares no code with the tools or their marking.
 *
 *   readRadical     the equation solved: its candidates, which of them are solutions, and both sides at each.
 *   wrongInWork     the first thing a hint or a worked step says about the equation that is not so.
 *
 * The root is taken out and called w. What is left is a straight line in x and w, so w = rx + s; then (rx + s)ⁿ is the inside.
 * Every candidate is put back into the equation as it was written. Nothing is guessed: anything else gives { reason }. Pure.
 */
import { latexToExpression } from './algebra/latexToExpression.mjs';
import { evaluate, parse } from './algebra/safeMath.mjs';
import { linearRow, plainRelation } from './lessonSecondWay.mjs';

const near = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
/** The same number, but for the last digits a computer loses. 107495423.25 is not 107495423, however large it is. */
const isSame = (a, b) => Math.abs(a - b) <= Math.max(1e-9, 1e-14 * Math.abs(b));
const tidy = (value) => { const whole = Math.round(value); return isSame(whole, value) ? whole + 0 : value; };
const isFraction = (value) => { for (let below = 1; below <= 1000; below += 1) if (isSame(Math.round(value * below) / below, value)) return true; return false; };
/** The real root. What stands under an even root is never negative here: every candidate made it a square, a fourth power … */
const rootOf = (value, index) => {
  if (Math.abs(value) < 1e-12) return 0;
  return tidy(Math.sign(value) * Math.abs(value) ** (1 / index));
};

/** The index when this piece is a root with a letter inside: √, ∛, ⁿ√, or a power of 1/n. */
const rootIndex = (node) => {
  const holdsLetter = (one) => one.filter((inner, path, parent) => inner.type === 'SymbolNode' && !(parent?.type === 'FunctionNode' && path === 'fn')).length > 0;
  const number = (one) => { try { return Number(evaluate(one.toString())); } catch { return NaN; } };
  let index = null;
  if (node.type === 'FunctionNode' && holdsLetter(node.args[0])) index = { sqrt: 2, cbrt: 3, nthRoot: node.args[1] ? number(node.args[1]) : 2 }[node.fn?.name];
  if (node.type === 'OperatorNode' && node.op === '^' && holdsLetter(node.args[0]) && !holdsLetter(node.args[1]) && number(node.args[1]) < 1) index = tidy(1 / number(node.args[1]));
  return Number.isInteger(index) && index >= 2 && index <= 8 ? index : null;
};

const POWERS = { '²': 2, '³': 3, '⁴': 4, '⁵': 5, '⁶': 6 };
/** The mathematics of a sentence, in one plain spelling. */
const plainWork = (words) => {
  let line = plainRelation(String(words).replace(/\$/g, ' ')).replace(/[²³⁴⁵⁶]/g, (one) => `^${POWERS[one]}`).replace(/\\(?:cdot|times)(?![a-z])|[·×]/g, '*');
  for (let turn = 0; turn < 4; turn += 1) {
    line = line.replace(/\\d?frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, '(($1)/($2))').replace(/\\sqrt\s*\[\s*(\d)\s*\]\s*\{([^{}]*)\}/g, 'nthRoot($2, $1)').replace(/\\sqrt\s*\{([^{}]*)\}/g, 'sqrt($1)').replace(/\^\s*\{([^{}]*)\}/g, '^($1)');
  }
  return line.replace(/\b([a-z]) (?:equals|is equal to) (?=[-\d])/gi, '$1 = ').replace(/([√∛])\s*\(/g, (_, sign) => (sign === '√' ? 'sqrt(' : 'cbrt(')).replace(/([√∛])\s*(\d+(?:\.\d+)?|[a-z](?![a-z]))/gi, (_, sign, inner) => `${sign === '√' ? 'sqrt' : 'cbrt'}(${inner})`);
};
const NOT_READ = { reason: 'it is not an equation with one root and straight-line expressions' };
/**
 * { unknown, index, inside: [m, b], alone: [r, s], candidates, solutions, sides: [[left, right], …], written }, or { reason }.
 * `written` is each side as numbers beside x, beside the root, and alone: two equations with the same ones look the same.
 */
export const readRadical = (source) => {
  const parts = plainWork(source).split('=');
  if (parts.length !== 2) return NOT_READ;
  const roots = [];
  const letters = new Set();
  let trees;
  try {
    trees = parts.map((part) => {
      const tree = parse(latexToExpression(part));
      tree.traverse((node, path, parent) => { if (node.type === 'SymbolNode' && !(parent?.type === 'FunctionNode' && path === 'fn')) letters.add(node.name); });
      return tree;
    });
  } catch { return NOT_READ; }
  if (letters.size !== 1) return { reason: letters.size ? 'it has more than one unknown' : 'it has no unknown' };
  const [unknown] = letters;
  if (!/^[a-z]$/i.test(unknown)) return NOT_READ;
  const w = unknown === 'w' ? 'z' : 'w';
  const without = trees.map((tree) => tree.transform((node) => {
    const index = rootIndex(node);
    if (index === null) return node;
    roots.push({ index, inside: node.args[0].toString() });
    return parse(w);
  }).toString());
  if (roots.length !== 1) return NOT_READ;
  const [{ index, inside }] = roots;
  const written = without.map((side) => linearRow(side, '0', [unknown, w]));
  const under = linearRow(inside, '0', [unknown]);
  if (written.some((row) => !row) || !under) return NOT_READ;
  const [m, b] = [under[0], -under[1]];
  const [x, root, alone] = [0, 1, 2].map((at) => written[0][at] - written[1][at]);
  // 0·√(x − 10) still needs x − 10 to be 0 or more. A person reads it.
  if (Math.abs(root) < 1e-9 || Math.abs(m) < 1e-9) return NOT_READ;
  const [r, s] = [tidy(-x / root), tidy(alone / root)];
  let candidates;
  if (r === 0) candidates = [(s ** index - b) / m];
  else if (index > 2) return { reason: 'the unknown is outside a root that is not a square root' };
  else {
    const [half, last] = [(2 * r * s - m) / (2 * r * r), (s * s - b) / (r * r)];
    const under2 = half * half - last;
    if (under2 < -1e-9) return { reason: 'squaring gives an equation with no real answer' };
    const step = Math.abs(under2) <= 1e-9 ? 0 : Math.sqrt(under2);
    candidates = step ? [-half - step, -half + step] : [-half];
  }
  candidates = candidates.map(tidy);
  if (!candidates.every(isFraction)) return { reason: 'its answers are not whole numbers or fractions' };
  const at = (row, value) => tidy(row[0] * value + row[1] * rootOf(tidy(m * value + b), index) - row[2]);
  const sides = candidates.map((value) => written.map((row) => at(row, value)));
  return { unknown, index, inside: [m, b], alone: [r, s], candidates, solutions: candidates.filter((_, one) => near(...sides[one])), sides, written };
};
export const sameWritten = (one, other) => one.unknown === other.unknown && one.index === other.index && one.inside.every((value, at) => near(value, other.inside[at]))
  && [other.written, [...other.written].reverse()].some((rows) => rows.every((row, side) => row.every((value, at) => near(value, one.written[side][at]))));

/* ------------------------------------------------- what a hint or a worked step says */

const NUMBER = String.raw`-?\d+(?:\.\d+)?(?:\/\d+)?`;
/** A run of mathematics cut out of a sentence, without the signs and brackets that belong to the sentence. */
const cutOut = (found) => {
  let words = found.trim();
  for (let turn = 0; turn < 8; turn += 1) {
    const open = [...words].reduce((sum, one) => sum + (one === '(' ? 1 : one === ')' ? -1 : 0), 0);
    const next = words.replace(/[\s.,+*/^-]+$/, '').replace(/^[\s.,+*/^]+/, '');
    words = (open > 0 && next.endsWith('(') ? next.slice(0, -1) : open > 0 && next.startsWith('(') ? next.slice(1) : open < 0 && next.endsWith(')') ? next.slice(0, -1) : open < 0 && next.startsWith(')') ? next.slice(1) : next).trim();
  }
  return words;
};

/** The first sentence that says something about the equation that is not so, in quotation marks; or null. */
export const wrongInWork = (words, { unknown, index, candidates, solutions }) => {
  const isOne = (values, value) => values.some((one) => near(one, value));
  const extraneous = candidates.filter((value) => !isOne(solutions, value));
  const side = String.raw`(?:nthRoot\([^(),]*,\s*\d\)|sqrt|cbrt|[-+*/^().\d\s]|(?<![A-Za-z])${unknown}(?![A-Za-z]))+`;
  const equation = new RegExp(`${side}(?:=${side})+`, 'g');
  const at = (source, value) => {
    try {
      const found = evaluate(source.replace(new RegExp(`(?<![A-Za-z])${unknown}\\s*\\(`, 'g'), `${unknown}*(`), { [unknown]: value });
      return typeof found === 'number' && Number.isFinite(found) ? found : null;
    } catch { return null; }
  };
  const isWrong = (sentence) => {
    const teaches = /\bcandidates?\b|\bextraneous\b|\bcheck\b|\bnot\b|\bfails?\b|\bfalse\b/i.test(sentence);
    // "x = 0 or x − 5 = 0" names every candidate.
    const eitherOr = sentence.split(/ or /).map((one) => [...one.matchAll(equation)].at(-1)?.[0]).filter(Boolean).map((one) => cutOut(one).split('='));
    const allNamed = eitherOr.length > 1 && candidates.every((value) => eitherOr.some(([left, right]) => { const [a, b] = [at(left, value), at(right || '', value)]; return a !== null && b !== null && near(a, b); }));
    for (const { 0: found, index: start } of sentence.matchAll(equation)) {
      const sides = cutOut(found).split('=').map((one) => one.trim());
      const holds = (value) => { const values = sides.map((one) => at(one, value)); return values.every((one) => one !== null && near(one, values[0])); };
      const hasLetter = sides.some((one) => new RegExp(`(?<![A-Za-z])${unknown}(?![A-Za-z])`).test(one));
      const isFalse = /^\s*,?\s*(?:is|which is)? ?(?:false|not true)\b/i.test(sentence.slice(start + found.length));
      if (!hasLetter) { if (holds(0) === isFalse) return true; continue; }
      if (sides[0] === unknown && sides.slice(1).every((one) => !new RegExp(`(?<![A-Za-z])${unknown}(?![A-Za-z])`).test(one))) {
        const value = at(sides[1], 0);
        if (value === null || !holds(value) || !isOne(candidates, value)) return true;
        // "x = 0" by itself may be a candidate to try. Called the answer, or said alone, it must be a solution.
        const triedNext = /^\s*[:,]/.test(sentence.slice(start + found.length));
        const listed = candidates.length > 1 && candidates.every((one) => [...sentence.matchAll(new RegExp(`${unknown} = (${NUMBER})`, 'g'))].some(([, said]) => near(at(said, 0), one)));
        if (!isOne(solutions, value) && !teaches && (/\b(?:solutions?|answers?)\b/i.test(sentence) || !(triedNext || listed || allNamed))) return true;
        continue;
      }
      // A root is true at the solutions only. Once both sides are raised to a power, every candidate must fit.
      const hasRoot = /sqrt|cbrt|nthRoot|\/\s*\d+\s*\)/.test(sides.join('='));
      if (hasRoot && !solutions.length) {
        // Nothing is true at a solution when there is none. The step must then lead to the same candidates, and to no solution.
        const step = readRadical(sides.join('='));
        const leadsThere = step.candidates ? !step.solutions.length && step.candidates.length === candidates.length && step.candidates.every((one) => isOne(candidates, one)) : candidates.every(holds);
        if (!leadsThere) return true;
        continue;
      }
      const values = hasRoot ? solutions : candidates;
      if (/ or /.test(sentence) && !/sqrt|cbrt|nthRoot/.test(found) ? !values.some(holds) : !values.every(holds)) return true;
    }
    if (sentence.replace(equation, ' ').includes('=')) return true;
    const named = (pattern) => [...sentence.matchAll(new RegExp(pattern, 'gi'))].flatMap(([, some]) => (some.match(new RegExp(NUMBER, 'g')) || []).map((one) => at(one, 0)));
    const some = `(${NUMBER}(?:(?:,| and| or|, and)(?: ${unknown} =)? ${NUMBER})*)`;
    if (named(`${some},? (?:is|are|must be) (?:both )?(?:extraneous|not (?:a |the )?solutions?)`).some((value) => !isOne(extraneous, value))) return true;
    if (named(`\\b(?:reject|discard|throw (?:out|away)|cross out)(?: ${unknown} =)? ${some}`).some((value) => !isOne(extraneous, value))) return true;
    if (named(`\\bextraneous(?: (?:solution|value|answer|candidate|one)s?)?(?: is| are|:)(?: ${unknown} =)? ${some}`).some((value) => !isOne(extraneous, value))) return true;
    if (named(`\\b(?:accept|keep)(?: ${unknown} =)? ${some}`).some((value) => !isOne(solutions, value))) return true;
    if (named(`${some},? (?:does not|doesn['’]t|do not|fails?\\b)`).some((value) => isOne(solutions, value))) return true;
    if (named(`${some},? (?:works?\\b|checks?\\b|is (?:a|the|the only) (?:solution|answer)|are (?:the )?solutions|solves?\\b)`).some((value) => !isOne(solutions, value))) return true;
    if (named(`\\b(?<!extraneous )(?:solutions?|answers?)(?: is| are|:)(?: ${unknown} =)? ${some}`).some((value) => !isOne(solutions, value))) return true;
    if (named(`\\bcandidates?(?: is| are|:|,)(?: ${unknown} =)? ${some}`).some((value) => !isOne(candidates, value))) return true;
    const count = /\b(one|two|1|2) (?:real )?solutions?\b/i.exec(sentence);
    if (count && !teaches && !/\b(?:if|can|may|could|might)\b/i.test(sentence) && solutions.length !== (/one|1/i.test(count[1]) ? 1 : 2)) return true;
    if (/\bkeep both\b/i.test(sentence) && extraneous.length) return true;
    if (index === 2 ? /\bcube both sides\b/i.test(sentence) : /\bsquare both sides\b/i.test(sentence)) return true;
    if (/\b(?:both|all)(?: (?:candidates|values|answers))? (?:work|check|are (?:solutions|right|correct))\b/i.test(sentence) && extraneous.length) return true;
    if (/\b(?:neither|none)(?: (?:candidate|value|of them))? (?:works?|checks?)\b|\b(?:both|all)(?: \w+)? are extraneous\b/i.test(sentence) && solutions.length) return true;
    return /\bno (?:real )?solutions?\b/i.test(sentence) && solutions.length > 0 && !/\bif\b/i.test(sentence);
  };
  const wrong = plainWork(words).split(/[.;!?](?=\s|$)|\n/).find((sentence) => sentence.trim() && isWrong(sentence));
  return wrong ? `"${wrong.trim()}"` : null;
};
