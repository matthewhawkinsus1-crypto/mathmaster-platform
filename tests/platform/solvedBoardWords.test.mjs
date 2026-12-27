// STEP ALGEBRA SAYS "ISOLATED" ONLY WHERE THE LETTER STANDS ALONE.
//
// The owner's rule (Q254, 23 December 2026): an equation with like terms not combined is not solved. Held here:
//   - over every built-in lesson question that opens this board, and every kind of Solver Race equation, kept as written:
//     a finished board has the letter alone and the words match it;
//   - the 20 questions whose board stops short are named: it is not finished, not marked right, and told what is left;
//   - verdicts withheld, the words never say "solved";
//   - a closed question, finished before the rule, is not told that its letter is "not alone yet".
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import { solvedBoardWords } from '../../src/platform/algebra/solvedBoardWords.js';
import { finalFormIssue, finalFormIssueMessage, getLinearForm, isSolvedEquation, parseEquationInput, splitAdditiveTerms } from '../../src/algebraAstEngine.js';
import { makePendingMove } from '../../src/algebraDraftState.js';
import { resolveEquationAfterKeepingMove } from '../../src/algebraSupportLevels.js';
import { equationLatexOrText, gradeEquationObjective } from '../../functions/shared/serverGrading/stepAlgebraEquationVerdict.mjs';
import { usesRelationWorkspace } from '../../functions/shared/serverGrading/stepAlgebraRouting.mjs';
import { resolveFamilyPreviewInstance } from '../../functions/shared/questionFamilyInstance.mjs';
import { SOLVER_RACE_CATALOG, generateSolverRaceQuestion } from '../../functions/shared/solverRace.mjs';
import { EQUATION_FAMILIES, issuedScreenQuestion, serverGrade } from './helpers/solverRaceBoards.mjs';
import { executableSource } from './helpers/sourceContract.mjs';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const read = (file) => readFileSync(path.join(ROOT, file), 'utf8');

const NOT_ALONE = Object.freeze([
  'Algebra1_Thanksgiving_Packet.json tg-u6-q1',
  'Algebra1_Thanksgiving_Packet.json tg-u6-q2',
  'Algebra1_Thanksgiving_Packet.json tg-u6-q3',
  'Algebra1_Thanksgiving_Packet.json tg-u6-q5',
  'Algebra1_Thanksgiving_Packet.json tg-u6-q7',
  'Algebra1_Thanksgiving_Packet_Honors.json tg-u6-q1',
  'Algebra1_Thanksgiving_Packet_Honors.json tg-u6-q2',
  'Algebra1_Thanksgiving_Packet_Honors.json tg-u6-q3',
  'Algebra1_Thanksgiving_Packet_Honors.json tg-u6-q5',
  'Algebra1_Thanksgiving_Packet_Honors.json tg-u6-q7',
  'T1_L1_Solving_Linear_Equations.json m3l1-cw-3',
  'T1_L1_Solving_Linear_Equations.json m3l1-cw-4',
  'T1_L1_Solving_Linear_Equations.json m3l1-cw-7',
  'T1_L1_Solving_Linear_Equations.json m3l1-pr-1',
  'T1_L1_Solving_Linear_Equations.json m3l1-pr-3',
  'T1_L1_Solving_Linear_Equations.json m3l1-pr-4',
  'T1_L1_Solving_Linear_Equations.json m3l1-wu-1',
  'T1_L1_Solving_Linear_Equations_Honors.json m3l1h-cw-3',
  'T1_L1_Solving_Linear_Equations_Honors.json m3l1h-cw-4',
  'T1_L1_Solving_Linear_Equations_Honors.json m3l1h-wu-2',
]);

const jsonFiles = (dir) => readdirSync(dir).flatMap((name) => {
  const full = path.join(dir, name);
  if (statSync(full).isDirectory()) return jsonFiles(full);
  return name.endsWith('.json') ? [full] : [];
});
const isStepAlgebra = (node) => ['stepAlgebra', 'algebra'].includes(node.type) || node.toolId === 'stepAlgebra'
  || (Array.isArray(node.studentActions) && node.studentActions.includes('solveStepByStep'));

