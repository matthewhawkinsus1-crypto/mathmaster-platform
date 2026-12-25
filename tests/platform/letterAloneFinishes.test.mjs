// THE LETTER ALONE FINISHES AN EQUATION; A SIDE THAT ONLY SIMPLIFIES TO IT DOES NOT. **This changes marks.**
//
// Before, 3w − 2w = −9 − 16 was finished work and marked right, because the left side simplifies to w. Now it is not
// finished until w stands alone as written (brackets aside): 1w, w/1, w + 0 and −(−w) do not finish it either.
// w = −9 − 16 is finished, as before. Held here:
//   - exactly which boards stop counting, over every built-in lesson question;
//   - in a Solver Race the board and the race's own marker agree, which they did not;
//   - formulas too: the letter must stand alone there as well, and no built-in lesson solves one;
//   - none is a trap: the side can be simplified to the letter there, and the equation is then marked right;
//   - the board says what is left;
//   - forward only: a stored attempt is never re-marked, and no regrade lowers it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { finalFormIssue, finalFormIssueMessage, getLinearForm, isSolvedEquation, parseEquationInput, simplifyExpression, splitAdditiveTerms } from '../../src/algebraAstEngine.js';
import { makePendingMove } from '../../src/algebraDraftState.js';
import { resolveEquationAfterKeepingMove } from '../../src/algebraSupportLevels.js';
import { checkRegionRewrite } from '../../src/platform/algebra/simplify/simplifyEngine.js';
import { evaluate } from '../../functions/shared/algebra/safeMath.mjs';
import { equationLatexOrText, gradeEquationObjective } from '../../functions/shared/serverGrading/stepAlgebraEquationVerdict.mjs';
import { equationWorkspaceWork, gradeEquationWorkspace } from '../../functions/shared/serverGrading/stepAlgebraWorkspaceGrading.mjs';
import { usesRelationWorkspace } from '../../functions/shared/serverGrading/stepAlgebraRouting.mjs';
import { buildToolResponse } from '../../functions/shared/serverGrading/toolResponseContract.mjs';
import { buildIngestedAttempt, buildSubmissionEnvelope } from '../../functions/shared/submissionIngestion.mjs';
import { correctedGradeFromReplay, effectiveQuestionScore, replayStoredResponse } from '../../functions/shared/responseInspector.mjs';
import { resolveFamilyPreviewInstance } from '../../functions/shared/questionFamilyInstance.mjs';
import { SOLVER_RACE_CATALOG, generateSolverRaceQuestion } from '../../functions/shared/solverRace.mjs';
import { SKIP, planUpwardRegrade } from '../../scripts/lib/upwardRegrade.mjs';
import { shouldAutoSubmitWhenSolved } from '../../src/platform/interaction/autoSubmitWhenSolved.js';
import { EQUATION_FAMILIES, issuedScreenQuestion, serverGrade } from './helpers/solverRaceBoards.mjs';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const letterOf = (equation) => equation.objective?.variable || equation.variable || 'x';
const holdsLetter = (side, letter) => new RegExp(`(^|[^A-Za-z])${letter}([^A-Za-z]|$)`).test(side);
/** The rule before this change, written out: a side simplifies to the letter and the other side has none of it. */
const simplest = new Map();
const finishedBefore = (equation) => {
  const letter = letterOf(equation);
  const is = (side) => {
    if (!simplest.has(side)) { try { simplest.set(side, simplifyExpression(side)); } catch { simplest.set(side, null); } }
    return simplest.get(side) === letter;
  };
  return (is(equation.left) && !holdsLetter(equation.right, letter)) || (is(equation.right) && !holdsLetter(equation.left, letter));
};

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
 * The boards a student leaves who moves the letter's terms to `side`, the numbers off it, then divides, keeping every step
 * as written. A letter left negative is divided out both ways: by −3 at once, and by 3 and then × −1 (`signLast`).
 */
