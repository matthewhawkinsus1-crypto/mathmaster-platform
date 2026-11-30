import test from 'node:test';
import assert from 'node:assert/strict';

import { componentSource, executableSource, region } from './helpers/sourceContract.mjs';
import { choiceSeed, stableShuffleChoices } from '../../src/platform/interaction/choiceOptions.js';
import { loadLanguagePack, translateWithPack } from '../../src/platform/language/translationProviders.js';

// Thanksgiving packet tool check (docs/reviews/2026-11-21-thanksgiving-packet-
// tool-check.md, "Tool quirks and upgrade ideas"): the Multiple
// Representations board, the table workbench and the data lab.

const board = () => executableSource(componentSource('src/tools/representationBridge/LinearMultipleRepresentationsBoard.jsx'));

test('board: with unlimited tries, an unfinished board is not offered "Submit anyway"', () => {
  const source = board();
  // The warning that names the empty parts, and its two buttons.
  const warning = region(source, '{confirmSubmit && emptyParts.length ? (', ') : null}', 'unfinished-board warning');
  assert.match(warning, /Keep working/);
  // "Submit anyway" is there only when tries run out: with unlimited tries it
  // could only record a sure miss.
  assert.match(warning, /triesUnlimited \? null : <button[^>]*onClick=\{doSubmit\}[^>]*>Submit anyway<\/button>/);
  assert.match(source, /const \{[^}]*\btriesUnlimited\b[^}]*\} = useToolRuntimeContext\(\)/, 'the board reads the host\'s tries');

  // The host says so: QuestionEngine passes its own try cost's kind.
  const engine = executableSource(componentSource('src/QuestionEngine.jsx'));
  const provider = region(engine, '<ToolRuntimeProvider\n          showImmediateFeedback={showOutcomeFeedback && !serverGrading}', '>', 'tool runtime provider');
  assert.match(provider, /triesUnlimited=\{tryCost\.kind === 'unlimited'\}/);
  const runtime = executableSource(componentSource('src/tools/shared/ToolRuntimeContext.jsx'));
  assert.match(runtime, /triesUnlimited: triesUnlimited === true/);
});

test('board: each list of meanings is shown in a stable shuffled order, not the authored one', () => {
  const source = board();
  const choices = region(source, 'const contextChoices = useMemo(', '}, [contextData', 'meaning choices');
  assert.match(choices, /stableShuffleChoices\(authored, choiceSeed\(meaningsSeedOwner, 'lmr-meaning', key\)\)/);
  // The select shows the shuffled list and records the meaning's words: the
  // order cannot change a verdict.
  assert.match(source, /choices\.map\(\(option\) => <option key=\{option\} value=\{option\}>/);

  // The helper never leaves the authored first meaning first, and is stable.
  const authored = ['y goes up 3 for each hour', 'y starts at 3', 'x goes up 3', 'the total after 3 hours'];
  const seed = choiceSeed('tg-u4-q1', 'lmr-meaning', 'slopeMeaning');
  const once = stableShuffleChoices(authored, seed);
  assert.notEqual(once[0], authored[0]);
  assert.deepEqual(stableShuffleChoices(authored, seed), once, 'same order on every load');
  assert.deepEqual([...once].sort(), [...authored].sort(), 'same meanings');
});

test('table workbench: one line above the rows says how an interval is made', () => {
  const source = executableSource(componentSource('src/tools/linearTableWorkbench/LinearTableWorkbench.jsx'));
  assert.match(source, /const TWO_ROWS_INSTRUCTION = 'Select two rows to compare them \(click or tap, or Tab to a row and press Enter\)\.';/);
  // Between the table's panel title and the row buttons.
  const table = region(source, '<Panel title={`Table (${rows.length} rows)`}>', 'onClick={() => toggleRow(index)}', 'table panel');
  assert.match(table, /<p data-table-row-instruction="true"[^>]*>\{TWO_ROWS_INSTRUCTION\}<\/p>\s*<div style=\{\{ display: 'grid'/);
});

test('data lab: on a line fit that offers regression, regression waits for one move of the line', () => {
  const source = executableSource(componentSource('src/tools/dataModeling/DataModelingLab.jsx'));
  assert.match(source, /const estimateMoved = Number\(m\) !== Number\(startingLine\.m\) \|\| Number\(b\) !== Number\(startingLine\.b\);/);
  assert.match(source, /const regressionWaitsForEstimate = lineFitRegressionTechnology && !regressionTechnologyRun && !estimateMoved;/);
  const button = region(source, '<button\n                          type="button"\n                          disabled={regressionWaitsForEstimate}', 'Run linear regression', 'run regression button');
  assert.match(button, /aria-describedby=\{regressionWaitsForEstimate \? regressionGateId : undefined\}/);
  assert.match(source, /\{regressionWaitsForEstimate \? \(\s*<div id=\{regressionGateId\}[^>]*>\{ESTIMATE_FIRST\}<\/div>/);
});

test('the new sentences have Spanish', async () => {
  const pack = await loadLanguagePack('es');
  for (const [english, spanish] of [
    ['Select two rows to compare them (click or tap, or Tab to a row and press Enter).', 'Selecciona dos filas para compararlas (haz clic o tócalas, o ve con Tab a una fila y pulsa Enter).'],
    ['Move the slope or the intercept first to make your own estimate.', 'Primero mueve la pendiente o la intersección para hacer tu propia estimación.'],
  ]) {
    assert.equal(translateWithPack(english, pack).text, spanish);
  }
});
