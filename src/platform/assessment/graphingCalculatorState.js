/*
 * THE GRAPHING CALCULATOR'S LIST — WHAT IS ON IT, AND HOW A CHANGE IS UNDONE
 * (Desmos-like calculator, phase 2: docs/plans/2026-12-05-desmos-like-calculator.md).
 *
 * The list is a document: rows in order, each with the text the student typed,
 * the colour it is drawn in and whether it is hidden. Every change goes
 * through `calculatorReducer`, which keeps what was there before, so Undo and
 * Redo work the way they do on the test-day calculator: a whole typed line is
 * one step (typing in the same row joins the step before it), and adding,
 * deleting, hiding, recolouring a row and Clear all are each one step.
 *
 * Nothing here knows the question, the answer or the grade, and nothing here
 * is sent anywhere: the list is kept for the assignment in this tab only
 * (graphingLineMemory.js).
 *
 * A ROW IS A LINE OR A TABLE (phase 3). A table has an x column the student
 * types and a y column that is typed too (points to plot) or worked out from
 * a rule in x (`formula`, when the table was made from a line). It always
 * ends in one empty row to type the next value into.
 *
 * Pure and bounded: at most GRAPHING_LIMITS.maxEntries rows, a table at most
 * GRAPHING_LIMITS.maxPoints rows of cells of at most CELL_MAX characters, a row's text at
 * most GRAPHING_LIMITS.maxInputLength characters, at most HISTORY_LIMIT steps.
 */
import { GRAPHING_LIMITS } from './graphingCalculatorModel.js';
import { canonicalMathText } from './graphingMathText.js';

export const HISTORY_LIMIT = 100;

/*
 * The colours a row may be drawn in. Colour is never the only cue: each line
 * on the graph carries its row's number, and the row says its colour in words.
 * Each has a tone for a light surface and one for a dark one.
 */
export const ROW_COLORS = Object.freeze([
  { id: 'blue', name: 'blue', light: '#1a73e8', dark: '#8ab4f8' },
  { id: 'red', name: 'red', light: '#c5221f', dark: '#f28b82' },
  { id: 'green', name: 'green', light: '#137333', dark: '#81c995' },
  { id: 'purple', name: 'purple', light: '#8430ce', dark: '#c58af9' },
  { id: 'orange', name: 'orange', light: '#a84d00', dark: '#fcad70' },
  { id: 'black', name: 'black', light: '#202124', dark: '#e8eaed' },
]);

export const rowColor = (id) => ROW_COLORS.find((color) => color.id === id) || ROW_COLORS[0];

const clip = (text) => String(text ?? '').slice(0, GRAPHING_LIMITS.maxInputLength);

/** The colour a new row gets: the next one round from the rows already there. */
const nextColor = (rows, seed = 0) => ROW_COLORS[(rows.length + seed) % ROW_COLORS.length].id;

const makeRow = (id, text = '', color = ROW_COLORS[0].id) => ({ id, type: 'expression', text: clip(text), color, hidden: false });

export const CELL_MAX = 24;
/** The x values a table made from a line starts with, as on the test-day calculator. */
export const TABLE_START = Object.freeze(['-2', '-1', '0', '1', '2']);
const cell = (value) => String(value ?? '').slice(0, CELL_MAX);
// Two columns of the same length, ending in exactly one empty row (while there is room for one).
const tidyColumns = (x, y, formula) => {
  const xs = (Array.isArray(x) ? x : []).map(cell);
  const ys = formula ? [] : (Array.isArray(y) ? y : []).map(cell);
  let length = Math.min(GRAPHING_LIMITS.maxPoints, Math.max(xs.length, ys.length));
  while (length > 0 && !(xs[length - 1] || '').trim() && !(ys[length - 1] || '').trim()) length -= 1;
  if (length < GRAPHING_LIMITS.maxPoints) length += 1;
  const fill = (column) => Array.from({ length }, (unused, index) => column[index] || '');
  return { x: fill(xs), y: fill(ys) };
};
const makeTable = (id, color, { x = [], y = [], formula = '' } = {}) => {
  const rule = clip(formula);
  return { id, type: 'table', text: '', color, hidden: false, formula: rule, ...tidyColumns(x, y, rule) };
};
export const isTable = (row) => row?.type === 'table';

/**
 * A fresh document. `kept` is what graphingLineMemory.js read back: rows as
 * { text, color?, hidden? } (or plain strings, as before this phase).
 */
