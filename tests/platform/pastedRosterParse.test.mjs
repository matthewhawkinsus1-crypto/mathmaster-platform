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
  splitPastedLine,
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

test('a first row with no digit in its ID cell is a header, shown and ignored; a numeric first row is kept', () => {
  const withHeader = parsePastedRoster('Student ID\tFirst name\tLast name\n1500123\tJordan\tWilliams');
  assert.deepEqual(withHeader.header, { line: 1, cells: ['Student ID', 'First name', 'Last name'] });
  assert.equal(withHeader.rows.length, 1);
  const without = parsePastedRoster('1500123\tJordan\tWilliams\nStudent ID\tFirst\tLast');
  assert.equal(without.header, null);
  assert.equal(without.rows.length, 2, 'only the FIRST row can be a header');
  assert.equal(byLine(preview('1500123\tJordan\tWilliams\nStudent ID\tFirst\tLast'))[2].status, 'blocked', 'a later word row is a bad row, not a header');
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
    { studentId: '1500001', firstName: '=HYPERLINK("http://x","y")', lastName: 'Lee', result: 'Refused', reason: '=1+1' },
    { studentId: '1500002', firstName: '+Avery', lastName: '-Lee', result: 'Outcome unknown', reason: '' },
    { studentId: '1500003', firstName: '@Sam', lastName: 'Park', result: 'Refused', reason: '@SUM(A1)' },
    { studentId: '1500004', firstName: 'Ana', lastName: 'Ruiz', result: 'Refused', reason: 'Plain, with a comma' },
  ];
  const lines = rowsNotCreatedCsv(leftover).split('\r\n');
  assert.equal(lines[0], 'District/SIS student ID,First name,Last name,Result,Reason');
  assert.equal(lines[1], `1500001,"'=HYPERLINK(""http://x"",""y"")",Lee,Refused,'=1+1`);
  assert.equal(lines[2], "1500002,'+Avery,'-Lee,Outcome unknown,");
  assert.equal(lines[3], "1500003,'@Sam,Park,Refused,'@SUM(A1)");
  assert.equal(lines[4], '1500004,Ana,Ruiz,Refused,"Plain, with a comma"', 'an ordinary cell is left as it is');
  // Through the model: an unknown row carries the "may exist" wording.
  const rows = previewPastedRoster({ rows: parsePastedRoster('1500005\tAvery\tLee').rows, classId: CLASS.classId, classes: [CLASS], students: [], checkNewStudentAccount });
  assert.equal(rowsNotCreated(rows, { 'line-1': { state: 'unknown' } })[0].reason, UNKNOWN_OUTCOME_WORDING);
});

test('the preview cannot run without the single form\'s check handed in', () => {
  assert.throws(() => previewPastedRoster({ rows: parsePastedRoster('1500001\tJo\tLee').rows, classId: CLASS.classId }), /checkNewStudentAccount/);
});
