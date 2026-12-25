// THE GRAPHING CALCULATOR DRAWS NOTHING WHILE ITS GRAPH HAS NO SIZE.
//
// In a Test on a small phone held sideways, the toolbar and the keypad leave the graph no height. JSXGraph throws when
// it draws a curve on a board without height, and the throw took the whole page: the question, the timer and Submit.
//
// The behaviour is shown in a real browser: secureExamNavigation.mjs types sideways and turns the phone (CI runs it),
// and graphingCalculatorNoRoom.mjs walks nine phone sizes in a Test and in a lesson. Node cannot render the .jsx, so
// this keeps a new effect from drawing on the board without asking first.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { executableSource, region } from './helpers/sourceContract.mjs';

const source = readFileSync(new URL('../../src/components/assessment/GraphingCalculatorPanel.jsx', import.meta.url), 'utf8');
const code = executableSource(source);

test('a graph has room only with a width and a height', () => {
  const text = code.match(/const hasRoom = (\(box\) => [^;]+);/)?.[1];
  assert.ok(text, 'hasRoom is gone');
  const hasRoom = new Function(`return ${text};`)();
  assert.equal(hasRoom({ clientWidth: 300, clientHeight: 150 }), true);
  assert.equal(hasRoom({ clientWidth: 300, clientHeight: 0 }), false);
  assert.equal(hasRoom({ clientWidth: 0, clientHeight: 150 }), false);
  assert.equal(hasRoom(null), false);
});

test('the graph is not ready while it has no size, and ready again when it has one', () => {
  const text = code.match(/const graphState = ([^;]+);/)?.[1];
  assert.ok(text, 'graphState is not worked out from the size');
  const ready = new Function('boardState', 'boardSize', `return ${text};`);
  assert.equal(ready('ready', { width: 300, height: 150 }), 'ready');
  assert.notEqual(ready('ready', { width: 300, height: 0 }), 'ready');
  assert.notEqual(ready('ready', { width: 0, height: 0 }), 'ready');
  assert.equal(ready('failed', { width: 300, height: 0 }), 'failed');
  // The page's own words go by the board alone: no room is not "Loading the graph…".
  assert.match(code, /\{boardState !== 'ready' && \(/);
});

test('every effect that draws asks for a board with room, and runs again when there is room', () => {
  const effects = code.split(/\n {2}useEffect\(/).slice(1).map((part) => part.slice(0, part.search(/\n {2}\}, \[[^\]]*\]\);/) + 200));
  const drawing = effects.filter((effect) => /board\.suspendUpdate\(\)/.test(effect));
  assert.equal(drawing.length, 4, 'the lines, the shaded sides, the bolder line and the traced point');
  for (const effect of drawing) {
    assert.match(effect, /const board = boardToDraw\(\);\s*if \(!board\) return;[\s\S]*board\.suspendUpdate\(\)/);
    assert.match(effect.match(/\n {2}\}, \[([^\]]*)\]\);/)[1], /\bgraphState\b/);
  }
});

test('a board of another size than its box is given that size and the view before it is drawn on', () => {
  const ask = executableSource(region(source, 'const boardToDraw = () => {', '\n  // Draw every graphable line', 'boardToDraw'));
  assert.match(ask, /!hasRoom\(box\)\) return null;[\s\S]*if \(board\.canvasWidth !== box\.clientWidth \|\| board\.canvasHeight !== box\.clientHeight\) \{\s*board\.resizeContainer\([\s\S]*board\.setBoundingBox\(viewRef\.current, false\);[\s\S]*return board;/);
});

test('the panel alone sizes the board, at every size it hears of, and keeps the last size with room', () => {
  assert.match(code, /\bresize: \{ enabled: false \}/);
  assert.match(code, /if \(!\(boardSize\.width > 0\) \|\| !\(boardSize\.height > 0\)\) return;\s*sizeRef\.current = boardSize;\s*boardToDraw\(\);/);
});

test('the view is never set on a board without room', () => {
  assert.match(code, /if \(hasRoom\(boardBoxRef\.current\)\) boardRef\.current\?\.setBoundingBox\(next, false\);/);
});
