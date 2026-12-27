/*
 * SOLVER RACE FINAL BOARDS, AS THE SCREEN HOLDS THEM AND AS THE WIRE CARRIES THEM.
 *
 * A generated set of finished-or-not boards for every Solver Race round kind,
 * each with the exact text its workspace sends and the verdict the student's
 * own screen gives it. Used by the grading tests (screen and server agree) and
 * by scripts/solver-race-grade-differential.mjs (before and after a change).
 *
 * What each workspace really sends (pinned in solverRaceLatexBoards.test.mjs
 * against the components themselves):
 *
 *   - Linear and literal equations open the EQUATION workspace
 *     (StepByStepAlgebraCore). Its `algebra-objective` part reports
 *     `equationLatexOrText(equation)`: LaTeX from mathjs's toTex, e.g.
 *     " x = \frac{20-5}{3}", " x = 3\left(4\right)", " x = -\left(-5\right)".
 *     pathToolResponses sends it as `finalEquation`.
 *   - Linear inequalities and both absolute-value families open the RELATION
 *     workspace (MultiRelationAlgebraCore). Its `relation-work` part reports
 *     `relationStateToText(relationState)`: PLAIN mathjs text joined by the
 *     ASCII relations `<`, `<=`, `>`, `>=`, `=` and " OR " (never `\gt`, `\ge`
 *     or `\text{ or }`; those are only in relationStateToLatex, which is for
 *     display). pathToolResponses sends it as `finalRelation`.
 *
 * The screen's verdict is the shared workspace grader on the question as the
 * browser rebuilds it from the issued public payload
 * (questionFromToolPayload(buildPublicToolPayload(question))): for the
 * equation workspace the `algebra-objective` part, complete and correct; for
 * the relation workspace the `relation-work` part, complete and correct (the
 * isolated, right relation; the graph and candidate stages that follow it are
 * not what the round grades).
 *
 * Every board carries the class it was built as:
 *   right       the variable alone, the right value(s), however written
 *   wrong       the variable alone, a wrong value, sign, direction or letter
 *   unfinished  the variable not yet alone (2x = 8, -x = -5, the opening board)
 *   notAnswer   a division by zero, a letter left over, an empty board
 */
import { getPathToolContract, buildPublicToolPayload } from '../../../functions/shared/pathToolContracts.mjs';
import { SOLVER_RACE_CATALOG, generateSolverRaceQuestion } from '../../../functions/shared/solverRace.mjs';
import {
  gradeEquationWorkspace,
  equationWorkspaceWork,
  gradeRelationWorkspace,
  relationWorkspaceWork,
} from '../../../functions/shared/serverGrading/stepAlgebraWorkspaceGrading.mjs';
import { equationLatexOrText } from '../../../functions/shared/serverGrading/stepAlgebraEquationVerdict.mjs';
import {
  parseRelationSource,
  relationSolutionSummary,
  relationStateContainsAbsoluteValue,
  relationStateToText,
  verifyRelationCandidates,
} from '../../../functions/shared/toolMath/algebra-relations/algebraRelationFoundation.mjs';
import { applyBalancedOperation, getLinearForm } from '../../../functions/shared/algebra/algebraAstEngine.mjs';
import { resolveEquationAfterKeepingMove } from '../../../functions/shared/algebra/algebraSupportLevels.mjs';
import { questionFromToolPayload } from '../../../src/platform/path/pathToolResponses.js';

export const stepAlgebraContract = getPathToolContract('stepAlgebra');

export const EQUATION_FAMILIES = Object.freeze(['linearEquation', 'literalEquation']);
export const RELATION_FAMILIES = Object.freeze(['linearInequality', 'absoluteValueEquation', 'absoluteValueInequality']);

/** The question the round screen renders: rebuilt from the issued public payload. */
export const issuedScreenQuestion = (question) => questionFromToolPayload(buildPublicToolPayload(question));

/** The server's verdict on exactly what the browser sent. */
export const serverGrade = (question, raw) => stepAlgebraContract.gradeStudentResponse(
  stepAlgebraContract.buildPrivateGradingDefinition(question), raw,
);

const neg = (value) => (value < 0 ? `${-value}` : `-${value}`);

// ---- Equation workspace ---------------------------------------------------------