/** [name, versions]: each built-in Step Algebra question, and six versions of one a family deals. */
const lessonQuestions = () => {
  const found = [];
  for (const file of jsonFiles(path.join(ROOT, 'teacher-import-jsons'))) {
    const visit = (node) => {
      if (Array.isArray(node)) { node.forEach(visit); return; }
      if (!node || typeof node !== 'object') return;
      if (isStepAlgebra(node)) {
        const versions = node.questionFamily
          ? Array.from({ length: 6 }, (_, index) => resolveFamilyPreviewInstance(node, { index })?.question).filter(Boolean)
          : [node];
        found.push([`${path.basename(file)} ${node.questionId || node.id}`, versions]);
      }
      Object.values(node).forEach(visit);
    };
    visit(JSON.parse(readFileSync(file, 'utf8')));
  }
  return found;
};

/**
 * The last board (one for each ending) of a student who moves the letter's terms to `side`, the numbers off it, then divides, keeping every step
 * as written. A letter left negative is divided out both ways: by −3 at once, and by 3 and then × −1 (`signLast`).
 */
const boardsKeptAsWritten = (start, side, signLast = false) => {
  const letter = start.objective?.variable || start.variable || 'x';
  const other = side === 'left' ? 'right' : 'left';
  const holds = (term) => new RegExp(`(^|[^A-Za-z])${letter}([^A-Za-z]|$)`).test(term.magnitudeText);
  const ends = [];
  let last = null;
  let equation = start;
  for (let step = 0; step < 8 && !isSolvedEquation(equation); step += 1) {
    const term = splitAdditiveTerms(equation[other]).find(holds) || splitAdditiveTerms(equation[side]).find((entry) => !holds(entry));
    let move = null;
    if (term) {
      if (term.magnitudeText.trim() === '0') break;
      move = { operation: term.sign < 0 ? 'add' : 'subtract', operand: term.magnitudeText };
    } else {
      const coefficient = getLinearForm(equation[side], letter)?.coefficient;
      if (!coefficient || coefficient === 1) break;
      if (coefficient < 0 && !signLast) ends.push(...boardsKeptAsWritten(equation, side, true));
      if (signLast && coefficient === -1) move = { operation: 'multiply', operand: '-1' };
      else move = { operation: 'divide', operand: String(signLast ? Math.abs(coefficient) : coefficient) };
    }
    const pending = makePendingMove({ equation, ...move });
    const next = resolveEquationAfterKeepingMove(pending, pending.requiredCancellationSides);
    if (!next || (next.left === equation.left && next.right === equation.right)) break;
    equation = next;
    last = equation;
  }
  return last ? [last, ...ends] : ends;
};
/** The last board of each way through (the letter's terms to the left, or to the right), finished or not. */
const lastBoards = (question) => {
  try {
    if (usesRelationWorkspace(question)) return [];
    const start = parseEquationInput(question);
    if (!start?.left || !start?.right || (start.objective?.kind || 'isolate') !== 'isolate') return [];
  } catch { return []; }
  return ['left', 'right'].flatMap((side) => {
    try { return boardsKeptAsWritten(parseEquationInput(question), side); } catch { return []; } // a formula this route cannot read
  });
};

