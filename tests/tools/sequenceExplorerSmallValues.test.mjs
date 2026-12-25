// The Sequence Explorer allowed 0.01 either way however small the term, so 0 was the 8th term of 1, 1/2, 1/4, ... (1/128).
import assert from 'node:assert/strict';
import test from 'node:test';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import grader from '../../functions/shared/serverGrading/tools/sequenceExplorer.mjs';
import { gradeWorkWithGrader } from '../../functions/shared/serverGrading/toolWorkGrading.mjs';
import { screenNumberText } from '../../functions/shared/toolMath/shared/toolMath.mjs';

const HALVES = { kind: 'geometric', first: 1, ratio: 0.5 };
const marksOf = (question, work) => Object.fromEntries(gradeWorkWithGrader({ grader, question: { type: 'sequenceExplorer', ...question }, work }).parts.map((part) => [part.id, part.isCorrect]));
const term = (sequence, targetN, typed) => marksOf({ mode: 'analyze', sequence, targetN }, { termAnswer: typed }).term;

test('a small term is right only near its own size, and never as 0', () => {
  for (const typed of ['1/128', '0.0078125', '0.0078', '0.008']) assert.equal(term(HALVES, 8, typed), true, typed);
  for (const typed of ['0', '0.01', '0.017', '-0.001']) assert.equal(term(HALVES, 8, typed), false, typed);
  assert.equal(term({ kind: 'geometric', first: 1, ratio: 0.1 }, 12, '0'), false, 'a product is not zero, however small');
  for (const [typed, right] of [['16', true], ['16.009', true], ['16.02', false], ['1/3', false]]) assert.equal(term({ kind: 'geometric', first: 1, ratio: 2 }, 5, typed), right, typed);
  for (const [typed, right] of [['1/3', true], ['0.33', true], ['0.35', false]]) assert.equal(term({ kind: 'geometric', first: 1, ratio: 1 / 3 }, 2, typed), right, typed);
  // 1/15 is the 2nd term of 1/5, 1/15, ...: 0.07 is exactly a twentieth off.
  for (const [typed, right] of [['0.07', true], ['0.0701', false], ['0.0634', true], ['0.0633', false]]) {
    assert.equal(term({ kind: 'geometric', first: 0.2, ratio: 1 / 3 }, 2, typed), right, typed);
    assert.equal(term({ kind: 'geometric', first: -0.2, ratio: 1 / 3 }, 2, `-${typed}`), right, `-${typed}`);
  }
});

test('a term that is zero still takes 0, also when a subtraction leaves a little', () => {
  assert.equal(term({ kind: 'arithmetic', first: 6, difference: -2 }, 4, '0'), true);
  assert.notEqual(0.3 + 3 * -0.1, 0);
  assert.equal(term({ kind: 'arithmetic', first: 0.3, difference: -0.1 }, 4, '0'), true);
  assert.equal(term({ kind: 'geometric', first: 5, ratio: 0 }, 3, '0'), true);
  assert.equal(marksOf({ mode: 'compare', left: HALVES, right: HALVES, compareN: 3 }, { relation: 'equal', difference: '0' }).difference, true);
});

test('the table, the missing term, the last term, the sum, the change and the first term read a small value the same way', () => {
  const tiny = { kind: 'geometric', first: 0.004, ratio: 0.5 };
  assert.equal(marksOf({ mode: 'missingTerm', sequence: tiny, missingIndex: 3 }, { termAnswer: '0' }).term, false);
  assert.equal(marksOf({ mode: 'missingTerm', sequence: tiny, missingIndex: 3 }, { termAnswer: '0.001' }).term, true);
  const sum = { mode: 'partialSum', sequence: tiny, sumN: 3 };
  assert.deepEqual(marksOf(sum, { lastTerm: '0', sumAnswer: '0' }), { 'last-term': false, sum: false });
  assert.deepEqual(marksOf(sum, { lastTerm: '0.001', sumAnswer: '0.007' }), { 'last-term': true, sum: true });
  const table = { mode: 'fullBridge', sequence: tiny, displayCount: 4, studentActions: ['buildSequenceTable'] };
  assert.equal(marksOf(table, { tableValues: ['0', '0', '0', '0'] }).table, false);
  assert.equal(marksOf(table, { tableValues: ['0.004', '0.002', '0.001', '0.0005'] }).table, true);
  const slow = { mode: 'analyze', sequence: { kind: 'arithmetic', first: 2, difference: 0.001 }, targetN: 3 };
  assert.equal(marksOf(slow, { changeAnswer: '0' }).change, false);
  assert.equal(marksOf(slow, { changeAnswer: '0.001' }).change, true);
  const rule = { mode: 'ruleBridge', sequence: { kind: 'geometric', first: 0.001, ratio: 2 } };
  assert.equal(marksOf(rule, { recursiveFirst: '0' })['recursive-first'], false);
  assert.equal(marksOf(rule, { recursiveFirst: '0.001' })['recursive-first'], true);
});

test('the tool prints small terms so that a copied one is right', async () => {
  assert.equal(screenNumberText(10 ** -7), '0.0000001');
  const server = await createServer({
    root: process.cwd(), configFile: false, appType: 'custom', logLevel: 'error',
    cacheDir: join(tmpdir(), 'mathmaster-vite-ssr'), server: { middlewareMode: true, hmr: false, ws: false },
  });
  try {
    const { default: Explorer } = await server.ssrLoadModule('/src/tools/sequenceExplorer/SequenceExplorer.jsx');
    const sequence = { kind: 'geometric', first: 1, ratio: 1 / 9 };
    const page = renderToStaticMarkup(React.createElement(Explorer, { questionData: { type: 'sequenceExplorer', mode: 'analyze', sequence, targetN: 7 } }));
    const cells = [...page.matchAll(/<td[^>]*>([^<]*)<\/td>/g)].map((match) => match[1]);
    assert.ok(cells.includes('0.0001524'), cells.join(' '));
    cells.filter((cell) => Number(cell) > 0 && Number(cell) < 0.1).forEach((cell) => {
      const n = [2, 3, 4, 5, 6, 7].find((at) => Math.abs(Number(cell) / (1 / 9) ** (at - 1) - 1) < 0.001);
      assert.ok(n, `${cell} is a term to four figures`);
      assert.equal(term(sequence, n, cell), true, cell);
    });
  } finally {
    await server.close();
  }
});
