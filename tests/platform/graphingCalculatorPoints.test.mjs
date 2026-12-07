// THE DESMOS-LIKE CALCULATOR'S CORE STAAR TECHNIQUE, PHASE 1
// (docs/plans/2026-12-05-desmos-like-calculator.md).
//
// Graph it, tap the point, read the coordinates: the gray points on a selected
// line (src/platform/assessment/graphingCalculatorPoints.js), the equations a
// student types to "graph both sides" (graphingCalculatorModel.js
// readEquation), the table, and the window.

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_VIEWPORT, ENTRY_KINDS, parseGraphEntries, parseGraphEntry, tableOfValues, viewportFromWindow,
} from '../../src/platform/assessment/graphingCalculatorModel.js';
import {
  POINT_KINDS, describePoint, equationCaption, equationSidesRelation, graphsOf, labelNumber, nearestLine, pointHint, pointLabel, pointsOfInterest,
} from '../../src/platform/assessment/graphingCalculatorPoints.js';

const VIEW = [...DEFAULT_VIEWPORT]; // x −10…10, y −10…10
// Practice and classwork: solution hints on (calculatorPolicy.js
// solutionHintsAllowed). Assessment work: graphingCalculatorSolutionHints.test.mjs.
const PRACTICE = Object.freeze({ solutions: true });
const pointsFor = (lines, selected = 0, view = VIEW) => pointsOfInterest(parseGraphEntries(lines), selected, view, PRACTICE);
const ofKind = (points, kind) => points.filter((point) => point.kinds.includes(kind)).map(({ x, y }) => [x, y]);

test('graph both sides: an equation in x draws its two sides, and they meet at its solution (A.5A)', () => {
  // 2(x + 4) = 3(x + 9) → x = −19, off the default screen.
  const entry = parseGraphEntry('2(x + 4) = 3(x + 9)');
  assert.equal(entry.kind, ENTRY_KINDS.EQUATION);
  assert.deepEqual(entry.sides.map((side) => side.text), ['2(x + 4)', '3(x + 9)']);
  assert.deepEqual(entry.sides.map((side) => side.evaluate(-19)), [-30, -30]);
  assert.deepEqual(pointsFor(['2(x + 4) = 3(x + 9)']), [], 'the solution is off screen, and is not shown until the student moves there');
  const wide = pointsFor(['2(x + 4) = 3(x + 9)'], 0, [-30, 10, 10, -80]);
  assert.deepEqual(ofKind(wide, POINT_KINDS.SOLUTION), [[-19, -30]]);

  // The same technique with two lines: y = 2x + 3 and y = 7 meet at (2, 7).
  const lines = ['y = 2x + 3', 'y = 7'];
  assert.deepEqual(ofKind(pointsFor(lines, 0), POINT_KINDS.INTERSECTION), [[2, 7]]);
  assert.deepEqual(ofKind(pointsFor(lines, 1), POINT_KINDS.INTERSECTION), [[2, 7]], 'from either line');
  assert.deepEqual(pointsFor(lines, 0).find((point) => point.x === 2).lines, [0, 1]);
  assert.deepEqual(ofKind(pointsFor(['2x + 3 = 7']), POINT_KINDS.SOLUTION), [[2, 7]], 'typed as one equation, the same point');
});

