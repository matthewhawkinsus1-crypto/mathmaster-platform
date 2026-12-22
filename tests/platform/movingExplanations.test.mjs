/*
 * MOVING EXPLANATIONS, SWITCHED ON: AN EQUATION'S STEPS
 * (docs/plans/2026-12-22-moving-mini-explanations-design.md, section 4).
 *
 * The build constant is set before anything is imported, as a build with the
 * switch on has it. What is held: the picture is the engine's own move and
 * ends on the line the still board ends on; it depends only on the step and
 * the beat; a step is short and stops; the words are in the page whole, once;
 * and it asks a device for less motion before it moves. That it plays, pauses
 * and stops in a browser is tests/browser/stepAlgebraReplayMoving.mjs.
 */
globalThis.__MOVING_EXPLANATIONS__ = true;

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import { splitAdditiveTerms } from '../../functions/shared/algebra/algebraAstEngine.mjs';
import { executableSource, region } from './helpers/sourceContract.mjs';
import { beatDelay, beatsOf, lastBeatOf, pictureAt, stepDuration } from '../../src/platform/supports/workedExample/movingPlan.js';

const { replayStepAlgebra, stepAlgebraMovesFor } = await import('../../src/platform/supports/workedExample/stepAlgebraReplay.js');
const { exampleSlides } = await import('../../src/platform/supports/workedExample/exampleSlides.js');
const read = (file) => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');
const played = (equation, moves = stepAlgebraMovesFor(equation)) => {
  const replay = replayStepAlgebra({ equation, moves });
  assert.equal(replay.ok, true, replay.error);
  return replay;
};
const stagesOf = (replay) => replay.steps.map((step) => step.board.stage);
const bare = (latex) => latex.replace(/[\s{}]/g, '');

test('subtracting lands the same tile on both sides and strikes out only the pair that cancels', () => {
  const [collect, numbers, divide, check] = stagesOf(played('5x + 3 = 2x - 9'));
  assert.equal(bare(collect.tile), '-2x');
  assert.deepEqual(collect.sides.map((side) => side.terms.map((term) => [bare(term.latex), term.gone])), [[['5x', false], ['+3', false]], [['2x', true], ['-9', false]]]);
  assert.deepEqual(collect.sides.map((side) => side.tileGone), [false, true]);
  assert.deepEqual(collect.after.map(bare), ['3x+3', '-9']);
  assert.deepEqual(numbers.sides.map((side) => side.terms.map((term) => term.gone)), [[false, true], [false]]);
  assert.equal(divide.operation, 'divide');
  assert.equal(bare(divide.tile), '3');
  assert.ok(divide.sides.every((side) => !side.tileGone && side.terms.every((term) => !term.gone)), 'dividing strikes nothing out');
  assert.deepEqual(check, { kind: 'lines' });
});

test('adding, and an operand that is itself negative, land with the right sign', () => {
  const [add] = stagesOf(played('x - 4 = 9'));
  assert.equal(bare(add.tile), '+4');
  assert.deepEqual(add.sides[0].terms.map((term) => term.gone), [false, true]);
  // Subtracting -4 lands "+ 4": the tile says what happens to the side.
  const [negative] = stagesOf(played('x - 4 = 9', [{ op: 'subtract', operand: '-4' }]));
  assert.equal(bare(negative.tile), '+4');
  assert.equal(negative.sides[0].tileGone, true);
  const [multiply] = stagesOf(played('x/3 = 5', [{ op: 'multiply', operand: 3 }]));
  assert.equal(bare(multiply.tile), '\\times3');
});

