// Everything the extension does inside a TEAMS page. Chrome injects
// `teamsPage` into the teacher's signed-in TEAMS tab
// (chrome.scripting.executeScript, world MAIN, because the gradebook's grid
// and combo boxes are page objects), so the function is self-contained: it
// uses nothing from the module around it.
//
// Each call does one small thing on the page it finds and returns plain data.
// `{ waiting: true }` means the page is not there yet (TEAMS is loading); the
// caller asks again. An error means the page is not what was expected, and
// nothing was changed.
//
// What these rely on was read from DeSoto's TEAMS on 2026-11-27 (read only):
//   sections   /grading/EntryPointSectionGradingSearchResultsAction.do
//              #resultsTableTable: Course in column 7, Section in 8; a row is
//              chosen by clicking it, then #select.
//   gradebook  /grading/SectionGradingSearchResultsSelectAction.do
//              #selectedSectiontxt "15041/01 - Alg II Honors - …", tab
//              #MPn_TAB.tabsActive; header #tabletopRight1 table: name (its
//              link carries assignmentId=…), "100x1", category, "Nov 02";
//              roster #tablebotLeft1 table (Local ID in cell 1); grades
//              #tablebottomRight1 table, row for row. #assignments,
//              #return ("Return to Search Results"). Read 2026-12-02: the
//              roster's header #tabletopLeft1 is "# | Local ID | Student
//              Name | GL | SCH | D | S | A | L | Avg"; Avg is TEAMS's own
//              average for the open tab (whole numbers, "NG" with none).
//   assignments /grading/GradebookSectionAssignmentsAction.do
//              the grid object at #grid (.grid), columns by id:
//              rfdDistGbacNm (Category, combo Daily/Test), lcstgbcaName,
//              lcstgbcaAssignedDt, lcstgbcaDueDt (calendars, MM-DD-YYYY),
//              lcstgbcaMaxValue, lcstgbcaNumCatCount (#Count),
//              gradeTypeGbCycle; "Gradebook Grading Cycle Date From … To …";
//              #add; BUTTON_<row>_Import; a row saves when focus leaves it;
//              choosing Category resets #Count (write test, 2026-11-27).
//              "Return to Gradebook" (#assignments).
//              Extra credit (observed on the live TEAMS, 2026-12-06):
//              column index 9, id lcstgbcaAssgnExtraCredFlg, header
//              (getHeaderCol) "Assignment for Extra Credit Only? *", type
//              co (combo) with Y and N, right after lcstgbcaCnsdrHghLowDrp
//              Flg ("Consider for High/Low Grade Drop? *") and before
//              gradeTypeGbCycle. Found by that exact id first, then by that
//              header; chosen from its Y/N list the way High/Low Drop is.
//              TEAMS takes Y on an assignment that already has grades: no
//              dialog, the grades stay, #Count unchanged. (getColLabel and
//              getColumnLabel do not exist on this grid.)
//   import     #importAssignmentGradesContent: input[type=file][name=file];
//              combos fileDelimiter, textQualifier, headerRow,
//              overwriteExistingGrades (ComboBoxHandler.all: hidden value +
//              shown text); #studentIdColumn, #gradeColumnNo; button#import;
//              Cancel runs closeImportFilePopup(). The answer is the reloaded
//              page's div.message (span.info / span.error by line number).
//   report card /grading/SectionFinalGradesStartAction.do (title "Section
//              Report Card Grades"; mapped read only 2026-12-05), reached by
//              the gradebook's link whose text is exactly "Report Card".
//              Left grid #tablebotLeft1 > table#tableHeaderTable: Local ID,
//              Student Name, GL, SCH (a group row has one cell). Right grid
//              #tablebottomRight1 > table#tableHeaderTable, row for row; the
//              header #tabletopRight1 td.borderLeftHeading names its columns
//              (MP1 MP2 MP3 EX1 S1 MP4 MP5 MP6 EX2 SM2 F, read in the order
//              shown). A value is <td cellkey="<id>~2^…"><span>90</span></td>;
//              a blank cell is empty. "Return to Search Results" (#return)
//              leaves it for the section list. Its other buttons (Finalize,
//              Show Values, Initiate Grade Change) are never touched: the
//              extension only reads this page.

