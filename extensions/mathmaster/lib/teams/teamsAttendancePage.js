// Everything the extension does inside TEAMS's attendance pages, and all of it
// reads. Chrome injects `teamsAttendancePage` into the teacher's signed-in
// TEAMS tab (chrome.scripting.executeScript, world MAIN), so the function is
// self-contained: it uses nothing from the module around it.
//
// It never marks a student and never posts. The only things it presses are a
// section's row, Select, Search and the roster's own Cancel (tests hold it to
// that). TEAMS keeps the open roster with the sign-in, so it opens nothing
// while the teacher has a roster open or unsaved changes on the page.
//
// `{ waiting: true }` means the page is not there yet; the caller asks again.
// An error means the page is not what was expected, and nothing was done.
//
// What this relies on was read from DeSoto's TEAMS on 2026-11-30 (read only):
//   list    /studattend/EntryPointSectionAttendanceSearchResultsAction.do
//           #tableTable: Posted icon in column 2 (check-grey = taken,
//           close-red = not), Period 3, Course 5, Section 6;
//           #selectedAttendanceDateResults (MM-DD-YYYY) with #search; a row is
//           chosen by clicking it, then #select.
//   roster  #table2BodyTable: rows of 11 or more cells with radios named
//           studentAttendanceType_N (PRS / ABS / TDY) in column 2, the reason
//           code in 3, the Local ID (district ID) in 8. Radios are disabled on
//           an earlier day, and on a row the office set. #selectedSection
//           "15001^2027^1^S1^001^01^A^01": course first, section last. The
//           visible #cancel leaves; others belong to popups.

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
      const onRoster = !!rosterTable && !!document.querySelector('#selectedSection');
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
        const parts = norm(document.querySelector('#selectedSection')?.value).split('^');
        return parts.length >= 2 ? `${parts[0]}/${parts[parts.length - 1]}` : '';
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
        const row = one(listRows().filter((item) => refOf(item) === args.sectionRef), `row for section ${args.sectionRef}`);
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
        // Every student row, with or without its radios: one that cannot be read stops the read, never drops out of it.
        const rows = [...rosterTable.rows].filter((row) => row.cells.length >= 11 && (row.querySelector('input[type=radio]') || /^\d+$/.test(norm(row.cells[8].innerText))));
        if (!rows.length) return { waiting: true };
        return {
          marks: rows.map((row) => {
            const districtId = norm(row.cells[8].innerText);
            if (!/^\d+$/.test(districtId)) throw new Error('A student in the TEAMS roster has no Local ID where one is expected. Nothing was read.');
            const on = [...row.cells[2].querySelectorAll('input[type=radio]')].filter((radio) => radio.checked);
            if (on.length !== 1) throw new Error('A student in the TEAMS roster has no single attendance mark. Nothing was read.');
            return { districtId, type: norm(on[0].value), reason: norm(row.cells[3].innerText) };
          }),
        };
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