test('a system by intersection, in any form a student types (A.5C, A.3F)', () => {
  // Standard form and slope-intercept form: 4x + 2y = 0 and y = x − 2 → x = 2/3.
  const standard = parseGraphEntry('4x + 2y = 0');
  assert.equal(standard.kind, ENTRY_KINDS.FUNCTION, 'standard form is solved for y');
  assert.equal(standard.evaluate(1), -2);
  const [meet] = ofKind(pointsFor(['4x + 2y = 0', 'y = x - 2']), POINT_KINDS.INTERSECTION);
  assert.ok(Math.abs(meet[0] - 2 / 3) < 1e-9 && Math.abs(meet[1] + 4 / 3) < 1e-9, `${meet}`);
  assert.equal(pointLabel({ x: meet[0], y: meet[1] }), '(0.6667, −1.3333)', 'the label rounds to 4 decimals');
  assert.equal(parseGraphEntry('3x + 2y = 10').evaluate(0), 5, 'standard form: its y-intercept (A.3A)');
  assert.equal(parseGraphEntry('x = 2y + 1').evaluate(3), 1, 'x = … with a y is read for y');
  assert.equal(parseGraphEntry('y = 2x + 3').kind, ENTRY_KINDS.FUNCTION);
  assert.equal(parseGraphEntry('f(x) = 2x + 3').kind, ENTRY_KINDS.FUNCTION);
  assert.equal(parseGraphEntry('2x + 3').kind, ENTRY_KINDS.FUNCTION, 'just an expression');
});

test('vertical, horizontal and parallel lines', () => {
  // Vertical: x = 4 crosses the x-axis at (4, 0) and meets y = 2x at (4, 8).
  const vertical = pointsFor(['x = 4', 'y = 2x']);
  assert.deepEqual(ofKind(vertical, POINT_KINDS.X_INTERCEPT), [[4, 0]]);
  assert.deepEqual(ofKind(vertical, POINT_KINDS.INTERSECTION), [[4, 8]]);
  assert.deepEqual(ofKind(vertical, POINT_KINDS.Y_INTERCEPT), [], 'a vertical line off the y-axis has no y-intercept');
  // Two vertical lines never cross.
  assert.deepEqual(ofKind(pointsFor(['x = 4', 'x = -2']), POINT_KINDS.INTERSECTION), []);
  // Horizontal: y = 7 has a y-intercept and no x-intercept, no turn.
  const horizontal = pointsFor(['y = 7']);
  assert.deepEqual(horizontal.map(({ x, y, kinds }) => [x, y, kinds]), [[0, 7, [POINT_KINDS.Y_INTERCEPT]]]);
  // y = 0 lies on the x-axis: no single x-intercept.
  assert.deepEqual(ofKind(pointsFor(['y = 0']), POINT_KINDS.X_INTERCEPT), []);
  // Parallel lines never meet; the same line twice is not a crossing either.
  assert.deepEqual(ofKind(pointsFor(['y = 2x + 1', 'y = 2x - 3']), POINT_KINDS.INTERSECTION), []);
  assert.deepEqual(ofKind(pointsFor(['y = 2x + 2', 'y = 2(x + 1)']), POINT_KINDS.INTERSECTION), []);
  assert.deepEqual(ofKind(pointsFor(['2x + 3 = 2x + 5']), POINT_KINDS.SOLUTION), [], 'no solution: the sides are parallel');
});

test('intercepts, minimum and maximum are tapped, not hunted (A.3C)', () => {
  // y = −(3/4)x + 3, a fractional slope: (4, 0) and (0, 3).
  const line = pointsFor(['y = -(3/4)x + 3']);
  assert.deepEqual(ofKind(line, POINT_KINDS.X_INTERCEPT), [[4, 0]]);
  assert.deepEqual(ofKind(line, POINT_KINDS.Y_INTERCEPT), [[0, 3]]);
  // A parabola: two zeros, a minimum, its y-intercept the minimum too.
  const parabola = pointsFor(['y = x^2 - 4']);
  assert.deepEqual(ofKind(parabola, POINT_KINDS.X_INTERCEPT), [[-2, 0], [2, 0]]);
  const vertex = parabola.find((point) => point.x === 0);
  assert.deepEqual(vertex.kinds.sort(), [POINT_KINDS.MINIMUM, POINT_KINDS.Y_INTERCEPT].sort(), 'one point where two kinds land');
  assert.equal(vertex.y, -4);
  assert.deepEqual(ofKind(pointsFor(['y = -(x - 1)^2 + 3']), POINT_KINDS.MAXIMUM), [[1, 3]]);
  // Through the origin: one point, both intercepts.
  const origin = pointsFor(['y = 3x']);
  assert.equal(origin.length, 1);
  assert.deepEqual(origin[0].kinds.sort(), [POINT_KINDS.X_INTERCEPT, POINT_KINDS.Y_INTERCEPT].sort());
  assert.equal(describePoint(origin[0]), 'X-intercept and y-intercept: (0, 0)');
  assert.equal(describePoint({ x: 2, y: 7, kinds: [POINT_KINDS.INTERSECTION], lines: [0, 1] }), 'Intersection of lines 1 and 2: (2, 7)');
});

