// Grade Export: "112 finalized grades · No finalized grade could be produced yet"
// contradicted itself. The sentence is said only of a lesson with no finalized grade.
import test from 'node:test';
import assert from 'node:assert/strict';
import { EXPORT_STATUS, exportStatusLabel } from '../../src/platform/gradeTransfer/gradeTransferHistory.js';

const said = (fullRowCount) => exportStatusLabel({ status: EXPORT_STATUS.NEEDS_REVIEW, fullRowCount });

test('a lesson with finalized grades is not told it has none', () => {
  assert.equal(said(112).detail, 'Open the grades to check.');
  assert.equal(said(1).detail, 'Open the grades to check.');
  assert.equal(said(112).label, 'Needs review');
});

test('a lesson with no finalized grade still says so', () => {
  assert.equal(said(0).detail, 'No finalized grade could be produced yet. Open the grades to check.');
  assert.equal(said(undefined).detail, 'No finalized grade could be produced yet. Open the grades to check.');
});
