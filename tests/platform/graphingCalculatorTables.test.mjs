// Points and tables in the graphing calculator (Desmos-like calculator, phase 3):
// src/platform/assessment/graphingCalculatorModel.js (readPoints, readTable, fitViewport),
// graphingCalculatorState.js (table rows) and graphingCalculatorPoints.js.
// Browser-proven by tests/browser/graphingCalculatorDesmos.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  ENTRY_KINDS, GRAPHING_LIMITS, fitViewport, parseCalculatorRows, parseGraphEntry, readTable,
} from '../../src/platform/assessment/graphingCalculatorModel.js';
import { lineTagPosition, nearestPlottedPoint, pointsOfInterest } from '../../src/platform/assessment/graphingCalculatorPoints.js';
import {
  TABLE_START, calculatorReducer, createCalculatorState, isTable, rowsToKeep,
} from '../../src/platform/assessment/graphingCalculatorState.js';
import { readGraphingRows, writeGraphingRows } from '../../src/components/calculator/graphingLineMemory.js';
import { executableSource, region } from './helpers/sourceContract.mjs';
import { applyCellKey } from '../../src/platform/assessment/graphingCalculatorKeypad.js';

const run = (state, ...actions) => actions.reduce(calculatorReducer, state);
const VIEW = [-10, 10, 10, -10];

test('a line typed as (2, 3) is a point, and (1, 2), (3, 4) is two', () => {
  assert.deepEqual(parseGraphEntry('(2,3)').points, [{ x: 2, y: 3 }]);
  assert.equal(parseGraphEntry('(2, 3)').kind, ENTRY_KINDS.POINTS);
  assert.deepEqual(parseGraphEntry('(1,2),(3,4)').points, [{ x: 1, y: 2 }, { x: 3, y: 4 }]);
  // A coordinate is a number the way any line reads one.
  assert.deepEqual(parseGraphEntry('((1)/(2),sqrt(4))').points, [{ x: 0.5, y: 2 }]);
  assert.deepEqual(parseGraphEntry('(−3, 2π)').points, [{ x: -3, y: 2 * Math.PI }]);
  assert.deepEqual(parseGraphEntry('(-0,0)').points, [{ x: 0, y: 0 }], 'never −0');
  // Not points: a calculation in brackets, a function of two inputs, a line.
  assert.equal(parseGraphEntry('(3+4)/2').kind, ENTRY_KINDS.VALUE);
  assert.equal(parseGraphEntry('log(8,2)').value, 3);
  assert.equal(parseGraphEntry('y=(1)/(2)x').kind, ENTRY_KINDS.FUNCTION);
  // Refused with a sentence: a letter for a coordinate, a missing number, no number answer, too many.
  assert.equal(parseGraphEntry('(x,2)').error, 'A point needs two numbers, like (2, 3).');
  assert.equal(parseGraphEntry('(,2)').error, 'A point needs two numbers, like (2, 3).');
  assert.equal(parseGraphEntry('(1/0,2)').kind, ENTRY_KINDS.ERROR);
  assert.equal(parseGraphEntry('(1,2)(3,4)').kind, ENTRY_KINDS.ERROR);
  assert.equal(parseGraphEntry('(1,2,3)').kind, ENTRY_KINDS.ERROR);
  const many = Array.from({ length: GRAPHING_LIMITS.maxPoints + 1 }, (unused, n) => `(${n},1)`).join(',').slice(0, GRAPHING_LIMITS.maxInputLength);
  assert.ok(parseGraphEntry('(1,1),'.repeat(20) + '(2,2)').kind === ENTRY_KINDS.ERROR, 'more than twenty points on a line is refused');
  assert.ok(many.length > 0);
});

