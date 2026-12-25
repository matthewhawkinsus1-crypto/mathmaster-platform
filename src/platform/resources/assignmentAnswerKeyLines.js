/*
 * THE ANSWERS A TEACHER'S KEY PRINTS.
 *
 * The key read a handful of answer fields, so 674 of the 1,729 built-in
 * questions printed no answer in words. The platform already works these
 * answers out, for the review a student sees once a question is closed, and
 * checks them against the shared graders. The key prints those:
 *   - a tool's own review (tools/shared/toolSolutionReview.js);
 *   - the answer summary of the question family's worked solution
 *     (supports/review/closedQuestionReview.js);
 *   - for what neither covers, the question's grading, in the words of its
 *     own cards and choices, or its equation solved.
 * tests/platform/answerKeyAnswersEveryQuestion.test.mjs hands the answers back
 * to the graders the server marks with.
 *
 * FOR A TEACHER'S COPY ONLY: teacherAssignmentWorksheetExport.js is its one
 * caller. The student's worksheet export never loads it.
 */
import { figureNoun } from '../workflow/figureMatch.js';
import { buildToolSolutionReviewModel } from '../../tools/shared/toolSolutionReview.js';
import { withShuffledSortCards } from '../workflow/sortCardOrder.js';
import { buildClosedQuestionReview } from '../supports/review/closedQuestionReview.js';
import { pristineEquation } from '../../../functions/shared/serverGrading/stepAlgebraEquationVerdict.mjs';
import { parseRelationSource, relationSourceFromQuestion, verifyRelationCandidate } from '../../../functions/shared/toolMath/algebra-relations/algebraRelationFoundation.mjs';
import { evaluateExpression } from '../../../functions/shared/pathQuestionGeneration.mjs';
import { parseInequalityText, parseIntervalNotation } from '../../../functions/shared/toolMath/intervalNumberLine/intervalMath.mjs';
import { answerLinesFromResolvedQuestion } from './assignmentWorksheetPdfModel.js';
import { graphsItsSolution } from './assignmentWorksheetWorkspaces.js';

const clean = (value) => String(value ?? '').trim();
const list = (value) => (Array.isArray(value) ? value : []);
const quietly = (read) => { try { return read(); } catch { return null; } };

/* ---- a linear equation or inequality in one variable, solved exactly ---- */

const fraction = (value) => {
  for (let below = 1; below <= 5000; below += 1) {
    const above = Math.round(value * below);
    if (Math.abs(value * below - above) < 1e-9 * Math.max(1, Math.abs(above))) return below === 1 ? String(above) : `${above}/${below}`;
  }
  return null;
};
const shown = (value) => fraction(value)?.replace('-', '−') ?? null;

/** left − right as a·x + b, or null when it is not a line. */
const lineOf = (first, second, variable) => {
  // evaluateExpression reads "3*x"; a question says "3x" and "(1/2)x".
  const [left, right] = [first, second].map((side) => clean(side)
    .replace(/([\d)])\s*(?=[A-Za-z(])/g, '$1*').replace(new RegExp(`(${variable})\\s*(?=\\()`, 'g'), '$1*'));
  const at = (x) => {
    const [one, other] = [left, right].map((side) => evaluateExpression(side, { [variable]: x }));
    return one === null || other === null ? NaN : one - other;
  };
  const [b, one, two, far] = [0, 1, 2, -7].map(at);
  const a = one - b;
  if (![b, one, two, far].every(Number.isFinite)) return null;
  return Math.abs(two - (2 * a + b)) < 1e-9 && Math.abs(far - (b - 7 * a)) < 1e-8 ? { a: Math.abs(a) < 1e-9 ? 0 : a, b: Math.abs(b) < 1e-9 ? 0 : b } : null;
};

const solvedInequality = (question) => {
  const variable = clean(question.variable || question.solveFor) || 'x';
  const state = parseRelationSource(relationSourceFromQuestion(question), variable);
  const branch = state?.branches?.[0];
  if (state?.branches?.length !== 1 || branch.relations.length !== 1 || !/^[<>≤≥]=?$/.test(branch.relations[0])) return null;
  const line = lineOf(...branch.expressions, variable);
  if (!line) return null;
  const holds = (value) => verifyRelationCandidate(state, value, variable) === true;
  if (line.a === 0) return holds(0) ? 'All real numbers' : 'No solution';
  const boundary = -line.b / line.a;
  const [below, above] = [holds(boundary - 1), holds(boundary + 1)];
  if (!shown(boundary) || below === above) return null;
  const included = /[≤≥=]/.test(branch.relations[0]);
  return `${variable} ${above ? (included ? '≥' : '>') : (included ? '≤' : '<')} ${shown(boundary)}`;
};

