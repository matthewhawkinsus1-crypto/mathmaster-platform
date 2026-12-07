// Inequalities and restrictions in the graphing calculator (Desmos-like calculator, phase 4):
// src/platform/assessment/graphingCalculatorModel.js (readInequality, takeRestrictions),
// graphingCalculatorRegions.js and graphingCalculatorPoints.js.
// Browser-proven by tests/browser/graphingCalculatorDesmos.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ENTRY_KINDS, findGraphFeatures, parseGraphEntries, parseGraphEntry } from '../../src/platform/assessment/graphingCalculatorModel.js';
import { REGION_SAMPLES, inequalityRegions, regionWords } from '../../src/platform/assessment/graphingCalculatorRegions.js';
import { POINT_KINDS, graphsOf, lineTagPosition, nearestLine, pointsOfInterest } from '../../src/platform/assessment/graphingCalculatorPoints.js';
import { applyMathKey, canonicalMathText } from '../../src/platform/assessment/graphingMathText.js';
import { KEYPAD_TABS } from '../../src/platform/assessment/graphingCalculatorKeypad.js';
import { executableSource, region } from './helpers/sourceContract.mjs';

const VIEW = [-10, 10, 10, -10];
const read = (text) => parseGraphEntry(text);
const shape = (text) => {
  const entry = read(text);
  return [entry.kind, entry.side, entry.strict];
};

test('an inequality is a boundary and the side of it that is shaded', () => {
  assert.deepEqual(shape('y<2x+1'), ['inequality', 'below', true]);
  assert.deepEqual(shape('y≤2x+1'), ['inequality', 'below', false]);
  assert.deepEqual(shape('y > -x + 3'), ['inequality', 'above', true]);
  assert.deepEqual(shape('y >= -x + 3'), ['inequality', 'above', false], '>= pasted is ≥');
  assert.equal(read('y<2x+1').boundary.evaluate(1), 3);
  // Written the other way round, it is the same region.
  assert.deepEqual(shape('2x+1>y'), ['inequality', 'below', true]);
  assert.deepEqual(shape('3≤y'), ['inequality', 'above', false]);
  // Left and right of a vertical line.
  assert.deepEqual(shape('x>3'), ['inequality', 'right', true]);
  assert.deepEqual(shape('4≥x'), ['inequality', 'left', false]);
  assert.equal(read('x>3').boundary.x, 3);
  // Standard form is read for y, and the sign turns round when y's coefficient is negative.
  assert.deepEqual(shape('2x+3y<6'), ['inequality', 'below', true]);
  assert.deepEqual(shape('2x-3y<6'), ['inequality', 'above', true], 'dividing by −3 turns the sign round');
  assert.equal(read('2x-3y<6').boundary.evaluate(3), 0);
  assert.deepEqual(shape('y<x^(2)-4'), ['inequality', 'below', true], 'a curve is a boundary too');
});

test('what is not a region to shade is refused with a sentence, and a one-variable inequality is never solved for the student', () => {
  // 2x + 3 < 7 is the answer to a question that asks for it (A.5B): the calculator does not work it out.
  const one = read('2x+3<7');
  assert.equal(one.kind, ENTRY_KINDS.ERROR);
  assert.equal(one.error, 'To shade a region, write it with y, like y < 2x + 1, or with x and a number, like x > 3.');
  assert.equal(one.boundary, undefined);
  assert.match(read('-2<x<3').error, /Use one inequality sign on a line\./);
  assert.match(read('y=<3').error, /Use ≤ or ≥/);
  assert.equal(read('y^(2)<x').code, 'not-linear-in-y');
  assert.equal(read('y<').kind, ENTRY_KINDS.ERROR);
  assert.equal(read('<3').kind, ENTRY_KINDS.ERROR);
  assert.equal(read('x>y+z').kind, ENTRY_KINDS.ERROR);
});

