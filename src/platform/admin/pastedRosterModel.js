/*
 * "PASTE A LIST" — what a pasted roster is, what each row's check says, how
 * the rows are sent, and what is left over. Pure: no React, no Firebase, so
 * node tests run it (tests/platform/pastedRosterParse.test.mjs and friends).
 * Design: docs/plans/2026-12-17-pasted-list-rostering-design.md.
 *
 * Each row becomes ONE call of the existing createStudentAccount, through the
 * same client function the single form uses; the dialog passes it in as
 * `send`. Nothing here talks to the server.
 *
 * The single form's own check (checkNewStudentAccount,
 * ./newStudentAccountInput.js) is HANDED IN, never imported here: only
 * SignInAccess.jsx imports it and passes it to the dialog, so it stays inside
 * Sign-in Access's own chunk and the build makes no new shared chunk (which
 * would add an entry to a first-load preload list).
 */
import {
  resolveStudentIdentity,
  studentNamePartsFromIdentity,
  validateStudentNameInput,
} from '../../../functions/shared/studentIdentity.mjs';
import {
  canonicalDistrictStudentId,
  districtIdMatchKeys,
} from '../../../functions/shared/studentDistrictId.mjs';
import { classIdsOfStudent } from '../../../functions/shared/rosterMembership.mjs';

/** At most this many rows per paste: each server call reads the whole roster to look for the ID. */
export const PASTED_ROSTER_MAX_ROWS = 200;
export const PASTED_ROSTER_COLUMNS = Object.freeze(['District/SIS student ID', 'First name', 'Last name']);

// ---------------------------------------------------------------------------
// Parsing
// ---------------------------------------------------------------------------

/** One comma-separated line, with "…" quoting ("Lee, Jr." stays one cell; "" is a quote). */
const splitCommaLine = (line) => {
  const cells = [];
  let cell = '';
  let quoted = false;
  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];
    if (quoted) {
      if (char === '"' && line[index + 1] === '"') { cell += '"'; index += 1; }
      else if (char === '"') quoted = false;
      else cell += char;
    } else if (char === '"' && !cell.trim()) { quoted = true; cell = ''; }
    else if (char === ',') { cells.push(cell); cell = ''; }
    else cell += char;
  }
  cells.push(cell);
  return cells;
};

/** A line holding a tab is split on tabs (a spreadsheet copy); any other on commas. */
export const splitPastedLine = (line) => (String(line).includes('\t') ? String(line).split('\t') : splitCommaLine(String(line)))
  .map((cell) => cell.trim());