const solvedEquation = (question) => {
  const equation = pristineEquation(question);
  const variable = equation?.objective?.variable || equation?.variable;
  if (!equation || !variable) return null;
  const line = lineOf(equation.left, equation.right, variable);
  if (!line) return null;
  if (line.a === 0) return line.b === 0 ? 'All real numbers (infinitely many solutions)' : 'No solution';
  return shown(-line.b / line.a) && `${variable} = ${shown(-line.b / line.a)}`;
};

/** k|ax + b| + d = e, and the same with a root in place of the bars: undone from the outside in. */
const WRAPPED = /^(-?[\d./]*)\s*(?:\|([^|]+)\||nthRoot\((.+),\s*(\d+)\))\s*([+-]\s*[\d./]+)?\s*=\s*(-?[\d./]+)$/;
const solvedWrapped = (question, variable) => {
  const match = WRAPPED.exec(clean(question.equationLatex || question.equation).replace(/−/g, '-').replace(/\*\s*/g, ''));
  if (!match) return null;
  const [, times, inBars, inRoot, index, added, total] = match;
  const number = (text) => evaluateExpression(clean(text).replace(/\s+/g, ''), {});
  const factor = times === '' ? 1 : times === '-' ? -1 : number(times);
  const alone = (number(total) - (added ? number(added) : 0)) / factor;
  if (!Number.isFinite(alone)) return null;
  if (alone < 0 && (inBars || Number(index) % 2 === 0)) return 'No solution';
  const values = inBars ? [alone, -alone] : [alone ** Number(index)];
  const answers = [...new Set(values.map((value) => {
    const line = lineOf(inBars || inRoot, String(value), variable);
    return line?.a ? shown(-line.b / line.a) : null;
  }))];
  return answers.includes(null) ? null : answers.map((answer) => `${variable} = ${answer}`).join(' or ');
};

// "Then graph its solution": in the words the key has for a number-line question.
const GRAPH = 'Number-line graph';
const graphLines = (stated, variable) => {
  if (/^no solution/i.test(stated)) return [`${GRAPH}: nothing shaded`];
  if (/^all real/i.test(stated)) return [`${GRAPH}: the whole line shaded`];
  const typed = {};
  // The readers take "x < 0.5"; the line goes back to the 1/2 the solution has.
  const text = stated.split(', written')[0].replace(/−/g, '-').replace(/-?\d+\/\d+/g, (part) => {
    const value = String(evaluateExpression(part, {}));
    typed[value.replace('-', '−')] = part.replace('-', '−');
    return value;
  });
  const intervals = parseInequalityText(text, variable) ?? parseIntervalNotation(text) ?? [];
  const words = list(buildToolSolutionReviewModel({ type: 'intervalNumberLine', ask: ['graph'], intervals })?.items).find(({ label }) => label === GRAPH)?.value;
  return words ? [`${GRAPH}: ${Object.entries(typed).reduce((line, [value, part]) => line.replaceAll(`at ${value},`, `at ${part},`), words)}`] : [];
};

