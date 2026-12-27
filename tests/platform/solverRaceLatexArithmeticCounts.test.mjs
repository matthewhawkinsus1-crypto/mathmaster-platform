/*
 * A CORRECT SOLVER RACE BOARD COUNTS IN THE FORM THE WORKSPACE SENDS IT.
 *
 * The owner, after watching his classes: correct solving was "not counted as
 * correct". Solver Race credits the final board. The equation workspace
 * (linear and literal equations) reports that board as LaTeX
 * (StepByStepAlgebraCore `equationLatex` = equationLatexOrText(equation), sent
 * by pathToolResponses as `finalEquation`), but the server's fold of arithmetic
 * left on the answer side read plain text only. So `x = \frac{20-5}{3}`,
 * `x = \frac{20}{3}-\frac{5}{3}`, `x = 3\left(4\right)` and `x = -\left(-5\right)`,
 * which the student's own screen calls solved and correct (and auto-submit
 * sends), were marked wrong: partial score, no speed bonus, streak reset.
 * The fix reads the LaTeX (latexToExpression, the platform's one boundary)
 * before folding. These tests prove:
 *
 *   - the exact text each workspace sends, pinned from the components;
 *   - the boards from the lane's proof (challenge-step-algebra-design, red on
 *     main 0d9823305 for five of them) count, with full score;
 *   - a solved inequality with arithmetic left in LaTeX (`x > \frac{8}{2}`)
 *     counts in a linear-inequality round, as the plain `x > 8/2` already did;
 *   - nothing wrong becomes right (a wrong value, a division by zero, a letter
 *     left over, an unsolved board, the wrong letter);
 *   - over a generated set of boards for every round kind, the server credits
 *     exactly what the screen calls complete and correct, and nothing else.
 */
import test from 'node:test';
import assert from 'node:assert/strict';

import { SOLVER_RACE_CATALOG } from '../../functions/shared/solverRace.mjs';
import { gradeEquationWorkspace, equationWorkspaceWork } from '../../functions/shared/serverGrading/stepAlgebraWorkspaceGrading.mjs';
import { equationLatexOrText } from '../../functions/shared/serverGrading/stepAlgebraEquationVerdict.mjs';
import {
  applyBalancedOperationToRelation,
  parseRelationSource,
  relationStateToText,
} from '../../functions/shared/toolMath/algebra-relations/algebraRelationFoundation.mjs';
import { PATH_TOOL_RESPONSE_BUILDERS } from '../../src/platform/path/pathToolResponses.js';
import { componentSource, executableSource } from './helpers/sourceContract.mjs';
import {
  EQUATION_FAMILIES,
  RELATION_FAMILIES,
  generateSolverRaceBoards,
  issuedScreenQuestion,
  serverGrade,
} from './helpers/solverRaceBoards.mjs';

const structure = (suffix) => SOLVER_RACE_CATALOG.find((entry) => entry.id === `solverRace_${suffix}`);
const sentEquation = (left, right) => equationLatexOrText({ left, right });
const screenSays = (question, left, right) => {
  const part = gradeEquationWorkspace(issuedScreenQuestion(question), equationWorkspaceWork({ equation: { left, right } }))
    .parts.find((entry) => entry.id === 'algebra-objective');
  return Boolean(part?.isComplete && part?.isCorrect === true);
};

// ---- What each workspace really sends -------------------------------------------

