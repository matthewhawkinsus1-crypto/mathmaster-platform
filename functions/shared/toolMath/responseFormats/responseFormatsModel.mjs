/*
 * RESPONSE FORMATS — STAAR'S OWN NON-MULTIPLE-CHOICE ANSWER TYPES.
 * docs/platform/RESPONSE_FORMATS_TOOL.md; the measured spec is
 * docs/plans/2026-12-04-staar-mode-and-dol5-review.md §3 "Answer types".
 *
 *   multiselect   "Select TWO correct answers.": option cards with square
 *                 checkboxes, exactly `selectCount` chosen
 *   inlineChoice  drop-down menus inside sentence text, each with its own
 *                 options and key
 *   tileBoxes     a bank of tiles above sentences or math holding answer
 *                 boxes; drag, or tap a tile then tap a box; single-use or
 *                 reusable tiles; a box may be one half of a stacked fraction
 *   matchTable    a table where each row gets exactly one of the column
 *                 headers ("In the solution set / Not in the solution set")
 *
 * This module is the one reading of a question and of a student's work, shared
 * by the browser tool (src/tools/responseFormats/ResponseFormats.jsx), the
 * shared grader (serverGrading/tools/responseFormats.mjs), Pre-Flight
 * (src/tools/toolSchemas.js) and the solution review. Pure: no React, no DOM,
 * no Firestore, no clock. Nothing here throws on any input.
 *
 * KEYS. Every key field is named the way the answer-key split recognises a key
 * (functions/shared/assignmentKeySplit.mjs, the `correct*` and `accepted*`
 * families): `correctChoices`, `dropdowns[].correctOption`,
 * `boxes[].correctTile` / `correctTiles`, `acceptedPlacements`,
 * `rows[].correctColumn`. Everything else a student must see to answer.
 *
 * BLANKS IN TEXT are written `[[id]]` (not `{{id}}`, which a Question Family
 * template fills). A stacked fraction made of two boxes is
 * `[[frac:numeratorId/denominatorId]]`.
 */

export const RESPONSE_FORMAT_MODES = Object.freeze(['multiselect', 'inlineChoice', 'tileBoxes', 'matchTable']);
export const PARTIAL_CREDIT_RULES = Object.freeze(['none', 'perPart']);
export const PRESENTATIONS = Object.freeze(['default', 'staar']);

// Limits a question may not exceed: what fits on a phone, and what bounds the
// grader's work on a tampered question.
export const LIMITS = Object.freeze({ options: 12, dropdowns: 8, dropdownOptions: 10, tiles: 24, boxes: 16, rows: 12, columns: 4, textLength: 600, idLength: 40 });

const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const asArray = (value) => (Array.isArray(value) ? value : []);
const text = (value) => (typeof value === 'string' ? value : (typeof value === 'number' && Number.isFinite(value) ? String(value) : ''));
const clean = (value) => text(value).trim();
const ID_PATTERN = /^[A-Za-z0-9_.≤≥<>=+-]{1,40}$/;
// Never an id: a name that sets or reads an object's prototype.
const RESERVED_IDS = new Set(['__proto__', 'constructor', 'prototype']);
const validId = (id) => ID_PATTERN.test(id) && !RESERVED_IDS.has(id);