const equationBoard = (question, screenQuestion, cls, label, left, right) => {
  const result = gradeEquationWorkspace(screenQuestion, equationWorkspaceWork({ equation: { left, right } }));
  const part = result?.parts?.find((entry) => entry.id === 'algebra-objective');
  const sent = equationLatexOrText({ left, right });
  return {
    family: question.challengeFamily,
    structure: question.id,
    equation: question.equation,
    expected: question.expectedFinalRelation,
    cls,
    label,
    board: `${left} = ${right}`,
    raw: { finalEquation: sent },
    sent,
    screen: Boolean(part?.isComplete && part?.isCorrect === true),
  };
};

/*
 * Real engine roads on a one-variable linear equation: the boards the balance
 * itself commits. Each move is applied by the engine (applyBalancedOperation),
 * the student crosses out what the workspace requires crossed out, and keeps
 * the rest as written ("Keep as written": resolveEquationAfterKeepingMove),
 * which is exactly the long road that leaves arithmetic on the answer side.
 */
const engineRoads = (question) => {
  const [left, right] = question.equation.split('=').map((side) => side.trim());
  const variable = question.variable || 'x';
  const opened = { left, right, variable, objective: question.objective };
  const step = (equationState, operation, operand) => {
    try {
      const move = applyBalancedOperation({ equationState, operation, operand: String(operand) });
      const kept = resolveEquationAfterKeepingMove(move, move.requiredCancellationSides || []);
      return { left: kept.left, right: kept.right, variable, objective: question.objective };
    } catch {
      return null;
    }
  };
  let l;
  let r;
  try {
    l = getLinearForm(left, variable);
    r = getLinearForm(right, variable);
  } catch {
    return [];
  }
  if (!l || !r) return [];
  const a = l.coefficient - r.coefficient;
  const c = l.constant;
  // Whole-number moves only: a fraction's road (x/4 = 3) is multiply, which
  // the boards below already cover with "product kept".
  if (![a, c, r.coefficient].every(Number.isInteger) || a === 0) return [];
  // Clear the x-term right of the equals sign first, when there is one.
  const start = r.coefficient !== 0
    ? step(opened, r.coefficient > 0 ? 'subtract' : 'add', `${Math.abs(r.coefficient)}*${variable}`)
    : opened;
  if (!start) return [];
  // Only a board with the variable in a single term (ax + c) is walked.
  try {
    const startForm = getLinearForm(start.left, variable);
    if (!startForm || startForm.coefficient !== a || startForm.constant !== c || start.left.includes('(')) return [];
  } catch {
    return [];
  }
  const roads = [];
  const constantFirst = c === 0 ? start : step(start, c > 0 ? 'subtract' : 'add', Math.abs(c));
  if (constantFirst) {
    const done = a === 1 ? constantFirst : step(constantFirst, 'divide', a);
    if (done) roads.push(['engine: the constant, then divide, kept as written', done]);
  }
  if (a !== 1 && c !== 0) {
    const divided = step(start, 'divide', a);
    // The student tidies (ax + c)/a to x + c/a with Simplify, keeping the other side as written.
    if (divided) {
      const tidied = { ...divided, left: `${variable} + ${c} / ${a}` };
      const done = step(tidied, 'subtract', `${c} / ${a}`);
      if (done) roads.push(['engine: divide first, then the constant, kept as written', done]);
    }
  }
  return roads.map(([label, board]) => [label, board.left, board.right]);
};

