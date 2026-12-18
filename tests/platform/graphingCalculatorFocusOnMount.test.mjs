/*
 * THE GRAPHING CALCULATOR GIVES THE FOCUS TO A NEW ROW WHEN IT IS DRAWN.
 *
 * A row added by Enter, by the Add menu or as a table, and the row the focus
 * moves to after a removal, used to get the focus in a requestAnimationFrame
 * callback. A frame that comes late (a loaded Chromebook redrawing a graph,
 * over about 100 ms) let a quick typist's first key land in the row they had
 * just left. The panel now keeps where the focus goes next and carries it out
 * after the change is drawn (a layout effect), before the browser takes the
 * next key; the frame stays only as the backstop.
 *
 * The behaviour is shown in a real browser (graphingCalculatorDesmos.mjs, the
 * phase that holds every animation frame back 250 ms and types at once after
 * Enter, Add > Line, Add > Table, Remove and Clear all). Node cannot render the
 * .jsx, so this keeps the wiring from being undone, anchored to the code that
 * does the work.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { executableSource, region } from './helpers/sourceContract.mjs';

const source = readFileSync(new URL('../../src/components/assessment/GraphingCalculatorPanel.jsx', import.meta.url), 'utf8');
const code = executableSource(source);

test('the focus is carried out after every drawing of the panel, not only at a frame', () => {
  assert.match(code, /import React, \{[^}]*\buseLayoutEffect\b[^}]*\} from 'react';/);
  assert.match(code, /useLayoutEffect\(\(\) => \{ carryOutFocus\(false\); \}\);/);
  const carry = region(source, 'const carryOutFocus = useCallback((final) => {', '\n  // After every drawing of the panel', 'carryOutFocus');
  assert.match(executableSource(carry), /lineHandles\.current\.get\(want\.id\)/);
  assert.match(executableSource(carry), /\[data-cell="\$\{want\.cell\}"\]/);
  // A table's first cell is looked up inside this panel, never in the whole page: another calculator (or a
  // table elsewhere) on the page could hold a row with the same id.
  assert.match(executableSource(carry), /want\.cell\s*\?\s*panelRef\.current\?\.querySelector\(`\[data-graphing-row-id="\$\{want\.id\}"\] \[data-cell="\$\{want\.cell\}"\]`\)/);
  assert.doesNotMatch(executableSource(carry), /document\.querySelector/);
  assert.match(executableSource(carry), /target\.focus\(\)/);
});

test('the frame is only the backstop: it carries out what is still waiting, once', () => {
  const request = region(source, 'const requestFocus = useCallback((want) => {', '\n  const focusLine = ', 'requestFocus');
  assert.match(executableSource(request), /pendingFocusRef\.current = want;/);
  assert.match(executableSource(request), /requestAnimationFrame\?\.\(\(\) => \{ if \(pendingFocusRef\.current === want\) carryOutFocus\(true\); \}\)/);
});

test('every way a row is added, and a removal, ask for the focus through it', () => {
  assert.match(code, /const focusLine = useCallback\(\(id\) => requestFocus\(\{ id \}\), \[requestFocus\]\);/);
  const table = region(source, 'const addTable = (afterId = null, formula = \'\') => {', '\n  // Zoom to fit', 'addTable');
  assert.match(executableSource(table), /requestFocus\(\{ id, cell: 'x-0' \}\)/);
  const add = region(source, 'const addLine = (afterId = null) => {', '\n  // The button pressed goes with its line', 'addLine');
  assert.match(executableSource(add), /dispatch\(\{ type: 'add', afterId \}\);[\s\S]*focusLine\(id\);/);
  const remove = region(source, 'const removeLine = (id) => {', '\n  const undo = ', 'removeLine');
  assert.match(executableSource(remove), /requestFocus\(\{ id: targetId, orElse: true \}\)/);
  // None of them waits for a frame on its own.
  for (const [name, part] of [['addTable', table], ['addLine', add], ['removeLine', remove]]) {
    assert.doesNotMatch(executableSource(part), /requestAnimationFrame/, `${name} has its own frame wait`);
  }
});
