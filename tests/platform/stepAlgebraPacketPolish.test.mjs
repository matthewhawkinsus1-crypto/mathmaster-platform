/*
 * STEP ALGEBRA, AFTER THE THANKSGIVING PACKET TOOL CHECK
 * (docs/reviews/2026-11-21-thanksgiving-packet-tool-check.md, "Step Algebra").
 *
 *   1. "Other operations" lists only what the relation can use, and starts
 *      closed on a linear equation or inequality: x − 4 < 3 never shows "Take
 *      square root", "Reverse absolute value" or "Complete the square".
 *   2. A wrong simplification names the expression being simplified ("That is
 *      not equal to 7 + 12."), never the simpler form (TL41).
 *   3. The cancellation paragraph is folded behind "How to do this".
 *   4. A split's other branch is a real button, with "1 of 2 branches solved".
 *
 * The relation solver is rendered through Vite the way QuestionEngine mounts it.
 */
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import React from 'react';

import { closeEngine, loadEngine } from './helpers/actionBarRender.mjs';
import { render, withBrowser } from './helpers/studentToolRender.mjs';
import { executableSource, region } from './helpers/sourceContract.mjs';
import { parseRelationSource } from '../../src/algebraRelationFoundation.js';
import { branchesSolvedCount, otherOperationsFor, otherOperationsOpenFor } from '../../src/platform/algebra/otherOperationsFit.js';
import { plainExpression, simplificationSlipMessage } from '../../src/platform/algebra/simplificationSlipMessage.js';
import { parseEquationInput } from '../../src/algebraAstEngine.js';
import { makePendingMove } from '../../src/algebraDraftState.js';
import { loadLanguagePack, translateWithPack, TRANSLATION_COVERAGE } from '../../src/platform/language/translationProviders.js';

after(closeEngine);

let solver = null;
const solverMarkup = async (equation, props = {}) => {
  if (!solver) {
    const { server } = await loadEngine();
    solver = {
      Solver: (await server.ssrLoadModule('/src/MultiRelationAlgebraCore.jsx')).default,
      ToolRuntimeProvider: (await server.ssrLoadModule('/src/tools/shared/ToolRuntimeContext.jsx')).ToolRuntimeProvider,
    };
  }
  return withBrowser(() => render(React.createElement(
    solver.ToolRuntimeProvider,
    {},
    React.createElement(solver.Solver, { question: { type: 'stepAlgebra', equation, prompt: 'Solve.' }, questionRecord: null, draftKey: `polish-${equation}`, ...props }),
  )));
};
const toolsIn = (markup) => [...markup.matchAll(/data-algebra-tool="([^"]+)"/g)].map((match) => match[1]);
const ids = (equation) => otherOperationsFor(parseRelationSource(equation)).map((item) => item.id);

test('1. x − 4 < 3 lists only the two conclusions, and the panel starts closed', async () => {
  assert.deepEqual(ids('x - 4 < 3'), ['noSolution', 'allReals']);
  assert.equal(otherOperationsOpenFor(parseRelationSource('x - 4 < 3')), false);
  const markup = await solverMarkup('x - 4 < 3');
  assert.match(markup, /aria-expanded="false"[^>]*>Other operations/);
  assert.deepEqual(toolsIn(markup), [], 'closed: no tool is drawn until the student opens it');
  for (const label of ['Take square root', 'Reverse absolute value', 'Complete the square']) assert.doesNotMatch(markup, new RegExp(label));
});

test('1. absolute value, quadratic and radical relations keep their tools, open', async () => {
  assert.deepEqual(ids('|x - 2| = 3'), ['reverseAbsolute', 'noSolution', 'allReals']);
  assert.deepEqual(ids('x^2 + 6x = 7'), ['squareRoot', 'completeSquare', 'noSolution', 'allReals']);
  assert.deepEqual(ids('sqrt(x + 3) = x - 3'), ['squareRoot', 'completeSquare', 'noSolution', 'allReals']);
  const absolute = await solverMarkup('|2x - 3| <= 7');
  assert.deepEqual(toolsIn(absolute), ['reverseAbsolute', 'noSolution', 'allReals']);
  assert.match(absolute, /aria-expanded="true"[^>]*>Other operations/);
  // A host can still say closed (the Systems Workspace rewrite).
  assert.match(await solverMarkup('|2x - 3| <= 7', { otherOperationsOpenByDefault: false }), /aria-expanded="false"[^>]*>Other operations/);
});