const linearEquationBoards = (question, screenQuestion) => {
  const v = Number(String(question.expectedFinalRelation).split('=')[1]);
  const x = question.variable || 'x';
  const boards = [];
  const add = (cls, label, left, right) => boards.push(equationBoard(question, screenQuestion, cls, label, left, right));
  const rightForms = (value) => [
    ['value', `${value}`],
    ['quotient kept', `${value * 3} / 3`],
    ['negative quotient kept', `${-value * 2} / -2`],
    ['difference over a divisor', `(${value * 3 + 5} - 5) / 3`],
    ['divide first: fraction minus fraction', `${value * 3 + 5} / 3 - 5 / 3`],
    ['divide by a negative first', `${value * -2 + 3} / -2 - 3 / -2`],
    ['product kept', `${value} * 4 / 4`],
    ['bracketed factors kept', `(${value}) * (4) / (4)`],
    ['bracketed product kept', `4 * (${value + 2} - 2) / 4`],
    ['multiply out kept', `(${value} - 2 + 2) * 1`],
    ['double negative', `-(${neg(value)})`],
    ['sum of fractions', `${value * 3 - 1} / 3 + 1 / 3`],
    ['decimal', `${value}.0`],
  ];
  for (const [label, right] of rightForms(v)) add('right', label, x, right);
  add('right', 'variable on the right', `${v}`, x);
  add('right', 'variable on the right, arithmetic kept', `(${v * 3 + 5} - 5) / 3`, x);
  for (const [label, left, right] of engineRoads(question)) {
    const finished = left.trim() === x || right.trim() === x;
    add(finished ? 'right' : 'unfinished', label, left, right);
  }
  for (const [label, right] of rightForms(v + 1)) add('wrong', `wrong value: ${label}`, x, right);
  add('wrong', 'sign error', x, `${-v || 1}`);
  add('wrong', 'near miss', x, `(${v * 3 + 5} - 4.997) / 3`);
  add('wrong', 'one third off', x, `${v * 3 + 1} / 3`);
  add('wrong', 'the wrong letter', 'y', `${v}`);
  add('unfinished', 'coefficient left', `2 * ${x}`, `${2 * v}`);
  add('unfinished', 'negative unit coefficient', `-${x}`, `${-v}`);
  add('unfinished', 'constant left', `${x} + 3`, `${v + 3}`);
  add('unfinished', 'the opening board', ...question.equation.split('=').map((side) => side.trim()));
  add('notAnswer', 'division by zero', x, `${v} / 0`);
  add('notAnswer', 'division by zero inside', x, `0 / (${v} / 0)`);
  add('notAnswer', 'a letter left over', x, `${v} + y`);
  return boards;
};

const swapLetter = (expression, from, to) => expression.replace(new RegExp(`\\b${from}\\b`, 'g'), to);

const literalEquationBoards = (question, screenQuestion) => {
  const variable = question.variable || 'x';
  const [, solved] = String(question.expectedFinalRelation).split('=').map((side) => side.trim());
  const letters = [...new Set(question.equation.match(/[A-Za-z]/g))].filter((letter) => letter !== variable);
  const other = letters[0];
  const boards = [];
  const add = (cls, label, left, right) => boards.push(equationBoard(question, screenQuestion, cls, label, left, right));
  add('right', 'solved', variable, solved);
  add('right', 'variable on the right', `(${solved})`, variable);
  add('right', 'bracketed and divided by one', variable, `(${solved}) / 1`);
  add('right', 'doubled over two', variable, `2 * (${solved}) / 2`);
  add('wrong', 'sign error', variable, `-(${solved})`);
  add('wrong', 'one more', variable, `(${solved}) + 1`);
  if (other) add('wrong', 'two letters swapped', variable, swapLetter(swapLetter(swapLetter(solved, other, '§'), letters[1] || other, other), '§', letters[1] || other));
  if (other) add('wrong', 'solved for the wrong letter', other, solved);
  add('unfinished', 'coefficient left', `2 * ${variable}`, `2 * (${solved})`);
  add('unfinished', 'the opening board', ...question.equation.split('=').map((side) => side.trim()));
  add('notAnswer', 'divided by zero', variable, `(${solved}) / 0`);
  return boards;
};

// ---- Relation workspace ----------------------------------------------------------

/*
 * The candidate checks a careful student records for this board, where the
 * question asks for them: each candidate marked valid or extraneous exactly as
 * it is in the original equation. (A question that asks for none ignores them.)
 */
const carefulChecks = (question, relationState) => {
  try {
    const pristine = parseRelationSource(question.equation, question.variable || 'x');
    const summary = relationSolutionSummary(relationState);
    if (summary.kind !== 'values' || !relationStateContainsAbsoluteValue(pristine)) return {};
    return Object.fromEntries(verifyRelationCandidates(pristine, summary.values, pristine.variable)
      .map(({ value, valid }) => [String(value), { choice: valid ? 'valid' : 'extraneous' }]));
  } catch {
    return {};
  }
};

const relationBoard = (question, screenQuestion, cls, label, state) => {
  const relationState = { kind: 'relation', variable: question.variable || 'x', special: null, connective: null, ...state };
  const result = gradeRelationWorkspace(screenQuestion, relationWorkspaceWork({ relationState }));
  const part = result?.parts?.find((entry) => entry.id === 'relation-work');
  const candidateChecks = carefulChecks(question, relationState);
  const full = gradeRelationWorkspace(screenQuestion, relationWorkspaceWork({ relationState, candidateChecks }));
  const sent = relationStateToText(relationState);
  return {
    family: question.challengeFamily,
    structure: question.id,
    equation: question.equation,
    expected: question.expectedFinalRelation,
    cls,
    label,
    board: sent,
    raw: { finalRelation: sent, candidateVerification: '' },
    sent,
    screen: Boolean(part?.isComplete && part?.isCorrect === true),
    // The whole question's verdict on the round screen (what auto-submit
    // reads), with the candidate checks a careful student records; no graph.
    screenFull: Boolean(full?.isComplete && full?.isCorrect === true),
    relationState,
    candidateChecks,
  };
};

