// CSV AS TEXT: one reader and one writer (RFC 4180), for the files that
// cross MathMaster's edge in either direction: grade files going out
// (gradeExportFile.mjs) and roster files coming in (rosterFile.mjs).
//
//   csvCell / csvLine   write a cell or a line, quoting only where the text
//                       needs it
//   parseCsv            text -> rows of cells, with every malformed place
//                       reported by its line instead of guessed at
//
// The reader is strict where a guess would put the wrong text in the wrong
// column (a quote in the middle of a bare cell, text after a closing quote,
// a quoted cell that never closes) and tolerant where the standard asks it to
// be: a byte-order mark at the start is dropped, a line may end in CRLF, LF
// or CR, and an empty line is not a record.
//
// Pure and shared. No Firestore, no React, no Node built-ins.

const QUOTE = '"';

/** A cell as CSV text: quoted when it holds the delimiter, a quote, a line break, or a space at either end. */
export const csvCell = (value, delimiter = ',') => {
  const text = String(value ?? '');
  const needsQuotes = text.includes(QUOTE) || text.includes(delimiter) || /[\r\n]/.test(text) || /^\s|\s$/.test(text);
  return needsQuotes ? `${QUOTE}${text.replaceAll(QUOTE, QUOTE + QUOTE)}${QUOTE}` : text;
};

/** One line of CSV text, with no line ending. */
export const csvLine = (cells, delimiter = ',') => (Array.isArray(cells) ? cells : []).map((cell) => csvCell(cell, delimiter)).join(delimiter);

/**
 * CSV text as records.
 *
 *   rows      [{ line, cells }]: `line` is the line of the text the record
 *             starts on (1 for the first), so a message can point a person
 *             at the place in their file
 *   problems  [{ line, message }]: each malformed place. A record with a
 *             problem is left out of `rows`: half-read cells are worse than
 *             a missing row that is reported.
 */
export const parseCsv = (source, { delimiter = ',' } = {}) => {
  let text = typeof source === 'string' ? source : '';
  if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);
  const rows = [];
  const problems = [];
  let index = 0;
  let line = 1;

  while (index < text.length) {
    const startLine = line;
    const cells = [];
    let problem = '';
    let recordOpen = true;
    while (recordOpen) {
      let cell = '';
      if (text[index] === QUOTE) {
        index += 1;
        let closed = false;
        while (index < text.length) {
          const char = text[index];
          if (char === QUOTE) {
            if (text[index + 1] === QUOTE) { cell += QUOTE; index += 2; continue; }
            index += 1;
            closed = true;
            break;
          }
          if (char === '\n' || (char === '\r' && text[index + 1] !== '\n')) line += 1;
          cell += char;
          index += 1;
        }
        if (!closed) problem ||= 'a quoted cell is never closed';
        else if (index < text.length && text[index] !== delimiter && text[index] !== '\r' && text[index] !== '\n') {
          problem ||= 'there is text after a closing quotation mark';
          while (index < text.length && text[index] !== delimiter && text[index] !== '\r' && text[index] !== '\n') index += 1;
        }
      } else {
        while (index < text.length && text[index] !== delimiter && text[index] !== '\r' && text[index] !== '\n') {
          if (text[index] === QUOTE) problem ||= 'a quotation mark is inside a cell that is not quoted';
          cell += text[index];
          index += 1;
        }
      }
      cells.push(cell);
      if (index >= text.length) recordOpen = false;
      else if (text[index] === delimiter) index += 1;
      else {
        index += text[index] === '\r' && text[index + 1] === '\n' ? 2 : 1;
        line += 1;
        recordOpen = false;
      }
    }
    const empty = cells.length === 1 && cells[0] === '';
    if (problem) problems.push({ line: startLine, message: problem });
    else if (!empty) rows.push({ line: startLine, cells });
  }
  return { rows, problems };
};
