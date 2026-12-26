/*
 * SOLVELITERAL-KEEPS-ITS-KEY: a solveLiteral question that comes in through
 * the V5 import is marked against its author's answer, and shows its formula.
 * Import stored the key in `answer`, which no grader reads, and the formula in
 * `equationLatex`, which the screen does not draw.
 */
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { parseAssignmentBlueprintText, validateAssignmentQuestions } from '../../src/assignmentBlueprint.js';
import { gradeLiteralResponse, serverGradingSupport } from '../../functions/shared/ordinaryResponseGrading.mjs';
import { gradeServerResponse } from '../../functions/shared/serverGrading/serverResponseGrading.mjs';
import { ALGEBRA_WORKSPACE_ROUTES, resolveAlgebraWorkspaceRoute } from '../../src/platform/algebra/algebraWorkspaceRoute.js';

let vite;
before(async () => {
  const { createServer } = await import('vite');
  vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
});
after(async () => { await vite?.close(); });

const imported = (fields) => validateAssignmentQuestions(parseAssignmentBlueprintText(JSON.stringify({
  schemaVersion: 5,
  assignment: { title: 'P', courseId: 'algebra1' },
  sections: [{ role: 'classwork', title: 'C', questions: [{ prompt: 'Rearrange it.', primaryStandard: 'A.12E', studentActions: ['solveLiteral'], ...fields }] }],
})).questions)[0];
const AREA = { equation: 'A = l*w', solveFor: 'w', answer: 'A/l' };

test('the right answer is marked right and a wrong one wrong, on the device and the server', () => {
  for (const fields of [
    AREA,
    { ...AREA, answer: undefined, expectedAnswer: 'A/l' },
    { ...AREA, answer: undefined, acceptedAnswers: ['A/l'] },
    { ...AREA, answer: undefined, response: { answer: 'A/l' } },
    { ...AREA, answer: 'w = A/l' },
    { ...AREA, answer: ['A/l'] },
  ]) {
    const question = imported(fields);
    const name = JSON.stringify(fields);
    assert.equal(serverGradingSupport(question).supported, true, name);
    for (const [typed, right] of [['A/l', true], ['\\frac{A}{l}', true], ['A*l', false], ['l/A', false], ['w', false]]) {
      assert.equal(gradeLiteralResponse(question, typed).isCorrect, right, `${name}: ${typed}`);
      const served = gradeServerResponse({ question, response: { kind: 'scalar', type: 'literal', value: typed, fields: [] } });
      assert.deepEqual([served.graded, served.isCorrect], [true, right], `${name}: ${typed}, on the server`);
    }
  }
});

test('every answer the author accepts is kept, after the answer itself', () => {
  const question = imported({ equation: 'P = 2l + 2w', solveFor: 'l', answer: '(P-2w)/2', acceptedAnswers: ['P/2-w', '(P-2w)/2'] });
  assert.deepEqual(question.acceptedAnswers, ['(P-2w)/2', 'P/2-w']);
  assert.equal(question.answer, '(P-2w)/2');
  assert.equal(gradeLiteralResponse(question, 'P/2-w').isCorrect, true);
});

test('a key that is an equation for another letter is left as it was written', () => {
  assert.deepEqual(imported({ ...AREA, answer: 'l = A/w' }).acceptedAnswers, ['l = A/w']);
});

test('the student sees the formula', async () => {
  const LiteralGrader = (await vite.ssrLoadModule('/src/LiteralGrader.jsx')).default;
  const drawn = (fields) => renderToStaticMarkup(React.createElement(LiteralGrader, { question: imported(fields), onStateChange: () => {} }));
  assert.match(drawn(AREA), />A = l\*w</);
  assert.match(drawn({ ...AREA, equation: 'A = \\frac{1}{2}bh', solveFor: 'h', answer: '2A/b' }), />A = \\frac\{1\}\{2\}bh</);
  assert.equal(imported({ ...AREA, equation: 'A = \\frac{1}{2}bh', solveFor: 'h', answer: '2A/b' }).formula, undefined, 'LaTeX is drawn as LaTeX');
  assert.match(drawn({ solveFor: 'w', answer: 'A/l', formula: 'A = l*w' }), />A = l\*w</);
  assert.match(drawn({ solveFor: 'w', answer: 'A/l', formulaLatex: 'A = l w' }), />A = l w</);
});

test('the balance opens when the author asks for it, and only then', () => {
  assert.equal(resolveAlgebraWorkspaceRoute(imported(AREA)).route, ALGEBRA_WORKSPACE_ROUTES.LITERAL_ANSWER);
  for (const asks of [{ workspace: true }, { solveOnBalance: true }, { presentation: 'workspace' }]) {
    assert.equal(resolveAlgebraWorkspaceRoute(imported({ ...AREA, ...asks })).route, ALGEBRA_WORKSPACE_ROUTES.LITERAL_WORKSPACE, JSON.stringify(asks));
  }
});

test('with no answer at all the question is still marked by nobody, and has no key invented for it', () => {
  const question = imported({ equation: 'A = l*w', solveFor: 'w' });
  assert.equal(question.acceptedAnswers, undefined);
  assert.equal(serverGradingSupport(question).reason, 'no-answer-key');
});