/** Read off the board itself, apart from the words' own code: is a side the bare letter? */
const letterStandsAlone = (equation) => {
  const letter = equation.objective?.variable || equation.variable || 'x';
  return [equation.left, equation.right].some((side) => side.replaceAll('(', '').replaceAll(')', '').trim() === letter);
};
/** True when the board is finished and its words are true; false when it stops short of the letter alone, which it is told; null for a way that ends elsewhere. */
const wordsMatch = (equation, name, markedRight) => {
  const board = `${name}: ${equation.left} = ${equation.right}`;
  if (!isSolvedEquation(equation)) {
    const issue = finalFormIssue(equation);
    if (issue?.kind !== 'notAlone') return null;
    assert.equal(letterStandsAlone(equation), false, board);
    assert.equal(markedRight(equation), false, `${board}: like terms not combined is not solved`);
    assert.doesNotMatch(finalFormIssueMessage(issue), /isolated|solved/, board);
    return false;
  }
  const shown = solvedBoardWords(equation);
  assert.equal(letterStandsAlone(equation), true, board);
  assert.equal(markedRight(equation), true, `${board}: marked right`);
  assert.match(shown, /\bis isolated\b/, board);
  // "Solved" with arithmetic left on the board always says what is left.
  const arithmeticLeft = [equation.left, equation.right].some((side) => !/[A-Za-z]/.test(side) && /\d\s*[-+*/(]|\)\s*[-+*/(]/.test(side) && !/^[\s()-]*\d+[\s)]*\/[\s(]*\d+[\s)]*$/.test(side));
  if (arithmeticLeft) assert.match(shown, /simplif/, board);
  assert.doesNotMatch(shown, /not (yet )?(solved|finished|done|correct)|wrong|must|have to|need to/i, `${board}: finished work told it is not`);
  assert.doesNotMatch(solvedBoardWords(equation, { verdictsShown: false }), /solved|correct|right answer|optional/i, `${board}: a verdict while verdicts are withheld`);
  return true;
};

/** The lesson's marker, and the race's own (they are not the same grader). */
const lessonMarks = (question) => ({ left, right }) => {
  const { part } = gradeEquationObjective(question, { equation: { left, right } });
  return part.isComplete && part.isCorrect;
};
const raceMarks = (question) => ({ left, right }) => serverGrade(question, { finalEquation: equationLatexOrText({ left, right }) }).isCorrect === true;

test('every built-in lesson question kept as written: a finished board has the letter alone and says so, and the 20 that stop short are not finished and are told what is left', () => {
  const stopsShort = new Set();
  let finished = 0;
  for (const [name, versions] of lessonQuestions()) {
    for (const question of versions) {
      for (const equation of lastBoards(question)) {
        const match = wordsMatch(equation, name, lessonMarks(question));
        if (match) finished += 1;
        if (match === false) stopsShort.add(name);
      }
    }
  }
  assert.ok(finished >= 39, `${finished} finished boards`);
  assert.deepEqual([...stopsShort].sort(), [...NOT_ALONE]);
});

test('Solver Race, marked by the race: the same, for every kind of equation', () => {
  const stopsShort = {};
  for (const structure of SOLVER_RACE_CATALOG.filter((entry) => EQUATION_FAMILIES.includes(entry.challengeFamily))) {
    for (let seed = 0; seed < 12; seed += 1) {
      const question = generateSolverRaceQuestion(structure, `words-${seed}`);
      for (const equation of lastBoards(issuedScreenQuestion(question))) {
        if (wordsMatch(equation, structure.id, raceMarks(question)) === false) stopsShort[structure.id] = (stopsShort[structure.id] || 0) + 1;
      }
    }
  }
  for (const id of ['solverRace_linearEquation_both_sides', 'solverRace_linearEquation_signed_both_sides']) assert.ok(stopsShort[id] > 0, `${id}: the case is reached`);
});

