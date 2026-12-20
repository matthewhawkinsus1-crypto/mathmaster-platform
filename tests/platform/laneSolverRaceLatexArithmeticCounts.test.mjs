/*
 * LANE PROOF (challenge-step-algebra-design), RED ON PURPOSE UNTIL FIXED.
 *
 * The owner: "some levels ... do not count correct solving as correct because
 * it was not the most optimal". In Solver Race (Live Challenge step algebra)
 * the equation workspace sends its board as LaTeX (StepByStepAlgebraCore
 * `equationLatex` -> pathToolResponses `finalEquation`). The server's Solver
 * Race grade folds arithmetic left on an isolated side only when it is plain
 * text ("(20-5)/3", d7930709); a LaTeX \frac or \left( is never folded, so a
 * correct answer reached by a longer road, with the arithmetic kept (the
 * workspace says simplifying is optional), is marked WRONG while the
 * student's own screen calls it solved and correct, and auto-submit sends it.
 *
 * Each board below is one the workspace calls complete and correct. The test
 * asserts the server agrees. It fails on main 0d98233 for five of them.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { getPathToolContract } from '../../functions/shared/pathToolContracts.mjs';
import { SOLVER_RACE_CATALOG } from '../../functions/shared/solverRace.mjs';
import { gradeEquationWorkspace, equationWorkspaceWork } from '../../functions/shared/serverGrading/stepAlgebraWorkspaceGrading.mjs';
import { equationLatexOrText } from '../../functions/shared/serverGrading/stepAlgebraEquationVerdict.mjs';

const contract = getPathToolContract('stepAlgebra');
const structure = (suffix) => SOLVER_RACE_CATALOG.find((entry) => entry.id === `solverRace_${suffix}`);

const BOARDS = [
  ['linearEquation_two_step', 'x', '(20 - 5) / 3'],
  ['linearEquation_two_step', 'x', '(20/3) - (5 / 3)'],
  ['linearEquation_negative_coefficient', 'x', '13 / -2 - 3 / -2'],
  ['linearEquation_fraction', 'x', '(5 - 2) * 4 + 3'],
  ['linearEquation_divide', 'x', '3 * 4'],
  // Controls: these already count.
  ['linearEquation_two_step', 'x', '5'],
  ['linearEquation_two_step', 'x', '15 / 3'],
];

for (const [suffix, left, right] of BOARDS) {
  test(`a correct isolated board counts on the server: ${structure(suffix).equation} -> ${left} = ${right}`, () => {
    const question = structure(suffix);
    const screen = gradeEquationWorkspace(question, equationWorkspaceWork({ equation: { left, right } }))
      .parts.find((part) => part.id === 'algebra-objective');
    assert.equal(screen.isComplete && screen.isCorrect, true, 'precondition: the workspace calls this solved and correct');
    const finalEquation = equationLatexOrText({ left, right });
    const server = contract.gradeStudentResponse(contract.buildPrivateGradingDefinition(question), { finalEquation });
    assert.equal(server.isCorrect, true, `the server marks "${finalEquation}" wrong`);
    assert.equal(server.score, 1);
  });
}
