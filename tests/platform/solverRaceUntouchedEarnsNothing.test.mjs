// A SOLVER RACE PROBLEM NOBODY TOUCHED EARNS NOTHING.
//
// Three students left a round alone and each was paid 900 points and shared 1st. At the buzzer the student screen sends
// the line on its workspace, which for them was the problem itself. The grader gives an unchanged problem 0, but it
// compared spellings: the question is stored as `3*x = -18` and the workspace writes the same line `3x = -18` (and
// `|x-6| = 5` as `abs(x - 6) = 5`), so the problem as given read as progress. Here every structure's opening line goes
// through the workspace's own writer and the grader the room uses.
import test from 'node:test';
import assert from 'node:assert/strict';

import { SOLVER_RACE_CATALOG, generateSolverRaceQuestion } from '../../functions/shared/solverRace.mjs';
import { solverRaceRelationChanged } from '../../functions/shared/solverRaceEquivalence.mjs';
import { buildPrivateToolGrading, gradePathResponse } from '../../functions/shared/pathToolContracts.mjs';
import { equationToLatex, parseEquationInput } from '../../functions/shared/algebra/algebraAstEngine.mjs';
import { parseRelationSource, relationStateToText } from '../../functions/shared/toolMath/algebra-relations/algebraRelationFoundation.mjs';

const EQUATION_WORKSPACE = new Set(['linearEquation', 'literalEquation']);
const SEEDS = ['a', 'b', 'c', 'd', 'e'];

/** What the student screen sends for a workspace nobody has touched. */
const openingLine = (question) => (EQUATION_WORKSPACE.has(question.challengeFamily)
  ? { finalEquation: equationToLatex(parseEquationInput(question)) }
  : { finalRelation: relationStateToText(parseRelationSource(question.equation, question.variable || 'x')) });

const gradeRaw = (question, raw) => gradePathResponse({ privateGrading: buildPrivateToolGrading(question), raw });

test('every Solver Race structure left as given scores 0', () => {
  let respelled = 0;
  for (const structure of SOLVER_RACE_CATALOG) {
    for (const seed of SEEDS) {
      const question = generateSolverRaceQuestion(structure, `untouched-${seed}`);
      const raw = openingLine(question);
      const sent = raw.finalEquation ?? raw.finalRelation;
      if (sent !== question.equation) respelled += 1;
      const result = gradeRaw(question, raw);
      assert.equal(result.rejected, false, `${question.id} is graded`);
      assert.equal(result.score, 0, `${question.id}: ${question.equation} sent back as ${sent}`);
      assert.equal(result.isCorrect, false, question.id);
    }
  }
  // The workspace does write most of them another way; without that this test would prove nothing.
  assert.ok(respelled > 100, `${respelled} opening lines are spelled differently from the stored question`);
});

test('a real step and a full answer are paid as before', () => {
  const linear = { ...SOLVER_RACE_CATALOG.find((entry) => entry.id.endsWith('linearEquation_two_step')) };
  assert.ok(gradeRaw(linear, { finalEquation: '3x = 15' }).score > 0, 'one step of two');
  for (const structure of SOLVER_RACE_CATALOG) {
    for (const seed of SEEDS) {
      const question = generateSolverRaceQuestion(structure, `untouched-${seed}`);
      assert.equal(gradeRaw(question, { finalRelation: question.expectedFinalRelation }).score, 1, `${question.id}: ${question.expectedFinalRelation}`);
    }
  }
});

test('only notation is ignored: a line that says something else has changed', () => {
  for (const [given, sent] of [
    ['3*x = -18', '3x = -18'],
    ['2*(x+3)-6 = 6', '2\\left( x+3\\right)-6 = 6'],
    ['(x-5)/3 = 4', '\\frac{ x-5}{3} = 4'],
    ['2*|x-6|-5 >= 5', '2 * abs(x - 6) - 5 >= 5'],
    ['|(x-6)/2| <= 5/2', '\\left|\\frac{x-6}{2}\\right| \\le \\frac{5}{2}'],
  ]) assert.equal(solverRaceRelationChanged(sent, given), false, `${sent} is ${given}`);
  for (const [given, sent] of [
    ['3*x = -18', 'x = -6'],
    ['3*x+4 = 10', '3x = 6'],
    ['2*(x+3) = 6', 'x+3 = 3'],
    ['|x-6| = 5', 'x-6 = 5 OR x-6 = -5'],
    ['|x| < 3', '|x| <= 3'],
    ['-x > 4', 'x > 4'],
  ]) assert.equal(solverRaceRelationChanged(sent, given), true, `${sent} is not ${given}`);
});