// What a cell of a header row can name. Case, spaces and punctuation do not
// count, nor do the words "student" (or "stu"), "legal" and "preferred".
const HEADINGS = [
  ['id', /^(district|sis|local)*(id|idnumber|number|no|num|#)$/],
  ['first', /^(first|firstname|fname|given|givenname|forename)$/],
  ['last', /^(last|lastname|lname|surname|family|familyname)$/],
  ['name', /^name$/],
];
const headingOf = (cell) => {
  const word = String(cell).toLowerCase().replace(/[^a-z#]/g, '').replace(/students?|stu|legal|preferred/g, '');
  return HEADINGS.find(([, pattern]) => pattern.test(word))?.[0] || null;
};
// A row of column headings, not a student: it names the ID column first, or at
// least two columns. A row with a number for an ID is always a student.
const readsAsHeadings = (cells) => !/^\d+$/.test(cells[0] || '')
  && (headingOf(cells[0] || '') === 'id' || cells.filter((cell) => headingOf(cell)).length >= 2);
const COLUMN_ORDER = 'id,first,last';

/**
 * The paste as rows. Blank lines are skipped. A first line that reads as
 * column headings is a header (`header` holds it). A line that reads as
 * headings, the header or one lower down (a title can sit above it), must name
 * the ID, first name and last name in that order, or the whole paste is
 * refused. Any other first line is a row, so one with a blank or wrong ID is shown and counted,
 * never dropped. Over
 * PASTED_ROSTER_MAX_ROWS rows is refused as a whole (`error`), before any
 * preview. Each row keeps its line number in the paste, so the person can
 * find it.
 */
export const parsePastedRoster = (text) => {
  const lines = String(text ?? '').split(/\r\n|\n|\r/);
  const rows = [];
  let header = null;
  lines.forEach((line, index) => {
    if (!line.trim()) return;
    const cells = splitPastedLine(line);
    if (!rows.length && header === null && readsAsHeadings(cells)) {
      header = { line: index + 1, cells };
      return;
    }
    rows.push({ key: `line-${index + 1}`, line: index + 1, cells });
  });
  const misordered = [...(header ? [header] : []), ...rows]
    .find(({ cells }) => readsAsHeadings(cells) && cells.map(headingOf).join() !== COLUMN_ORDER);
  if (misordered) {
    const where = misordered === header ? '' : ` on line ${misordered.line}`;
    return { rows: [], header, error: `The header row${where} reads "${misordered.cells.join(' · ')}". The columns must be ${PASTED_ROSTER_COLUMNS.join(', ')}, in that order. Put the columns in that order and paste again, or delete the header row if the rows are already in it.` };
  }
  if (!rows.length) return { rows: [], header, error: 'Paste at least one row: District/SIS student ID, first name, last name.' };
  if (rows.length > PASTED_ROSTER_MAX_ROWS) {
    return { rows: [], header, error: `Paste at most ${PASTED_ROSTER_MAX_ROWS} rows at a time (this paste has ${rows.length}). Each row is checked against the whole roster on the server, so a long list is sent in parts.` };
  }
  return { rows, header, error: null };
};

// ---------------------------------------------------------------------------
// The preview: each row's check
// ---------------------------------------------------------------------------

const CHECK_WORDING = {
  studentId: 'The District/SIS student ID must be 1 to 20 digits.',
  firstName: 'Enter a first name.',
  lastName: 'Enter a last name.',
  classId: 'Choose a class for the list.',
};

const classLabel = (classRecord) => (classRecord
  ? [classRecord.name || classRecord.classId, classRecord.period].filter(Boolean).join(' · ')
  : '');

// A name as compared for the warning below: case and spacing do not count.
const nameKey = (firstName, lastName) => [firstName, lastName]
  .map((part) => String(part || '').trim().replace(/\s+/g, ' ').toLowerCase())
  .join('\n');

/**
 * Every row with its check: `ready` (it will be sent) or `blocked` with the
 * reason (it will not be). In order: the column count; the single form's own
 * check (`checkNewStudentAccount`, handed in); the name check the server runs on create
 * (validateStudentNameInput: its own words); the same ID twice in the paste
 * (every copy blocked, so the person chooses); the ID already on the roster,
 * in this class or another. The roster check is advisory only: the server
 * decides, and a stale list just means the server refuses the row. A ready row
 * whose name is already on the roster under another ID stays ready and carries
 * a `warning`: two students may share a name.
 */
export const previewPastedRoster = ({ rows = [], classId = '', classes = [], students = [], checkNewStudentAccount } = {}) => {
  if (typeof checkNewStudentAccount !== 'function') throw new TypeError('previewPastedRoster needs the single form\'s checkNewStudentAccount.');
  const classById = new Map(classes.map((entry) => [entry.classId, entry]));
  const linesById = new Map();
  rows.forEach((row) => {
    const canonical = canonicalDistrictStudentId(row.cells[0]);
    if (!canonical) return;
    linesById.set(canonical, [...(linesById.get(canonical) || []), row.line]);
  });
  const holderById = new Map();
  const idsByName = new Map();
  students.forEach((student) => {
    if (student.mergedInto) return;
    const { firstName, lastName } = studentNamePartsFromIdentity(resolveStudentIdentity(student));
    if (!firstName || !lastName) return;
    const key = nameKey(firstName, lastName);
    idsByName.set(key, [...(idsByName.get(key) || []), student.sisStudentId || student.studentId]);
  });
  students.forEach((student) => {
    districtIdMatchKeys(student).forEach((key) => {
      const canonical = canonicalDistrictStudentId(key);
      if (canonical && !holderById.has(canonical)) holderById.set(canonical, student);
    });
  });

  return rows.map((row) => {
    const [studentId = '', firstName = '', lastName = ''] = row.cells;
    const base = { key: row.key, line: row.line, studentId, firstName, lastName };
    const blocked = (reason) => ({ ...base, status: 'blocked', reason });
    if (row.cells.length !== PASTED_ROSTER_COLUMNS.length) {
      return blocked(`Expected ${PASTED_ROSTER_COLUMNS.length} columns (${PASTED_ROSTER_COLUMNS.join(', ')}), found ${row.cells.length}.`);
    }
    const checked = checkNewStudentAccount({ studentId, firstName, lastName, classId });
    if (!checked.ok) return blocked(CHECK_WORDING[checked.problem]);
    const named = validateStudentNameInput({ firstName, lastName }, { studentId, sisStudentId: studentId });
    if (!named.ok) return blocked(named.error);
    const canonical = canonicalDistrictStudentId(studentId);
    const sameLines = linesById.get(canonical) || [];
    if (sameLines.length > 1) return blocked(`This ID appears more than once in the paste (lines ${sameLines.join(', ')}). Keep one and preview again.`);
    const holder = holderById.get(canonical);
    if (holder) {
      const holderClassIds = classIdsOfStudent(holder);
      if (holderClassIds.includes(classId)) return blocked('Already in this class.');
      const known = holderClassIds.map((id) => classById.get(id)).filter(Boolean);
      return blocked(`Already in MathMaster${known.length ? ` (${known.map(classLabel).join('; ')})` : ''}.`);
    }
    const namesakes = idsByName.get(nameKey(firstName, lastName));
    const warning = namesakes
      ? `A student with this name is already in MathMaster (ID ${namesakes.join(', ')}). If it is the same child, do not create a second account.`
      : '';
    return { ...base, status: 'ready', reason: '', ...(warning && { warning }) };
  });
};

// ---------------------------------------------------------------------------
// Sending
// ---------------------------------------------------------------------------

/*
 * A refusal is the server answering "no": the account was not created. An
 * unknown outcome is a call that may never have been answered (the SDK says
 * internal, unavailable, deadline-exceeded, unknown or cancelled, or the
 * failure is not a callable error at all): the account may exist. Neither is
 * ever retried here.
 */
const OUTCOME_UNKNOWN_CODES = new Set([
  'functions/internal',
  'functions/unavailable',
  'functions/deadline-exceeded',
  'functions/unknown',
  'functions/cancelled',
]);

export const outcomeOfFailure = (error) => {
  const code = String(error?.code || '');
  if (!code.startsWith('functions/') || OUTCOME_UNKNOWN_CODES.has(code)) return 'unknown';
  return 'refused';
};

export const UNKNOWN_OUTCOME_WORDING = 'Outcome unknown: the account may exist. Refresh the account list and check before sending this row again.';

/**
 * Send the ready rows ONE AT A TIME, in order. `send(row)` is one
 * createStudentAccount call. A failed row never stops the rest, and no row is
 * sent twice. `isStopped()` is asked before every row: once it says yes, no
 * further row is sent (the one in flight still reports). `report(key, result)`
 * gets { state: 'sending' }, then { state: 'created', result } or
 * { state: 'refused' | 'unknown', error }.
 */
export const sendPastedRoster = async ({ rows = [], send, isStopped = () => false, report = () => {} }) => {
  for (const row of rows) {
    if (row.status !== 'ready') continue;
    if (isStopped()) return { stopped: true };
    report(row.key, { state: 'sending' });
    try {
      const result = await send(row);
      report(row.key, { state: 'created', result });
    } catch (error) {
      report(row.key, { state: outcomeOfFailure(error), error });
    }
  }
  return { stopped: false };
};

/** Each row's state for the table: blocked, not sent, sending, created, refused or unknown. */
export const rowState = (row, results = {}) => (row.status === 'blocked' ? 'blocked' : results[row.key]?.state || 'notSent');

export const summarizePastedRoster = (rows = [], results = {}) => {
  const counts = { total: rows.length, ready: 0, blocked: 0, notSent: 0, sending: 0, created: 0, refused: 0, unknown: 0 };
  rows.forEach((row) => {
    if (row.status === 'ready') counts.ready += 1;
    counts[rowState(row, results)] += 1;
  });
  counts.answered = counts.created + counts.refused + counts.unknown;
  return counts;
};

// ---------------------------------------------------------------------------
// What is left over: the rows that were not created
// ---------------------------------------------------------------------------

const RESULT_WORDING = { blocked: 'Not sent (preview)', notSent: 'Not sent', sending: 'No answer yet', refused: 'Refused', unknown: 'Outcome unknown' };

/** Every row not created, with its state and reason (`describe(error)` words a server failure). */
export const rowsNotCreated = (rows = [], results = {}, describe = (error) => String(error?.message || '')) => rows
  .map((row) => ({ row, state: rowState(row, results) }))
  .filter(({ state }) => state !== 'created')
  .map(({ row, state }) => ({
    ...row,
    state,
    result: RESULT_WORDING[state],
    reason: state === 'blocked' ? row.reason
      : state === 'refused' ? describe(results[row.key]?.error)
        : state === 'unknown' ? UNKNOWN_OUTCOME_WORDING
          : '',
  }));

/** The rows not created, tab-separated in the paste's own three columns, ready to paste back. */
export const rowsToPasteBack = (leftover = []) => leftover
  .map((row) => [row.studentId, row.firstName, row.lastName].join('\t'))
  .join('\n');

// A cell a spreadsheet would read as a formula is written as text.
const csvCell = (value) => {
  let text = String(value ?? '');
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

/** The rows not created as CSV, with the result and the reason. */
export const rowsNotCreatedCsv = (leftover = []) => [
  [...PASTED_ROSTER_COLUMNS, 'Result', 'Reason'],
  ...leftover.map((row) => [row.studentId, row.firstName, row.lastName, row.result, row.reason]),
].map((cells) => cells.map(csvCell).join(',')).join('\r\n');
