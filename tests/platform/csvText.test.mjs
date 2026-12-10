// CSV as text: the one writer and the one reader for files that cross
// MathMaster's edge (functions/shared/csvText.mjs): grade files going out,
// roster files coming in.
//
// The reader never guesses. A place it cannot read is reported with its line
// and the record is left out: a cell in the wrong column of a roster is a
// child in the wrong class.

import assert from 'node:assert/strict';
import test from 'node:test';
import { csvCell, csvLine, parseCsv } from '../../functions/shared/csvText.mjs';

const cellsOf = (text, options) => parseCsv(text, options).rows.map((row) => row.cells);

test('a cell is quoted only when it has to be: the delimiter, a quote, a line break, or a space at either end', () => {
  assert.equal(csvCell('1500123'), '1500123');
  assert.equal(csvCell(92), '92');
  assert.equal(csvCell(''), '');
  assert.equal(csvCell(null), '');
  assert.equal(csvCell('Grade, out of 100'), '"Grade, out of 100"');
  assert.equal(csvCell('say "hi"'), '"say ""hi"""');
  assert.equal(csvCell('two\nlines'), '"two\nlines"');
  assert.equal(csvCell(' padded'), '" padded"');
  assert.equal(csvCell('a;b'), 'a;b', 'a semicolon is not the delimiter here');
  assert.equal(csvCell('a;b', ';'), '"a;b"');
  assert.equal(csvCell('a,b', ';'), 'a,b');
  assert.equal(csvLine(['1001', 'O\'Neil, Pat', '']), '1001,"O\'Neil, Pat",');
  assert.equal(csvLine(['a', 'b'], ';'), 'a;b');
});

test('text is read into records, each with the line it starts on', () => {
  assert.deepEqual(parseCsv('a,b\r\n1,2\r\n'), { rows: [{ line: 1, cells: ['a', 'b'] }, { line: 2, cells: ['1', '2'] }], problems: [] });
  assert.deepEqual(cellsOf('a,b\n1,2'), [['a', 'b'], ['1', '2']], 'LF line ends, and no line end after the last record');
  assert.deepEqual(cellsOf('a,b\r1,2\r'), [['a', 'b'], ['1', '2']], 'CR line ends');
  assert.deepEqual(cellsOf('a,,c\n,,\n'), [['a', '', 'c'], ['', '', '']], 'empty cells are cells');
  assert.deepEqual(cellsOf('a,b,\n'), [['a', 'b', '']], 'a delimiter at the end is one more, empty, cell');
  assert.deepEqual(cellsOf(''), []);
  assert.deepEqual(cellsOf(null), []);
});

test('a quoted cell may hold the delimiter, a doubled quote and a line break, and the next record still knows its line', () => {
  const { rows, problems } = parseCsv('id,name,note\r\n1,"Neil, Pat","said ""hi"""\r\n2,"two\nlines",x\r\n3,y,z\r\n');
  assert.deepEqual(problems, []);
  assert.deepEqual(rows.map((row) => row.cells), [['id', 'name', 'note'], ['1', 'Neil, Pat', 'said "hi"'], ['2', 'two\nlines', 'x'], ['3', 'y', 'z']]);
  assert.deepEqual(rows.map((row) => row.line), [1, 2, 3, 5], 'the record after a two-line cell starts on line 5');
  assert.deepEqual(cellsOf('"1,2,3","a"\n'), [['1,2,3', 'a']], 'a list in one cell, as the rostering standard writes one');
  assert.deepEqual(cellsOf('""\n"",""\n'), [['', '']], 'a quoted empty cell alone on a line is an empty line');
});

test('a byte-order mark at the start is dropped, and an empty line is not a record', () => {
  assert.deepEqual(cellsOf('﻿sourcedId,name\nA1,North\n'), [['sourcedId', 'name'], ['A1', 'North']]);
  assert.deepEqual(parseCsv('a,b\n\n\n1,2\n\n').rows, [{ line: 1, cells: ['a', 'b'] }, { line: 4, cells: ['1', '2'] }]);
});

test('another delimiter reads the same way', () => {
  assert.deepEqual(cellsOf('a;b\n"x;y";2\n', { delimiter: ';' }), [['a', 'b'], ['x;y', '2']]);
  assert.deepEqual(cellsOf('a,b\n', { delimiter: ';' }), [['a,b']]);
});

test('a malformed record is reported with its line and left out; the records around it are still read', () => {
  const { rows, problems } = parseCsv('id,name\n1,Pat "the cat" Neil\n2,Ada\n3,"Grace" Hopper\n4,Mae\n');
  assert.deepEqual(rows.map((row) => row.cells), [['id', 'name'], ['2', 'Ada'], ['4', 'Mae']]);
  assert.deepEqual(problems, [
    { line: 2, message: 'a quotation mark is inside a cell that is not quoted' },
    { line: 4, message: 'there is text after a closing quotation mark' },
  ]);
  const open = parseCsv('id,name\n1,"never closed\n2,Ada\n');
  assert.deepEqual(open.rows.map((row) => row.cells), [['id', 'name']], 'everything after an unclosed quote is inside it');
  assert.deepEqual(open.problems, [{ line: 2, message: 'a quoted cell is never closed' }]);
});

test('what the writer writes, the reader reads back', () => {
  const records = [['id', 'name', 'note'], ['1', 'Neil, Pat', 'said "hi"'], ['2', ' padded ', 'two\nlines'], ['3', '', '=SUM(A1)']];
  for (const delimiter of [',', ';']) {
    const text = records.map((cells) => `${csvLine(cells, delimiter)}\r\n`).join('');
    assert.deepEqual(cellsOf(text, { delimiter }), records, `delimiter ${delimiter}`);
  }
});