const boardsKeptAsWritten = (start, side, signLast = false) => {
  const letter = start.objective?.variable || start.variable || 'x';
  const other = side === 'left' ? 'right' : 'left';
  const holds = (term) => new RegExp(`(^|[^A-Za-z])${letter}([^A-Za-z]|$)`).test(term.magnitudeText);
  const boards = [];
  let equation = start;
  for (let step = 0; step < 8 && !finishedBefore(equation); step += 1) {
    const term = splitAdditiveTerms(equation[other]).find(holds) || splitAdditiveTerms(equation[side]).find((entry) => !holds(entry));
    let move = null;
    if (term) {
      if (term.magnitudeText.trim() === '0') break;
      move = { operation: term.sign < 0 ? 'add' : 'subtract', operand: term.magnitudeText };
    } else {
      const coefficient = getLinearForm(equation[side], letter)?.coefficient;
      if (!coefficient || coefficient === 1) break;
      if (coefficient < 0 && !signLast) boards.push(...boardsKeptAsWritten(equation, side, true));
      // A fraction in front of the letter is also cleared by its denominator: (1/2)x times 2, which the board writes 1 · x.
      const denominator = Number.isInteger(coefficient) ? 0 : [2, 3, 4, 5, 6, 7, 8, 9, 10, 12].find((by) => Math.abs(coefficient * by - Math.round(coefficient * by)) < 1e-9);
      if (denominator) {
        const cleared = makePendingMove({ equation, operation: 'multiply', operand: String(denominator) });
        const after = resolveEquationAfterKeepingMove(cleared, cleared.requiredCancellationSides);
        if (after) boards.push(after, ...(finishedBefore(after) ? [] : boardsKeptAsWritten(after, side, signLast)));
      }
      if (signLast && coefficient === -1) move = { operation: 'multiply', operand: '-1' };
      else move = { operation: 'divide', operand: String(signLast ? Math.abs(coefficient) : coefficient) };
    }
    const pending = makePendingMove({ equation, ...move });
    const next = resolveEquationAfterKeepingMove(pending, pending.requiredCancellationSides);
    if (!next || (next.left === equation.left && next.right === equation.right)) break;
    equation = next;
    boards.push(equation);
  }
  return boards;
};
const finishedBoards = (question, finished) => {
  try {
    if (usesRelationWorkspace(question)) return [];
    const start = parseEquationInput(question);
    if (!start?.left || !start?.right || (start.objective?.kind || 'isolate') !== 'isolate') return [];
  } catch { return []; }
  return ['left', 'right'].flatMap((side) => {
    try { return boardsKeptAsWritten(parseEquationInput(question), side); } catch { return []; } // a formula this route cannot read
  }).filter((equation) => finished(equation));
};

/** Read off the board itself, apart from the words' own code: is a side the bare letter? */
const letterStandsAlone = (equation) => {
  const letter = equation.objective?.variable || equation.variable || 'x';
  return [equation.left, equation.right].some((side) => side.replaceAll('(', '').replaceAll(')', '').trim() === letter);
};
const markOf = (question, left, right) => {
  const { part } = gradeEquationObjective(question, { equation: { left, right } });
  return [part.isComplete, part.isCorrect];
};
/** A board that counted before: does it still? If not, what is left is said, can be done there, and is then marked right. */
const stillCounts = (question, equation, name) => {
  const board = `${name}: ${equation.left} = ${equation.right}`;
  if (letterStandsAlone(equation)) {
    assert.deepEqual(markOf(question, equation.left, equation.right), [true, true], `${board}: marked right, as before`);
    assert.equal(finalFormIssue(equation), null, board);
    return true;
  }
  assert.deepEqual(markOf(question, equation.left, equation.right), [false, false], `${board}: not finished`);
  const issue = finalFormIssue(equation);
  assert.equal(issue?.kind, 'notAlone', board);
  assert.match(finalFormIssueMessage(issue), new RegExp(`^${letterOf(equation)} is not alone yet: the ${issue.side} side is .+\\. Use Simplify to finish that side\\.$`), board);
  const region = { key: issue.side, label: `${issue.side} side`, expression: equation[issue.side], variable: letterOf(equation) };
  assert.equal(checkRegionRewrite(region, letterOf(equation)).ok, true, `${board}: Simplify takes the letter`);
  const done = { ...equation, [issue.side]: letterOf(equation) };
  assert.equal(isSolvedEquation(done), true, board);
  assert.deepEqual(markOf(question, done.left, done.right), [true, true], `${board}: finished and marked right once simplified`);
  return false;
};

