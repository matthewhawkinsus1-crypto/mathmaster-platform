// Everything the extension does inside TEAMS's attendance pages, and all of it
// reads. Chrome injects `teamsAttendancePage` into the teacher's signed-in
// TEAMS tab (chrome.scripting.executeScript, world MAIN), so the function is
// self-contained: it uses nothing from the module around it.
//
// It never marks a student and never posts. The only things it presses are a
// section's row, Select, Search, View All and the roster's own Cancel (tests
// hold it to that). TEAMS keeps the open roster with the sign-in, so it opens nothing
// while the teacher has a roster open or unsaved changes on the page.
//
// `{ waiting: true }` means the page is not there yet; the caller asks again.
// An error means the page is not what was expected, and nothing was done.
//
// What this relies on was read from DeSoto's TEAMS on 2026-11-30 and
// 2026-12-01 (read only):
//   list    /studattend/EntryPointSectionAttendanceSearchResultsAction.do
//           #tableTable: Posted icon in column 2 (check-grey = taken,
//           close-red = not), Period 3, Course 5, Section 6;
//           #selectedAttendanceDateResults (MM-DD-YYYY) with #search; a row is
//           chosen by clicking it, then #select. The list leaves out the ADA
//           periods' sections; #viewAll shows the same day with them
//           (…ViewAllAction.do), and Search or a Cancel leaves them out again.
//   roster  #table2BodyTable: rows of 11 or more cells with radios named
//           studentAttendanceType_N (PRS / ABS / TDY) in column 2, the reason
//           code in 3, the Local ID (district ID) in 8. Radios are disabled on
//           an earlier day, and on a row the office set. #selectedSection
//           "15041^2027^1^S1^001^01^A^03" is course, year, 1, term, campus,
//           SECTION, day, PERIOD. The visible #cancel leaves; others belong
//           to popups.
//   chart   the same roster on a seating chart (#navCombo, the View menu, is
//           not "listView"): no #table2BodyTable. One table #assignedTable per
//           seat, the id repeated, with the same radios, "Local ID:" and the
//           reason in its a[name^=link_]; #unassignedTableBodyTable holds the
//           students with no seat. The View menu is never changed: TEAMS may
//           keep it as the teacher's own choice.

