// The new views on a short school Chromebook (1366 by 560 to 768). What is drawn where is measured in a browser by
// tests/browser/newViewsSchoolHeights.mjs; this holds what can be held without one.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { calculatorCornerPosition, clampCalculatorPosition, nudgeCalculatorPosition } from '../../src/components/calculatorPanelGeometry.js';

const source = (file) => readFile(new URL(`../../${file}`, import.meta.url), 'utf8');
const screen = { panelWidth: 320, panelHeight: 441, viewportWidth: 1366, viewportHeight: 560 };

test('the calculator never goes up under the pinned name bar: dragged, moved by a key, or sent to a top corner', () => {
  const topInset = 39;
  assert.equal(clampCalculatorPosition({ ...screen, x: 500, y: -40, topInset }).y, 47);
  assert.equal(calculatorCornerPosition('top-left', { ...screen, topInset }).y, 47);
  assert.equal(nudgeCalculatorPosition({ x: 500, y: 50 }, { key: 'ArrowUp' }, { ...screen, topInset }).y, 47);
  // A panel taller than the room keeps its handle and its close button in sight, and runs off at the foot.
  assert.equal(clampCalculatorPosition({ ...screen, panelHeight: 540, x: 500, y: 300, topInset }).y, 47);
});

test('with no name bar the calculator may go where it always could', () => {
  assert.equal(clampCalculatorPosition({ ...screen, x: 500, y: -40 }).y, 8);
  assert.equal(calculatorCornerPosition('top-left', screen).y, 8);
  assert.equal(clampCalculatorPosition({ ...screen, x: 500, y: 900 }).y, 560 - 441 - 8);
});

test('every place the calculator panel is put measures the name bar', async () => {
  const panel = await source('src/components/CalculatorPanel.jsx');
  const measured = panel.match(/viewportHeight: window\.innerHeight,\s*topInset: identityStackOffset\(\),/g) || [];
  assert.equal(measured.length, panel.match(/viewportHeight: window\.innerHeight,/g).length);
  assert.ok(measured.length >= 4);
});

test('on a short screen the keys give up height, and keep 32px of it, in both student views', async () => {
  const panel = await source('src/components/CalculatorPanel.jsx');
  assert.match(panel, /minHeight: 'var\(--mm-calculator-key, 42px\)'/);
  assert.match(panel, /gap: 'var\(--mm-calculator-key-gap, 6px\)'/);
  for (const file of ['src/components/student/MathToolMobileLayout.css', 'src/components/student/next/studentQuestion.css']) {
    const least = /--mm-calculator-key: clamp\((\d+)px, .+, 42px\);/.exec(await source(file));
    assert.ok(Number(least?.[1]) >= 32, file);
    // What is not keys grows with the student's text size, so the keys give way by as much.
    assert.match(least[0], /\d+ \* var\(--mm-px\)\) \/ 7\)/, file);
  }
});
