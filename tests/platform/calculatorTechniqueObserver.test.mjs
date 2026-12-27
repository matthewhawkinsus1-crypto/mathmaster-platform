/*
 * THE CALCULATOR'S SIDE OF A TECHNIQUE ITEM (GraphingCalculatorPanel.jsx and
 * src/platform/calculatorTechnique/techniqueObserverBus.js).
 *
 * The calculator talks to the bus only behind the build constant, so with the
 * switch off its chunk is byte for byte today's (proved by the build compare in
 * slice-patches/README.md). While on, it sends only named actions and the
 * state when a step closes: never a key press. The browser journey
 * (tests/browser/calculatorTechnique.mjs) types an equation key by key and
 * shows nothing is recorded until the line is left.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');

const panel = read('src/components/assessment/GraphingCalculatorPanel.jsx');
const BUS_CALLS = /\b(emitTechniqueEvent|readTechniqueSnapshot|setTechniqueSnapshotSource|techniqueSnapshot)\(/g;

test('every call the calculator makes to the technique bus is behind the build constant', () => {
  const lines = panel.split('\n');
  const calls = lines.map((line, index) => ({ line, index })).filter(({ line }) => BUS_CALLS.test(line) && !line.startsWith('import '));
  BUS_CALLS.lastIndex = 0;
  assert.ok(calls.length >= 8, `found ${calls.length}`);
  calls.forEach(({ line, index }) => {
    const guarded = /globalThis\.__CALCULATOR_TECHNIQUES__/.test(line)
      || /^\s*\? \(applyView\(fitted\), emitTechniqueEvent/.test(line) && /globalThis\.__CALCULATOR_TECHNIQUES__/.test(lines[index - 1]);
    assert.ok(guarded, `line ${index + 1} calls the bus outside the switch: ${line.trim()}`);
  });
});

test('the calculator emits only named actions and closed-step state', async () => {
  const { TECHNIQUE_ACTION_TYPES } = await import('../../functions/shared/calculatorTechniques/techniqueRecord.mjs');
  const emitted = [...panel.matchAll(/emitTechniqueEvent\(\{ type: '([^']+)'/g)].map((match) => match[1]);
  assert.deepEqual([...new Set(emitted)].sort(), ['line-split', 'point-tapped', 'state', 'table-opened', 'window-set', 'zoom-fit']);
  emitted.filter((type) => type !== 'state').forEach((type) => assert.ok(TECHNIQUE_ACTION_TYPES.includes(type), type));
  // The state is sent only when no line is being typed in (lastEdit is null once a step closes).
  assert.match(panel, /if \(globalThis\.__CALCULATOR_TECHNIQUES__ && calculator\.lastEdit === null\) emitTechniqueEvent\(\{ type: 'state', \.\.\.readTechniqueSnapshot\(\) \}\);/);
  // Nothing in a key handler reaches the bus.
  const keyHandlers = [...panel.matchAll(/onKey(?:Down|Up|Press)=\{[^}]*\}/g)].map((match) => match[0]);
  keyHandlers.forEach((handler) => assert.doesNotMatch(handler, /Technique/));
});

test('the snapshot is the state the design names: lines, tables, window, angle mode', async () => {
  const { techniqueSnapshot } = await import('../../src/platform/calculatorTechnique/techniqueObserverBus.js');
  const snapshot = techniqueSnapshot(
    // Rows as graphingCalculatorState.js keeps them.
    [{ id: 1, text: 'y=0.4x+15', color: '#000', hidden: false }, { id: 2, type: 'table', text: '', formula: 'y=55', x: ['100', '101'], y: ['', ''], color: '#000', hidden: false }],
    [-10, 70, 150, -10],
    'radians',
  );
  assert.deepEqual(Object.keys(snapshot).sort(), ['angleMode', 'lines', 'tables', 'window']);
  assert.deepEqual(snapshot.window, { xMin: -10, xMax: 150, yMin: -10, yMax: 70 });
  assert.deepEqual(snapshot.lines, [{ id: 1, text: 'y=0.4x+15', hidden: false }], 'no colour, no cursor: only what the record keeps');
  assert.deepEqual(snapshot.tables, [{ id: 2, formula: 'y=55', x: ['100', '101'] }], 'a table\'s x column, never its typed y cells');
});

test('with no listener an event goes nowhere; a listener\'s fault never reaches the calculator', async () => {
  const bus = await import('../../src/platform/calculatorTechnique/techniqueObserverBus.js');
  bus.emitTechniqueEvent({ type: 'window-set' });
  const heard = [];
  const stop = bus.setTechniqueListener((event) => heard.push(event.type));
  bus.emitTechniqueEvent({ type: 'line-split' });
  bus.emitTechniqueEvent(null);
  bus.emitTechniqueEvent('key 4');
  assert.deepEqual(heard, ['line-split']);
  stop();
  bus.emitTechniqueEvent({ type: 'zoom-fit' });
  assert.deepEqual(heard, ['line-split']);
  bus.setTechniqueListener(() => { throw new Error('listener broke'); });
  assert.doesNotThrow(() => bus.emitTechniqueEvent({ type: 'zoom-fit' }));
  bus.setTechniqueListener(null);
  assert.equal(bus.readTechniqueSnapshot(), null);
  bus.setTechniqueSnapshotSource(() => { throw new Error('board gone'); });
  assert.equal(bus.readTechniqueSnapshot(), null);
  bus.setTechniqueSnapshotSource(null);
});
