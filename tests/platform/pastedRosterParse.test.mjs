// "PASTE A LIST": what a pasted roster is, row by row, and what each row's
// check says (docs/plans/2026-12-17-pasted-list-rostering-design.md).
// Bad input included: every row that cannot be sent is blocked with a reason,
// never guessed into shape.
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PASTED_ROSTER_MAX_ROWS,
  UNKNOWN_OUTCOME_WORDING,
  outcomeOfFailure,
  parsePastedRoster,
  previewPastedRoster,
  rowsNotCreated,
  rowsNotCreatedCsv,
  rowsToPasteBack,
  splitPastedLine,
  summarizePastedRoster,
} from '../../src/platform/admin/pastedRosterModel.js';
import { checkNewStudentAccount } from '../../src/platform/admin/newStudentAccountInput.js';

const CLASS = { classId: 'alg1-p2', name: 'Algebra I', period: 'Period 2', teacherOfRecord: 't@example.org' };
const OTHER = { classId: 'geo-p4', name: 'Geometry', period: 'Period 4' };
const preview = (text, extra = {}) => previewPastedRoster({
  rows: parsePastedRoster(text).rows, classId: CLASS.classId, classes: [CLASS, OTHER], students: [], checkNewStudentAccount, ...extra,
});
const byLine = (rows) => Object.fromEntries(rows.map((row) => [row.line, row]));

test('a spreadsheet copy is split on tabs, cells trimmed, leading zeros kept', () => {
  const { rows, header, error } = parsePastedRoster('0015001\t Jordan \tWilliams\n1500124\tAvery\tLee, Jr.');
  assert.equal(error, null);
  assert.equal(header, null);
  assert.deepEqual(rows.map((row) => row.cells), [['0015001', 'Jordan', 'Williams'], ['1500124', 'Avery', 'Lee, Jr.']], 'a comma inside a tab-separated cell is part of the name');
});

test('a comma-separated line honours "…" quoting and doubled quotes', () => {
  assert.deepEqual(splitPastedLine('1500125,"Lee, Jr.",Avery'), ['1500125', 'Lee, Jr.', 'Avery']);
  assert.deepEqual(splitPastedLine('1500126,"O""Neil",Sam'), ['1500126', 'O"Neil', 'Sam']);
  assert.deepEqual(splitPastedLine(' 1500127 , Ana ,  Ruiz '), ['1500127', 'Ana', 'Ruiz']);
});

test('\\r\\n and blank lines are accepted; line numbers are the paste\'s own', () => {
  const { rows } = parsePastedRoster('\r\n1500123\tJordan\tWilliams\r\n\r\n   \r\n1500124\tAvery\tLee\r\n');
  assert.deepEqual(rows.map((row) => row.line), [2, 5]);
});

test('a first row of column headings is a header, shown and not sent; a numeric first row is kept', () => {
  const withHeader = parsePastedRoster('Student ID\tFirst name\tLast name\n1500123\tJordan\tWilliams');
  assert.deepEqual(withHeader.header, { line: 1, cells: ['Student ID', 'First name', 'Last name'] });
  assert.equal(withHeader.rows.length, 1);
  const without = parsePastedRoster('1500123\tJordan\tWilliams\nStudent ID\tFirst\tLast');
  assert.equal(without.header, null);
  assert.equal(parsePastedRoster('1500123\tFirst\tLast').header, null, 'a row with a number for an ID is a student, whatever its names say');
  assert.equal(without.rows.length, 2, 'only the FIRST row can be a header');
  assert.equal(byLine(preview('1500123\tJordan\tWilliams\nStudent ID\tFirst\tLast'))[2].status, 'blocked', 'a later word row is a bad row, not a header');
});

test('headings are read however a school system words them, when they are in the screen\'s order', () => {
  for (const line of ['ID\tFirst\tLast', 'Student ID,First Name,Last Name', 'Student Number\tGiven name\tSurname', 'SIS ID\tLegal First Name\tLegal Last Name', 'District/SIS student ID\tFirst name\tLast name', 'student_id\tfname\tlname', 'Student #\tPreferred First Name\tFamily Name', 'Stu ID\tStu First Name\tStu Last Name']) {
    const parsed = parsePastedRoster(`${line}\n1500123\tJordan\tWilliams`);
    assert.equal(parsed.error, null, line);
    assert.equal(parsed.header?.line, 1, line);
    assert.equal(parsed.rows.length, 1, line);
  }
});

