// The step solver: a student picks an operation and should drag it. A click
// that lets go without dragging is not a wrong answer: no shake, no slip, no
// penalty. (A real drop on nothing, after the pointer travelled, still is the
// coaching it was.) Node cannot render .jsx, so the rule is a pure function,
// tested directly, and the workspace is read for being wired to it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { executableSource, region } from './helpers/sourceContract.mjs';
import { pointerTravelledPastTap, TAP_TRAVEL_PX } from '../../src/platform/interaction/dragIntent.js';

const core = executableSource(readFileSync(new URL('../../src/StepByStepAlgebraCore.jsx', import.meta.url), 'utf8'));

test('a press that never travelled is a click, and one that did is a drag', () => {
  assert.equal(pointerTravelledPastTap({ startX: 100, startY: 100, x: 100, y: 100 }), false);
  assert.equal(pointerTravelledPastTap({ startX: 100, startY: 100, x: 100 + TAP_TRAVEL_PX - 1, y: 100 }), false, 'a finger wobble');
  assert.equal(pointerTravelledPastTap({ startX: 100, startY: 100, x: 100 + TAP_TRAVEL_PX, y: 100 }), true);
  assert.equal(pointerTravelledPastTap({ startX: 100, startY: 100, x: 70, y: 130 }), true, 'diagonal');
  assert.equal(pointerTravelledPastTap({}), false, 'unknown positions are not a drag');
});

test('letting go of the operation without dragging never shakes the screen', () => {
  const end = region(core, 'const endPointerDrag = (event, commit) => {', 'const onDragPointerUp', 'endPointerDrag');
  // The drag remembers where it began and whether it ever travelled.
  assert.match(region(core, 'const beginPointerDrag = (operation, event) => {', 'const onDragPointerMove', 'beginPointerDrag'), /startX: event\.clientX/);
  assert.match(region(core, 'const onDragPointerMove = (event) => {', 'const stagePlacement', 'onDragPointerMove'), /pointerTravelledPastTap/);
  // A click returns before the "no zone" branch that shakes: no shake, no onSlip.
  assert.match(end, /if \(!drag\.travelled\) return;[\s\S]*?triggerShake\(\)/);
  assert.equal((end.match(/triggerShake\(\)/g) || []).length, 1, 'the one shake is for a real drop on nothing');
});

test('a touch tap with a finger\'s jitter and a keyboard activation both behave as a click; a short real drag still drops', () => {
  // A touch tap wobbles by a pixel or two (pointer type does not matter to the rule).
  for (const [dx, dy] of [[0, 0], [1, 1], [-2, 3], [3, -3], [4, 4]]) {
    assert.equal(pointerTravelledPastTap({ startX: 200, startY: 200, x: 200 + dx, y: 200 + dy }), false, `jitter ${dx},${dy} is a tap`);
  }
  // A real but short drag (a tile moved to the nearest side) is more than the jitter.
  assert.equal(pointerTravelledPastTap({ startX: 200, startY: 200, x: 200 + TAP_TRAVEL_PX, y: 200 }), true);
  assert.equal(pointerTravelledPastTap({ startX: 200, startY: 200, x: 200, y: 200 - 12 }), true);
  // The keyboard never reaches the drag's end: Enter or Space on Pick up is the button's click.
  const button = region(core, 'className={`algebra-pickup-button', 'aria-pressed={tapPlacementArmed}', 'the Pick up button');
  assert.match(button, /onClick=\{activateTapPlacement\}/);
  const callers = [...core.matchAll(/endPointerDrag\(/g)].length;
  assert.equal(callers, 2, 'only the pointer-up and the pointer-cancel handlers end a drag; no key handler does');
  // A drop that travelled and landed on a side still places the operation.
  const end = region(core, 'const endPointerDrag = (event, commit) => {', 'const onDragPointerUp', 'endPointerDrag');
  assert.match(end, /if \(side\) stagePlacement\(side,/);
});