test('a restriction draws a line only where it holds: a domain, a range, a piece of a piecewise function', () => {
  const piece = read('y=2x+1{0≤x≤16}');
  assert.equal(piece.kind, ENTRY_KINDS.FUNCTION);
  assert.deepEqual([-1, 0, 8, 16, 16.01].map((x) => piece.evaluate(x)), [null, 1, 17, 33, null], 'the ends are part of it with ≤');
  assert.deepEqual([0, 0.001].map((x) => read('y=2x+1{0<x}').evaluate(x)), [null, 1.002], 'and not with <');
  assert.deepEqual([-2, 1, 3].map((x) => read('y=x^(2){y<4}').evaluate(x)), [null, 1, null], 'a restriction on y');
  assert.deepEqual([-1, 1, 3].map((x) => read('y=x{x>0}{x<2}').evaluate(x)), [null, 1, null], 'several restrictions all hold');
  assert.equal(read('y=x{2<x<=5}').evaluate(5), 5, '<= pasted is ≤');
  assert.equal(read('y=x{x>(1)/(2)}').evaluate(0.75), 0.75, 'an end is a number the way a line reads one');
  // Its zeros and turns are found only where it is drawn.
  assert.deepEqual(findGraphFeatures(read('y=x^(2)-4{x>0}'), { xMin: -10, xMax: 10 }).zeros, [2]);
  // A vertical line: off its own x restriction it is not drawn; a y restriction makes it a piece.
  assert.equal(read('x=3{x>5}').kind, ENTRY_KINDS.EMPTY);
  const post = read('x=3{0≤y≤5}');
  assert.deepEqual([post.kind, post.x, post.includes(0), post.includes(5), post.includes(6)], ['vertical', 3, true, true, false]);
  // An equation's two sides and an inequality's boundary are restricted the same way.
  assert.deepEqual(read('2x+3=7{x>0}').sides.map((side) => side.evaluate(-1)), [null, null]);
  assert.equal(read('y<2x+1{x>0}').boundary.evaluate(-1), null);
  // Refused with a sentence: not a restriction, not at the end, on y with an inequality, on nothing.
  assert.equal(read('y=x{2}').error, 'Write a restriction like {0 ≤ x ≤ 16} or {x > 2}.');
  assert.equal(read('y=x{x^(2)<4}').error, 'Write a restriction like {0 ≤ x ≤ 16} or {x > 2}.');
  assert.equal(read('y=x{0<x<y}').code, 'restriction');
  assert.match(read('y={x>0}x').error, /Put a restriction at the end of the line/);
  assert.match(read('y<2x+1{y>0}').error, /With an inequality, use a restriction on x/);
  assert.match(read('{x>0}').error, /A restriction goes after a line/);
  assert.match(read('(1,2){x>0}').error, /A restriction goes after a line/);
  assert.match(read('3+4{x>0}').error, /A restriction goes after a line/);
});