export async function teamsAttendancePage(action, args = {}) {
  // Errors come back as data ({ error }): an injected function cannot reach
  // anything outside itself.
  try {
    return { value: await (async () => {
      const visible = (el) => !!el && el.getClientRects().length > 0;
      const norm = (value) => String(value ?? '').replace(/\s+/g, ' ').trim();
      const one = (items, what) => {
        if (items.length !== 1) throw new Error(`Expected one ${what} in TEAMS, found ${items.length}.`);
        return items[0];
      };
      const busy = () => document.readyState !== 'complete' || [...document.querySelectorAll('.blockUI, .blockOverlay')].some(visible);
      const dateBox = document.querySelector('#selectedAttendanceDateResults');
      const listTable = document.querySelector('#tableTable');
      const rosterTable = document.querySelector('#table2BodyTable');
      const sectionBox = document.querySelector('#selectedSection');
      const view = norm(document.querySelector('#navCombo')?.value);
      const onChart = !!sectionBox && !rosterTable && !!view && view !== 'listView';
      const onRoster = !!sectionBox && (!!rosterTable || onChart);
      const onList = !onRoster && !!dateBox && !!document.querySelector('#search');
      const unsaved = () => visible(document.getElementById('changesMessage'));
      const iso = (value) => { const m = /^(\d{2})-(\d{2})-(\d{4})$/.exec(norm(value)); return m ? `${m[3]}-${m[1]}-${m[2]}` : ''; };
      const toTeams = (key) => `${key.slice(5, 7)}-${key.slice(8, 10)}-${key.slice(0, 4)}`;
      const listRows = () => (listTable ? [...listTable.rows].slice(1).filter((row) => row.cells.length > 8) : []);
      const refOf = (row) => `${norm(row.cells[5].innerText)}/${norm(row.cells[6].innerText)}`;
      const postedOf = (row) => {
        const icon = row.cells[2].innerHTML;
        if (/check-grey/.test(icon)) return true;
        if (/close-red/.test(icon)) return false;
        throw new Error('TEAMS shows a Posted mark MathMaster does not know. Nothing was read.');
      };
      const rosterSection = () => {
        const parts = norm(sectionBox?.value).split('^');
        return parts.length === 8 ? `${parts[0]}/${parts[5]}` : '';
      };
      // TEAMS's View All, once per page: the same day's list with the ADA periods.
      const allShown = location.pathname.endsWith('SectionAttendanceSearchResultsViewAllAction.do');
      const showAll = () => {
        if (window.__mmAttendanceViewAll) return { waiting: true };
        if (unsaved()) throw new Error('TEAMS has unsaved changes on this page. Finish or cancel them first.');
        const button = one([...document.querySelectorAll('#viewAll')].filter((item) => visible(item) && /SectionAttendanceSearchResultsViewAllAction\.do/.test(item.getAttribute('onclick') || '')), 'View All button on the attendance list');
        window.__mmAttendanceViewAll = true;
        setTimeout(() => button.click(), 50);
        return { waiting: true };
      };
      const markOf = (radios, districtId, reason) => {
        if (!/^\d+$/.test(districtId)) throw new Error('A student in the TEAMS roster has no Local ID where one is expected. Nothing was read.');
        const on = radios.filter((radio) => radio.checked);
        if (on.length !== 1) throw new Error('A student in the TEAMS roster has no single attendance mark. Nothing was read.');
        return { districtId, type: norm(on[0].value), reason };
      };

      if (action === 'where') {
        if (document.querySelector('input[type=password]') && /SignOn|SignOut|Login/i.test(location.pathname)) return { page: 'signin' };
        if (busy()) return { waiting: true };
        if (onRoster) return { page: 'roster', sectionRef: rosterSection(), unsaved: unsaved() };
        if (onList) return { page: 'list', dateKey: iso(dateBox.value), unsaved: unsaved() };
        return { page: 'other', unsaved: unsaved() };
      }

      if (action === 'readList') {
        if (busy() || !onList) return { waiting: true };
        const dateKey = iso(dateBox.value);
        if (args.dateKey && dateKey !== args.dateKey) {
          // Asked for another day: TEAMS's own date box and Search, once.
          if (window.__mmAttendanceSearch === args.dateKey) return { waiting: true };
          if (unsaved()) throw new Error('TEAMS has unsaved changes on this page. Finish or cancel them first.');
          window.__mmAttendanceSearch = args.dateKey;
          dateBox.value = toTeams(args.dateKey);
          dateBox.dispatchEvent(new Event('change', { bubbles: true }));
          setTimeout(() => document.querySelector('#search').click(), 300);
          return { waiting: true };
        }
        if (args.all && !allShown) return showAll();
        return { dateKey, rows: listRows().map((row) => ({ sectionRef: refOf(row), period: norm(row.cells[3].innerText), posted: postedOf(row) })) };
      }

      if (action === 'openRoster') {
        if (busy()) return { waiting: true };
        if (onRoster) {
          if (rosterSection() !== args.sectionRef) throw new Error(`TEAMS opened section ${rosterSection() || '(unknown)'}, not ${args.sectionRef}. Nothing was read.`);
          return { opened: true };
        }
        if (!onList) return { waiting: true };
        if (window.__mmAttendanceOpening === args.sectionRef) return { waiting: true };
        if (iso(dateBox.value) !== args.dateKey) throw new Error('TEAMS is showing another day. Nothing was read.');
        const listed = listRows().filter((item) => refOf(item) === args.sectionRef);
        if (!listed.length && !allShown) return showAll();
        const row = one(listed, `row for section ${args.sectionRef}`);
        if (!postedOf(row)) throw new Error(`Attendance for ${args.sectionRef} is not posted in TEAMS. Nothing was read.`);
        window.__mmAttendanceOpening = args.sectionRef;
        row.click();
        setTimeout(() => document.querySelector('#select').click(), 300);
        return { waiting: true };
      }

      if (action === 'readRoster') {
        if (busy() || !onRoster) return { waiting: true };
        if (rosterSection() !== args.sectionRef) throw new Error(`TEAMS shows section ${rosterSection() || '(unknown)'}, not ${args.sectionRef}. Nothing was read.`);
        if (!document.body.innerText.includes(toTeams(args.dateKey))) throw new Error('The TEAMS roster does not show the day that was asked for. Nothing was read.');
        let marks;
        if (onChart) {
          const unseated = one([...document.querySelectorAll('#unassignedTableBodyTable')], 'list of students with no seat');
          if (unseated.rows.length) throw new Error(`The TEAMS seating chart leaves out ${unseated.rows.length === 1 ? '1 student who has no seat' : `${unseated.rows.length} students who have no seats`}. Give every student a seat, or choose Class Roster in List View, then try again. Nothing was read.`);
          marks = [...document.querySelectorAll('#assignedTable')].map((seat) => {
            const ids = [...norm(seat.innerText).matchAll(/Local ID\s*:\s*(\d*)/gi)];
            const link = one([...seat.querySelectorAll('a[name^="link_"]')], 'reason on each seat of the chart');
            return markOf([...seat.querySelectorAll('input[type=radio][name^="studentAttendanceType_"]')], ids.length === 1 ? ids[0][1] : '', norm(link.innerText));
          });
        } else {
          // Never a list that is only part of another view.
          if (view && view !== 'listView') throw new Error('TEAMS is not showing the class as a list or a seating chart MathMaster knows. Choose Class Roster in List View, then try again. Nothing was read.');
          // Every student row, with or without its radios: one that cannot be read stops the read, never drops out of it.
          const rows = [...rosterTable.rows].filter((row) => row.cells.length >= 11 && (row.querySelector('input[type=radio]') || /^\d+$/.test(norm(row.cells[8].innerText))));
          marks = rows.map((row) => markOf([...row.cells[2].querySelectorAll('input[type=radio]')], norm(row.cells[8].innerText), norm(row.cells[3].innerText)));
        }
        if (!marks.length) return { waiting: true };
        if (new Set(marks.map((mark) => mark.districtId)).size !== marks.length) throw new Error('A student is in the TEAMS roster twice. Nothing was read.');
        return { marks };
      }

      if (action === 'leaveRoster') {
        if (busy()) return { waiting: true };
        if (onList) return { left: true };
        if (!onRoster) return { waiting: true };
        if (window.__mmAttendanceLeaving) return { waiting: true };
        if (unsaved()) throw new Error('TEAMS has unsaved changes on the roster. Cancel or finish it yourself.');
        const cancel = one([...document.querySelectorAll('#cancel')].filter((button) => visible(button) && !button.closest('.yui-panel, .winDiv, [id*=Popup], [id*=popup]')), 'Cancel on the roster');
        window.__mmAttendanceLeaving = true;
        setTimeout(() => cancel.click(), 50);
        return { waiting: true };
      }

      throw new Error(`Unknown attendance step ${action}.`);
    })() };
  } catch (error) {
    return { error: String(error?.message || error) };
  }
}