export const createCalculatorState = (kept = []) => {
  const source = (Array.isArray(kept) ? kept : []).slice(0, GRAPHING_LIMITS.maxEntries);
  const rows = [];
  source.forEach((entry, index) => {
    const row = typeof entry === 'string' ? { text: entry } : (entry || {});
    const color = ROW_COLORS.some((known) => known.id === row.color) ? row.color : nextColor(rows);
    if (row.type === 'table') {
      rows.push({ ...makeTable(index + 1, color, row), hidden: row.hidden === true });
      return;
    }
    // A line kept from before this phase ("y = 1/2x + 3") is read into the typed form.
    const made = makeRow(index + 1, canonicalMathText(row.text), ROW_COLORS.some((color) => color.id === row.color) ? row.color : nextColor(rows));
    rows.push({ ...made, hidden: row.hidden === true });
  });
  if (!rows.length) rows.push(makeRow(1));
  return { rows, nextId: rows.length + 1, past: [], future: [], lastEdit: null };
};

/** What graphingLineMemory.js keeps: the rows, without their ids. */
export const rowsToKeep = (state) => state.rows.map((row) => (isTable(row)
  ? { type: 'table', text: '', x: row.x, y: row.y, formula: row.formula, color: row.color, hidden: row.hidden }
  : { text: row.text, color: row.color, hidden: row.hidden }));

export const canUndo = (state) => state.past.length > 0;
export const canRedo = (state) => state.future.length > 0;
export const canAddRow = (state) => state.rows.length < GRAPHING_LIMITS.maxEntries;

// A change that can be undone: the rows before it join the past.
const commit = (state, rows, { nextId = state.nextId, lastEdit = null } = {}) => ({
  rows,
  nextId,
  past: [...state.past, state.rows].slice(-HISTORY_LIMIT),
  future: [],
  lastEdit,
});

/**
 * Actions:
 *   { type: 'setText', id, text }     typing in a row
 *   { type: 'add', afterId?, text? }  a new row (after `afterId`, or at the end)
 *   { type: 'addTable', afterId?, formula? }  a new table; with `formula`, of a rule in x
 *   { type: 'setCell', id, column, index, text }  typing in a table's x or y cell
 *   { type: 'addSliders', afterId, names }  a line for each letter, m = 1 (phase 5)
 *   { type: 'remove', id }            delete a row (the last one is emptied)
 *   { type: 'toggleHidden', id }
 *   { type: 'setColor', id, color }
 *   { type: 'clear' }                 Clear all: one empty row
 *   { type: 'split', id, texts }      a row becomes several (an equation's sides)
 *   { type: 'endEdit' }               the row lost focus: the next typing is a new step
 *   { type: 'undo' } | { type: 'redo' }
 */
