// The inverse and composition lab allowed 0.02 either way however small the value, so 0 was right for f(g(1)) = 0.008.
import assert from 'node:assert/strict';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import grader from '../../functions/shared/serverGrading/tools/inverseCompositionLab.mjs';
import { gradeWorkWithGrader } from '../../functions/shared/serverGrading/toolWorkGrading.mjs';
import { buildInverseCompositionLabReview } from '../../src/tools/shared/reviews/inverseCompositionLabReview.js';

const marks = (question, work) => Object.fromEntries(gradeWorkWithGrader({ grader, question: { type: 'inverseCompositionLab', ...question }, work }).parts.map((part) => [part.id, part.isCorrect]));

const line = (a, k = 0) => ({ type: 'linear', a, h: 0, k });
const LAB = { mode: 'composition', f: line(0.008), g: line(1), x: 1 };
const fog = (question, typed) => marks(question, { x: '1', fogAnswer: typed, gofAnswer: typed }).fog;

test('a small composed value is right within a twentieth of it, and never as 0', () => {
  for (const typed of ['0.008', '1/125', '0.0084', '0.0076']) assert.equal(fog(LAB, typed), true, typed);
  for (const typed of ['0', '0.02', '0.01', '0.0085']) assert.equal(fog(LAB, typed), false, typed);
  const minus = { ...LAB, f: line(-0.008) };
  assert.equal(fog(minus, '-0.0084'), true);
  assert.equal(fog(minus, '0'), false);
  assert.equal(marks(LAB, { x: '1', fogAnswer: '0.008', gofAnswer: '0' }).gof, false);
});

test('the inverse box reads a small value the same way', () => {
  const inverse = { mode: 'inverse', f: line(2), g: line(1), x: 0.008 };
  assert.equal(marks(inverse, { x: '0.008', inverseAnswer: '0.008', restrictionChoice: 'none' }).inverse, true);
  assert.equal(marks(inverse, { x: '0.008', inverseAnswer: '0', restrictionChoice: 'none' }).inverse, false);
});

test('a value that is zero still takes 0, and from 0.4 up nothing changes', () => {
  assert.equal(fog({ ...LAB, f: line(1, -1) }, '0'), true);
  assert.equal(fog({ ...LAB, f: line(1, -1) }, '0.015'), true);
  for (const [typed, right] of [['0.519', true], ['0.481', true], ['0.53', false]]) assert.equal(fog({ ...LAB, f: line(0.5) }, typed), right, typed);
});

test('a worked solution never states a small value that is marked wrong', () => {
  let stated = 0;
  for (let x = -12; x <= -1; x += 1) {
    const question = { type: 'inverseCompositionLab', mode: 'composition', f: { type: 'exponential', a: 1, h: 0, k: 0, base: 3 }, g: line(1), x };
    const review = buildInverseCompositionLabReview(question);
    // 3^-9 is 0 to three places: no worked solution, rather than a wrong one.
    if (!review) continue;
    stated += 1;
    const typed = String(review.items[0].value).split('≈').at(-1).trim();
    assert.equal(marks(question, { x: String(x), fogAnswer: typed, gofAnswer: typed }).fog, true, `3^${x}: ${typed}`);
  }
  assert.ok(stated >= 3, String(stated));
});

test('the screen prints a small value so that a copy of it is marked right', async () => {
  const server = await createServer({
    root: process.cwd(), configFile: false, appType: 'custom', logLevel: 'error',
    cacheDir: join(tmpdir(), 'mathmaster-vite-ssr'), server: { middlewareMode: true, hmr: false, ws: false },
  });
  try {
    const { default: Lab } = await server.ssrLoadModule('/src/tools/inverseComposition/InverseCompositionLab.jsx');
    const page = (question) => renderToStaticMarkup(React.createElement(Lab, { questionData: { type: 'inverseCompositionLab', ...question } })).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ');
    for (const [value, printed] of [[0.00137, '0.00137'], [1 / 730, '0.00137'], [0.0004, '0.0004'], [1 / 3, '0.333'], [2, '2']]) {
      const question = { mode: 'composition', f: line(value), g: line(1), x: 1 };
      // f(1) in its own box, and again on the way to g(f(1)), at two places.
      const text = page(question);
      assert.equal(text.match(/ f\(x\) (-?[\d.]+)/)?.[1], printed, String(value));
      const between = text.match(/→ f → (-?[\d.]+) → g →/)?.[1];
      for (const copied of [printed, between]) assert.equal(marks(question, { x: '1', fogAnswer: '1', gofAnswer: copied }).gof, true, `${value}: ${copied}`);
    }
  } finally {
    await server.close();
  }
});

test('the worked solution names the inverse box as the screen does', () => {
  // 25^-2 is 0.0016, which three places make 0.002.
  const label = (base) => buildInverseCompositionLabReview({ type: 'inverseCompositionLab', mode: 'inverse', f: { type: 'exponential', a: 1, h: 0, k: 0, base }, x: -2 }).items[0].label;
  assert.equal(label(25), 'f⁻¹(0.0016)');
  assert.equal(label(3), 'f⁻¹(0.111)');
});