test('points off screen are not shown, and appear when the view reaches them', () => {
  // y = 2x + 30 crosses the x-axis at −15 and the y-axis at 30: both off screen.
  assert.deepEqual(pointsFor(['y = 2x + 30']), []);
  const moved = pointsFor(['y = 2x + 30'], 0, [-20, 40, 5, -5]);
  assert.deepEqual(ofKind(moved, POINT_KINDS.X_INTERCEPT), [[-15, 0]]);
  assert.deepEqual(ofKind(moved, POINT_KINDS.Y_INTERCEPT), [[0, 30]]);
  // An intersection whose x is on screen but whose y is not is not shown.
  assert.deepEqual(ofKind(pointsFor(['y = 20x', 'y = 19x - 1']), POINT_KINDS.INTERSECTION), [], 'meets at (−1, −20), below the screen');
});

test('a real-world estimate: a cost line meets a budget (A.3G)', () => {
  // A rental: $15 plus $0.40 a mile; a $55 budget meets it at 100 miles.
  const points = pointsFor(['y = 0.4x + 15', 'y = 55'], 0, [0, 120, 150, 0]);
  assert.deepEqual(ofKind(points, POINT_KINDS.INTERSECTION), [[100, 55]]);
  assert.deepEqual(ofKind(points, POINT_KINDS.Y_INTERCEPT), [[0, 15]]);
});

test('anything that is not a line draws no points', () => {
  assert.deepEqual(pointsFor(['7']), []);
  assert.deepEqual(pointsFor(['y = 2x +']), []);
  assert.deepEqual(pointsFor(['']), []);
  assert.deepEqual(pointsFor(['y = x'], 3), [], 'a line that is not there');
  assert.deepEqual(pointsOfInterest(parseGraphEntries(['y = x']), 0, [5, 0, -5, 1]), [], 'a broken view');
  assert.deepEqual(graphsOf(parseGraphEntry('7')), []);
  assert.equal(graphsOf(parseGraphEntry('2x = 4')).length, 2);
});

test('equations it cannot graph say what to write instead', () => {
  // Linear in y is read from what was typed, not from samples: |y − 3| looks
  // straight at every y below its corner (Codex review, #705).
  for (const text of ['x^2 + y^2 = 25', 'y^2 = x', '|y| = x', 'y - y = x', 'x = abs(y - 3)', 'x = 1/y', 'x * y * y = 1', 'sin(y) = x', '2^y = x']) {
    const entry = parseGraphEntry(text);
    assert.equal(entry.kind, ENTRY_KINDS.ERROR, text);
    assert.equal(entry.code, 'not-linear-in-y', text);
    assert.match(entry.error, /solve for y, like 2x \+ 3y = 6/);
  }
  assert.equal(parseGraphEntry('a = 2x').code, 'left-side', 'a letter is never given a rule in x (a number, since phase 5: a slider)');
  assert.equal(parseGraphEntry('5 = 5').code, 'left-side', 'nothing to graph');
  assert.equal(parseGraphEntry('2x + q = 5').code, 'unknown-symbol');
  assert.equal(parseGraphEntry('x = 3x').kind, ENTRY_KINDS.ERROR, 'x = … with x on the right is still refused');
});