test('the built-in lessons: 20 questions have a board that no longer counts, each with a way on; every other finished board is marked as before', () => {
  const changed = new Set();
  let kept = 0;
  for (const [name, versions] of lessonQuestions()) {
    for (const question of versions) {
      for (const equation of finishedBoards(question, finishedBefore)) {
        if (stillCounts(question, equation, name)) kept += 1;
        else changed.add(name);
      }
    }
  }
  assert.deepEqual([...changed].sort(), [...NOT_ALONE]);
  assert.ok(kept >= 39, `${kept} boards kept`);
});

test('Solver Race: the board never calls solved, or sends by itself, what the race marks wrong; every right board still goes', () => {
  // A race is marked by its own marker (gradeSolverRaceRelation), which always wanted the letter alone. The board did not:
  // it called (6x − 2x)/4 = (9 + 11)/4 solved, sent it by itself, and the race marked it wrong.
  const before = {};
  let right = 0;
  for (const structure of SOLVER_RACE_CATALOG.filter((entry) => EQUATION_FAMILIES.includes(entry.challengeFamily))) {
    for (let seed = 0; seed < 12; seed += 1) {
      const question = generateSolverRaceQuestion(structure, `alone-${seed}`);
      const screen = issuedScreenQuestion(question);
      const raceSays = (equation) => {
        const { left, right: other } = equation;
        const verdict = gradeEquationWorkspace(screen, equationWorkspaceWork({ equation: { left, right: other } }));
        const sent = equationLatexOrText({ left, right: other });
        const sends = shouldAutoSubmitWhenSolved({ enabled: true, toolId: 'stepAlgebra', isComplete: verdict.isComplete, isCorrect: verdict.isCorrect, responseKey: sent, submittedKey: null });
        return { solved: isSolvedEquation(equation), sends, marked: serverGrade(question, { finalEquation: sent }).isCorrect === true };
      };
      for (const equation of finishedBoards(screen, finishedBefore)) {
        const board = `${question.equation}: ${equation.left} = ${equation.right}`;
        const now = raceSays(equation);
        assert.deepEqual([now.solved, now.sends], [now.marked, now.marked], `${board}: the board and the race agree`);
        if (now.marked) { right += 1; continue; }
        before[structure.id] = (before[structure.id] || 0) + 1;
        const side = finalFormIssue(equation)?.side;
        assert.ok(side, `${board}: told what is left`);
        assert.deepEqual(raceSays({ ...equation, [side]: letterOf(equation) }), { solved: true, sends: true, marked: true }, `${board}: simplified, it goes and is marked right`);
      }
    }
  }
  for (const id of ['solverRace_linearEquation_both_sides', 'solverRace_linearEquation_signed_both_sides']) assert.ok(before[id] > 0, `${id}: the case is reached`);
  assert.ok(right >= 200, `${right} right boards sent`);
});

