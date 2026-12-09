// The first seams routed through the district profile and the connector
// registry (docs/architecture/district-plugins.md):
//
//   1. What a district's TEAMS accepts, and its attendance code table, come
//      from the gradebook section of its profile. A district with no
//      gradebook connector ("none") links, sends and records nothing.
//   2. The district-only screens and extension bridges ask the profile's
//      feature switches before they draw or install.
//
// The current district's values are unchanged: tests/platform/teamsSync.test.mjs
// and teamsAttendanceMirror.test.mjs still hold every one of them.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import {
  TEAMS_GRADEBOOK_ADAPTER, TEAMS_ROUTE_POSTS, TeamsSyncInputError, applyTeamsRouteRequest, districtTeamsCapabilities,
  normalizeTeamsCapabilities, teamsCategoryWritesOn, teamsExtraCreditWritesOn, teamsRoutesInForce,
} from '../../functions/shared/teamsSyncServer.mjs';
import { districtTeamsAttendanceCodes, planTeamsAttendanceMirror, normalizeTeamsAttendanceReport } from '../../functions/shared/teamsAttendance.mjs';
import { PLATFORM_DEFAULT_PROFILE, buildDistrictProfile, resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import { createTeamsAttendanceBridge } from '../../src/platform/attendance/teamsAttendanceBridge.js';
import { region } from './helpers/sourceContract.mjs';
import { withoutComments } from './helpers/districtNameScan.mjs';

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');
const CURRENT = resolveDistrictProfile().gradebook;
const NONE = PLATFORM_DEFAULT_PROFILE.gradebook;
/** Another district on the same connector, with every default the other way round. */
const OTHER = buildDistrictProfile('other-district', {
  gradebook: {
    adapter: TEAMS_GRADEBOOK_ADAPTER,
    origin: 'https://teams.example.org',
    capabilities: { provisional: 'none', canClearCells: true, extraCreditWrites: false, categoryWrites: true },
    attendanceCodes: { 'ABS-X': { kind: 'absentUnexcused', label: 'Absent' } },
  },
}).gradebook;

/* ---------------------------------------------- TEAMS capabilities (server) */

test('a class with nothing stored takes the district\'s capabilities from its profile, as a copy it may change', () => {
  assert.equal(districtTeamsCapabilities(), CURRENT.capabilities);
  const defaults = normalizeTeamsCapabilities(null);
  assert.deepEqual(defaults, CURRENT.capabilities);
  assert.notEqual(defaults, CURRENT.capabilities, 'a copy: the callable stores and extends it');
  assert.equal(Object.isFrozen(defaults), false);
  assert.deepEqual(normalizeTeamsCapabilities(null, { gradebook: OTHER }), OTHER.capabilities, 'another district gets its own, not the current one\'s');
});

test('a field a class did not store falls back to ITS district\'s value', () => {
  assert.equal(normalizeTeamsCapabilities({ canClearCells: false }).provisional, CURRENT.capabilities.provisional);
  assert.equal(normalizeTeamsCapabilities({ canClearCells: false }, { gradebook: OTHER }).provisional, 'none');
  // Extra credit: on unless stored false, where the district has it on; off where the district has it off.
  assert.equal(teamsExtraCreditWritesOn(null), true);
  assert.equal(teamsExtraCreditWritesOn({}), true);
  assert.equal(teamsExtraCreditWritesOn({ extraCreditWrites: false }), false);
  assert.equal(teamsExtraCreditWritesOn(null, { gradebook: OTHER }), false);
  assert.equal(teamsExtraCreditWritesOn({}, { gradebook: OTHER }), false);
  assert.equal(teamsExtraCreditWritesOn({ extraCreditWrites: true }, { gradebook: OTHER }), true, 'a class\'s stored switch still wins');
  assert.equal(normalizeTeamsCapabilities({ provisional: 'none' }, { gradebook: OTHER }).extraCreditWrites, false);
  // Category: off unless stored true, where the district has it off; on where the district has it on.
  assert.equal(teamsCategoryWritesOn(null), false);
  assert.equal(teamsCategoryWritesOn({ categoryWrites: true }), true);
  assert.equal(teamsCategoryWritesOn(null, { gradebook: OTHER }), true);
  assert.equal(teamsCategoryWritesOn({ categoryWrites: false }, { gradebook: OTHER }), false, 'a class\'s stored switch still wins');
  assert.equal(normalizeTeamsCapabilities({ provisional: 'none' }, { gradebook: OTHER }).categoryWrites, true);
});

test('"none" is a valid gradebook: nothing is defaulted, nothing can be linked, and extra credit is off whatever a class stored', () => {
  assert.equal(districtTeamsCapabilities(NONE), null);
  assert.throws(() => normalizeTeamsCapabilities(null, { gradebook: NONE }), (error) => error instanceof TeamsSyncInputError && /not part of this district/.test(error.message));
  assert.throws(() => normalizeTeamsCapabilities({ provisional: 'none', extraCreditWrites: true }, { gradebook: NONE }), TeamsSyncInputError, 'a stored document does not bring TEAMS back');
  assert.equal(teamsExtraCreditWritesOn(null, { gradebook: NONE }), false);
  assert.equal(teamsExtraCreditWritesOn({ extraCreditWrites: true }, { gradebook: NONE }), false);
  assert.equal(teamsCategoryWritesOn({ categoryWrites: true }, { gradebook: NONE }), false, 'nor category writes');
  // Another vendor's capabilities are not TEAMS's.
  assert.equal(districtTeamsCapabilities({ adapter: 'another-sis', capabilities: { extraCreditWrites: true } }), null);
});

test('an extra credit route is taken or refused by the district\'s default when the caller gives no switch', () => {
  const request = { targetKey: 'lesson-1::sec::main', post: TEAMS_ROUTE_POSTS.EXTRA };
  assert.equal(applyTeamsRouteRequest({}, request)[request.targetKey].post, TEAMS_ROUTE_POSTS.EXTRA, 'on for the current district, as before');
  assert.throws(() => applyTeamsRouteRequest({}, request, { extraCreditWrites: teamsExtraCreditWritesOn(null, { gradebook: OTHER }) }), /Extra credit is turned off/);
  // In force: a class with no stored capabilities keeps its extra credit route in the current district.
  const routes = { [request.targetKey]: { post: TEAMS_ROUTE_POSTS.EXTRA, at: '', by: '' } };
  assert.deepEqual(teamsRoutesInForce({ routes }), routes);
  assert.deepEqual(teamsRoutesInForce({ routes, capabilities: { extraCreditWrites: false } }), {});
});

/* ------------------------------------------------ attendance codes (plan) */

const TODAY = '2026-12-02';
const ROSTER = [{ id: 's-1', sisStudentId: '1001' }, { id: 's-2', sisStudentId: '1002' }];
const reportOf = (marks) => normalizeTeamsAttendanceReport({ sectionRef: '15000/02', dateKey: TODAY, taken: true, marks }, { todayKey: TODAY });
const planWith = (marks, extra = {}) => planTeamsAttendanceMirror({ report: reportOf(marks), classId: 'class-1', roster: ROSTER, sharedWith: ROSTER, records: [], todayKey: TODAY, ...extra });

test('a report is read with the district\'s own code table unless the caller gives one', () => {
  assert.equal(districtTeamsAttendanceCodes(), CURRENT.attendanceCodes);
  const marks = [{ districtId: '1001', code: 'ABS-UN' }, { districtId: '1002', code: 'ABS-X' }];
  const current = planWith(marks);
  assert.deepEqual(current.marks.map((entry) => [entry.studentId, entry.code]), [['s-1', 'ABS-UN']], 'the current district\'s table, as before');
  assert.deepEqual(current.unknownCodes, ['ABS-X']);
  const other = planWith(marks, { codes: districtTeamsAttendanceCodes(OTHER) });
  assert.deepEqual(other.marks.map((entry) => [entry.studentId, entry.code]), [['s-2', 'ABS-X']], 'another district\'s table reads its own codes only');
});

test('with no gradebook connector the code table is empty: every code is reported as unknown and nothing is recorded', () => {
  assert.deepEqual(districtTeamsAttendanceCodes(NONE), {});
  const plan = planWith([{ districtId: '1001', code: 'ABS-UN' }, { districtId: '1002', code: 'TDY-TA' }], { codes: districtTeamsAttendanceCodes(NONE) });
  assert.deepEqual(plan.marks, []);
  assert.deepEqual(plan.tardies, []);
  assert.deepEqual([...plan.unknownCodes].sort(), ['ABS-UN', 'TDY-TA']);
});

/* --------------------------------- the browser asks the district's connector */

test('the attendance bridge hands the mirror the code table of the district\'s gradebook connector', async () => {
  const CLASS = { classId: 'class-1', name: 'Class 1', period: '1', teacherOfRecord: 'teacher@example.test' };
  const seen = [];
  const bridgeWith = (extra = {}) => createTeamsAttendanceBridge({
    getContext: () => ({ ready: true, teacherEmail: 'teacher@example.test', classes: [CLASS], students: [] }),
    api: { getTeamsSyncState: async () => ({ sections: [{ sectionRef: '15000/02' }] }) },
    mirror: { mirrorTeamsAttendance: async (input) => { seen.push(input.codes); return {}; } },
    discipline: {},
    ...extra,
  });
  await bridgeWith().mirror({ classId: 'class-1', sectionRef: '15000/02' });
  assert.deepEqual(seen[0], CURRENT.attendanceCodes);
  const own = { X: { kind: 'absent', label: 'X' } };
  await bridgeWith({ codes: own }).mirror({ classId: 'class-1', sectionRef: '15000/02' });
  assert.equal(seen[1], own, 'a table the caller gives is used as given');
});

/* ------------------------------------------------- screens ask the switches */

const code = (path) => withoutComments(read(path));

test('each extension bridge is installed only for a district with its feature: the switch is asked before anything loads', () => {
  for (const [path, screen, module] of [
    ['src/app/teacher/useTeamsSyncBridge.js', 'bridge.gradebookSync', 'teamsSyncBridge.js'],
    ['src/app/teacher/useTeamsAttendanceBridge.js', 'bridge.attendanceMirror', 'teamsAttendanceBridge.js'],
    ['src/app/teacher/useTeamsNoticeBridge.js', 'bridge.failureNotices', 'teamsNoticeBridge.js'],
  ]) {
    const source = code(path);
    const gate = `if (!districtScreenOn('${screen}')) return undefined;`;
    const load = source.indexOf(`${module}')`);
    assert.notEqual(load, -1, `${path} loads ${module}`);
    // The gate is in the same effect as the load, and before it.
    const effect = source.slice(source.lastIndexOf('useEffect(', load), load);
    assert.ok(effect.includes(gate), `${path}: the effect that loads ${module} first asks ${screen}`);
  }
});

test('the Discipline Tracker tab and screen, the sync panel and the Failure notices view each ask their switch where they are drawn', () => {
  const sidebar = code('src/TeacherSidebar.jsx');
  const shown = region(sidebar, 'const DISTRICT_TAB_GROUPS = TAB_GROUPS', ';', 'the rail as this district sees it');
  assert.match(shown, /\.map\(\(group\) => \(\{ \.\.\.group, tabs: group\.tabs\.filter\(\(tab\) => teacherTabOn\(tab\)\) \}\)\)/, 'every group\'s tabs are filtered by the district\'s switches');
  // The rail draws the filtered groups, and nothing draws the unfiltered list.
  assert.match(sidebar, /\{DISTRICT_TAB_GROUPS\.map\(\(group, groupIndex\) => \(/);
  assert.equal(sidebar.split('TAB_GROUPS.map(').length, 2, 'TAB_GROUPS is drawn once, through DISTRICT_TAB_GROUPS');
  assert.match(region(sidebar, 'const TAB_GROUPS = [', '];', 'the placement list'), /'discipline'/, 'the tab is still placed for a district that has it');

  const workspace = code('src/app/teacher/TeacherWorkspace.jsx');
  assert.match(workspace, /teacherTab === 'discipline' && teacherTabOn\('discipline'\) && \(\s*<DisciplineTracker/);

  const transfer = code('src/components/teacher/GradeTransferCenter.jsx');
  // The panel is built once (syncPanelElement) and mounted in one place, behind the switch (the new view keeps
  // it mounted but hidden on Files; that mount is the same one).
  assert.equal(transfer.split('<TeamsSyncPanel').length, 2, 'the panel is built in one place');
  assert.match(transfer, /const syncPanelElement = \(\s*<TeamsSyncPanel/);
  const mounts = transfer.split(/\{syncPanelElement\}|: syncPanelElement\)/).length - 1;
  assert.equal(mounts, 2, 'the element is placed once, wrapped or bare');
  assert.match(transfer, /\{syncClasses\.length > 0 && districtScreenOn\('teacher\.gradeTransfer\.sync'\) && syncPanel\.mounted && \(syncPanel\.wrapped\s*\? <div hidden=\{syncPanel\.hidden\} data-teams-sync-kept>\{syncPanelElement\}<\/div>\s*: syncPanelElement\)\}/);

  const contacts = code('src/components/teacher/ParentContactCenter.jsx');
  assert.match(contacts, /const VIEWS = \[\['contacts', 'Contacts'\], \['message', 'Message a family'\], \.\.\.\(districtScreenOn\('teacher\.parentContacts\.failureNotices'\) \? \[\['failureNotices', 'Failure notices'\]\] : \[\]\)\];/);
  assert.match(contacts, /if \(view === 'failureNotices' && districtScreenOn\('teacher\.parentContacts\.failureNotices'\)\) \{/);
  assert.equal(contacts.split('<TeamsFailureNotices').length, 2, 'the view is drawn in one place');
});