test('a table plots each row that has both numbers; one made from a line works its y column out', () => {
  const typed = readTable({ x: ['-2', '0', '1/2', '', 'abc'], y: ['4', '', '1', '', '2'] });
  assert.equal(typed.kind, ENTRY_KINDS.POINTS);
  assert.deepEqual(typed.points, [{ x: -2, y: 4 }, { x: 0.5, y: 1 }], 'a row missing a number plots nothing');
  assert.deepEqual(typed.rows.map((row) => row.x), [-2, 0, 0.5, null, null], 'an empty cell, or one that is not a number, is no number: never 0');
  const ruled = readTable({ x: ['-2', '0', '3'], formula: '2x+3' });
  assert.deepEqual(ruled.points, [{ x: -2, y: -1 }, { x: 0, y: 3 }, { x: 3, y: 9 }]);
  assert.equal(ruled.formulaError, null);
  // A typed y is ignored where there is a rule; a rule the calculator cannot read says why and plots nothing.
  assert.deepEqual(readTable({ x: ['1'], y: ['99'], formula: 'x^(2)' }).points, [{ x: 1, y: 1 }]);
  const broken = readTable({ x: ['1'], formula: '2x+q' });
  assert.deepEqual(broken.points, []);
  assert.match(broken.formulaError, /"q" has no value yet/);
  // Where the rule has no value (1/x at 0) the row plots nothing.
  assert.deepEqual(readTable({ x: ['0', '2'], formula: '(1)/(x)' }).points, [{ x: 2, y: 0.5 }]);
  // Bounded, and safe on nothing.
  assert.equal(readTable({ x: Array.from({ length: 50 }, (unused, n) => String(n)), y: Array.from({ length: 50 }, () => '1') }).points.length, GRAPHING_LIMITS.maxPoints);
  assert.deepEqual(readTable(null).points, []);
  // Rows of the list are read by kind.
  const parsed = parseCalculatorRows([{ text: 'y=2x' }, { type: 'table', x: ['1'], y: ['2'] }, { text: '(0,0)' }]);
  assert.deepEqual(parsed.map((entry) => entry.kind), [ENTRY_KINDS.FUNCTION, ENTRY_KINDS.POINTS, ENTRY_KINDS.POINTS]);
});

test('zoom to fit shows every plotted point with room round it', () => {
  const box = fitViewport([{ x: 1, y: 2 }, { x: 5, y: 20 }]);
  const [left, top, right, bottom] = box;
  assert.ok(left < 1 && right > 5 && bottom < 2 && top > 20);
  assert.ok(Math.abs((1 - left) - (right - 5)) < 1e-9, 'the same room on both sides');
  // One point, or points in a row, still get a view with width and height.
  const [l1, t1, r1, b1] = fitViewport([{ x: 3, y: 3 }]);
  assert.ok(r1 > l1 && t1 > b1 && l1 < 3 && r1 > 3);
  const flat = fitViewport([{ x: 0, y: 5 }, { x: 10, y: 5 }]);
  assert.ok(flat[1] > 5 && flat[3] < 5);
  assert.equal(fitViewport([]), null);
  assert.equal(fitViewport([{ x: Number.NaN, y: 1 }]), null);
});

test('plotted points have a number tag, can be tapped, and have no gray points of their own', () => {
  const entries = parseCalculatorRows([{ text: 'y=2x+3' }, { type: 'table', x: ['1', '3'], y: ['4', '9'] }]);
  const tag = lineTagPosition(entries[1], VIEW, 1);
  assert.ok(tag.x > 1 && tag.x < 2 && tag.y > 4 && tag.y < 5, 'beside the first point on screen');
  assert.equal(lineTagPosition(parseGraphEntry('(50,50)'), VIEW, 0), null, 'off screen: no tag');
  const scale = { unitsPerPixelX: 0.05, unitsPerPixelY: 0.05 };
  assert.deepEqual(nearestPlottedPoint(entries, { x: 3.2, y: 9.1 }, scale), { index: 1, point: { x: 3, y: 9 } });
  assert.equal(nearestPlottedPoint(entries, { x: 6, y: 6 }, scale), null);
  assert.equal(nearestPlottedPoint(entries, { x: 1, y: 4 }, {}), null, 'no scale, no guess');
  // Key points and solution hints are about lines: a row of points has none, and no line "meets" it.
  assert.deepEqual(pointsOfInterest(entries, 1, VIEW, { solutions: true }), []);
  assert.ok(pointsOfInterest(entries, 0, VIEW, { solutions: true }).every((point) => point.lines.every((line) => line === 0)));
});

