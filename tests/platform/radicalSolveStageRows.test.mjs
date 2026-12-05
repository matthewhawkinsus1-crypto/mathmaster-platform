/*
 * THE RADICAL SOLVER'S STAGE ROWS KEEP THEIR LEFT SIDE WHOLE ON A PHONE.
 *
 * Each stage of the radical-solve view is a row: the left side of the
 * equation ("√(−7x + 44) =") and the student's box. On a 390-px phone the
 * box's own minimum width pushed over the label, so students read
 * "√(−7x + 44" with the bracket and the = sign hidden behind the box
 * (Algebra II Solving Radical Equations, Practice 10 and 14, every version;
 * the content audit, 2026-12-05).
 *
 * Node renders no layout, so this holds the rule the browser applies: in
 * every stage row the label may not shrink or wrap, the box may shrink to
 * nothing, and the row may wrap, so the box moves under a label that leaves
 * it no room. (Seen in a real browser at 390×844 before and after: the
 * screenshots are on the pull request.)
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

// The rows that hold a stage's box: a div whose children are the label span
// and an input with a stage id.
const stageRows = (markup) => [...markup.matchAll(/<div style="([^"]*)"><span style="([^"]*)">([^<]*)<\/span><input id="radical-solve-([a-z]+)"[^>]*?style="([^"]*)"/g)]
  .map(([, row, label, text, id, input]) => ({ row, label, text, id, input }));

test('every stage row of the radical solver keeps its label whole and lets the box give way', async () => {
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  try {
    const { default: SignSolutionAnalyzer } = await server.ssrLoadModule('/src/tools/signSolutionAnalyzer/SignSolutionAnalyzer.jsx');
    // √(−7x + 44) = x − 2, Practice 10's shape: the longest left side a lesson asks for.
    const markup = renderToStaticMarkup(React.createElement(SignSolutionAnalyzer, {
      questionData: { type: 'signSolutionAnalyzer', mode: 'radicalSolve', radicalEquation: { variable: 'x', index: 2, coefficient: 1, radicand: { m: -7, b: 44 }, outside: 0, rhs: { m: 1, b: -2 } } },
    }));
    const rows = stageRows(markup);
    assert.deepEqual(rows.map((row) => row.id), ['isolate', 'raise', 'candidates', 'final'], 'a row for every stage box');
    assert.match(rows[0].text, /√\(−7x \+ 44\) =/);
    for (const row of rows) {
      assert.match(row.row, /display:flex/, `${row.id}: a row`);
      assert.match(row.row, /flex-wrap:wrap/, `${row.id}: the box can move under the label`);
      assert.match(row.label, /white-space:nowrap/, `${row.id}: the label stays on one line`);
      assert.match(row.label, /flex:0 0 auto/, `${row.id}: the label never shrinks`);
      assert.match(row.input, /min-width:0/, `${row.id}: the box can shrink below its own minimum`);
      assert.doesNotMatch(row.input, /(^|;)width:100%/, `${row.id}: the box does not claim the whole row`);
    }
  } finally {
    await server.close();
  }
});