const STATES_AN_ANSWER = /^(?:[a-z]\s*[=<>≤≥]|[−-]?[\d/.]+\s*[<>≤≥]|[([]|no solution|all real)/i;
const stepAlgebraLines = (question) => {
  const key = question.solutionKey;
  const variable = clean(question.variable || question.solveFor) || 'x';
  const summary = clean(quietly(() => buildClosedQuestionReview({ question }))?.authored?.answerSummary);
  const display = clean(key?.display);
  const stated = (display && (/^[−-]?[\d/.]+$/.test(display) ? `${variable} = ${display.replace('-', '−')}` : display))
    || { noSolution: 'No solution', allReals: 'All real numbers' }[key?.outcome]
    || (STATES_AN_ANSWER.test(summary) && summary)
    || quietly(() => (question.inequalityText ? solvedInequality(question) : solvedEquation(question)))
    || quietly(() => solvedWrapped(question, variable));
  return stated ? [`Solution: ${stated}`, ...(graphsItsSolution(question) ? quietly(() => graphLines(stated, variable)) ?? [] : [])] : [];
};

/* ---- a composed question's sort or choice, in the words of its cards ---- */

const cardName = (item, index) => {
  const words = clean(item.label ?? item.text ?? item.math ?? item.latex);
  return words ? `${index + 1} (${words})` : `${index + 1}`;
};
// Named as on the student's screen, which shuffles them: "figures 1, 4", or "cards" where they are cards.
const sortLines = (question) => list(withShuffledSortCards(question).workflow).filter((stage) => stage?.kind === 'figureMatch').flatMap((stage) => {
  const match = question.grading?.[stage.id]?.match;
  if (!match) return [];
  const noun = figureNoun(stage).toLowerCase();
  return list(stage.categories).map((category) => {
    const cards = list(stage.items).flatMap((item, index) => (match[item.id] === category.id ? [cardName(item, index)] : []));
    return `${clean(category.label ?? category.id)}: ${cards.length ? `${cards.length === 1 ? noun : `${noun}s`} ${cards.join(', ')}` : `no ${noun}`}`;
  });
});

// A sort board's review names no group when the names are the board's own.
const boardLines = (question) => {
  const names = new Map(list(question.categories).map((category) => [category.id, clean(category.label)]));
  const cards = new Map(list(question.items).map((item) => [item.id, clean(item.label ?? item.text ?? item.id)]));
  const groups = list(question.validSchemes).length === 1 ? list(question.validSchemes[0].groups) : [];
  if (!groups.length || !groups.every((group) => names.get(group.id))) return [];
  return groups.map((group) => `${names.get(group.id)}: ${list(group.itemIds).map((id) => cards.get(id) ?? id).join('; ')}`);
};

const completedTableLines = (question) => {
  const stage = list(question.workflow).find((entry) => entry?.kind === 'tableInput');
  const values = question.grading?.[stage?.id]?.values;
  if (!stage || !values) return [];
  const pairs = list(stage.xValues).map((x, row) => `(${x}, ${values[`${row}:${stage.responseColumn}`]})`.replace(/-/g, '−'));
  return [
    `Table and points: ${pairs.join(', ')}`,
    question.grading.domainDiscrete && `Domain: ${question.grading.domainDiscrete}`,
    question.grading.rangeDiscrete && `Range: ${question.grading.rangeDiscrete}`,
    question.grading.continuity && `Discrete or continuous: ${question.grading.continuity}`,
  ].filter(Boolean);
};

/* ---- a function read from its graph; a model of a situation ---- */

const readable = (value) => clean(Array.isArray(value) ? value[0] : value)
  .replace(/<=/g, ' ≤ ').replace(/>=/g, ' ≥ ').replace(/([<>])/g, ' $1 ')
  .replace(/-?\binf(?:inity)?\b/g, (name) => (name.startsWith('-') ? '−∞' : '∞')).replace(/-(?=\d)/g, '−').replace(/\s+/g, ' ').trim();
const everyReal = (value) => list(value).some((entry) => /^all\s*real\s*numbers$/i.test(clean(entry)));
const setText = (value) => (everyReal(value) ? 'all real numbers' : readable(value));
const pointText = (point) => (Array.isArray(point) ? point : [point?.x, point?.y]).map((part) => clean(part).replace('-', '−')).join(', ');
const asks = (question, ...names) => list(question.recipe?.ask ?? question.ask).some((name) => names.includes(name));

const functionLines = (question) => {
  const crossings = list(question.xIntercepts);
  const zeros = crossings.map((point) => clean(Array.isArray(point) ? point[0] : point?.x).replace('-', '−'));
  return [
    asks(question, 'xIntercept', 'xInterceptExists') && Array.isArray(question.xIntercepts) && `x-intercept: ${crossings.map((point) => `(${pointText(point)})`).join(', ') || 'none'}`,
    asks(question, 'zeros', 'xInterceptValue') && Array.isArray(question.xIntercepts) && `Zeros: ${zeros.join(', ') || 'none'}`,
    asks(question, 'yIntercept', 'yInterceptExists') && 'yIntercept' in question && `y-intercept: ${question.yIntercept ? `(${pointText(question.yIntercept)})` : 'none'}`,
    asks(question, 'extremePoint', 'extremeKind') && question.extreme?.point && `${question.extreme.kind === 'maximum' ? 'Maximum' : 'Minimum'}: (${pointText(question.extreme.point)})`,
    asks(question, 'axisOfSymmetry') && question.axisOfSymmetry && `Axis of symmetry: ${readable(question.axisOfSymmetry)}`,
    asks(question, 'behavior') && question.behavior && `Behavior: ${readable(question.behavior)}`,
    asks(question, 'domain') && question.correctDomain && `Domain: ${setText(question.correctDomain)}`,
    asks(question, 'range') && question.correctRange && `Range: ${setText(question.correctRange)}`,
  ].filter(Boolean);
};

const relationshipTable = (question) => {
  const [, variable, rule] = /^\s*\w+\s*\(\s*(\w)\s*\)\s*=\s*(.+)$/.exec(clean(list(question.correctEquation)[0] ?? question.correctEquation).replace(/−/g, '-')) || [];
  const line = rule && asks(question, 'table') ? lineOf(rule, '0', variable) : null;
  const rows = line ? list(question.tableXValues) : [];
  return rows.length ? `Table: ${rows.map((x) => `(${x}, ${shown(line.a * x + line.b)})`).join(', ')}` : null;
};

const relationshipLines = (question) => {
  const named = (id) => clean(list(question.quantities).find((entry) => entry?.id === id)?.label) || clean(id);
  return [
    question.correctIndependentId && `Independent quantity: ${named(question.correctIndependentId)}`,
    question.correctDependentId && `Dependent quantity: ${named(question.correctDependentId)}`,
    question.correctEquation && `Equation: ${readable(question.correctEquation)}`,
    relationshipTable(question),
    question.continuity && `Discrete or continuous: ${clean(question.continuity)}`,
    question.correctDomain && `Domain: ${setText(question.correctDomain)}`,
    question.correctRange && `Range: ${setText(question.correctRange)}`,
  ].filter(Boolean);
};

const pointMeaningLines = (question) => {
  const point = question.target?.coordinates ?? question.coordinates;
  return ['x', 'y'].flatMap((axis, index) => {
    const quantity = question.quantities?.[axis];
    return quantity && point ? [`${axis}-coordinate: ${clean(quantity.name)} = ${clean(point[index])} ${clean(quantity.unit)}`] : [];
  });
};

// Kinds the key words itself, before any review.
const OWN = {
  stepAlgebra: stepAlgebraLines,
  figureMatch: sortLines,
  openSortBoard: boardLines,
  functionGraph: completedTableLines,
  relationshipModel: relationshipLines,
  // A lesson's own summary may name only some of what the question asks.
  functionCharacteristics: (question) => (clean(question.solutionReview?.answerSummary) ? functionLines(question) : []),
  contextInterpretation: pointMeaningLines,
};
const PRINTED_BY_FIELD = new Set(['multiAnswer', 'matrixLab']);

/** The answer to a resolved question, one line each; empty when nothing can state it. */
export const answerKeyLines = (question = {}) => {
  const type = clean(question.type || question.toolId);
  const printed = answerLinesFromResolvedQuestion(question);
  // "√50 = 5√2", not "√50 =: 5√2"; "b≤420", not "b<=420".
  if (PRINTED_BY_FIELD.has(type) && printed.length) return printed.map((line) => line.replace('=: ', '= ').replace(/<=/g, '≤').replace(/>=/g, '≥'));
  const own = quietly(() => OWN[type]?.(question)) || [];
  if (own.length) return own;
  const tool = quietly(() => buildToolSolutionReviewModel(question));
  const fromTool = list(tool?.items).filter((item) => clean(item?.value)).map((item) => `${clean(item.label)}: ${clean(item.value)}`);
  if (fromTool.length) return fromTool;
  const summary = clean(quietly(() => buildClosedQuestionReview({ question }))?.authored?.answerSummary);
  if (summary) return [`Answer: ${summary}`];
  const read = type === 'functionCharacteristics' ? functionLines(question) : [];
  return read.length ? read : printed;
};