test('for every equation, the picture starts and ends on the still board\'s own lines', () => {
  for (const equation of ['5x + 3 = 2x - 9', 'x - 4 = 9', '-x + 2 = 7', '7 = 3x + 1', '4x = 12', '2x + 8 = -3x - 7', '6 - 2x = 10']) {
    for (const { board } of played(equation).steps) {
      if (board.kind === 'check') continue;
      const [left, right] = board.before.split('=').map(bare);
      assert.deepEqual(board.stage.sides.map((side) => bare(side.terms.map((term) => term.latex).join(''))), [left, right], `${equation}: ${board.label}`);
      assert.equal(bare(board.stage.after.join('=')), bare(board.after), `${equation}: ${board.label}`);
      // A tile is struck exactly where a term is, one for one.
      for (const side of board.stage.sides) assert.equal(side.terms.filter((term) => term.gone).length, side.tileGone ? 1 : 0);
    }
  }
});

test('the parts are the engine\'s terms, not a reading of the drawn line', () => {
  const [{ board }] = played('5x + 3 = 2x - 9').steps;
  assert.deepEqual(board.stage.sides[0].terms.map((term) => term.latex), splitAdditiveTerms('5x + 3').map((term) => term.latex));
});

test('a step is at most four seconds, starts from its first line and ends finished', () => {
  const stages = ['5x + 3 = 2x - 9', '4x = 12', '6 - 2x = 10'].flatMap((equation) => stagesOf(played(equation)));
  for (const stage of stages) {
    assert.ok(stepDuration(stage) <= 4000, `${stepDuration(stage)} ms`);
    assert.ok(stepDuration(stage, true) > stepDuration(stage), 'slower is slower');
    assert.deepEqual(pictureAt(stage, 0), { landed: false, struck: false, result: false });
    const done = pictureAt(stage, lastBeatOf(stage));
    assert.equal(done.landed && done.result, true);
    assert.equal(done.struck, (stage.sides || []).some((side) => side.tileGone));
    // Nothing that has arrived leaves again.
    beatsOf(stage).forEach((_, beat) => {
      const [now, next] = [pictureAt(stage, beat), pictureAt(stage, beat + 1)];
      for (const part of Object.keys(now)) assert.ok(!now[part] || next[part], part);
      assert.ok(beatDelay(beat) > 0);
    });
  }
  assert.equal(lastBeatOf(null), 0);
  assert.equal(stepDuration(null), 0);
});

test('drawn: the picture is decoration, and the step\'s sentence is in the page once, from the first beat', async () => {
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  try {
    const { MovingBoard, MovingControls, MovingPlay } = await server.ssrLoadModule('/src/platform/supports/workedExample/MovingBoard.jsx');
    const MathText = ({ children }) => React.createElement('span', null, children);
    const replay = played('5x + 3 = 2x - 9');
    const slides = exampleSlides({ source: 'family', format: 'replay', ...replay });
    const moving = { beat: 0, last: 3, noMotion: false, deviceStill: false, slow: false, still: false, playing: false, asking: false, moving: true, at: 1, stage: slides[1].board.stage };
    const board = (props) => renderToStaticMarkup(React.createElement(MovingBoard, { MathText, slide: slides[1], moving: { ...moving, ...props } }));
    for (const beat of [0, 1, 2, 3]) {
      const html = board({ beat });
      const spoken = html.replace(/<div aria-hidden="true" data-moving-stage=""[\s\S]*?(?=<p aria-hidden="true" data-moving-words)/, '').replace(/<p aria-hidden="true"[\s\S]*?<\/p>/, '');
      assert.match(spoken, /3x\+3 = -9/, `beat ${beat}: the result is said from the start`);
      assert.equal(spoken.match(/on both sides/g).length, 1, `beat ${beat}: said once`);
      assert.match(html, /<div aria-hidden="true" data-moving-stage=""/, `beat ${beat}: the picture is not read out`);
      // Every line is in the page from the first beat, so nothing below it jumps.
      assert.match(html, /data-moving-line="after"/);
    }
    assert.match(board({ beat: 0 }), /data-moving-tile="waiting"/);
    assert.match(board({ beat: 1 }), /data-moving-tile="landed"/);
    assert.doesNotMatch(board({ beat: 1 }), /data-moving-strike="on"/);
    assert.equal(board({ beat: 2 }).match(/data-moving-strike="on"/g).length, 2, 'the term and the tile that cancels it');
    // Less motion: the finished step, with nothing that eases.
    const still = board({ beat: 3, noMotion: true });
    assert.doesNotMatch(still, /transition:(?!none)/);
    const controls = (props, hideWhys = false) => renderToStaticMarkup(React.createElement(MovingControls, { MathText, moving: { ...moving, ...props }, slides, hideWhys, buttonStyle: {} }));
    const play = (props) => renderToStaticMarkup(React.createElement(MovingPlay, { moving: { ...moving, ...props }, slides, buttonStyle: {} }));
    assert.match(play({}), /data-moving-play="pause"[^>]*>Pause</);
    assert.match(play({ beat: 3, moving: false }), /data-moving-play="play"[^>]*>Play</);
    assert.equal(play({ deviceStill: true, noMotion: true }), '', 'nothing to play where nothing moves');
    assert.doesNotMatch(controls({ deviceStill: true, noMotion: true }), /data-moving-again|data-moving-still/);
    assert.match(controls({ still: true, noMotion: true }), /data-moving-still=""[^>]*checked/, 'and it can be turned back on');
    assert.match(controls({}), /The steps in words/);
    const why = replay.steps[0].why;
    assert.ok(controls({}).includes(why));
    assert.ok(!controls({}, true).includes(why), 'the reasons wait while "Why this step?" is still to be asked');
  } finally {
    await server.close();
  }
});

