// THE TEACHER'S STANDINGS NEVER CUT A NAME (polish walk, row 600).
//
// On a phone the "Practice Pass" tag would not give way, so each winner's name
// had no width left. tests/browser/teacherWorkflow/finalStandingsNames.mjs
// measures the rows; this holds the rule, and that it is the teacher's list only.
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { placementRewardsFor, scorePresentation, standingsRows } from '../../src/platform/liveChallenge/challengeStandingsModel.js';

let vite;
let StandingsBoard;
before(async () => {
  const { createServer } = await import('vite');
  vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  ({ StandingsBoard } = await vite.ssrLoadModule('/src/components/liveChallenge/ChallengeShellParts.jsx'));
});
after(async () => { await vite?.close(); });

const rows = standingsRows([{ playerKey: 'a', alias: 'Graph Fox 40', rank: 1, score: 2444, correctCount: 2, roundsAnswered: 3 }, { playerKey: 'b', alias: 'Sigma Orbit 39', rank: 2, score: 1336, correctCount: 1, roundsAnswered: 3 }]);
const rewardsByKey = placementRewardsFor(rows, { placement: [{ maxRank: 1, minRoundsAnswered: 1, rewardCode: 'practicePass', label: 'Practice Pass' }] });
const draw = (look) => {
  const html = renderToStaticMarkup(React.createElement(StandingsBoard, { rows, presentation: scorePresentation({}), look, showCorrect: true, rewardsByKey, namesByKey: look === 'console' ? new Map([['a', 'Dev Chen']]) : null, label: 'Final standings' }));
  const styleOf = (text) => html.match(new RegExp(`style="([^"]*)">${text}<`))?.[1] || '';
  return { html, styleOf, row: html.match(/<li [^>]*style="([^"]*)"/)[1], cell: html.match(/<span style="([^"]*)"><span style="[^"]*">Graph Fox 40</)[1] };
};

// The style of the element holding both the count ("2 ✓") and the points.
const numbersWrapper = (look) => draw(look).html.match(/<span style="([^"]*)"><span style="[^"]*"><span>2 ✓<\/span>/)?.[1];

test("the teacher's list shows a name whole, and the reward goes under it when there is no room", () => {
  const { html, styleOf, row, cell } = draw('console');
  for (const name of ['Graph Fox 40', 'Dev Chen', 'Sigma Orbit 39']) {
    assert.match(styleOf(name), /overflow-wrap:anywhere/, name);
    assert.doesNotMatch(styleOf(name), /nowrap|ellipsis|overflow:hidden/, `${name} is cut`);
  }
  assert.match(cell, /flex-wrap:wrap/, 'the reward may take the next line');
  assert.match(row, /flex-wrap:wrap/, 'the numbers may take the next line');
  assert.match(numbersWrapper('console'), /^display:flex/, 'the count and the points stay together');
  assert.match(html, /Practice Pass/);
});

test("the projector's rows and a student's stay one line high", () => {
  for (const look of ['projector', 'student']) {
    const { styleOf, row, cell } = draw(look);
    assert.match(row, /display:grid/, look);
    assert.match(styleOf('Graph Fox 40'), /white-space:nowrap/, look);
    assert.doesNotMatch(cell, /flex-wrap/, look);
    // The count and the points share a wrapper that only the teacher's list draws: here each is its own column.
    assert.equal(numbersWrapper(look), 'display:contents', look);
  }
});
