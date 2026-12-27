/*
 * THE TECHNIQUE RECORD: WHAT THE CALCULATOR KEEPS WHILE A TECHNIQUE ITEM IS
 * OPEN (docs/plans/2026-12-17-staar-calculator-technique-trainings.md,
 * section 2.1).
 *
 * It rides inside the `calculatorTechnique` tool's own work, so it travels in
 * the ordinary tool response (toolResponseContract.mjs) and is kept and
 * deleted with the attempt that holds it. Nothing else stores it.
 *
 *   {
 *     v: 1,
 *     techniqueId,                       the catalog id the item names
 *     state: {                           the calculator at submit
 *       lines:  [{ id, text, hidden }]   at most 20; text at most 200 characters
 *       tables: [{ id, formula, x }]     at most 6; a table of a line's rule and its x cells (at most 10)
 *       window: { xMin, xMax, yMin, yMax }
 *       angleMode: 'radians' | 'degrees'
 *     },
 *     actions: [                         the named actions, oldest first, at most 60 (the most recent are kept)
 *       { type: 'line-added',   t, lineId }
 *       { type: 'line-edited',  t, lineId }               one per line between two other actions (coalesced)
 *       { type: 'line-split',   t, lineIds }              "Make each side its own line"
 *       { type: 'window-set',   t, window }               the Window boxes applied
 *       { type: 'zoom-fit',     t, window }
 *       { type: 'table-opened', t, tableId }
 *       { type: 'point-tapped', t, kind, lineIds, x, y, via, window }
 *            kind: a gray point's kind ('intersection', 'solution', 'x-intercept', ...) or 'traced'
 *            via:  'tap' (a gray point, by pointer or by its keyboard button) | 'trace' (the arrow keys or a tap on a line)
 *     ],
 *   }
 *
 * NEVER KEYSTROKES. No action is made from a key press inside a line: a
 * line's text is read when the student leaves it (or the step otherwise
 * closes), and only the text that is there then is kept. No cursor moves, no
 * pans, no timings between keys. `t` is milliseconds since the item opened.
 *
 * At most TECHNIQUE_RECORD_LIMITS.maxJsonLength characters of JSON (half of
 * TOOL_RESPONSE_LIMITS.maxJsonLength): over it, the oldest actions are dropped
 * until it fits. The server never trusts the browser's copy of these bounds:
 * every grader reads the record through sanitizeTechniqueRecord.
 *
 * Pure.
 */

export const TECHNIQUE_RECORD_VERSION = 1;

export const TECHNIQUE_RECORD_LIMITS = /* @__PURE__ */ Object.freeze({
  maxLines: 20,
  maxLineText: 200,
  maxTables: 6,
  maxTableCells: 10,
  maxCellText: 12,
  maxActions: 60,
  maxLineIds: 2,
  maxTime: 86_400_000,
  maxJsonLength: 12_000,
});

export const TECHNIQUE_ACTION_TYPES = /* @__PURE__ */ Object.freeze([
  'line-added',
  'line-edited',
  'line-split',
  'window-set',
  'zoom-fit',
  'table-opened',
  'point-tapped',
]);

export const TECHNIQUE_POINT_KINDS = /* @__PURE__ */ Object.freeze([
  'intersection',
  'solution',
  'x-intercept',
  'y-intercept',
  'minimum',
  'maximum',
  'traced',
]);

export const TECHNIQUE_POINT_ROUTES = /* @__PURE__ */ Object.freeze(['tap', 'trace']);

const ACTION_TYPES = /* @__PURE__ */ new Set(TECHNIQUE_ACTION_TYPES);
const POINT_KINDS = /* @__PURE__ */ new Set(TECHNIQUE_POINT_KINDS);
const POINT_ROUTES = /* @__PURE__ */ new Set(TECHNIQUE_POINT_ROUTES);

const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const list = (value) => (Array.isArray(value) ? value : []);
const clipText = (value, max) => (typeof value === 'string' ? value.slice(0, max) : '');