const NUMBER_WORDS = ['ZERO', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE', 'TEN', 'ELEVEN', 'TWELVE'];
/** "TWO" for 2: STAAR writes the count as a capitalised word, in bold. */
export const countWord = (count) => NUMBER_WORDS[count] || String(count);

/** The mode a question asks for, from its `mode` (or the default). */
export const resolveResponseFormatMode = (question) => (
  RESPONSE_FORMAT_MODES.includes(question?.mode) ? question.mode : 'multiselect'
);

/** 'staar' when the question or its host asks for the STAAR look; 'default' otherwise. */
export const resolvePresentation = (...candidates) => (
  candidates.some((value) => clean(value).toLowerCase() === 'staar') ? 'staar' : 'default'
);

/*
 * An option list: strings or { id, label }. A string's id is its position
 * ("1", "2", …): that id is what the student's work carries, and it is never
 * how a KEY names the option (see resolveOptionRef).
 */
// The options whose id the author did not write (a position), by list.
const AUTO_IDS = new WeakMap();
const readOptions = (raw, prefix = '') => {
  const auto = new Set();
  const options = asArray(raw).map((entry, index) => {
    if (isObject(entry)) {
      const label = text(entry.label ?? entry.text ?? entry.value ?? '');
      const id = clean(entry.id) || `${prefix}${index + 1}`;
      if (!clean(entry.id)) auto.add(id);
      return { id, label };
    }
    auto.add(`${prefix}${index + 1}`);
    return { id: `${prefix}${index + 1}`, label: text(entry) };
  });
  AUTO_IDS.set(options, auto);
  return options;
};
const limitOptions = (options, count) => {
  const kept = options.slice(0, count);
  AUTO_IDS.set(kept, AUTO_IDS.get(options) || new Set());
  return kept;
};

/*
 * The id of the option a key names: an id the AUTHOR wrote, then the option's
 * exact label, then its label with the $…$ taken off ("3" for "$3$"). Never a
 * position: options "3", "5", "7", "10" have ids "1"–"4", and a key "3" read
 * as an id named "7" — the student who chose 3 was marked wrong. A label two
 * options share names neither.
 */
const resolveOptionRef = (options, ref) => {
  const wanted = clean(ref);
  if (!wanted) return '';
  const auto = AUTO_IDS.get(options) || new Set();
  const byId = options.find((option) => option.id === wanted && !auto.has(option.id));
  if (byId) return byId.id;
  const byLabel = options.filter((option) => option.label.trim() === wanted);
  if (byLabel.length) return byLabel.length === 1 ? byLabel[0].id : '';
  const byPlain = options.filter((option) => plainMathText(option.label) === wanted);
  return byPlain.length === 1 ? byPlain[0].id : '';
};

/*
 * A key that is one option's id and ANOTHER option's label could mean either:
 * Pre-Flight refuses it instead of guessing (options a→"b", b→"c", key "b").
 */
const ambiguousRefErrors = (options, refs, where, errors) => {
  const auto = AUTO_IDS.get(options) || new Set();
  refs.forEach((ref) => {
    const wanted = clean(ref);
    if (!wanted) return;
    const byId = options.find((option) => option.id === wanted && !auto.has(option.id));
    if (byId && options.some((option) => option !== byId && option.label.trim() === wanted)) {
      errors.push(`${where}: "${wanted}" names option id "${wanted}" and the label of a different option. Give the options ids that are not also labels.`);
    }
  });
};

/*
 * Text with blanks, split into segments:
 *   { kind: 'text', text }   | { kind: 'blank', id }
 *   | { kind: 'fraction', numerator, denominator }
 */
const BLANK = /\[\[\s*([^\]]*?)\s*\]\]/g;
export const parseBlankText = (raw) => {
  const source = text(raw).slice(0, LIMITS.textLength);
  const segments = [];
  let last = 0;
  for (const match of source.matchAll(BLANK)) {
    if (match.index > last) segments.push({ kind: 'text', text: source.slice(last, match.index) });
    const token = match[1];
    const fraction = /^frac\s*:\s*([^/\s]+)\s*\/\s*([^/\s]+)$/.exec(token);
    if (fraction) segments.push({ kind: 'fraction', numerator: fraction[1], denominator: fraction[2] });
    else segments.push({ kind: 'blank', id: token });
    last = match.index + match[0].length;
  }
  if (last < source.length) segments.push({ kind: 'text', text: source.slice(last) });
  return segments;
};

/** Every blank id a list of parsed lines holds, in reading order. */
export const blankIdsOf = (lines) => lines.flatMap((segments) => segments.flatMap((segment) => {
  if (segment.kind === 'blank') return [segment.id];
  if (segment.kind === 'fraction') return [segment.numerator, segment.denominator];
  return [];
}));

const readLines = (question, keys) => {
  for (const key of keys) {
    const value = question?.[key];
    if (Array.isArray(value)) return value.map(text).filter((line) => line.trim());
    if (typeof value === 'string' && value.trim()) return value.split(/\n+/).filter((line) => line.trim());
  }
  return [];
};

const readPartialCredit = (question) => {
  const raw = clean(question?.partialCredit).toLowerCase();
  if (['perpart', 'per-part', 'eachpart', 'each', 'partial', 'true'].includes(raw) || question?.partialCredit === true) return 'perPart';
  return 'none';
};

const duplicates = (ids) => ids.filter((id, index) => ids.indexOf(id) !== index);

/*
 * A placement of single-use tiles that answers every box, each box getting a
 * tile from its own correct list and no tile used twice (bipartite matching,
 * Kuhn's augmenting paths; at most 16 boxes × 24 tiles). { boxId: tileId }, or
 * null when none exists: then the key cannot be reached with single-use tiles.
 */
const distinctKeyPlacement = (boxes) => {
  const owner = new Map(); // tileId -> box index
  const tryBox = (index, seen) => {
    for (const tileId of boxes[index].correct) {
      if (seen.has(tileId)) continue;
      seen.add(tileId);
      if (!owner.has(tileId) || tryBox(owner.get(tileId), seen)) {
        owner.set(tileId, index);
        return true;
      }
    }
    return false;
  };
  for (let index = 0; index < boxes.length; index += 1) {
    if (!tryBox(index, new Set())) return null;
  }
  const placement = {};
  owner.forEach((index, tileId) => { placement[boxes[index].id] = tileId; });
  return placement;
};

/* ---------------------------------------------------------------- reading */