test('the shaded region follows the boundary and closes against the edge of the view', () => {
  const [below] = inequalityRegions(read('y<x'), VIEW);
  assert.equal(below.xs.length, REGION_SAMPLES + 3, 'along the boundary, then the two bottom corners');
  assert.ok(below.xs[0] < -10 && below.xs[REGION_SAMPLES] > 10, 'a little past both sides');
  assert.ok(below.ys.slice(-2).every((y) => y < -10), 'closed below the bottom of the view');
  assert.ok(below.ys.slice(0, REGION_SAMPLES + 1).every((y, index) => Math.abs(y - Math.max(-11, Math.min(11, below.xs[index]))) < 1e-9), 'on the line, held to the view');
  const [above] = inequalityRegions(read('y≥x'), VIEW);
  assert.ok(above.ys.slice(-2).every((y) => y > 10), 'above closes against the top');
  // Left and right of a vertical line: a rectangle to that edge.
  const [right] = inequalityRegions(read('x>3'), VIEW);
  assert.deepEqual([Math.min(...right.xs), Math.max(...right.xs) > 10], [3, true]);
  const [left] = inequalityRegions(read('x≤3'), VIEW);
  assert.deepEqual([Math.max(...left.xs), Math.min(...left.xs) < -10], [3, true]);
  assert.deepEqual(inequalityRegions(read('x>50'), VIEW), [], 'all of it off screen');
  // A restricted or broken boundary shades each stretch on its own: nothing where it is not defined.
  const pieces = inequalityRegions(read('y<(1)/(x)'), VIEW);
  assert.equal(pieces.length, 2, '1/x: one region each side of 0');
  const [only] = inequalityRegions(read('y<2{0≤x≤4}'), VIEW);
  assert.ok(Math.min(...only.xs) >= 0 && Math.max(...only.xs) <= 4);
  // A region wholly off screen is not drawn: below a line far under the view.
  assert.deepEqual(inequalityRegions(read('y<-500'), VIEW), []);
  assert.equal(inequalityRegions(read('y>-500'), VIEW).length, 1);
  // Only an inequality has a region; a bad view has none.
  assert.deepEqual(inequalityRegions(read('y=x'), VIEW), []);
  assert.deepEqual(inequalityRegions(read('y<x'), [10, 10, -10, -10]), []);
  assert.deepEqual(inequalityRegions(null, VIEW), []);
  assert.equal(regionWords(read('y<x')), 'Shaded below the dashed line (the line is not part of it)');
  assert.equal(regionWords(read('x≥2')), 'Shaded right of the solid line');
  assert.equal(regionWords(read('y=x')), '');
});

test('an inequality\'s boundary is a line to the gray points, the tap and the tag, under the same guards', () => {
  const system = parseGraphEntries(['y<2x+1', 'y≥-x+4']);
  assert.equal(graphsOf(system[0])[0], system[0].boundary);
  // Its intercepts wherever key points are on; where the two boundaries cross only with solutions.
  const quiet = pointsOfInterest(system, 0, VIEW);
  assert.deepEqual(quiet.map((point) => point.kinds[0]), [POINT_KINDS.X_INTERCEPT, POINT_KINDS.Y_INTERCEPT]);
  const full = pointsOfInterest(system, 0, VIEW, { solutions: true });
  assert.deepEqual(full.filter((point) => point.kinds.includes(POINT_KINDS.INTERSECTION)).map(({ x, y }) => [x, y]), [[1, 3]]);
  assert.equal(nearestLine(system, { x: 2, y: 5 }, { unitsPerPixelX: 0.05, unitsPerPixelY: 0.05 }), 0, 'a tap on the boundary selects its row');
  assert.ok(lineTagPosition(system[1], VIEW, 1), 'and the boundary carries the row\'s number');
  // A piece of a vertical line meets another line only where the piece is.
  const post = parseGraphEntries(['x=3{0≤y≤5}', 'y=2x', 'y=x']);
  const meets = pointsOfInterest(post, 0, VIEW, { solutions: true }).filter((point) => point.kinds.includes(POINT_KINDS.INTERSECTION));
  assert.deepEqual(meets.map(({ x, y }) => [x, y]), [[3, 3]], 'y = 2x passes it at (3, 6), above the piece');
});

test('braces and the inequality signs are typed and kept as typed', () => {
  const type = (keys) => keys.reduce((state, key) => applyMathKey(state.text, state.caret, key), { text: '', caret: 0 });
  assert.equal(type([...'y=2x+1{0<=x<=16']).text, 'y=2x+1{0≤x≤16}');
  assert.equal(type([...'y=2x+1{x>0', '}', '{']).text, 'y=2x+1{x>0}{}', 'the typed closing brace steps over the one that is there');
  assert.equal(canonicalMathText('y = 2x + 1 {0 <= x <= 16}'), 'y=2x+1{0≤x≤16}');
  assert.equal(canonicalMathText('y >= -x + 3'), 'y≥-x+3');
  const functions = KEYPAD_TABS.find((tab) => tab.id === 'functions').keys.map((key) => key.id);
  for (const id of ['char-{', 'char-}', 'char-≤', 'char-≥']) assert.ok(functions.includes(id), `f(x) has ${id}`);
});

