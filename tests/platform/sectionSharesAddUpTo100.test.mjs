// The section shares printed on Grades add up to 100 (polish walk row 339): 6.7, 6.7, 80 and 6.7 read 7, 7, 80 and 7.
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

let vite = null;
after(async () => { await vite?.close(); });
const load = async (path) => {
  vite ||= await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  return vite.ssrLoadModule(path);
};

const ROLES = ['warmup', 'classwork', 'practice', 'dol'];
const printed = async (weights) => {
  const { default: Breakdown } = await load('/src/components/student/GradeSectionBreakdown.jsx');
  const whole = weights.reduce((sum, weight) => sum + weight, 0);
  const shares = Object.fromEntries(weights.map((weight, index) => [ROLES[index], { possibleWeight: weight, earnedWeight: weight, sharePercent: Math.round((weight / whole) * 100) }]));
  const sections = Object.fromEntries(weights.map((_, index) => [ROLES[index], { total: 1, attempted: 1, score: 100 }]));
  const html = renderToStaticMarkup(React.createElement(Breakdown, { sections, shares }));
  return [...html.matchAll(/data-section-share="(\w+)"[^>]*>(\d+)(?:<!-- -->)?% of this grade/g)].map(([, , percent]) => Number(percent));
};

test('whatever the weights, the printed shares add up to 100 and none is a whole point off', async () => {
  for (const weights of [[1, 1, 12, 1], [5, 5, 20, 5], [1, 1, 1], [2, 3, 2, 3], [1, 2, 4], [7, 11, 13, 17], [1]]) {
    const shares = await printed(weights);
    const whole = weights.reduce((sum, weight) => sum + weight, 0);
    assert.equal(shares.length, weights.length);
    assert.equal(shares.reduce((sum, share) => sum + share, 0), 100, String(weights));
    shares.forEach((share, index) => assert.ok(Math.abs(share - (weights[index] / whole) * 100) < 1, String(weights)));
  }
  assert.deepEqual(await printed([1, 1, 12, 1]), [7, 7, 80, 6], 'on a tie the earlier section keeps the point');
});

test('with no shares handed in, none is printed', async () => {
  const { default: Breakdown } = await load('/src/components/student/GradeSectionBreakdown.jsx');
  assert.doesNotMatch(renderToStaticMarkup(React.createElement(Breakdown, { sections: { warmup: { total: 1, attempted: 1, score: 100 } } })), /of this grade/);
});

test('for every mix of weights the shares add to 100 and nothing but the printed percent changes', async () => {
  const { sharesOfOneHundred } = await load('/src/components/student/GradeSectionBreakdown.jsx');
  let mixes = 0;
  for (let a = 0; a <= 12; a += 1) for (let b = 0; b <= 12; b += 1) for (let c = 0; c <= 12; c += 1) for (let d = 0; d <= 12; d += 1) {
    if (a + b + c + d === 0) continue;
    const before = Object.fromEntries([a, b, c, d].map((weight, index) => [ROLES[index], Object.freeze({ possibleWeight: weight / 2, earnedWeight: weight / 3, sharePercent: 0 })]));
    const after = sharesOfOneHundred(Object.freeze(before));
    let sum = 0;
    for (const role of ROLES) {
      sum += after[role].sharePercent;
      if (after[role].possibleWeight !== before[role].possibleWeight || after[role].earnedWeight !== before[role].earnedWeight || (before[role].possibleWeight === 0 && after[role].sharePercent !== 0)) assert.fail(`${[a, b, c, d]}: ${role} changed`);
    }
    if (sum !== 100) assert.fail(`${[a, b, c, d]}: ${sum}`);
    mixes += 1;
  }
  assert.equal(mixes, 13 ** 4 - 1);
});