test('2. a wrong simplification names what was being simplified, never the simpler form', () => {
  const equation = parseEquationInput({ type: 'stepAlgebra', equation: 'x - 12 = 7' });
  const move = makePendingMove({ equation, operation: 'add', operand: '12' });
  const right = move.simplificationTargets.find((target) => target.side === 'right');
  const message = simplificationSlipMessage([right]);
  assert.equal(message, 'That is not equal to 7 + 12. Try the arithmetic again.');
  assert.doesNotMatch(message, /19/, 'the simplified value is never named (TL41)');
  assert.equal(plainExpression('\\frac{15}{3}'), '15/3');
  assert.equal(plainExpression('-3 - 4'), '−3 − 4');
  assert.match(simplificationSlipMessage([{ side: 'left', latex: '3x + 2x' }, { side: 'right', latex: '7 + 12' }]), /^Your left side is not equal to 3x \+ 2x, and your right side is not equal to 7 \+ 12\./);
  // The board's check says it: the wrong-simplification branch sets this message, not the old one.
  const core = executableSource(readFileSync(new URL('../../src/StepByStepAlgebraCore.jsx', import.meta.url), 'utf8'));
  const check = region(core, 'const checkSimplifications = async', 'const expressionRectForSide', 'the simplification check');
  assert.match(region(check, 'if (incorrect.length)', 'return;', 'the wrong branch'), /setMessage\(\{ tone: 'growth', text: simplificationSlipMessage\(incorrect\) \}\)/);
  assert.doesNotMatch(core, /balanced move remains available/);
});

test('3. the cancellation paragraph is behind "How to do this"', async () => {
  const markup = await solverMarkup('3x + 5 - 5 < 10');
  const folded = markup.match(/<details data-cancellation-directions=""[^>]*>([\s\S]*?)<\/details>/);
  assert.ok(folded, 'a closed disclosure holds it');
  assert.match(folded[1], /<summary[^>]*>How to do this<\/summary>/);
  assert.match(folded[1], /Cancellation works directly/);
  assert.equal((markup.match(/Cancellation works directly/g) || []).length, 1, 'nowhere else on the screen');
  assert.doesNotMatch(folded[0], /<details[^>]* open/);
});

test('4. a split\'s other branch is a button, and the count says how many are solved', async () => {
  assert.equal(branchesSolvedCount(parseRelationSource('x = 5 or x - 2 = -3')), 1);
  assert.equal(branchesSolvedCount(parseRelationSource('x = 5 or x = -1')), 2);
  assert.equal(branchesSolvedCount(parseRelationSource('x - 2 > 3 or x < -1')), 1);
  for (const props of [{}, { denseWorkspace: true }]) {
    const markup = await solverMarkup('x = 5 or x - 2 = -3', props);
    assert.match(markup, /data-branches-solved=""[^>]*>1 of 2 branches solved\.</);
    assert.match(markup, /<button type="button" data-work-on-branch="1"[^>]*>Work on Branch (?:<!-- -->)?B<\/button>/);
    assert.doesNotMatch(markup, /click to work here/);
  }
});

test('the new sentences are in Spanish, the mathematics untouched', async () => {
  const pack = await loadLanguagePack('es');
  for (const [english, spanish] of [
    ['That is not equal to 7 + 12. Try the arithmetic again.', 'Eso no es igual a 7 + 12. Vuelve a intentar la aritmética.'],
    ['1 of 2 branches solved.', '1 de 2 ramas resueltas.'],
  ]) {
    const result = translateWithPack(english, pack);
    assert.equal(result.coverage, TRANSLATION_COVERAGE.FULL, english);
    assert.equal(result.text, spanish);
  }
  assert.equal(translateWithPack(simplificationSlipMessage([{ side: 'left', latex: '3x + 2x' }, { side: 'right', latex: '7 + 12' }]), pack).coverage, TRANSLATION_COVERAGE.FULL);
});