test('the panel shades from numbers the model worked out, dashes a strict boundary, and redraws as the view moves', () => {
  const panel = readFileSync(new URL('../../src/components/assessment/GraphingCalculatorPanel.jsx', import.meta.url), 'utf8');
  const shade = region(panel, '// The shaded side of each inequality', '}, [shown, lines, view, graphState, tone]);', 'the shading effect');
  assert.match(shade, /inequalityRegions\(entry, view\)\.forEach\(\(\{ xs, ys \}\) => \{/);
  assert.match(shade, /board\.create\('curve', \[xs, ys\], \{/);
  assert.match(shade, /markPlanePart\(region, 'shade'\);/, 'a contrast theme draws it as a plane\'s shading');
  assert.doesNotMatch(executableSource(shade), /\.text\b/, 'no typed text reaches the board');
  const draw = region(panel, '// Draw every graphable line.', '}, [shown, lines, graphState, tone]);', 'the draw effect');
  const edge = region(draw, '} else if (entry.kind === ENTRY_KINDS.INEQUALITY) {', '} else if (entry.kind === ENTRY_KINDS.POINTS) {', 'the boundary');
  assert.match(edge, /const edge = \{ \.\.\.look, dash: entry\.strict \? 2 : 0 \};/);
  assert.match(edge, /const value = boundary\.evaluate\(x\);/);
  // The shading is a picture of what was typed. Nothing in the regions module tests a point or names a solution.
  const regions = executableSource(readFileSync(new URL('../../src/platform/assessment/graphingCalculatorRegions.js', import.meta.url), 'utf8'));
  assert.doesNotMatch(regions, /solution|isSolution|satisf/i);
});

test('shading is not lost on a narrow piece, is not joined across an asymptote, and a coefficient that turns round is refused', () => {
  const view = [-10, 10, 10, -10];
  // A piece narrower than the gap between two samples (22 / 160 is about 0.14) is still shaded, exactly its width.
  const narrow = inequalityRegions(parseGraphEntry('y<2{1.01<x<1.05}'), view);
  assert.equal(narrow.length, 1);
  assert.ok(Math.min(...narrow[0].xs) >= 1.01 && Math.min(...narrow[0].xs) < 1.0101, String(Math.min(...narrow[0].xs)));
  assert.ok(Math.max(...narrow[0].xs) <= 1.05 && Math.max(...narrow[0].xs) > 1.0499, String(Math.max(...narrow[0].xs)));
  // y < 1/(x − 1): two regions, one each side of x = 1, with no corner of either on the other side.
  const split = inequalityRegions(parseGraphEntry('y<1/(x-1)'), view);
  assert.equal(split.length, 2);
  assert.ok(Math.max(...split[0].xs) < 1 && Math.min(...split[1].xs) > 1);
  assert.ok(1 - Math.max(...split[0].xs) < 1e-3 && Math.min(...split[1].xs) - 1 < 1e-3, 'each goes right up to the asymptote');
  // A steep line is not an asymptote: one region.
  assert.equal(inequalityRegions(parseGraphEntry('y<500x'), view).length, 1);
  // (x − 6)y < 1: below the curve left of 6 would be wrong right of it; there is no one side to shade.
  assert.equal(parseGraphEntry('(x-6)y<1').code, 'not-linear-in-y');
  assert.equal(parseGraphEntry('(x+300)y<1').code, 'not-linear-in-y');
  assert.equal(parseGraphEntry('2x+3y<6').kind, ENTRY_KINDS.INEQUALITY);
});