test('the rule, one by one', () => {
  const at = (left, right, objective = {}) => ({ left, right, variable: 'w', objective: { kind: 'isolate', variable: 'w', ...objective } });
  for (const [left, right] of [['w', '-9-16'], ['(w)', '-25'], ['-25', 'w'], ['w', '(y - b)/m'], [' w ', '6/4']]) assert.equal(isSolvedEquation(at(left, right)), true, `${left} = ${right}`);
  for (const left of ['3w-2w', '(-3 w + 5 w)/(2)', 'w+0', '1*w', 'w/1', '-(-w)', '2w', '-w']) assert.equal(isSolvedEquation(at(left, '-25')), false, `${left} = -25`);
  assert.equal(isSolvedEquation(at('5+w', 'w')), false, 'the letter alone on one side, and still on the other');
  assert.equal(isSolvedEquation(at('3w-2w', '-25', { requireSimplifiedFinalForm: true })), false, 'final form asked: it was taken too');
  assert.equal(isSolvedEquation(at('w', '-9-16', { requireSimplifiedFinalForm: true })), false, 'as before');
  const says = (left, right, objective) => finalFormIssueMessage(finalFormIssue(at(left, right, objective)));
  assert.equal(says('3 w - 2 w', '(- 16) - (9)'), 'w is not alone yet: the left side is 3w − 2w. Use Simplify to finish that side.');
  assert.equal(says('-25', '(-3 w + 5 w)/(2)'), 'w is not alone yet: the right side is (−3w + 5w)/2. Use Simplify to finish that side.');
  assert.equal(says('(10*w - 5 w)/(5)', '-3'), 'w is not alone yet: the left side is (10w − 5w)/5. Use Simplify to finish that side.', 'written as the board writes it (a race writes 10*w)');
  // As the board draws a placed move (it is stored with brackets round each term); brackets that mean something stay.
  for (const [stored, shown] of [
    ['-(2 w) + (3 w)', '−2w + 3w'], ['(3 w) - (2 w)', '3w − 2w'], ['(w + 3) - (3)', 'w + 3 − 3'], ['(1)*(w)', '1w'], ['(w)/(1)', 'w/1'], ['(3 w)/(3)', '3w/3'],
    ['-(-w)', '−(−w)'], ['(-1)*(-w)', '−1 · (−w)'], ['(b*w)/(b)', '(b · w)/b'], ['-((1/2)*w) + (3/2)*w', '−(1/2 · w) + 3/2 · w'],
    ['(-4)*(-(1/4)w)', '−4 · (−(1/4) · w)'], ['(0) - (-(3*w/3))', '0 − (−(3w/3))'], ['(236000 w)/(236000)', '236000w/236000'], ['(0) + ((1/2)w + (1/2)w)', '0 + 1/2 · w + 1/2 · w'],
  ]) assert.equal(says(stored, '-25'), `w is not alone yet: the left side is ${shown}. Use Simplify to finish that side.`, stored);
  assert.match(says('3 w - 2 w', '6/4', { requireSimplifiedFinalForm: true }), /^w is not alone yet/, 'the letter first, then the number');
  assert.match(says('w', '-50/8', { requireSimplifiedFinalForm: true }), /^w is isolated, but −50\/8 is not in simplified final form yet/, 'as before');
  for (const [left, right] of [['2w', '-50'], ['3w-2w', '2w'], ['w', '-25'], ['w', '-9-16']]) assert.equal(says(left, right), '', `${left} = ${right}: nothing to say`);
  for (const kind of ['slopeIntercept', 'factoredLinear']) assert.equal(says('2 w - w', '2 x + 3', { kind }), 'w is not alone yet: the left side is 2w − w. Use Simplify to finish that side.', `${kind}: told too`);
  assert.equal(finalFormIssue({ left: '2 x + 3 y', right: '6', variable: 'x', objective: { kind: 'linearStandardForm', variables: ['x', 'y'] } }), null);
  assert.equal(finalFormIssue({ left: '2 x - x', right: '5', variable: 'x', objective: { kind: 'linearStandardForm', variables: ['x'] } }), null, 'another target has its own finish');
});

