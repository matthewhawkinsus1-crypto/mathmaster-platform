/*
 * A TOOL'S SAMPLE IS ABOVE ITS BOX, NEVER IN IT, AND NEVER THE ANSWER
 * (EMPTY-BOX-IS-EMPTY, owner decision Q242). The tools are drawn as a student
 * is shown them, and each example is put to the tool's own grader.
 */
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import React from 'react';
import { createServer } from 'vite';
import { render, withBrowser } from './helpers/studentToolRender.mjs';
import { partIsRight, toolBoxExample } from '../../src/tools/shared/toolBoxExample.js';
import { gradeToolCheck } from '../../src/tools/shared/sharedToolGrading.js';
import intervalGrader from '../../functions/shared/serverGrading/tools/intervalNumberLine.mjs';
import polynomialGrader from '../../functions/shared/serverGrading/tools/polynomialWorkshop.mjs';
import { resolveExpectedDomain, validateDomainField } from '../../functions/shared/toolMath/representationBridge/linearMultipleRepresentationsMath.mjs';

let server;
after(() => server?.close());
const shown = async (questionData) => {
  server ??= await createServer({ root: new URL('../..', import.meta.url).pathname, server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'silent', optimizeDeps: { noDiscovery: true } });
  const { getToolDefinition } = await server.ssrLoadModule('/src/tools/toolRegistry.js');
  const { ToolRuntimeProvider } = await server.ssrLoadModule('/src/tools/shared/ToolRuntimeContext.jsx');
  const markup = await withBrowser(() => render(React.createElement(ToolRuntimeProvider, { submitCost: null },
    React.createElement(getToolDefinition(questionData.type).component, { questionData, onAction() {}, attemptRecord: null }))));
  const lines = [...markup.matchAll(/<p id="([^"]+)" data-tool-example=""[^>]*>([\s\S]*?)<\/p>/g)]
    .map(([, id, body]) => ({ id, text: body.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').trim() }));
  // Each line describes a box to a screen reader.
  lines.forEach(({ id }) => assert.ok(markup.includes(`aria-describedby="${id}"`), id));
  return { markup, examples: lines.map(({ text }) => text) };
};
const noSampleInABox = (markup) => assert.doesNotMatch(markup, /placeholder="[^"]*\d[^"]*"/);

const interval = (min, max, minClosed, maxClosed) => ({
  type: 'intervalNumberLine', prompt: 'Write the solution set.', min: -8, max: 8, ask: ['interval', 'inequality'], intervals: [{ min, max, minClosed, maxClosed }],
});
const division = (dividend, divisor) => ({ type: 'polynomialWorkshop', mode: 'division', prompt: 'Divide.', dividend, divisor });

test('Interval Number Line: both samples are above empty boxes', async () => {
  const { markup, examples } = await shown(interval(0, 4, true, false));
  assert.deepEqual(examples, ['For example [-13/8, 13/8).', 'For example -3 ≤ x < 5.']);
  noSampleInABox(markup);
});

test('Interval Number Line: a sample that is the answer is not shown', async () => {
  const notationIsKey = interval(-1.625, 1.625, true, false);
  assert.equal(partIsRight((work) => gradeToolCheck(intervalGrader, notationIsKey, work), 'interval', { intervals: [], notation: '[-13/8, 13/8)', inequality: '' }), true);
  assert.deepEqual((await shown(notationIsKey)).examples, ['For example (-5/4, 7/2].', 'For example -3 ≤ x < 5.']);
  assert.deepEqual((await shown(interval(-3, 5, true, false))).examples, ['For example [-13/8, 13/8).', 'For example -7 < x ≤ 2.']);
});

test('Polynomial Workshop division: the samples are above empty boxes, and are not the answer', async () => {
  const usual = await shown(division([1, 0, -4], [1, -1]));
  assert.deepEqual(usual.examples, ['For example 1, -2, -11.', 'For example -12.']);
  noSampleInABox(usual.markup);
  for (const name of ['Quotient coefficients', 'Remainder coefficients']) {
    const id = usual.markup.match(new RegExp(`<label for="([^"]+)"[^>]*>${name}</label>`))?.[1];
    assert.ok(id && usual.markup.includes(`<input id="${id}"`), `${name} still names its box`);
  }
  // The mode's own first question: its answer used to be printed in its boxes.
  const first = division(undefined, undefined);
  assert.equal(gradeToolCheck(polynomialGrader, first, { quotient: '1, -2, -11', remainder: '-12' }).isCorrect, true);
  assert.deepEqual((await shown(first)).examples, ['For example 2, 5, -3.', 'For example 7.']);
});

test('an example is passed over when the box would mark it right, and none is shown when all are', () => {
  const domain = (key) => toolBoxExample(['0 ≤ x ≤ 9', '2 ≤ x ≤ 7'], (example) => validateDomainField(example, key).isCorrect);
  assert.equal(domain([0, 5]), '0 ≤ x ≤ 9');
  assert.equal(domain([0, 9]), '2 ≤ x ≤ 7', 'the candle that burns for 9 hours');
  assert.equal(toolBoxExample(['1', '2'], () => true), '');
  assert.equal(toolBoxExample(['1'], () => { throw new Error('no key here'); }), '1');
});

test('the linear board: the domain sample is above its empty box, and is not the candle\'s answer', async () => {
  const lesson = JSON.parse(readFileSync(new URL('../../docs/assignments/algebra1-linear-multiple-representations-final-v5.json', import.meta.url), 'utf8'));
  const domainOf = resolveExpectedDomain;
  const boards = lesson.sections.flatMap((section) => section.questions).filter(domainOf);
  // Both committed boards offer choices, which need no example.
  assert.deepEqual((await shown(boards[0])).examples, []);
  // Without choices the student types the domain.
  const typed = JSON.parse(JSON.stringify(boards));
  typed.forEach((question) => { delete domainOf(question).choices; });
  assert.ok(typed.length >= 2, `${typed.length} boards with a typed domain`);
  for (const question of typed) {
    const { markup, examples } = await shown(question);
    const expected = validateDomainField('0 ≤ x ≤ 9', domainOf(question)).isCorrect ? '2 ≤ x ≤ 7' : '0 ≤ x ≤ 9';
    assert.deepEqual(examples, [`For example ${expected}.`], question.questionId);
    noSampleInABox(markup);
  }
  assert.ok(typed.some((question) => validateDomainField('0 ≤ x ≤ 9', domainOf(question)).isCorrect), 'one of them is the candle');
});

test('only the box\'s own part says whether its example is right', () => {
  const grade = () => ({ parts: [{ id: 'quotient', isCorrect: false }, { id: 'remainder', isCorrect: true }] });
  assert.equal(partIsRight(grade, 'quotient', {}), false);
  assert.equal(partIsRight(grade, 'remainder', {}), true);
});