const readMultiselect = (question, errors, keyless = false) => {
  // `options` only: `choices` is a field a student support may rewrite
  // (tests/platform/gradersIgnoreStudentSupports.test.mjs).
  const options = limitOptions(readOptions(question.options), LIMITS.options + 1);
  const rawCorrect = asArray(question.correctChoices);
  // The student's copy: the split moved the key off, so it is not read.
  if (keyless) {
    const authoredCount = Number(question.selectCount);
    if (!(Number.isInteger(authoredCount) && authoredCount >= 2)) errors.push('multiselect needs `selectCount` (2 or more) to say how many to select.');
    if (options.length < 3) errors.push('multiselect needs at least 3 `options`.');
    return { options, correct: [], selectCount: Number.isInteger(authoredCount) ? authoredCount : 0 };
  }
  const correct = [...new Set(rawCorrect.map((ref) => resolveOptionRef(options, ref)).filter(Boolean))];
  const authoredCount = Number(question.selectCount);
  const selectCount = Number.isInteger(authoredCount) && authoredCount > 0 ? authoredCount : correct.length;
  if (options.length < 3) errors.push('multiselect needs at least 3 `options`.');
  if (options.length > LIMITS.options) errors.push(`multiselect allows at most ${LIMITS.options} options.`);
  if (options.some((option) => !option.label.trim())) errors.push('every multiselect option needs a label.');
  const ids = options.map((option) => option.id);
  if (duplicates(ids).length) errors.push(`multiselect option ids repeat: ${[...new Set(duplicates(ids))].join(', ')}.`);
  if (ids.some((id) => !validId(id))) errors.push('a multiselect option id may hold only letters, digits, - _ and . (up to 40).');
  if (rawCorrect.length !== correct.length || rawCorrect.some((ref) => !resolveOptionRef(options, ref))) {
    errors.push('every entry of `correctChoices` must name one option (its id or its exact label), once.');
  }
  ambiguousRefErrors(options, rawCorrect, '`correctChoices`', errors);
  if (correct.length < 2) errors.push('multiselect needs at least 2 `correctChoices` (one correct answer is multiple choice, which this tool does not author).');
  if (question.selectCount !== undefined && authoredCount !== correct.length) {
    errors.push(`\`selectCount\` (${question.selectCount}) must equal the number of \`correctChoices\` (${correct.length}).`);
  }
  if (selectCount >= options.length) errors.push('multiselect needs more options than answers to select.');
  return { options, correct, selectCount };
};

const readInlineChoice = (question, errors, keyless = false) => {
  const lines = readLines(question, ['sentences', 'sentence', 'lines', 'template']).map(parseBlankText);
  const dropdowns = asArray(question.dropdowns).slice(0, LIMITS.dropdowns + 1).map((entry, index) => {
    const source = isObject(entry) ? entry : {};
    const id = clean(source.id) || String(index + 1);
    const options = limitOptions(readOptions(source.options), LIMITS.dropdownOptions + 1);
    return { id, label: text(source.label), options, correct: resolveOptionRef(options, source.correctOption), rawCorrect: source.correctOption };
  });
  if (!lines.length) errors.push('inlineChoice needs a `sentence` (or `sentences`) with a [[id]] for each drop-down.');
  if (lines.some((segments) => segments.some((segment) => segment.kind === 'fraction'))) errors.push('inlineChoice sentences cannot hold a [[frac:…]] box: that is a tileBoxes answer.');
  const blanks = blankIdsOf(lines);
  const ids = dropdowns.map((dropdown) => dropdown.id);
  if (!dropdowns.length) errors.push('inlineChoice needs `dropdowns`.');
  if (dropdowns.length > LIMITS.dropdowns) errors.push(`inlineChoice allows at most ${LIMITS.dropdowns} drop-downs.`);
  if (duplicates(ids).length) errors.push(`drop-down ids repeat: ${[...new Set(duplicates(ids))].join(', ')}.`);
  if (duplicates(blanks).length) errors.push(`a drop-down appears twice in the text: ${[...new Set(duplicates(blanks))].join(', ')}.`);
  blanks.filter((id) => !ids.includes(id)).forEach((id) => errors.push(`the text has [[${id}]] but no drop-down has that id.`));
  ids.filter((id) => !blanks.includes(id)).forEach((id) => errors.push(`drop-down "${id}" is not placed in the text: write [[${id}]] where it goes.`));
  dropdowns.forEach((dropdown) => {
    if (!validId(dropdown.id)) errors.push(`drop-down id "${dropdown.id}" may hold only letters, digits, - _ and . (up to 40).`);
    if (dropdown.options.length < 2) errors.push(`drop-down "${dropdown.id}" needs at least 2 options.`);
    if (dropdown.options.length > LIMITS.dropdownOptions) errors.push(`drop-down "${dropdown.id}" allows at most ${LIMITS.dropdownOptions} options.`);
    if (dropdown.options.some((option) => !option.label.trim())) errors.push(`every option of drop-down "${dropdown.id}" needs a label.`);
    if (duplicates(dropdown.options.map((option) => option.id)).length) errors.push(`drop-down "${dropdown.id}" has repeated option ids.`);
    // An option id is what the student's draft keeps (40 characters at most): a longer one would not survive a reload.
    if (dropdown.options.some((option) => !validId(option.id))) errors.push(`an option id of drop-down "${dropdown.id}" may hold only letters, digits, - _ and . (up to 40).`);
    if (!keyless) ambiguousRefErrors(dropdown.options, [dropdown.rawCorrect], `drop-down "${dropdown.id}" correctOption`, errors);
    if (!keyless && !dropdown.correct) errors.push(`drop-down "${dropdown.id}" needs a \`correctOption\` that names one of its options (its id or its exact label).`);
  });
  return { lines, dropdowns: dropdowns.map((dropdown) => ({ id: dropdown.id, label: dropdown.label, options: dropdown.options, correct: dropdown.correct })) };
};