test('a header naming the columns in another order refuses the whole paste: swapped names are never previewed as ready', () => {
  for (const line of ['Student ID\tLast name\tFirst name', 'ID,Last,First', 'Last Name\tFirst Name\tStudent ID', 'First name\tLast name\tID', 'Student ID\tSurname\tGiven name', 'Student ID\tStudent Name', 'Student ID\tFirst name\tLast name\tGrade', 'Student ID\tApellido\tNombre', 'Code\tLast name\tFirst name', 'Stu ID\tStu Last Name\tStu First Name']) {
    const parsed = parsePastedRoster(`${line}\n1500123\tWilliams\tJordan`);
    assert.deepEqual(parsed.rows, [], `no row to preview or send: ${line}`);
    assert.match(parsed.error, /The header row reads ".+"\. The columns must be District\/SIS student ID, First name, Last name, in that order\./, line);
  }
});

test('a header in another order refuses the paste wherever it sits: a title line above it hides nothing', () => {
  for (const [text, line] of [
    ['Period 2 roster\nStudent ID\tLast name\tFirst name\n1500123\tWilliams\tJordan', 2],
    ['Period 2 roster\n\nPrinted 12/21\nID,Last,First\n1500123,Williams,Jordan', 4],
    ['Algebra I\nLast name\tFirst name\tStudent ID\nWilliams\tJordan\t1500123', 2],
    ['1500122\tAvery\tLee\nStudent ID\tLast name\tFirst name\n1500123\tWilliams\tJordan', 2],
  ]) {
    const parsed = parsePastedRoster(text);
    assert.deepEqual(parsed.rows, [], `no row to preview or send: ${text}`);
    assert.ok(parsed.error.startsWith(`The header row on line ${line} reads "`), parsed.error);
  }
  // In the right order under a title, nothing is refused: the title and the header are bad rows, the student is ready.
  assert.deepEqual(preview('Period 2 roster\nStudent ID\tFirst name\tLast name\n1500123\tJordan\tWilliams').map((row) => row.status), ['blocked', 'blocked', 'ready']);
});

test('a bare "#", "No.", "Num" or "Number" is not the ID column: a numbered class list is refused', () => {
  for (const head of ['#', 'No.', 'no', 'Num', 'Number', 'Número']) {
    const parsed = parsePastedRoster(`${head}\tFirst name\tLast name\n1\tJordan\tWilliams\n2\tAvery\tLee`);
    assert.deepEqual(parsed.rows, [], head);
    assert.match(parsed.error, /The header row reads /, head);
  }
  for (const head of ['Student #', 'Student No.', 'Student Number', 'Stu Num', 'District #', 'SIS Number', 'Local No', 'ID #', 'Student ID#', 'Perm ID']) {
    assert.equal(parsePastedRoster(`${head}\tFirst name\tLast name\n1500123\tJordan\tWilliams`).error, null, head);
  }
});

test('headings the screen does not know are refused, never guessed: no row is previewed under them', () => {
  for (const head of ['Matrícula\tApellido\tNombre', 'Número de estudiante\tApellidos\tNombres', 'Code\tNom\tPrénom', 'Matrikel,Nachname,Vorname']) {
    for (const above of ['', 'Period 2 roster\n']) {
      const parsed = parsePastedRoster(`${above}${head}\n1500123\tWilliams\tJordan`);
      assert.deepEqual(parsed.rows, [], head);
      assert.match(parsed.error, /^Line \d reads ".+"\. It has no student ID, and the screen does not know these words as headings\./, head);
    }
  }
  // Below the first numbered row, a word row is a bad row as before.
  assert.equal(byLine(preview('1500123\tJordan\tWilliams\nExchange\tAvery\tLee'))[2].status, 'blocked');
});

test('a state or other agency number is not the District/SIS ID: its heading is refused', () => {
  for (const head of ['State ID', 'State Student ID', 'State Number', 'State #', 'Unique ID', 'TSDS ID']) {
    const parsed = parsePastedRoster(`${head}\tFirst name\tLast name\n1500123\tJordan\tWilliams`);
    assert.deepEqual(parsed.rows, [], head);
    assert.match(parsed.error, /does not know ".+" as a heading for the District\/SIS student ID\./, head);
    assert.doesNotMatch(parsed.error, /delete the header/, 'deleting it would make the other numbers into IDs');
  }
});

