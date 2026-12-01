/*
 * A CORRECT, SIMPLIFIED BACK-SUBSTITUTION THAT NEVER FINISHED.
 *
 * An exit ticket (Honors substitution lesson, systems.algebraic2x2, fraction
 * form) delivered x − 5y = 0 ; −3x − y = 20, solution (−25/4, −5/4). The
 * student reached x = −25/4 in the back-substitution step, which requires
 * simplified final form — and it never completed, so Verify never opened and
 * the question could not be submitted. The line under the board said
 * "Choose an operation".
 *
 * Root cause: expressionIsSimplified compared the student's expression with
 * mathjs's simplified one as TEXT. A student who types −\frac{25}{4} (the
 * minus outside the bar, as it is written by hand) sends −((25)/(4)), which
 * prints −(25 / 4); mathjs prints the same number −25 / 4. They never matched.
 * The check is shared (functions/shared/algebra/algebraAstEngine.mjs), so the
 * browser's step and the server's re-grade of it agree.
 *
 * Held here: the exact case, every negative-fraction shape, that a wrong or
 * unsimplified value still never finishes the step and the student is told
 * what is left, and the step sweep over every substitution and elimination
 * item (scripts/lib/systemsStepSweep.mjs; the full run is
 * scripts/sweep-systems-steps.mjs). The browser journey is
 * tests/browser/systemsBackSubstitution.mjs.
 */
import test from 'node:test';
import assert from 'node:assert/strict';

import {
  expressionIsSimplified,
  finalFormIssue,
  finalFormIssueMessage,
  isSolvedEquation,
  latexToExpression,
} from '../../functions/shared/algebra/algebraAstEngine.mjs';
import { gradeWorkWithGrader } from '../../functions/shared/serverGrading/toolWorkGrading.mjs';
import { equationWorkspaceWork, workGraderForQuestion } from '../../functions/shared/serverGrading/stepAlgebraWorkspaceGrading.mjs';
import { gradeServerResponse } from '../../functions/shared/serverGrading/serverResponseGrading.mjs';
import systemsWorkspaceGrader from '../../functions/shared/serverGrading/tools/systemsWorkspace.mjs';
import {
  normalizeEquationForStepAlgebra,
  solvedRecordExpression,
  solvedRecordFor,
  substituteIntoEquation,
} from '../../functions/shared/toolMath/systemsWorkspace/algebraicSystemsEngine.mjs';
import { rightValueShapes, runSystemsStepSweep, sweepSystemsQuestion } from '../../scripts/lib/systemsStepSweep.mjs';
import { SYSTEMS_BACK_SUBSTITUTION_QUESTIONS } from '../browser/systemsBackSubstitutionQuestions.mjs';

const DOL = SYSTEMS_BACK_SUBSTITUTION_QUESTIONS[0];

/** The back-substitution step exactly as EmbeddedStepAlgebra builds it (requireSimplifiedFinalForm). */
const backSubStep = (equationIndex) => {
  const first = solvedRecordFor('y = \\frac{-5}{4}', 'y');
  const text = substituteIntoEquation(DOL.equations[equationIndex], 'y', solvedRecordExpression(first));
  return { equation: normalizeEquationForStepAlgebra(text), solveFor: 'x', prompt: 'Use your substitution to solve this equation for x.', requireSimplifiedFinalForm: true, showHint: false };
};
/** The objective part the embedded workspace reports with `x = <typed>` on its board. */
const finish = (question, typedLatex) => {
  const result = gradeWorkWithGrader({
    grader: workGraderForQuestion(question),
    question,
    work: equationWorkspaceWork({ equation: { left: 'x', right: latexToExpression(typedLatex) } }),
  });
  return result.parts.find((part) => part.id === 'algebra-objective');
};
const strict = (right) => ({ left: 'x', right, variable: 'x', objective: { kind: 'isolate', variable: 'x', requireSimplifiedFinalForm: true } });

