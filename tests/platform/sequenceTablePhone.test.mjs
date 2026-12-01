// SEQUENCES ON A PHONE, AND ONE LABEL FOR THE CHANGE BOX (Thanksgiving packet
// tool check, 2026-11-21: on a phone the table showed terms 1 to 4 and term 5
// was off the side behind a sideways scroll; the box read "Common change",
// then "Common difference" or "Common ratio" once a family was chosen).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sequenceTableStacks, sequenceTableWidth, PANEL_PADDING } from '../../src/tools/sequenceExplorer/sequenceTableLayout.js';
import { executableSource, region } from './helpers/sourceContract.mjs';

const source = readFileSync(new URL('../../src/tools/sequenceExplorer/SequenceExplorer.jsx', import.meta.url), 'utf8');
const code = executableSource(source);

test('at phone width the table stands up; where the row of boxes fits, it stays a row', () => {
  for (const phone of [320, 360, 390, 414]) assert.equal(sequenceTableStacks(5, phone), true, `${phone}px, five terms`);
  assert.equal(sequenceTableStacks(5, 1366), false);
  assert.equal(sequenceTableStacks(8, 1366), false);
  assert.ok(sequenceTableWidth(5) + PANEL_PADDING > 390, 'five boxes in a row are wider than a 390px phone leaves');
  assert.equal(sequenceTableStacks(5, 0), false, 'no width known: the row, as before');
});

test('the stacked table puts every term in its own row with the same input', () => {
  const bridge = region(code, 'function FullSequenceBridge', '\nfunction ', 'the full bridge');
  assert.match(bridge, /const stacked = sequenceTableStacks\(count, useViewportWidth\(\)\)/);
  const stackedTable = region(bridge, 'data-sequence-table="stacked"', '</table>', 'the stacked table');
  assert.match(stackedTable, /rows\.map\(\(row, index\) => \(\s*<tr key=\{row\.n\}>[\s\S]*\{tableInput\(row, index\)\}/);
  // The row form uses the same input, so the two cannot drift apart.
  assert.equal((bridge.match(/\{tableInput\(row, index\)\}/g) || []).length, 2);
});

test('the change box has one label whichever family is chosen', () => {
  assert.match(code, /export const COMMON_CHANGE_LABEL = 'Common difference or ratio'/);
  assert.doesNotMatch(code, /'difference' : kindAnswer === 'geometric' \? 'ratio' : 'change'/);
  assert.equal((code.match(/\{COMMON_CHANGE_LABEL\}/g) || []).length, 2, 'both views that ask for it');
});