test('a number column over headings the screen does not know is refused', () => {
  const parsed = parsePastedRoster('#\tApellido\tNombre\n1\tWilliams\tJordan');
  assert.deepEqual(parsed.rows, []);
  assert.match(parsed.error, /looks like row numbers/);
});

test('a first row whose ID has a digit is a student with a wrong ID, not a heading', () => {
  const rows = preview('S1500123\tJordan\tWilliams');
  assert.deepEqual(rows.map((row) => [row.line, row.status]), [[1, 'blocked']]);
});

test('the CSV leaves the names blank for a row its quotation marks block', () => {
  const [, first] = rowsNotCreatedCsv(rowsNotCreated(preview('1500123,Jordan,"Williams'))).split('\r\n');
  assert.match(first, /^1500123,,,Not sent \(preview\),/);
});

test('a bare number heading is called what it is: row numbers, not student IDs', () => {
  const parsed = parsePastedRoster('#\tFirst name\tLast name\n1\tJordan\tWilliams');
  assert.equal(parsed.error, 'The header row reads "# · First name · Last name". The column headed "#" looks like row numbers, not student IDs. Delete that column, or head it "Student ID" if it holds the IDs, then paste again.');
  assert.match(parsePastedRoster('No.\tStudent ID\tFirst\tLast\n1\t1500123\tJordan\tWilliams').error, /The column headed "No\." looks like row numbers/);
});

test('a row without exactly three cells goes back as it was pasted, so it is blocked again for the same reason', () => {
  const rows = preview('1500123,Mary,Ann,Smith\n1500124,Avery,Lee\n1500125,"Lee, Jr.",Sam,x');
  const leftover = rowsNotCreated(rows, { 'line-2': { state: 'created' } });
  const back = rowsToPasteBack(leftover);
  assert.equal(back, '1500123,Mary,Ann,Smith\n1500125,"Lee, Jr.",Sam,x');
  assert.deepEqual(preview(back).map((row) => [row.status, row.reason]), [rows[0], rows[2]].map((row) => [row.status, row.reason]));
  const [, first] = rowsNotCreatedCsv(leftover).split('\r\n');
  assert.match(first, /^1500123,,,Not sent \(preview\),"Expected 3 columns.*","1500123,Mary,Ann,Smith"$/, 'no first or last name is guessed');
});

test('quotation marks that cannot be read for sure block the row: never a cut-off or quoted name', () => {
  for (const text of ['1500123\tJordan\t"Williams\nJr."', '1500123,Jordan,"Williams\nJr."', '1500123,Jordan,"Williams', '1500123\t"Jordan ""JJ"""\tWilliams', '1500123\tJordan "JJ"\tWilliams', '1500123,Jordan "JJ",Williams', '1500123,"Lee" Jr,Sam']) {
    const rows = preview(text);
    assert.ok(rows.every((row) => row.status === 'blocked'), text);
    assert.match(rows[0].reason, /quotation marks that cannot be read for sure/, text);
    assert.equal(preview(rowsToPasteBack(rowsNotCreated(rows)))[0].status, 'blocked', `still blocked when pasted back: ${text}`);
  }
  // A tab line is not comma-quoted, however its commas and quotes fall.
  assert.equal(preview('1500123\tJordan\tLee,"Williams"')[0].status, 'blocked');
  const long = `1500123,${'a , '.repeat(40)}"`;
  const before = Date.now();
  assert.equal(preview(long)[0].status, 'blocked');
  assert.ok(Date.now() - before < 1000, 'a long line with a stray quote is answered at once');
  // A comma-separated cell quoted by the CSV rules is read, as before.
  assert.deepEqual(preview('1500125,"Lee, Jr.",Avery\n"1500126", "O""Neil" ,Sam').map((row) => [row.status, row.firstName]), [['ready', 'Lee, Jr.'], ['ready', 'O"Neil']]);
});

