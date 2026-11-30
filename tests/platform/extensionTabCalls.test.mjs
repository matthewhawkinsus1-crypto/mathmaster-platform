// How the TEAMS Sync and SchoolStatus extensions run a call in the teacher's
// tabs (extensions/*/lib/chromeTabs.js), and two TEAMS page steps whose timing
// was measured on DeSoto's live TEAMS (2026-11-29).
//
//   - Chrome refuses an `undefined` argument to scripting.executeScript
//     (Chrome 154: "Error at index 1: Value is unserializable."). Calls made
//     with no input (listClasses, status, where) used to pass one, so neither
//     extension could load anything.
//   - TEAMS filled a section's Assignments grid 4-8 s after the page; the
//     extension believed an empty grid after 6 s and read no rows.
//   - TEAMS marked the chosen section row later than the 0.2 s the extension
//     waited, and the sync stopped with "TEAMS did not select section".
import assert from 'node:assert/strict';
import test from 'node:test';

import * as teamsTabs from '../../extensions/teams-sync/lib/chromeTabs.js';
import * as schoolStatusTabs from '../../extensions/schoolstatus-messages/lib/chromeTabs.js';
import { teamsPage } from '../../extensions/teams-sync/lib/teamsPage.js';

// Chrome as it behaves now: an `undefined` argument is refused.
const strictChrome = () => {
  const sent = [];
  globalThis.chrome = {
    scripting: {
      executeScript: async ({ args }) => {
        args.forEach((value, index) => {
          if (value === undefined) {
            throw new Error(`Error in invocation of scripting.executeScript(scripting.ScriptInjection injection, optional function callback): Error at parameter 'injection': Error at property 'args': Error at index ${index}: Value is unserializable.`);
          }
        });
        sent.push(args);
        return [{ result: { value: 'answered' } }];
      },
    },
  };
  return sent;
};

test('a TEAMS Sync call made with no input reaches the page, as an empty object', async () => {
  const sent = strictChrome();
  assert.equal(await teamsTabs.callMathMaster(7)('listClasses'), 'answered');
  assert.equal(await teamsTabs.runInTeams(7)('where'), 'answered');
  assert.deepEqual(sent.map(([name, input]) => [name, input]), [['listClasses', {}], ['where', {}]]);
  // A call with input sends it unchanged.
  await teamsTabs.callMathMaster(7)('publish', { classId: 'period-1' });
  assert.deepEqual(sent.at(-1), ['publish', { classId: 'period-1' }]);
});

test('a SchoolStatus call made with no input reaches the page, as an empty object', async () => {
  const sent = strictChrome();
  const bridge = schoolStatusTabs.mathmasterAdapter(schoolStatusTabs.callMathMaster(7));
  assert.equal(await bridge.status(), 'answered');
  const page = schoolStatusTabs.runInSchoolStatus(7, async () => ({ value: 'page' }));
  assert.equal(await page('where'), 'answered');
  assert.deepEqual(sent.map(([name, input]) => [name, input]), [['status', {}], ['where', {}]]);
  await bridge.claim({ runnerId: 'ext-abc123' });
  assert.deepEqual(sent.at(-1), ['claim', { runnerId: 'ext-abc123' }]);
});

// ---- a stand-in TEAMS page ---------------------------------------------------

const COLS = ['rfdDistGbacNm', 'lcstgbcaName', 'lcstgbcaAssignedDt', 'lcstgbcaDueDt', 'lcstgbcaMaxValue', 'lcstgbcaNumCatCount', 'gradeTypeGbCycle'];
const shown = { getClientRects: () => [1] };
const installPage = ({ pathname, gridRows = () => [], sectionTable = null, onSelect = () => {} }) => {
  const grid = {
    getRowsNum: () => gridRows().length,
    getRowId: (index) => index,
    getColumnId: (index) => COLS[index],
    cells: (rowId, column) => ({ getValue: () => gridRows()[rowId][COLS[column]] }),
  };
  globalThis.location = { pathname };
  globalThis.document = {
    readyState: 'complete',
    documentElement: { dataset: {} },
    getElementById: (id) => (id === 'grid' && /GradebookSectionAssignmentsAction/.test(pathname) ? { grid } : null),
    querySelector: (selector) => (selector === '#resultsTableTable' ? sectionTable : null),
    querySelectorAll: (selector) => (selector === '#select' ? [{ ...shown, click: onSelect }] : []),
  };
};

