/*
 * HOW A STUDENT MOVES THROUGH A SECTION ON THE STAAR SCREEN, AND WHAT ITS TOOLS
 * KEEP (plan section 3, "Moving through the test" and "Tools").
 *
 * Pure: the screen (src/components/staar/StaarShell.jsx) asks, this answers.
 * It never decides grading, feedback, hints or tries: those stay with each
 * section's own rules (owner decision 3). "Answered" here is what the
 * assignment navigator already says of a question (assignmentNavigator.js):
 * a question with a submitted answer, whatever its verdict.
 */

/* --------------------------------------------------------------- the items */

// The navigator's statuses that mean "nothing has been answered yet".
const UNANSWERED_STATUSES = new Set(['notStarted', 'locked']);

export const isAnsweredStatus = (status) => Boolean(status) && !UNANSWERED_STATUSES.has(String(status));

/**
 * Has the student submitted an answer to it? The navigator's own rule
 * (assignmentNavigator.js `answered`), read from the question's normalized
 * record (attemptPolicy.js normalizeQuestionRecord). The status alone cannot
 * say: a question whose section closed before it was started is "closed",
 * which is not an answer.
 */
export const isAnsweredRecord = (record) => Boolean(record)
  && ((Number(record.totalAttempts) || 0) > 0 || ['correct', 'expired'].includes(record.status));

/**
 * The section's items, one per question the student is given, in order.
 *
 * @param entries   [{ index, status, available?, answered? }] — storage index, navigator
 *                  status and, when known, whether an answer was submitted
 * @param marked    Set or array of storage indices marked for review
 * @param current   storage index on screen
 * @param unchecked Set or array of storage indices whose answer on screen the
 *                  student has not checked yet (a draft: never graded, never
 *                  sent as an attempt). The question tells the screen
 *                  (staarHostContext.js `onDraftState`).
 */
export const buildStaarItems = ({ entries = [], marked = [], current = null, unchecked = [] } = {}) => {
  const markedSet = marked instanceof Set ? marked : new Set(marked);
  const uncheckedSet = unchecked instanceof Set ? unchecked : new Set(unchecked);
  return entries.map((entry, position) => ({
    index: entry.index,
    number: position + 1,
    status: entry.status || 'notStarted',
    // The record's word when the host gives it (StaarSection.jsx), else the status's.
    answered: typeof entry.answered === 'boolean' ? entry.answered : isAnsweredStatus(entry.status),
    marked: markedSet.has(entry.index),
    // CHECKED, OR IT DOES NOT COUNT. An answer the student typed or drew but
    // never checked is a draft: Submit Test sends nothing for it (each answer
    // reaches MathMaster only when its question's Submit is pressed, and that
    // spends a try, so the screen never presses it for the student). It is
    // shown apart from a blank question so the student goes back and checks it.
    unchecked: uncheckedSet.has(entry.index),
    current: entry.index === current,
    available: entry.available !== false,
  }));
};

export const STAAR_STATUS_WORDS = Object.freeze({
  answered: 'answered',
  unanswered: 'not answered',
  unchecked: 'not checked yet',
  uncheckedChange: 'answered, newest answer not checked yet',
  marked: 'marked for review',
});

/** The item's state in words: "not checked yet" wins over "not answered" (there is an answer; it does not count yet). */
export const staarItemStateWords = (item) => {
  if (item.unchecked) return item.answered ? STAAR_STATUS_WORDS.uncheckedChange : STAAR_STATUS_WORDS.unchecked;
  return item.answered ? STAAR_STATUS_WORDS.answered : STAAR_STATUS_WORDS.unanswered;
};

/** What a screen reader hears for an item's pill: "Question 3, not answered, marked for review". */
export const describeStaarItem = (item) => [
  `Question ${item.number}`,
  staarItemStateWords(item),
  item.marked ? STAAR_STATUS_WORDS.marked : null,
  item.current ? 'current question' : null,
].filter(Boolean).join(', ');

/** How far through the section: answered items over all of them, as a whole percent. */
export const staarProgressPercent = (items = []) => (items.length
  ? Math.round((100 * items.filter((item) => item.answered).length) / items.length)
  : 0);

/** Keeps which questions hold an unchecked answer: `value` true or false sets it; null (the question does not know) leaves it. */
export const setUnchecked = (unchecked, index, value) => {
  if (typeof value !== 'boolean' || !Number.isInteger(index) || unchecked.has(index) === value) return unchecked;
  const next = new Set(unchecked);
  if (value) next.add(index); else next.delete(index);
  return next;
};

/* ------------------------------------------------------------------- moving */

export const STAAR_MOVE = Object.freeze({
  GO: 'go',
  WARN: 'warn',
  REVIEW: 'review',
  STAY: 'stay',
});

const positionOf = (items, current) => items.findIndex((item) => item.index === current);