const readTileBoxes = (question, errors, keyless = false) => {
  const tiles = limitOptions(readOptions(question.tiles, 't'), LIMITS.tiles + 1);
  const reuse = question.reuseTiles === true;
  const lines = readLines(question, ['lines', 'template', 'sentences', 'sentence']).map(parseBlankText);
  const placed = blankIdsOf(lines);
  const boxes = asArray(question.boxes).slice(0, LIMITS.boxes + 1).map((entry, index) => {
    const source = isObject(entry) ? entry : {};
    const id = clean(source.id) || String(index + 1);
    const refs = source.correctTiles !== undefined ? asArray(source.correctTiles) : [source.correctTile];
    const correct = [...new Set(refs.map((ref) => resolveOptionRef(tiles, ref)).filter(Boolean))];
    return { id, label: text(source.label), correct, refs, badRef: refs.length === 0 || refs.some((ref) => !resolveOptionRef(tiles, ref)) };
  });
  const tileIds = tiles.map((tile) => tile.id);
  const boxIds = boxes.map((box) => box.id);
  if (tiles.length < 2) errors.push('tileBoxes needs at least 2 `tiles`.');
  if (tiles.length > LIMITS.tiles) errors.push(`tileBoxes allows at most ${LIMITS.tiles} tiles.`);
  if (tiles.some((tile) => !tile.label.trim())) errors.push('every tile needs a label.');
  if (duplicates(tileIds).length) errors.push(`tile ids repeat: ${[...new Set(duplicates(tileIds))].join(', ')}.`);
  if (tileIds.some((id) => !validId(id))) errors.push('a tile id may hold only letters, digits, - _ . and ≤ ≥ < > = + (up to 40).');
  if (!lines.length) errors.push('tileBoxes needs `lines` (or a `template`) with a [[id]] for each answer box.');
  if (!boxes.length) errors.push('tileBoxes needs `boxes`.');
  if (boxes.length > LIMITS.boxes) errors.push(`tileBoxes allows at most ${LIMITS.boxes} boxes.`);
  if (duplicates(boxIds).length) errors.push(`box ids repeat: ${[...new Set(duplicates(boxIds))].join(', ')}.`);
  if (duplicates(placed).length) errors.push(`a box appears twice in the text: ${[...new Set(duplicates(placed))].join(', ')}.`);
  placed.filter((id) => !boxIds.includes(id)).forEach((id) => errors.push(`the text has [[${id}]] but no box has that id.`));
  boxIds.filter((id) => !placed.includes(id)).forEach((id) => errors.push(`box "${id}" is not placed in the text: write [[${id}]] where it goes.`));
  boxes.forEach((box) => {
    if (!validId(box.id)) errors.push(`box id "${box.id}" may hold only letters, digits, - _ and . (up to 40).`);
    if (!keyless) ambiguousRefErrors(tiles, box.refs, `box "${box.id}"`, errors);
    if (!keyless && (box.badRef || !box.correct.length)) errors.push(`box "${box.id}" needs a \`correctTile\` (or \`correctTiles\`) naming its tiles (an id or an exact label).`);
  });
  const accepted = asArray(question.acceptedPlacements).map((entry) => (isObject(entry) ? entry : null));
  const acceptedPlacements = [];
  accepted.forEach((entry, index) => {
    if (!entry) { errors.push(`acceptedPlacements[${index}] must be an object of box id → tile.`); return; }
    const resolved = {};
    let ok = true;
    ambiguousRefErrors(tiles, boxIds.map((boxId) => entry[boxId]), `acceptedPlacements[${index}]`, errors);
    boxIds.forEach((boxId) => {
      const tileId = resolveOptionRef(tiles, entry[boxId]);
      if (!tileId) ok = false;
      resolved[boxId] = tileId;
    });
    Object.keys(entry).filter((key) => !boxIds.includes(key)).forEach(() => { ok = false; });
    if (!ok) errors.push(`acceptedPlacements[${index}] must give every box (and only the boxes) one tile.`);
    else acceptedPlacements.push(resolved);
  });
  if (!reuse) {
    // With single-use tiles a fully correct answer must exist: some placement
    // gives every box one of its correct tiles with no tile used twice (or an
    // accepted placement does). Three boxes that each accept only "a" or "b"
    // have none, whatever the number of tiles.
    if (tiles.length < boxes.length) errors.push('single-use tiles need at least as many tiles as boxes.');
    acceptedPlacements.forEach((placement, index) => {
      if (duplicates(Object.values(placement)).length) errors.push(`acceptedPlacements[${index}] uses a tile twice, but tiles are single-use.`);
    });
    const allNamed = !keyless && boxes.every((box) => box.correct.length);
    if (allNamed && !distinctKeyPlacement(boxes)) {
      const only = boxes.filter((box) => box.correct.length === 1).map((box) => box.correct[0]);
      const shared = duplicates(only)[0];
      errors.push(shared
        ? `tile "${shared}" is the answer to two boxes, but tiles are single-use: set "reuseTiles": true.`
        : 'with single-use tiles no placement fills every box correctly (some boxes share too few correct tiles): add correct tiles or set "reuseTiles": true.');
    }
  }
  return {
    tiles,
    reuse,
    lines,
    boxes: boxes.map((box) => ({ id: box.id, label: box.label, correct: box.correct })),
    acceptedPlacements,
  };
};

