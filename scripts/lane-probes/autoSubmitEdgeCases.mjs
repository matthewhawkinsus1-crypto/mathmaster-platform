// READ-ONLY PROBE: for finished boards in Live Challenge step algebra, does the
// workspace call it solved+correct (the auto-submit trigger, autoSubmitWhenSolved.js)
// and does the server's Solver Race grade agree?
import '../lib/operatorLoadGuard.mjs';
import { getPathToolContract } from '../../functions/shared/pathToolContracts.mjs';
import { SOLVER_RACE_CATALOG } from '../../functions/shared/solverRace.mjs';
import { gradeEquationWorkspace, equationWorkspaceWork, gradeRelationWorkspace, relationWorkspaceWork } from '../../functions/shared/serverGrading/stepAlgebraWorkspaceGrading.mjs';
import { equationLatexOrText } from '../../functions/shared/serverGrading/stepAlgebraEquationVerdict.mjs';
import { relationStateToText } from '../../functions/shared/toolMath/algebra-relations/algebraRelationFoundation.mjs';
const contract = getPathToolContract('stepAlgebra');
const q = (suffix) => SOLVER_RACE_CATALOG.find((e) => e.id === `solverRace_${suffix}`);
const server = (question, raw) => contract.gradeStudentResponse(contract.buildPrivateGradingDefinition(question), raw).isCorrect === true;
const rows = [];
const eqCase = (suffix, left, right, note) => {
  const question = q(suffix);
  const part = gradeEquationWorkspace(question, equationWorkspaceWork({ equation: { left, right } })).parts.find((p) => p.id === 'algebra-objective');
  const sent = equationLatexOrText({ left, right });
  rows.push({ equation: question.equation, board: `${left} = ${right}`, note, autoSubmits: Boolean(part.isComplete && part.isCorrect), screenComplete: part.isComplete, serverCorrect: server(question, { finalEquation: sent }) });
};
const relCase = (suffix, state, note) => {
  const question = q(suffix);
  const relationState = { kind: 'relation', variable: 'x', special: null, connective: null, ...state };
  const result = gradeRelationWorkspace(question, relationWorkspaceWork({ relationState }));
  const part = result.parts?.[0] || {};
  const sent = relationStateToText(relationState);
  rows.push({ equation: question.equation, board: sent, note, autoSubmits: Boolean(result.isComplete && result.isCorrect), screenComplete: Boolean(result.isComplete), serverCorrect: server(question, { finalRelation: sent }) });
};
eqCase('linearEquation_two_step', 'x', '5', 'x = 5');
eqCase('linearEquation_two_step', '5', 'x', '5 = x');
eqCase('linearEquation_two_step', 'x', '10 / 2', 'unsimplified quotient');
eqCase('linearEquation_two_step', 'x', '-(-5)', 'double negative');
eqCase('linearEquation_two_step', 'x', '(20 - 5) / 3', 'arithmetic kept (part A)');
eqCase('linearEquation_two_step', '-x', '-5', 'not isolated: -x = -5');
eqCase('linearEquation_two_step', 'x', '6', 'isolated but WRONG');
eqCase('linearEquation_two_step', '3 * x', '15', 'not isolated: 3x = 15');
eqCase('linearEquation_fraction_both_sides', 'x', '13', 'x = 13');
eqCase('literalEquation_two_step', 'x', '(y - b) / a', 'literal solved');
relCase('linearInequality_two_step', { branches: [{ expressions: ['x', '4'], relations: ['>'] }] }, 'x > 4');
relCase('linearInequality_two_step', { branches: [{ expressions: ['4', 'x'], relations: ['<'] }] }, '4 < x');
relCase('linearInequality_two_step', { branches: [{ expressions: ['x', '(11 - 3) / 2'], relations: ['>'] }] }, 'arithmetic kept');
relCase('linearInequality_two_step', { branches: [{ expressions: ['2 * x', '8'], relations: ['>'] }] }, 'not isolated');
relCase('linearInequality_compound', { branches: [{ expressions: ['-2', 'x', '4'], relations: ['<', '<='] }] }, 'compound');
relCase('absoluteValueEquation_translated', { connective: 'OR', branches: [{ expressions: ['x', '8'], relations: ['='] }, { expressions: ['x', '-2'], relations: ['='] }] }, 'OR values');
relCase('absoluteValueEquation_translated', { connective: 'OR', branches: [{ expressions: ['x', '5 + 3'], relations: ['='] }, { expressions: ['x', '-5 + 3'], relations: ['='] }] }, 'OR with arithmetic kept');
relCase('absoluteValueEquation_no_solution', { special: 'noSolution', branches: [] }, 'no solution');
relCase('absoluteValueInequality_and_open', { branches: [{ expressions: ['-5', 'x', '5'], relations: ['<', '<'] }] }, 'AND chain');
relCase('absoluteValueInequality_or_open', { connective: 'OR', branches: [{ expressions: ['x', '-4'], relations: ['<'] }, { expressions: ['x', '2'], relations: ['>'] }] }, 'OR intervals');
relCase('absoluteValueInequality_all_real', { special: 'allReals', branches: [] }, 'all real numbers');
relCase('absoluteValueInequality_none', { special: 'noSolution', branches: [] }, 'no solution');
console.table(rows);