test('on the plane, each step moves what it adds and nothing else, and its parts are the replay\'s own', async () => {
  const { replayPlaneExample } = await import('../../src/platform/supports/workedExample/planeReplay.js');
  const replay = replayPlaneExample({ type: 'graphing2', mode: 'slopeIntercept', line: { m: 2, b: -3 }, graphBounds: { xMin: -10, xMax: 10, yMin: -10, yMax: 10 } });
  assert.equal(replay.ok, true, replay.error);
  const stages = replay.steps.map((step) => step.board.stage);
  assert.deepEqual(stages.map((stage) => stage.parts), [['points'], ['arrow0', 'arrow1', 'points'], ['lines'], []]);
  // The second step's new point is the second point; the first was there already.
  assert.deepEqual(stages[1].points, [1]);
  assert.equal(replay.steps[1].board.plane.points.length, 2);
  assert.deepEqual(beatsOf(stages[1]), ['start', 'arrow0', 'arrow1', 'points'], 'the rise, the run, then the point');
  assert.equal(lastBeatOf(stages[3]), 0, 'the check adds nothing, so it does not move');
  for (const stage of stages) {
    assert.ok(stepDuration(stage) <= 4000, `${stepDuration(stage)} ms`);
    assert.deepEqual(pictureAt(stage, lastBeatOf(stage)).shown, beatsOf(stage));
    assert.deepEqual(pictureAt(stage, 0).shown, ['start']);
  }
});

test('nothing repeats, one timer at a time, and the player asks the build before it draws any of it', () => {
  const board = executableSource(read('src/platform/supports/workedExample/MovingBoard.jsx'));
  assert.doesNotMatch(board, /setInterval|requestAnimationFrame|infinite/);
  assert.match(board, /prefers-reduced-motion: reduce/);
  const effect = region(board, 'export function MovingPlay', 'const press', 'the timer');
  assert.equal(effect.match(/setTimeout\(/g).length, effect.match(/clearTimeout\(/g).length);
  // It is in the player's own chunk and shares no module with the question's.
  assert.deepEqual([...board.matchAll(/from '([^']+)'/g)].map((match) => match[1]), ['react', './movingPlan.js']);
  assert.doesNotMatch(read('src/platform/supports/workedExample/movingPlan.js'), /^import /m);
  const player = executableSource(read('src/platform/supports/workedExample/WorkedExamplePlayer.jsx'));
  for (const name of ['<MovingBoard ', '<MovingControls\n', '<MovingPlay ']) {
    assert.equal(player.split(name).length, 2, name);
    assert.match(player.slice(0, player.indexOf(name)).slice(-120), /globalThis\.__MOVING_EXPLANATIONS__ && /);
  }
});