const readMatchTable = (question, errors, keyless = false) => {
  const columns = limitOptions(readOptions(question.columns, 'c'), LIMITS.columns + 1);
  const rows = asArray(question.rows).slice(0, LIMITS.rows + 1).map((entry, index) => {
    const source = isObject(entry) ? entry : { label: text(entry) };
    const id = clean(source.id) || `r${index + 1}`;
    return { id, label: text(source.label ?? source.text ?? ''), correct: resolveOptionRef(columns, source.correctColumn), rawCorrect: source.correctColumn };
  });
  const columnIds = columns.map((column) => column.id);
  // A column id is what the student's draft keeps (40 characters at most).
  if (columnIds.some((id) => !validId(id))) errors.push('a matchTable column id may hold only letters, digits, - _ and . (up to 40).');
  const rowIds = rows.map((row) => row.id);
  if (columns.length < 2) errors.push('matchTable needs at least 2 `columns`.');
  if (columns.length > LIMITS.columns) errors.push(`matchTable allows at most ${LIMITS.columns} columns.`);
  if (columns.some((column) => !column.label.trim())) errors.push('every matchTable column needs a heading.');
  if (duplicates(columnIds).length) errors.push('matchTable column ids repeat.');
  if (rows.length < 2) errors.push('matchTable needs at least 2 `rows`.');
  if (rows.length > LIMITS.rows) errors.push(`matchTable allows at most ${LIMITS.rows} rows.`);
  if (duplicates(rowIds).length) errors.push(`matchTable row ids repeat: ${[...new Set(duplicates(rowIds))].join(', ')}.`);
  rows.forEach((row) => {
    if (!validId(row.id)) errors.push(`row id "${row.id}" may hold only letters, digits, - _ and . (up to 40).`);
    if (!row.label.trim()) errors.push(`row "${row.id}" needs a label.`);
    if (!keyless) ambiguousRefErrors(columns, [row.rawCorrect], `row "${row.id}" correctColumn`, errors);
    if (!keyless && !row.correct) errors.push(`row "${row.id}" needs a \`correctColumn\` naming one column (its id or its exact heading).`);
  });
  return { rowHeader: text(question.rowHeader), columns, rows: rows.map((row) => ({ id: row.id, label: row.label, correct: row.correct })) };
};

const READERS = { multiselect: readMultiselect, inlineChoice: readInlineChoice, tileBoxes: readTileBoxes, matchTable: readMatchTable };

/*
 * Whether a question carries its key at all. The answer-key split
 * (functions/shared/assignmentKeySplit.mjs) moves every correct* / accepted*
 * field off the student's copy, and a copy with none of them is still a
 * question to DRAW (never to grade or to approve).
 */
const carriesKey = (source, mode) => {
  if (mode === 'multiselect') return source.correctChoices !== undefined;
  if (mode === 'inlineChoice') return asArray(source.dropdowns).some((entry) => isObject(entry) && entry.correctOption !== undefined);
  if (mode === 'tileBoxes') return source.acceptedPlacements !== undefined || asArray(source.boxes).some((entry) => isObject(entry) && (entry.correctTile !== undefined || entry.correctTiles !== undefined));
  return asArray(source.rows).some((entry) => isObject(entry) && entry.correctColumn !== undefined);
};

/**
 * The question as every reader sees it: { mode, errors, partialCredit,
 * presentation, shuffleOptions, keyless, ...mode fields }. A question with
 * errors is not gradable. `allowKeyless` is for the student's screen only: a
 * copy whose key was split off is read without it (keyless: true). Pre-Flight
 * and the grader never pass it, so a question with no key is refused there.
 */
