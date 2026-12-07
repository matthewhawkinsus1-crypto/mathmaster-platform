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
 * Pure and bounded: at most GRAPHING_LIMITS.maxEntries rows, a row's text at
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

/**
 * A fresh document. `kept` is what graphingLineMemory.js read back: rows as
 * { text, color?, hidden? } (or plain strings, as before this phase).
 */
export const createCalculatorState = (kept = []) => {
  const source = (Array.isArray(kept) ? kept : []).slice(0, GRAPHING_LIMITS.maxEntries);
  const rows = [];
  source.forEach((entry, index) => {
    const row = typeof entry === 'string' ? { text: entry } : (entry || {});
    // A line kept from before this phase ("y = 1/2x + 3") is read into the typed form.
    const made = makeRow(index + 1, canonicalMathText(row.text), ROW_COLORS.some((color) => color.id === row.color) ? row.color : nextColor(rows));
    rows.push({ ...made, hidden: row.hidden === true });
  });
  if (!rows.length) rows.push(makeRow(1));
  return { rows, nextId: rows.length + 1, past: [], future: [], lastEdit: null };
};

/** What graphingLineMemory.js keeps: the rows, without their ids. */
export const rowsToKeep = (state) => state.rows.map(({ text, color, hidden }) => ({ text, color, hidden }));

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
      if (index < 0) return state;
      const text = clip(action.text);
      if (text === state.rows[index].text) return state;
      const rows = state.rows.map((row, at) => (at === index ? { ...row, text } : row));
      // Typing on in the same row is the same step as the typing before it.
      if (state.lastEdit === action.id && state.past.length) return { ...state, rows, future: [] };
      return commit(state, rows, { lastEdit: action.id });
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
      if (!state.rows[0].text && !state.rows[0].hidden) return state;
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
      if (state.rows.length === 1 && !state.rows[0].text && !state.rows[0].hidden) return state;
      return commit(state, [makeRow(state.nextId)], { nextId: state.nextId + 1 });
    }
    case 'split': {
      const texts = (Array.isArray(action.texts) ? action.texts : []).map(clip).filter((text) => text.trim());
      if (index < 0 || texts.length < 2 || state.rows.length + texts.length - 1 > GRAPHING_LIMITS.maxEntries) return state;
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