test('the reported exit ticket is the family instance the harness mounts', () => {
  assert.deepEqual(DOL.equations, ['x - 5y = 0', '-3x - y = 20']);
  assert.equal(DOL.familyInstance.familyId, 'systems.algebraic2x2');
  assert.equal(DOL.method, 'substitution');
  assert.equal(DOL.requireVerification, true);
  assert.equal(DOL.exactSolution, true);
  assert.deepEqual([DOL.solutionKey.x, DOL.solutionKey.y], ['-25/4', '-5/4']);
});

test('x = −25/4 finishes the back-substitution step however its minus sign is written, into either equation', () => {
  for (const equationIndex of [0, 1]) {
    const question = backSubStep(equationIndex);
    for (const typed of ['-\\frac{25}{4}', '\\frac{-25}{4}', '-\\left(\\frac{25}{4}\\right)', '-25/4']) {
      const part = finish(question, typed);
      assert.equal(part.isComplete, true, `${question.equation}: x = ${typed} must finish the step`);
      assert.equal(part.isCorrect, true, `${question.equation}: x = ${typed} is right`);
      // What the workspace keeps from it: the number for grading, the exact
      // value for the Verify tokens.
      const record = solvedRecordFor(part.response, 'x');
      assert.equal(record.value, -6.25);
      assert.equal(String(latexToExpression(solvedRecordExpression(record))).replace(/[\s()]/g, ''), '-25/4');
    }
  }
});

test('the root cause: a negative fraction is simplified with the minus on either side of the bar', () => {
  for (const shape of ['-((25)/(4))', '-(25/4)', '-25/4', '(-25)/4', '-(1/2)', '-((5)/(4))', '-3', '0', '7/3']) {
    assert.equal(expressionIsSimplified(shape), true, shape);
    assert.equal(isSolvedEquation(strict(shape)), true, `x = ${shape}`);
  }
  // Still refused: not in lowest terms, arithmetic left, a whole number as a
  // fraction, a zero or a one in the denominator, a sign on the denominator.
  for (const shape of ['-((50)/(8))', '-(50/8)', '5 * (-5 / 4)', '0 + -25/4', '-((4)/(2))', '-((4)/(1))', '-((0)/(4))', '(20)/(-16)', '2/(-4)', '-(-(25/4))']) {
    assert.equal(expressionIsSimplified(shape), false, shape);
    assert.equal(isSolvedEquation(strict(shape)), false, `x = ${shape}`);
  }
  // Only a minus over a fraction of two whole numbers moves: symbolic sides
  // read as before.
  assert.equal(expressionIsSimplified('-(x/2)'), false);
});

test('a wrong or unsimplified value never finishes the step, and the student is told what is left', () => {
  const question = backSubStep(0);
  // −50/8 is right and not in lowest terms: held, with the reason.
  const unsimplified = finish(question, '-\\frac{50}{8}');
  assert.equal(unsimplified.isComplete, false);
  const issue = finalFormIssue(strict(latexToExpression('-\\frac{50}{8}')));
  assert.deepEqual({ ...issue, expression: undefined }, { variable: 'x', side: 'right', expression: undefined, kind: 'unsimplified' });
  assert.equal(finalFormIssueMessage(issue), 'x is isolated, but −50/8 is not in simplified final form yet. Use Simplify to finish the arithmetic and write it as one number in lowest terms.');
  // Arithmetic left over says so too, without the answer.
  const product = finalFormIssueMessage(finalFormIssue(strict('5 * (-5 / 4)')));
  assert.match(product, /^x is isolated, but 5 · \(−5\/4\) is not in simplified final form yet\./);
  assert.doesNotMatch(product, /25\/4/);
  // A decimal is named as one.
  assert.match(finalFormIssueMessage(finalFormIssue(strict('-6.25'))), /−6\.25 is a decimal\..*exact fraction in lowest terms/);
  assert.equal(finish(question, '-6.25').isComplete, false);
  // A wrong value in final form is never marked right, here or by the
  // systems grader (the browser's Check and the server's re-grade).
  const wrong = finish(question, '-\\frac{25}{3}');
  assert.equal(wrong.isCorrect, false);
  // Nothing is said when there is nothing to say: solved, not yet isolated,
  // or a step that does not require final form.
  assert.equal(finalFormIssue(strict('-((25)/(4))')), null);
  assert.equal(finalFormIssue({ ...strict('20'), left: '-3 * x' }), null);
  assert.equal(finalFormIssue({ ...strict('-((50)/(8))'), objective: { kind: 'isolate', variable: 'x', requireSimplifiedFinalForm: false } }), null);
});