test('a tap selects the line it landed on, measured in pixels', () => {
  const entries = parseGraphEntries(['y = 2x + 3', 'y = 7', 'x = -5', '2x = 4']);
  const scale = { unitsPerPixelX: 20 / 400, unitsPerPixelY: 20 / 400 }; // 0.05 a pixel
  assert.equal(nearestLine(entries, { x: 1, y: 5.2 }, scale), 0, '4 px above y = 2x + 3');
  assert.equal(nearestLine(entries, { x: 6, y: 7.3 }, scale), 1, '6 px above y = 7');
  assert.equal(nearestLine(entries, { x: -5.4, y: 0 }, scale), 2, '8 px from x = −5');
  assert.equal(nearestLine(entries, { x: -8, y: 4.05 }, scale), 3, 'the right side of 2x = 4 is y = 4');
  assert.equal(nearestLine(entries, { x: 8, y: -8 }, scale), null, 'far from every line');
  // Steep: y = 100x at x = 0.1 is 10 units up; a tap 4 pixels to its side is near it.
  assert.equal(nearestLine(parseGraphEntries(['y = 100x']), { x: 0.3, y: 10 }, scale), 0);
  // Between two samples: y = 100x crosses y = 0 at x = 0, 2.4 px from a tap
  // at x = 0.12 — no sample lands near it, the piece between two does (Codex review, #705).
  assert.equal(nearestLine(parseGraphEntries(['y = 100x']), { x: 0.12, y: 0 }, scale), 0);
  assert.equal(nearestLine(parseGraphEntries(['y = 100x']), { x: 0.8, y: 0 }, scale), null, '16 px away is not a tap on it');
  // Still linear in y, still graphed.
  for (const text of ['x * y = 1', '(2x + 3y)/4 = 6', 'x(y + 1) = 2', '-(y) + sqrt(4) x = 0']) {
    assert.equal(parseGraphEntry(text).kind, ENTRY_KINDS.FUNCTION, text);
  }
  assert.equal(nearestLine(entries, { x: 0, y: 0 }, { unitsPerPixelX: 0, unitsPerPixelY: 1 }), null);
});

test('the table of values reads a line, an equation side and a vertical line honestly', () => {
  assert.deepEqual(tableOfValues(parseGraphEntry('y = 2x + 3'), { start: 0, step: 1, rows: 4 }), [
    { x: 0, y: 3 }, { x: 1, y: 5 }, { x: 2, y: 7 }, { x: 3, y: 9 },
  ]);
  assert.deepEqual(tableOfValues(parseGraphEntry('2x + 3y = 6'), { start: 0, step: 3, rows: 2 }), [{ x: 0, y: 2 }, { x: 3, y: 0 }]);
  assert.deepEqual(tableOfValues(parseGraphEntry('y = 1/x'), { start: -1, step: 1, rows: 3 }).map((row) => row.y), [-1, null, 1], 'a gap is a gap');
  assert.deepEqual(tableOfValues(parseGraphEntry('x = 4'), {}), [], 'a vertical line has no y for each x');
  assert.deepEqual(tableOfValues(parseGraphEntry('0.4x + 15 = 55').sides[0], { start: 0, step: 50, rows: 3 }).map((row) => row.y), [15, 35, 55]);
});

test('the window: four numbers in, a view the calculator can show, or a sentence', () => {
  assert.deepEqual(viewportFromWindow({ xMin: 0, xMax: 16, yMin: 0, yMax: 400 }), { box: [0, 400, 16, 0] });
  assert.match(viewportFromWindow({ xMin: 5, xMax: 5, yMin: 0, yMax: 1 }).error, /smallest x/);
  assert.match(viewportFromWindow({ xMin: 0, xMax: 1, yMin: 3, yMax: -3 }).error, /smallest y/);
  assert.match(viewportFromWindow({ xMin: null, xMax: 1, yMin: 0, yMax: 1 }).error, /a number in each box/);
  assert.match(viewportFromWindow({ xMin: -1e7, xMax: 1e7, yMin: 0, yMax: 1 }).error, /too large or too small/);
  assert.match(viewportFromWindow({ xMin: 0, xMax: 1e-5, yMin: 0, yMax: 1 }).error, /too large or too small/);
});

