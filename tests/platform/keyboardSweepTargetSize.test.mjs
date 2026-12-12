// WCAG 2.2 2.5.8 TARGET SIZE (MINIMUM), as the keyboard sweep reads it
// (tests/browser/support/targetSize.mjs). Boxes are page pixels: { x, y, w, h }.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

import { TARGET_MIN, smallTargetsOf } from '../browser/support/targetSize.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

const box = (x, y, w, h, name = `box-${x}-${y}`) => ({ id: name, name, x, y, w, h });
const failingNames = (boxes) => smallTargetsOf(boxes).failing.map((target) => target.name);

test('the minimum is 24 CSS px, and a box exactly that size is not undersized', () => {
  assert.equal(TARGET_MIN, 24);
  const result = smallTargetsOf([box(0, 0, 24, 24, 'exact'), box(100, 0, 23.9, 40, 'narrow')]);
  assert.equal(result.measured, 2);
  assert.equal(result.undersized, 1, 'only the 23.9px one is under');
  assert.deepEqual(result.failing, [], 'and it is alone, so its spacing passes');
  assert.equal(result.bySpacing, 1);
  assert.deepEqual(result.passing.map((target) => target.name), ['narrow'], 'and it is listed as passing by spacing, so the exception can be checked by eye');
});

test('a small target with room around it passes by spacing; the same target crowded by a neighbour fails', () => {
  // 20x20 targets: circles of 24px around their centres do not meet at 30px apart …
  const apart = [box(0, 0, 20, 20, 'a'), box(50, 0, 20, 20, 'b')];
  assert.deepEqual(failingNames(apart), []);
  assert.equal(smallTargetsOf(apart).bySpacing, 2);
  // … and do at 22px apart (centres 22 < 24).
  assert.deepEqual(failingNames([box(0, 0, 20, 20, 'a'), box(22, 0, 20, 20, 'b')]).sort(), ['a', 'b']);
});

test('a small target beside a LARGE one fails when the large one is inside its 24px circle, and passes when it is not', () => {
  const small = box(0, 12, 20, 20, 'small'); // centre at x=10
  // The big box starts 30px from that centre: outside the 12px radius.
  assert.deepEqual(failingNames([small, box(40, 0, 100, 44, 'big')]), []);
  // 12px from the centre: the circle touches the box and no more (an offset of exactly 24 passes).
  assert.deepEqual(failingNames([small, box(22, 0, 100, 44, 'big')]), []);
  // 11px from the centre (the boxes 1px apart): the circle meets it.
  assert.deepEqual(failingNames([small, box(21, 0, 100, 44, 'big')]), ['small']);
  // The large target is never listed: it is not undersized.
  assert.ok(!failingNames([small, box(21, 0, 100, 44, 'big')]).includes('big'));
});

test('the circle is measured from the centre of the box, not its edge', () => {
  // A 12x12 mark 11px from a big box: its edge is 11px away, but its centre is 17px away, so the 12px circle misses.
  assert.deepEqual(failingNames([box(0, 0, 12, 12, 'dot'), box(23, 0, 80, 44, 'big')]), []);
  // At 5px from the edge the centre is 11px away: inside the circle.
  assert.deepEqual(failingNames([box(0, 0, 12, 12, 'dot'), box(17, 0, 80, 44, 'big')]), ['dot']);
});

test('a target inside another is that control, not its neighbour', () => {
  const button = box(0, 0, 120, 44, 'button');
  const icon = box(10, 12, 16, 16, 'icon');
  assert.deepEqual(failingNames([button, icon]), []);
  assert.equal(smallTargetsOf([button, icon]).bySpacing, 1);
});

test('rows of identical small targets fail together, and each is named', () => {
  const row = [0, 14, 28, 42].map((x, index) => box(x, 0, 12, 12, `dot-${index}`));
  assert.deepEqual(failingNames(row), ['dot-0', 'dot-1', 'dot-2', 'dot-3']);
  const result = smallTargetsOf(row);
  assert.equal(result.undersized, 4);
  assert.equal(result.bySpacing, 0);
});

test('nothing measured is nothing undersized', () => {
  assert.deepEqual(smallTargetsOf([]), { measured: 0, undersized: 0, bySpacing: 0, failing: [], passing: [] });
  assert.deepEqual(smallTargetsOf(), { measured: 0, undersized: 0, bySpacing: 0, failing: [], passing: [] });
});

test('a failing entry carries what a reviewer needs to find the control', () => {
  const [entry] = smallTargetsOf([
    { id: 'k1', tag: 'button', roleAttr: null, name: 'x', className: 'close', owners: ['Dialog'], x: 0, y: 0, w: 18, h: 18, extra: 'dropped' },
    { id: 'k2', tag: 'button', roleAttr: null, name: 'y', className: '', owners: [], x: 20, y: 0, w: 18, h: 18 },
  ]).failing;
  assert.deepEqual(entry, { id: 'k1', tag: 'button', roleAttr: null, name: 'x', className: 'close', owners: ['Dialog'], w: 18, h: 18 });
});

