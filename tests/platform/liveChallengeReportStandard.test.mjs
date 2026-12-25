// THE TEACHER'S REPORT NAMES A STANDARD AS TEACHERS WRITE IT.
//
// "Hardest for this class: texas:A.3E — 0% correct". The game stores a standard under its catalog key; the report
// printed the key. The stored report keeps it (evidence is matched on it): only what is read changes.
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { summarizeRounds, summarizeStandards } from '../../functions/shared/liveChallengeReport.mjs';

let vite = null;
before(async () => {
  const { createServer } = await import('vite');
  vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
});
after(async () => { await vite?.close(); });

test('the hardest standard and the table by standard show the code without its catalog name', async () => {
  const standards = summarizeStandards(summarizeRounds({
    scheduledRoundCount: 2, answeredCounts: { 0: 3, 1: 3 }, roundMisses: { 0: 3, 1: 1 }, roundStandards: { 0: 'texas:A.3E', 1: 'texas:A2.7I' },
  }));
  assert.equal(standards[0].standard, 'texas:A.3E', 'what is stored is unchanged');
  const { ChallengeReport } = await vite.ssrLoadModule('/src/components/liveChallenge/LiveChallengeTeacher.jsx');
  const page = renderToStaticMarkup(React.createElement(ChallengeReport, {
    report: { weakestStandard: standards[0], standards, playedCount: 3, eligibleCount: 3, classAccuracyPercent: 33, scheduledRoundCount: 2, playedRoundCount: 2, rounds: [], players: [] },
  }));
  const text = page.replace(/<[^>]*>/g, ' ');
  assert.doesNotMatch(text, /texas:/);
  assert.equal(text.match(/A\.3E/g)?.length, 2, 'in the box and in the table');
  assert.match(text, /A2\.7I/);
});