test('a table is a row of the list: added, typed in cell by cell, undone, kept', () => {
  let state = createCalculatorState(['y=2x+3']);
  state = run(state, { type: 'addTable', afterId: state.rows[0].id, formula: '2x+3' });
  const table = state.rows[1];
  assert.ok(isTable(table));
  assert.deepEqual(table.x, [...TABLE_START, ''], 'x from −2 to 2, and one empty row to type the next into');
  assert.equal(table.formula, '2x+3');
  assert.equal(table.color, 'red', 'the next colour round');
  // Typing in the empty row adds the next empty row; clearing the end trims back to one.
  state = run(state, { type: 'setCell', id: table.id, column: 'x', index: 5, text: '10' });
  assert.deepEqual(state.rows[1].x.slice(-2), ['10', '']);
  state = run(state, { type: 'setCell', id: table.id, column: 'x', index: 5, text: '' });
  assert.deepEqual(state.rows[1].x, [...TABLE_START, '']);
  // A y cell cannot be typed where the column follows a rule.
  assert.equal(run(state, { type: 'setCell', id: table.id, column: 'y', index: 0, text: '7' }), state);
  // A free table: typing cells is one undo step while it goes on, a new one after leaving.
  state = run(state, { type: 'addTable' });
  const free = state.rows[2];
  assert.deepEqual([free.x, free.y, free.formula], [[''], [''], '']);
  const steps = state.past.length;
  state = run(state, { type: 'setCell', id: free.id, column: 'x', index: 0, text: '1' }, { type: 'setCell', id: free.id, column: 'y', index: 0, text: '4' });
  assert.equal(state.past.length, steps + 1);
  state = run(state, { type: 'endEdit' }, { type: 'setCell', id: free.id, column: 'x', index: 1, text: '3' });
  assert.equal(state.past.length, steps + 2);
  assert.deepEqual(state.rows[2].x, ['1', '3', '']);
  state = run(state, { type: 'undo' }, { type: 'undo' });
  assert.deepEqual(state.rows[2].x, ['']);
  // Text actions leave a table alone; hide, colour and delete work on it as on a line.
  assert.equal(run(state, { type: 'setText', id: free.id, text: 'y=x' }), state);
  assert.equal(run(state, { type: 'split', id: free.id, texts: ['a', 'b'] }), state);
  assert.equal(run(state, { type: 'toggleHidden', id: free.id }).rows[2].hidden, true);
  assert.equal(run(state, { type: 'remove', id: free.id }).rows.length, 2);
  // Bounds: twenty rows of cells of at most 24 characters.
  let long = state;
  for (let n = 0; n < 40; n += 1) long = run(long, { type: 'setCell', id: free.id, column: 'x', index: n, text: 'x'.repeat(60) });
  assert.equal(long.rows[2].x.length, GRAPHING_LIMITS.maxPoints);
  assert.ok(long.rows[2].x.every((cell) => cell.length <= 24));
  // Kept for the assignment, and read back.
  state = run(state, { type: 'setCell', id: free.id, column: 'x', index: 0, text: '1' }, { type: 'setCell', id: free.id, column: 'y', index: 0, text: '4' });
  const items = new Map();
  const storage = { getItem: (key) => (items.has(key) ? items.get(key) : null), setItem: (key, value) => items.set(key, value), removeItem: (key) => items.delete(key) };
  writeGraphingRows('k', rowsToKeep(state), storage);
  const back = createCalculatorState(readGraphingRows('k', storage));
  assert.deepEqual(rowsToKeep(back), rowsToKeep(state));
  // A list that is only an empty table is nothing to keep.
  writeGraphingRows('k', rowsToKeep(run(createCalculatorState(), { type: 'addTable' }, { type: 'remove', id: 1 })), storage);
  assert.equal(items.has('k'), false);
});

