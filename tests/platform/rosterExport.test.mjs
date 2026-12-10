// MATHMASTER'S ROSTER, WRITTEN IN THE STANDARD'S LAYOUT, AND READ BACK
// (functions/shared/rosterExport.mjs; docs/handoffs/lanes/connectors-rostering.md,
// "Next", item 5; decision log Q11).
//
// Proven here, on made-up records:
//   - each file's header row is the standard's, in its order, for both
//     versions: held against the copy written out independently in the test
//     fixtures, so the writer cannot pass by agreeing with the reader;
//   - the reader reads back exactly what was written: MathMaster's own
//     roster stated in the standard's terms, and a whole made-up school;
//   - read back and compared with the records it came from, the report says
//     nothing would change;
//   - a list not given is `absent`, never an empty full file;
//   - a record marked for deletion is not written to a full file;
//   - names with commas, quotes and line breaks survive;
//   - version 1.1 holds one role per person: the primary one.

import assert from 'node:assert/strict';
import test from 'node:test';
import { RosterContractError, buildRosterSnapshot } from '../../functions/shared/rosterContract.mjs';
import { ONEROSTER_HEADERS, ONEROSTER_MANIFEST_FILES, writeOneRosterFiles } from '../../functions/shared/rosterExport.mjs';
import { readRosterFiles } from '../../functions/shared/rosterFile.mjs';
import { planRosterReport, statedRoster } from '../../functions/shared/rosterReport.mjs';
import { ONEROSTER_HEADERS as STANDARD_HEADERS, northMiddleSchool, northMiddleSchoolRecords, oneRosterBundle } from './helpers/rosterFixtures.mjs';

const DISTRICT = 'made-up-district';
const SYSTEM = 'mathmaster';
const VERSIONS = ['1.1', '1.2'];
const LISTS = ['orgs', 'academicSessions', 'courses', 'classes', 'users', 'enrollments'];

const headerOf = (text) => text.split('\r\n')[0];
const manifestOf = (files) => Object.fromEntries(files['manifest.csv'].trim().split('\r\n').slice(1).map((line) => line.split(',')));
/** The lists of a snapshot, without its source (which says how it arrived, and so differs by design). */
const listsOf = (snapshot) => Object.fromEntries(LISTS.map((name) => [name, JSON.parse(JSON.stringify(snapshot[name]))]));
const readBack = (files) => readRosterFiles({ files, system: SYSTEM });

test('each file\'s header row is the standard\'s, in its order, for both versions', () => {
  for (const version of VERSIONS) {
    const files = writeOneRosterFiles({ version, ...northMiddleSchool() });
    for (const name of LISTS) {
      const expected = name === 'users' ? STANDARD_HEADERS.users[version] : STANDARD_HEADERS[name];
      assert.equal(headerOf(files[`${name}.csv`]), expected.join(','), `${version} ${name}.csv`);
    }
    if (version === '1.2') assert.equal(headerOf(files['roles.csv']), STANDARD_HEADERS.roles.join(','));
    else assert.equal(files['roles.csv'], undefined, 'version 1.1 has no roles.csv');
    assert.equal(headerOf(files['manifest.csv']), 'propertyName,value');
  }
  assert.deepEqual(JSON.parse(JSON.stringify(ONEROSTER_HEADERS)), JSON.parse(JSON.stringify(STANDARD_HEADERS)));
});

test('the manifest names every file of its version, the written ones as bulk and the rest as absent', () => {
  for (const version of VERSIONS) {
    const ours = manifestOf(writeOneRosterFiles({ version, ...northMiddleSchool() }));
    const fixture = manifestOf(oneRosterBundle({ version, ...northMiddleSchool() }));
    assert.equal(ours['oneroster.version'], version);
    assert.equal(ours['manifest.version'], '1.0');
    const fileRows = (manifest) => Object.fromEntries(Object.entries(manifest).filter(([key]) => key.startsWith('file.')));
    assert.deepEqual(fileRows(ours), fileRows(fixture), version);
    assert.deepEqual(Object.keys(fileRows(ours)).map((key) => key.slice(5)), [...ONEROSTER_MANIFEST_FILES[version]]);
  }
});

test('a whole made-up school is read back exactly as the standard\'s own files of it are read', () => {
  for (const version of VERSIONS) {
    const written = readBack(writeOneRosterFiles({ version, ...northMiddleSchool() }));
    const fixture = readBack(oneRosterBundle({ version, ...northMiddleSchool() }));
    assert.deepEqual(written.problems, [], version);
    assert.deepEqual(listsOf(written.snapshot), listsOf(fixture.snapshot), version);
    assert.deepEqual({ ...written.snapshot.source, name: '' }, { ...fixture.snapshot.source, name: '' }, version);
  }
});

test('MathMaster\'s own roster, stated in the standard\'s terms, is read back exactly as stated', () => {
  const { source, links, ...lists } = statedRoster(northMiddleSchoolRecords(), { district: DISTRICT, system: SYSTEM });
  void links;
  const stated = buildRosterSnapshot({ source: { ...source, system: SYSTEM }, ...lists });
  for (const version of VERSIONS) {
    const read = readBack(writeOneRosterFiles({ version, ...lists }));
    assert.deepEqual(read.problems, [], version);
    assert.deepEqual(listsOf(read.snapshot), listsOf(stated.snapshot), version);
    assert.deepEqual(read.snapshot.source.modes, { orgs: 'absent', academicSessions: 'absent', courses: 'absent', classes: 'bulk', users: 'bulk', enrollments: 'bulk' });
  }
});