export async function teamsPage(action, args = {}) {
  // The whole step runs inside this try: an injected function cannot reach
  // anything outside itself, so errors come back as data ({ error }).
  try {
    return { value: await (async () => {
      const visible = (el) => !!el && el.getClientRects().length > 0;
      const norm = (value) => String(value ?? '').replace(/\s+/g, ' ').trim();
      const sleep = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); });
      const one = (items, what) => {
        if (items.length !== 1) throw new Error(`Expected one ${what} in TEAMS, found ${items.length}.`);
        return items[0];
      };
      const path = location.pathname;
      const onSections = /EntryPointSectionGradingSearchResultsAction|SectionFinalGradesReturnAction/.test(path) && !!document.querySelector('#resultsTableTable');
      // The Report Card has the gradebook's grid layout, so it is told apart first.
      const onReportCard = (/SectionFinalGradesStartAction/.test(path) || norm(document.title) === 'Section Report Card Grades') && !!document.querySelector('#tablebottomRight1 table');
      // The section box fills in after the grid draws: empty means still loading.
      const onGradebook = !onReportCard && !!document.querySelector('#tabletopRight1 table') && !!norm(document.querySelector('#selectedSectiontxt')?.value);
      const gridHost = document.getElementById('grid');
      const onAssignments = /GradebookSectionAssignmentsAction|TeacherGradebookAssignment/.test(path) && !!gridHost?.grid;
      // TEAMS posts every grid edit to its server (JSON-RPC) and redraws the
      // row from the reply. On the afternoon of 2026-12-03 a reply took 1-2 s
      // (0.1 s that morning), and a chosen Category showed about 5 s after the
      // click, with no overlay on the page meanwhile. So TEAMS also counts as
      // busy while one of its JSON-RPC requests is out. One out for more than
      // a minute is not an edit's and is not waited on.
      const rpc = (() => {
        if (!globalThis.__mathmasterRpc && typeof XMLHttpRequest === 'function') {
          const state = { out: 0, since: 0 };
          const { open, send } = XMLHttpRequest.prototype;
          XMLHttpRequest.prototype.open = function openTracked(method, url, ...rest) {
            this.__mathmasterRpc = /JSON-RPC/i.test(String(url));
            return open.call(this, method, url, ...rest);
          };
          XMLHttpRequest.prototype.send = function sendTracked(...rest) {
            if (this.__mathmasterRpc) {
              state.out += 1;
              state.since = Date.now();
              let done = false;
              this.addEventListener('loadend', () => { if (!done) { done = true; state.out = Math.max(0, state.out - 1); } });
            }
            return send.apply(this, rest);
          };
          globalThis.__mathmasterRpc = state;
        }
        return globalThis.__mathmasterRpc || { out: 0, since: 0 };
      })();
      const busy = () => visible(document.querySelector('.blockUI, .blockOverlay')) || document.readyState !== 'complete'
        || (rpc.out > 0 && Date.now() - rpc.since < 60000);
      const sectionRefOf = (selected) => (/^\s*([A-Za-z0-9][A-Za-z0-9_.-]*\/[A-Za-z0-9]+)\b/.exec(norm(selected)) || [])[1] || '';

      const where = () => {
        if (/SignOn|SignOut|Login/i.test(path) && document.querySelector('input[type=password]')) return { page: 'signin' };
        if (onGradebook) {
          const tab = document.querySelector('[id^="MP"][id$="_TAB"].tabsActive');
          return { page: 'gradebook', sectionRef: sectionRefOf(document.querySelector('#selectedSectiontxt').value), markingPeriod: tab ? tab.id.replace(/_TAB$/, '') : '' };
        }
        if (onReportCard) return { page: 'reportCard' };
        if (onAssignments) return { page: 'assignments', importOpen: visible(document.querySelector('#importAssignmentGradesContent')) };
        if (onSections) return { page: 'sections' };
        return { page: 'other', path };
      };

      // ---- the Assignments grid -------------------------------------------------
      const grid = () => {
        if (!onAssignments) throw new Error('Open the TEAMS Assignments page for this section first.');
        return gridHost.grid;
      };
      const columnIndex = (g, id) => {
        for (let i = 0; i < 40; i += 1) {
          let colId;
          try { colId = g.getColumnId(i); } catch { break; }
          if (colId === undefined) break;
          if (colId === id) return i;
        }
        throw new Error(`The TEAMS Assignments grid has no ${id} column.`);
      };
      const COLS = ['rfdDistGbacNm', 'lcstgbcaName', 'lcstgbcaAssignedDt', 'lcstgbcaDueDt', 'lcstgbcaMaxValue', 'lcstgbcaNumCatCount', 'gradeTypeGbCycle'];
      // TEAMS's extra credit column ("Assignment for Extra Credit Only? *").
      // OBSERVED ON THE LIVE TEAMS, 2026-12-06: index 9, id
      // lcstgbcaAssgnExtraCredFlg, a Y/N combo, header read with
      // getHeaderCol (getColLabel/getColumnLabel do not exist). Found by
      // that exact id first; else by its header (a trailing " *" taken off),
      // else by the older header or an id that names extra credit, kept in
      // case TEAMS renames it. `extraCreditIndex` answers -1 (not found:
      // extra credit is simply not read) for no candidate AND for two or
      // more; only the extra-credit steps themselves
      // (`extraCreditIndexForWrite`) refuse two candidates rather than guess
      // between them.
      const EXTRA_CREDIT_COLUMN_ID = 'lcstgbcaAssgnExtraCredFlg';
      const isExtraCreditHeader = (label) => {
        const plain = String(label || '').replace(/\s*\*\s*$/, '').trim();
        return /^assignment for extra credit only\??$/i.test(plain) || /^extra credit only$/i.test(plain);
      };
      const extraCreditCandidates = (g) => {
        const found = [];
        for (let i = 0; i < 40; i += 1) {
          let colId;
          try { colId = g.getColumnId(i); } catch { break; }
          if (colId === undefined) break;
          // The exact id is TEAMS's own: it alone decides.
          if (colId === EXTRA_CREDIT_COLUMN_ID) return [i];
          let label = '';
          for (const read of ['getHeaderCol', 'getColLabel', 'getColumnLabel']) {
            if (label || typeof g[read] !== 'function') continue;
            try { label = norm(String(g[read](i) ?? '').replace(/<[^>]*>/g, '')); } catch { label = ''; }
          }
          if (isExtraCreditHeader(label) || /extra.?cr|extr.?crd|xtr.?crd/i.test(String(colId))) found.push(i);
        }
        return found;
      };
      const extraCreditIndex = (g) => {
        const found = extraCreditCandidates(g);
        return found.length === 1 ? found[0] : -1;
      };
      const extraCreditIndexForWrite = (g) => {
        const found = extraCreditCandidates(g);
        if (found.length > 1) throw new Error('The TEAMS Assignments grid has more than one Extra Credit Only column, so extra credit was not set.');
        return found.length ? found[0] : -1;
      };
      const gridRows = () => {
        const g = grid();
        const at = Object.fromEntries(COLS.map((id) => [id, columnIndex(g, id)]));
        const extraAt = extraCreditIndex(g);
        const value = (rowId, id) => norm(String(g.cells(rowId, at[id]).getValue()).replace(/<[^>]*>/g, ''));
        return Array.from({ length: g.getRowsNum() }, (_, index) => {
          const rowId = g.getRowId(index);
          return {
            // 'Y', 'N', or '' when the grid has no Extra Credit Only column.
            extraCredit: extraAt >= 0 ? norm(String(g.cells(rowId, extraAt).getValue()).replace(/<[^>]*>/g, '')).toUpperCase() : '',
            rowId: String(rowId),
            category: value(rowId, 'rfdDistGbacNm'),
            name: value(rowId, 'lcstgbcaName'),
            assignedDate: value(rowId, 'lcstgbcaAssignedDt'),
            dueDate: value(rowId, 'lcstgbcaDueDt'),
            maxValue: value(rowId, 'lcstgbcaMaxValue'),
            count: value(rowId, 'lcstgbcaNumCatCount'),
            cycle: value(rowId, 'gradeTypeGbCycle'),
          };
        });
      };
      const cycleDates = () => {
        const label = [...document.querySelectorAll('td, th')].find((cell) => norm(cell.innerText) === 'Gradebook Grading Cycle Date');
        const row = label?.parentElement;
        const cells = row ? [...row.cells].map((cell) => norm(cell.innerText)) : [];
        const from = (cells.find((value) => /^From \d{2}-\d{2}-\d{4}/.test(value)) || '').slice(5, 15);
        const to = (cells.find((value) => /^To \d{2}-\d{2}-\d{4}/.test(value)) || '').slice(3, 13);
        return { start: from, end: to };
      };
      const rowFor = ({ name, dueDate }) => {
        const wanted = norm(name).toLowerCase();
        return one(gridRows().filter((row) => norm(row.name).toLowerCase() === wanted && (!dueDate || row.dueDate === dueDate)), `assignment "${norm(name).slice(0, 40)}"`);
      };
      // Editing works the way a teacher edits (DeSoto, 2026-11-27): TEAMS posts
      // every edit to its server (JSON-RPC doOnEditCell2, stage 1 on opening a
      // cell, stage 2 with the new value on closing it), so a cell is opened
      // with a click on it, given its value, and closed with the grid's
      // editStop; a dropdown value is chosen by clicking it in TEAMS's list.
      // Programmatic selectCell/editCell opened the wrong cell while TEAMS
      // held an editor open (it opens the Assign Date editor after Add).
      const mouse = (el, type) => {
        const r = el.getBoundingClientRect();
        el.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, view: window, button: 0, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 }));
      };
      const click = (el) => { ['mousedown', 'mouseup', 'click'].forEach((type) => mouse(el, type)); };
      const press = (el, key, keyCode) => {
        for (const type of ['keydown', 'keypress', 'keyup']) {
          const event = new KeyboardEvent(type, { key, bubbles: true, cancelable: true });
          Object.defineProperty(event, 'keyCode', { get: () => keyCode });
          Object.defineProperty(event, 'which', { get: () => keyCode });
          el.dispatchEvent(event);
        }
      };
      const liveGrid = () => document.getElementById('grid').grid;
      const cellOf = (rowId, colIndex) => liveGrid().rowsAr[rowId]?.childNodes[colIndex] || null;
      const cellText = (rowId, colIndex) => norm(String(liveGrid().cells(rowId, colIndex).getValue()).replace(/<[^>]*>/g, ''));
      const settle = async () => {
        await sleep(300);
        for (let i = 0; i < 80 && busy(); i += 1) await sleep(250);
        await sleep(300);
      };
      // A value put in a cell is looked for until TEAMS shows it, for up to
      // 20 s: TEAMS shows a chosen value only once its server has answered.
      const shows = async (rowId, colIndex, value) => {
        const wanted = norm(value);
        for (let i = 0; i < 80; i += 1) {
          if (!liveGrid().rowsAr[rowId]) throw new Error('The TEAMS assignment row is gone.');
          if (cellText(rowId, colIndex) === wanted) return true;
          await sleep(250);
        }
        return cellText(rowId, colIndex) === wanted;
      };
      const openEditor = async (rowId, colIndex) => {
        const td = cellOf(rowId, colIndex);
        if (!td) throw new Error('The TEAMS assignment row is gone.');
        td.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        click(td);
        await settle();
        if (liveGrid().editor?.cell !== td) { mouse(td, 'dblclick'); await settle(); }
        const editor = liveGrid().editor;
        if (editor?.cell !== td) throw new Error(`TEAMS did not open the ${liveGrid().getColumnId(colIndex)} cell for editing.`);
        return editor;
      };
      const typeCell = async (rowId, colIndex, value) => {
        const editor = await openEditor(rowId, colIndex);
        if (!editor.obj || !('value' in editor.obj)) throw new Error('The TEAMS cell editor has no text box.');
        editor.obj.focus();
        editor.obj.value = String(value);
        editor.obj.dispatchEvent(new Event('input', { bubbles: true }));
        // The grid's own editStop closes the editor and posts the edit (stage
        // 2), as a teacher's Tab does. A synthetic Tab is ignored by the date
        // editor, so it is not used.
        liveGrid().editStop();
        await settle();
        if (!(await shows(rowId, colIndex, value))) throw new Error(`TEAMS did not take ${norm(value)} for ${liveGrid().getColumnId(colIndex)}.`);
      };
      const chooseCell = async (rowId, colIndex, value) => {
        await openEditor(rowId, colIndex);
        const list = [...document.querySelectorAll('div.combo-list')].find(visible);
        if (!list) throw new Error('TEAMS did not show the list for this field.');
        const item = one([...list.querySelectorAll('*')].filter((el) => visible(el) && !el.children.length && norm(el.textContent) === norm(value)), `"${norm(value)}" choice`);
        click(item);
        await settle();
        if (!(await shows(rowId, colIndex, value))) throw new Error(`TEAMS did not take ${norm(value)} for ${liveGrid().getColumnId(colIndex)}.`);
      };
      // HAS THE ASSIGNMENTS GRID FINISHED LOADING? The grid object exists
      // before its rows arrive: on 2026-11-29 a section's 20 rows came 4-8 s
      // after the page. Nothing may be looked up in it, and above all nothing
      // added to it, before then: on 2026-12-03 Add was pressed while the
      // rows were still on their way, a row that arrived late was taken for
      // the new blank one, and a real assignment was renamed. Loaded means:
      // not busy, the rows there (at least `atLeast`, the number of
      // assignments the gradebook just showed), and the same rows after a
      // pause. A grid with fewer rows than that is believed only after it
      // has stayed so for 20 s. False means "ask again".
      const rowIds = () => { const g = liveGrid(); return Array.from({ length: g.getRowsNum() }, (_, index) => String(g.getRowId(index))); };
      const gridLoaded = async (atLeast = 0) => {
        if (busy()) return false;
        const data = document.documentElement.dataset;
        if (rowIds().length < Math.max(1, Number(atLeast) || 0)) {
          const since = Number(data.mathmasterEmptySince || 0);
          if (!since) { data.mathmasterEmptySince = String(Date.now()); return false; }
          if (Date.now() - since < 20000) return false;
        }
        const seen = rowIds().join('\n');
        await sleep(1500);
        if (busy() || rowIds().join('\n') !== seen) return false;
        delete data.mathmasterEmptySince;
        return true;
      };
      // Leaving the row is what saves it. TEAMS then opens the cell that was
      // clicked; it is closed again with Escape, unchanged.
      const leaveRow = async (rowId) => {
        const g = liveGrid();
        const others = Array.from({ length: g.getRowsNum() }, (_, index) => String(g.getRowId(index))).filter((id) => id !== String(rowId));
        if (!others.length) throw new Error('TEAMS has no other row to move to, so the row cannot be saved.');
        const td = cellOf(others[others.length - 1], columnIndex(g, 'lcstgbcaName'));
        td.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        click(td);
        await settle();
        const editor = liveGrid().editor;
        if (editor?.obj) { press(editor.obj, 'Escape', 27); await settle(); }
        const message = [...document.querySelectorAll('[class*="error" i]')].filter((el) => visible(el) && norm(el.innerText)).map((el) => norm(el.innerText)).join(' ');
        if (message) throw new Error(`TEAMS did not save the row: ${message.slice(0, 160)}`);
      };

      // ---- actions ---------------------------------------------------------------
      if (action === 'where') return where();

      if (action === 'openSectionList') {
        if (onSections) return { done: true };
        if (busy()) return { waiting: true };
        if (onGradebook) { one([...document.querySelectorAll('#return')].filter(visible), 'Return to Search Results button').click(); return { waiting: true }; }
        if (onAssignments) { one([...document.querySelectorAll('button')].filter((b) => visible(b) && norm(b.innerText) === 'Return to Gradebook'), 'Return to Gradebook button').click(); return { waiting: true }; }
        return { waiting: true };
      }

      if (action === 'listSections') {
        if (!onSections) return { waiting: true };
        const table = document.querySelector('#resultsTableTable');
        return {
          sections: [...table.rows].slice(1).map((row) => {
            const cells = [...row.cells].map((cell) => norm(cell.innerText));
            return { sectionRef: `${cells[7]}/${cells[8]}`, description: cells[6], term: cells[9], period: cells[10], day: cells[11] };
          }).filter((entry) => /^[^/]+\/[^/]+$/.test(entry.sectionRef)),
        };
      }

      if (action === 'openSection') {
        if (onGradebook && sectionRefOf(document.querySelector('#selectedSectiontxt').value) === args.sectionRef) return { done: true };
        if (onGradebook) { one([...document.querySelectorAll('#return')].filter(visible), 'Return to Search Results button').click(); return { waiting: true }; }
        if (onAssignments) { one([...document.querySelectorAll('button')].filter((b) => visible(b) && norm(b.innerText) === 'Return to Gradebook'), 'Return to Gradebook button').click(); return { waiting: true }; }
        if (onReportCard) { if (!busy()) { const back = one([...document.querySelectorAll('#return')].filter(visible), 'Return to Search Results button'); setTimeout(() => back.click(), 0); } return { waiting: true }; }
        // TEAMS binds the rows' click handlers (resultsTableOnClick) only once
        // the page has loaded, which can be 15 s after the list shows: a click
        // before that is lost (2026-11-29). So nothing is clicked until then.
        if (!onSections || busy()) return { waiting: true };
        const [course, section] = String(args.sectionRef || '').split('/');
        const table = document.querySelector('#resultsTableTable');
        const row = one([...table.rows].slice(1).filter((r) => norm(r.cells[7]?.innerText) === course && norm(r.cells[8]?.innerText) === section), `TEAMS section ${args.sectionRef}`);
        row.cells[6].click();
        for (let i = 0; i < 5 && !/tableSelected/.test(row.className); i += 1) await sleep(200);
        if (!/tableSelected/.test(row.className)) throw new Error(`TEAMS did not select section ${args.sectionRef}.`);
        one([...document.querySelectorAll('#select')].filter(visible), 'Select button').click();
        return { waiting: true };
      }

      if (action === 'readGradebook') {
        if (!onGradebook || busy()) return { waiting: true };
        const header = document.querySelector('#tabletopRight1 table');
        const left = document.querySelector('#tablebotLeft1 table');
        const right = document.querySelector('#tablebottomRight1 table');
        if (!left || !right || left.rows.length !== right.rows.length) throw new Error('The TEAMS roster and grade grid do not line up.');
        const [names, maxCounts, categories, dues] = [0, 1, 2, 3].map((index) => [...(header.rows[index]?.cells || [])]);
        const columns = names.map((cell, index) => {
          const link = cell.querySelector('a[href*="assignmentId="]');
          const id = (/assignmentId=([A-Za-z0-9_.:-]+)/.exec(link?.getAttribute('href') || '') || [])[1] || '';
          return { index, id, name: norm(cell.innerText), maxCount: norm(maxCounts[index]?.innerText), category: norm(categories[index]?.innerText), dueLabel: norm(dues[index]?.innerText) };
        }).filter((column) => column.name);
        // The roster comes in groups, each under a one-cell label row:
        // "Scheduled Students With Ownership", "Dropped Students With
        // Ownership", "Scheduled Students Without Ownership", "Dropped
        // Students Without Ownership" (plus "All" and "Class Average" rows at
        // the top). Every row is kept in order, so the grade grid lines up.
        // TEAMS's own average for the open marking period: the roster's "Avg"
        // column (DeSoto, 2026-12-02: "# | Local ID | Student Name | GL | SCH |
        // D | S | A | L | Avg"), a whole number, or "NG" with no grades. Read
        // only where its header is there once and a row has the header's
        // cells, so a hidden column can never shift another value into it.
        const leftHeader = [...(document.querySelector('#tabletopLeft1 table')?.rows[0]?.cells || [])].map((cell) => norm(cell.innerText));
        const avgAt = leftHeader.filter((label) => label === 'Avg').length === 1 ? leftHeader.indexOf('Avg') : -1;
        let group = '';
        const roster = [...left.rows].map((row) => {
          if (row.cells.length === 1) { group = norm(row.cells[0].innerText); return { label: group }; }
          const average = avgAt >= 0 && row.cells.length === leftHeader.length ? { average: norm(row.cells[avgAt].innerText) } : {};
          return { id: norm(row.cells[1]?.innerText), group, ...average };
        });
        const cells = {};
        columns.forEach((column) => {
          if (column.id) cells[column.id] = [...right.rows].map((row) => norm(row.cells[column.index]?.innerText));
        });
        const tab = document.querySelector('[id^="MP"][id$="_TAB"].tabsActive');
        return {
          gradebook: {
            sectionText: document.querySelector('#selectedSectiontxt').value,
            markingPeriod: tab ? tab.id.replace(/_TAB$/, '') : '',
            columns: columns.map(({ index: _index, ...column }) => column),
            roster,
            cells,
            averagesShown: avgAt >= 0,
          },
        };
      }

      // ---- the Report Card (the long game, 2026-12-05): read only -------------
      if (action === 'openReportCard') {
        if (onReportCard) return { done: true };
        if (!onGradebook || busy()) return { waiting: true };
        one([...document.querySelectorAll('a')].filter((a) => visible(a) && norm(a.innerText) === 'Report Card'), '"Report Card" link').click();
        return { waiting: true };
      }

      if (action === 'readReportCard') {
        if (!onReportCard || busy()) return { waiting: true };
        // Pure reading: no click, no field, no button on this page.
        const left = document.querySelector('#tablebotLeft1 table');
        const right = document.querySelector('#tablebottomRight1 table');
        if (!left || !right || left.rows.length !== right.rows.length) throw new Error('The TEAMS report card\'s roster and grades do not line up.');
        const headers = [...document.querySelectorAll('#tabletopRight1 table td.borderLeftHeading')].map((cell) => norm(cell.innerText));
        if (!headers.length) return { waiting: true };
        const rows = [...left.rows].map((row, index) => {
          if (row.cells.length === 1) return { label: norm(row.cells[0].innerText) };
          // The Local ID only: no name leaves the page.
          const grades = right.rows[index];
          return {
            id: norm(row.cells[0]?.innerText),
            cells: grades && grades.cells.length === headers.length ? [...grades.cells].map((cell) => norm(cell.innerText)) : null,
          };
        });
        return { reportCard: { headers, rows } };
      }

      if (action === 'leaveReportCard') {
        if (onSections || onGradebook) return { done: true };
        if (!onReportCard || busy()) return { waiting: true };
        // TEAMS's own way out, "Return to Search Results". It runs
        // confirmBeforeExit; nothing was changed on the page, so it has
        // nothing to confirm. Pressed after this step returns, so a dialog
        // (if TEAMS ever shows one) cannot hold the step open.
        const back = one([...document.querySelectorAll('#return')].filter(visible), 'Return to Search Results button');
        setTimeout(() => back.click(), 0);
        return { waiting: true };
      }

      if (action === 'openAssignments') {
        if (onAssignments) return { done: true };
        if (!onGradebook || busy()) return { waiting: true };
        one([...document.querySelectorAll('#assignments')].filter(visible), 'Assignments button').click();
        return { waiting: true };
      }

      if (action === 'returnToGradebook') {
        if (onGradebook) return { done: true };
        if (!onAssignments || busy()) return { waiting: true };
        one([...document.querySelectorAll('button')].filter((b) => visible(b) && norm(b.innerText) === 'Return to Gradebook'), 'Return to Gradebook button').click();
        return { waiting: true };
      }

      if (action === 'readAssignments') {
        if (!onAssignments || !(await gridLoaded())) return { waiting: true };
        const hiddenCycle = document.querySelector('input[name="campusGradeTypeComboId"]')?.value || '';
        const rows = gridRows();
        const cycles = [...new Set(rows.map((row) => row.cycle).filter(Boolean))];
        // `extraCreditColumn`: the grid showed Extra Credit Only, so each row's Y or N is TEAMS's own.
        return { assignments: { cycle: { id: cycles.length === 1 ? cycles[0] : '', label: hiddenCycle, ...cycleDates() }, extraCreditColumn: extraCreditIndex(grid()) >= 0, rows: rows.map(({ rowId: _rowId, ...row }) => row) } };
      }

      if (action === 'addAssignment') {
        // args.fields: TEAMS's own names, from the server's createColumn op.
        // args.knownRows: how many assignments the gradebook just showed.
        grid();
        const fields = args.fields || {};
        const name = norm(fields['Assignment Name']);
        if (!name || name.length > 64) throw new Error('The new TEAMS assignment needs a name of at most 64 characters.');
        if (!['Daily', 'Test'].includes(norm(fields.Category))) throw new Error('A TEAMS category is Daily or Test.');
        const extraCredit = norm(fields['Extra Credit Only'] ?? '');
        if (extraCredit && !['Y', 'N'].includes(extraCredit)) throw new Error('TEAMS Extra Credit Only is Y or N.');
        // Nothing is read or pressed until every row is there (gridLoaded).
        if (!(await gridLoaded(args.knownRows))) return { waiting: true };
        if (gridRows().some((row) => norm(row.name).toLowerCase() === name.toLowerCase())) throw new Error(`TEAMS already has an assignment named "${name}" in this cycle.`);
        // Extra credit is made with Y or not at all: never as an ordinary assignment to fix later.
        if (extraCredit === 'Y' && extraCreditIndexForWrite(liveGrid()) < 0) throw new Error('The TEAMS Assignments grid shows no Extra Credit Only column, so the extra credit assignment was not added.');
        const before = new Set(rowIds());
        click(one([...document.querySelectorAll('#add')].filter(visible), 'Add button'));
        const added = () => rowIds().filter((id) => !before.has(id));
        for (let i = 0; i < 60 && !added().length; i += 1) await sleep(250);
        if (!added().length) throw new Error('TEAMS did not add a new assignment row.');
        await settle();
        const at = (id) => columnIndex(liveGrid(), id);
        // THE NEW ROW IS THE ONE ROW THAT WAS NOT THERE BEFORE, AND IT IS
        // BLANK. Anything else (several rows new to this page, or one with a
        // name) means rows were still arriving, and the "new" row may be a
        // real assignment: stop before a single key is typed.
        const fresh = added();
        const NOT_BLANK = 'TEAMS did not add a blank assignment row; nothing was changed. Reload the TEAMS tab and run the sync again.';
        if (fresh.length !== 1 || cellText(fresh[0], at('lcstgbcaName'))) throw new Error(NOT_BLANK);
        const rowId = fresh[0];
        // Category first: TEAMS refuses a name before it, and choosing it
        // resets #Count to the category's default, so #Count comes last.
        await chooseCell(rowId, at('rfdDistGbacNm'), fields.Category);
        // A name is never typed over a name.
        if (cellText(rowId, at('lcstgbcaName'))) throw new Error('The new TEAMS assignment row already has a name; its name was not changed. Check the row in TEAMS.');
        await typeCell(rowId, at('lcstgbcaName'), name);
        // TEAMS checks Assign Date <= Due Date on every edit and reverts one
        // that breaks it, so the two are set in an order that keeps it true at
        // each step: the due date first when the row's current assign date is
        // not after the new due date, else the assign date first.
        const day = (value) => { const m = /^(\d{2})-(\d{2})-(\d{4})$/.exec(norm(value)); return m ? `${m[3]}${m[1]}${m[2]}` : ''; };
        const assign = norm(fields['Assign Date']);
        const due = norm(fields['Due Date']);
        if (assign && due && day(assign) > day(due)) throw new Error('The assign date is after the due date.');
        const dueFirst = !due || day(cellText(rowId, at('lcstgbcaAssignedDt'))) <= day(due);
        const dates = [['lcstgbcaAssignedDt', assign], ['lcstgbcaDueDt', due]];
        for (const [id, value] of dueFirst ? dates.reverse() : dates) {
          if (value) await typeCell(rowId, at(id), value);
        }
        // Required on a new row; DeSoto's defaults for Grade Transfer's columns.
        await typeCell(rowId, at('lcstgbcaScaleValue'), 100);
        await typeCell(rowId, at('lcstgbcaMaxValue'), fields['Maximum Value'] ?? 100);
        if (!cellText(rowId, at('lcstgbcaCnsdrHghLowDrpFlg'))) await chooseCell(rowId, at('lcstgbcaCnsdrHghLowDrpFlg'), 'N');
        // Extra Credit Only, before #Count (as Category, it might reset it).
        if (extraCredit === 'Y') await chooseCell(rowId, extraCreditIndexForWrite(liveGrid()), 'Y');
        await typeCell(rowId, at('lcstgbcaNumCatCount'), fields['#Count']);
        await leaveRow(rowId);
        return { done: true };
      }

      if (action === 'setCount') {
        if (!onAssignments || !(await gridLoaded())) return { waiting: true };
        const g = grid();
        const row = rowFor(args);
        await typeCell(row.rowId, columnIndex(g, 'lcstgbcaNumCatCount'), args.count);
        await leaveRow(row.rowId);
        return { done: true };
      }

      if (action === 'setExtraCredit') {
        // Extra Credit Only, Y or N, on an assignment MathMaster made (the
        // server's setExtraCredit). Chosen from TEAMS's own list; the row
        // saves when it is left.
        if (!onAssignments || !(await gridLoaded())) return { waiting: true };
        const wanted = norm(args.value).toUpperCase();
        if (!['Y', 'N'].includes(wanted)) throw new Error('TEAMS Extra Credit Only is Y or N.');
        const index = extraCreditIndexForWrite(grid());
        if (index < 0) throw new Error('The TEAMS Assignments grid shows no Extra Credit Only column.');
        const row = rowFor(args);
        if (cellText(row.rowId, index).toUpperCase() !== wanted) {
          await chooseCell(row.rowId, index, wanted);
          await leaveRow(row.rowId);
        }
        return { done: true };
      }

      if (action === 'setCategory') {
        // A category changed in MathMaster (the server's setCategory). Choosing
        // a Category resets #Count in TEAMS, so the category is chosen from
        // TEAMS's own list and saved first, THEN #Count is typed and saved,
        // and both are read back from the grid.
        if (!onAssignments || !(await gridLoaded())) return { waiting: true };
        const g = grid();
        const wanted = norm(args.category);
        const count = norm(args.count);
        if (!wanted) throw new Error('The category change has no category.');
        if (!/^\d+$/.test(count)) throw new Error('The #Count to set after the category is not a whole number.');
        const row = rowFor(args);
        const categoryAt = columnIndex(g, 'rfdDistGbacNm');
        const countAt = columnIndex(g, 'lcstgbcaNumCatCount');
        if (cellText(row.rowId, categoryAt) !== wanted) {
          await openEditor(row.rowId, categoryAt);
          const list = [...document.querySelectorAll('div.combo-list')].find(visible);
          const item = list && [...list.querySelectorAll('*')].find((el) => visible(el) && !el.children.length && norm(el.textContent) === wanted);
          if (!item) {
            // Close the list unchanged: nothing is chosen.
            liveGrid().editStop();
            await settle();
            throw new Error(`TEAMS has no "${wanted.slice(0, 40)}" category to choose. Nothing was changed.`);
          }
          click(item);
          await settle();
          if (!(await shows(row.rowId, categoryAt, wanted))) throw new Error(`TEAMS did not take the category ${wanted}.`);
          await leaveRow(row.rowId);
        }
        // #Count last: the category just chosen may have reset it.
        await typeCell(row.rowId, countAt, count);
        await leaveRow(row.rowId);
        // Read back: both must show what was asked for.
        const after = rowFor(args);
        const categoryOk = await shows(after.rowId, categoryAt, wanted);
        const countOk = await shows(after.rowId, countAt, count);
        if (!categoryOk || !countOk) {
          throw new Error(`TEAMS shows category ${cellText(after.rowId, categoryAt) || '(blank)'} and #Count ${cellText(after.rowId, countAt) || '(blank)'}, not ${wanted} and ${count}. Check this assignment in TEAMS.`);
        }
        return { done: true };
      }

      if (action === 'setDates') {
        // A due date changed in MathMaster (the server's setColumnDates).
        // TEAMS checks Assign Date <= Due Date on every edit and reverts one
        // that breaks it, so the two are set in the order addAssignment uses:
        // the due date first when the row's current assign date is not after
        // the new due date, else the assign date first.
        if (!onAssignments || !(await gridLoaded())) return { waiting: true };
        const g = grid();
        const fields = args.fields || {};
        const day = (value) => { const m = /^(\d{2})-(\d{2})-(\d{4})$/.exec(norm(value)); return m ? `${m[3]}${m[1]}${m[2]}` : ''; };
        const assign = norm(fields['Assign Date']);
        const due = norm(fields['Due Date']);
        if (!day(due) || (assign && !day(assign))) throw new Error('The new TEAMS dates are not MM-DD-YYYY.');
        if (assign && day(assign) > day(due)) throw new Error('The assign date is after the due date.');
        const row = rowFor(args);
        const at = (id) => columnIndex(g, id);
        const dueFirst = day(cellText(row.rowId, at('lcstgbcaAssignedDt'))) <= day(due);
        const dates = [['lcstgbcaAssignedDt', assign], ['lcstgbcaDueDt', due]];
        let changed = false;
        for (const [id, value] of dueFirst ? dates.reverse() : dates) {
          if (value && cellText(row.rowId, at(id)) !== value) { await typeCell(row.rowId, at(id), value); changed = true; }
        }
        if (changed) await leaveRow(row.rowId);
        return { done: true };
      }

      if (action === 'markForDelete') {
        // Remove from TEAMS: the row is marked and the teacher deletes it with
        // TEAMS's own Delete (the extension does not press it; see
        // teamsAdapter.js deleteColumn).
        if (!onAssignments || !(await gridLoaded())) return { waiting: true };
        const row = rowFor(args);
        const tr = liveGrid().rowsAr[row.rowId];
        if (!tr) throw new Error('The TEAMS assignment row is not on the page.');
        tr.scrollIntoView({ block: 'center', inline: 'nearest' });
        tr.style.outline = '3px solid #d93025';
        tr.style.outlineOffset = '-3px';
        let banner = document.getElementById('mathmaster-delete-banner');
        if (!banner) {
          banner = document.createElement('div');
          banner.id = 'mathmaster-delete-banner';
          banner.setAttribute('role', 'alert');
          banner.style.cssText = 'position:fixed;top:8px;left:50%;transform:translateX(-50%);z-index:2147483647;max-width:min(640px,94vw);padding:10px 14px;border-radius:8px;background:#fce8e6;color:#a50e0e;border:2px solid #d93025;font:600 14px/1.4 system-ui,sans-serif;box-shadow:0 2px 8px rgba(0,0,0,.2)';
          document.body.appendChild(banner);
        }
        const grades = Number(args.gradeCount) || 0;
        banner.textContent = `MathMaster: delete "${norm(args.name).slice(0, 64)}" (outlined in red) with TEAMS's own Delete${grades ? `. Its ${grades} grade${grades === 1 ? '' : 's'} go with it, as you confirmed in Grade Export` : ''}. The sync carries on once it is gone.`;
        return { done: true };
      }

      if (action === 'awaitDeleted') {
        // Done when the row is gone from the Assignments grid, or TEAMS went
        // back to the gradebook (the caller then checks the column there).
        if (busy()) return { waiting: true };
        if (onGradebook) { document.getElementById('mathmaster-delete-banner')?.remove(); return { done: true }; }
        if (!onAssignments) return { waiting: true };
        const wanted = norm(args.name).toLowerCase();
        const still = gridRows().some((row) => norm(row.name).toLowerCase() === wanted && (!args.dueDate || row.dueDate === args.dueDate));
        if (still) return { waiting: true };
        document.getElementById('mathmaster-delete-banner')?.remove();
        return { done: true };
      }

      if (action === 'openImport') {
        if (!onAssignments || busy()) return { waiting: true };
        const dialog = document.querySelector('#importAssignmentGradesContent');
        if (visible(dialog)) throw new Error('A TEAMS Import dialog is already open. Close it and try again.');
        if (!(await gridLoaded())) return { waiting: true };
        const row = rowFor(args);
        one([...document.querySelectorAll(`#BUTTON_${row.rowId}_Import`)].filter(visible), 'assignment Import button').click();
        document.documentElement.dataset.mathmasterImport = String(args.nonce || '');
        return { done: true };
      }

      if (action === 'submitImport') {
        if (document.documentElement.dataset.mathmasterImport !== String(args.nonce || '')) throw new Error('The TEAMS Import dialog changed before the file was attached.');
        const dialog = document.querySelector('#importAssignmentGradesContent');
        const input = [...(dialog?.querySelectorAll('input[type=file][name=file]') || [])].filter(visible);
        if (!input.length) return { waiting: true };
        const file = one(input, 'file field');
        const combos = Object.values(window.ComboBoxHandler?.all || {});
        const combo = (name) => one(combos.filter((entry) => entry && entry.name === name), `${name} setting`);
        const wanted = { fileDelimiter: 'Comma', textQualifier: 'None', headerRow: 'No', overwriteExistingGrades: args.overwrite === true ? 'Yes' : 'No' };
        // TEAMS's own ComboBox.choose reads the list it builds when the
        // dropdown is opened on screen, so it fails on one never opened. Set
        // what choose sets, from the combo's options: the shown text, the
        // hidden value, and TEAMS's change event.
        for (const [name, value] of Object.entries(wanted)) {
          const entry = combo(name);
          const hidden = document.getElementById(name);
          const shown = document.getElementById(`${name}txt`);
          if (hidden?.value !== value || norm(shown?.value) !== value) {
            const option = (entry.options || []).find((item) => String(item.value) === value);
            if (!option || !entry.txtview || !entry.valcon) throw new Error(`The TEAMS Import setting ${name} has no ${value}.`);
            entry.currentItem = option;
            entry.txtview.value = option.text;
            entry.valcon.value = option.value;
            if (typeof window.triggerEvent === 'function') window.triggerEvent(entry.txtview, 'change');
            else entry.txtview.dispatchEvent(new Event('change', { bubbles: true }));
          }
          if (hidden?.value !== value || norm(shown?.value) !== value) throw new Error(`The TEAMS Import setting ${name} is not ${value}.`);
        }
        for (const [id, value] of [['studentIdColumn', '1'], ['gradeColumnNo', '2']]) {
          const el = document.getElementById(id);
          if (!visible(el) || norm(el.value) !== value) throw new Error(`The TEAMS Import setting ${id} is not ${value}.`);
        }
        const submit = one([...dialog.querySelectorAll('button#import')].filter((b) => visible(b) && !b.disabled && norm(b.innerText) === 'Import'), 'Import button');
        const body = String(args.body || '');
        const transfer = new DataTransfer();
        transfer.items.add(new File([body], 'MathMaster.csv', { type: 'text/csv' }));
        file.files = transfer.files;
        file.dispatchEvent(new Event('input', { bubbles: true }));
        file.dispatchEvent(new Event('change', { bubbles: true }));
        if (file.files.length !== 1 || file.files[0].size !== new Blob([body]).size) throw new Error('The file could not be attached to the TEAMS Import dialog.');
        if (document.getElementById('overwriteExistingGrades')?.value !== wanted.overwriteExistingGrades) throw new Error('The TEAMS Overwrite setting changed.');
        delete document.documentElement.dataset.mathmasterImport;
        submit.click();
        return { done: true };
      }

      if (action === 'readReceipt') {
        // TEAMS answers an import by reloading the Assignments page
        // (TeacherGradebookAssignmentImportGradesAction.do) with a message box
        // (DeSoto, 2026-11-27): span.info "Total number of grades added: N",
        // and one span.error per refused line, by line number ("Error finding
        // student Id/Grade in the File for line number: 1"). `args.ids` are the
        // file's district IDs in line order, so a refused line names its
        // student without reading anything else off the page.
        if (!/ImportGradesAction/.test(path) || busy()) return { waiting: true };
        const lines = [...document.querySelectorAll('div.message span.error, div.message span.info')]
          .filter(visible)
          .map((el) => ({ error: el.classList.contains('error'), text: norm(el.innerText) }))
          .filter((line) => line.text);
        const total = lines.map((line) => /Total number of grades added:\s*(\d+)/i.exec(line.text)).find(Boolean);
        if (!total && !lines.some((line) => line.error)) return { waiting: true };
        const ids = Array.isArray(args.ids) ? args.ids.map((id) => String(id)) : [];
        const kind = (value) => (/not scheduled/i.test(value) ? 'not scheduled' : /finding student/i.test(value) ? 'ID or grade not accepted' : 'refused by TEAMS');
        const errors = lines.filter((line) => line.error).map((line) => {
          const at = /line number:\s*(\d+)/i.exec(line.text);
          return { sisStudentId: at ? (ids[Number(at[1]) - 1] || '') : '', reason: kind(line.text) };
        }).slice(0, 250);
        const added = total ? Number(total[1]) : 0;
        // For the teacher's log only; digits are masked.
        const summary = lines.map((line) => line.text.replace(/\d{3,}/g, '#')).join(' ').slice(0, 300);
        return { done: true, receipt: { ok: errors.length === 0 && Boolean(total), added, errors, summary } };
      }

      throw new Error(`Unknown TEAMS page action ${action}.`);
    })() };
  } catch (error) {
    return { error: String(error?.message || error) };
  }
}