/** A finite number, to 12 significant digits, or null. */
export const techniqueNumber = (value) => {
  const number = typeof value === 'number' ? value : (typeof value === 'string' && value.trim() !== '' ? Number(value) : Number.NaN);
  if (!Number.isFinite(number)) return null;
  const tidy = Number(number.toPrecision(12));
  return tidy === 0 ? 0 : tidy;
};

const lineId = (value) => {
  const id = Math.floor(Number(value));
  return Number.isInteger(id) && id > 0 && id < 10_000 ? id : null;
};

const time = (value) => {
  const t = Math.floor(Number(value));
  return Number.isFinite(t) ? Math.max(0, Math.min(TECHNIQUE_RECORD_LIMITS.maxTime, t)) : 0;
};

/** A window: four finite numbers with xMin < xMax and yMin < yMax, or null. */
export const techniqueWindow = (value) => {
  if (!isObject(value)) return null;
  const window = {
    xMin: techniqueNumber(value.xMin),
    xMax: techniqueNumber(value.xMax),
    yMin: techniqueNumber(value.yMin),
    yMax: techniqueNumber(value.yMax),
  };
  if (Object.values(window).some((number) => number === null)) return null;
  if (!(window.xMin < window.xMax) || !(window.yMin < window.yMax)) return null;
  return window;
};

const sanitizeAction = (raw) => {
  if (!isObject(raw) || !ACTION_TYPES.has(raw.type)) return null;
  const base = { type: raw.type, t: time(raw.t) };
  switch (raw.type) {
    case 'line-added':
    case 'line-edited': {
      const id = lineId(raw.lineId);
      return id === null ? null : { ...base, lineId: id };
    }
    case 'line-split': {
      const ids = list(raw.lineIds).map(lineId).filter((id) => id !== null).slice(0, TECHNIQUE_RECORD_LIMITS.maxLineIds);
      return ids.length ? { ...base, lineIds: ids } : null;
    }
    case 'window-set':
    case 'zoom-fit': {
      const window = techniqueWindow(raw.window);
      return window ? { ...base, window } : null;
    }
    case 'table-opened': {
      const id = lineId(raw.tableId);
      return id === null ? null : { ...base, tableId: id };
    }
    case 'point-tapped': {
      const x = techniqueNumber(raw.x);
      const y = techniqueNumber(raw.y);
      if (x === null || y === null) return null;
      const kind = POINT_KINDS.has(raw.kind) ? raw.kind : null;
      const via = POINT_ROUTES.has(raw.via) ? raw.via : null;
      if (!kind || !via) return null;
      const ids = list(raw.lineIds).map(lineId).filter((id) => id !== null).slice(0, TECHNIQUE_RECORD_LIMITS.maxLineIds);
      return { ...base, kind, lineIds: ids, x, y, via, window: techniqueWindow(raw.window) };
    }
    default:
      return null;
  }
};

const sanitizeState = (raw) => {
  const state = isObject(raw) ? raw : {};
  const seen = /* @__PURE__ */ new Set();
  const lines = list(state.lines)
    .map((line) => (isObject(line) ? { id: lineId(line.id), text: clipText(line.text, TECHNIQUE_RECORD_LIMITS.maxLineText), hidden: line.hidden === true } : null))
    .filter((line) => line && line.id !== null && !seen.has(line.id) && seen.add(line.id))
    .slice(0, TECHNIQUE_RECORD_LIMITS.maxLines);
  const tables = list(state.tables)
    .map((table) => (isObject(table) ? {
      id: lineId(table.id),
      formula: clipText(table.formula, TECHNIQUE_RECORD_LIMITS.maxLineText),
      x: list(table.x).slice(0, TECHNIQUE_RECORD_LIMITS.maxTableCells).map((cell) => clipText(String(cell ?? ''), TECHNIQUE_RECORD_LIMITS.maxCellText)),
    } : null))
    .filter((table) => table && table.id !== null)
    .slice(0, TECHNIQUE_RECORD_LIMITS.maxTables);
  return {
    lines,
    tables,
    window: techniqueWindow(state.window),
    angleMode: state.angleMode === 'degrees' ? 'degrees' : 'radians',
  };
};