test('the side in the sentence, read back as mathematics, is the side: thousands of sides, no bracket lost and none doubled', () => {
  let seed = 20261223;
  const below = (limit) => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor((seed / 2147483648) * limit); };
  const pick = (list) => list[below(list.length)];
  const leaf = () => pick(['2', '3', '(1/2)', '(-3)', '0.5', '236000', '(-1/4)', 'w', '(-w)', '-w', '5 w', '(1/2)w', '(-1/4)w']);
  const side = (depth) => {
    if (depth === 0) return leaf();
    const [one, other] = [side(depth - 1 - below(depth)), side(depth - 1 - below(depth))];
    return pick([`(${one}) + (${other})`, `(${one}) - (${other})`, `(${one})*(${other})`, `(${one})/(${other})`, `-(${one})`, `(${one})^2`]);
  };
  const at = (expression, w) => Number(evaluate(expression, { w }));
  let read = 0;
  for (let count = 0; count < 6000; count += 1) {
    const stored = side(1 + below(4));
    const shown = finalFormIssueMessage({ variable: 'w', side: 'left', expression: stored, kind: 'notAlone' }).match(/side is (.*)\. Use Simplify/)[1];
    assert.doesNotMatch(shown, /e\+|\(\([^()]*\)\)|\d\/[\d.]+[a-z]/, `${stored}: ${shown}`);
    const typed = shown.replaceAll('−', '-').replaceAll('·', '*');
    for (const w of [1.37, -0.73]) {
      const value = at(stored, w);
      if (!Number.isFinite(value)) continue;
      read += 1;
      assert.ok(Math.abs(at(typed, w) - value) <= 1e-9 * Math.max(1, Math.abs(value)), `${stored} is shown as ${shown}`);
    }
  }
  assert.ok(read > 9000, `${read} read back`);
});

test('formulas: the letter must stand alone there too, each with a way on; no built-in lesson solves one', () => {
  const formula = (equation, solveFor) => ({ type: 'stepAlgebra', prompt: `Solve for ${solveFor}.`, equation, solveFor });
  const solve = (question, moves) => moves.reduce((equation, [operation, operand]) => {
    const move = makePendingMove({ equation, operation, operand });
    return resolveEquationAfterKeepingMove(move, move.requiredCancellationSides);
  }, parseEquationInput(question));
  // The board asks for its cancelling first, and that leaves the letter alone: finished, as before.
  for (const [equation, letter, moves] of [
    ['d = r*t', 't', [['divide', 'r']]],
    ['y = m*x + b', 'x', [['subtract', 'b'], ['divide', 'm']]],
    ['P = 2*l + 2*w', 'w', [['subtract', '2*l'], ['divide', '2']]],
    ['F = (9/5)*C + 32', 'C', [['subtract', '32'], ['multiply', '5'], ['divide', '9']]],
  ]) assert.equal(stillCounts(formula(equation, letter), solve(formula(equation, letter), moves), equation), true, equation);
  // Clearing a one-over fraction leaves 1 · h, written by the board itself: finished before, one Simplify away now.
  for (const [equation, letter, moves] of [
    ['A = (1/2)*b*h', 'h', [['multiply', '2'], ['divide', 'b']]],
    ['V = (1/3)*pi*r^2*h', 'h', [['multiply', '3'], ['divide', 'pi*r^2']]],
    ['(1/2)*x = 5', 'x', [['multiply', '2']]],
  ]) {
    const board = solve(formula(equation, letter), moves);
    assert.equal(finishedBefore(board), true, equation);
    assert.equal(stillCounts(formula(equation, letter), board, equation), false, equation);
  }
  // As older pages could leave it: d/r = (r t)/r.
  assert.equal(stillCounts(formula('d = r*t', 't'), { ...parseEquationInput(formula('d = r*t', 't')), left: '(d) / (r)', right: '(r*t) / (r)' }, 'd = rt'), false);
  const lettersIn = (text) => String(text).replace(/\b(?:sqrt|nthRoot|abs|pi)\b/g, '').match(/[A-Za-z]/g) || [];
  const formulas = lessonQuestions().filter(([, versions]) => versions.some((question) => {
    if (usesRelationWorkspace(question)) return false;
    const { left, right } = parseEquationInput(question);
    return new Set([...lettersIn(left), ...lettersIn(right)]).size > 1;
  }));
  assert.deepEqual(formulas.map(([name]) => name), []);
});

