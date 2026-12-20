/*
 * LANE PROOF (challenge-step-algebra-design), RED ON PURPOSE UNTIL FIXED.
 *
 * The owner: "the solver in challenge should auto submit when the variable is
 * isolated". Auto-submit (autoSubmitWhenSolved.js) waits for the workspace to
 * call the work complete AND correct. For a Solver Race inequality or
 * absolute-value round AS ISSUED (the public payload the browser receives:
 * pathToolContracts stepAlgebra.sanitizePublicQuestion, which keeps neither
 * courseId nor representSolution), the relation workspace is not complete when
 * the variable is isolated: it still asks for a graph AND interval notation
 * (an inequality) or candidate checks (an absolute-value equation). The
 * server grades only the final relation, so that work only costs time.
 * The browser driver of 637ddeca passed `representSolution: false` by hand,
 * which the issued question never carries.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { getPathToolContract } from '../../functions/shared/pathToolContracts.mjs';
import { SOLVER_RACE_CATALOG } from '../../functions/shared/solverRace.mjs';
import { gradeRelationWorkspace, relationWorkspaceWork } from '../../functions/shared/serverGrading/stepAlgebraWorkspaceGrading.mjs';

const contract = getPathToolContract('stepAlgebra');
const issued = (suffix) => ({ ...contract.sanitizePublicQuestion(SOLVER_RACE_CATALOG.find((e) => e.id === `solverRace_${suffix}`)), type: 'stepAlgebra' });
const CASES = [
  ['linearInequality_two_step', { branches: [{ expressions: ['x', '4'], relations: ['>'] }] }],
  ['absoluteValueEquation_translated', { connective: 'OR', branches: [{ expressions: ['x', '8'], relations: ['='] }, { expressions: ['x', '-2'], relations: ['='] }] }],
  ['absoluteValueInequality_or_open', { connective: 'OR', branches: [{ expressions: ['x', '-4'], relations: ['<'] }, { expressions: ['x', '2'], relations: ['>'] }] }],
];
for (const [suffix, state] of CASES) {
  test(`an issued Solver Race round is finished once the variable is isolated: ${suffix}`, () => {
    const result = gradeRelationWorkspace(issued(suffix), relationWorkspaceWork({ relationState: { kind: 'relation', variable: 'x', special: null, connective: null, ...state } }));
    assert.equal(result.isComplete && result.isCorrect, true,
      `still owed: ${result.parts.filter((p) => !p.isComplete).map((p) => p.label).join('; ')}`);
  });
}
