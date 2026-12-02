// Reading TEAMS's own average from the gradebook page (extensions/teams-sync
// lib/teamsPage.js readGradebook), against a fake of DeSoto's gradebook as it
// was read on 2026-12-02: the roster's header "# | Local ID | Student Name |
// GL | SCH | D | S | A | L | Avg", label rows of one cell, the grade grid row
// for row. All data here is synthetic.
import assert from 'node:assert/strict';
import test from 'node:test';

import { teamsPage } from '../../extensions/teams-sync/lib/teamsPage.js';
import { buildTeamsReadback } from '../../extensions/teams-sync/lib/readback.js';

const HEADER = ['#', 'Local ID', 'Student Name', 'GL', 'SCH', 'D', 'S', 'A', 'L', 'Avg'];
const cell = (innerText, href = '') => ({
  innerText,
  querySelector: (selector) => (href && /assignmentId/.test(selector) ? { getAttribute: () => href } : null),
});
const table = (rows) => ({ rows: rows.map((cells) => ({ cells: cells.map((value) => (typeof value === 'string' ? cell(value) : value)) })) });
const student = (n, id, avg) => [String(n), id, 'Student, Synthetic', '09', '001', 'D', 'S', 'A', '', avg];

const install = ({ header = HEADER, left, right }) => {
  const nodes = {
    '#tabletopRight1 table': table([
      [cell('1. Warm-up: Systems', '/x?assignmentId=3001'), cell('District Test', '/x?assignmentId=3002')],
      ['100x1', '100x1'],
      ['Daily', 'Test'],
      ['Nov 17', 'Nov 12'],
    ]),
    '#tablebotLeft1 table': table(left),
    '#tablebottomRight1 table': table(right),
    '#tabletopLeft1 table': header ? table([header]) : null,
    '#selectedSectiontxt': { value: '15001/01 - Algebra I Honor - S1 , S2 - A/01' },
    '[id^="MP"][id$="_TAB"].tabsActive': { id: 'MP3_TAB' },
  };
  globalThis.document = {
    readyState: 'complete',
    querySelector: (selector) => nodes[selector] ?? null,
    querySelectorAll: () => [],
    getElementById: () => null,
  };
  globalThis.location = { pathname: '/grading/SectionGradingSearchResultsSelectAction.do' };
};

const LEFT = [
  ['All'], ['Class Average'], ['Scheduled Students With Ownership'],
  student(1, '1500101', '87'),
  student(2, '1500102', 'NG'),
  ['Dropped Students Without Ownership'],
  student(3, '1500103', '64'),
];
const RIGHT = [['', ''], ['85', '72'], ['', ''], ['90', '80'], ['', ''], ['', ''], ['60', '']];

test("the gradebook read carries each row's Avg when TEAMS shows its Avg column", async () => {
  install({ left: LEFT, right: RIGHT });
  const { value, error } = await teamsPage('readGradebook');
  assert.equal(error, undefined);
  const { gradebook } = value;
  assert.equal(gradebook.averagesShown, true);
  assert.deepEqual(gradebook.roster.filter((row) => row.id).map((row) => [row.id, row.average]), [['1500101', '87'], ['1500102', 'NG'], ['1500103', '64']]);
  assert.deepEqual(gradebook.cells['3002'], ['', '72', '', '80', '', '', ''], 'row for row, the class average row included');
  const { readback } = buildTeamsReadback({ gradebook, assignments: null });
  assert.deepEqual(readback.averages, { 1500101: 87, 1500102: 'NG' }, 'only scheduled students');
  assert.deepEqual(readback.columns.map((column) => column.max), [100, 100]);
});

test('no Avg header, two of them, or a row that does not have the header\'s cells: no average is read', async () => {
  install({ header: HEADER.slice(0, 9), left: LEFT.map((row) => (row.length === 10 ? row.slice(0, 9) : row)), right: RIGHT });
  let { gradebook } = (await teamsPage('readGradebook')).value;
  assert.equal(gradebook.averagesShown, false);
  assert.ok(gradebook.roster.every((row) => row.average === undefined));
  assert.equal(buildTeamsReadback({ gradebook, assignments: null }).readback.averages, undefined);

  install({ header: [...HEADER.slice(0, 9), 'Avg', 'Avg'], left: LEFT, right: RIGHT });
  ({ gradebook } = (await teamsPage('readGradebook')).value);
  assert.equal(gradebook.averagesShown, false, 'two Avg columns: neither is trusted');

  // A row one cell short (a column hidden on it alone) would put the L flag
  // where Avg is: it is not read.
  const short = LEFT.map((row) => (row[1] === '1500102' ? row.slice(0, 9) : row));
  install({ left: short, right: RIGHT });
  ({ gradebook } = (await teamsPage('readGradebook')).value);
  assert.deepEqual(gradebook.roster.filter((row) => row.id).map((row) => row.average), ['87', undefined, '64']);
});

test('the gradebook is not read while TEAMS is still loading it', async () => {
  install({ left: LEFT, right: RIGHT });
  globalThis.document.readyState = 'loading';
  assert.deepEqual((await teamsPage('readGradebook')).value, { waiting: true });
});
