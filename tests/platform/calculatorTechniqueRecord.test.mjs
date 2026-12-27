/*
 * THE TECHNIQUE RECORD (design section 2.1): only the calculator's state and
 * named actions, never keystrokes; every field bounded; at most 12,000
 * characters of JSON; it always fits a tool response.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  TECHNIQUE_ACTION_TYPES,
  TECHNIQUE_RECORD_LIMITS,
  appendTechniqueAction,
  applyTechniqueEvent,
  buildCalculatorTechniqueWork,
  emptyTechniqueRecord,
  sanitizeTechniqueRecord,
  techniqueNumber,
} from '../../functions/shared/calculatorTechniques/techniqueRecord.mjs';
import { TOOL_RESPONSE_LIMITS, buildToolResponse } from '../../functions/shared/serverGrading/toolResponseContract.mjs';

const LIMITS = TECHNIQUE_RECORD_LIMITS;

test('the named actions are exactly the design\'s list', () => {
  assert.deepEqual([...TECHNIQUE_ACTION_TYPES].sort(), ['line-added', 'line-edited', 'line-split', 'point-tapped', 'table-opened', 'window-set', 'zoom-fit'].sort());
});

test('no record at all is null; a record that is not an object is null', () => {
  assert.equal(sanitizeTechniqueRecord(null), null);
  assert.equal(sanitizeTechniqueRecord('keys'), null);
  assert.equal(sanitizeTechniqueRecord([1, 2]), null);
});

test('unknown fields, unknown actions and keystroke-shaped events are dropped', () => {
  const record = sanitizeTechniqueRecord({
    v: 99,
    techniqueId: 'solveByGraphingEachSide',
    keystrokes: ['0', '.', '4'],
    state: { lines: [{ id: 1, text: 'y=0.4x+15', hidden: false, color: 'red' }], tables: [], window: null, angleMode: 'radians', cursor: 4 },
    actions: [
      { type: 'key', key: '4', t: 10 },
      { type: 'keydown', t: 11 },
      { type: 'line-added', t: 12, lineId: 1, text: 'should not travel' },
      { type: 'point-tapped', t: 13, kind: 'made-up', lineIds: [1, 2], x: 1, y: 2, via: 'tap' },
    ],
  });
  assert.equal(record.v, 1);
  assert.equal('keystrokes' in record, false);
  assert.deepEqual(Object.keys(record.state).sort(), ['angleMode', 'lines', 'tables', 'window']);
  assert.deepEqual(Object.keys(record.state.lines[0]).sort(), ['hidden', 'id', 'text']);
  assert.deepEqual(record.actions.map((action) => action.type), ['line-added']);
  assert.equal('text' in record.actions[0], false);
});

test('every field is bounded', () => {
  const long = 'x'.repeat(5000);
  const record = sanitizeTechniqueRecord({
    techniqueId: long,
    state: {
      lines: Array.from({ length: 50 }, (_, index) => ({ id: index + 1, text: long, hidden: false })),
      tables: Array.from({ length: 20 }, (_, index) => ({ id: index + 100, formula: long, x: Array.from({ length: 40 }, () => long) })),
      window: { xMin: -1e300, xMax: 1e300, yMin: Number.NaN, yMax: 5 },
      angleMode: long,
    },
    actions: Array.from({ length: 500 }, (_, index) => ({ type: 'window-set', t: index * 1e12, window: { xMin: 0, xMax: 1, yMin: 0, yMax: 1 } })),
  });
  assert.ok(record.techniqueId.length <= 64);
  assert.ok(record.state.lines.length <= LIMITS.maxLines);
  record.state.lines.forEach((line) => assert.ok(line.text.length <= LIMITS.maxLineText));
  assert.ok(record.state.tables.length <= LIMITS.maxTables);
  record.state.tables.forEach((table) => {
    assert.ok(table.formula.length <= LIMITS.maxLineText);
    assert.ok(table.x.length <= LIMITS.maxTableCells);
    table.x.forEach((cell) => assert.ok(cell.length <= LIMITS.maxCellText));
  });
  assert.ok(record.actions.length <= LIMITS.maxActions);
  record.actions.forEach((action) => assert.ok(action.t >= 0 && action.t <= LIMITS.maxTime));
  assert.ok(['radians', 'degrees'].includes(record.state.angleMode));
});

test('the worst case is at most 12,000 characters, and its tool response is never oversize', () => {
  const long = '9'.repeat(5000);
  const window = { xMin: -123456.789012, xMax: 123456.789012, yMin: -123456.789012, yMax: 123456.789012 };
  const worst = sanitizeTechniqueRecord({
    techniqueId: long,
    state: {
      lines: Array.from({ length: 50 }, (_, index) => ({ id: 1_000_000 + index, text: long, hidden: true })),
      tables: Array.from({ length: 20 }, (_, index) => ({ id: 2_000_000 + index, formula: long, x: Array.from({ length: 40 }, () => long) })),
      window,
      angleMode: 'degrees',
    },
    actions: Array.from({ length: 500 }, (_, index) => ({
      type: 'point-tapped', t: 86_000_000 + index, kind: 'intersection', lineIds: [1_000_000 + index, 1_000_001 + index, 9], x: -123456.789012345, y: 123456.789012345, via: 'trace', window,
    })),
  });
  const json = JSON.stringify(worst);
  assert.ok(json.length <= LIMITS.maxJsonLength, `${json.length} characters`);
  const response = buildToolResponse({ question: { type: 'calculatorTechnique' }, toolId: 'calculatorTechnique', work: buildCalculatorTechniqueWork({ answer: long, techniqueRecord: worst }) });
  assert.equal(response.oversize, undefined);
  assert.ok(response.value.length <= TOOL_RESPONSE_LIMITS.maxJsonLength);
});

test('numbers keep 12 significant digits; nothing non-finite survives', () => {
  assert.equal(techniqueNumber(1 / 3), 0.333333333333);
  assert.equal(techniqueNumber(Number.POSITIVE_INFINITY), null);
  assert.equal(techniqueNumber(Number.NaN), null);
  assert.equal(techniqueNumber('7'), 7, 'a number the calculator wrote as text is read');
  assert.equal(techniqueNumber('seven'), null);
  assert.equal(techniqueNumber(''), null);
  assert.equal(techniqueNumber(true), null);
  assert.equal(techniqueNumber(-0), 0);
});

test('a line-edited right after an action on the same line is not added again (the line\'s text is in the state)', () => {
  let actions = appendTechniqueAction([], { type: 'line-added', t: 1, lineId: 1 });
  actions = appendTechniqueAction(actions, { type: 'line-edited', t: 2, lineId: 1 });
  actions = appendTechniqueAction(actions, { type: 'line-edited', t: 3, lineId: 1 });
  assert.deepEqual(actions.map((action) => action.type), ['line-added']);
  actions = appendTechniqueAction(actions, { type: 'line-edited', t: 4, lineId: 2 });
  assert.deepEqual(actions.map((action) => [action.type, action.lineId]), [['line-added', 1], ['line-edited', 2]]);
});

test('holding an arrow key on the trace is one action, the last place it landed', () => {
  let actions = [];
  [1, 2, 3, 4].forEach((x) => {
    actions = appendTechniqueAction(actions, { type: 'point-tapped', t: x, kind: 'traced', lineIds: [1], x, y: x * 2, via: 'trace' });
  });
  assert.equal(actions.length, 1);
  assert.equal(actions[0].x, 4);
  actions = appendTechniqueAction(actions, { type: 'point-tapped', t: 5, kind: 'traced', lineIds: [2], x: 5, y: 5, via: 'trace' });
  assert.equal(actions.length, 2);
});

test('a state event replaces the state and names what changed; nothing else is invented', () => {
  let record = emptyTechniqueRecord('solveByGraphingEachSide');
  record = applyTechniqueEvent(record, { type: 'state', lines: [{ id: 1, text: '', hidden: false }], tables: [], window: null }, 100);
  assert.deepEqual(record.actions, [], 'an empty line is not an action');
  record = applyTechniqueEvent(record, { type: 'state', lines: [{ id: 1, text: '0.4x+15=55', hidden: false }], tables: [], window: null }, 200);
  assert.deepEqual(record.actions.map((action) => action.type), ['line-added']);
  record = applyTechniqueEvent(record, { type: 'line-split', lineIds: [1, 2] }, 300);
  record = applyTechniqueEvent(record, { type: 'state', lines: [{ id: 1, text: 'y=0.4x+15', hidden: false }, { id: 2, text: 'y=55', hidden: false }], tables: [], window: null }, 301);
  assert.deepEqual(record.actions.map((action) => action.type), ['line-added', 'line-split', 'line-edited', 'line-added']);
  assert.deepEqual(record.state.lines.map((line) => line.text), ['y=0.4x+15', 'y=55']);
  record = applyTechniqueEvent(record, { type: 'unknown' }, 400);
  record = applyTechniqueEvent(record, 'key 4', 401);
  assert.equal(record.actions.length, 4);
});

test('the oldest actions give way first when the record would be too long', () => {
  const big = 'y='.padEnd(200, '1');
  const record = sanitizeTechniqueRecord({
    state: { lines: Array.from({ length: 20 }, (_, index) => ({ id: index + 1, text: big, hidden: false })), tables: [], window: null },
    actions: Array.from({ length: 60 }, (_, index) => ({ type: 'window-set', t: index, window: { xMin: -100000.123456, xMax: 100000.123456, yMin: -100000.123456, yMax: 100000.123456 } })),
  });
  assert.ok(JSON.stringify(record).length <= LIMITS.maxJsonLength);
  assert.ok(record.actions.length < 60);
  assert.equal(record.actions[record.actions.length - 1].t, 59, 'the newest is kept');
});
