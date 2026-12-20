// READ-ONLY PROBE: what a Solver Race relation round (inequality / absolute value) must
// have on the board before the workspace calls it complete (= before auto-submit and
// before the Submit button unlocks), for the question AS ISSUED to the browser
// (the public payload: pathToolContracts stepAlgebra.sanitizePublicQuestion).
import '../lib/operatorLoadGuard.mjs';
import { getPathToolContract } from '../../functions/shared/pathToolContracts.mjs';
import { SOLVER_RACE_CATALOG } from '../../functions/shared/solverRace.mjs';
import { gradeRelationWorkspace, relationWorkspaceWork } from '../../functions/shared/serverGrading/stepAlgebraWorkspaceGrading.mjs';
import { inequalitySolutionRepresentationStages } from '../../functions/shared/toolMath/algebra-relations/inequalityRepresentationPolicy.mjs';
const contract = getPathToolContract('stepAlgebra');
const issued = (suffix) => ({ ...contract.sanitizePublicQuestion(SOLVER_RACE_CATALOG.find((e) => e.id === `solverRace_${suffix}`)), type: 'stepAlgebra' });
const solved = {
  linearInequality_two_step: { branches: [{ expressions: ['x', '4'], relations: ['>'] }] },
  linearInequality_compound: { branches: [{ expressions: ['-2', 'x', '4'], relations: ['<', '<='] }] },
  absoluteValueEquation_translated: { connective: 'OR', branches: [{ expressions: ['x', '8'], relations: ['='] }, { expressions: ['x', '-2'], relations: ['='] }] },
  absoluteValueInequality_and_open: { branches: [{ expressions: ['-5', 'x', '5'], relations: ['<', '<'] }] },
  absoluteValueInequality_or_open: { connective: 'OR', branches: [{ expressions: ['x', '-4'], relations: ['<'] }, { expressions: ['x', '2'], relations: ['>'] }] },
};
const rows = Object.entries(solved).map(([suffix, state]) => {
  const question = issued(suffix);
  const r = gradeRelationWorkspace(question, relationWorkspaceWork({ relationState: { kind: 'relation', variable: 'x', special: null, connective: null, ...state } }));
  return {
    equation: question.equation,
    representationStagesAsked: inequalitySolutionRepresentationStages(question).join('+') || 'none',
    completeWithVariableIsolated: r.isComplete,
    stillOwed: r.parts.filter((p) => !p.isComplete).map((p) => p.label).join('; '),
  };
});
console.table(rows);