const branch = (expressions, relations) => ({ expressions, relations });
const FLIP = { '<': '>', '<=': '>=', '>': '<', '>=': '<=' };
const WRONG_DIRECTION = { '<': '>', '<=': '>=', '>': '<', '>=': '<=' };
const OPEN_CLOSED = { '<': '<=', '<=': '<', '>': '>=', '>=': '>' };

/** Ways the relation workspace writes one number it has not simplified (the engine's own shapes). */
const keptValue = (value) => [
  ['value', `${value}`],
  ['quotient kept', `(${value * 2}) / (2)`],
  ['difference kept', `((${value * 2 + 3}) - (3)) / (2)`],
  ['negative divide kept', `((${-value * 3 + 2}) - (2)) / (-3)`],
  ['fraction minus fraction', `((${value * 2 + 3}) / (2)) - (3 / 2)`],
];

const oneSidedForms = (op, v) => keptValue(v).flatMap(([label, value]) => [
  [`x ${op} ${label}`, branch(['x', value], [op])],
  [`${label} ${FLIP[op]} x`, branch([value, 'x'], [FLIP[op]])],
]);

const parseOneSided = (text) => {
  const match = String(text).match(/^x\s*(<=|>=|<|>)\s*(-?[\d.]+)$/);
  return match ? { op: match[1], v: Number(match[2]) } : null;
};
const parseChain = (text) => {
  const match = String(text).match(/^(-?[\d.]+)\s*(<=|<)\s*x\s*(<=|<)\s*(-?[\d.]+)$/);
  return match ? { low: Number(match[1]), lop: match[2], hop: match[3], high: Number(match[4]) } : null;
};
const parseOrValues = (text) => {
  const values = String(text).split(/\s+OR\s+/).map((part) => Number(part.split('=')[1]));
  return values.length === 2 && values.every(Number.isFinite) ? values : null;
};
const parseOrIntervals = (text) => {
  const parts = String(text).split(/\s+OR\s+/).map(parseOneSided);
  return parts.length === 2 && parts.every(Boolean) ? parts : null;
};

const linearInequalityBoards = (question, screenQuestion) => {
  const boards = [];
  const add = (cls, label, state) => boards.push(relationBoard(question, screenQuestion, cls, label, state));
  const one = parseOneSided(question.expectedFinalRelation);
  const chain = parseChain(question.expectedFinalRelation);
  if (one) {
    for (const [label, b] of oneSidedForms(one.op, one.v)) add('right', label, { branches: [b] });
    for (const [label, b] of oneSidedForms(one.op, one.v + 1)) add('wrong', `wrong bound: ${label}`, { branches: [b] });
    add('wrong', 'direction not flipped', { branches: [branch(['x', `${one.v}`], [WRONG_DIRECTION[one.op]])] });
    add('wrong', 'open and closed swapped', { branches: [branch(['x', `${one.v}`], [OPEN_CLOSED[one.op]])] });
    add('unfinished', 'coefficient left', { branches: [branch(['2 * x', `${2 * one.v}`], [one.op])] });
    add('unfinished', 'constant left', { branches: [branch(['x + 3', `${one.v + 3}`], [one.op])] });
    add('notAnswer', 'division by zero', { branches: [branch(['x', `(${one.v}) / (0)`], [one.op])] });
    add('notAnswer', 'a letter left over', { branches: [branch(['x', `${one.v} + y`], [one.op])] });
  }
  if (chain) {
    for (const [lowLabel, low] of keptValue(chain.low).slice(0, 3)) {
      for (const [highLabel, high] of keptValue(chain.high).slice(0, 3)) {
        add('right', `chain: ${lowLabel} / ${highLabel}`, { branches: [branch([low, 'x', high], [chain.lop, chain.hop])] });
      }
    }
    add('wrong', 'chain: wrong low end', { branches: [branch([`${chain.low - 1}`, 'x', `${chain.high}`], [chain.lop, chain.hop])] });
    add('wrong', 'chain: ends closed and open swapped', { branches: [branch([`${chain.low}`, 'x', `${chain.high}`], [OPEN_CLOSED[chain.lop], OPEN_CLOSED[chain.hop]])] });
    add('unfinished', 'chain: coefficient left', { branches: [branch([`${2 * chain.low}`, '2 * x', `${2 * chain.high}`], [chain.lop, chain.hop])] });
    add('notAnswer', 'chain: division by zero', { branches: [branch([`(${chain.low}) / (0)`, 'x', `${chain.high}`], [chain.lop, chain.hop])] });
  }
  add('unfinished', 'the opening board', { branches: [branch(...openingBranch(question.equation))] });
  return boards;
};

