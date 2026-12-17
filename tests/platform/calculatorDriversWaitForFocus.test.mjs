/*
 * THE CALCULATOR DRIVERS WAIT FOR THE FOCUS BEFORE THEY TYPE INTO A NEW ROW.
 *
 * The graphing calculator moves the focus into a row it has just added (Enter,
 * the Add menu) or opened on the next animation frame (GraphingCalculatorPanel.jsx,
 * `focusLine`). Keys typed before that frame go to the row that was left (or,
 * opening, nowhere), and a slow runner is exactly where the frame comes late.
 * main dc69e97c5 dropped a typed `y` that way (`'≥-x+4' !== 'y≥-x+4'`). A driver
 * proves it waited by waiting for the new row to be the active element.
 *
 * Shown by running the drivers with every animation frame held back 120 ms
 * (graphingCalculatorDesmos.mjs, assignmentGraphingCalculator.mjs): red with
 * these waits taken out, green with them. This test keeps the waits from being
 * taken out again, by reading the drivers.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { region } from './helpers/sourceContract.mjs';

const read = (name) => readFileSync(new URL(`../browser/${name}`, import.meta.url), 'utf8');
const desmos = read('graphingCalculatorDesmos.mjs');
const assigned = read('assignmentGraphingCalculator.mjs');

// The one phase that types at once on purpose: it holds every animation frame back 250 ms to prove the
// product gives the new row the focus when it is drawn (GraphingCalculatorPanel.jsx), so the drivers need
// not wait. It is cut out below, and the test after this one checks it really does hold the frames back.
const LATE_FRAME_PHASE = /\/\/ THE FOCUS GOES TO A NEW ROW WHEN IT IS DRAWN[\s\S]*?(?=await browser\.close\(\);)/;
const withoutLateFramePhase = (source) => source.replace(LATE_FRAME_PHASE, '');
const code = (source) => withoutLateFramePhase(source).split('\n').map((line) => line.replace(/^\s*\/\/.*$/, '')).filter((line) => line.trim());

test('no driver presses Enter and types at once: the new row must have the focus first', () => {
  for (const [name, source] of [['graphingCalculatorDesmos.mjs', desmos], ['assignmentGraphingCalculator.mjs', assigned]]) {
    const lines = code(source);
    lines.forEach((line, index) => {
      if (/keyboard\.press\('Enter'\);\s*$/.test(line) && /keyboard\.type\(/.test(lines[index + 1] || '')) {
        assert.fail(`${name}: "${line.trim()}" is followed at once by "${lines[index + 1].trim()}"`);
      }
    });
  }
});

test('adding a line waits for the NEW row to have the focus, not for some row to have it', () => {
  const add = region(desmos, 'const add = async (page, what) => {', '\nconst cell = ', 'add');
  assert.match(add, /const rows = await page\.locator\('\[data-graphing-line\]'\)\.count\(\);/);
  assert.match(add, /getAttribute\('data-graphing-line'\) === String\(next\)/);
  assert.match(add, /rows \+ 1/);
});

test('the twenty-line loop and the Enter after a typed inequality wait for the next row', () => {
  assert.match(desmos, /await page\.keyboard\.press\('Enter'\);\s*\/\/[^\n]*\n\s*await page\.waitForFunction\(\(\) => document\.activeElement\?\.getAttribute\('aria-label'\) === 'Line 4'\);\s*await page\.keyboard\.type\('y>=-x\+4'\);/);
  assert.match(desmos, /await page\.keyboard\.press\('Enter'\);\s*\/\/[^\n]*\n\s*await page\.waitForFunction\(\(next\) => document\.activeElement\?\.getAttribute\('aria-label'\) === `Line \$\{next\}`, n \+ 1\);/);
});

test('every place the assignment driver opens the panel and types waits for Line 1 to have the focus', () => {
  const lines = code(assigned);
  lines.forEach((line, index) => {
    if (/keyboard\.type\(/.test(line) && /PANEL\)\.waitFor\(\);\s*$/.test(lines[index - 1] || '')) {
      assert.fail(`assignmentGraphingCalculator.mjs: "${line.trim()}" follows the panel opening with no wait for the focus`);
    }
  });
});

test('the focus read after Remove line waits a frame first (the list hands the focus on at the next frame)', () => {
  assert.match(desmos, /await page\.locator\('\[data-graphing-line\]'\)\.count\(\), 2\);\s*\/\/[^\n]*\n\s*await settle\(page\);\s*assert\.equal\(await page\.evaluate\(\(\) => document\.activeElement\?\.getAttribute\('aria-label'\)\), 'Line 2', `\$\{at\}: focus stays in the list`\);/);
});

test('the phase that types at once does so only with every animation frame held back', () => {
  const phase = desmos.match(LATE_FRAME_PHASE)?.[0] || '';
  assert.ok(phase, 'the late-frame phase is in the driver');
  assert.match(phase, /context\.addInitScript\(\(delay\) => \{[\s\S]*window\.requestAnimationFrame = \(callback\) => window\.setTimeout\(\(\) => frame\(callback\), delay\);[\s\S]*\}, 250\);/);
  // It is the phase that tests the product, so it must not wait for the focus itself.
  assert.doesNotMatch(phase, /document\.activeElement\?\.getAttribute\('aria-label'\) === `Line \$\{/);
  assert.match(phase, /keyboard\.press\('Enter'\);\s*await page\.keyboard\.type\('y=2x'\);/);
});
