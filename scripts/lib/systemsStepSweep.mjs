/*
 * EVERY STEP OF EVERY ALGEBRAIC SYSTEM, DRIVEN HEADLESSLY WITH RIGHT ANSWERS.
 *
 * A Systems Workspace question in algebraic mode is a chain of embedded Step
 * Algebra solves — isolate, solve the reduced equation, back-substitute —
 * then the original-equation checks. A step is finished only when the shared
 * grader the browser and the server both run (stepAlgebraWorkspaceGrading
 * workGraderForQuestion) calls its equation complete, so one refused shape
 * stalls the question with nothing left for the student to do. That is how
 * an exit ticket stopped at "x = −25/4": correct, simplified, never finished.
 *
 * This walks every route a student can take through one question with the
 * SAME code each step runs in the browser:
 *
 *   - each step's question exactly as EmbeddedStepAlgebra builds it
 *     (normalizeEquationForStepAlgebra, solveFor, requireSimplifiedFinalForm);
 *   - each step's equation from the workspace's own helpers
 *     (substituteIntoEquation, solvedRecordFor, solvedRecordExpression,
 *     formatLinearEquation, combineCoefficients);
 *   - the finished equation in every way a student writes a right value
 *     (7, \frac{-25}{4}, -\frac{25}{4}), read through latexToExpression
 *     the way Step Algebra's Simplify reads what was typed;
 *   - the original-equation check (twoByTwoVerificationValid) and the
 *     systemsWorkspace grader on the whole 2×2 work.
 *
 * Routes: substitution (each variable that can be isolated, in each
 * equation, back-substituted into each equation) and elimination (each
 * variable, back-substituted into each equation). A 3×3 is checked at its
 * last step, the same embedded solve: each variable solved from each
 * equation once the other two values are known.
 *
 * A finding is a route that cannot reach Verify (or Submit): the step, the
 * equation it opened on, what was written, and what the grader said. Exact
 * arithmetic throughout (mathjs fractions); nothing is read from the key.
 *
 *   sweepSystemsQuestion(question) -> { routes, findings, skipped? }
 */
import { all, create } from 'mathjs';

import { realItems } from './gradingParityAudit/realItems.mjs';

import { latexToExpression } from '../../functions/shared/algebra/algebraAstEngine.mjs';
import { gradeWorkWithGrader } from '../../functions/shared/serverGrading/toolWorkGrading.mjs';
import { workGraderForQuestion } from '../../functions/shared/serverGrading/stepAlgebraWorkspaceGrading.mjs';
import { equationWorkspaceWork } from '../../functions/shared/serverGrading/stepAlgebraWorkspaceGrading.mjs';
import systemsWorkspaceGrader from '../../functions/shared/serverGrading/tools/systemsWorkspace.mjs';
import { solvedValuesWork, verificationSidesWork } from '../../functions/shared/serverGrading/tools/systemsWorkspace/algebraic.mjs';
import {
  combineCoefficients,
  formatLinearEquation,
  normalizeEquationForStepAlgebra,
  separatedTwoByTwo,
  solvedRecordExpression,
  solvedRecordFor,
  substituteIntoEquation,
  twoByTwoVerificationSides,
  twoByTwoVerificationValid,
  variableIsIsolated,
} from '../../functions/shared/toolMath/systemsWorkspace/algebraicSystemsEngine.mjs';

const math = create(all, { number: 'Fraction' });
const F = (value) => math.fraction(value);
const isZero = (value) => math.equal(F(value), 0);

/* ------------------------------------------------------- exact reading */

/** a·v1 + b·v2 (+ c·v3) = d, exactly, read from the equation text. */
export const exactRow = (equation, variables) => {
  const [left, right] = String(equation).split('=');
  const node = math.parse(`(${left}) - (${right})`);
  const at = (point) => F(node.evaluate(Object.fromEntries(variables.map((name, index) => [name, F(point[index])]))));
  const zero = variables.map(() => 0);
  const constant = at(zero);
  const coefficients = variables.map((_, index) => math.subtract(at(zero.map((__, j) => (j === index ? 1 : 0))), constant));
  return { coefficients, constant: math.unaryMinus(constant) };
};

