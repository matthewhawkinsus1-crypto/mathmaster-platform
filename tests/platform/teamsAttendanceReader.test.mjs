// Reading TEAMS attendance (extensions/teams-sync, attendance 2026-11-30): the
// page steps against a fake of DeSoto's attendance pages, the reader, and the
// preview. The rule that matters most: nothing here can mark or post
// attendance. The fake page throws when a radio or Post is touched. All data
// here is synthetic.
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';

import { attendanceCodeOf, createAttendanceAdapter, readAttendance } from '../../extensions/teams-sync/lib/attendanceReader.js';
import { callMathMasterAttendance } from '../../extensions/teams-sync/lib/chromeTabs.js';
import { teamsAttendancePage } from '../../extensions/teams-sync/lib/teamsAttendancePage.js';
import { resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';

// The district's own table now lives in its profile (districtProfileData.mjs), not in the TEAMS module.
const DESOTO_TEAMS_ATTENDANCE_CODES = resolveDistrictProfile({ districtId: 'tx-desoto' }).gradebook.attendanceCodes;
import { mirrorTeamsAttendance } from '../../src/platform/attendance/teamsAttendanceMirror.js';
import { executableSource } from './helpers/sourceContract.mjs';

const DAY = '2026-12-02';
const POSTED = '<img src="/img/check-grey-20.png">';
const NOT_POSTED = '<img src="/img/close-red-20.png">';
const student = (districtId, type, reason = '', extra = {}) => ({ districtId, type, reason, ...extra });

/*
 * A fake of the attendance pages, as DeSoto's were on 2026-12-01. `sections`:
 * { ref: { posted, rows, period, ada, chart, unseated } }. An `ada` section is
 * listed only under View All; a `chart` one opens as a seating chart.
 */
const fakeTeams = ({ sections, date = DAY, signedIn = true, page = 'list', open = null, unsaved = false, onOpen = (ref) => ref, rosterDate = null, otherDay = null, view = null, slow = false, loading = false, viewAllDoes = 'SectionAttendanceSearchResultsViewAllAction.do' }) => {
  const state = { page, open, date, all: false, log: [], unsaved, later: [] };
  const teamsDate = (key) => `${key.slice(5, 7)}-${key.slice(8, 10)}-${key.slice(0, 4)}`;
  const cell = (innerText = '', innerHTML = innerText, query = () => []) => ({ innerText, innerHTML, querySelectorAll: query });
  const forbidden = (what) => () => { throw new Error(`FORBIDDEN: ${what} was touched`); };
  const listRow = ([ref, section]) => {
    const [course, number] = ref.split('/');
    const cells = Array.from({ length: 11 }, () => cell());
    cells[2] = cell('', section.icon ?? (section.posted ? POSTED : NOT_POSTED));
    cells[3] = cell('1'); cells[5] = cell(course); cells[6] = cell(number);
    return { cells, click: () => { state.log.push(`row ${ref}`); state.selected = ref; } };
  };
  const radio = (value, checked) => {
    const item = { type: 'radio', value, disabled: false, click: forbidden('a radio'), dispatchEvent: forbidden('a radio') };
    Object.defineProperty(item, 'checked', { get: () => checked, set: forbidden('a radio') });
    return item;
  };
  const rosterRow = (entry) => {
    const radios = entry.noRadios ? [] : ['PRS', 'ABS', 'TDY'].map((value) => radio(value, value === entry.type || (entry.both && value === 'ABS')));
    const cells = Array.from({ length: 12 }, () => cell());
    cells[2] = cell('', '', () => radios); cells[3] = cell(entry.reason); cells[8] = cell(entry.districtId);
    return { cells, querySelector: () => radios[0] || null };
  };
  // A seat of the chart: the same radios, the Local ID under the name, the reason in its link.
  const seat = (entry) => ({
    innerText: `Last, First PRS/ABS A ${entry.noId ? '' : `Local ID:${entry.districtId}`}`,
    querySelectorAll: (selector) => (selector === 'input[type=radio][name^="studentAttendanceType_"]' ? ['PRS', 'ABS', 'TDY'].map((value) => radio(value, value === entry.type)) : selector === 'a[name^="link_"]' ? [{ innerText: entry.reason }] : []),
  });
  const header = { cells: Array.from({ length: 12 }, (_, i) => cell(`Head ${i}`)), querySelector: () => null };
  const visible = { getClientRects: () => [1], closest: () => null };
  const cancel = { ...visible, click: () => { state.log.push('cancel'); state.page = 'list'; state.all = false; delete state.window.__mmAttendanceLeaving; delete state.window.__mmAttendanceOpening; } };
  const popupCancel = { ...visible, closest: () => ({}), click: forbidden('a popup\'s Cancel') };
  const post = { ...visible, click: forbidden('Post') };
  const current = () => Object.fromEntries(Object.entries(state.date === date ? sections : (otherDay || {})).filter(([, section]) => state.all || !section.ada));
  const viewAll = { ...visible, getAttribute: () => `setActionForFormAndSubmit("${viewAllDoes}");`, click: () => { state.log.push('viewAll'); if (slow) return; state.all = true; delete state.window.__mmAttendanceViewAll; } };
  const opened = () => (state.page === 'roster' ? sections[state.open] || {} : null);
  const viewOf = (section) => view ?? (section.chart ? '4144' : 'listView');
  const document = {
    readyState: 'complete',
    get body() { return { innerText: state.page === 'roster' ? `Roster ${teamsDate(rosterDate || state.date)}` : 'List' }; },
    getElementById: (id) => (id === 'changesMessage' ? { getClientRects: () => (state.unsaved ? [1] : []) } : id === 'post' ? post : null),
    querySelector: (selector) => {
      const onList = state.page === 'list';
      if (selector === '#selectedAttendanceDateResults') return onList ? { get value() { return teamsDate(state.pending || state.date); }, set value(v) { state.pending = `${v.slice(6)}-${v.slice(0, 2)}-${v.slice(3, 5)}`; }, dispatchEvent: () => {} } : null;
      if (selector === '#search') return onList ? { click: () => { state.log.push('search'); state.date = state.pending; state.pending = null; state.all = false; delete state.window.__mmAttendanceSearch; } } : null;
      if (selector === '#select') return onList ? { click: () => { state.log.push('select'); state.page = 'roster'; delete state.window.__mmAttendanceViewAll; state.open = onOpen(state.selected); } } : null;
      if (selector === '#tableTable') return onList ? { rows: [header, ...Object.entries(current()).map(listRow)] } : null;
      if (selector === '#navCombo') return state.page === 'roster' ? { value: viewOf(opened()) } : null;
      if (selector === '#table2BodyTable') return state.page === 'roster' && !opened().chart && !loading ? { rows: [header, ...(sections[state.open]?.rows || []).map(rosterRow)] } : null;
      // Course, year, 1, term, campus, section, day, period: the period is not the section.
      if (selector === '#selectedSection') { const [course, number] = String(state.open || '').split('/'); return state.page === 'roster' ? { value: `${course}^2027^1^S1^001^${number}^A^${sections[state.open]?.period || '08'}` } : null; }
      if (selector === 'input[type=password]') return signedIn ? null : {};
      return null;
    },
    querySelectorAll: (selector) => {
      if (selector === '#viewAll') return state.page === 'list' ? [viewAll] : [];
      if (state.page !== 'roster') return [];
      if (selector === '#cancel') return [popupCancel, cancel];
      if (!opened().chart) return [];
      if (selector === '#assignedTable') return (opened().rows || []).map(seat);
      if (selector === '#unassignedTableBodyTable') return [{ rows: Array.from({ length: opened().unseated || 0 }) }];
      return [];
    },
  };
  state.window = {};
  // The page's own timers, run between polls as TEAMS would.
  const run = async (action, args) => {
    const saved = { document: globalThis.document, location: globalThis.location, window: globalThis.window, setTimeout: globalThis.setTimeout, Event: globalThis.Event };
    Object.assign(globalThis, { document, location: { pathname: !signedIn ? '/SignOn.do' : state.page === 'list' && state.all ? '/studattend/SectionAttendanceSearchResultsViewAllAction.do' : '/studattend/x.do' }, window: state.window, Event: class {}, setTimeout: (fn) => { state.later.push(fn); } });
    let result;
    try {
      result = await teamsAttendancePage(action, args);
      state.later.splice(0).forEach((fn) => fn());
    } finally {
      Object.assign(globalThis, saved);
      if (saved.document === undefined) delete globalThis.document;
      if (saved.location === undefined) delete globalThis.location;
      if (saved.window === undefined) delete globalThis.window;
    }
    if (result.error) throw new Error(result.error);
    return result.value;
  };
  return { state, adapter: createAttendanceAdapter({ run, wait: async () => {}, timeoutMs: 200 }), run };
};
const ONE = { '15000/02': { posted: true, rows: [student('1500001', 'ABS', 'UN'), student('1500002', 'PRS'), student('1500003', 'TDY', 'TA'), student('1500004', 'ABS', 'UIL')] } };
const CLASSES = [{ classId: 'c1', label: 'Period 2', sections: [{ sectionRef: '15000/02' }] }];
const collector = () => { const reports = []; return { reports, mirror: async (report) => { reports.push(report); return { ...(report.dryRun ? { dryRun: true } : {}), recorded: report.marks.length }; } }; };

test('a posted section is read and left with its own Cancel, and no radio and no Post is ever touched', async () => {
  const teams = fakeTeams({ sections: ONE });
  const { reports, mirror } = collector();
  const [line] = await readAttendance({ classes: CLASSES, teams: teams.adapter, mirror, dateKey: DAY, dryRun: true });
  assert.equal(line.status, 'preview');
  assert.deepEqual(reports, [{
    classId: 'c1', sectionRef: '15000/02', dateKey: DAY, taken: true, dryRun: true,
    marks: [{ districtId: '1500001', code: 'ABS-UN' }, { districtId: '1500002', code: '' }, { districtId: '1500003', code: 'TDY-TA' }, { districtId: '1500004', code: 'ABS-UIL' }],
  }]);
  assert.deepEqual(teams.state.log, ['row 15000/02', 'select', 'cancel'], 'the only things pressed');
  assert.equal(teams.state.page, 'list');
});

test('the page code presses only a row, Select, Search, View All and Cancel', () => {
  const source = executableSource(readFileSync(new URL('../../extensions/teams-sync/lib/teamsAttendancePage.js', import.meta.url), 'utf8'));
  assert.deepEqual(source.match(/[\w.()'#]+\.click\(\)/g), ['button.click()', "document.querySelector('#search').click()", 'row.click()', "document.querySelector('#select').click()", 'cancel.click()']);
  // The one `button` is View All, and only the View All that is a search.
  assert.match(source, /const button = one\(\[\.\.\.document\.querySelectorAll\('#viewAll'\)\]\.filter\(\(item\) => visible\(item\) && \/SectionAttendanceSearchResultsViewAllAction\\\.do\/\.test/);
  assert.doesNotMatch(source, /navCombo'\)[^;]*\.value\s*=[^=]|ViewAction/, 'the teacher\'s View menu is never changed');
  assert.doesNotMatch(source, /\.submit\(|fetch\(|XMLHttpRequest|\.checked\s*=[^=]|#post|postAttendance/i);
});

test('attendance not posted yet is not opened, and is never read as everyone present', async () => {
  const teams = fakeTeams({ sections: { '15000/02': { posted: false, rows: [] } } });
  const { reports, mirror } = collector();
  const [line] = await readAttendance({ classes: CLASSES, teams: teams.adapter, mirror, dateKey: DAY });
  assert.equal(line.status, 'notTaken');
  assert.deepEqual([reports, teams.state.log], [[], []]);
  await assert.rejects(fakeTeams({ sections: { '15000/02': { icon: '<img src="new.png">' } } }).adapter.list(DAY), /does not know/, 'a Posted mark it does not know is not taken for either');
});

test('it starts only from the list, with nothing of the teacher\'s open or unsaved', async () => {
  const refuses = async (extra, message) => {
    const teams = fakeTeams({ sections: ONE, ...extra });
    await assert.rejects(readAttendance({ classes: CLASSES, teams: teams.adapter, mirror: collector().mirror, dateKey: DAY }), message);
    assert.deepEqual(teams.state.log, [], 'nothing was pressed');
  };
  await refuses({ page: 'roster', open: '15000/02' }, /roster is open/);
  await refuses({ unsaved: true }, /unsaved changes/);
  await refuses({ page: 'other' }, /Open "Take Classroom Attendance"/);
  await refuses({ signedIn: false }, /signed out/);
});

test('another section, another day or a student it cannot read: nothing is recorded, and the roster is left', async () => {
  const wrong = async (extra, message) => {
    const teams = fakeTeams({ sections: ONE, ...extra });
    const { reports, mirror } = collector();
    const [line] = await readAttendance({ classes: CLASSES, teams: teams.adapter, mirror, dateKey: DAY, dryRun: false });
    assert.equal(line.status, 'failed');
    assert.match(line.error, message);
    assert.deepEqual(reports, []);
    return teams;
  };
  const other = { '15000/09': { posted: true, rows: [student('1500009', 'PRS')] } };
  assert.equal((await wrong({ sections: { ...ONE, ...other }, onOpen: () => '15000/09' }, /not 15000\/02/)).state.page, 'list', 'the wrong roster is not left open');
  assert.equal((await wrong({ rosterDate: '2026-12-01' }, /does not show the day/)).state.page, 'list');
  const withRow = (row) => ({ sections: { '15000/02': { posted: true, rows: [student('1500001', 'PRS'), row] } } });
  assert.equal((await wrong(withRow(student('1500002', 'XXX')), /no single attendance mark/)).state.page, 'list');
  await wrong(withRow(student('1500002', 'PRS', '', { noRadios: true })), /no single attendance mark/);
  await wrong(withRow(student('1500002', 'PRS', '', { both: true })), /no single attendance mark/);
  await wrong(withRow(student('', 'PRS')), /no Local ID/);
  await wrong(withRow(student('1500002', 'ABS', 'see note')), /cannot read/);
});

test('each page step checks for itself: the section, the day and that it is posted', async () => {
  const step = (extra, action, args) => fakeTeams({ sections: ONE, ...extra }).run(action, args);
  const asked = { sectionRef: '15000/02', dateKey: DAY };
  await assert.rejects(step({ page: 'roster', open: '15000/09' }, 'openRoster', asked), /opened section 15000\/09, not 15000\/02/);
  await assert.rejects(step({ sections: { '15000/02': { posted: false, rows: [] } } }, 'openRoster', asked), /not posted/);
  await assert.rejects(step({ date: '2026-12-01' }, 'openRoster', asked), /showing another day/);
  await assert.rejects(step({ page: 'roster', open: '15000/09' }, 'readRoster', asked), /shows section 15000\/09/);
  const teams = { list: async () => ({ dateKey: '2026-12-01', rows: [{ sectionRef: '15000/02', posted: true }] }), readSection: async () => { throw new Error('OPENED'); } };
  await assert.rejects(readAttendance({ classes: CLASSES, teams, mirror: collector().mirror, dateKey: DAY }), /did not show the day/);
});

test('another day is asked for with TEAMS\'s own date box; a section it does not list is said so', async () => {
  const teams = fakeTeams({ sections: ONE, date: '2026-12-03', otherDay: {} });
  const [line] = await readAttendance({ classes: CLASSES, teams: teams.adapter, mirror: collector().mirror, dateKey: DAY });
  assert.equal(line.status, 'notListed');
  assert.deepEqual(teams.state.log, ['search', 'viewAll'], 'looked for under View All too');
});

const ADA = { '15041/02': { posted: true, period: '02', ada: true, rows: [student('1500021', 'ABS', 'UN'), student('1500022', 'PRS')] } };
const P2 = { classId: 'c2', label: 'ADA period', sections: [{ sectionRef: '15041/02' }] };

test('an ADA period, listed only under View All, is found there, and again after each Cancel', async () => {
  const teams = fakeTeams({ sections: { ...ONE, ...ADA, '15000/01': { posted: true, period: '05', ada: true, rows: [student('1500031', 'PRS')] } } });
  const { reports, mirror } = collector();
  const classes = [...CLASSES, P2, { classId: 'c5', label: 'Other ADA period', sections: [{ sectionRef: '15000/01' }] }];
  const results = await readAttendance({ classes, teams: teams.adapter, mirror, dateKey: DAY, dryRun: true });
  assert.deepEqual(results.map((line) => line.status), ['preview', 'preview', 'preview']);
  assert.deepEqual(reports.map((report) => [report.sectionRef, report.marks.length]), [['15000/02', 4], ['15041/02', 2], ['15000/01', 1]]);
  assert.deepEqual(teams.state.log, ['viewAll', 'row 15000/02', 'select', 'cancel', 'viewAll', 'row 15041/02', 'select', 'cancel', 'viewAll', 'row 15000/01', 'select', 'cancel']);
});

test('an ADA period not posted is said so, never opened; with every class listed, View All is not pressed', async () => {
  const unposted = fakeTeams({ sections: { '15041/02': { ...ADA['15041/02'], posted: false } } });
  const [line] = await readAttendance({ classes: [P2], teams: unposted.adapter, mirror: collector().mirror, dateKey: DAY });
  assert.deepEqual([line.status, unposted.state.log], ['notTaken', ['viewAll']]);
  const listed = fakeTeams({ sections: { ...ONE, ...ADA } });
  await readAttendance({ classes: CLASSES, teams: listed.adapter, mirror: collector().mirror, dateKey: DAY, dryRun: true });
  assert.equal(listed.state.log.includes('viewAll'), false);
});

test('View All is pressed only if it is TEAMS\'s own search, and never over unsaved changes', async () => {
  const asked = { dateKey: DAY, all: true };
  await assert.rejects(fakeTeams({ sections: ADA, viewAllDoes: 'SomethingElsePostAction.do' }).run('readList', asked), /View All button/);
  const unsaved = fakeTeams({ sections: ADA, unsaved: true });
  await assert.rejects(unsaved.run('readList', asked), /unsaved changes/);
  await assert.rejects(unsaved.run('openRoster', { sectionRef: '15041/02', dateKey: DAY }), /unsaved changes/);
  assert.deepEqual(unsaved.state.log, []);
  // Pressed once however often the page is asked while it loads.
  const slow = fakeTeams({ sections: ADA, slow: true });
  for (let i = 0; i < 3; i += 1) assert.deepEqual(await slow.run('readList', asked), { waiting: true });
  assert.deepEqual(slow.state.log, ['viewAll']);
});

const CHART = { '15000/09': { posted: true, period: '07', chart: true, rows: ONE['15000/02'].rows } };
const P7 = [{ classId: 'c7', label: 'Period 7', sections: [{ sectionRef: '15000/09' }] }];

test('a class TEAMS opens as a seating chart is read the same, with its own Cancel and the View menu left alone', async () => {
  const teams = fakeTeams({ sections: CHART });
  const { reports, mirror } = collector();
  const [line] = await readAttendance({ classes: P7, teams: teams.adapter, mirror, dateKey: DAY, dryRun: true });
  assert.deepEqual([line.status, line.students], ['preview', 4]);
  assert.deepEqual(reports[0].marks, [{ districtId: '1500001', code: 'ABS-UN' }, { districtId: '1500002', code: '' }, { districtId: '1500003', code: 'TDY-TA' }, { districtId: '1500004', code: 'ABS-UIL' }]);
  assert.deepEqual([teams.state.log, teams.state.page], [['row 15000/09', 'select', 'cancel'], 'list']);
  await assert.rejects(fakeTeams({ sections: CHART, page: 'roster', open: '15000/09' }).adapter.list(DAY), /roster is open/, 'a chart the teacher has open is not touched');
});

test('a seating chart that is not the whole class is not read, and neither is part of one as a list', async () => {
  const refuses = async (section, message, extra = {}) => {
    const teams = fakeTeams({ sections: { '15000/09': { ...CHART['15000/09'], ...section } }, ...extra });
    const { reports, mirror } = collector();
    const [line] = await readAttendance({ classes: P7, teams: teams.adapter, mirror, dateKey: DAY, dryRun: false });
    assert.equal(line.status, 'failed');
    assert.match(line.error, message);
    assert.deepEqual([reports, teams.state.page], [[], 'list'], 'nothing recorded, and the roster is left');
  };
  await refuses({ unseated: 1 }, /leaves out 1 student who has no seat\. Give every student a seat, or choose Class Roster in List View/);
  await refuses({ unseated: 3 }, /leaves out 3 students who have no seats/);
  await refuses({ rows: [student('1500001', 'PRS'), student('1500002', 'PRS', '', { noId: true })] }, /no Local ID/);
  await refuses({ rows: [student('1500001', 'PRS'), student('1500002', 'XXX')] }, /no single attendance mark/);
  await refuses({ rows: [student('1500001', 'PRS'), student('1500001', 'ABS', 'UN')] }, /in the TEAMS roster twice/);
  await refuses({ chart: false }, /Choose Class Roster in List View/, { view: '4144' });
});

test('a roster that is still loading, or empty, is waited for and never read as nobody absent', async () => {
  const asked = { sectionRef: '15000/09', dateKey: DAY };
  const open = { page: 'roster', open: '15000/09' };
  for (const [section, extra] of [[{ chart: false }, { loading: true }], [{ rows: [] }, {}], [{ chart: false, rows: [] }, {}]]) {
    const teams = fakeTeams({ sections: { '15000/09': { ...CHART['15000/09'], ...section } }, ...open, ...extra });
    assert.deepEqual(await teams.run('readRoster', asked), { waiting: true });
  }
});

test('the open class is known by its section, not its period: another of the course is never read as it', async () => {
  // Section 03 meets in period 06; section 01 meets in period 03. Both are real DeSoto values.
  const sections = { '15041/03': { posted: true, period: '06', rows: [student('1500041', 'PRS')] }, '15041/01': { posted: true, period: '03', rows: [student('1500051', 'PRS')] } };
  const P6 = [{ classId: 'c6', label: 'Period 6', sections: [{ sectionRef: '15041/03' }] }];
  const [read] = await readAttendance({ classes: P6, teams: fakeTeams({ sections }).adapter, mirror: collector().mirror, dateKey: DAY, dryRun: true });
  assert.equal(read.status, 'preview');
  const { reports, mirror } = collector();
  const [wrong] = await readAttendance({ classes: P6, teams: fakeTeams({ sections, onOpen: () => '15041/01' }).adapter, mirror, dateKey: DAY, dryRun: true });
  assert.match(wrong.error, /opened section 15041\/01, not 15041\/03/);
  assert.deepEqual(reports, []);
});

test('a roster that cannot be left stops everything, and says to press Cancel', async () => {
  const two = { ...ONE, '15000/09': { posted: true, rows: [student('1500009', 'PRS')] } };
  const calls = [];
  const teams = { list: async () => ({ dateKey: DAY, rows: Object.keys(two).map((sectionRef) => ({ sectionRef, posted: true })) }), readSection: async (ref) => { calls.push(ref); throw new Error(`The TEAMS roster for ${ref} is still open. Press Cancel there.`); } };
  const classes = [...CLASSES, { classId: 'c2', label: 'Period 7', sections: [{ sectionRef: '15000/09' }] }];
  const results = await readAttendance({ classes, teams, mirror: collector().mirror, dateKey: DAY });
  assert.deepEqual([calls, results.length], [['15000/02'], 1], 'no other roster is opened over it');
});

test('a mark is its type and reason together; a plain Present is none; nothing is cleaned up into a code', () => {
  assert.deepEqual([['PRS', ''], ['ABS', 'EXC'], ['ABS', ''], ['TDY', ''], ['PRS', 'TA']].map(([type, reason]) => attendanceCodeOf({ type, reason })), ['', 'ABS-EXC', 'ABS', 'TDY', 'PRS-TA']);
  for (const bad of [{ type: '', reason: '' }, { type: 'ABSENT', reason: '' }, { type: 'ABS', reason: 'A B' }, { type: 'ABS', reason: 'UNEXC' }, {}]) assert.throws(() => attendanceCodeOf(bad), /cannot read/);
  // An absence or a tardy with no reason, or the right letters beside the wrong mark, means nothing: never guessed.
  for (const code of ['ABS', 'TDY', 'PRS-TA', 'ABS-TA', 'TDY-UN']) assert.equal(DESOTO_TEAMS_ATTENDANCE_CODES[code], undefined);
});

/* ---------------------------------------------------------------- preview */

const ROSTER = ['1500001', '1500002', '1500003', '1500004'].map((id) => ({ id: `s${id}`, classId: 'c1', sisStudentId: id }));
const mirrorWith = (dryRun, incidents = []) => {
  const writes = [];
  return { writes, run: () => mirrorTeamsAttendance({
    report: { classId: 'c1', sectionRef: '15000/02', dateKey: DAY, taken: true, marks: [['1500001', 'ABS-UN'], ['1500002', ''], ['1500003', 'TDY-TA'], ['1500004', 'ABS-UIL']].map(([districtId, code]) => ({ districtId, code })) },
    classRecord: { classId: 'c1', period: '2' }, roster: ROSTER, sharedWith: ROSTER, todayKey: DAY, nowValue: Date.parse('2026-12-02T15:00:00Z'), dryRun,
    fetchRecords: async () => [], listIncidents: async () => incidents,
    recordAttendance: async (event) => { writes.push(event); return event; }, recordTardy: async (entry) => { writes.push(entry); }, voidTardy: async (entry) => { writes.push(entry); },
  }) };
};

test('Preview says exactly what Record would do, and writes nothing', async () => {
  const preview = mirrorWith(true);
  const real = mirrorWith(false);
  const { dryRun, ...said } = await preview.run();
  assert.equal(dryRun, true);
  assert.deepEqual(said, await real.run());
  assert.deepEqual(preview.writes, []);
  assert.ok(real.writes.length > 0);
  assert.deepEqual(said.kinds, { absentUnexcused: 1, tardy: 1, absentExcused: 1 });
  assert.equal(said.tardiesNew, 1);
});

test('Preview undoes nothing either', async () => {
  const { teamsTardyTapId } = await import('../../functions/shared/teamsAttendance.mjs');
  const incident = { id: `c1_${teamsTardyTapId({ dateKey: DAY, studentId: 's1500002' })}`, source: 'teams', form: { state: 'pending' } };
  const preview = mirrorWith(true, [incident]);
  assert.equal((await preview.run()).tardiesUndone, 1);
  assert.deepEqual(preview.writes, []);
});

test('a MathMaster tab from before preview is refused, and an answer that was not a preview stops the read', async () => {
  const bridge = (version) => { globalThis.window = { mathmasterTeamsAttendance: { version, mirror: async () => { throw new Error('CALLED'); } } }; };
  globalThis.chrome = { scripting: { executeScript: async ({ func, args }) => [{ result: await func(...args) }] } };
  try {
    bridge(1);
    await assert.rejects(callMathMasterAttendance(7)('mirror', { dryRun: true }), /Reload MathMaster.*Nothing was recorded/s);
    bridge(2);
    await assert.rejects(callMathMasterAttendance(7)('mirror', { dryRun: true }), /CALLED/, 'this version is the one it calls');
    globalThis.window = {};
    await assert.rejects(callMathMasterAttendance(7)('listClasses'), /Open MathMaster/);
  } finally {
    delete globalThis.window;
    delete globalThis.chrome;
  }
  const results = await readAttendance({ classes: [...CLASSES, { classId: 'c2', label: 'P7', sections: [{ sectionRef: '15000/09' }] }], teams: fakeTeams({ sections: { ...ONE, '15000/09': { posted: true, rows: [student('1500009', 'PRS')] } } }).adapter, mirror: async () => ({ recorded: 4 }), dateKey: DAY, dryRun: true });
  assert.deepEqual(results.map((line) => line.status), ['failed'], 'and nothing more is read');
});

test('the bridge carries dryRun, and its version is the one the extension asks for', () => {
  const bridge = executableSource(readFileSync(new URL('../../src/platform/attendance/teamsAttendanceBridge.js', import.meta.url), 'utf8'));
  assert.match(bridge, /export const TEAMS_ATTENDANCE_BRIDGE_VERSION = 2;/);
  assert.match(bridge, /dryRun: report\.dryRun === true,/);
});

test('Record is off until the day shown was previewed', () => {
  const panel = executableSource(readFileSync(new URL('../../extensions/teams-sync/panel.js', import.meta.url), 'utf8'));
  assert.match(panel, /if \(!value\) \$\('#attendance-record'\)\.disabled = !previewedDay \|\| previewedDay !== \$\('#attendance-date'\)\.value;/);
  assert.match(panel, /if \(dryRun\) previewedDay = dateKey;/);
  assert.match(readFileSync(new URL('../../extensions/teams-sync/panel.html', import.meta.url), 'utf8'), /id="attendance-record"[^>]* disabled>/);
});
