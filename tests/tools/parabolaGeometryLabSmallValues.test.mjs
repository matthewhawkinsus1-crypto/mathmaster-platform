// The parabola lab allowed 0.01 (0.02 for a distance) either way however small the value, so 0 was right for a focus at y = 0.008.
import assert from 'node:assert/strict';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import grader from '../../functions/shared/serverGrading/tools/parabolaGeometryLab.mjs';
import { gradeWorkWithGrader } from '../../functions/shared/serverGrading/toolWorkGrading.mjs';
import { buildParabolaGeometryLabReview } from '../../src/tools/shared/reviews/parabolaGeometryLabReview.js';

const marks = (question, work) => Object.fromEntries(gradeWorkWithGrader({ grader, question: { type: 'parabolaGeometryLab', ...question }, work }).parts.map((part) => [part.id, part.isCorrect]));

test('a small feature is right within a twentieth of it, and never as 0', () => {
  for (const p of [0.008, -0.008]) {
    const minus = p < 0 ? '-' : '';
    const other = p < 0 ? '' : '-';
    const question = { mode: 'features', h: 0, k: 0, p };
    for (const typed of ['0.008', '0.0084', '0.0076']) {
      assert.deepEqual(marks(question, { focusX: '0', focusY: minus + typed, directrix: other + typed, latus: '0.032' }), { 'focus-x': true, 'focus-y': true, directrix: true, 'latus-rectum': true }, typed);
    }
    for (const typed of ['0', '0.0085', '0.01']) {
      assert.deepEqual(marks(question, { focusX: '0', focusY: minus + typed, directrix: other + typed, latus: '0.04' }), { 'focus-x': true, 'focus-y': false, directrix: false, 'latus-rectum': false }, typed);
    }
  }
});

test('the vertex, p, 4p and the two distances read a small value the same way', () => {
  const geometry = { mode: 'fromGeometry', focus: [0.004, 0.012], directrix: { kind: 'horizontal', value: -0.004 } };
  assert.deepEqual(marks(geometry, { h: '0.004', k: '0.004', p: '1/125' }), { h: true, k: true, p: true });
  assert.deepEqual(marks(geometry, { h: '0', k: '0', p: '0' }), { h: false, k: false, p: false });
  assert.equal(marks({ mode: 'equation', h: 0, k: 0, p: 0.002 }, { coefficient: '0', opening: 'up' }).coefficient, false);
  assert.equal(marks({ mode: 'equation', h: 0, k: 0, p: 0.002 }, { coefficient: '0.008', opening: 'up' }).coefficient, true);
  const near = { mode: 'equidistance', h: 0, k: 0, p: 0.01, point: [0, 0] };
  assert.deepEqual(marks(near, { focusDistance: '0.01', directrixDistance: '0.01', onCurve: 'yes' }), { 'focus-distance': true, 'directrix-distance': true, 'on-parabola': true });
  assert.deepEqual(marks(near, { focusDistance: '0', directrixDistance: '0.02', onCurve: 'yes' }), { 'focus-distance': false, 'directrix-distance': false, 'on-parabola': true });
});

test('a value that is zero still takes 0, and larger values are read as before', () => {
  assert.equal(marks({ mode: 'fromGeometry', focus: [0, 1], directrix: { kind: 'horizontal', value: -1 } }, { h: '0.005', k: '0', p: '1' }).h, true);
  const third = { mode: 'features', h: 1 / 3, k: 0, p: 1 };
  for (const [typed, right] of [['0.33', true], ['0.34', true], ['0.32', false]]) assert.equal(marks(third, { focusX: typed, focusY: '1', directrix: '-1', latus: '4' })['focus-x'], right, typed);
  const far = { mode: 'equidistance', h: 0, k: 0, p: 1, point: [1, 1] };
  for (const [typed, right] of [['1.018', true], ['1.03', false]]) assert.equal(marks(far, { focusDistance: typed, directrixDistance: '2', onCurve: 'no' })['focus-distance'], right, typed);
});

test('the worked solution never rounds a small distance to one marked wrong', () => {
  // P = (0.003, 0.002) from F = (0, 0.001): the root of 0.00001, 0.0032 and not 0.
  const question = { type: 'parabolaGeometryLab', mode: 'equidistance', h: 0, k: 0, p: 0.001, point: [0.003, 0.002] };
  const review = buildParabolaGeometryLabReview(question);
  assert.ok(review);
  const stated = review.items[0].value.split('≈').at(-1).trim();
  assert.equal(marks(question, { focusDistance: stated, directrixDistance: '0.003', onCurve: 'no' })['focus-distance'], true, stated);
});

test('the screen prints a small value so that a copy of it is marked right', async () => {
  const server = await createServer({
    root: process.cwd(), configFile: false, appType: 'custom', logLevel: 'error',
    cacheDir: join(tmpdir(), 'mathmaster-vite-ssr'), server: { middlewareMode: true, hmr: false, ws: false },
  });
  try {
    const { default: Lab } = await server.ssrLoadModule('/src/tools/parabolaGeometry/ParabolaGeometryLab.jsx');
    const page = (question) => renderToStaticMarkup(React.createElement(Lab, { questionData: { type: 'parabolaGeometryLab', ...question } })).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ');
    assert.match(page({ mode: 'equidistance', h: 0, k: 0, p: 2, point: [0.0032, 1.28] }), /P = \(0\.0032, 1\.28\)/);
    assert.match(page({ mode: 'equidistance', h: 0, k: 0, p: 2, point: [1.234, 0.5] }), /P = \(1\.23, 0\.5\)/);
  } finally {
    await server.close();
  }
});

test('the worked solution says the point the screen shows', () => {
  const note = (point) => buildParabolaGeometryLabReview({ type: 'parabolaGeometryLab', mode: 'equidistance', h: 0, k: 0, p: 2, point }).note;
  assert.equal(note([0.0032, 1.28]), null, 'the screen shows this point exactly');
  assert.match(note([1 / 64, 1]), /The lab shows P rounded, as \(0\.01563, 1\)/);
  assert.match(note([1.234, 0.5]), /The lab shows P rounded to two decimal places, as \(1\.23, 0\.5\)/);
});