export const calculatorReducer = (state, action) => {
  const index = state.rows.findIndex((row) => row.id === action?.id);
  switch (action?.type) {
    case 'setText': {
      if (index < 0 || isTable(state.rows[index])) return state;
      const text = clip(action.text);
      if (text === state.rows[index].text) return state;
      const rows = state.rows.map((row, at) => (at === index ? { ...row, text } : row));
      // Typing on in the same row is the same step as the typing before it.
      if (state.lastEdit === action.id && state.past.length) return { ...state, rows, future: [] };
      return commit(state, rows, { lastEdit: action.id });
    }
    case 'addTable': {
      if (!canAddRow(state)) return state;
      const after = state.rows.findIndex((row) => row.id === action.afterId);
      const at = after >= 0 ? after + 1 : state.rows.length;
      const formula = typeof action.formula === 'string' ? action.formula : '';
      const table = makeTable(state.nextId, nextColor(state.rows), formula ? { x: TABLE_START, formula } : {});
      return commit(state, [...state.rows.slice(0, at), table, ...state.rows.slice(at)], { nextId: state.nextId + 1 });
    }
    case 'addSliders': {
      const names = [...new Set((Array.isArray(action.names) ? action.names : []).filter((name) => /^[a-df-wz]$/.test(String(name))))];
      if (!names.length || state.rows.length + names.length > GRAPHING_LIMITS.maxEntries) return state;
      const after = state.rows.findIndex((row) => row.id === action.afterId);
      const at = after >= 0 ? after + 1 : state.rows.length;
      const added = [];
      names.forEach((name, offset) => added.push(makeRow(state.nextId + offset, `${name}=1`, nextColor([...state.rows, ...added]))));
      return commit(state, [...state.rows.slice(0, at), ...added, ...state.rows.slice(at)], { nextId: state.nextId + added.length });
    }
    case 'setCell': {
      const row = state.rows[index];
      const place = Number(action.index);
      if (!isTable(row) || !['x', 'y'].includes(action.column) || !Number.isInteger(place) || place < 0 || place >= GRAPHING_LIMITS.maxPoints) return state;
      if (action.column === 'y' && row.formula) return state;
      const column = [...row[action.column]];
      while (column.length <= place) column.push('');
      if (column[place] === cell(action.text)) return state;
      column[place] = cell(action.text);
      const next = { ...row, ...tidyColumns(action.column === 'x' ? column : row.x, action.column === 'y' ? column : row.y, row.formula) };
      const rows = state.rows.map((entry, at) => (at === index ? next : entry));
      // Typing on in the same table is the same step as the typing before it.
      const edit = `${row.id}:cells`;
      if (state.lastEdit === edit && state.past.length) return { ...state, rows, future: [] };
      return commit(state, rows, { lastEdit: edit });
    }
    case 'endEdit':
      return state.lastEdit === null ? state : { ...state, lastEdit: null };
    case 'add': {
      if (!canAddRow(state)) return state;
      const after = state.rows.findIndex((row) => row.id === action.afterId);
      const at = after >= 0 ? after + 1 : state.rows.length;
      const row = makeRow(state.nextId, action.text, nextColor(state.rows));
      return commit(state, [...state.rows.slice(0, at), row, ...state.rows.slice(at)], { nextId: state.nextId + 1 });
    }
    case 'remove': {
      if (index < 0) return state;
      const remaining = state.rows.filter((row) => row.id !== action.id);
      if (remaining.length) return commit(state, remaining);
      // The last row is emptied, not removed: there is always a row to type in.
      if (!isTable(state.rows[0]) && !state.rows[0].text && !state.rows[0].hidden) return state;
      return commit(state, [makeRow(state.nextId)], { nextId: state.nextId + 1 });
    }
    case 'toggleHidden':
      if (index < 0) return state;
      return commit(state, state.rows.map((row, at) => (at === index ? { ...row, hidden: !row.hidden } : row)));
    case 'setColor': {
      if (index < 0 || !ROW_COLORS.some((color) => color.id === action.color) || state.rows[index].color === action.color) return state;
      return commit(state, state.rows.map((row, at) => (at === index ? { ...row, color: action.color } : row)));
    }
    case 'clear': {
      if (state.rows.length === 1 && !isTable(state.rows[0]) && !state.rows[0].text && !state.rows[0].hidden) return state;
      return commit(state, [makeRow(state.nextId)], { nextId: state.nextId + 1 });
    }
    case 'split': {
      const texts = (Array.isArray(action.texts) ? action.texts : []).map(clip).filter((text) => text.trim());
      if (index < 0 || isTable(state.rows[index]) || texts.length < 2 || state.rows.length + texts.length - 1 > GRAPHING_LIMITS.maxEntries) return state;
      const first = { ...state.rows[index], text: texts[0] };
      const rest = [];
      texts.slice(1).forEach((text, offset) => {
        rest.push(makeRow(state.nextId + offset, text, nextColor([...state.rows, ...rest])));
      });
      return commit(state, [...state.rows.slice(0, index), first, ...rest, ...state.rows.slice(index + 1)], { nextId: state.nextId + rest.length });
    }
    case 'undo': {
      if (!canUndo(state)) return state;
      const rows = state.past[state.past.length - 1];
      return { ...state, rows, past: state.past.slice(0, -1), future: [state.rows, ...state.future].slice(0, HISTORY_LIMIT), lastEdit: null };
    }
    case 'redo': {
      if (!canRedo(state)) return state;
      const [rows, ...future] = state.future;
      return { ...state, rows, past: [...state.past, state.rows].slice(-HISTORY_LIMIT), future, lastEdit: null };
    }
    default:
      return state;
  }
};

/*
 * A SLIDER'S RANGE: −10 to 10, as on the test-day calculator, or the next ten
 * past a number typed beyond that (a = 25 runs −30 to 30). While the student
 * holds or steps the slider, `held` is the reach it had when that began, and
 * the range never shrinks under the thumb: dragging a = 25 back to 15 keeps
 * −30 to 30 until the slider is let go of, instead of jumping to −20 to 20.
 */
export const sliderReach = (value, held = 0) => Math.max(10, Math.ceil(Math.abs(Number(value) || 0) / 10) * 10, Number(held) || 0);
