// A FILE OF FINAL GRADES, in a layout a district chooses.
//
// Grade Export makes one file per lesson section: who (by the district's
// student number) got what. This module writes that file for a district
// whose gradebook is filled by the file-export connector
// (districtConnectorCatalog.mjs): a district with no gradebook system, or
// with one MathMaster has no connector for yet.
//
//   gradeFileLayoutProblems(options)  what is wrong with a district's layout
//   gradeFileLayout(options)          the layout, defaults filled in
//   gradeFileText(rows, layout)       the file's text
//   gradeFile(rows, layout)           { text, extension, mediaType }
//
// THE LAYOUT is the district's `gradebook.capabilities` when its gradebook is
// the file export: every field optional, and nothing else allowed.
//
//   header     true (default) | false
//   columns    ['studentId', 'grade'] (default), or the two the other way
//   delimiter  'comma' (default) | 'semicolon'
//   labels     { studentId, grade }: the header row's words
//
// WHAT A FILE NEVER HOLDS: a student's name, or MathMaster's own account
// key. A row is a district student number and a whole-number grade, and a row
// that is anything else is refused, not written (the same rule, and the same
// refusals, as the TEAMS import file: teamsImportFile.mjs. With the header
// off this writes that file byte for byte; tests/platform/
// gradebookCsvExport.test.mjs holds the two equal).
//
// Pure and shared. No Firestore, no React, no Node built-ins.

import { csvLine } from './csvText.mjs';
import { isValidDistrictStudentId } from './studentDistrictId.mjs';

export class GradeFileError extends Error {
  constructor(message, problems = []) {
    super(message);
    this.name = 'GradeFileError';
    this.problems = problems;
  }
}

/** What a column of the file can be. The list grows by one entry when a district needs another. */
export const GRADE_FILE_COLUMNS = Object.freeze(['studentId', 'grade']);

/** A delimiter is named, so a profile never holds a bare control character. */
export const GRADE_FILE_DELIMITERS = Object.freeze({ comma: ',', semicolon: ';' });

export const DEFAULT_GRADE_FILE_LAYOUT = Object.freeze({
  header: true,
  columns: GRADE_FILE_COLUMNS,
  delimiter: 'comma',
  labels: Object.freeze({ studentId: 'Student ID', grade: 'Grade' }),
});

const LAYOUT_KEYS = Object.freeze(['header', 'columns', 'delimiter', 'labels']);
const LABEL_MAX = 40;
const isRecord = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
// A spreadsheet reads a cell that starts with one of these as a formula.
const READ_AS_A_FORMULA = /^[=+\-@]/;
/** A line break, a tab or any other control character. */
const hasControlCharacter = (text) => [...text].some((char) => char.charCodeAt(0) < 32 || char.charCodeAt(0) === 127);

/**
 * Everything wrong with a district's layout, as sentences; [] when it is
 * valid. `null` (the district gave none) is valid: the defaults.
 */
export const gradeFileLayoutProblems = (options) => {
  if (options === null || options === undefined) return [];
  if (!isRecord(options)) return ['must be an object, or null for the default layout.'];
  const problems = [];
  Object.keys(options).filter((key) => !LAYOUT_KEYS.includes(key)).forEach((key) => problems.push(`${key} is not a grade file option (${LAYOUT_KEYS.join(', ')}).`));
  if ('header' in options && typeof options.header !== 'boolean') problems.push('header must be true or false.');
  if ('delimiter' in options && !Object.hasOwn(GRADE_FILE_DELIMITERS, options.delimiter)) problems.push(`delimiter must be one of: ${Object.keys(GRADE_FILE_DELIMITERS).join(', ')}.`);
  if ('columns' in options) {
    const columns = Array.isArray(options.columns) ? options.columns : null;
    const each = columns && GRADE_FILE_COLUMNS.every((column) => columns.filter((entry) => entry === column).length === 1);
    if (!each || columns.length !== GRADE_FILE_COLUMNS.length) problems.push(`columns must list each of ${GRADE_FILE_COLUMNS.join(' and ')} once, in the order the file needs.`);
  }
  if ('labels' in options) {
    if (!isRecord(options.labels)) problems.push('labels must be an object of column -> the header row\'s word for it.');
    else {
      Object.entries(options.labels).forEach(([column, label]) => {
        if (!GRADE_FILE_COLUMNS.includes(column)) problems.push(`labels.${column} is not a column (${GRADE_FILE_COLUMNS.join(', ')}).`);
        else if (typeof label !== 'string' || !label.trim() || label !== label.trim() || label.length > LABEL_MAX || hasControlCharacter(label)) problems.push(`labels.${column} must be text of 1 to ${LABEL_MAX} characters on one line, with no space at either end.`);
        else if (READ_AS_A_FORMULA.test(label)) problems.push(`labels.${column} must not start with =, +, - or @: a spreadsheet would read it as a formula.`);
      });
    }
  }
  return problems;
};

/** A district's layout with the defaults filled in, frozen; a GradeFileError listing every problem otherwise. */
export const gradeFileLayout = (options = null) => {
  const problems = gradeFileLayoutProblems(options);
  if (problems.length) throw new GradeFileError(`The grade file layout is not valid: ${problems.join(' ')}`, problems);
  const given = options || {};
  return Object.freeze({
    header: given.header ?? DEFAULT_GRADE_FILE_LAYOUT.header,
    columns: Object.freeze([...(given.columns || DEFAULT_GRADE_FILE_LAYOUT.columns)]),
    delimiter: given.delimiter || DEFAULT_GRADE_FILE_LAYOUT.delimiter,
    labels: Object.freeze({ ...DEFAULT_GRADE_FILE_LAYOUT.labels, ...given.labels }),
  });
};

const cellOf = Object.freeze({
  studentId: (row) => String(row.sisStudentId),
  grade: (row) => String(row.grade),
});

/**
 * The file's text: an optional header row, then one line per student, each
 * line ended with CRLF. A row that is not a district student number and a
 * whole-number grade from 0 to 100 throws: a file with one wrong line is
 * never written short.
 */
export const gradeFileText = (rows, layout = DEFAULT_GRADE_FILE_LAYOUT) => {
  const delimiter = GRADE_FILE_DELIMITERS[layout.delimiter];
  const list = Array.isArray(rows) ? rows : [];
  const lines = list.map((row) => {
    // The number exactly as it will be written: one with a space at either end is refused, not trimmed.
    const exact = ['string', 'number'].includes(typeof row?.sisStudentId) && String(row.sisStudentId) === String(row.sisStudentId).trim();
    if (!exact || !isValidDistrictStudentId(row.sisStudentId) || !Number.isInteger(row.grade) || row.grade < 0 || row.grade > 100) {
      throw new GradeFileError('A grade file row needs a district student ID and a whole-number grade from 0 to 100.');
    }
    return csvLine(layout.columns.map((column) => cellOf[column](row)), delimiter);
  });
  if (layout.header) lines.unshift(csvLine(layout.columns.map((column) => layout.labels[column]), delimiter));
  return lines.map((line) => `${line}\r\n`).join('');
};

/** The file as plain data: its text, and what kind of file it is. */
export const gradeFile = (rows, layout = DEFAULT_GRADE_FILE_LAYOUT) => Object.freeze({
  text: gradeFileText(rows, layout),
  extension: 'csv',
  mediaType: 'text/csv',
});
