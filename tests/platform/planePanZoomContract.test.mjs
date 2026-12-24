import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const plane = readFileSync(new URL('../../src/tools/shared/CoordinatePlane.jsx', import.meta.url), 'utf8');

/* ---------- the view is a window, not a new domain ---------- */

test('a plotted point is clamped to the authored domain, never to the view', () => {
  // Otherwise zooming out past the axes becomes a way to answer outside them,
  // and a student could submit a point the question never allowed.
  assert.match(plane, /return \[clamp\(x, domainXMin, domainXMax\), clamp\(y, domainYMin, domainYMax\)\];/);
  assert.doesNotMatch(plane, /return \[clamp\(x, xMin, xMax\), clamp\(y, yMin, yMax\)\];/);
});

test('the view shadows the bounds so every drawing path follows it', () => {
  // Ticks, gridlines, functions and the coordinate mapping all read xMin..yMax.
  // Deriving those from the view is what makes one small change reach all of
  // them; a second set of names would have left half the plane behind.
  assert.match(plane, /const xMin = view \? view\.xMin : domainXMin;/);
  assert.match(plane, /const yMax = view \? view\.yMax : domainYMax;/);
  assert.match(plane, /xMin: domainXMin = -10, xMax: domainXMax = 10/);
});

test('a new question resets the view, but a retry keeps it', () => {
  // Resetting on the bound VALUES alone is not enough: the tool is not
  // remounted between questions, so two questions sharing a -10..10 window
  // would leave a student already zoomed into a corner of one they never
  // touched. Hence an explicit question key.
  //
  // Attempts on the same question deliberately keep the zoom — the second
  // attempt is when careful placement matters most.
  assert.match(plane, /viewResetKey = null,/);
  assert.match(plane, /useEffect\(\(\) => \{ setView\(null\); \}, \[viewResetKey, domainXMin, domainXMax, domainYMin, domainYMax\]\);/);
});

test('every tool that can zoom supplies a question key', () => {
  const files = [
    'src/tools/graphing2/Graphing2.jsx',
    'src/tools/transformations/TransformationsLab.jsx',
    'src/tools/sequenceExplorer/SequenceExplorer.jsx',
  ];
  files.forEach((file) => {
    const source = readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');
    assert.match(source, /viewResetKey=\{questionData\?\.id \?\? questionData\?\.prompt \?\? null\}/, `${file} must reset the view per question`);
  });
});

/* ---------- the gesture budget ---------- */

test('a gesture the browser takes over cannot leave a point behind', () => {
  /*
   * The guarantee is unchanged and the mechanism is better.
   *
   * This used to count pointers: on the second finger the plane cancelled the
   * placement itself, because otherwise starting a pinch would plot a point
   * wherever the first finger happened to land — a wrong answer recorded
   * against a student who was only trying to zoom.
   *
   * The plane no longer intercepts pinch, so the browser takes the gesture and
   * sends pointercancel. That covers strictly more than two fingers ever did:
   * page scroll, pinch, and anything else the browser claims mid-placement.
   *
   * Both halves are asserted, because either alone is useless. Cancel must
   * clear the in-flight gesture, AND the commit path must refuse to fire
   * without it — a pointerup arriving after a cancel is exactly the sequence
   * that would otherwise plot the stray point.
   */
  assert.match(plane, /onPointerCancel=\{handlePointerCancel\}/,
    'the plane must handle the browser taking a gesture away from it');

  const cancel = plane.slice(plane.indexOf('const handlePointerCancel'));
  const cancelBody = cancel.slice(0, cancel.indexOf('};'));
  assert.match(cancelBody, /setGestureActive\(false\)/, 'a cancelled gesture is no longer in flight');
  assert.match(cancelBody, /setPointerPreview\(null\)/, 'and leaves no preview behind');

  const up = plane.slice(plane.indexOf('const handlePointerUp'));
  assert.match(up.slice(0, 160), /if \(!interactive \|\| !gestureActive\) return;/,
    'pointerup must refuse to plot when the gesture was already cancelled; without this the cancel above only hides the preview while the point still lands');
});

test('zoom keeps the point under the finger under the finger', () => {
  // Zooming about the centre slides the plane away from whatever the student
  // was looking at, which is the opposite of what they asked for.
  assert.match(plane, /const applyZoom = \(factor, focus = null\) =>/);
  assert.match(plane, /const ratioX = \(fx - from\.xMin\) \/ Math\.max\(1e-9, from\.xMax - from\.xMin\);/);
});

test('zoom is bounded at both ends', () => {
  assert.match(plane, /const MIN_SPAN_STEPS = 4;/);
  // Two, not three: zooming out exists to recover a little context, and Reset
  // already restores the authored window, so a bigger multiple only makes the
  // axes small again — the exact problem this feature exists to fix.
  assert.match(plane, /const MAX_DOMAIN_MULTIPLE = 2;/);
  assert.match(plane, /Math\.max\(span, step \* MIN_SPAN_STEPS\)/);
  assert.match(plane, /domainXMax - domainXMin, xMinorStep\)/);
  assert.match(plane, /domainYMax - domainYMin, yMinorStep\)/);
});

/* ---------- everything a pinch does, a button does ---------- */

test('zoom is reachable without a two-finger gesture', () => {
  // A trackpad, a switch, one hand on a bus. The buttons are the primary path,
  // not a fallback.
  assert.match(plane, /aria-label="Zoom in"/);
  assert.match(plane, /aria-label="Zoom out"/);
  assert.match(plane, /Reset view/);
  assert.match(plane, /role="group"\s*\n\s*aria-label="Zoom the coordinate plane"/);
  // At the touch minimum: a zoom control too small to hit makes aiming worse.
  assert.match(plane, /const ZOOM_BUTTON = \{\s*\n\s*minWidth: 44,\s*\n\s*minHeight: 44,/);
});

test('the current window is announced, not only drawn', () => {
  // A student who has panned needs to know where they are without counting
  // gridlines, and a screen reader has nothing else to go on.
  assert.match(plane, /aria-live="polite"[\s\S]{0,120}Showing x \{tidy\(xMin\)\} to \{tidy\(xMax\)\}/);
});

test('a read-only figure is left framed the way its author framed it', () => {
  // Panning a static graph only loses the framing that made it worth showing.
  assert.match(plane, /const zoomable = panZoom == null \? interactive : Boolean\(panZoom\);/);
});