export const readResponseFormatsQuestion = (question = {}, { allowKeyless = false } = {}) => {
  const source = isObject(question) ? question : {};
  const mode = resolveResponseFormatMode(source);
  const keyless = allowKeyless && !carriesKey(source, mode);
  const errors = [];
  if (source.shuffleOptions !== undefined && typeof source.shuffleOptions !== 'boolean') {
    errors.push('`shuffleOptions` is true or false.');
  }
  const rawPartial = source.partialCredit;
  if (rawPartial !== undefined && rawPartial !== false && !['none', 'perPart', 'allOrNothing', 'perpart', 'per-part'].includes(rawPartial) && rawPartial !== true) {
    errors.push('`partialCredit` is "none" (all or nothing, the default) or "perPart".');
  }
  let fields;
  try {
    fields = READERS[mode](source, errors, keyless);
  } catch {
    errors.push('this question could not be read.');
    fields = {};
  }
  return {
    mode,
    errors,
    partialCredit: readPartialCredit(source),
    presentation: resolvePresentation(source.presentation),
    // Multiselect cards are shuffled unless the author says not to; drop-down
    // options and tiles keep the authored order unless the author asks.
    shuffleOptions: typeof source.shuffleOptions === 'boolean' ? source.shuffleOptions : mode === 'multiselect',
    keyless,
    ...fields,
  };
};

/** Pre-Flight: every reason this question cannot be given to a student. */
export const validateResponseFormatsQuestion = (question = {}) => readResponseFormatsQuestion(question).errors;

/* ------------------------------------------------------------------- work */

/*
 * Work shape v1:
 *   multiselect   { selected: [optionId, …] }
 *   inlineChoice  { choices: [[dropdownId, optionId], …] }
 *   tileBoxes     { placements: [[boxId, tileId], …] }
 *   matchTable    { rows: [[rowId, columnId], …] }
 *
 * PAIRS, NOT AN OBJECT KEYED BY THE AUTHOR'S IDS. The tool-response contract
 * drops any work key that names a verdict or a key ('solution', 'score',
 * 'correct', … — serverGrading/toolResponseContract.mjs NON_WORK_KEYS), so a
 * drop-down an author called "solution" would vanish from every submission
 * and the question could never be answered. An id is only ever a value here.
 * Read defensively: anything that is not a known id is not an answer.
 */
const idOf = (value) => (typeof value === 'string' || (typeof value === 'number' && Number.isFinite(value)) ? String(value) : '');
// The first value given for each id, from pairs (or, leniently, a map).
// An id given twice (only a tampered response can: the tool keeps one pair per
// id) is not an answer for that part.
const pairLookup = (value) => {
  const found = new Map();
  if (Array.isArray(value)) {
    const repeated = new Set();
    value.slice(0, 64).forEach((entry) => {
      if (!Array.isArray(entry)) return;
      const key = idOf(entry[0]);
      if (!key) return;
      if (found.has(key)) repeated.add(key);
      else found.set(key, idOf(entry[1]));
    });
    repeated.forEach((key) => found.set(key, ''));
  } else if (isObject(value)) {
    Object.keys(value).slice(0, 64).forEach((key) => { if (!RESERVED_IDS.has(key)) found.set(key, idOf(value[key])); });
  }
  return found;
};
const pick = (lookup, key) => lookup.get(key) || '';
/** A tool's state ([[id, choice], …], or leniently { id: choice }) as the pairs the work carries. */
const pairsOf = (state) => [...pairLookup(state).entries()].filter(([, value]) => value);

/*
 * A tool's DRAFT holds the same pairs, never an object keyed by the author's
 * ids: the server backup refuses a whole draft record that carries a key such
 * as "solution" or "score" (functions/shared/workspaceDraftSchema.mjs
 * FORBIDDEN_DRAFT_KEYS), and the student's work would stay on one device.
 */
export const choicePairsLookup = (pairs) => pairLookup(pairs);
/** The pairs with `id` set to `value` ('' removes it), in first-set order. */
export const withChoicePair = (pairs, id, value) => {
  const kept = (Array.isArray(pairs) ? pairs : []).filter((entry) => Array.isArray(entry) && idOf(entry[0]) && idOf(entry[0]) !== id);
  return value ? [...kept, [id, value]] : kept;
};

export const readResponseFormatsWork = (model, work) => {
  const source = isObject(work) ? work : {};
  if (model.mode === 'multiselect') {
    const known = new Set(model.options.map((option) => option.id));
    const raw = asArray(source.selected).slice(0, 64).map(idOf);
    const selected = [...new Set(raw.filter((id) => known.has(id)))];
    // Unknown ids and repeats (["a", "a", "b"]) are extra: the answer is not complete.
    return { selected, extra: raw.length - selected.length };
  }
  if (model.mode === 'inlineChoice') {
    const map = pairLookup(source.choices);
    return {
      choices: Object.fromEntries(model.dropdowns.map((dropdown) => {
        const id = pick(map, dropdown.id);
        return [dropdown.id, dropdown.options.some((option) => option.id === id) ? id : ''];
      })),
    };
  }
  if (model.mode === 'tileBoxes') {
    const map = pairLookup(source.placements);
    const known = new Set(model.tiles.map((tile) => tile.id));
    const used = new Set();
    const placements = {};
    // In reading order; a single-use tile placed twice (only a tampered
    // response can) counts in its first box only.
    blankIdsOf(model.lines).forEach((boxId) => {
      const tileId = pick(map, boxId);
      if (!known.has(tileId) || (!model.reuse && used.has(tileId))) { placements[boxId] = ''; return; }
      used.add(tileId);
      placements[boxId] = tileId;
    });
    return { placements };
  }
  const map = pairLookup(source.rows);
  const known = new Set(model.columns.map((column) => column.id));
  return { rows: Object.fromEntries(model.rows.map((row) => { const id = pick(map, row.id); return [row.id, known.has(id) ? id : '']; })) };
};