test('the panel draws points from numbers the model read, and a table cell goes through the reducer', () => {
  const panel = readFileSync(new URL('../../src/components/assessment/GraphingCalculatorPanel.jsx', import.meta.url), 'utf8');
  // (A fit follows solution hints since the review of #747: graphingCalculatorRegression.test.mjs.)
  assert.match(panel, /\(\) => parseCalculatorRows\(lines, \{ angleMode, regression: solutions === true \}\),/, 'every row is read by the model');
  const draw = region(panel, '// Draw every graphable line.', '}, [shown, lines, graphState, tone]);', 'the draw effect');
  const points = region(draw, '} else if (entry.kind === ENTRY_KINDS.POINTS) {', '\n      }', 'the points branch');
  assert.match(points, /entry\.points\.forEach\(\(\{ x, y \}\) => \{\s*const dot = board\.create\('point', \[x, y\],/);
  assert.doesNotMatch(executableSource(points), /\.text\b|\.formula\b|line\.x|line\.y/, 'no typed text reaches the board');
  assert.match(panel, /onCell=\{\(column, at, text\) => dispatch\(\{ type: 'setCell', id: line\.id, column, index: at, text \}\)\}/);
  assert.match(panel, /const fitted = fitViewport\(plottedPoints\);/);
  assert.match(panel, /\{fitted && \(\s*<button type="button" className="gc-icon-button" aria-label="Zoom to fit"/, 'Zoom to fit only when there is something to fit');
  // The table is a real table of labelled text boxes; a value it worked out is text; it computes nothing itself.
  const table = readFileSync(new URL('../../src/components/calculator/graphing/TableRow.jsx', import.meta.url), 'utf8');
  assert.match(table, /<table ref=\{tableRef\} className="gc-datatable" aria-label=\{name\}/);
  assert.match(table, /aria-label=\{`\$\{name\}, \$\{column\}, row \$\{index \+ 1\}`\}/);
  assert.match(table, /aria-invalid=\{bad \? 'true' : undefined\}/);
  assert.doesNotMatch(executableSource(table), /parseGraphEntry|readNumberEntry|evaluate\(|\bNumber\(/, 'the numbers are the model\'s');
  assert.doesNotMatch(executableSource(table), /type="number"/, 'a number input would refuse 1/2');
});

test('zoom to fit still gives a view for points very close together, or at the edge of the graph', () => {
  const close = fitViewport([{ x: 0, y: 0 }, { x: 0.0001, y: 0.0001 }]);
  assert.ok(close, 'a view, not nothing');
  assert.ok(close[2] - close[0] >= GRAPHING_LIMITS.minViewWidth && close[1] - close[3] >= GRAPHING_LIMITS.minViewWidth);
  assert.ok(close[0] < 0 && close[2] > 0.0001 && close[3] < 0 && close[1] > 0.0001, 'with both points inside it');
  const limit = GRAPHING_LIMITS.maxCoordinate;
  const far = fitViewport([{ x: limit, y: limit }, { x: limit - 10, y: limit - 10 }]);
  assert.ok(far, 'a view, not nothing');
  assert.ok(far[2] <= limit && far[1] <= limit && far[0] < limit - 10 && far[3] < limit - 10);
});

test('the keypad types into a table cell: a key goes in at the cursor, the delete key takes one away', () => {
  assert.deepEqual(applyCellKey('', 0, 0, '7'), { text: '7', caret: 1 });
  assert.deepEqual(applyCellKey('12', 1, 1, '.'), { text: '1.2', caret: 2 });
  assert.deepEqual(applyCellKey('12', 0, 2, '-'), { text: '-', caret: 1 }, 'over what is selected');
  assert.deepEqual(applyCellKey('12', 2, 2, 'Backspace'), { text: '1', caret: 1 });
  assert.deepEqual(applyCellKey('12', 0, 0, 'Backspace'), { text: '12', caret: 0 });
  assert.deepEqual(applyCellKey('12', 0, 2, 'Backspace'), { text: '', caret: 0 });
  assert.deepEqual(applyCellKey('12', 1, 1, 'ArrowLeft'), { text: '12', caret: 0 });
  assert.deepEqual(applyCellKey('12', 1, 1, 'ArrowRight'), { text: '12', caret: 2 });
  assert.deepEqual(applyCellKey('', 0, 0, { insert: 'sqrt()', inside: 5 }), { text: 'sqrt()', caret: 5 });
  assert.deepEqual(applyCellKey('1', 1, 1, 'Enter'), { move: 'down' });
  assert.deepEqual(applyCellKey('1'.repeat(24), 24, 24, '2'), { text: '1'.repeat(24), caret: 24 }, 'a full cell takes no more');
  // The table hands the panel the same handle a line does, so the keypad's press reaches it.
  const table = executableSource(readFileSync(new URL('../../src/components/calculator/graphing/TableRow.jsx', import.meta.url), 'utf8'));
  assert.match(table, /useImperativeHandle\(handleRef, \(\) => \{/);
  assert.match(table, /const next = applyCellKey\(cell\.value, cell\.selectionStart, cell\.selectionEnd, key,/);
  assert.match(table, /if \(next\.text !== cell\.value\) onCell\(column, index, next\.text\);/);
  const panel = readFileSync(new URL('../../src/components/assessment/GraphingCalculatorPanel.jsx', import.meta.url), 'utf8');
  const mounted = region(panel, '<TableRow', '/>', 'the mounted table');
  assert.match(mounted, /handleRef=\{\(handle\) => \{\s*if \(handle\) lineHandles\.current\.set\(line\.id, handle\);/);
});