test('the words, one by one', () => {
  const say = (left, right, extra = {}, options) => solvedBoardWords({ left, right, variable: 'w', objective: { kind: 'isolate', variable: 'w', ...extra } }, options);
  assert.equal(say('w', '(- 16) - (9)'), 'The requested variable is isolated. The equation is solved. You can still simplify the right side, but it is optional.');
  assert.equal(say('5(3)', '(w)'), 'The requested variable is isolated. The equation is solved. You can still simplify the left side, but it is optional.');
  assert.equal(say('w', '6/4'), 'The requested variable is isolated. The equation is solved. You can still simplify the right side, but it is optional.');
  for (const done of ['-25', '(-25)', '0.5', '-(25/4)', '(5)/(2)']) assert.equal(say('w', done), 'The requested variable is isolated. The equation is solved.', done);
  assert.equal(say('w', '(y - b)/m'), 'The requested variable is isolated. The equation is solved; further simplification is optional.', 'a formula: as before');
  assert.equal(say('w', '-25', { requireSimplifiedFinalForm: true }), 'The requested variable is isolated in simplified final form.');
  assert.equal(say('w', '-9 - 16', {}, { verdictsShown: false }), 'The variable is isolated. Record your answer when you are ready.');
  for (const verdictsShown of [true, false]) {
    assert.equal(solvedBoardWords({ left: '2 x + 3 y', right: '6', variable: 'x', objective: { kind: 'linearStandardForm', variables: ['x', 'y'] } }, { verdictsShown }), 'The equation is now in the target form.', 'no letter is isolated in 2x + 3y = 6');
  }
});

test('the board says these words in both places a move is answered, only when the engine calls the equation solved; the file marks nothing', () => {
  const board = executableSource(read('src/StepByStepAlgebraCore.jsx'));
  assert.match(board, /text: nextSolved\s*\? solvedBoardWords\(nextEquation, \{ verdictsShown: false \}\)/);
  assert.match(board, /text: nextSolved\s*\? solvedBoardWords\(nextEquation\)/);
  assert.match(board, /text: equationIsSolved\(nextEquation\)\s*\? `\$\{result\.step\.description\}\. The equation is now in the target form\.`/);
  assert.doesNotMatch(board, /variable is isolated/, 'no other sentence says it');
  const words = executableSource(read('src/platform/algebra/solvedBoardWords.js'));
  assert.deepEqual(words.match(/^import .*$/gm), ["import { expressionIsSimplified } from '../../algebraAstEngine.js';"]);
  const importers = [];
  const walk = (dir) => readdirSync(path.join(ROOT, dir)).forEach((name) => {
    if (name === 'node_modules') return;
    const file = `${dir}/${name}`;
    if (statSync(path.join(ROOT, file)).isDirectory()) walk(file);
    else if (/\.(m?js|jsx)$/.test(name) && /['"][^'"]*\/solvedBoardWords\.js['"]/.test(read(file))) importers.push(file);
  });
  walk('src');
  walk('functions');
  assert.deepEqual(importers, ['src/StepByStepAlgebraCore.jsx'], 'nothing that grades reads it');
});

test('a closed question whose saved board stops at 3w − 2w is told nothing new; an open one is told what is left', async () => {
  const server = await createServer({ root: ROOT, server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  try {
    const { default: Board } = await server.ssrLoadModule('/src/StepByStepAlgebraCore.jsx');
    const question = { type: 'stepAlgebra', prompt: 'Solve for w.', equation: '3w + 9 = 2w - 16', solveFor: 'w' };
    const draw = (left, disabled) => renderToStaticMarkup(React.createElement(Board, {
      question, onStateChange() {}, showPrompt: false, disabled,
      questionRecord: { status: disabled ? 'correct' : 'attempted', algebraState: { equation: { ...parseEquationInput(question), left, right: '-25' } } },
    }));
    const open = draw('-(2 w) + (3 w)', false);
    assert.match(open, /data-final-form-issue="notAlone"[^>]*>w is not alone yet: the left side is −2w \+ 3w\. Use Simplify to finish that side\.</);
    const closed = draw('-(2 w) + (3 w)', true);
    assert.doesNotMatch(closed, /not alone yet|data-final-form-issue/);
    // What a closed board says in that place is what it says for any finished one: main's own line.
    const idle = (html) => html.match(/<div class="algebra-operation-idle-hint[^>]*>[^<]*/g);
    assert.deepEqual(idle(closed), idle(draw('w', true)));
  } finally {
    await server.close();
  }
});