test('read back and compared with the records it came from, the export says nothing would change', () => {
  const records = northMiddleSchoolRecords();
  const { source, links, ...lists } = statedRoster(records, { district: DISTRICT, system: SYSTEM, linkedAt: '2026-12-10T00:00:00.000Z' });
  void source;
  for (const version of VERSIONS) {
    const read = readBack(writeOneRosterFiles({ version, ...lists }));
    const report = planRosterReport({ snapshot: read.snapshot, problems: read.problems, records, links, district: DISTRICT, today: '2026-12-10', scope: 'all' });
    assert.equal(report.counts.studentsUnchanged, records.students.length, version);
    ['newStudents', 'movedStudents', 'missingStudents', 'newClasses', 'classesNotInRoster', 'teacherChanges', 'nameDifferences'].forEach((list) => assert.deepEqual(report[list], [], `${version} ${list}`));
  }
});

test('a list not given is absent from the manifest and has no file, so nobody reads it as "everyone is gone"', () => {
  const files = writeOneRosterFiles({ version: '1.2', users: [], classes: [] });
  assert.equal(files['enrollments.csv'], undefined);
  assert.equal(manifestOf(files)['file.enrollments'], 'absent');
  assert.equal(manifestOf(files)['file.users'], 'bulk');
  assert.equal(files['users.csv'], `${STANDARD_HEADERS.users['1.2'].join(',')}\r\n`, 'a list given empty is a full file with its header only');
  const read = readBack(files);
  assert.equal(read.snapshot.source.modes.enrollments, 'absent');
});

test('a full file holds no status and no time of change, and a record marked for deletion is not written', () => {
  const school = northMiddleSchool();
  school.users = school.users.map((user) => (user.sourcedId === 'u-1006' ? { ...user, status: 'tobedeleted', dateLastModified: '2026-12-01T00:00:00Z' } : { ...user, dateLastModified: '2026-12-01T00:00:00Z' }));
  school.enrollments = school.enrollments.filter((entry) => entry.userSourcedId !== 'u-1006');
  const files = writeOneRosterFiles({ version: '1.1', ...school });
  assert.ok(!files['users.csv'].includes('u-1006'));
  assert.ok(!files['users.csv'].includes('2026-12-01'));
  const read = readBack(files);
  assert.deepEqual(read.problems, []);
  assert.ok(read.snapshot.users.every((user) => user.status === 'active'));
  assert.equal(read.snapshot.users.length, school.users.length - 1);
});

test('names with commas, quotes and line breaks survive the round trip', () => {
  const school = northMiddleSchool();
  const odd = { 'u-1001': ['Ada "Al"', 'Lovelace, Jr.'], 'u-1002': ['Grace\nMurray', ' Hopper'] };
  school.users = school.users.map((user) => (odd[user.sourcedId] ? { ...user, givenName: odd[user.sourcedId][0], familyName: odd[user.sourcedId][1] } : user));
  for (const version of VERSIONS) {
    const read = readBack(writeOneRosterFiles({ version, ...school }));
    assert.deepEqual(read.problems, []);
    const ada = read.snapshot.users.find((user) => user.sourcedId === 'u-1001');
    const grace = read.snapshot.users.find((user) => user.sourcedId === 'u-1002');
    assert.deepEqual([ada.givenName, ada.familyName], ['Ada "Al"', 'Lovelace, Jr.']);
    // The reader trims a name, as it does every text field.
    assert.deepEqual([grace.givenName, grace.familyName], ['Grace\nMurray', 'Hopper']);
  }
});

test('version 1.1 holds one role per person, the primary one; 1.2 keeps them all; a no is written as false', () => {
  const person = {
    sourcedId: 'u-aide', givenName: 'Sam', familyName: 'Lee', enabledUser: false,
    roles: [{ role: 'aide', roleType: 'secondary', orgSourcedId: 'school-north' }, { role: 'teacher', roleType: 'primary', orgSourcedId: 'school-south' }],
  };
  const orgs = [{ sourcedId: 'school-north', name: 'North', type: 'school' }, { sourcedId: 'school-south', name: 'South', type: 'school' }];
  const old = readBack(writeOneRosterFiles({ version: '1.1', orgs, users: [person] })).snapshot.users[0];
  assert.deepEqual(old.roles.map((entry) => entry.role), ['teacher', 'teacher']);
  assert.deepEqual(old.roles.map((entry) => entry.orgSourcedId), ['school-north', 'school-south']);
  assert.equal(old.enabledUser, false);
  const now = readBack(writeOneRosterFiles({ version: '1.2', orgs, users: [person] })).snapshot.users[0];
  assert.deepEqual(now.roles.map((entry) => [entry.role, entry.roleType, entry.orgSourcedId]), [['aide', 'secondary', 'school-north'], ['teacher', 'primary', 'school-south']]);
  assert.equal(now.enabledUser, false);
});

test('an unknown version or list is refused', () => {
  assert.throws(() => writeOneRosterFiles({ version: '1.0', users: [] }), RosterContractError);
  assert.throws(() => writeOneRosterFiles({ version: '1.2', demographics: [] }), /not a list of a roster/);
  assert.throws(() => writeOneRosterFiles({ version: '1.2', users: {} }), /array of records/);
});

test('a value held as a number is written as its digits, not as an empty cell', () => {
  const school = northMiddleSchool();
  school.academicSessions = school.academicSessions.map((session) => ({ ...session, schoolYear: 2027 }));
  school.users = school.users.map((user) => (user.sourcedId === 'u-1001' ? { ...user, identifier: 1001 } : user));
  const read = readBack(writeOneRosterFiles({ version: '1.2', ...school })).snapshot;
  assert.ok(read.academicSessions.every((session) => session.schoolYear === '2027'));
  assert.equal(read.users.find((user) => user.sourcedId === 'u-1001').identifier, '1001');
});
