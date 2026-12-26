/*
 * THE REVIEW DOES NOT GREET A GOOD LESSON WITH AN ALARM.
 *
 * "What students will actually do" opens the review before assigning. A
 * practice of equations has no picture in it, as it should be, and the box
 * was red. It is drawn quietly now; notes from the import still stand out.
 */
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

let server;
let Audit;
before(async () => {
  server = await createServer({ server: { middlewareMode: true }, appType: 'custom' });
  ({ default: Audit } = await server.ssrLoadModule('/src/components/teacher/RepresentationAudit.jsx'));
});
after(() => server?.close());

const equation = { type: 'stepAlgebra', prompt: 'Solve.', equationLatex: '3x + 6 = 21' };
const picture = { type: 'multiAnswer', stimulus: { panels: [{ table: { rows: [{ cells: [1, 2] }] } }] } };
const drawn = (questions, warnings = []) => renderToStaticMarkup(React.createElement(Audit, { questions, warnings }));
const QUIET = /<section style="[^"]*background:var\(--mm-surface-sunken\)/;

test('a practice with no picture in it is not shown in the colours of an error or a warning', () => {
  const html = drawn([equation, equation, equation, equation]);
  assert.match(html, QUIET);
  assert.doesNotMatch(html, /--mm-(error|danger|warning)/);
});

test('nor is a lesson with a few: having some pictures never looks worse than having none', () => {
  const html = drawn([picture, equation, equation, equation, equation]);
  assert.match(html, QUIET);
  assert.doesNotMatch(html, /--mm-(error|danger|warning)/);
});

test('notes from the import still stand out, with pictures and without', () => {
  for (const questions of [[picture, picture], [equation, equation, equation, equation]]) {
    const html = drawn(questions, ['Question 1 has no worked solution.']);
    assert.match(html, /<section style="[^"]*background:var\(--mm-warning-bg\)/);
    assert.match(html, /1 authoring note/);
  }
});

test('a lesson whose questions show something keeps its green', () => {
  assert.match(drawn([picture, picture]), /<section style="[^"]*background:var\(--mm-success-bg\)/);
});
