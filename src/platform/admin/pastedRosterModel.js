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

// A comma-separated line whose every cell is either wholly quoted or holds no
// quote. The two forms cannot match the same text, so a long line cannot make
// this backtrack.
const CELL = String.raw`(?:\s*"(?:[^"]|"")*"\s*|[^",]*)`;
const QUOTED_COMMA_LINE = new RegExp(`^${CELL}(?:,${CELL})*$`);

/**
 * Why a line's quotation marks cannot be read for sure, or ''. A spreadsheet
 * copies a cell holding a line break or a quote inside quotes; guessing at one
 * would cut a name short or keep the quotes in it. In a comma-separated line a
 * quoted cell is read by the usual CSV rules ("" is one quote); anything else
 * with a quote, and any quote in a tab-separated line, blocks the row.
 */
export const quoteProblemOf = (line) => {
  const text = String(line);
  if (!text.includes('"')) return '';
  const wellQuoted = !text.includes('\t') && QUOTED_COMMA_LINE.test(text);
  return wellQuoted ? '' : 'This row has quotation marks that cannot be read for sure (a line break or a quote inside a cell). Remove them and keep each student on one line.';
};

/** A line holding a tab is split on tabs (a spreadsheet copy); any other on commas. */
export const splitPastedLine = (line) => (String(line).includes('\t') ? String(line).split('\t') : splitCommaLine(String(line)))
  .map((cell) => cell.trim());

// What a cell of a header row can name. English only: a heading the screen
// does not know is refused, not translated. Case, spaces and punctuation do not
// count, nor do the words "student" (or "stu"), "legal" and "preferred".
// "number" is a bare "#", "No.", "Num" or "Number": it heads a numbered class
// list as often as an ID column, so it is not the ID.
const HEADINGS = [
  ['id', /^(district|sis|local|perm)*(id|id#|idnumber|number|no|num|#)$/],
  ['first', /^(first|firstname|fname|given|givenname|forename)$/],
  ['last', /^(last|lastname|lname|surname|family|familyname)$/],
  ['name', /^name$/],
];
const BARE_NUMBER = /^(#|no|num|number)$/;
const headingOf = (cell) => {
  const letters = String(cell).toLowerCase().replace(/[^a-z#]/g, '');
  if (BARE_NUMBER.test(letters)) return 'number';
  // "Student Surname" keeps the s of "surname".
  const word = letters.replace(/student(s(?!urname))?|stu|legal|preferred/g, '');
  return HEADINGS.find(([, pattern]) => pattern.test(word))?.[0] || null;
};
// A row of column headings, not a student: it names the ID (or a number) column
// first, or at least two columns. A row with a number for an ID is always a student.
const readsAsHeadings = (cells) => !/^\d+$/.test(cells[0] || '')
  && (['id', 'number'].includes(headingOf(cells[0] || '')) || cells.filter((cell) => headingOf(cell)).length >= 2);
const COLUMN_ORDER = 'id,first,last';

// What people type where they have no ID. Such a row is a student, shown as a
// bad row. Any other words above the first numbered row may be headings.
const NO_ID_WORDS = new Set(['', 'na', 'none', 'tbd', 'pending', 'new', 'newstudent', 'unknown', 'noid', 'null', 'blank']);
const mayBeUnknownHeadings = ({ cells }) => cells.filter(Boolean).length >= 2
  && !/\d/.test(cells[0] || '')
  && !NO_ID_WORDS.has(String(cells[0] || '').toLowerCase().replace(/[^\p{L}]/gu, ''));

/** Why the whole paste is refused for one of its lines, or null. `rows` start with the header, if any. */
const headingRefusal = (header, lines) => {
  const want = `${PASTED_ROSTER_COLUMNS.join(', ')}, in that order`;
  let beforeFirstId = true;
  for (const line of lines) {
    const { cells } = line;
    const read = `"${cells.join(' · ')}"`;
    const where = line === header ? '' : ` on line ${line.line}`;
    if (readsAsHeadings(cells)) {
      if (cells.map(headingOf).join() === COLUMN_ORDER) continue;
      const number = cells.find((cell) => headingOf(cell) === 'number');
      if (number !== undefined) return `The header row${where} reads ${read}. The column headed "${number}" looks like row numbers, not student IDs. Delete that column, or head it "Student ID" if it holds the IDs, then paste again.`;
      // Never "delete the header" here: the numbers under it may be another agency's.
      if (cells[0] && cells.map(headingOf).join() === ',first,last') return `The header row${where} reads ${read}. The screen does not know "${cells[0]}" as a heading for the District/SIS student ID. If that column holds another number, such as a state ID, replace it with the District/SIS IDs, head it "Student ID", and paste again.`;
      return `The header row${where} reads ${read}. The columns must be ${want}. Put the columns in that order and paste again, or delete the header row if the rows are already in it.`;
    }
    if (beforeFirstId && mayBeUnknownHeadings(line)) {
      return `Line ${line.line} reads ${read}. It has no student ID, and the screen does not know these words as headings. If it is a header or a title, delete it (the columns must be ${want}). If it is a student, give the ID in digits.`;
    }
    if (/^\d+$/.test(cells[0] || '')) beforeFirstId = false;
  }
  return null;
};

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
    const quoteProblem = quoteProblemOf(line);
    rows.push({ key: `line-${index + 1}`, line: index + 1, cells, pasted: line, ...(quoteProblem && { quoteProblem }) });
  });
  const refusal = headingRefusal(header, [...(header ? [header] : []), ...rows]);
  if (refusal) return { rows: [], header, error: refusal };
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
    const base = { key: row.key, line: row.line, studentId, firstName, lastName, pasted: row.pasted, extraCells: row.cells.length !== PASTED_ROSTER_COLUMNS.length };
    const blocked = (reason) => ({ ...base, status: 'blocked', reason });
    if (row.quoteProblem) return blocked(row.quoteProblem);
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

/** The rows not created, each line exactly as it was pasted, so it is read the same way again. */
export const rowsToPasteBack = (leftover = []) => leftover.map((row) => row.pasted).join('\n');

// A cell a spreadsheet would read as a formula is written as text.
const csvCell = (value) => {
  let text = String(value ?? '');
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

/**
 * The rows not created as CSV, with the result, the reason and the line as
 * pasted. A row that did not have three cells names no first or last name here.
 */
export const rowsNotCreatedCsv = (leftover = []) => [
  [...PASTED_ROSTER_COLUMNS, 'Result', 'Reason', 'As pasted'],
  ...leftover.map((row) => {
    const unsure = row.extraCells || quoteProblemOf(row.pasted);
    return [row.studentId, unsure ? '' : row.firstName, unsure ? '' : row.lastName, row.result, row.reason, row.pasted];
  }),
].map((cells) => cells.map(csvCell).join(',')).join('\r\n');