/** The work as a tool sends it, from its state. */
export const responseFormatsWork = (mode, state = {}) => {
  if (mode === 'multiselect') return { selected: asArray(state.selected).map(idOf).filter(Boolean) };
  if (mode === 'inlineChoice') return { choices: pairsOf(state.choices) };
  if (mode === 'tileBoxes') return { placements: pairsOf(state.placements) };
  return { rows: pairsOf(state.rows) };
};

/* ---------------------------------------------------------------- the key */

/** The work that answers the question (the first accepted way), or null. */
export const responseFormatsKeyWork = (model) => {
  if (model.errors.length) return null;
  if (model.mode === 'multiselect') return { selected: [...model.correct] };
  if (model.mode === 'inlineChoice') return { choices: model.dropdowns.map((dropdown) => [dropdown.id, dropdown.correct]) };
  if (model.mode === 'tileBoxes') {
    // Reusable: each box's first tile. Single-use: a placement with no tile twice.
    const placement = model.reuse
      ? Object.fromEntries(model.boxes.map((box) => [box.id, box.correct[0]]))
      : distinctKeyPlacement(model.boxes) || model.acceptedPlacements[0] || null;
    return placement ? { placements: model.boxes.map((box) => [box.id, placement[box.id]]) } : null;
  }
  return { rows: model.rows.map((row) => [row.id, row.correct]) };
};

const labelOf = (list, id) => list.find((entry) => entry.id === id)?.label ?? '';
const plainLabelOf = (list, id) => plainMathText(labelOf(list, id));

/* --------------------------------------------------------------- grading */

/*
 * One verdict for one piece of work: { isComplete, parts, allCorrect,
 * partShare }. STAAR scores a partly completed answer as not complete, so an
 * incomplete answer earns nothing under either rule (score 0), and a complete
 * one earns 1 when every part is right; under `perPart` a complete answer
 * earns the share of its parts that are right.
 */
export const scoreResponseFormats = (model, work) => {
  const read = readResponseFormatsWork(model, work);
  if (model.mode === 'multiselect') {
    const chosen = read.selected;
    const isComplete = chosen.length === model.selectCount && read.extra === 0;
    const hits = chosen.filter((id) => model.correct.includes(id)).length;
    const allCorrect = isComplete && hits === model.correct.length;
    return {
      isComplete,
      allCorrect,
      partShare: isComplete ? hits / model.selectCount : 0,
      parts: [{
        id: 'selection',
        label: `Select ${countWord(model.selectCount)}`,
        isComplete,
        isCorrect: allCorrect,
        credit: isComplete ? hits / model.selectCount : 0,
        response: chosen.map((id) => plainLabelOf(model.options, id)).join(' | '),
      }],
    };
  }
  if (model.mode === 'inlineChoice') {
    const parts = model.dropdowns.map((dropdown, index) => {
      const id = read.choices[dropdown.id];
      return {
        id: `dropdown-${dropdown.id}`,
        label: plainMathText(dropdown.label) || `Drop-down ${index + 1}`,
        isComplete: Boolean(id),
        isCorrect: Boolean(id) && id === dropdown.correct,
        response: plainLabelOf(dropdown.options, id),
      };
    });
    return withShare(parts);
  }
  if (model.mode === 'tileBoxes') {
    const placements = read.placements;
    const accepted = model.acceptedPlacements.find((key) => model.boxes.every((box) => placements[box.id] === key[box.id]));
    const parts = model.boxes.map((box, index) => {
      const tileId = placements[box.id];
      return {
        id: `box-${box.id}`,
        label: plainMathText(box.label) || `Box ${index + 1}`,
        isComplete: Boolean(tileId),
        isCorrect: Boolean(tileId) && (box.correct.includes(tileId) || Boolean(accepted)),
        response: plainLabelOf(model.tiles, tileId),
      };
    });
    return withShare(parts);
  }
  const parts = model.rows.map((row) => {
    const id = read.rows[row.id];
    return {
      id: `row-${row.id}`,
      label: plainMathText(row.label) || row.id,
      isComplete: Boolean(id),
      isCorrect: Boolean(id) && id === row.correct,
      response: plainLabelOf(model.columns, id),
    };
  });
  return withShare(parts);
};

function withShare(parts) {
  const isComplete = parts.length > 0 && parts.every((part) => part.isComplete);
  const right = parts.filter((part) => part.isCorrect).length;
  return {
    isComplete,
    allCorrect: isComplete && right === parts.length,
    partShare: isComplete && parts.length ? right / parts.length : 0,
    // A part's own credit is 1 or 0; the question's score follows the rule.
    parts: parts.map((part) => ({ ...part, credit: part.isCorrect ? 1 : 0 })),
  };
}

