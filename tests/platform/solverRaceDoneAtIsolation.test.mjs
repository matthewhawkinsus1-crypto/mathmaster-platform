/*
 * A SOLVER RACE ROUND IS FINISHED WHEN THE VARIABLE IS ISOLATED AND RIGHT.
 *
 * The owner: "the solver in challenge should auto submit when the variable is
 * isolated so the student can get more speed". Auto-submit (Live Challenge
 * step algebra) waits for the workspace to call the work complete and correct.
 * For an inequality or absolute-value round AS ISSUED, the relation workspace
 * still asked for a graph and interval notation (an inequality: the public
 * payload kept neither the course nor `representSolution`), or for a check of
 * each candidate (an absolute-value equation), after x was alone: stages the
 * round's grade never reads, which only cost time.
 *
 * Now every Solver Race question carries `representSolution: false` and
 * `verifyCandidates: false` (solverRace.mjs), the public payload passes the
 * two for a Solver Race question only (pathToolContracts.mjs), and a question
 * without candidate checks grades the relation itself as the answer, so a
 * no-solution round is finished by concluding "No solution"
 * (stepAlgebraWorkspaceGrading.mjs gradeRelationWorkspace, the screen's check).
 * These tests prove:
 *   - the lane's proof (challenge-step-algebra-design: 3 red on main): an
 *     issued round is finished once the variable is isolated;
 *   - over generated boards of the three relation families, the round screen's
 *     whole verdict (what auto-submit reads) and the server agree, board for
 *     board, and auto-submit never sends a board the server marks wrong
 *     (no-solution and all-real-numbers rounds included);
 *   - the split that was complete and correct on main's screen but wrong on
 *     the server (both candidates of a no-solution round checked extraneous)
 *     is no longer right on the screen;
 *   - no other question source carries either flag, and a question without
 *     them is graded exactly as before.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

import { SOLVER_RACE_CATALOG, generateSolverRaceQuestion } from '../../functions/shared/solverRace.mjs';
import { buildPublicToolPayload, getPathToolContract, pick } from '../../functions/shared/pathToolContracts.mjs';
import { gradeRelationWorkspace, relationWorkspaceWork } from '../../functions/shared/serverGrading/stepAlgebraWorkspaceGrading.mjs';
import { candidateChecksAsked, inequalitySolutionRepresentationStages } from '../../functions/shared/toolMath/algebra-relations/inequalityRepresentationPolicy.mjs';
import { shouldAutoSubmitWhenSolved } from '../../src/platform/interaction/autoSubmitWhenSolved.js';
import { componentSource, executableSource } from './helpers/sourceContract.mjs';
import {
  RELATION_FAMILIES,
  generateSolverRaceBoards,
  issuedScreenQuestion,
  serverGrade,
} from './helpers/solverRaceBoards.mjs';

const ROOT = new URL('../../', import.meta.url);
const stepAlgebra = getPathToolContract('stepAlgebra');
const structure = (suffix) => SOLVER_RACE_CATALOG.find((entry) => entry.id === `solverRace_${suffix}`);
const relation = (state) => ({ kind: 'relation', variable: 'x', special: null, connective: null, ...state });

// ---- The lane's proof, now a real test --------------------------------------------

const ISOLATED = [
  ['linearInequality_two_step', { branches: [{ expressions: ['x', '4'], relations: ['>'] }] }],
  ['absoluteValueEquation_translated', { connective: 'OR', branches: [{ expressions: ['x', '8'], relations: ['='] }, { expressions: ['x', '-2'], relations: ['='] }] }],
  ['absoluteValueInequality_or_open', { connective: 'OR', branches: [{ expressions: ['x', '-4'], relations: ['<'] }, { expressions: ['x', '2'], relations: ['>'] }] }],
  ['linearInequality_compound', { branches: [{ expressions: ['-2', 'x', '4'], relations: ['<', '<='] }] }],
  ['absoluteValueInequality_and_closed', { branches: [{ expressions: ['-2', 'x', '6'], relations: ['<=', '<='] }] }],
  ['absoluteValueEquation_no_solution', { special: 'noSolution', branches: [] }],
  ['absoluteValueInequality_all_real', { special: 'allReals', branches: [] }],
];
for (const [suffix, state] of ISOLATED) {
  test(`an issued Solver Race round is finished once the variable is isolated and right: ${structure(suffix).equation}`, () => {
    const result = gradeRelationWorkspace(issuedScreenQuestion(structure(suffix)), relationWorkspaceWork({ relationState: relation(state) }));
    assert.equal(result.isComplete && result.isCorrect, true,
      `still owed: ${result.parts.filter((part) => !part.isComplete).map((part) => part.label).join('; ')}`);
    assert.deepEqual(result.parts.map((part) => part.id), ['relation-work'], 'no graph, interval notation or candidate stage');
  });
}

test('every Solver Race question, issued, carries the two flags; the browser rebuilds them', () => {
  for (const entry of SOLVER_RACE_CATALOG) {
    const issued = generateSolverRaceQuestion(entry, 'flags-0');
    const payload = buildPublicToolPayload(issued);
    assert.equal(payload.tool.representSolution, false, entry.id);
    assert.equal(payload.tool.verifyCandidates, false, entry.id);
    const screen = issuedScreenQuestion(issued);
    assert.deepEqual(inequalitySolutionRepresentationStages(screen), [], `${entry.id}: no graph or interval stage`);
    assert.equal(candidateChecksAsked(screen), false, `${entry.id}: no candidate stage`);
  }
});

// ---- The screen and the server agree; auto-submit sends only what counts ----------------

const boards = generateSolverRaceBoards({ seeds: 3, prefix: 'isolation' }).filter((board) => RELATION_FAMILIES.includes(board.family));

test('over generated boards of the three relation families, the round screen\'s whole verdict is the server\'s', () => {
  const disagreements = [];
  const counts = {};
  for (const board of boards) {
    counts[`${board.family}/${board.cls}`] = (counts[`${board.family}/${board.cls}`] || 0) + 1;
    const server = serverGrade(board.question, board.raw).isCorrect === true;
    if (board.screenFull !== server) disagreements.push(`${board.family} ${board.cls} [${board.label}] ${board.equation} sent ${JSON.stringify(board.sent)}: screen ${board.screenFull}, server ${server}`);
    if (board.screenFull !== (board.cls === 'right')) disagreements.push(`screen vs class: ${board.family} ${board.cls} [${board.label}] ${board.sent}`);
  }
  for (const family of RELATION_FAMILIES) {
    for (const cls of ['right', 'wrong', 'unfinished', 'notAnswer']) assert.ok(counts[`${family}/${cls}`] > 0, `${family} has ${cls} boards`);
  }
  assert.ok(boards.some((board) => board.label === 'no solution' && board.family === 'absoluteValueEquation'), 'the no-solution rounds are in the set');
  assert.ok(boards.some((board) => board.label === 'allReals'), 'the all-real-numbers rounds are in the set');
  assert.deepEqual(disagreements.slice(0, 10), [], `${disagreements.length} disagreements over ${boards.length} boards`);
});

test('auto-submit never sends a board the server marks wrong, and sends every right one (no-solution and all-reals rounds included)', () => {
  const sentWrong = [];
  const heldRight = [];
  let noSolutionOrAllRealsSent = 0;
  for (const board of boards) {
    const screen = issuedScreenQuestion(board.question);
    const verdict = gradeRelationWorkspace(screen, relationWorkspaceWork({ relationState: board.relationState, candidateChecks: board.candidateChecks }));
    const sends = shouldAutoSubmitWhenSolved({
      enabled: true,
      toolId: 'stepAlgebra',
      isComplete: verdict.isComplete,
      isCorrect: verdict.isCorrect,
      responseKey: verdict.isComplete ? board.sent : '',
      submittedKey: null,
    });
    const server = serverGrade(board.question, board.raw).isCorrect === true;
    if (sends && !server) sentWrong.push(`${board.equation} sent ${JSON.stringify(board.sent)} [${board.label}]`);
    if (!sends && board.cls === 'right') heldRight.push(`${board.equation} held ${JSON.stringify(board.sent)} [${board.label}]`);
    if (sends && /^(?:No solution|All real numbers)$/.test(board.sent)) noSolutionOrAllRealsSent += 1;
  }
  assert.deepEqual(sentWrong, [], 'sent, and marked wrong');
  assert.deepEqual(heldRight.slice(0, 10), [], `${heldRight.length} right boards not sent`);
  assert.ok(noSolutionOrAllRealsSent >= 9, `the no-solution and all-reals conclusions are sent (${noSolutionOrAllRealsSent})`);
});

test('a no-solution round: the split\'s candidates, each checked extraneous, are no longer right on the screen (they were on main, and the server marked them wrong)', () => {
  // The round of the report: 2*|x+5|+5 = -7, issued as the catalogue issues it.
  const question = { ...generateSolverRaceQuestion(structure('absoluteValueEquation_no_solution'), 'isolation-1'), equation: '2*|x+5|+5 = -7', equationLatex: '2*|x+5|+5 = -7' };
  assert.equal(question.expectedFinalRelation, 'no solution');
  const split = relation({ connective: 'OR', branches: [{ expressions: ['x', '1'], relations: ['='] }, { expressions: ['x', '-11'], relations: ['='] }] });
  const checks = { 1: { choice: 'extraneous' }, '-11': { choice: 'extraneous' } };
  const screen = gradeRelationWorkspace(issuedScreenQuestion(question), relationWorkspaceWork({ relationState: split, candidateChecks: checks }));
  assert.equal(screen.isComplete && screen.isCorrect, false, 'the screen no longer calls it complete and correct');
  assert.equal(serverGrade(question, { finalRelation: 'x = 1 OR x = -11' }).isCorrect, false, 'the server never did');
  const concluded = gradeRelationWorkspace(issuedScreenQuestion(question), relationWorkspaceWork({ relationState: relation({ special: 'noSolution', branches: [] }) }));
  assert.equal(concluded.isComplete && concluded.isCorrect, true, '"No solution" is the finished answer');
  assert.equal(serverGrade(question, { finalRelation: 'No solution' }).isCorrect, true);
});

test('the relation workspace reads the candidate flag; the shared grader is its only verdict', () => {
  const source = executableSource(componentSource('src/MultiRelationAlgebraCore.jsx'));
  assert.match(source, /if \(!candidateChecksAsked\(question\)\) return \[\];/, 'no candidate panel where the question asks for none');
  assert.match(source, /gradeToolCheck\(workGraderForQuestion\(question\), question, gradingWork\)/);
});

// ---- Every other question exactly as before -------------------------------------------

// The step algebra allowlist on main 0d9823305, before this slice.
const MAIN_STEP_ALGEBRA_FIELDS = [
  'prompt', 'equationLatex', 'equation', 'variable', 'objective', 'targetForm',
  'workspaceDifficulty', 'supportLevel', 'allowedOperations', 'context', 'graph',
  'challengeFamily', 'difficultyBand', 'solutionDepth', 'operationTags', 'complexityTags',
];

const pathBankDocuments = () => {
  const dir = new URL('seed/pathQuestionBank/', ROOT);
  return readdirSync(dir).filter((name) => name.endsWith('_pathQuestionBank_seed.json')).sort().flatMap((name) => {
    const parsed = JSON.parse(readFileSync(new URL(name, dir), 'utf8'));
    return parsed.documents || parsed.items || parsed.questions || [];
  });
};

test('no other question source carries either flag: a Path, assignment or test question is issued as before', () => {
  // A step algebra inequality that is not Solver Race, even one authored with representSolution: false.
  const authored = { type: 'stepAlgebra', courseId: 'algebra1', prompt: 'Solve.', equation: '2*x+3 > 11', variable: 'x', answer: 'x > 4', representSolution: false, verifyCandidates: false };
  const tool = stepAlgebra.sanitizePublicQuestion(authored);
  assert.deepEqual(tool, pick(authored, MAIN_STEP_ALGEBRA_FIELDS), 'only a Solver Race question passes the flags');
  // And so it still asks for its graph and interval notation, as today.
  const screen = { type: 'stepAlgebra', ...tool };
  const isolated = gradeRelationWorkspace(screen, relationWorkspaceWork({ relationState: relation({ branches: [{ expressions: ['x', '4'], relations: ['>'] }] }) }));
  assert.equal(isolated.isComplete, false, 'the graph and interval stage is still owed');
  assert.ok(isolated.parts.some((part) => part.id === 'solution-representations'));
  // An absolute-value question outside Solver Race still checks its candidates.
  const absolute = { type: 'stepAlgebra', prompt: 'Solve.', equation: '|x-3| = 5', variable: 'x', answer: 'x = 8 OR x = -2' };
  const values = gradeRelationWorkspace({ type: 'stepAlgebra', ...stepAlgebra.sanitizePublicQuestion(absolute) }, relationWorkspaceWork({ relationState: relation({ connective: 'OR', branches: [{ expressions: ['x', '8'], relations: ['='] }, { expressions: ['x', '-2'], relations: ['='] }] }) }));
  assert.equal(values.isComplete, false, 'the candidate checks are still owed');
  assert.ok(values.parts.some((part) => part.id === 'candidate-verification'));
  // Every Path bank document: no payload carries either flag.
  let payloads = 0;
  for (const document of pathBankDocuments()) {
    const issued = buildPublicToolPayload(document);
    if (!issued) continue;
    payloads += 1;
    assert.ok(!('representSolution' in issued.tool) && !('verifyCandidates' in issued.tool), document.id);
  }
  assert.ok(payloads > 0, 'Path bank payloads were built');
});

test('only the Solver Race catalogue sets the flags (and the solverGrader that lets them through)', () => {
  const files = [];
  const walk = (url, relative) => {
    for (const entry of readdirSync(url, { withFileTypes: true })) {
      if (['node_modules', 'vendor', 'dist', 'lib'].includes(entry.name) && relative.startsWith('functions')) continue;
      if (entry.name === 'node_modules') continue;
      const next = `${relative}/${entry.name}`;
      if (entry.isDirectory()) walk(new URL(`${entry.name}/`, url), next);
      else if (/\.(?:m?js|jsx|json)$/.test(entry.name)) files.push(next.slice(1));
    }
  };
  for (const top of ['functions', 'src', 'seed', 'teacher-import-jsons']) walk(new URL(`${top}/`, ROOT), `/${top}`);
  const setting = (pattern) => files.filter((file) => pattern.test(executableSource(readFileSync(new URL(file, ROOT), 'utf8'))));
  assert.deepEqual(setting(/verifyCandidates\s*:\s*false|"verifyCandidates"\s*:\s*false/), ['functions/shared/solverRace.mjs']);
  // (pathToolContracts.mjs only copies it into the private grading definition: `solverGrader: String(question.solverGrader || '')`.)
  assert.deepEqual(setting(/solverGrader\s*:(?!\s*String\(question\.solverGrader)/), ['functions/shared/solverRace.mjs']);
  // representSolution: false in code: Solver Race alone (two authored lessons set it in their JSON; neither is a Solver Race question, so their payload does not pass it).
  assert.deepEqual(setting(/representSolution\s*:\s*false/).filter((file) => !file.startsWith('teacher-import-jsons/')), ['functions/shared/solverRace.mjs']);
});