const nextAvailable = (items, from, step) => {
  for (let position = from + step; position >= 0 && position < items.length; position += step) {
    if (items[position].available) return items[position];
  }
  return null;
};

/**
 * What Next does. On an unanswered question it first warns ("You have not
 * answered…"); `confirmed` is the student's Yes. After the last question it
 * opens the end-of-test review page.
 */
export const staarNext = ({ items = [], current = null, confirmed = false } = {}) => {
  const position = positionOf(items, current);
  if (position < 0) return { kind: STAAR_MOVE.REVIEW };
  if (!items[position].answered && !confirmed) return { kind: STAAR_MOVE.WARN };
  const target = nextAvailable(items, position, 1);
  return target ? { kind: STAAR_MOVE.GO, index: target.index } : { kind: STAAR_MOVE.REVIEW };
};

/** What Back does: the question before, or nothing on the first (the button is faded). */
export const staarBack = ({ items = [], current = null } = {}) => {
  const target = nextAvailable(items, positionOf(items, current), -1);
  return target ? { kind: STAAR_MOVE.GO, index: target.index } : { kind: STAAR_MOVE.STAY };
};

export const NOT_ANSWERED_WARNING = 'You have not answered one or more parts of a question. Click the [Yes] button to go to the next question or the [No] button to stay on this page.';
export const REVIEW_HEADING = 'Congratulations, you reached the end of the test!';

/** The review page's summary, and what Submit must say before it finishes. */
export const staarReviewSummary = (items = []) => {
  const unchecked = items.filter((item) => item.unchecked);
  // Blank: nothing answered and nothing waiting to be checked.
  const unanswered = items.filter((item) => !item.answered && !item.unchecked);
  const marked = items.filter((item) => item.marked);
  const count = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
  const numbers = (list) => list.map((item) => item.number).join(', ');
  const sentences = [
    // Named first, with a way back to each (StaarShell.jsx): these are the ones
    // a student believes are done.
    unchecked.length
      ? `${unchecked.length === 1 ? 'An answer is' : `${unchecked.length} answers are`} not checked yet (${numbers(unchecked)}). An answer counts only after you check it with its question's Submit button. Submit Test does not check ${unchecked.length === 1 ? 'it' : 'them'} for you.`
      : '',
    unanswered.length
      ? `You have not answered ${count(unanswered.length, 'question')} (${numbers(unanswered)}). ${unanswered.length === 1 ? 'It gets' : 'They get'} no credit if you submit now.`
      : '',
    marked.length && !unanswered.length && !unchecked.length
      ? `You marked ${count(marked.length, 'question')} for review (${numbers(marked)}).`
      : '',
  ].filter(Boolean);
  return {
    total: items.length,
    unanswered: unanswered.map((item) => item.number),
    unchecked: unchecked.map((item) => ({ number: item.number, index: item.index, answeredBefore: item.answered })),
    marked: marked.map((item) => item.number),
    // Shown before Submit finishes when anything is left: never "submitted" for
    // an answer that was not (a question's answer reaches MathMaster when it is
    // checked or submitted, one at a time).
    confirmation: sentences.length ? `${sentences.join(' ')} Submit the test anyway?` : '',
  };
};

/* ---------------------------------------------------- what the tools keep */

// Per assignment, student and section, for this browser session only.
export { staarSessionKey } from './staarSessionKey.js';

const readSession = (key) => {
  try {
    const raw = globalThis.sessionStorage?.getItem(key);
    const value = raw ? JSON.parse(raw) : null;
    return value && typeof value === 'object' ? value : null;
  } catch {
    return null;
  }
};
const writeSession = (key, value) => {
  try { globalThis.sessionStorage?.setItem(key, JSON.stringify(value)); } catch { /* private window or full: kept on screen only */ }
};

/** Mark for Review: which storage indices are marked, for the session. */
export const readMarks = (key) => {
  const value = readSession(`${key}:marks`);
  return new Set(Array.isArray(value?.marked) ? value.marked.filter(Number.isInteger) : []);
};
export const toggleMark = (marks, index) => {
  const next = new Set(marks);
  if (next.has(index)) next.delete(index); else next.add(index);
  return next;
};
export const writeMarks = (key, marks) => writeSession(`${key}:marks`, { marked: [...marks].sort((a, b) => a - b) });

/**
 * Which questions hold an unchecked answer, for the session: a question tells
 * the screen only while it is open, so the list outlives moving between
 * questions and a reload of the tab (the draft itself is kept by the question).
 */
export const readUnchecked = (key) => {
  const value = readSession(`${key}:unchecked`);
  return new Set(Array.isArray(value?.unchecked) ? value.unchecked.filter(Number.isInteger) : []);
};
export const writeUnchecked = (key, unchecked) => writeSession(`${key}:unchecked`, { unchecked: [...unchecked].sort((a, b) => a - b) });

