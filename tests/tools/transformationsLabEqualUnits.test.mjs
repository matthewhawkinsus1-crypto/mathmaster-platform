/*
 * ONE UNIT IS THE SAME LENGTH BOTH WAYS IN THE TRANSFORMATIONS LAB.
 *
 * The lab's graph drew a unit up at 54% of a unit across on its usual window,
 * so y = |x| was not at 45 degrees. These tests draw the lab itself, in every
 * mode, and measure the drawing.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createServer } from 'vite';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { resolveTransformationsQuestion } from '../../functions/shared/toolMath/transformations/transformationsMath.mjs';
import { ACTION_BAR_HEIGHT_VAR, STICKY_TASK_HEIGHT_VAR } from '../../src/platform/layout/stickyHeightRef.js';
import { equalUnitBox, planeFrameStyle } from '../../src/tools/transformations/labPlaneShape.js';

const EIGHT = { xMin: -8, xMax: 8, yMin: -8, yMax: 8 };
const QUESTIONS = {
  match: { mode: 'match', family: 'absolute', target: { a: 1, h: 2, k: -1 } },
  'match, an authored window': { mode: 'match', family: 'absolute', target: { a: 1, h: 2, k: -1 }, graphBounds: EIGHT },
  'match, a wide window': { mode: 'match', family: 'linear', target: { a: 1, h: 2, k: -1 }, graphBounds: { xMin: -10, xMax: 10, yMin: -4, yMax: 6 } },
  identify: { mode: 'identify', family: 'quadratic', function: { a: 1, h: 2, k: -1 } },
  pointMap: { mode: 'pointMap', family: 'quadratic', function: { a: 2, h: 1, k: -3 }, parentPoint: [2, 4] },
  plotTransform: { mode: 'plotTransform', family: 'absolute', function: { a: 1, h: 2, k: 1 }, sourcePoints: [[-2, 2], [0, 0], [2, 2]] },
  describe: { mode: 'describe', family: 'quadratic', function: { a: -1, h: 2, k: 1 } },
  anchor: { mode: 'anchor', family: 'absolute', function: { a: 1, h: -2, k: 3 } },
};

const drawLabs = async (questions) => {
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  try {
    const Lab = (await server.ssrLoadModule('/src/tools/transformations/TransformationsLab.jsx')).default;
    return Object.fromEntries(Object.entries(questions).map(([name, questionData]) => {
      const html = renderToStaticMarkup(React.createElement(Lab, { questionData }));
      const at = html.indexOf('data-mm-plane-part="paper"');
      const paper = html.slice(html.lastIndexOf('<rect', at), at);
      const size = (key) => Number(paper.match(new RegExp(` ${key}="([\\d.]+)"`))[1]);
      const [width, height] = html.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"[^>]*data-mm-plane=""/).slice(1).map(Number);
      const { xMin, xMax, yMin, yMax } = resolveTransformationsQuestion(questionData).graphBounds;
      return [name, { width, height, html, across: size('width') / (xMax - xMin), up: size('height') / (yMax - yMin) }];
    }));
  } finally {
    await server.close();
  }
};

test('in every mode a unit up is as long as a unit across, in a drawing no bigger than the plane\'s own box', async () => {
  for (const [name, { width, height, html, across, up }] of Object.entries(await drawLabs(QUESTIONS))) {
    assert.ok(Math.abs(up / across - 1) < 0.01, `${name}: up ${up.toFixed(2)}, across ${across.toFixed(2)}`);
    assert.ok(width <= 560 && height <= 380 && (width === 560 || height === 380), `${name}: ${width} by ${height} fills the 560 by 380 box one way`);
    const { maxWidth } = planeFrameStyle({ width, height });
    assert.ok(html.includes(`max-width:${maxWidth}`), `${name}: its height is limited`);
  }
});

test('a window whose axes measure different things is drawn as it was', async () => {
  const tall = { mode: 'match', family: 'exponential', target: { a: 1, h: 0, k: 2, base: 2 }, graphBounds: { xMin: -5, xMax: 5, yMin: -10, yMax: 100 } };
  const flat = { ...tall, family: 'root', graphBounds: { xMin: 0, xMax: 100, yMin: -2, yMax: 10 } };
  for (const [name, { width, height, html }] of Object.entries(await drawLabs({ tall, flat }))) {
    assert.deepEqual([width, height], [560, 380], name);
    assert.doesNotMatch(html, /max-width:calc/, name);
  }
  for (const window of [undefined, {}, { xMin: 1, xMax: 1, yMin: 0, yMax: 1 }, { xMin: 'a', xMax: 2, yMin: 0, yMax: 1 }]) assert.equal(equalUnitBox(window), null);
});

// The frame's own calc, read as the browser reads it where nothing has measured the bars.
const tallest = (windowHeight, box) => {
  const sum = planeFrameStyle(box).maxWidth
    .replace(/var\(--[\w-]+, (\d+)px\)/g, '$1').replace(/100dvh/g, windowHeight).replace(/(\d)px/g, '$1')
    .replace('calc', '').replace(/\b(min|max)\b/g, 'Math.$1');
  return Math.round(new Function(`return ${sum};`)() / (box.width / box.height));
};

test('the graph fits between the bars, with room for the boxes where there is any', () => {
  const box = equalUnitBox({ xMin: -7, xMax: 7, yMin: -7, yMax: 9 });
  assert.deepEqual(box, { width: 343, height: 380 });
  assert.equal(planeFrameStyle(box).maxWidth.match(/var\(--/g).length, 6, 'the three bars, in both places');
  // Nothing measured: the 240px every plane leaves.
  assert.equal(tallest(768, box), 768 - 240 - 140);
  assert.equal(tallest(633, box), 340);
  assert.equal(tallest(390, box), 240, 'a phone held sideways');
  assert.equal(tallest(1080, box), 700, 'a large screen');
});

// A misspelt name reads its fallback for ever, and nothing else here would notice.
test('the bars it reads are the ones the app publishes', () => {
  const read = [...planeFrameStyle({ width: 343, height: 380 }).maxWidth.matchAll(/var\((--[\w-]+)/g)].map((match) => match[1]);
  const TASK_TOP = '--mm-sticky-task-top';
  assert.match(readFileSync(new URL('../../src/App.css', import.meta.url), 'utf8'), new RegExp(`^\\s*${TASK_TOP}: `, 'm'), 'App.css sets where the pinned task starts');
  assert.deepEqual([...new Set(read)].sort(), [TASK_TOP, STICKY_TASK_HEIGHT_VAR, ACTION_BAR_HEIGHT_VAR].sort());
});