/* ------------------------------------------------------------ forward only -- */

const QUESTION = Object.freeze({ type: 'stepAlgebra', questionId: 'q1', id: 'q1', prompt: 'Solve for w.', equation: '3w + 9 = 2w - 16', solveFor: 'w', activityRole: 'practice', standard: 'A.5A' });
const ASSIGNMENT = Object.freeze({ id: 'A1', schemaVersion: 5, releaseAt: '2026-09-10', sections: [{ id: 'pr', role: 'practice', title: 'Practice', questions: [QUESTION] }] });
const CAPTURED = Date.parse('2026-09-14T15:10:00Z');
const submit = (left, right, canonicalRecord = null) => buildIngestedAttempt({
  envelope: buildSubmissionEnvelope({
    actionId: `act-${left}`, kind: 'ordinarySubmission', studentId: 'S1042', assignmentId: 'A1', questionIndex: 0, questionId: 'q1', activityRole: 'practice',
    capturedAt: CAPTURED, previousTotalAttempts: canonicalRecord?.totalAttempts || 0, record: { totalAttempts: 1, attemptCount: 1, status: 'correct' },
    response: buildToolResponse({ question: QUESTION, toolId: 'stepAlgebra', work: equationWorkspaceWork({ equation: { left, right } }) }),
  }),
  assignment: ASSIGNMENT, question: QUESTION, canonicalRecord, ingestedAt: CAPTURED + 60_000,
});

test('new work: 3w − 2w = −25 is not marked right by the server, whatever the device says; w = −9 − 16 is', () => {
  const before = submit('3 w - 2 w', '-25');
  assert.equal(before.gradedBy, 'server');
  assert.equal(before.record.status, 'attempted', 'a device still on the old page sends it as right: the server decides, and it spends that try');
  assert.equal(submit('w', '-9-16').record.status, 'correct');
});

test('work already stored: nothing re-marks it, and no regrade lowers it', () => {
  // Marked right under the old rule: the record, and its evidence, as main stored them.
  const right = submit('w', '-25');
  const record = right.record;
  const evidence = { ...right.gradingEvidence, submittedResponse: buildToolResponse({ question: QUESTION, toolId: 'stepAlgebra', work: equationWorkspaceWork({ equation: { left: '3 w - 2 w', right: '-25' } }) }) };
  assert.equal(record.status, 'correct');
  // Another delivery for the finished question writes nothing, and hands back the record as it stands.
  const again = submit('3 w - 2 w', '-25', record);
  assert.deepEqual([again.final, again.record.status, again.record.totalAttempts], [true, 'correct', 1]);
  // A teacher's replay shows the two results; "Apply Corrected Grade" can only raise, so it changes nothing.
  const replay = replayStoredResponse({ question: QUESTION, record, gradingEvidence: evidence, assignment: ASSIGNMENT, questionIndex: 0, studentId: 'S1042' });
  assert.equal(replay.available, true, replay.reason);
  assert.deepEqual([replay.originalResult.isCorrect, replay.currentResult.isCorrect, replay.discrepancy], [true, false, true]);
  assert.equal(correctedGradeFromReplay({ replayScore: replay.currentScore, standingScore: effectiveQuestionScore(record, null), sectionZero: false }).apply, false);
  // The operator's regrade raises only.
  const plan = planUpwardRegrade({ studentId: 'S1042', assignmentId: 'A1', questionIndex: 0, assignment: ASSIGNMENT, gradeData: { gradesByAssignment: { A1: { 0: record } } }, evidenceDocument: evidence });
  assert.equal(plan.outcome, SKIP.ALREADY_RIGHT);
});