const openingBranch = (equation) => {
  const parts = String(equation).split(/\s*(<=|>=|<|>|=)\s*/);
  const expressions = parts.filter((_, index) => index % 2 === 0).map((part) => part.replace(/\|([^|]+)\|/g, 'abs($1)'));
  const relations = parts.filter((_, index) => index % 2 === 1);
  return [expressions, relations];
};

const absoluteValueEquationBoards = (question, screenQuestion) => {
  const boards = [];
  const add = (cls, label, state) => boards.push(relationBoard(question, screenQuestion, cls, label, state));
  if (/^no solution$/i.test(question.expectedFinalRelation)) {
    add('right', 'no solution', { special: 'noSolution', branches: [] });
    add('wrong', 'all real numbers', { special: 'allReals', branches: [] });
    // Not one of the split's candidates: a candidate the student checks as
    // extraneous is the workspace's own road to "No solution" (see the notes).
    add('wrong', 'a made-up value', { branches: [branch(['x', '1000'], ['='])] });
    // The split's two candidates, each checked extraneous: complete and correct
    // on the screen of main 0d9823305 while the server wants "No solution"
    // (SOLVER-RACE-DONE-AT-ISOLATION). The workspace refuses this split
    // (|x - c| = -k), so it is reached only by a forged or stored state.
    const parts = String(question.equation).match(/^(\d+)\*\|x([+-]\d+)\|\+(\d+) = -(\d+)$/);
    if (parts) {
      const [, outside, shift, lift, target] = parts.map(Number);
      const k = (target + lift) / outside;
      const c = -shift;
      add('wrong', 'the split\'s candidates, each checked extraneous', { connective: 'OR', branches: [branch(['x', `${c + k}`], ['=']), branch(['x', `${c - k}`], ['='])] });
    }
    add('unfinished', 'the opening board', { branches: [branch(...openingBranch(question.equation))] });
    return boards;
  }
  const [a, b] = parseOrValues(question.expectedFinalRelation);
  const pairs = (p, q) => keptValue(p).map(([label, left], index) => [label, left, keptValue(q)[index][1]]);
  for (const [label, left, right] of pairs(a, b)) {
    add('right', `OR: ${label}`, { connective: 'OR', branches: [branch(['x', left], ['=']), branch(['x', right], ['='])] });
    add('right', `OR reversed: ${label}`, { connective: 'OR', branches: [branch([right, 'x'], ['=']), branch(['x', left], ['='])] });
  }
  for (const [label, left, right] of pairs(a, b + 1)) add('wrong', `OR, one wrong: ${label}`, { connective: 'OR', branches: [branch(['x', left], ['=']), branch(['x', right], ['='])] });
  add('wrong', 'only one value', { branches: [branch(['x', `${b}`], ['='])] });
  add('wrong', 'no solution', { special: 'noSolution', branches: [] });
  add('unfinished', 'one branch not isolated', { connective: 'OR', branches: [branch(['x', `${a}`], ['=']), branch(['2 * x', `${2 * b}`], ['='])] });
  add('unfinished', 'the opening board', { branches: [branch(...openingBranch(question.equation))] });
  add('notAnswer', 'division by zero', { connective: 'OR', branches: [branch(['x', `(${a}) / (0)`], ['=']), branch(['x', `${b}`], ['='])] });
  add('notAnswer', 'a letter left over', { connective: 'OR', branches: [branch(['x', `${a} + y`], ['=']), branch(['x', `${b}`], ['='])] });
  return boards;
};