test('the equation workspace sends its board as LaTeX, exactly as equationLatexOrText writes it', () => {
  const source = executableSource(componentSource('src/StepByStepAlgebraCore.jsx'));
  // The response of the objective part is the board's LaTeX, and that LaTeX is equationLatexOrText of the board.
  assert.match(source, /const equationLatex = useMemo\(\(\) => \(equation \? equationLatexOrText\(equation\) : ''\)/);
  assert.match(source, /part\.id === 'algebra-objective' \? \{ \.\.\.part, response: equationLatex \}/);
  // pathToolResponses sends that part's response as finalEquation.
  assert.deepEqual(
    PATH_TOOL_RESPONSE_BUILDERS.stepAlgebra({ parts: [{ id: 'algebra-objective', response: ' x = \\frac{20-5}{3}' }] }),
    { finalEquation: ' x = \\frac{20-5}{3}' },
  );
  // The exact bytes for the boards of the owner's report.
  assert.equal(sentEquation('x', '(20 - 5) / 3'), ' x = \\frac{20-5}{3}');
  assert.equal(sentEquation('x', '(20/3) - (5 / 3)'), ' x = \\frac{20}{3}-\\frac{5}{3}');
  assert.equal(sentEquation('x', '13 / -2 - 3 / -2'), ' x = \\frac{13}{-2}-\\frac{3}{-2}');
  assert.equal(sentEquation('x', '(5 - 2) * 4 + 3'), ' x = 4\\left(5-2\\right)+3');
  assert.equal(sentEquation('x', '3 * 4'), ' x = 3\\left(4\\right)');
  assert.equal(sentEquation('x', '-(-5)'), ' x = -\\left(-5\\right)', 'the double negative is sent with \\left( \\right)');
  assert.equal(sentEquation('x', '10 / 0'), ' x = \\frac{10}{0}');
  assert.equal(sentEquation('5', 'x'), '5 =  x');
});

test('the relation workspace sends PLAIN text: ASCII relations and " OR ", never \\gt, \\ge or \\text{ or }', () => {
  const source = executableSource(componentSource('src/MultiRelationAlgebraCore.jsx'));
  assert.match(source, /const relationText = relationStateToText\(relationState\);/);
  assert.match(source, /part\.id === 'relation-work' \? \{ \.\.\.part, response: relationText \}/);
  assert.deepEqual(
    PATH_TOOL_RESPONSE_BUILDERS.stepAlgebra({ parts: [{ id: 'relation-work', response: 'x > 4' }] }),
    { finalRelation: 'x > 4', candidateVerification: '' },
  );
  // The engine's own boards, move by move, on rounds of every relation kind.
  let state = parseRelationSource('2*x+3 > 11');
  state = applyBalancedOperationToRelation(state, 'subtract', '3').state;
  state = applyBalancedOperationToRelation(state, 'divide', '2').state;
  assert.equal(relationStateToText(state), '((2 * x + 3) - (3)) / (2) > ((11) - (3)) / (2)');
  let compound = parseRelationSource('-3 < 2*x+1 <= 9');
  compound = applyBalancedOperationToRelation(compound, 'subtract', '1').state;
  assert.equal(relationStateToText(compound), '(-3) - (1) < (2 * x + 1) - (1) <= (9) - (1)');
  const or = { kind: 'relation', variable: 'x', special: null, connective: 'OR', branches: [
    { expressions: ['x', '-4'], relations: ['<='] }, { expressions: ['x', '2'], relations: ['>='] },
  ] };
  assert.equal(relationStateToText(or), 'x <= -4 OR x >= 2');
  assert.equal(relationStateToText({ ...or, special: 'noSolution', branches: [] }), 'No solution');
  assert.equal(relationStateToText({ ...or, special: 'allReals', branches: [] }), 'All real numbers');
  // And over every generated relation board: no LaTeX command ever reaches the wire.
  const sent = generateSolverRaceBoards({ seeds: 2, prefix: 'wire' })
    .filter((board) => RELATION_FAMILIES.includes(board.family))
    .map((board) => board.raw.finalRelation);
  assert.ok(sent.length > 500, `relation boards were generated (${sent.length})`);
  assert.deepEqual(sent.filter((text) => /\\/.test(text)), [], 'a relation board carried a backslash');
});

// ---- The lane's proof, now a real test --------------------------------------------

const BOARDS = [
  // [structure, left, right, what was wrong on main]
  ['linearEquation_two_step', 'x', '(20 - 5) / 3', 'subtract 5, divide, arithmetic kept'],
  ['linearEquation_two_step', 'x', '(20/3) - (5 / 3)', 'divide first, then subtract 5/3'],
  ['linearEquation_negative_coefficient', 'x', '13 / -2 - 3 / -2', 'divide by -2 first'],
  ['linearEquation_fraction', 'x', '(5 - 2) * 4 + 3', 'subtract, multiply, add, kept'],
  ['linearEquation_divide', 'x', '3 * 4', 'multiply by 4, kept'],
  ['linearEquation_two_step', 'x', '-(-5)', 'a double negative'],
  ['linearEquation_two_step', '(20 - 5) / 3', 'x', 'the variable on the right, arithmetic kept'],
  // Controls: these already counted on main.
  ['linearEquation_two_step', 'x', '5', 'control'],
  ['linearEquation_two_step', 'x', '15 / 3', 'control'],
  ['linearEquation_two_step', '5', 'x', 'control'],
];

for (const [suffix, left, right, road] of BOARDS) {
  test(`a correct isolated board counts on the server, with full score: ${structure(suffix).equation} -> ${left} = ${right} (${road})`, () => {
    const question = structure(suffix);
    assert.equal(screenSays(question, left, right), true, 'precondition: the screen calls this solved and correct');
    const server = serverGrade(question, { finalEquation: sentEquation(left, right) });
    assert.equal(server.isCorrect, true, `the server marks "${sentEquation(left, right)}" wrong`);
    assert.equal(server.score, 1, 'full score, not partial credit');
  });
}

// ---- Inequalities: what the fix also does, on purpose -------------------------------

test('a solved inequality with arithmetic left counts in LaTeX as it already did in plain text (x > \\frac{8}{2})', () => {
  const question = structure('linearInequality_two_step'); // 2*x+3 > 11, x > 4
  for (const sent of ['x > 8/2', 'x > ((11) - (3)) / (2)', 'x > \\frac{8}{2}', 'x > \\frac{11-3}{2}', '\\frac{8}{2} < x']) {
    assert.equal(serverGrade(question, { finalRelation: sent }).isCorrect, true, sent);
  }
  const compound = structure('linearInequality_compound'); // -2 < x <= 4
  assert.equal(serverGrade(compound, { finalRelation: '\\frac{-4}{2} < x <= \\frac{8}{2}' }).isCorrect, true);
  // Still not an answer: unsolved, wrong bound, wrong direction, a division by zero.
  for (const sent of ['2x > 8', '2\\left(x\\right) > 8', 'x > \\frac{10}{2}', 'x < \\frac{8}{2}', 'x > \\frac{8}{0}']) {
    assert.equal(serverGrade(question, { finalRelation: sent }).isCorrect, false, sent);
  }
});

// ---- Nothing wrong becomes right ------------------------------------------------------

test('a wrong, unfinished or unreadable board stays wrong in LaTeX', () => {
  const twoStep = structure('linearEquation_two_step'); // 3x + 5 = 20, x = 5
  const wrong = [
    ['x', '20 / 3', 'a wrong value as a fraction'],
    ['x', '(20 - 4) / 3', 'a wrong value with arithmetic kept'],
    ['x', '(20 - 4.997) / 3', 'a near miss is not rounded'],
    ['x', '-(5)', 'the sign'],
    ['x', '10 / 0', 'a division by zero is no value'],
    ['x', '0 / (5 / 0)', 'a division by zero inside is no value'],
    ['x', '5 + y', 'a letter left over'],
    ['2 * x', '10', 'not isolated'],
    ['-x', '-5', 'not isolated: -x'],
    ['y', '5', 'solved for the wrong letter'],
  ];
  for (const [left, right, why] of wrong) {
    const sent = sentEquation(left, right);
    assert.equal(screenSays(twoStep, left, right), false, `precondition, the screen: ${why}`);
    assert.equal(serverGrade(twoStep, { finalEquation: sent }).isCorrect, false, `${why}: "${sent}"`);
  }
  // The opening board is never an answer, however it is written.
  assert.equal(serverGrade(twoStep, { finalEquation: sentEquation('3 * x + 5', '20') }).isCorrect, false);
  assert.equal(serverGrade(twoStep, { finalEquation: '3x+5 = 20' }).isCorrect, false);
});

test('literal equations are graded exactly as before: their board is neither read nor folded here', () => {
  const literal = structure('literalEquation_two_step'); // y = a*x + b, x = (y-b)/a
  assert.equal(serverGrade(literal, { finalEquation: sentEquation('x', '(y - b) / a') }).isCorrect, true);
  assert.equal(serverGrade(literal, { finalEquation: sentEquation('x', 'y / a - b / a') }).isCorrect, true);
  assert.equal(serverGrade(literal, { finalEquation: sentEquation('x', '(y + b) / a') }).isCorrect, false);
  assert.equal(serverGrade(literal, { finalEquation: sentEquation('a', '(y - b) / x') }).isCorrect, false);
});

// ---- The screen and the server agree, board for board ----------------------------------

test('over generated boards of every round kind, the server credits exactly what the screen calls complete and correct', () => {
  const boards = generateSolverRaceBoards({ seeds: 3, prefix: 'agree' });
  const families = new Set(boards.map((board) => board.family));
  assert.deepEqual([...families].sort(), [...EQUATION_FAMILIES, ...RELATION_FAMILIES].sort());
  const counts = {};
  const disagreements = [];
  for (const board of boards) {
    const server = serverGrade(board.question, board.raw);
    const key = `${board.family}/${board.cls}`;
    counts[key] = (counts[key] || 0) + 1;
    // The board's class is what it was built as; the screen must see it so, or the set proves nothing.
    if (board.screen !== (board.cls === 'right')) disagreements.push(`screen vs class: ${board.family} ${board.cls} [${board.label}] ${board.sent}`);
    if ((server.isCorrect === true) !== board.screen) disagreements.push(`server vs screen: ${board.family} ${board.cls} [${board.label}] ${board.equation} sent ${JSON.stringify(board.sent)}`);
    if (server.isCorrect === true && server.score !== 1) disagreements.push(`credited without full score: ${board.sent}`);
  }
  for (const family of families) {
    for (const cls of ['right', 'wrong', 'unfinished']) assert.ok(counts[`${family}/${cls}`] > 0, `${family} has ${cls} boards`);
  }
  // The arithmetic-kept LaTeX boards of the owner's report are in the set.
  assert.ok(boards.some((board) => board.cls === 'right' && /\\frac\{-?\d+-\d+\}/.test(board.sent)), 'a kept difference over a divisor is in the set');
  assert.ok(boards.some((board) => board.label.startsWith('engine: divide first')), 'the engine\'s divide-first road is in the set');
  assert.deepEqual(disagreements.slice(0, 10), [], `${disagreements.length} disagreements over ${boards.length} boards`);
});