// A bar pinned to the screen and the page that scrolls under it (2026-12-10: the Failure notices rows on a phone were
// called crowded by the bottom rail because the page was read at the top, where the rail sits over them).
const view = (scrollY, maxScrollY, height = 844) => ({ scrollY, maxScrollY, height });
const pinned = (x, y, w, h, name, at = view(0, 600)) => ({ ...box(x, y, w, h, name), fixed: true, view: at });

test('a page target under a pinned bar where it was measured passes when the page can scroll it clear', () => {
  const rail = pinned(158, 780, 77, 60, 'rail');
  const label = box(68, 759, 260, 23.2, 'label');
  assert.deepEqual(failingNames([rail, label]), [], 'scrolled up, the label is shown whole with nothing in its circle');
  assert.equal(smallTargetsOf([rail, label]).bySpacing, 1);
});

test('a page target the page cannot scroll clear of a pinned bar still fails', () => {
  // No scroll range at all: the label is only ever seen under the rail.
  assert.deepEqual(failingNames([pinned(158, 780, 77, 60, 'rail', view(0, 0)), box(68, 790, 260, 23.2, 'label')]), ['label']);
  // The page's last row: at the end of the range it still sits under the rail (page 1444 high, viewport 844).
  const atEnd = view(0, 600);
  assert.deepEqual(failingNames([pinned(158, 780, 77, 60, 'rail', atEnd), box(68, 1390, 260, 23.2, 'last')]), ['last']);
});

test('a pinned bar is placed by the scroll position it was measured at', () => {
  // Measured at scroll 600: the rail's page y 1380 is its screen y 780. A label at page y 100 is shown at scroll 0 with
  // the rail at the screen's foot, so it passes; a label at page y 1390 is under the rail at every scroll position that
  // shows it, so it fails.
  const rail = pinned(158, 1380, 77, 60, 'rail', view(600, 600));
  assert.deepEqual(failingNames([rail, box(68, 100, 260, 23.2, 'top')]), []);
  assert.deepEqual(failingNames([rail, box(68, 1390, 260, 23.2, 'bottom')]), ['bottom']);
});

test('scrolling never excuses targets crowded on the same layer', () => {
  const rail = pinned(0, 780, 77, 60, 'rail');
  // Two small page targets 22px apart: crowded wherever the page is scrolled.
  assert.deepEqual(failingNames([rail, box(0, 100, 20, 20, 'a'), box(22, 100, 20, 20, 'b')]).sort(), ['a', 'b']);
  // Two small pinned targets 22px apart in the bar: crowded too.
  assert.deepEqual(failingNames([pinned(0, 800, 20, 20, 'p'), pinned(22, 800, 20, 20, 'q'), box(0, 100, 20, 20, 'page')]).sort(), ['p', 'q']);
});

test('a small pinned target is judged where it was measured, page targets under it included', () => {
  assert.deepEqual(failingNames([pinned(100, 800, 20, 20, 'pin'), box(121, 790, 200, 40, 'page')]), ['pin'], 'the page box 11px from its centre');
});

test('a pinned box with no scroll range recorded is judged where it was measured', () => {
  assert.deepEqual(failingNames([{ ...box(158, 780, 77, 60, 'rail'), fixed: true }, box(68, 759, 260, 23.2, 'label')]), ['label']);
});

// Browser proofs nobody runs prove nothing: the target size check is a step of the accessibility workflow.
test('CI runs studentShellLargeText --check=targetsize, and the driver reads the same rules the sweep does', () => {
  const workflow = readFileSync(path.join(root, '.github/workflows/accessibility-certification.yml'), 'utf8');
  const runs = [...workflow.matchAll(/run: node tests\/browser\/studentShellLargeText\.mjs --check=([\w,]+)/g)].map((match) => match[1].split(','));
  assert.ok(runs.some((checks) => checks.includes('targetsize')), 'a CI step runs studentShellLargeText --check=targetsize');
  const driver = readFileSync(path.join(root, 'tests/browser/studentShellLargeText.mjs'), 'utf8');
  const sweep = readFileSync(path.join(root, 'tests/browser/keyboardSweep.mjs'), 'utf8');
  assert.match(workflow, /run: node tests\/browser\/targetSizePinnedBar\.mjs\n/, 'a CI step runs the pinned-bar fixtures, the one place the collector\'s reading of a pinned bar is proved');
  assert.match(readFileSync(path.join(root, 'tests/browser/targetSizePinnedBar.mjs'), 'utf8'), /import \{ collectTargetBoxes, smallTargetsOf \} from '\.\/support\/targetSize\.mjs'/, 'the fixtures run the shared collector and rules');
  for (const [name, source] of [['the large-text driver', driver], ['the keyboard sweep', sweep]]) {
    assert.match(source, /import \{[^}]*collectTargetBoxes[^}]*smallTargetsOf[^}]*\} from '\.\/support\/targetSize\.mjs'/, `${name} imports the shared collector and rules`);
  }
});