/** Notepad: typed notes per question, for the session; never scored. */
export const NOTEPAD_LIMIT = 10_000;
export const clampNote = (text) => String(text ?? '').slice(0, NOTEPAD_LIMIT);
export const readNotes = (key) => {
  const value = readSession(`${key}:notes`);
  return value && typeof value.notes === 'object' && value.notes ? { ...value.notes } : {};
};
export const writeNote = (key, notes, index, text) => {
  const next = { ...notes };
  const clean = clampNote(text);
  if (clean) next[index] = clean; else delete next[index];
  writeSession(`${key}:notes`, { notes: next });
  return next;
};

/** Strikethrough: per question, which answer options are struck (run C's cards carry data-staar-option). */
export const toggleStrike = (struck = {}, index, optionId) => {
  const list = new Set(struck[index] || []);
  if (list.has(optionId)) list.delete(optionId); else list.add(optionId);
  return { ...struck, [index]: [...list] };
};

/* ------------------------------------------------------------- zoom, colour */

// 1X is 17px; each Zoom In step multiplies by 1.29 (21.9px, then 27.4px …).
export const STAAR_BASE_FONT_PX = 17;
export const STAAR_ZOOM_STEP = 1.29;
export const STAAR_ZOOM_MAX_LEVEL = 4;
export const clampZoomLevel = (level) => Math.max(0, Math.min(STAAR_ZOOM_MAX_LEVEL, Math.round(Number(level) || 0)));
export const zoomFactor = (level) => STAAR_ZOOM_STEP ** clampZoomLevel(level);
export const zoomFontPx = (level) => Math.round(STAAR_BASE_FONT_PX * zoomFactor(level) * 10) / 10;
export const zoomLabel = (level) => `${Math.round(zoomFactor(level) * 100) / 100}X`;

// The test's colour schemes. "default" follows MathMaster's light or dark theme
// (black on white in the light theme, as on the test); the others are fixed.
export const STAAR_COLOR_SCHEMES = Object.freeze([
  { id: 'default', label: 'Default (follows MathMaster\'s theme)' },
  { id: 'blackOnWhite', label: 'Black on White', fg: '#000000', bg: '#FFFFFF' },
  { id: 'grayOnGreen', label: 'Gray on Green', fg: '#3A3A3A', bg: '#CCFFCC' },
  { id: 'lightBlue', label: 'Light Blue', fg: '#000000', bg: '#C6E2F5' },
  { id: 'lightMagenta', label: 'Light Magenta', fg: '#000000', bg: '#F7CFF0' },
  { id: 'lightYellow', label: 'Light Yellow', fg: '#000000', bg: '#FFFFCC' },
  { id: 'redOnWhite', label: 'Red on White', fg: '#B00000', bg: '#FFFFFF' },
  { id: 'whiteOnBlack', label: 'White on Black', fg: '#FFFFFF', bg: '#000000' },
  { id: 'whiteOnRed', label: 'White on Red', fg: '#FFFFFF', bg: '#8B0000' },
  { id: 'yellowOnBlue', label: 'Yellow on Blue', fg: '#FFFF00', bg: '#000080' },
].map((scheme) => Object.freeze(scheme)));
export const colorSchemeById = (id) => STAAR_COLOR_SCHEMES.find((scheme) => scheme.id === id) || STAAR_COLOR_SCHEMES[0];

/** Settings that follow the student for the session: zoom, colour, line reader. */
export const readStaarSettings = (key) => {
  const value = readSession(`${key}:settings`) || {};
  return {
    zoom: clampZoomLevel(value.zoom),
    colorScheme: colorSchemeById(value.colorScheme).id,
  };
};
export const writeStaarSettings = (key, settings) => writeSession(`${key}:settings`, {
  zoom: clampZoomLevel(settings?.zoom),
  colorScheme: colorSchemeById(settings?.colorScheme).id,
});

/* ------------------------------------------------------------------ toolbar */

// The toolbar's tools, in the test's order. `host` tools are the question's own
// (its calculator, its scratchpad) and say whether the question offers them.
export const STAAR_TOOLS = Object.freeze([
  { id: 'references', label: 'References' },
  { id: 'calculator', label: 'Calculator', host: true },
  { id: 'notepad', label: 'Notepad' },
  { id: 'graphDraw', label: 'Graph/Draw', host: true },
  { id: 'lineReader', label: 'Line Reader' },
  { id: 'zoomOut', label: 'Zoom Out' },
  { id: 'zoomIn', label: 'Zoom In' },
  { id: 'settings', label: 'System Settings' },
].map((tool) => Object.freeze(tool)));

/** "Last Saved: 6:05 PM". */
export const lastSavedLabel = (at, locale = undefined) => {
  if (!Number.isFinite(at)) return '';
  return `Last Saved: ${new Date(at).toLocaleTimeString(locale, { hour: 'numeric', minute: '2-digit' })}`;
};
