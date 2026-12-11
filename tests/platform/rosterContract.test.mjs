// THE ROSTERING CONTRACT, VERSION 2: the slot in the rostering standard's own
// terms (docs/plans/2026-12-10-rostering-and-gradebook-connectors.md,
// section 3).
//
// A rostering connector does one job: it reads its source and hands core a
// roster snapshot (orgs, academicSessions, courses, classes, users,
// enrollments). The comparison with MathMaster's records is core's and is the
// same for every connector (rosterReport.test.mjs).
//
//   - `manual` (rosters kept by hand) is re-expressed against the contract:
//     nothing outside to read, people keep the roster;
//   - `roster-file` reads files and can only report: a profile that asks it
//     to apply changes does not validate;
//   - both are OFF for the current district except the one it has (manual);
//   - in the snapshot, membership exists only as enrollments.

import assert from 'node:assert/strict';
import test from 'node:test';
import { CONNECTOR_SLOTS, ConnectorError, createConnectorRegistry } from '../../functions/shared/districtConnectors.mjs';
import { BUILT_IN_CONNECTORS, ROSTER_FILE_ROSTERING_SOURCE, createBuiltInConnectorRegistry, districtConnector, districtConnectors } from '../../functions/shared/districtConnectorCatalog.mjs';
import { DISTRICT_FEATURES, NO_CONNECTOR, PLATFORM_DEFAULT_PROFILE, buildDistrictProfile, resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import { DISTRICT_PROFILE_DATA } from '../../functions/shared/districtProfileData.mjs';
import {
  ACADEMIC_SESSION_TYPES, CLASS_TYPES, ENROLLMENT_ROLES, ORG_TYPES, ROLE_TYPES, ROSTER_AUTHORITIES, ROSTER_CONTRACT_VERSION, ROSTER_FIELDS, ROSTER_LISTS,
  ROSTER_LIST_MODES, ROSTER_STATUSES, RosterContractError, USER_ROLES, buildRosterSnapshot, countsOn, rosterSystemOf,
} from '../../functions/shared/rosterContract.mjs';
import { readRosterFiles } from '../../functions/shared/rosterFile.mjs';
import { enrolled, northMiddleSchool, oneRosterBundle, student, teaches } from './helpers/rosterFixtures.mjs';

const ROSTERING = CONNECTOR_SLOTS.rostering;
const districtWith = (overrides) => buildDistrictProfile('made-up-district', overrides);
const fileDistrict = (rostering = {}) => districtWith({ rostering: { source: ROSTER_FILE_ROSTERING_SOURCE, ...rostering } });
const madeUpSync = (overrides = {}) => ({
  slot: 'rostering',
  id: 'made-up-sync',
  label: 'Made-up roster service',
  capabilities: { automaticSync: true, externalIds: true, canApply: true },
  operations: { rosterAuthority: (section) => (section?.mode === 'apply' ? 'sync' : 'manual'), readRoster: async () => ({ snapshot: null, problems: [] }) },
  ...overrides,
});

/* ------------------------------------------------------------ the contract */

test('the rostering contract is version 2: three questions, and two operations', () => {
  assert.equal(ROSTERING.version, 2);
  assert.equal(ROSTER_CONTRACT_VERSION, ROSTERING.version, 'the snapshot belongs to this version of the contract');
  assert.deepEqual(Object.keys(ROSTERING.capabilities), ['automaticSync', 'externalIds', 'canApply']);
  assert.deepEqual(Object.keys(ROSTERING.operations), ['rosterAuthority', 'readRoster']);
  // No feature switch depends on rostering today: which connector fills the slot is the whole of it.
  assert.deepEqual(Object.values(DISTRICT_FEATURES).filter(({ requires }) => requires === 'rostering'), []);
  const refused = (connector, expected) => assert.throws(() => createConnectorRegistry().register(connector), (error) => error instanceof ConnectorError && expected.test(error.message));
  assert.doesNotThrow(() => createConnectorRegistry().register(madeUpSync()));
  refused(madeUpSync({ operations: { rosterAuthority: () => 'sync' } }), /must provide operation "readRoster"/);
  refused(madeUpSync({ capabilities: { automaticSync: true, externalIds: true } }), /must declare capability "canApply" \(boolean\)/);
  // A connector that compared rosters itself would be a second comparison: the slot has no such operation.
  refused(madeUpSync({ operations: { ...madeUpSync().operations, planChanges: () => [] } }), /provides operation "planChanges", which the rostering slot does not define/);
});

test('with no rostering there is nobody keeping a roster and nothing to read', () => {
  const none = districtConnectors.get('rostering', NO_CONNECTOR);
  assert.deepEqual(none.capabilities, { automaticSync: false, externalIds: false, canApply: false });
  assert.equal(none.operations.rosterAuthority(), 'none');
  assert.equal(none.operations.readRoster({ files: oneRosterBundle(northMiddleSchool()) }), null);
});

test('every rostering connector that exists says who keeps the roster in one of three words', () => {
  assert.deepEqual(ROSTER_AUTHORITIES, ['manual', 'sync', 'none']);
  const sections = { [NO_CONNECTOR]: { source: NO_CONNECTOR, mode: 'report' }, manual: PLATFORM_DEFAULT_PROFILE.rostering, 'roster-file': fileDistrict().rostering };
  assert.deepEqual(districtConnectors.ids('rostering').sort(), Object.keys(sections).sort(), 'a new rostering connector is given a section here');
  for (const [id, section] of Object.entries(sections)) {
    const connector = districtConnectors.get('rostering', id);
    assert.ok(ROSTER_AUTHORITIES.includes(connector.operations.rosterAuthority(section)), id);
    // Only a connector that can apply changes may say an outside system keeps the roster.
    if (!connector.capabilities.canApply) assert.notEqual(connector.operations.rosterAuthority(section), 'sync', id);
  }
});

/* ------------------------------------------------------------------ manual */

test('`manual`, against the contract: people keep the roster in MathMaster, nothing arrives, and there is no outside source to read', () => {
  const manual = districtConnectors.get('rostering', 'manual');
  assert.deepEqual(manual.capabilities, { automaticSync: false, externalIds: false, canApply: false });
  assert.equal(manual.operations.rosterAuthority(PLATFORM_DEFAULT_PROFILE.rostering), 'manual');
  assert.equal(manual.operations.readRoster({ files: oneRosterBundle(northMiddleSchool()) }, PLATFORM_DEFAULT_PROFILE.rostering), null, 'files handed to it are not read');
  assert.deepEqual(manual.entryPoints.callables, ['createStudentAccount', 'saveClass', 'setStudentClass', 'setTeacherAccess', 'setStudentSisId'], 'it still stands for the admin screens\' own functions');
});

test('nothing changes for the current district: its rosters are kept by hand, as they were', () => {
  assert.equal(districtConnector('rostering').id, 'manual');
  assert.equal(districtConnector('rostering').operations.rosterAuthority(resolveDistrictProfile().rostering), 'manual');
  assert.deepEqual(resolveDistrictProfile().rostering, { source: 'manual', mode: 'report' });
  assert.deepEqual(districtConnectors.districtProblems(resolveDistrictProfile()), []);
  assert.equal(PLATFORM_DEFAULT_PROFILE.rostering.source, 'manual', 'and a new district\'s default is the same');
  for (const [id, overrides] of Object.entries(DISTRICT_PROFILE_DATA)) assert.notEqual(overrides.rostering?.source, ROSTER_FILE_ROSTERING_SOURCE, `${id} is not on roster files`);
});

/* -------------------------------------------------------------- roster-file */

test('`roster-file` is registered in the rostering slot and says what it is: files, outside ids, and report only', () => {
  assert.equal(ROSTER_FILE_ROSTERING_SOURCE, 'roster-file');
  assert.ok(BUILT_IN_CONNECTORS.some((entry) => entry.slot === 'rostering' && entry.id === 'roster-file'));
  const connector = districtConnectors.get('rostering', 'roster-file');
  assert.deepEqual(connector.capabilities, { automaticSync: false, externalIds: true, canApply: false });
  assert.deepEqual(connector.supports, []);
  assert.equal(connector.operations.rosterAuthority(fileDistrict().rostering), 'manual', 'it only reports, so people still keep the roster');
  assert.throws(() => districtConnectors.get('gradebook', 'roster-file'), /No gradebook connector "roster-file"/);
});

test('a made-up district whose profile names `roster-file` validates in report mode, and is refused if it asks for changes to be applied', () => {
  const report = fileDistrict();
  assert.equal(report.rostering.mode, 'report', 'the platform default');
  assert.deepEqual(districtConnectors.districtProblems(report), []);
  assert.doesNotThrow(() => districtConnectors.validateDistrict(report));
  assert.equal(districtConnectors.forDistrict('rostering', report).id, 'roster-file');

  const apply = fileDistrict({ mode: 'apply' });
  assert.deepEqual(districtConnectors.districtProblems(apply), ['rostering.mode is "apply", but the rostering connector "roster-file" can only report what would change.']);
  assert.throws(() => districtConnectors.validateDistrict(apply), /does not fit the registered connectors/);
  // The rule is the slot's, not one connector's: rosters kept by hand, or no rostering at all, cannot be "applied" either.
  assert.match(districtConnectors.districtProblems(districtWith({ rostering: { mode: 'apply' } })).join(' '), /the rostering connector "manual" can only report/);
  assert.match(districtConnectors.districtProblems(districtWith({ rostering: { source: NO_CONNECTOR, mode: 'apply' } })).join(' '), /the rostering connector "none" can only report/);
  // And a connector that says it can apply is allowed to be asked.
  const registry = createBuiltInConnectorRegistry();
  registry.register(madeUpSync());
  assert.deepEqual(registry.districtProblems(districtWith({ rostering: { source: 'made-up-sync', mode: 'apply' } })), []);
  registry.register(madeUpSync({ id: 'made-up-reporter', capabilities: { automaticSync: true, externalIds: true, canApply: false } }));
  assert.match(registry.districtProblems(districtWith({ rostering: { source: 'made-up-reporter', mode: 'apply' } })).join(' '), /"made-up-reporter" can only report/);
});

test('a district names the system that issued its roster ids with one of our own labels; left out, it is the connector', () => {
  assert.equal(rosterSystemOf(fileDistrict().rostering), 'roster-file');
  assert.equal(rosterSystemOf(fileDistrict({ system: 'sis' }).rostering), 'sis', 'so a change of how the roster arrives keeps every link');
  assert.deepEqual(districtConnectors.districtProblems(fileDistrict({ system: 'sis' })), []);
  for (const system of ['Made-up SIS', 'https://sis.example.org', 'sis_1', 7, 'a'.repeat(41)]) {
    assert.match(districtConnectors.districtProblems(fileDistrict({ system })).join(' '), /rostering\.system must be one of our own labels/, String(system));
    assert.throws(() => rosterSystemOf({ source: 'roster-file', system }), RosterContractError, String(system));
  }
});

test('`roster-file` reads the files it is handed under the district\'s label, and refuses a section that is not its own', () => {
  const { operations } = districtConnectors.get('rostering', 'roster-file');
  const files = oneRosterBundle(northMiddleSchool());
  const read = operations.readRoster({ files }, fileDistrict({ system: 'sis' }).rostering);
  assert.deepEqual(read, readRosterFiles({ files, system: 'sis' }), 'the reader itself, not a copy');
  assert.equal(read.snapshot.source.system, 'sis');
  assert.equal(read.snapshot.contract, ROSTERING.version);
  assert.equal(operations.readRoster({ files }, fileDistrict().rostering).snapshot.source.system, 'roster-file');
  assert.equal(operations.readRoster({}, fileDistrict().rostering).snapshot, null, 'no files: nothing read, and a problem saying so');
  // The current district keeps its rosters by hand: its section is never read as a file district's.
  assert.throws(() => operations.readRoster({ files }), /not from files/);
  assert.throws(() => operations.readRoster({ files }, PLATFORM_DEFAULT_PROFILE.rostering), /not from files/);
});

/* ------------------------------------------------------------ the snapshot */

test('a snapshot is six lists in the standard\'s field names, and membership is in the enrollments alone', () => {
  assert.deepEqual(ROSTER_LISTS, ['orgs', 'academicSessions', 'courses', 'classes', 'users', 'enrollments']);
  assert.deepEqual(Object.keys(ROSTER_FIELDS), ROSTER_LISTS);
  assert.deepEqual(Object.keys(ROSTER_FIELDS.enrollments), ['classSourcedId', 'schoolSourcedId', 'userSourcedId', 'role', 'primary', 'beginDate', 'endDate']);
  // The gap this contract must not deepen: nothing on a person names a class, nothing on a class names a person.
  assert.deepEqual(Object.keys(ROSTER_FIELDS.users).filter((field) => /class/i.test(field)), []);
  assert.deepEqual(Object.keys(ROSTER_FIELDS.classes).filter((field) => /teacher|student|user|enroll/i.test(field)), []);
  // The standard's own word lists.
  assert.deepEqual(ROSTER_STATUSES, ['active', 'tobedeleted']);
  assert.deepEqual(ENROLLMENT_ROLES, ['administrator', 'proctor', 'student', 'teacher']);
  assert.deepEqual(ORG_TYPES, ['department', 'school', 'district', 'local', 'state', 'national']);
  assert.deepEqual(ACADEMIC_SESSION_TYPES, ['gradingPeriod', 'semester', 'schoolYear', 'term']);
  assert.deepEqual(CLASS_TYPES, ['homeroom', 'scheduled']);
  assert.deepEqual(ROLE_TYPES, ['primary', 'secondary']);
  assert.deepEqual(ROSTER_LIST_MODES, ['absent', 'bulk', 'delta']);
  for (const role of ['student', 'teacher', 'administrator', 'districtAdministrator', 'guardian']) assert.ok(USER_ROLES.includes(role), role);
});

test('what a connector hands over is kept only as the contract\'s fields; a student in two classes and a class with two teachers are simply held', () => {
  const { snapshot, problems } = buildRosterSnapshot({
    source: { system: 'made-up-sis', format: 'made-up' },
    classes: [{ sourcedId: 'c1', title: 'Algebra I', teacher: 't1', students: ['u1'], classType: 'scheduled' }, { sourcedId: 'c2', title: 'Algebra Lab', classType: 'scheduled' }],
    users: [{ ...student('u1', '1001', 'Ada', 'Lovelace'), classId: 'c1', birthDate: '2012-03-04', password: 'hunter2' }, { sourcedId: 't1', email: 'T1@Example.Test' }, { sourcedId: 't2', email: 't2@example.test' }],
    enrollments: [enrolled('u1', 'c1'), enrolled('u1', 'c2'), teaches('t1', 'c1'), teaches('t2', 'c1', 'false')],
  });
  assert.deepEqual(problems, []);
  assert.equal(snapshot.contract, 2);
  assert.deepEqual(snapshot.source.modes, { orgs: 'absent', academicSessions: 'absent', courses: 'absent', classes: 'bulk', users: 'bulk', enrollments: 'bulk' });
  assert.doesNotMatch(JSON.stringify(snapshot.users), /classId|birthDate|2012|hunter2/);
  assert.doesNotMatch(JSON.stringify(snapshot.classes), /"teacher"|"students"/);
  assert.equal(snapshot.users[1].email, 't1@example.test');
  assert.equal(snapshot.enrollments.filter((entry) => entry.userSourcedId === 'u1').length, 2);
  assert.deepEqual(snapshot.enrollments.filter((entry) => entry.classSourcedId === 'c1' && entry.role === 'teacher').map((entry) => [entry.userSourcedId, entry.primary]), [['t1', true], ['t2', false]]);
});

test('a snapshot must say which system issued its ids, and what was sent; anything else is refused, not defaulted', () => {
  assert.throws(() => buildRosterSnapshot({ users: [] }), (error) => error instanceof RosterContractError && /which system issued its ids/.test(error.message));
  assert.throws(() => buildRosterSnapshot({ source: { system: 'Made-up SIS' }, users: [] }), RosterContractError);
  assert.throws(() => buildRosterSnapshot({ source: { system: 'sis' }, students: [] }), /"students" is not a list of a roster snapshot/);
  assert.throws(() => buildRosterSnapshot({ source: { system: 'sis', modes: { users: 'full' } }, users: [] }), /source\.modes\.users must be one of: absent, bulk, delta/);
  assert.throws(() => buildRosterSnapshot({ source: { system: 'sis', modes: { users: 'delta' } } }), /The users list is said to be sent \(delta\) but was not given/);
  // A list that is said to be absent is empty and stays marked absent, whatever was handed over beside it.
  const { snapshot } = buildRosterSnapshot({ source: { system: 'sis', modes: { users: 'absent' } }, users: [student('u1', '1001', 'Ada', 'Lovelace')] });
  assert.deepEqual([snapshot.users, snapshot.source.modes.users], [[], 'absent']);
});

test('a record that points at something a full list does not hold is told; from a list of changes it is not', () => {
  const lists = { classes: [{ sourcedId: 'c1', title: 'Algebra I', schoolSourcedId: 'school-9' }], users: [student('u1', '1001', 'Ada', 'Lovelace')], enrollments: [enrolled('u1', 'c1'), enrolled('u2', 'c9')] };
  const full = buildRosterSnapshot({ source: { system: 'sis' }, ...lists });
  assert.deepEqual(full.problems.map((problem) => problem.message), ['classSourcedId names an id that is not in the roster\'s classes.', 'userSourcedId names an id that is not in the roster\'s users.']);
  assert.deepEqual(full.problems.map((problem) => [problem.list, problem.sourcedId]).length, 2, 'the record is still located (list and row), without its id in the message (the audit\'s R11)');
  assert.ok(full.problems.every((problem) => problem.dropped === false), 'the enrollment is kept: the comparison leaves it out and counts it');
  assert.equal(full.snapshot.enrollments.length, 2);
  // schoolSourcedId points at orgs, which was not sent: nothing can be said about it.
  const changes = buildRosterSnapshot({ source: { system: 'sis', modes: { classes: 'delta', users: 'delta', enrollments: 'delta' } }, ...lists });
  assert.deepEqual(changes.problems, []);
});

test('an enrollment counts on a day from its begin date up to, and not on, its end date', () => {
  const term = { beginDate: '2026-08-12', endDate: '2026-12-19' };
  assert.equal(countsOn(term, '2026-08-11'), false);
  assert.equal(countsOn(term, '2026-08-12'), true, 'the begin date is inclusive');
  assert.equal(countsOn(term, '2026-12-18'), true);
  assert.equal(countsOn(term, '2026-12-19'), false, 'the end date is exclusive, as the standard says');
  assert.equal(countsOn({ beginDate: '', endDate: '' }, '2026-12-10'), true, 'no dates: it counts');
  assert.equal(countsOn({ beginDate: '', endDate: '2026-12-10' }, '2026-12-10'), false);
});