/**
 * The record, bounded: every field checked, unknown fields dropped, at most
 * maxJsonLength characters of JSON. null when there is no record at all.
 */
export const sanitizeTechniqueRecord = (raw) => {
  if (!isObject(raw)) return null;
  const record = {
    v: TECHNIQUE_RECORD_VERSION,
    techniqueId: clipText(raw.techniqueId, 64),
    state: sanitizeState(raw.state),
    actions: list(raw.actions).map(sanitizeAction).filter(Boolean).slice(-TECHNIQUE_RECORD_LIMITS.maxActions),
  };
  while (record.actions.length && JSON.stringify(record).length > TECHNIQUE_RECORD_LIMITS.maxJsonLength) {
    record.actions = record.actions.slice(1);
  }
  return record;
};

/**
 * Append one action to a record's action list as the recorder does: a
 * `line-edited` right after an action for the same line replaces nothing but
 * is dropped (the line's text is in the state), and a traced point replaces a
 * traced point just before it on the same line, so holding an arrow key is one
 * action, not one per press. Returns a new list; never more than maxActions.
 */
export const appendTechniqueAction = (actions, raw) => {
  const action = sanitizeAction(raw);
  const before = list(actions);
  if (!action) return before;
  const last = before[before.length - 1];
  if (action.type === 'line-edited' && last && ['line-added', 'line-edited'].includes(last.type) && last.lineId === action.lineId) {
    return before;
  }
  if (action.type === 'point-tapped' && action.via === 'trace' && last?.type === 'point-tapped' && last.via === 'trace'
    && JSON.stringify(last.lineIds) === JSON.stringify(action.lineIds)) {
    return [...before.slice(0, -1), action];
  }
  return [...before, action].slice(-TECHNIQUE_RECORD_LIMITS.maxActions);
};

/** The tool's work: the answer box and the record. One builder for Check, the live report and the tests. */
export const buildCalculatorTechniqueWork = ({ answer = '', techniqueRecord = null } = {}) => ({
  answer: clipText(String(answer ?? ''), 64),
  techniqueRecord: sanitizeTechniqueRecord(techniqueRecord),
});

const emptyState = () => ({ lines: [], tables: [], window: null, angleMode: 'radians' });

/** A new record for one technique. */
export const emptyTechniqueRecord = (techniqueId = '') => ({
  v: TECHNIQUE_RECORD_VERSION,
  techniqueId: clipText(String(techniqueId ?? ''), 64),
  state: emptyState(),
  actions: [],
});

/**
 * One event from the calculator (techniqueObserverBus.js) applied to a record,
 * at `t` milliseconds since the item opened. A `state` event replaces the
 * state and adds `line-added` for a line that has text for the first time and
 * `line-edited` for a line whose text changed; every other event is a named
 * action. Anything else is ignored. Pure: returns a new record.
 */
export const applyTechniqueEvent = (record, event, t = 0) => {
  const current = sanitizeTechniqueRecord(record) || emptyTechniqueRecord();
  if (!isObject(event)) return current;
  if (event.type === 'state') {
    const next = sanitizeState(event);
    let actions = current.actions;
    const before = new Map(current.state.lines.map((line) => [line.id, line.text]));
    next.lines.forEach((line) => {
      const had = before.get(line.id);
      if (!line.text.trim()) return;
      if (had === undefined || !had.trim()) actions = appendTechniqueAction(actions, { type: 'line-added', t, lineId: line.id });
      else if (had !== line.text) actions = appendTechniqueAction(actions, { type: 'line-edited', t, lineId: line.id });
    });
    return sanitizeTechniqueRecord({ ...current, state: next, actions });
  }
  return sanitizeTechniqueRecord({ ...current, actions: appendTechniqueAction(current.actions, { ...event, t }) });
};