test('the browser\'s Check and the server grade the finished exit ticket the same, and only the right pair is right', () => {
  const work = (x, y) => ({
    dimension: 2,
    method: 'substitution',
    values: { x, y },
    verification: { E1: { left: '0', right: '0' }, E2: { left: '20', right: '20' } },
    reducedStatement: null,
    specialCase: { statementTruth: '', solutionCount: '', classification: '' },
  });
  const right = gradeWorkWithGrader({ grader: systemsWorkspaceGrader, question: DOL, work: work(-6.25, -1.25) });
  assert.equal(right.isCorrect, true);
  const server = gradeServerResponse({ question: DOL, response: right.toolResponse });
  assert.equal(server.isCorrect, true, 'the server re-grade agrees');
  const wrong = gradeWorkWithGrader({ grader: systemsWorkspaceGrader, question: DOL, work: work(-25 / 3, -1.25) });
  assert.equal(wrong.isCorrect, false);
  assert.equal(gradeServerResponse({ question: DOL, response: wrong.toolResponse }).isCorrect, false);
});

test('the sweep writes every negative fraction both ways, so a shape the step refuses is found', () => {
  assert.deepEqual(rightValueShapes(-6.25).map((entry) => entry.latex), ['\\frac{-25}{4}', '-\\frac{25}{4}']);
  assert.deepEqual(rightValueShapes(3).map((entry) => entry.latex), ['3']);
  const swept = sweepSystemsQuestion(DOL);
  assert.equal(swept.routes.length >= 8, true, `${swept.routes.length} routes`);
  assert.deepEqual(swept.findings, [], 'every substitution and elimination route through the exit ticket reaches Submit');
});

test('every substitution and elimination item, and three versions of each family slot, reaches Verify and Submit by every route', () => {
  const report = runSystemsStepSweep({ seats: 3 });
  assert.equal(report.items >= 60, true, `${report.items} algebraic systems items`);
  assert.equal(report.routes >= 500, true, `${report.routes} routes`);
  assert.ok(report.stuck.length === 0, report.stuck.map((result) => `${result.id}: ${result.findings.map((finding) => `[${finding.route}] ${finding.step} ${finding.equation} -> ${finding.written}: ${finding.reason}`).join('; ')}`).join('\n'));
});

test('Step Algebra says what is left in place of "Choose an operation" when the variable is isolated but not final', async () => {
  const { componentSource, executableSource } = await import('./helpers/sourceContract.mjs');
  const core = executableSource(componentSource('src/StepByStepAlgebraCore.jsx'));
  // The board's idle line: the final-form reason first, the operation prompt only otherwise.
  assert.match(core, /const finalFormProblem = useMemo\(\(\) => \([^)]*finalFormIssue\(equation\)/);
  assert.match(core, /!armedTile && !pendingMove && !inlineToolActive && \(finalFormProblem\s*\?[\s\S]{0,200}finalFormProblemText[\s\S]{0,200}:\s*<div className="algebra-operation-idle-hint">Choose an operation\./);
  // A committed move that leaves x isolated but unfinished says so too.
  assert.match(core, /const nextFinalFormIssue = nextSolved \? null : finalFormIssue\(nextEquation\)/);
  assert.equal((core.match(/finalFormIssueMessage\(nextFinalFormIssue\)/g) || []).length, 2, 'with verdicts shown and withheld');
});