test('labels round for reading, never to a wrong sign or −0', () => {
  assert.equal(labelNumber(2.00000001), '2');
  assert.equal(labelNumber(-0.00001), '0');
  assert.equal(labelNumber(1 / 3), '0.3333');
  assert.equal(labelNumber(-24), '−24');
  assert.equal(pointLabel({ x: 100, y: 85 }), '(100, 85)');
});

// ─── The panel's wiring (source contracts: node cannot render the .jsx) ─────
// Browser-proven by tests/browser/graphingCalculatorDesmos.mjs.
import { readFileSync } from 'node:fs';
import { executableSource, region } from './helpers/sourceContract.mjs';

const PANEL = readFileSync(new URL('../../src/components/assessment/GraphingCalculatorPanel.jsx', import.meta.url), 'utf8');

test('gray points appear only where the key-points policy allows, for the selected line, from the model', () => {
  // The same policy that lists zeros, minimum and maximum: off on an exit
  // ticket, quiz or teacher test before release (calculatorPolicy keyPointsAllowed).
  // Crossings and an equation's solution only with `solutions` (never on assessment work).
  assert.match(executableSource(PANEL), /const points = keyPoints && selectedIndex >= 0 \? pointsOfInterest\(shown, selectedIndex, view, \{ solutions \}\) : \[\];/);
  // A hidden row is an empty row to the graph: it has no points and no line meets it.
  assert.match(PANEL, /const shown = useMemo\(\s*\(\) => parsed\.map\(\(entry, index\) => \(lines\[index\]\?\.hidden \? HIDDEN_ENTRY : entry\)\),/);
  const overlay = region(PANEL, '<div role="group" aria-label={`Points on line', '</div>\n                )}', 'the points overlay');
  // Each point is a real button, named in words with its coordinates.
  assert.match(overlay, /\{points\.map\(\(point\) => \{/);
  assert.match(overlay, /<button[\s\S]*?type="button"[\s\S]*?aria-label=\{describePoint\(point\)\}[\s\S]*?aria-pressed=\{chosen\}/);
  assert.match(overlay, /\{pointLabel\(shownPoint\)\}/, 'a tapped point shows its coordinates');
});

test('an equation draws both of its sides from compiled functions, never the typed text', () => {
  const draw = region(PANEL, '// Draw every graphable line.', '}, [shown, lines, graphState, tone]);', 'the draw effect');
  const equation = region(draw, '} else if (entry.kind === ENTRY_KINDS.EQUATION) {', '} else if (entry.kind === ENTRY_KINDS.VERTICAL) {', 'the equation branch');
  assert.match(equation, /entry\.sides\.forEach\(\(side\) => \{/);
  assert.match(equation, /const value = side\.evaluate\(x\);/);
  assert.match(equation, /board\.create\('functiongraph', \[y\], look\)/);
  assert.doesNotMatch(executableSource(equation), /\.text\b/);
});

test('a tap on the board selects the line it landed on', () => {
  const tap = region(PANEL, "board.on('up', (event) => {", '\n      });', 'the tap handler');
  assert.match(tap, /const hit = nearestLine\(shownRef\.current, \{ x: start\.x, y: start\.y \}/);
  assert.match(tap, /setSelectedLine\(hit === null \? null : linesRef\.current\[hit\]\?\.id \?\? null\);/);
});

test('the floating panel opens 604×604 at its host\'s corner (lower-left on the STAAR screen), and is kept on screen by the shared geometry', () => {
  // Phase 7. The size comes from the shared geometry (never larger than the window leaves room for)...
  assert.match(PANEL, /: clampCalculatorSize\(\{ \.\.\.\(panelSize \|\| GRAPHING_PANEL_SIZE\), \.\.\.window_ \}\);/);
  // ...it opens at its host's corner (lower-left unless told otherwise: the STAAR screen's; an ordinary assignment
  // asks for lower-right, graphingCalculatorReviewFixes.test.mjs), and a place the student chose is clamped...
  assert.match(PANEL, /openCorner = 'bottom-left',/);
  assert.match(PANEL, /\? clampCalculatorPosition\(\{ \.\.\.position, \.\.\.panelDimensions\(\) \}\)\s*: calculatorCornerPosition\(expanded \? 'bottom-left' : firstCorner,/);
  assert.match(PANEL, /const floatingPlacement = narrow\s*\? \{ inset: 0 \}/, 'full screen on a phone');
  // ...where it was put and how big it was made are kept for the next question's panel, in this tab only.
  assert.match(PANEL, /const setPosition = \(next\) => \{ floatingMemory\.position = next; setPositionState\(next\); \};/);
  assert.match(PANEL, /const setPanelSize = \(next\) => \{ floatingMemory\.size = next; setPanelSizeState\(next\); \};/);
  assert.match(PANEL, /useState\(\(\) => floatingMemory\.position\);/);
  assert.doesNotMatch(executableSource(PANEL), /localStorage|sessionStorage/, 'the panel stores nothing itself');
  // The resize handle is a real button: dragged, or moved with its arrow keys.
  const handle = region(PANEL, 'data-graphing-resize=""', '</button>', 'the resize handle');
  assert.match(handle, /aria-label="Resize calculator"/);
  assert.match(handle, /onPointerDown=\{startResize\}/);
  assert.match(handle, /onKeyDown=\{resizeByKey\}/);
  assert.match(PANEL, /const next = resizeCalculatorByKey\(\{ width: panelWidth, height: panelHeight \}, event, window_\);/);
  // Full size is a toggle that says its state; the way back to a chooser only where a host has one.
  assert.match(PANEL, /data-graphing-expand="" aria-label="Full size" aria-pressed=\{expanded\}/);
  assert.match(PANEL, /\{onSwitchCalculator && \(\s*<button type="button" data-graphing-switch="" aria-label="Choose a different calculator"/);
});

/*
 * PR #705 review. An equation whose sides never meet (2x + 1 = 2x + 3: no
 * solution) or are one line (2(x + 1) = 2x + 2: every x) showed no point and
 * the hint "Move or zoom to look somewhere else" — wrong advice for the two
 * equation types STAAR asks about by name (A.5A). The calculator now says
 * which it is, wherever the student looks.
 */
test('an equation with no solution, or every x a solution, says so instead of "move or zoom"', () => {
  assert.equal(equationSidesRelation(parseGraphEntry('2x + 1 = 2x + 3')), 'never-meet');
  assert.equal(equationSidesRelation(parseGraphEntry('3(x - 4) = 3x + 5')), 'never-meet');
  assert.equal(equationSidesRelation(parseGraphEntry('2(x + 1) = 2x + 2')), 'same');
  assert.equal(equationSidesRelation(parseGraphEntry('0.1x + 0.2 = 0.1(x + 2)')), 'same', 'decimals that round differently are still one line');
  assert.equal(equationSidesRelation(parseGraphEntry('2x + 3 = 7')), null, 'one solution');
  assert.equal(equationSidesRelation(parseGraphEntry('x^2 = x^2 + 1')), 'never-meet');
  assert.equal(equationSidesRelation(parseGraphEntry('x^2 = 4')), null);
  assert.equal(equationSidesRelation(parseGraphEntry('y = 2x')), null, 'not an equation in x');
  assert.equal(equationSidesRelation(null), null);
  // The hint in the panel reads it (pointHint), where solution hints are on.
  const hint = region(PANEL, '<p className="gc-hint" data-graphing-point-hint=""', '</p>', 'the point hint');
  assert.match(hint, /pointHint\(shown, selectedDraws \? selectedIndex : -1, points, \{ solutions \}\)/);
  const hintFor = (text) => pointHint(parseGraphEntries([text]), 0, pointsFor([text]), PRACTICE);
  assert.equal(hintFor('2x + 1 = 2x + 3'), 'The two sides of line 1 never meet, wherever you look: the equation has no solution.');
  assert.equal(hintFor('2(x + 1) = 2x + 2'), 'The two sides of line 1 are the same line: every x is a solution (infinitely many solutions).');
  assert.equal(hintFor('2x + 3 = 7'), 'Tap a gray point on line 1 to see its coordinates.');
  // The line's own caption agrees (with keyPoints and solutions on): it never says "they cross at the solution" when they do not.
  const on = { keyPoints: true, solutions: true };
  assert.equal(equationCaption(parseGraphEntry('2x + 1 = 2x + 3'), 'blue solid line', on), 'Both sides graphed as the blue solid line. They never meet: no solution.');
  assert.equal(equationCaption(parseGraphEntry('2(x + 1) = 2x + 2'), 'blue solid line', on), 'Both sides graphed as the blue solid line. They are the same line: every x is a solution.');
  assert.equal(equationCaption(parseGraphEntry('2x + 3 = 7'), 'blue solid line', on), 'Both sides graphed as the blue solid line. They cross at the solution.');
});

/*
 * PR #705 review. The caption under an equation's box is also read aloud
 * (aria-live) as the student types. On an exit ticket, a quiz or a teacher
 * test before release keyPoints is off — no gray points, no zeros, no "never
 * meet" hint — and the caption said "no solution" / "every x is a solution"
 * anyway. With keyPoints off it is now one sentence for every equation, so
 * comparing captions gives nothing away.
 */
test('with keyPoints off, every equation gets the same caption and announcement: the solution count is not given away', () => {
  const equations = ['2x + 1 = 2x + 3', '2(x + 1) = 2x + 2', '2x + 3 = 7', 'x^2 = 4', '2(x + 4) = 3(x + 9)'];
  for (const keyPoints of [false, undefined]) {
    const captions = new Set(equations.map((text) => equationCaption(parseGraphEntry(text), 'red dashed line', keyPoints === undefined ? undefined : { keyPoints })));
    assert.deepEqual([...captions], ['Both sides graphed as the red dashed line.'], `keyPoints ${keyPoints}`);
  }
  // keyPoints off wins even where solutions would be on.
  assert.equal(equationCaption(parseGraphEntry('2x + 1 = 2x + 3'), 'red dashed line', { keyPoints: false, solutions: true }), 'Both sides graphed as the red dashed line.');
  // The panel's caption (shown under the box, and announced for the line being typed) passes its keyPoints and solutions.
  const describe = region(PANEL, 'const describeEntry = (entry, row, number, keyPoints, solutions) => {', '\n};', 'the line caption');
  assert.match(describe, /if \(entry\.kind === ENTRY_KINDS\.EQUATION\) return equationCaption\(entry, `\$\{color\} line`, \{ keyPoints, solutions \}\);/);
  assert.match(PANEL, /const activeStatus = activeIndex >= 0 \? describeEntry\(parsed\[activeIndex\], lines\[activeIndex\], activeIndex \+ 1, keyPoints, solutions\) : '';/, 'the aria-live announcement');
  assert.match(PANEL, /setAnnouncement\(activeStatus \? `Line \$\{activeIndex \+ 1\}: \$\{activeStatus\}` : ''\)/);
  assert.match(PANEL, /const status = describeEntry\(entry, line, index \+ 1, keyPoints, solutions\);/, 'the caption under the box');
});

/*
 * mathjs reads "0x…" as the start of a hexadecimal number, so y = 0x + 5 —
 * how Algebra I writes a horizontal line with slope 0 — was refused as
 * unreadable (PR #705 review).
 */
test('a coefficient of 0 on x is read as zero times x, not a hexadecimal number', () => {
  const horizontal = parseGraphEntry('y = 0x + 5');
  assert.equal(horizontal.kind, ENTRY_KINDS.FUNCTION);
  assert.equal(horizontal.evaluate(3), 5);
  assert.equal(parseGraphEntry('0x + 3y = 6').evaluate(4), 2);
  assert.equal(parseGraphEntry('y = 10x').evaluate(2), 20, '10x is still ten x');
  assert.equal(parseGraphEntry('y = 2.0x').evaluate(2), 4);
  assert.deepEqual(ofKind(pointsFor(['0x + 3y = 6']), POINT_KINDS.Y_INTERCEPT), [[0, 2]]);
});
