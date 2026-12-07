// A small fake of the two TEAMS pages the extension adds an assignment
// through, enough to run the real page code (extensions/teams-sync/lib/
// teamsPage.js) and the real adapter (teamsAdapter.js) in Node:
//   the gradebook        one column per saved assignment, with its TEAMS id
//   the Assignments grid the grid object the page code drives (rows by id,
//                        cells opened by a click, closed by editStop, a
//                        dropdown list, #add, "Return to Gradebook")
// It behaves as DeSoto's TEAMS was seen to on 2026-11-29 and 2026-12-03:
//   - the Assignments page and its grid object are there at once, and the
//     rows arrive `rowsArriveAfterMs` later;
//     (`firstRows` of them may come first, and the others `restAfterMs`
//     after those: a grid that is neither empty nor complete);
//   - Add pressed before the rows arrive gives its blank row when they do,
//     after them;
//   - a row is saved when another row is clicked;
//   - with `editReplyMs`, a value put in a cell shows only that long after,
//     when TEAMS's server has answered (2026-12-03 afternoon: a chosen
//     Category showed about 5 s after the click).
// Time is the fake's own: setTimeout and Date.now are replaced while it is
// installed, so a 20 s wait costs nothing. All data is synthetic.
//
// EXTRA CREDIT (extension 0.7.0; the column as the owner read it on the
// live TEAMS, 2026-12-06, extension 0.8.1). The Assignments grid's column 9
// has the id 'lcstgbcaAssgnExtraCredFlg', the header (getHeaderCol)
// "Assignment for Extra Credit Only? *", and is a Y/N combo right after
// "Consider for High/Low Grade Drop? *" (lcstgbcaCnsdrHghLowDrpFlg) and
// before gradeTypeGbCycle. The grid has getHeaderCol, not getColLabel or
// getColumnLabel. TEAMS takes Y on an assignment that already has grades:
// no dialog, the grades and #Count stay; and the gradebook page's header
// shows "EC" instead of "100x1" for an extra credit column (`ecHeader`).
// STILL ASSUMED here: that it saves with the row when the row is left, like
// every other cell, and which columns come before #Count (one stand-in
// column, 'lcstgbcaImportBtn', puts it at index 9 as observed).
// `extraCreditColumn: false` is a grid without it; `labels: false` a grid
// whose headers cannot be read; `extraCreditId` / `extraCreditHeader` another
// id or header; `secondExtraCreditId` adds a second column that also looks
// like it (an id naming extra credit, the same header), so the extension
// finds two candidates.
//
// CATEGORY RESETS #COUNT (extension 0.8.2). In TEAMS, choosing a Category on
// a row resets that row's #Count (write test, 2026-11-27); the fake models it
// by putting #Count back to TEAMS's default, 1, whenever a Category is chosen
// (shown when the choice shows, so with `editReplyMs` after the reply), so a
// test proves #Count is set AFTER the category. `categories` is TEAMS's own
// Category list (Daily and Test unless given); `world.categoryResets` counts
// the resets.

const BASE_COLUMNS = ['lcstgbcaImportBtn', 'rfdDistGbacNm', 'lcstgbcaName', 'lcstgbcaAssignedDt', 'lcstgbcaDueDt', 'lcstgbcaScaleValue', 'lcstgbcaMaxValue', 'lcstgbcaNumCatCount', 'lcstgbcaCnsdrHghLowDrpFlg', 'gradeTypeGbCycle'];
const LABELS = {
  rfdDistGbacNm: 'Category', lcstgbcaName: 'Assignment Name', lcstgbcaAssignedDt: 'Assign Date', lcstgbcaDueDt: 'Due Date', lcstgbcaScaleValue: 'Scale Value',
  lcstgbcaMaxValue: 'Maximum Value *', lcstgbcaCnsdrHghLowDrpFlg: 'Consider for High/Low Grade Drop? *', lcstgbcaNumCatCount: '#Count *', gradeTypeGbCycle: 'GB Grading Cycle',
  lcstgbcaImportBtn: 'Import',
};
export const TEAMS_FAKE_EXTRA_CREDIT_ID = 'lcstgbcaAssgnExtraCredFlg';
export const TEAMS_FAKE_EXTRA_CREDIT_HEADER = 'Assignment for Extra Credit Only? *';
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const SECTION_TEXT = '15001/01 - Algebra I Honor - S1 , S2 - A/01';
const shown = { getClientRects: () => [1], getBoundingClientRect: () => ({ left: 0, top: 0, width: 10, height: 10 }), scrollIntoView() {} };