test('"Student Surname" keeps its s, in order and swapped', () => {
  assert.equal(parsePastedRoster('Student ID\tStudent First Name\tStudent Surname\n1500123\tJordan\tWilliams').error, null);
  assert.equal(parsePastedRoster("Student ID\tStudent's First Name\tStudent's Surname\n1500123\tJordan\tWilliams").error, null);
  const swapped = parsePastedRoster('Perm ID\tStudent Surname\tStudent First Name\n1500123\tWilliams\tJordan');
  assert.deepEqual(swapped.rows, []);
  assert.match(swapped.error, /The header row reads /);
});

test('a first row with a blank or wrong ID that carries names is a bad row, counted and listed as not created', () => {
  for (const id of ['', 'N/A', 'n/a', 'TBD', 'none', 'pending', '-', 'new student']) {
    const text = `${id}\tJordan\tWilliams\n1500124\tAvery\tLee`;
    assert.equal(parsePastedRoster(text).header, null, `"${id}" is not a header`);
    const rows = preview(text);
    assert.deepEqual(rows.map((row) => [row.line, row.firstName, row.status]), [[1, 'Jordan', 'blocked'], [2, 'Avery', 'ready']], `"${id}"`);
    assert.equal(summarizePastedRoster(rows).blocked, 1);
    assert.deepEqual(rowsNotCreated(rows).map((row) => row.line), [1, 2], 'listed among the rows not created (nothing is sent yet)');
  }
});

test('an empty paste, or only a header, is refused before any preview', () => {
  for (const text of ['', '   \n\n', 'Student ID\tFirst\tLast']) {
    const parsed = parsePastedRoster(text);
    assert.deepEqual(parsed.rows, []);
    assert.match(parsed.error, /at least one row/);
  }
});

test(`more than ${PASTED_ROSTER_MAX_ROWS} rows is refused as a whole, with the reason`, () => {
  const line = (index) => `${1500000 + index}\tFirst\tLast`;
  const atLimit = parsePastedRoster(Array.from({ length: PASTED_ROSTER_MAX_ROWS }, (_, index) => line(index)).join('\n'));
  assert.equal(atLimit.error, null);
  assert.equal(atLimit.rows.length, PASTED_ROSTER_MAX_ROWS);
  const over = parsePastedRoster(Array.from({ length: PASTED_ROSTER_MAX_ROWS + 1 }, (_, index) => line(index)).join('\n'));
  assert.deepEqual(over.rows, []);
  assert.match(over.error, new RegExp(`at most ${PASTED_ROSTER_MAX_ROWS} rows.*has ${PASTED_ROSTER_MAX_ROWS + 1}.*whole roster`));
});

test('too few or too many columns: blocked with the count, never guessed', () => {
  const rows = byLine(preview('1500123\tJordan\n1500124\tAvery\tLee\tExtra\n1500125,Lee, Jr.,Avery\n1500126\tAna\tRuiz'));
  assert.match(rows[1].reason, /Expected 3 columns .*found 2/);
  assert.match(rows[2].reason, /found 4/);
  assert.match(rows[3].reason, /found 4/, 'an unquoted comma in a comma-separated name is a column too many');
  assert.equal(rows[4].status, 'ready');
});

test('bad IDs and blank names are blocked with the single form\'s check, in its order', () => {
  const rows = byLine(preview([
    '15-0012\tJordan\tWilliams',
    '123456789012345678901\tAvery\tLee',
    'ABC123\tSam\tPark',
    '1500124\t\tLee',
    '1500125\tAvery\t',
    '\tAvery\tLee',
  ].join('\n')));
  assert.match(rows[1].reason, /1 to 20 digits/);
  assert.match(rows[2].reason, /1 to 20 digits/, '21 digits');
  assert.match(rows[3].reason, /1 to 20 digits/);
  assert.equal(rows[4].reason, 'Enter a first name.');
  assert.equal(rows[5].reason, 'Enter a last name.');
  assert.match(rows[6].reason, /1 to 20 digits/, 'a missing ID is checked first, as the single form does');
});

test('no class chosen: every row is blocked and says so', () => {
  const rows = previewPastedRoster({ rows: parsePastedRoster('1500123\tJordan\tWilliams').rows, classId: '', classes: [CLASS], students: [], checkNewStudentAccount });
  assert.equal(rows[0].status, 'blocked');
  assert.equal(rows[0].reason, 'Choose a class for the list.');
});