/** The unique solution by elimination on fractions, or null for none / infinitely many. */
export const exactSolution = (rows) => {
  const n = rows.length;
  const m = rows.map((row) => [...row.coefficients.map(F), F(row.constant)]);
  for (let col = 0; col < n; col += 1) {
    const pivot = m.findIndex((r, index) => index >= col && !isZero(r[col]));
    if (pivot < 0) return null;
    [m[col], m[pivot]] = [m[pivot], m[col]];
    for (let r = 0; r < n; r += 1) {
      if (r === col || isZero(m[r][col])) continue;
      const factor = math.divide(m[r][col], m[col][col]);
      m[r] = m[r].map((value, k) => math.subtract(value, math.multiply(factor, m[col][k])));
    }
  }
  return m.map((r, index) => math.divide(r[n], r[index]));
};

const fractionText = (value) => {
  const f = F(value);
  const sign = f.s < 0 ? '-' : '';
  return Number(f.d) === 1 ? `${sign}${f.n}` : `${sign}${f.n}/${f.d}`;
};

/**
 * Every way a student writes a right value as the finished side: an integer
 * as itself; a fraction with its sign on the numerator (\frac{-25}{4}) and
 * outside the bar (-\frac{25}{4}) — the same number, both simplified.
 */
export const rightValueShapes = (value) => {
  const f = F(value);
  if (Number(f.d) === 1) return [{ shape: 'integer', latex: fractionText(f) }];
  const n = String(f.n);
  const d = String(f.d);
  if (f.s >= 0) return [{ shape: 'fraction', latex: `\\frac{${n}}{${d}}` }];
  return [
    { shape: 'negative numerator', latex: `\\frac{-${n}}{${d}}` },
    { shape: 'minus outside the bar', latex: `-\\frac{${n}}{${d}}` },
  ];
};

/** The same value not in lowest terms (−50/8 for −25/4): never a finished final form. */
export const unsimplifiedValueShape = (value) => {
  const f = F(value);
  const n = Number(f.n) * 2;
  const d = Number(f.d) * 2;
  return { shape: 'not in lowest terms', latex: `${f.s < 0 ? '-' : ''}\\frac{${n}}{${d}}` };
};

/** "-\frac{5}{2}y+3": a linear expression in one variable as a student types it. */
const linearLatex = (coefficient, variable, constant) => {
  const term = (value, withVariable) => {
    const f = F(value);
    const magnitude = math.abs(f);
    const body = Number(magnitude.d) === 1 ? String(magnitude.n) : `\\frac{${magnitude.n}}{${magnitude.d}}`;
    if (withVariable) return `${f.s < 0 ? '-' : ''}${math.equal(magnitude, 1) ? '' : body}${variable}`;
    return `${f.s < 0 ? '-' : ''}${body}`;
  };
  const parts = [];
  if (!isZero(coefficient)) parts.push(term(coefficient, true));
  if (!isZero(constant)) {
    const text = term(constant, false);
    parts.push(parts.length && !text.startsWith('-') ? `+${text}` : text);
  }
  return parts.join('') || '0';
};

/* ------------------------------------------------------ one embedded solve */

/** The question EmbeddedStepAlgebra builds for one step. */
const embeddedQuestion = (equationText, solveFor, { strict = false } = {}) => {
  let equation;
  try {
    equation = normalizeEquationForStepAlgebra(equationText);
  } catch {
    equation = equationText;
  }
  return {
    equation,
    solveFor,
    prompt: `Solve this equation for ${solveFor}.`,
    ...(strict ? { requireSimplifiedFinalForm: true } : {}),
    showHint: false,
  };
};

/** The objective part the embedded workspace reports for an equation it holds. */
const objectivePart = (question, equation) => {
  const result = gradeWorkWithGrader({
    grader: workGraderForQuestion(question),
    question,
    work: equationWorkspaceWork({ equation, promptAnswers: {} }),
  });
  const part = (result.parts || []).find((entry) => entry.id === 'algebra-objective') || null;
  return { graded: result.graded === true, part };
};