/** The question's score for a verdict, under its partial-credit rule. */
export const responseFormatsScore = (model, verdict) => {
  if (!verdict.isComplete) return 0;
  if (verdict.allCorrect) return 1;
  return model.partialCredit === 'perPart' ? verdict.partShare : 0;
};

/*
 * The parts as they are recorded. Each keeps whether it is right (the ✓ / ✗ a
 * student sees in practice), but its CREDIT follows the question's rule: the
 * attempt policy records the larger of the score and the parts' own credit
 * (functions/shared/attemptPolicy.mjs), so an all-or-nothing item whose parts
 * carried 1 each would be recorded at "3 of 4" = 75%. All or nothing: every
 * part's credit is 1 only when the whole answer is right. Incomplete: 0
 * everywhere, as STAAR scores it.
 */
export const responseFormatsRecordedParts = (model, verdict) => verdict.parts.map((part) => {
  let credit = 0;
  if (verdict.allCorrect) credit = 1;
  else if (verdict.isComplete && model.partialCredit === 'perPart') credit = part.credit;
  return { ...part, credit };
});

/** Text with $…$ mathematics as plain words for a label or a recorded response ("$8x + y$" → "8x + y"). */
export const plainMathText = (value) => text(value)
  .replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '$1/$2')
  .replace(/\\(left|right)/g, '')
  .replace(/\\(le|leq)\b/g, '≤')
  .replace(/\\(ge|geq)\b/g, '≥')
  .replace(/\\cdot\b/g, '·')
  .replace(/\\times\b/g, '×')
  .replace(/\\[a-zA-Z]+/g, '')
  .replace(/\$/g, '')
  .replace(/[{}]/g, '')
  .replace(/\s+/g, ' ')
  .trim();

/** How far along the student is, for the Check gate and the screen. */
export const responseFormatsProgress = (model, work) => {
  const read = readResponseFormatsWork(model, work);
  if (model.mode === 'multiselect') return { done: read.selected.length, total: model.selectCount, ready: read.selected.length === model.selectCount };
  const values = Object.values(model.mode === 'inlineChoice' ? read.choices : model.mode === 'tileBoxes' ? read.placements : read.rows);
  const done = values.filter(Boolean).length;
  return { done, total: values.length, ready: values.length > 0 && done === values.length };
};

/** Words for the parts of the key, for the solution review: [{ label, value }]. */
export const responseFormatsKeyItems = (model) => {
  const pairs = responseFormatsKeyWork(model);
  if (!pairs) return [];
  const key = readResponseFormatsWork(model, pairs);
  if (model.mode === 'multiselect') return key.selected.map((id, index) => ({ label: `Answer ${index + 1}`, value: labelOf(model.options, id) }));
  if (model.mode === 'inlineChoice') return model.dropdowns.map((dropdown, index) => ({ label: dropdown.label || `Drop-down ${index + 1}`, value: labelOf(dropdown.options, key.choices[dropdown.id]) }));
  if (model.mode === 'tileBoxes') return model.boxes.map((box, index) => ({ label: box.label || `Box ${index + 1}`, value: labelOf(model.tiles, key.placements[box.id]) }));
  return model.rows.map((row) => ({ label: row.label, value: labelOf(model.columns, key.rows[row.id]) }));
};

/* --------------------------------------------------------- display order */

const hashSeed = (value) => {
  let hash = 2166136261;
  for (const char of String(value)) { hash ^= char.codePointAt(0); hash = Math.imul(hash, 16777619) >>> 0; }
  return hash || 0x9e3779b9;
};
const shuffledIds = (ids, seed) => {
  const order = [...ids];
  if (order.length < 2) return order;
  let state = hashSeed(`${seed}|${ids.join('|')}`);
  for (let index = order.length - 1; index > 0; index -= 1) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const swap = state % (index + 1);
    [order[index], order[swap]] = [order[swap], order[index]];
  }
  // The authored first option is never drawn first only because it was written first.
  if (order[0] === ids[0]) order.push(order.shift());
  return order;
};

/**
 * The order the screen draws ids in: { options } | { dropdowns: { id: [optionId] } }
 * | { tiles } | { columns }. Only the DRAWING order: ids, work and grading are
 * the same in any order. Stable for one seed, so nothing moves between tries.
 */
export const responseFormatsDisplayOrder = (model, seed = '') => {
  const ids = (list) => asArray(list).map((entry) => entry.id);
  const order = (list, salt) => (model.shuffleOptions ? shuffledIds(ids(list), `${seed}:${salt}`) : ids(list));
  if (model.mode === 'multiselect') return { options: order(model.options, 'options') };
  if (model.mode === 'inlineChoice') return { dropdowns: Object.fromEntries(asArray(model.dropdowns).map((dropdown) => [dropdown.id, order(dropdown.options, dropdown.id)])) };
  if (model.mode === 'tileBoxes') return { tiles: order(model.tiles, 'tiles') };
  // A table's columns are headings ("In the solution set / Not in the solution set"): never shuffled.
  return { columns: ids(model.columns) };
};
