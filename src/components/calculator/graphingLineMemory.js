/*
 * THE GRAPHING CALCULATOR'S LINES, KEPT FOR THE ASSIGNMENT (TL18, C1-48).
 *
 * On an ordinary assignment the calculator lives inside the per-question
 * QuestionEngine, so the lines a student typed vanished on the next question;
 * a secure test keeps them because its panel stays mounted. Now the typed
 * lines are kept for the assignment in this tab (sessionStorage): plain text
 * (with each row's colour and whether it is hidden), at most twenty lines of
 * at most 200 characters, nothing about the question.
 * A storage that is unavailable or full is simply not used.
 */
import { parseQuestionDraftKey } from '../../questionDraftStorage.js';

export const GRAPHING_LINES_MAX = 20;
const LINE_TEXT_MAX = 200;
const PREFIX = 'mm.graphingLines';

const sessionStore = () => {
  try { return typeof window !== 'undefined' ? window.sessionStorage : null; } catch { return null; }
};

/** One key per student, assignment and session bucket; null where there is no assignment draft key. */
export const graphingLinesKeyFor = (draftKey) => {
  const parsed = parseQuestionDraftKey(draftKey);
  if (!parsed?.studentId || !parsed?.assignmentId) return null;
  return [PREFIX, parsed.studentId, parsed.assignmentId, parsed.sessionBucket || 'graded'].map(encodeURIComponent).join(':');
};

// A row as kept: its text, and (since the Desmos-like calculator, phase 2) its
// colour and whether it is hidden. A row kept before then is a plain string.
const cells = (value) => (Array.isArray(value) ? value : []).filter((cell) => typeof cell === 'string').map((cell) => cell.slice(0, 24)).slice(0, GRAPHING_LINES_MAX);
const look = (row) => ({
  ...(typeof row.color === 'string' ? { color: row.color.slice(0, 20) } : null),
  ...(row.hidden === true ? { hidden: true } : null),
});
// A table (phase 3): its two columns as typed, and the rule its y column follows, if it has one.
const cleanTable = (row) => ({
  type: 'table',
  text: '',
  x: cells(row.x),
  y: cells(row.y),
  ...(typeof row.formula === 'string' && row.formula ? { formula: row.formula.slice(0, LINE_TEXT_MAX) } : null),
  ...look(row),
});
const cleanRows = (value) => (Array.isArray(value) ? value : [])
  .map((row) => (typeof row === 'string' ? { text: row } : row))
  .filter((row) => row && typeof row === 'object' && (typeof row.text === 'string' || row.type === 'table'))
  .map((row) => (row.type === 'table' ? cleanTable(row) : { text: row.text.slice(0, LINE_TEXT_MAX), ...look(row) }))
  .slice(0, GRAPHING_LINES_MAX);
const holdsSomething = (row) => (row.type === 'table' ? Boolean(row.formula) || [...row.x, ...row.y].some((cell) => cell.trim()) : Boolean(row.text.trim()));

/** The rows kept under `key`: [{ text, color?, hidden? }]. */
export const readGraphingRows = (key, storage = sessionStore()) => {
  if (!key || !storage) return [];
  try {
    return cleanRows(JSON.parse(storage.getItem(key) || '[]'));
  } catch {
    return [];
  }
};

export const writeGraphingRows = (key, rows, storage = sessionStore()) => {
  if (!key || !storage) return;
  try {
    const kept = cleanRows(rows);
    if (kept.some(holdsSomething)) storage.setItem(key, JSON.stringify(kept));
    else storage.removeItem(key);
  } catch {
    // Full or blocked storage: the lines live for this question, as before.
  }
};

/** The kept lines' text alone. */
export const readGraphingLines = (key, storage = sessionStore()) => readGraphingRows(key, storage).map((row) => row.text);

export const writeGraphingLines = (key, texts, storage = sessionStore()) => (
  writeGraphingRows(key, (Array.isArray(texts) ? texts : []).filter((text) => typeof text === 'string'), storage)
);