/**
 * Finish one embedded solve with `variable = value`, written each right way.
 * Returns the record the workspace keeps (solvedRecordFor of the response the
 * embedded workspace reports) or the findings that stopped it.
 */
const finishStep = ({ step, equationText, variable, value, strict, findings, route }) => {
  const question = embeddedQuestion(equationText, variable, { strict });
  // Already finished as it opens (x = 4 needs no move): reported at once.
  const pristine = objectivePart(question, null);
  let record = null;
  for (const { shape, latex } of rightValueShapes(value)) {
    const right = latexToExpression(latex);
    const { part } = objectivePart(question, { left: variable, right });
    const where = { route, step, equation: equationText, written: `${variable} = ${latex}`, shape };
    if (!part) {
      findings.push({ ...where, reason: 'the step opened on no readable equation' });
      continue;
    }
    if (!part.isComplete) {
      findings.push({ ...where, reason: `not complete${strict ? ' (simplified final form required)' : ''}: the step stays open` });
      continue;
    }
    if (!part.isCorrect) {
      findings.push({ ...where, reason: 'complete but marked incorrect' });
      continue;
    }
    const solved = solvedRecordFor(part.response, variable);
    if (!solved || Math.abs(solved.value - Number(F(value))) > 1e-9) {
      findings.push({ ...where, reason: `the workspace read the finished step as ${JSON.stringify(solved)}` });
      continue;
    }
    record ??= solved;
  }
  if (strict && !isZero(value)) {
    // Never the other way: the right value not in lowest terms (−50/8 for
    // −25/4, 6/2 for 3) does not finish a step that asks for final form.
    const unsimplified = unsimplifiedValueShape(value);
    const { part } = objectivePart(question, { left: variable, right: latexToExpression(unsimplified.latex) });
    if (part?.isComplete) {
      findings.push({ route, step, equation: equationText, written: `${variable} = ${unsimplified.latex}`, shape: unsimplified.shape, reason: 'an unsimplified value finished a step that requires simplified final form' });
    }
  }
  return { record, openedComplete: Boolean(pristine.part?.isComplete) };
};

/* ------------------------------------------------------------------- 2×2 */

const verifySides = (equationText, variables, solution) => {
  const [left, right] = equationText.split('=');
  const scope = Object.fromEntries(variables.map((name, index) => [name, solution[index]]));
  return [left, right].map((side) => F(math.evaluate(side, scope)));
};

const verificationAndSubmit = ({ question, variables, equations, solution, records, findings, route }) => {
  const values = Object.fromEntries(variables.map((name) => [name, records[name]?.value]));
  const sides = {};
  equations.forEach((equationText, index) => {
    const [leftValue, rightValue] = verifySides(equationText, variables, solution);
    // A side the equation writes as a number is shown as given (TL50).
    const entry = twoByTwoVerificationSides(equationText, {
      leftAnswer: rightValueShapes(leftValue).at(-1).latex,
      rightAnswer: rightValueShapes(rightValue).at(-1).latex,
    });
    sides[`E${index + 1}`] = entry;
    if (!twoByTwoVerificationValid(equationText, values, entry.leftAnswer, entry.rightAnswer)) {
      findings.push({ route, step: 'verify', equation: equationText, written: `${entry.leftAnswer} = ${entry.rightAnswer}`, reason: 'the original-equation check refused the right sides' });
    }
  });
  const result = gradeWorkWithGrader({
    grader: systemsWorkspaceGrader,
    question,
    work: {
      dimension: 2,
      method: question.method === 'studentChoice' ? (route.startsWith('elimination') ? 'elimination' : 'substitution') : question.method,
      values: solvedValuesWork(values),
      verification: verificationSidesWork(sides),
      reducedStatement: null,
      specialCase: { statementTruth: '', solutionCount: '', classification: '' },
      ...(question.askEfficiency ? { efficiencyReason: 'It is the fastest here.' } : {}),
    },
  });
  if (result.graded !== true || result.isCorrect !== true) {
    findings.push({ route, step: 'submit', equation: equations.join(' ; '), written: JSON.stringify(values), reason: `the systems grader said ${result.graded ? `isCorrect ${result.isCorrect}` : `ungraded (${result.reason})`}` });
  }
};

