// THE NUMBER LINE OPENS ON A PLAIN WINDOW, NOT ONE CENTRED ON THE ANSWER
// (Thanksgiving packet tool check, 2026-11-21: "Its own window is centred on
// the answer and can label every 2.5"; "On a phone the tick labels are very
// small").
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { deriveInitialViewport, plainNumberLineWindow, tickLabelLayout } from '../../src/tools/intervalNumberLine/intervalViewport.js';
import { intervalTickSteps, ticksFor } from '../../src/tools/intervalNumberLine/intervalTicks.js';
import { executableSource, region } from './helpers/sourceContract.mjs';

const ray = (min, max) => [{ min, max, minClosed: false, maxClosed: false }];

test('an answer on −10..10 opens on −10..10, labelled by ones, wherever the answer is', () => {
  [ray(3, null), ray(null, -7), ray(-2.5, 4), ray(10, null), ray(-10, 10)].forEach((expected) => {
    const window = deriveInitialViewport({}, expected);
    assert.deepEqual(window, { min: -10, max: 10, labelStep: 1 }, JSON.stringify(expected));
    assert.deepEqual(intervalTickSteps(window.max - window.min, null, window.labelStep), { major: 1, minor: 1 }, 'a label at every integer, no 2.5s');
  });
});

test('an answer off −10..10 gets a plain window from 0, or symmetric about it, never one centred on the answer', () => {
  assert.deepEqual(plainNumberLineWindow([15]), { min: 0, max: 20, labelStep: 1 });
  assert.deepEqual(plainNumberLineWindow([-12]), { min: -20, max: 0, labelStep: 1 });
  assert.deepEqual(plainNumberLineWindow([-15, 3]), { min: -20, max: 20, labelStep: 2 });
  assert.deepEqual(plainNumberLineWindow([200, 500]), { min: 0, max: 1000, labelStep: 50 });
  for (const value of [11, 25, 37, 420, -64, 999]) {
    const { min, max, labelStep } = plainNumberLineWindow([value]);
    assert.ok(min <= 0 && max >= 0, `${value}: the window shows 0`);
    assert.ok(value > min && value < max, `${value}: on the line`);
    assert.ok([1, 2, 5].some((factor) => Number.isInteger(Math.log10(labelStep / factor))), `${value}: labelled by ${labelStep}`);
    assert.equal((max - min) / labelStep, 20, `${value}: twenty labels`);
  }
});

test('an authored window is kept', () => {
  assert.deepEqual(deriveInitialViewport({ autoViewport: false, min: 0, max: 600, step: 60 }, ray(null, 420)), { min: 0, max: 600, labelStep: null });
  assert.deepEqual(intervalTickSteps(600, 60, null), { major: 60, minor: 60 }, 'with the ticks its step gives');
  assert.deepEqual(deriveInitialViewport({ min: -8, max: 8 }, ray(-3, null)), { min: -8, max: 8, labelStep: 1 }, 'the answer is on it: kept, by ones');
  assert.deepEqual(deriveInitialViewport({ autoViewport: false, min: -10, max: 10, step: 1 }, ray(-1, null)), { min: -10, max: 10, labelStep: 1 });
  assert.deepEqual(deriveInitialViewport({ min: -4, max: 4 }, [{ min: null, max: null }]), { min: -4, max: 4, labelStep: 1 }, 'all reals');
  assert.deepEqual(deriveInitialViewport({ min: -5, max: 5 }, ray(12, null)), { min: 0, max: 20, labelStep: 1 }, 'an authored window the answer is off: the plain window');
});

test('an authored snap step finer than the labels ticks between them', () => {
  assert.deepEqual(intervalTickSteps(20, 0.5, 1), { major: 1, minor: 0.5 });
  // A snap step the labels do not fall on keeps the step's own ticks.
  assert.deepEqual(intervalTickSteps(20, 2, 1), intervalTickSteps(20, 2));
});

test('tick labels are larger at phone width, every other one where twenty-one would touch', () => {
  assert.deepEqual(tickLabelLayout(1280, 21), { fontSize: 12, labelEvery: 1 });
  const phone = tickLabelLayout(390, 21);
  assert.ok(phone.fontSize >= 16, 'at least 16 viewBox units: about 10 px on a phone');
  assert.equal(phone.labelEvery, 2);
  assert.equal(tickLabelLayout(390, 11).labelEvery, 1);
});

test('the line opens on deriveInitialViewport, keeps a plain window when it grows, and draws its labels by tickLabelLayout', () => {
  const code = executableSource(readFileSync(new URL('../../src/tools/intervalNumberLine/IntervalNumberLine.jsx', import.meta.url), 'utf8'));
  assert.match(code, /useState\(initialViewport\)/);
  assert.match(code, /deriveInitialViewport\(questionData, expected\)/);
  assert.match(code, /intervalTickSteps\(span, [^\n]*viewport\.labelStep\)/);
  const grow = region(code, 'const ensureVisible = (value) =>', 'const chooseEndpointMode', 'growing the window');
  assert.match(grow, /plainNumberLineWindow\(\[current\.min, current\.max, value\]\)/);
  assert.doesNotMatch(code, /const deriveInitialViewport/, 'one window rule, in intervalViewport.js');
  assert.match(code, /const tickLabels = tickLabelLayout\(viewportWidth, majorTicks\.length\)/);
  assert.match(code, /fontSize=\{tickLabels\.fontSize\}/);
});

test('every plain window is labelled to both of its ends (no tick cap cuts the line short)', () => {
  for (const values of [[0], [3], [-15, 3], [15], [-12], [200, 500], [0.4], [1000, 1050]]) {
    const { min, max, labelStep } = plainNumberLineWindow(values);
    const { major, minor } = intervalTickSteps(max - min, null, labelStep);
    const labelled = ticksFor(min, max, major);
    assert.equal(labelled[0], min, `${values}: labelled from ${min}`);
    assert.equal(labelled.at(-1), max, `${values}: labelled to ${max}, got ${labelled.at(-1)}`);
    assert.equal(ticksFor(min, max, minor).at(-1), max, `${values}: ticked to ${max}`);
  }
  // The component uses the same list with no smaller cap of its own.
  const source = readFileSync(new URL('../../src/tools/intervalNumberLine/IntervalNumberLine.jsx', import.meta.url), 'utf8');
  assert.match(source, /const majorTicks = useMemo\(\(\) => ticksFor\(min, max, majorStep\)/);
  assert.match(source, /ticksFor\(min, max, minorStep\)\.filter/);
  assert.doesNotMatch(source, /const ticksFor = /, 'one tick list, in intervalTicks.js');
});
