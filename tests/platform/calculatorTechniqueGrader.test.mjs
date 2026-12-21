/*
 * G1, SOLVE BY GRAPHING EACH SIDE, GRADED BY STAGES — WITH THE SWITCH ON.
 *
 * The build constant is set before anything is imported, as a build with the
 * switch on would define it; this file is its own process (node --test), so
 * nothing else sees it. Every verdict is recomputed from the record by the
 * shared grader, which is also the server's: a point the browser says it
 * tapped is checked against the lines, so a forged point earns nothing.
 *
 * TEKS A.5A is named in the catalog "to be checked against TEA's text".
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';

globalThis.__CALCULATOR_TECHNIQUES__ = true;

const { calculatorTechniqueGrader } = await import('../../functions/shared/serverGrading/tools/calculatorTechnique.mjs');
const { gradeServerResponse, gradeToolWork } = await import('../../functions/shared/serverGrading/serverResponseGrading.mjs');
const { buildToolResponse } = await import('../../functions/shared/serverGrading/toolResponseContract.mjs');
const {
  SOLVE_BY_GRAPHING_STAGES, readSolveByGraphingItem, solveByGraphingReferenceWork, lineAsFunction,
} = await import('../../functions/shared/calculatorTechniques/solveByGraphingEachSide.mjs');
const { CALCULATOR_TECHNIQUE_CATALOG, TEKS_NOTE, calculatorTechniqueItemProblems } = await import('../../functions/shared/calculatorTechniques/catalog.mjs');
const { resolveCalculatorTechniqueMode } = await import('../../functions/shared/serverGrading/declarations/calculatorTechnique.mjs');

const ITEM = Object.freeze({
  questionId: 'q-tech',
  type: 'calculatorTechnique',
  toolId: 'calculatorTechnique',
  calculatorPolicy: 'graphing',
  prompt: 'A phone plan charges $15 plus $0.40 per GB. The bill was $55. How many GB?',
  calculatorTechnique: { id: 'solveByGraphingEachSide', mode: 'learn', equation: '0.4x + 15 = 55', units: 'GB' },
});
const item = readSolveByGraphingItem(ITEM);
const reference = () => structuredClone(solveByGraphingReferenceWork(item));
const grade = (work, question = ITEM) => calculatorTechniqueGrader().grade(question, work);
const stage = (result, id) => result.parts.find((part) => part.id === id);
const passedStages = (result) => result.parts.filter((part) => part.isCorrect).map((part) => part.id);

test('the item is read: two linear sides crossing at (100, 55)', () => {
  assert.equal(item.ok, true);
  assert.deepEqual(item.crossing, { x: 100, y: 55 });
  assert.deepEqual(SOLVE_BY_GRAPHING_STAGES.map((entry) => entry.id), ['left-graphed', 'right-graphed', 'window-shows-crossing', 'crossing-read', 'answer-from-point']);
  assert.deepEqual(CALCULATOR_TECHNIQUE_CATALOG.solveByGraphingEachSide.teks, ['A.5A']);
  assert.equal(CALCULATOR_TECHNIQUE_CATALOG.solveByGraphingEachSide.teksNote, TEKS_NOTE);
  assert.equal(TEKS_NOTE, 'to be checked against TEA\'s text');
});

test('the whole routine passes every stage: full credit, correct', () => {
  const result = grade(reference());
  assert.equal(result.graded, true);
  assert.equal(result.isCorrect, true);
  assert.equal(result.score, 1);
  assert.equal(stage(result, 'crossing-read').response, '(100, 55) by tap');
});

test('the right number with no routine earns only the answer stage', () => {
  const result = grade({ answer: '100', techniqueRecord: null });
  assert.equal(result.graded, true);
  assert.equal(result.isCorrect, false);
  assert.equal(result.score, 0.2);
  assert.deepEqual(passedStages(result), ['answer-from-point']);
});

test('a forged point (one not on the lines) is refused by the recomputation', () => {
  const work = reference();
  const tap = work.techniqueRecord.actions.find((action) => action.type === 'point-tapped');
  // The browser claims the crossing was tapped on lines that are not the two sides.
  work.techniqueRecord.state.lines = [{ id: 1, text: 'y=0.4x+15', hidden: false }, { id: 2, text: 'y=55', hidden: false }, { id: 3, text: 'y=2x', hidden: false }];
  tap.lineIds = [1, 3];
  assert.equal(stage(grade(work), 'crossing-read').isCorrect, false, 'a crossing tapped on the wrong pair of lines');
  // A point at the crossing's coordinates, on lines that do not pass through it.
  const offLines = reference();
  offLines.techniqueRecord.state.lines = [{ id: 1, text: 'y=0.4x+15', hidden: false }, { id: 2, text: 'y=60', hidden: false }];
  assert.equal(stage(grade(offLines), 'right-graphed').isCorrect, false);
  assert.equal(stage(grade(offLines), 'crossing-read').isCorrect, false, 'the claimed point is not on y=60');
  // The true lines, but a claimed point that is not where they meet.
  const elsewhere = reference();
  Object.assign(elsewhere.techniqueRecord.actions.find((action) => action.type === 'point-tapped'), { x: 90, y: 51 });
  assert.equal(stage(grade(elsewhere), 'crossing-read').isCorrect, false);
  // A claimed "verdict" in the work is not work: it is dropped and changes nothing.
  const claimed = { ...reference(), isCorrect: true, score: 1, passed: true };
  claimed.techniqueRecord.actions = claimed.techniqueRecord.actions.filter((action) => action.type !== 'point-tapped');
  const response = buildToolResponse({ question: ITEM, toolId: 'calculatorTechnique', work: claimed });
  const server = gradeServerResponse({ question: ITEM, response });
  assert.equal(server.isCorrect, false);
  assert.equal(stage(server, 'crossing-read').isCorrect, false);
});

test('a hidden line does not count as graphed', () => {
  const work = reference();
  work.techniqueRecord.state.lines[1].hidden = true;
  const result = grade(work);
  assert.equal(stage(result, 'right-graphed').isCorrect, false);
  assert.equal(stage(result, 'crossing-read').isCorrect, false);
});

test('a window that never showed the crossing fails that stage only', () => {
  const work = reference();
  const window = { xMin: -10, xMax: 10, yMin: -10, yMax: 10 };
  work.techniqueRecord.state.window = window;
  work.techniqueRecord.actions.forEach((action) => { if (action.window) action.window = window; });
  const result = grade(work);
  assert.deepEqual(passedStages(result), ['left-graphed', 'right-graphed', 'crossing-read', 'answer-from-point']);
  // A window shown earlier that held it counts (the student zoomed back out).
  const earlier = reference();
  earlier.techniqueRecord.state.window = window;
  assert.equal(stage(grade(earlier), 'window-shows-crossing').isCorrect, true);
});

test('alternative valid routes: the trace, and a table, read the crossing too', () => {
  const traced = reference();
  traced.techniqueRecord.actions = traced.techniqueRecord.actions.map((action) => (action.type === 'point-tapped'
    ? { ...action, kind: 'traced', via: 'trace', lineIds: [1] } : action));
  assert.equal(stage(grade(traced), 'crossing-read').response, '(100, 55) by trace');
  assert.equal(grade(traced).isCorrect, true);
  // The trace on a line that is neither side reads nothing.
  traced.techniqueRecord.state.lines.push({ id: 3, text: 'y=0.55x', hidden: false });
  traced.techniqueRecord.actions.find((action) => action.type === 'point-tapped').lineIds = [3];
  assert.equal(stage(grade(traced), 'crossing-read').isCorrect, false);

  const tabled = reference();
  tabled.techniqueRecord.actions = tabled.techniqueRecord.actions.filter((action) => action.type !== 'point-tapped');
  tabled.techniqueRecord.state.tables = [{ id: 9, formula: 'y=0.4x+15', x: ['90', '95', '100'] }];
  assert.equal(stage(grade(tabled), 'crossing-read').isCorrect, true);
  assert.equal(grade(tabled).isCorrect, true);
  tabled.techniqueRecord.state.tables = [{ id: 9, formula: 'y=0.4x+15', x: ['90', '95'] }];
  assert.equal(stage(grade(tabled), 'crossing-read').isCorrect, false, 'a table with no row at the crossing');
});

test('lines may be written y = expr, expr = y, or expr alone; sides may be graphed in either form', () => {
  assert.ok(lineAsFunction('y = 0.4x + 15'));
  assert.ok(lineAsFunction('0.4x+15=y'));
  assert.ok(lineAsFunction('0.4x+15'));
  assert.equal(lineAsFunction('0.4x+15=55'), null, 'the whole equation on one line is not a function of x');
  assert.equal(lineAsFunction('x^2'), null);
});

test('the answer: x= allowed, units read; units required only when the author says so', () => {
  const answer = (typed, question = ITEM) => stage(grade({ ...reference(), answer: typed }, question), 'answer-from-point').isCorrect;
  assert.equal(answer('100'), true);
  assert.equal(answer('x = 100'), true);
  assert.equal(answer('100 GB'), true);
  assert.equal(answer('100gb'), true);
  assert.equal(answer('55'), false, 'the y of the crossing is not the answer');
  assert.equal(answer(''), false);
  const withUnits = { ...ITEM, calculatorTechnique: { ...ITEM.calculatorTechnique, requireUnits: true } };
  assert.equal(answer('100', withUnits), false);
  assert.equal(answer('100 GB', withUnits), true);
  assert.equal(stage(grade({ ...reference(), answer: '' }), 'answer-from-point').isComplete, false);
});

test('equal stages unless the author weights them', () => {
  const weighted = { ...ITEM, calculatorTechnique: { ...ITEM.calculatorTechnique, weights: { 'answer-from-point': 4 } } };
  const result = grade({ answer: '100', techniqueRecord: null }, weighted);
  assert.equal(result.score, 0.5, 'answer weight 4 of 8');
  const capped = { ...ITEM, calculatorTechnique: { ...ITEM.calculatorTechnique, weights: { 'answer-from-point': 1000, 'left-graphed': -5 } } };
  assert.equal(grade({ answer: '100', techniqueRecord: null }, capped).score, 20 / 24);
});

test('Show mode is graded by the same stages; Learn is the default mode', () => {
  const show = { ...ITEM, calculatorTechnique: { ...ITEM.calculatorTechnique, mode: 'show' } };
  assert.equal(resolveCalculatorTechniqueMode(show), 'show');
  assert.equal(resolveCalculatorTechniqueMode(ITEM), 'learn');
  assert.equal(resolveCalculatorTechniqueMode({ calculatorTechnique: { mode: 'quiz' } }), 'learn');
  assert.equal(grade(reference(), show).isCorrect, true);
});

test('an item that cannot be a G1 item is ungraded, never marked wrong', () => {
  const noCrossing = { ...ITEM, calculatorTechnique: { ...ITEM.calculatorTechnique, equation: '2x + 1 = 2x + 3' } };
  assert.equal(grade(reference(), noCrossing).graded, false);
  assert.equal(grade(reference(), noCrossing).reason, 'invalid-question');
  const unknown = { ...ITEM, calculatorTechnique: { id: 'testTheAnswerChoices' } };
  assert.equal(grade(reference(), unknown).reason, 'unknown-calculator-technique');
});

test('the item check names what is wrong, in words a teacher can act on', () => {
  assert.deepEqual(calculatorTechniqueItemProblems(ITEM), []);
  assert.match(calculatorTechniqueItemProblems({ ...ITEM, calculatorPolicy: 'basic' }).join(' '), /must offer the graphing calculator/);
  assert.match(calculatorTechniqueItemProblems({ ...ITEM, calculatorTechnique: { ...ITEM.calculatorTechnique, equation: 'x^2 = 4' } }).join(' '), /linear expression/);
  assert.match(calculatorTechniqueItemProblems({ ...ITEM, calculatorTechnique: { ...ITEM.calculatorTechnique, weights: { guess: 2 } } }).join(' '), /does not have: guess/);
  assert.match(calculatorTechniqueItemProblems({ ...ITEM, calculatorTechnique: { ...ITEM.calculatorTechnique, mode: 'quiz' } }).join(' '), /mode must be one of learn, show/);
  assert.match(calculatorTechniqueItemProblems({ ...ITEM, calculatorTechnique: { ...ITEM.calculatorTechnique, equation: '0.000001x = 55' } }).join(' '), /too far from the origin/);
});

test('the browser\'s verdict and the server\'s are the same, through the bytes the server parses', () => {
  const works = [reference(), { answer: '100', techniqueRecord: null }, { ...reference(), answer: '7' }];
  works.forEach((work) => {
    const browser = gradeToolWork({ toolId: 'calculatorTechnique', question: ITEM, work });
    const server = gradeServerResponse({ question: ITEM, response: browser.toolResponse });
    assert.equal(server.graded, true);
    assert.equal(server.isCorrect, browser.isCorrect);
    assert.equal(server.score, browser.score);
    assert.deepEqual(server.parts.map((part) => part.isCorrect), browser.parts.map((part) => part.isCorrect));
    assert.equal(server.graderVersion, 'calculatorTechnique@1');
  });
});

test('the grader scores exactly the technique\'s stage verdicts (what Pre-Flight runs on its own)', () => {
  const entry = CALCULATOR_TECHNIQUE_CATALOG.solveByGraphingEachSide;
  const works = [reference(), { answer: '100', techniqueRecord: null }, { ...reference(), answer: '' }, (() => {
    const work = reference();
    work.techniqueRecord.state.lines[1].hidden = true;
    return work;
  })()];
  works.forEach((work) => {
    const verdicts = entry.stagesFor(item, work);
    const result = grade(work);
    assert.deepEqual(result.parts.map((part) => part.isCorrect), verdicts.map((verdict) => verdict.passed));
    assert.equal(result.isCorrect, verdicts.every((verdict) => verdict.passed));
  });
});