const backSubstituteRoutes = ({ question, variables, equations, rows, solution, surviving, removed, first, routeName, findings, routes }) => {
  const firstExpression = solvedRecordExpression(first);
  equations.forEach((equationText, index) => {
    const removedIndex = variables.indexOf(removed);
    if (isZero(rows[index].coefficients[removedIndex])) return; // nothing to solve for there
    const route = `${routeName}, back-substitute into equation ${index + 1}`;
    routes.push(route);
    const backText = substituteIntoEquation(equationText, surviving, firstExpression);
    const { record: second } = finishStep({
      step: 'back-substitute', equationText: backText, variable: removed, value: solution[removedIndex], strict: true, findings, route,
    });
    if (!second) return;
    verificationAndSubmit({ question, variables, equations, solution, records: { [surviving]: first, [removed]: second }, findings, route });
  });
};

const sweepTwoByTwo = (question, findings, routes) => {
  const { variables, equations } = question;
  const rows = equations.map((equation) => exactRow(equation, variables));
  const solution = exactSolution(rows);
  if (!solution) return { skipped: 'no unique solution: the reduction ends on a statement, not a back-substitution' };
  if (separatedTwoByTwo(equations, variables)) return { skipped: 'separated rows: each equation is solved on its own' };
  const methods = question.method === 'studentChoice' ? ['substitution', 'elimination'] : [question.method || 'substitution'];
  // Elimination is checked on every 2×2: a substitution item's numbers are
  // the same numbers an elimination student would meet.
  if (!methods.includes('elimination')) methods.push('elimination');

  if (methods.includes('substitution')) {
    rows.forEach((row, index) => variables.forEach((variable, vIndex) => {
      if (isZero(row.coefficients[vIndex])) return;
      const otherIndex = 1 - index;
      const other = variables[1 - vIndex];
      if (isZero(rows[otherIndex].coefficients[vIndex])) return; // nothing to substitute into
      const routeName = `substitution: isolate ${variable} in equation ${index + 1}`;
      // Isolate: v = A·w + B, written the way a student simplifies it.
      const coefficient = math.divide(math.unaryMinus(row.coefficients[1 - vIndex]), row.coefficients[vIndex]);
      const constant = math.divide(row.constant, row.coefficients[vIndex]);
      const isolatedLatex = linearLatex(coefficient, other, constant);
      let isolated = null;
      if (variableIsIsolated(equations[index], variable)) {
        isolated = equations[index].split('=').map((side) => side.trim()).find((side) => side !== variable);
      } else {
        const q = embeddedQuestion(equations[index], variable);
        const { part } = objectivePart(q, { left: variable, right: latexToExpression(isolatedLatex) });
        if (!part?.isComplete || !part.isCorrect) {
          findings.push({ route: routeName, step: 'isolate', equation: equations[index], written: `${variable} = ${isolatedLatex}`, reason: `isolate ${part?.isComplete ? 'marked incorrect' : 'not complete'}` });
          return;
        }
        isolated = solvedRecordFor(part.response, variable)?.expression ?? null;
        if (isolated == null) {
          // A symbolic side: solvedRecordFor needs a number. The workspace
          // keeps the expression (solvedExpressionFor).
          isolated = latexToExpression(isolatedLatex);
        }
      }
      const reduced = substituteIntoEquation(equations[otherIndex], variable, isolated);
      const { record: first } = finishStep({
        step: 'solve', equationText: reduced, variable: other, value: solution[1 - vIndex], strict: false, findings, route: routeName,
      });
      if (!first) return;
      backSubstituteRoutes({ question, variables, equations, rows, solution, surviving: other, removed: variable, first, routeName, findings, routes });
    }));
  }

  if (methods.includes('elimination')) {
    variables.forEach((target, tIndex) => {
      const [p, q] = rows.map((row) => row.coefficients[tIndex]);
      if (isZero(p) || isZero(q)) return;
      const routeName = `elimination: eliminate ${target}`;
      // Scale each row so the target cancels on addition.
      const scaled = [rows[0], rows[1]].map((row, index) => {
        const factor = index === 0 ? q : math.unaryMinus(p);
        return { a: Number(math.multiply(row.coefficients[0], factor)), b: Number(math.multiply(row.coefficients[1], factor)), c: Number(math.multiply(row.constant, factor)) };
      });
      const combined = combineCoefficients(scaled[0], scaled[1], 'add');
      const surviving = variables[1 - tIndex];
      const reduced = formatLinearEquation(combined, variables);
      const { record: first } = finishStep({
        step: 'solve', equationText: reduced, variable: surviving, value: solution[1 - tIndex], strict: false, findings, route: routeName,
      });
      if (!first) return;
      backSubstituteRoutes({ question, variables, equations, rows, solution, surviving, removed: target, first, routeName, findings, routes });
    });
  }
  return {};
};