export const installTeamsAssignmentsFake = ({
  assignments = [], rowsArriveAfterMs = 0, firstRows = 0, restAfterMs = 0, editReplyMs = 0,
  categories = ['Daily', 'Test'], extraCreditColumn = true, extraCreditId = TEAMS_FAKE_EXTRA_CREDIT_ID, extraCreditHeader = TEAMS_FAKE_EXTRA_CREDIT_HEADER, labels = true, secondExtraCreditId = '', ecHeader = true,
} = {}) => {
  const extraIds = [extraCreditId, ...(secondExtraCreditId ? [secondExtraCreditId] : [])];
  const GRID_COLUMNS = extraCreditColumn
    ? [...BASE_COLUMNS.slice(0, BASE_COLUMNS.indexOf('lcstgbcaCnsdrHghLowDrpFlg') + 1), ...extraIds, ...BASE_COLUMNS.slice(BASE_COLUMNS.indexOf('lcstgbcaCnsdrHghLowDrpFlg') + 1)]
    : BASE_COLUMNS;
  const COMBOS = { rfdDistGbacNm: categories, lcstgbcaCnsdrHghLowDrpFlg: ['Y', 'N'], ...(extraCreditColumn ? Object.fromEntries(extraIds.map((id) => [id, ['Y', 'N']])) : {}) };
  const labelOf = (id) => (extraIds.includes(id) ? extraCreditHeader : LABELS[id] || '');
  const real = { setTimeout: globalThis.setTimeout, now: Date.now, document: globalThis.document, location: globalThis.location, window: globalThis.window, MouseEvent: globalThis.MouseEvent, KeyboardEvent: globalThis.KeyboardEvent };
  let clock = 1_800_000_000_000;
  globalThis.setTimeout = (fn, ms = 0) => real.setTimeout(() => { clock += ms; fn(); }, 0);
  Date.now = () => clock;
  class FakeEvent { constructor(type, init = {}) { this.type = type; Object.assign(this, init); } }
  globalThis.MouseEvent = FakeEvent;
  globalThis.KeyboardEvent = FakeEvent;
  globalThis.window = {};

  let nextRow = 1;
  let nextColumn = 9000;
  const makeRow = (fields = {}, saved = false) => {
    const row = { rowId: `row${nextRow++}`, saved, columnId: saved ? String(nextColumn++) : '', values: Object.fromEntries(GRID_COLUMNS.map((id) => [id, ''])), cells: [] };
    // A new row shows TEAMS's defaults: GB Grading Cycle 3, Extra Credit Only N (assumed shown as N).
    Object.assign(row.values, { gradeTypeGbCycle: '3', ...(extraCreditColumn ? { [extraCreditId]: 'N' } : {}) }, fields);
    row.cells = GRID_COLUMNS.map((id) => ({ ...shown, rowId: row.rowId, columnId: id, dispatchEvent: (event) => { if (event.type === 'click') world.clickCell(row, id); } }));
    return row;
  };

  const world = {
    page: 'gradebook',
    rows: [],
    arriveAt: 0,
    addWaiting: 0,
    editor: null,
    typed: [], // every value put into a cell: [row name before, column, value]
    visits: 0,
    clickCell(row, columnId) {
      world.answer();
      // Clicking another row saves the one being left.
      world.rows.filter((other) => other !== row && !other.saved && other.values.lcstgbcaName).forEach((other) => { other.saved = true; other.columnId = String(nextColumn++); });
      const cell = row.cells[GRID_COLUMNS.indexOf(columnId)];
      world.editor = { cell, row, columnId, obj: COMBOS[columnId] ? null : { value: row.values[columnId], focus() {}, dispatchEvent: (event) => { if (event.key === 'Escape') world.editor = null; } } };
    },
    pending: [], // values TEAMS's server has not answered for yet: { row, columnId, value, at }
    put(row, columnId, value) {
      world.typed.push([row.values.lcstgbcaName, columnId, String(value)]);
      if (editReplyMs > 0) world.pending.push({ row, columnId, value: String(value), at: clock + editReplyMs });
      else world.apply(row, columnId, String(value));
    },
    categoryResets: 0,
    // A value as TEAMS keeps it. A chosen Category resets the row's #Count to 1.
    apply(row, columnId, value) {
      row.values[columnId] = value;
      if (columnId === 'rfdDistGbacNm') { row.values.lcstgbcaNumCatCount = '1'; world.categoryResets += 1; }
    },
    answer() {
      world.pending = world.pending.filter((edit) => {
        if (clock < edit.at) return true;
        world.apply(edit.row, edit.columnId, edit.value);
        return false;
      });
    },
    loaded: () => clock >= world.arriveAt + restAfterMs,
    visibleRows() {
      if (!world.loaded()) return clock >= world.arriveAt ? world.rows.slice(0, firstRows) : [];
      // A blank row asked for before the rows arrived comes with them, last.
      for (; world.addWaiting > 0; world.addWaiting -= 1) world.rows.push(makeRow());
      return world.rows;
    },
    openAssignmentsPage() { world.page = 'assignments'; world.visits += 1; world.arriveAt = clock + rowsArriveAfterMs; world.editor = null; world.rows = world.rows.filter((row) => row.saved); },
    assignments: () => world.rows.filter((row) => row.saved).map((row) => ({ id: row.columnId, name: row.values.lcstgbcaName, category: row.values.rfdDistGbacNm, assignedDate: row.values.lcstgbcaAssignedDt, dueDate: row.values.lcstgbcaDueDt, count: row.values.lcstgbcaNumCatCount, ...(extraCreditColumn ? { extraCredit: row.values[extraCreditId] } : {}) })),
    // The teacher sets Extra Credit Only on a row by hand (synthetic).
    teacherSetExtraCredit(name, value) { world.rows.find((row) => row.saved && row.values.lcstgbcaName === name).values[extraCreditId] = value; },
    uninstall() {
      globalThis.setTimeout = real.setTimeout; Date.now = real.now;
      for (const key of ['document', 'location', 'window', 'MouseEvent', 'KeyboardEvent']) { if (real[key] === undefined) delete globalThis[key]; else globalThis[key] = real[key]; }
    },
  };
  world.rows = assignments.map((fields) => makeRow({ rfdDistGbacNm: fields.category || 'Daily', lcstgbcaName: fields.name, lcstgbcaAssignedDt: fields.assignedDate || '11-10-2026', lcstgbcaDueDt: fields.dueDate || '11-12-2026', lcstgbcaScaleValue: '100', lcstgbcaMaxValue: fields.max || '100', lcstgbcaCnsdrHghLowDrpFlg: 'N', lcstgbcaNumCatCount: fields.count ?? '1', ...(extraCreditColumn && fields.extraCredit ? { [extraCreditId]: fields.extraCredit } : {}) }, true));

  const grid = {
    getColumnId: (index) => GRID_COLUMNS[index],
    // dhtmlxGrid's header text: getHeaderCol, as on the live TEAMS (2026-12-06).
    ...(labels ? { getHeaderCol: (index) => labelOf(GRID_COLUMNS[index]) } : {}),
    getRowsNum: () => world.visibleRows().length,
    getRowId: (index) => world.visibleRows()[index].rowId,
    cells: (rowId, index) => ({ getValue: () => { world.answer(); return world.rows.find((row) => row.rowId === String(rowId)).values[GRID_COLUMNS[index]]; } }),
    get rowsAr() { return Object.fromEntries(world.visibleRows().map((row) => [row.rowId, { childNodes: row.cells }])); },
    get editor() { return world.editor; },
    editStop() { if (world.editor?.obj) world.put(world.editor.row, world.editor.columnId, world.editor.obj.value); world.editor = null; },
  };
  const gridHost = { grid };
  const comboList = () => ({
    ...shown,
    querySelectorAll: () => COMBOS[world.editor.columnId].map((choice) => ({ ...shown, children: [], textContent: choice, dispatchEvent: (event) => { if (event.type === 'click' && world.editor) { world.put(world.editor.row, world.editor.columnId, choice); world.editor = null; } } })),
  });
  const button = (onClick) => ({ ...shown, click: onClick, dispatchEvent: (event) => { if (event.type === 'click') onClick(); } });
  const cell = (innerText, href = '') => ({ innerText, querySelector: (selector) => (href && /assignmentId/.test(selector) ? { getAttribute: () => href } : null) });
  const table = (rows) => ({ rows: rows.map((cells) => ({ cells })) });
  const gradebookHeader = () => {
    const saved = world.rows.filter((row) => row.saved);
    const due = (value) => { const m = /^(\d{2})-(\d{2})-\d{4}$/.exec(value); return m ? `${MONTHS[Number(m[1]) - 1]} ${m[2]}` : ''; };
    return table([
      saved.map((row) => cell(row.values.lcstgbcaName, `/x?assignmentId=${row.columnId}`)),
      // An extra credit column's header shows "EC", not "100x1" (live TEAMS, 2026-12-06).
      saved.map((row) => cell(ecHeader && extraCreditColumn && row.values[extraCreditId] === 'Y' ? 'EC' : `${row.values.lcstgbcaMaxValue}x${row.values.lcstgbcaNumCatCount}`)),
      saved.map((row) => cell(row.values.rfdDistGbacNm)),
      saved.map((row) => cell(due(row.values.lcstgbcaDueDt))),
    ]);
  };

  const dataset = {};
  globalThis.location = { get pathname() { return world.page === 'gradebook' ? '/grading/SectionGradingSearchResultsSelectAction.do' : '/grading/GradebookSectionAssignmentsAction.do'; } };
  globalThis.document = {
    readyState: 'complete',
    documentElement: { dataset },
    getElementById: (id) => (id === 'grid' && world.page === 'assignments' ? gridHost : null),
    querySelector(selector) {
      if (world.page !== 'gradebook') return null;
      if (selector === '#tabletopRight1 table') return gradebookHeader();
      if (selector === '#selectedSectiontxt') return { value: SECTION_TEXT };
      if (selector === '#tablebotLeft1 table' || selector === '#tablebottomRight1 table') return table([]);
      if (selector === '[id^="MP"][id$="_TAB"].tabsActive') return { id: 'MP3_TAB' };
      return null;
    },
    querySelectorAll(selector) {
      if (world.page === 'gradebook') return selector === '#assignments' ? [button(() => world.openAssignmentsPage())] : [];
      if (selector === '#add') return [button(() => { if (world.loaded()) world.rows.push(makeRow()); else world.addWaiting += 1; })];
      if (selector === 'button') return [{ ...button(() => { world.page = 'gradebook'; world.editor = null; }), innerText: 'Return to Gradebook' }];
      if (selector === 'div.combo-list') return world.editor && COMBOS[world.editor.columnId] ? [comboList()] : [];
      return [];
    },
  };
  return world;
};

export const TEAMS_FAKE_SECTION = '15001/01';