const absoluteValueInequalityBoards = (question, screenQuestion) => {
  const boards = [];
  const add = (cls, label, state) => boards.push(relationBoard(question, screenQuestion, cls, label, state));
  const expected = question.expectedFinalRelation;
  if (/^all real numbers$/i.test(expected) || /^no solution$/i.test(expected)) {
    const special = /^all/i.test(expected) ? 'allReals' : 'noSolution';
    add('right', special, { special, branches: [] });
    add('wrong', 'the other special case', { special: special === 'allReals' ? 'noSolution' : 'allReals', branches: [] });
    add('unfinished', 'the opening board', { branches: [branch(...openingBranch(question.equation))] });
    return boards;
  }
  const chain = parseChain(expected);
  const or = parseOrIntervals(expected);
  if (chain) {
    for (const [lowLabel, low] of keptValue(chain.low)) {
      add('right', `chain: ${lowLabel}`, { branches: [branch([low, 'x', `${chain.high}`], [chain.lop, chain.hop])] });
    }
    add('wrong', 'chain: wrong high end', { branches: [branch([`${chain.low}`, 'x', `${chain.high + 1}`], [chain.lop, chain.hop])] });
    add('wrong', 'chain: open and closed swapped', { branches: [branch([`${chain.low}`, 'x', `${chain.high}`], [OPEN_CLOSED[chain.lop], OPEN_CLOSED[chain.hop]])] });
    add('wrong', 'written as OR', { connective: 'OR', branches: [branch(['x', `${chain.low}`], [FLIP[chain.lop]]), branch(['x', `${chain.high}`], [FLIP[FLIP[chain.hop]]])] });
    add('unfinished', 'chain: coefficient left', { branches: [branch([`${2 * chain.low}`, '2 * x', `${2 * chain.high}`], [chain.lop, chain.hop])] });
    add('notAnswer', 'chain: division by zero', { branches: [branch([`(${chain.low}) / (0)`, 'x', `${chain.high}`], [chain.lop, chain.hop])] });
  }
  if (or) {
    const [low, high] = or;
    for (const [label, value] of keptValue(low.v)) {
      add('right', `OR: ${label}`, { connective: 'OR', branches: [branch(['x', value], [low.op]), branch(['x', `${high.v}`], [high.op])] });
      add('right', `OR reversed: ${label}`, { connective: 'OR', branches: [branch([`${high.v}`, 'x'], [FLIP[high.op]]), branch([value, 'x'], [FLIP[low.op]])] });
    }
    add('wrong', 'OR: one wrong end', { connective: 'OR', branches: [branch(['x', `${low.v - 1}`], [low.op]), branch(['x', `${high.v}`], [high.op])] });
    add('wrong', 'OR: directions swapped', { connective: 'OR', branches: [branch(['x', `${low.v}`], [FLIP[low.op]]), branch(['x', `${high.v}`], [FLIP[high.op]])] });
    add('wrong', 'only one branch', { branches: [branch(['x', `${high.v}`], [high.op])] });
    add('unfinished', 'OR: one branch not isolated', { connective: 'OR', branches: [branch(['x', `${low.v}`], [low.op]), branch(['2 * x', `${2 * high.v}`], [high.op])] });
    add('notAnswer', 'OR: division by zero', { connective: 'OR', branches: [branch(['x', `(${low.v}) / (0)`], [low.op]), branch(['x', `${high.v}`], [high.op])] });
  }
  add('unfinished', 'the opening board', { branches: [branch(...openingBranch(question.equation))] });
  return boards;
};

const BOARDS_BY_FAMILY = {
  linearEquation: linearEquationBoards,
  literalEquation: literalEquationBoards,
  linearInequality: linearInequalityBoards,
  absoluteValueEquation: absoluteValueEquationBoards,
  absoluteValueInequality: absoluteValueInequalityBoards,
};

/**
 * Every structure of the catalogue, issued from `seeds` room seeds, with its
 * boards. Deterministic: the same seeds give the same boards.
 */
export const generateSolverRaceBoards = ({ seeds = 6, prefix = 'boards' } = {}) => {
  const boards = [];
  for (const structure of SOLVER_RACE_CATALOG) {
    for (let seed = 0; seed < seeds; seed += 1) {
      const question = generateSolverRaceQuestion(structure, `${prefix}-${seed}`);
      const screenQuestion = issuedScreenQuestion(question);
      for (const board of BOARDS_BY_FAMILY[question.challengeFamily](question, screenQuestion)) {
        boards.push({ ...board, seed, question });
      }
    }
  }
  return boards;
};