/* ------------------------------------------------------------------- 3×3 */

/** The last step of a 3×3: each variable from each equation, the other two known. */
const sweepThreeByThree = (question, findings, routes) => {
  const { variables, equations } = question;
  const rows = equations.map((equation) => exactRow(equation, variables));
  const solution = exactSolution(rows);
  if (!solution) return { skipped: 'no unique solution' };
  equations.forEach((equationText, index) => variables.forEach((variable, vIndex) => {
    if (isZero(rows[index].coefficients[vIndex])) return;
    const route = `3×3: solve equation ${index + 1} for ${variable}`;
    routes.push(route);
    let text = equationText;
    variables.forEach((known, kIndex) => {
      if (kIndex === vIndex) return;
      const record = { variable: known, value: Number(solution[kIndex]), expression: latexToExpression(rightValueShapes(solution[kIndex]).at(-1).latex) };
      text = substituteIntoEquation(text, known, solvedRecordExpression(record));
    });
    finishStep({ step: 'back-substitute', equationText: text, variable, value: solution[vIndex], strict: true, findings, route });
  }));
  return {};
};

/* ------------------------------------------------------------------ entry */

export const isAlgebraicSystemQuestion = (question) => question?.type === 'systemsWorkspace'
  && question.mode === 'algebraic'
  && Array.isArray(question.equations)
  && [2, 3].includes(question.equations.length);

export const sweepSystemsQuestion = (question) => {
  const findings = [];
  const routes = [];
  const variables = Array.isArray(question.variables) && question.variables.length === question.equations.length
    ? question.variables
    : ['x', 'y', 'z'].slice(0, question.equations.length);
  const normalized = { ...question, variables };
  let outcome;
  try {
    outcome = question.equations.length === 2
      ? sweepTwoByTwo(normalized, findings, routes)
      : sweepThreeByThree(normalized, findings, routes);
  } catch (error) {
    findings.push({ route: '(whole question)', step: 'read', equation: question.equations.join(' ; '), reason: `the sweep could not read it: ${error.message}` });
    outcome = {};
  }
  return { routes, findings, ...outcome };
};

/**
 * Every algebraic systems item in teacher-import-jsons, each Question Family
 * slot drawn on `seats` seats (realItems: the lesson compiled as a teacher's
 * import compiles it), swept.
 */
export const runSystemsStepSweep = ({ seats: count = 3 } = {}) => {
  const { items } = realItems({ seats: count });
  const systems = items.filter((item) => isAlgebraicSystemQuestion(item.question));
  const results = systems.map((item) => ({ id: item.id, equations: item.question.equations, method: item.question.method, ...sweepSystemsQuestion(item.question) }));
  return {
    items: results.length,
    routes: results.reduce((total, result) => total + result.routes.length, 0),
    skipped: results.filter((result) => result.skipped).map((result) => ({ id: result.id, why: result.skipped })),
    stuck: results.filter((result) => result.findings.length),
  };
};