test('a name the server\'s own name check refuses is blocked, in that check\'s words', () => {
  const rows = byLine(preview('1500123\tjordan@example.org\tWilliams\n1500124\t1500124\tLee\n1500125\tAvery\t1500125'));
  for (const line of [1, 2, 3]) {
    assert.equal(rows[line].status, 'blocked');
    assert.equal(rows[line].reason, "Enter the student's name, not an ID, email address or placeholder.");
  }
});

test('the limit is 200 rows, by value: 200 pass, 201 are refused as a whole', () => {
  // Pinned by value (the owner's paragraph and the design say 200), not only
  // through the constant: raising the constant must turn this red.
  assert.equal(PASTED_ROSTER_MAX_ROWS, 200);
  const lines = (count) => Array.from({ length: count }, (_, index) => `${1600000 + index}\tFirst\tLast`).join('\n');
  assert.equal(parsePastedRoster(lines(200)).rows.length, 200);
  assert.equal(parsePastedRoster(lines(200)).error, null);
  const over = parsePastedRoster(lines(201));
  assert.deepEqual(over.rows, []);
  assert.match(over.error, /^Paste at most 200 rows at a time \(this paste has 201\)\./);
});

test('a failure is "outcome unknown" for exactly the five no-answer codes and any non-callable error; every server refusal is "refused"', () => {
  const unknown = ['internal', 'unavailable', 'deadline-exceeded', 'unknown', 'cancelled'];
  for (const code of unknown) {
    assert.equal(outcomeOfFailure(Object.assign(new Error(code), { code: `functions/${code}` })), 'unknown', `functions/${code}`);
  }
  for (const error of [new TypeError('Failed to fetch'), new Error('no code'), { code: 'auth/network-request-failed' }, null, undefined]) {
    assert.equal(outcomeOfFailure(error), 'unknown', `non-callable: ${String(error?.code ?? error)}`);
  }
  for (const code of ['already-exists', 'invalid-argument', 'failed-precondition', 'not-found', 'permission-denied', 'unauthenticated', 'resource-exhausted']) {
    assert.equal(outcomeOfFailure({ code: `functions/${code}`, message: 'refused' }), 'refused', `functions/${code}`);
  }
});

test('the failures CSV writes a cell a spreadsheet would run as a formula as text', () => {
  const leftover = [
    { studentId: '1500001', firstName: '=HYPERLINK("http://x","y")', lastName: 'Lee', result: 'Refused', reason: '=1+1', pasted: '=cmd' },
    { studentId: '1500002', firstName: '+Avery', lastName: '-Lee', result: 'Outcome unknown', reason: '' },
    { studentId: '1500003', firstName: '@Sam', lastName: 'Park', result: 'Refused', reason: '@SUM(A1)' },
    { studentId: '1500004', firstName: 'Ana', lastName: 'Ruiz', result: 'Refused', reason: 'Plain, with a comma' },
  ];
  const lines = rowsNotCreatedCsv(leftover).split('\r\n');
  assert.equal(lines[0], 'District/SIS student ID,First name,Last name,Result,Reason,As pasted');
  // The last column is the line as pasted (added with it): escaped like any other cell.
  assert.equal(lines[1], `1500001,"'=HYPERLINK(""http://x"",""y"")",Lee,Refused,'=1+1,'=cmd`);
  assert.equal(lines[2], "1500002,'+Avery,'-Lee,Outcome unknown,,");
  assert.equal(lines[3], "1500003,'@Sam,Park,Refused,'@SUM(A1),");
  assert.equal(lines[4], '1500004,Ana,Ruiz,Refused,"Plain, with a comma",', 'an ordinary cell is left as it is');
  // Through the model: an unknown row carries the "may exist" wording.
  const rows = previewPastedRoster({ rows: parsePastedRoster('1500005\tAvery\tLee').rows, classId: CLASS.classId, classes: [CLASS], students: [], checkNewStudentAccount });
  assert.equal(rowsNotCreated(rows, { 'line-1': { state: 'unknown' } })[0].reason, UNKNOWN_OUTCOME_WORDING);
});

test('the preview cannot run without the single form\'s check handed in', () => {
  assert.throws(() => previewPastedRoster({ rows: parsePastedRoster('1500001\tJo\tLee').rows, classId: CLASS.classId }), /checkNewStudentAccount/);
});
