/*
 * AN ASSIGNMENT'S ⋮ MENU OPENS WHERE ALL OF IT CAN BE SEEN.
 *
 * On a 1366 x 768 laptop the menu used to open wherever 260 px were free: it
 * ran past the bottom of the window, or cut its last actions off. The place is
 * worked out by cardMenuPlacement; the real menu, on every lesson, is held by
 * journey L of tests/browser/teacherWorkflow/journeys.mjs.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { cardMenuPlacement } from '../../src/platform/interaction/cardMenuPlacement.js';
import { executableSource } from './helpers/sourceContract.mjs';

const VIEW = 768;
const button = (top) => ({ top, bottom: top + 44, left: 1132, width: 44, height: 44 });
// Where the menu ends up in the window, from the offsets it is given.
const onScreen = (anchor, place, menuHeight) => {
  const height = Math.min(menuHeight, place.maxHeight);
  const top = place.side === 'above' ? anchor.top + anchor.height - place.bottom - height : anchor.top + place.top;
  return { top, bottom: top + height };
};
const placed = (top, menuHeight = 654, extra = {}) => {
  const anchor = { ...button(top), ...extra };
  const place = cardMenuPlacement({ anchor, menuHeight, menuWidth: 234, viewportHeight: VIEW });
  return { place, box: onScreen(anchor, place, menuHeight) };
};

test('sixteen actions are all on the screen, wherever the button is', () => {
  for (let top = 0; top <= VIEW - 44; top += 4) {
    const { place, box } = placed(top);
    assert.ok(place.maxHeight >= 654, `at ${top}: nothing is scrolled away (${place.side}, ${place.maxHeight})`);
    assert.ok(box.top >= 8 && box.bottom <= VIEW - 8, `at ${top}: inside the window (${place.side}, ${box.top} to ${box.bottom})`);
  }
});

test('a menu that fits under its button opens there, and over it only when it does not', () => {
  assert.equal(placed(200, 300).place.side, 'below');
  assert.equal(placed(600, 300).place.side, 'above');
});

test('beside the button it never covers the button', () => {
  const { place } = placed(362);
  assert.equal(place.side, 'beside');
  assert.ok(place.right >= 44, 'its right edge is left of the button');
});

test('with no room beside it, the menu takes the roomier side and scrolls', () => {
  assert.deepEqual([placed(500, 654, { left: 100 }).place.side, placed(200, 654, { left: 100 }).place.side], ['above', 'below']);
  for (const top of [0, 200, 362, 500, 724]) {
    const { box } = placed(top, 654, { left: 100 });
    assert.ok(box.top >= 8 && box.bottom <= VIEW - 8, `at ${top}: ${box.top} to ${box.bottom}`);
  }
});

test('a menu taller than the window keeps inside it', () => {
  const { box } = placed(362, 900);
  assert.deepEqual([box.top, box.bottom], [8, VIEW - 8]);
});

test('the card menu is drawn where the placement says', () => {
  const source = executableSource(readFileSync('src/AssignmentCardMenu.jsx', 'utf8'));
  assert.match(source, /\.\.\.\(next\.mode === 'popover' && anchorRect && cardMenuPlacement\(\{/);
  assert.match(source, /top: layout\.side === 'above' \? 'auto' : `\$\{layout\.top\}px`/);
});
