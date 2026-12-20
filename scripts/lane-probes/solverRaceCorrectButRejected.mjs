// READ-ONLY PROBE (lane challenge-step-algebra-design). Changes nothing.
// For Live Challenge step algebra (Solver Race): take correct final equations a
// student can reach in the equation workspace, by the short road and by longer
// roads, and compare two verdicts on the SAME work:
//   (1) the workspace's own check (what the student's screen and auto-submit use),
//   (2) the server's Solver Race grade (what scores the round).
// Usage: node scripts/lane-probes/solverRaceCorrectButRejected.mjs
import '../lib/operatorLoadGuard.mjs';
import { getPathToolContract } from '../../functions/shared/pathToolContracts.mjs';
import { SOLVER_RACE_CATALOG, generateSolverRaceQuestion } from '../../functions/shared/solverRace.mjs';
import { gradeEquationWorkspace, equationWorkspaceWork } from '../../functions/shared/serverGrading/stepAlgebraWorkspaceGrading.mjs';
import { equationLatexOrText } from '../../functions/shared/serverGrading/stepAlgebraEquationVerdict.mjs';

const contract = getPathToolContract('stepAlgebra');
const serverGrade = (question, finalEquation) => {
  const definition = contract.buildPrivateGradingDefinition(question);
  return contract.gradeStudentResponse(definition, { finalEquation });
};
const workspaceVerdict = (question, left, right) => {
  const result = gradeEquationWorkspace(question, equationWorkspaceWork({ equation: { left, right } }));
  const part = result?.parts?.find((p) => p.id === 'algebra-objective');
  return { complete: Boolean(part?.isComplete), correct: part?.isCorrect === true };
};

// Final boards (mathjs text, as the workspace stores them) for the catalog exemplars.
const CASES = [
  // [catalog key, equation override or null, label, left, right]
  ['linearEquation_two_step', '3*x+5 = 20', 'short road, simplified', 'x', '5'],
  ['linearEquation_two_step', '3*x+5 = 20', 'subtract 5 then divide, arithmetic kept', 'x', '(20 - 5) / 3'],
  ['linearEquation_two_step', '3*x+5 = 20', 'subtract, divide, quotient kept', 'x', '15 / 3'],
  ['linearEquation_two_step', '3*x+5 = 20', 'divide first, then subtract 5/3 (longer road)', 'x', '20 / 3 - 5 / 3'],
  ['linearEquation_two_step', '3*x+5 = 20', 'variable on the right', '5', 'x'],
  ['linearEquation_negative_coefficient', '-2*x+3 = 13', 'divide by -2 first', 'x', '13 / -2 - 3 / -2'],
  ['linearEquation_negative_coefficient', '-2*x+3 = 13', 'short road kept as quotient', 'x', '10 / -2'],
  ['linearEquation_negative_coefficient', '-2*x+3 = 13', 'subtract 3, divide, sign kept', 'x', '-(10 / 2)'],
  ['linearEquation_fraction', '(x-3)/4+2 = 5', 'multiply by 4 first', 'x', '20 - 8 + 3'],
  ['linearEquation_fraction', '(x-3)/4+2 = 5', 'subtract 2, multiply 4, add 3 kept', 'x', '(5 - 2) * 4 + 3'],
  ['linearEquation_both_sides', '5*x-4 = 2*x+11', 'x terms to the right (longer, negative divide)', 'x', '-15 / -3'],
  ['linearEquation_divide', 'x/4 = 3', 'multiply by 4 kept', 'x', '3 * 4'],
  ['linearEquation_divide', 'x/4 = 3', 'decimal', 'x', '12.0'],
  ['literalEquation_two_step', 'y = a*x + b', 'short road', 'x', '(y - b) / a'],
  ['literalEquation_two_step', 'y = a*x + b', 'divide first', 'x', 'y / a - b / a'],
  ['literalEquation_two_step', 'y = a*x + b', 'variable on the right', '(y - b) / a', 'x'],
  ['literalEquation_grouped', 'y = a*(x+b)', 'distribute first', 'x', '(y - a * b) / a'],
  ['literalEquation_negative_multi', 'y = b-a*x', 'divide by -a', 'x', '(y - b) / -a'],
  ['literalEquation_perimeter', 'P = 2*L+2*W', 'divide by 2 first', 'W', 'P / 2 - L'],
];

const rows = [];
for (const [suffix, equation, label, left, right] of CASES) {
  const base = SOLVER_RACE_CATALOG.find((entry) => entry.id === `solverRace_${suffix}`);
  const question = { ...base, equation, equationLatex: equation };
  const latex = equationLatexOrText({ left, right });
  const screen = workspaceVerdict(question, left, right);
  const server = serverGrade(question, latex);
  rows.push({ structure: suffix, equation, road: label, sent: latex, screenSolved: screen.complete, screenCorrect: screen.correct, serverCorrect: server.isCorrect === true, score: server.score });
}
console.table(rows);
const disagree = rows.filter((row) => row.screenCorrect && !row.serverCorrect);
console.log(`\n${disagree.length} of ${rows.length} correct finished boards: the screen says correct (auto-submit sends) but the server marks WRONG.`);
for (const row of disagree) console.log(` - ${row.equation}  [${row.road}]  sent "${row.sent}"`);