test('an Assignments grid whose rows come 8 s after the page is read with its rows', async (t) => {
  let clock = 1_000_000;
  t.mock.method(Date, 'now', () => clock);
  const row = { rfdDistGbacNm: 'Daily', lcstgbcaName: '2. Classwork: Rational Exponents', lcstgbcaAssignedDt: '11-13-2026', lcstgbcaDueDt: '11-13-2026', lcstgbcaMaxValue: '100', lcstgbcaNumCatCount: '1', gradeTypeGbCycle: '3' };
  let rows = [];
  installPage({ pathname: '/grading/GradebookSectionAssignmentsAction.do', gridRows: () => rows });
  for (const seconds of [0, 2, 4, 6, 7]) {
    clock = 1_000_000 + seconds * 1000;
    assert.deepEqual((await teamsPage('readAssignments', {})).value, { waiting: true }, `still waiting at ${seconds} s`);
  }
  clock = 1_000_000 + 8000;
  rows = Array.from({ length: 20 }, () => row);
  const { value } = await teamsPage('readAssignments', {});
  assert.equal(value.assignments.rows.length, 20);
  assert.equal(value.assignments.rows[0].name, '2. Classwork: Rational Exponents');
});

test('an Assignments grid that stays empty for 20 s is read as having no rows', async (t) => {
  let clock = 2_000_000;
  t.mock.method(Date, 'now', () => clock);
  installPage({ pathname: '/grading/GradebookSectionAssignmentsAction.do' });
  assert.deepEqual((await teamsPage('readAssignments', {})).value, { waiting: true });
  clock += 19_000;
  assert.deepEqual((await teamsPage('readAssignments', {})).value, { waiting: true });
  clock += 1_000;
  assert.deepEqual((await teamsPage('readAssignments', {})).value.assignments.rows, []);
});

test('a section row TEAMS marks chosen 0.6 s after the click is opened', async () => {
  const cell = (value) => ({ innerText: value, click: () => {} });
  const row = { className: '', cells: ['', '', '', '', '', '', 'Algebra I', '15000', '01', 'S1 , S2', '05', 'B', ''].map(cell) };
  row.cells[6].click = () => setTimeout(() => { row.className = 'tableSelected'; }, 600);
  let selected = 0;
  installPage({
    pathname: '/grading/EntryPointSectionGradingSearchResultsAction.do',
    sectionTable: { rows: [{ cells: [] }, row] },
    onSelect: () => { selected += 1; },
  });
  const result = await teamsPage('openSection', { sectionRef: '15000/01' });
  assert.equal(result.error, undefined, result.error);
  assert.deepEqual(result.value, { waiting: true });
  assert.equal(selected, 1, 'Select is pressed once the row is chosen');
});

test('a section row TEAMS never marks chosen still stops the step, with nothing pressed', async () => {
  const cell = (value) => ({ innerText: value, click: () => {} });
  const row = { className: '', cells: ['', '', '', '', '', '', 'Algebra I', '15000', '09', 'S1 , S2', '07', 'B', ''].map(cell) };
  let selected = 0;
  installPage({
    pathname: '/grading/EntryPointSectionGradingSearchResultsAction.do',
    sectionTable: { rows: [{ cells: [] }, row] },
    onSelect: () => { selected += 1; },
  });
  const result = await teamsPage('openSection', { sectionRef: '15000/09' });
  assert.match(result.error, /TEAMS did not select section 15000\/09/);
  assert.equal(selected, 0);
});
