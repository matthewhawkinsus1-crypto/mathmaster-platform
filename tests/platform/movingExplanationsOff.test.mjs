/*
 * MOVING EXPLANATIONS: SHIPPED ON, AND WHAT OFF STILL MEANS
 * (docs/plans/2026-12-22-moving-mini-explanations-design.md).
 *
 * One constant, functions/shared/learningDesignSwitches.mjs, which the build
 * reads through vite.config.js. Off, stood off here by name: a replay carries no
 * parts to move, and the player draws the still lines and nothing of the moving
 * picture, so the switch can be turned back. The "on" half is movingExplanations.test.mjs.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import { MOVING_EXPLANATIONS } from '../../functions/shared/learningDesignSwitches.mjs';
import { replayPlaneExample } from '../../src/platform/supports/workedExample/planeReplay.js';
import { replayStepAlgebra, stepAlgebraMovesFor } from '../../src/platform/supports/workedExample/stepAlgebraReplay.js';

const read = (file) => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');
// Off, by name, before anything is played: with no build here the code would read the shipped constant.
globalThis.__MOVING_EXPLANATIONS__ = false;
const equation = '5x + 3 = 2x - 9';
const replay = replayStepAlgebra({ equation, moves: stepAlgebraMovesFor(equation) });

test('the switch is on, and the build is given the same constant', async () => {
  assert.equal(MOVING_EXPLANATIONS, true);
  assert.match(read('vite.config.js'), /import \{ MOVING_EXPLANATIONS \} from '\.\/functions\/shared\/learningDesignSwitches\.mjs'/);
  const { default: config } = await import('../../vite.config.js');
  const built = await config({ command: 'build', mode: 'production' });
  assert.equal(built.define['globalThis.__MOVING_EXPLANATIONS__'], JSON.stringify(MOVING_EXPLANATIONS));
});

test('off, a replay carries nothing to move', () => {
  assert.equal(replay.ok, true);
  assert.deepEqual(replay.steps.filter((step) => 'stage' in step.board), []);
  const plane = replayPlaneExample({ type: 'graphing2', mode: 'slopeIntercept', line: { m: 2, b: -3 }, graphBounds: { xMin: -10, xMax: 10, yMin: -10, yMax: 10 } });
  assert.equal(plane.ok, true, plane.error);
  assert.deepEqual(plane.steps.filter((step) => 'stage' in step.board), []);
});

test('off, the player draws the still lines and none of the moving picture, even if handed the parts', async () => {
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent', define: { 'globalThis.__MOVING_EXPLANATIONS__': 'false' } });
  try {
    const { default: Player } = await server.ssrLoadModule('/src/platform/supports/workedExample/WorkedExamplePlayer.jsx');
    const step = { ...replay.steps[0], board: { ...replay.steps[0].board, stage: { kind: 'lines' } } };
    // The first slide is the problem; a step's own drawing is asked for by leaving the problem's move out.
    const html = renderToStaticMarkup(React.createElement(Player, {
      example: { source: 'family', format: 'replay', prompt: replay.prompt, steps: [step], answer: replay.answer },
      MathText: ({ children }) => React.createElement('span', null, children),
      SupportedTextActions: () => null,
    }));
    assert.match(html, /data-worked-example-player=""/);
    assert.doesNotMatch(html, /data-moving-/);
  } finally {
    await server.close();
  }
});
