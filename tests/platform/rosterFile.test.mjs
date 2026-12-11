// A ROSTER FROM FILES (functions/shared/rosterFile.mjs): the reader behind
// the `roster-file` rostering connector
// (docs/plans/2026-12-10-rostering-and-gradebook-connectors.md, section 3.6).
//
// It is given the text of made-up files and hands back a roster snapshot in
// the standard's terms. It reads a bundle in the rostering standard's CSV
// layout (OneRoster 1.1 and 1.2) or one simple spreadsheet. It reports every
// place it could not read, with the file and the line, and it keeps nothing
// MathMaster does not need.

import assert from 'node:assert/strict';
import test from 'node:test';
import { ONEROSTER_CSV_VERSIONS, ONEROSTER_FILES, ROSTER_FILE_FORMATS, SIMPLE_ROSTER_REQUIRED, readRosterFiles } from '../../functions/shared/rosterFile.mjs';
import { ROSTER_FIELDS, ROSTER_LISTS } from '../../functions/shared/rosterContract.mjs';
import { ONEROSTER_HEADERS, csvTable, enrolled, northMiddleSchool, oneRosterBundle, student, teacher, teaches } from './helpers/rosterFixtures.mjs';

const SYSTEM = 'made-up-sis';
const read = (files) => readRosterFiles({ files, system: SYSTEM });
const messages = (result) => result.problems.map((problem) => `${problem.file || ''}${problem.row ? `:${problem.row}` : ''} ${problem.message}`);
const byId = (list, sourcedId) => list.find((record) => record.sourcedId === sourcedId);

/* --------------------------------------------------- the standard's bundle */

test('a bundle in the standard\'s layout is read into the six lists, in the standard\'s own field names', () => {
  const { snapshot, problems } = read(oneRosterBundle(northMiddleSchool()));
  assert.deepEqual(problems, []);
  assert.deepEqual(snapshot.source, {
    system: SYSTEM, format: ROSTER_FILE_FORMATS.ONEROSTER, version: '1.1', name: 'Made-up SIS',
    modes: { orgs: 'bulk', academicSessions: 'bulk', courses: 'bulk', classes: 'bulk', users: 'bulk', enrollments: 'bulk' },
  });
  assert.deepEqual(ROSTER_LISTS.map((name) => snapshot[name].length), [2, 3, 2, 3, 9, 15]);
  assert.deepEqual(byId(snapshot.orgs, 'school-north'), { sourcedId: 'school-north', status: 'active', name: 'North Middle School', type: 'school', identifier: 'S-014', parentSourcedId: 'district-1' });
  assert.deepEqual(byId(snapshot.academicSessions, 'term-fall'), {
    sourcedId: 'term-fall', status: 'active', title: 'Fall', type: 'semester', startDate: '2026-08-12', endDate: '2026-12-19', parentSourcedId: 'year-2026', schoolYear: '2027',
  });
  assert.deepEqual(byId(snapshot.classes, 'class-alg1-3'), {
    sourcedId: 'class-alg1-3', status: 'active', title: 'Algebra I - 3', classCode: '', classType: 'scheduled', courseSourcedId: 'course-alg1', schoolSourcedId: 'school-north',
    termSourcedIds: ['term-fall'], periods: ['3'],
  });
  assert.deepEqual(byId(snapshot.users, 'u-1001'), {
    sourcedId: 'u-1001', status: 'active', enabledUser: true, givenName: 'Ada', familyName: 'Lovelace', middleName: '', identifier: '1001', email: '',
    roles: [{ role: 'student', roleType: 'primary', orgSourcedId: 'school-north' }],
  });
  assert.deepEqual(byId(snapshot.enrollments, 'e-class-alg1-3-t-rivera'), {
    sourcedId: 'e-class-alg1-3-t-rivera', status: 'active', classSourcedId: 'class-alg1-3', schoolSourcedId: 'school-north', userSourcedId: 't-rivera', role: 'teacher', primary: true,
    beginDate: '', endDate: '',
  });
  assert.equal(byId(snapshot.enrollments, 'e-class-alg1-3-u-1001').primary, false);
  // Membership is in the enrollments and nowhere else: no user says a class, no class says a teacher.
  for (const user of snapshot.users) assert.equal(Object.keys(user).some((key) => /class/i.test(key)), false);
  for (const entry of snapshot.classes) assert.equal(Object.keys(entry).some((key) => /teacher|student|user/i.test(key)), false);
  assert.ok(Object.isFrozen(snapshot) && Object.isFrozen(snapshot.users) && Object.isFrozen(snapshot.users[0]) && Object.isFrozen(snapshot.users[0].roles));
});

test('what MathMaster does not read is left on the floor: no birth date, password, phone, guardian or login name is in a snapshot', () => {
  const school = northMiddleSchool();
  school.users[3] = { ...school.users[3], password: 'hunter2', sms: '555-0100', phone: '555-0101', username: 'ada.l', userIds: '{LDAP:ada}', agentSourcedIds: ['guardian-7'], grades: ['08'], middleName: 'King' };
  const files = oneRosterBundle(school);
  // A demographics file is in the bundle and named by the manifest. It is never opened.
  files['demographics.csv'] = 'sourcedId,status,dateLastModified,birthDate,sex\r\nu-1001,,,2012-03-04,female\r\n';
  files['manifest.csv'] = files['manifest.csv'].replace('file.demographics,absent', 'file.demographics,bulk');
  const { snapshot, problems } = read(files);
  assert.deepEqual(problems, []);
  assert.doesNotMatch(JSON.stringify(snapshot), /hunter2|555-01|ada\.l|LDAP|guardian-7|2012-03-04|female/);
  const ada = byId(snapshot.users, 'u-1001');
  assert.equal(ada.middleName, 'King', 'a field that is read is kept');
  assert.deepEqual(Object.keys(ada).sort(), ['sourcedId', 'status', ...Object.keys(ROSTER_FIELDS.users)].sort(), 'exactly the fields the contract lists');
  for (const name of ROSTER_LISTS) {
    for (const record of snapshot[name]) assert.deepEqual(Object.keys(record).sort(), ['sourcedId', 'status', ...Object.keys(ROSTER_FIELDS[name])].sort(), name);
  }
});

test('version 1.2 is read into the same snapshot: a person\'s roles come from roles.csv', () => {
  const school = northMiddleSchool();
  // A teacher with a second role at the district, which 1.1 could not say.
  school.users[0] = { ...school.users[0], roles: [{ role: 'teacher', orgSourcedId: 'school-north' }, { role: 'districtAdministrator', roleType: 'secondary', orgSourcedId: 'district-1' }] };
  const files = oneRosterBundle({ ...school, version: '1.2' });
  assert.ok(files['roles.csv'], 'the bundle has a roles file');
  assert.equal(files['users.csv'].split('\r\n')[0], ONEROSTER_HEADERS.users['1.2'].join(','), 'and users.csv has no role column of its own');
  const { snapshot, problems } = read(files);
  assert.deepEqual(problems, []);
  assert.equal(snapshot.source.version, '1.2');
  assert.deepEqual(byId(snapshot.users, 't-rivera').roles, [
    { role: 'teacher', roleType: 'primary', orgSourcedId: 'school-north' }, { role: 'districtAdministrator', roleType: 'secondary', orgSourcedId: 'district-1' },
  ]);
  // A role the file marks for deletion (or by the older word, inactive) is not one of the person's roles.
  const lines = files['roles.csv'].split('\r\n');
  const second = lines.findIndex((line) => line.includes('districtAdministrator'));
  for (const status of ['tobedeleted', 'inactive']) {
    const marked = [...lines];
    marked[second] = marked[second].replace('t-rivera-role-2,,', `t-rivera-role-2,${status},`);
    assert.deepEqual(byId(read({ ...files, 'roles.csv': marked.join('\r\n') }).snapshot.users, 't-rivera').roles.map((entry) => entry.role), ['teacher'], status);
  }
  // Everything else is what the 1.1 bundle of the same school gives.
  const from11 = read(oneRosterBundle(northMiddleSchool())).snapshot;
  for (const name of ROSTER_LISTS.filter((list) => list !== 'users')) assert.deepEqual(snapshot[name], from11[name], name);
  assert.deepEqual(byId(snapshot.users, 'u-1004'), byId(from11.users, 'u-1004'));
  assert.deepEqual(ONEROSTER_CSV_VERSIONS, ['1.1', '1.2']);
});

test('a file of changes is read as changes: its statuses are kept, and "inactive" is read as marked for deletion', () => {
  const files = oneRosterBundle({
    mode: 'delta',
    users: [student('u-1001', '1001', 'Ada', 'Lovelace'), student('u-1002', '1002', 'Grace', 'Hopper', { status: 'tobedeleted' })],
    enrollments: [enrolled('u-1001', 'class-alg1-3', { status: 'tobedeleted' }), enrolled('u-1002', 'class-alg1-3', { status: 'inactive' }), enrolled('u-1001', 'class-alg1-5')],
  });
  const { snapshot, problems } = read(files);
  assert.deepEqual(problems, [], 'an enrollment in a file of changes may point at a class the file does not repeat');
  assert.deepEqual(snapshot.source.modes, { orgs: 'absent', academicSessions: 'absent', courses: 'absent', classes: 'absent', users: 'delta', enrollments: 'delta' });
  assert.deepEqual(snapshot.users.map((user) => user.status), ['active', 'tobedeleted']);
  assert.deepEqual(snapshot.enrollments.map((entry) => entry.status), ['tobedeleted', 'tobedeleted', 'active']);
  assert.deepEqual(snapshot.classes, [], 'a list that was not sent is empty, and marked absent, not "everything is gone"');
});

test('lists in one cell, dates, booleans and the byte-order mark are read as the standard writes them', () => {
  const school = northMiddleSchool();
  school.classes[0] = { ...school.classes[0], termSourcedIds: ['term-fall', 'term-spring'], periods: ['1', '3', '5'] };
  school.users[3] = { ...school.users[3], enabledUser: 'false' };
  school.enrollments[3] = { ...school.enrollments[3], beginDate: '2026-08-12', endDate: '2026-12-19' };
  const files = oneRosterBundle(school);
  assert.match(files['classes.csv'], /"term-fall,term-spring"/, 'the made-up file quotes a list, as the standard requires');
  files['users.csv'] = `﻿${files['users.csv']}`;
  const { snapshot, problems } = read(files);
  assert.deepEqual(problems, []);
  assert.deepEqual(byId(snapshot.classes, 'class-alg1-3').termSourcedIds, ['term-fall', 'term-spring']);
  assert.deepEqual(byId(snapshot.classes, 'class-alg1-3').periods, ['1', '3', '5']);
  assert.equal(byId(snapshot.users, 'u-1001').enabledUser, false);
  assert.equal(byId(snapshot.users, 'u-1002').enabledUser, true);
  assert.deepEqual([byId(snapshot.enrollments, 'e-class-alg1-3-u-1001').beginDate, byId(snapshot.enrollments, 'e-class-alg1-3-u-1001').endDate], ['2026-08-12', '2026-12-19']);
});

/* ------------------------------------------------ what it will not guess at */

test('a set of files it cannot identify is refused whole: no manifest, an unknown version, nothing at all', () => {
  const files = oneRosterBundle(northMiddleSchool());
  const { 'manifest.csv': manifest, ...withoutManifest } = files;
  assert.match(manifest, /oneroster\.version,1\.1/);
  for (const [what, given, expected] of [
    ['no manifest', withoutManifest, /6 files were given with no manifest\.csv/],
    ['a version it was not written for', { ...files, 'manifest.csv': manifest.replace('oneroster.version,1.1', 'oneroster.version,1.0') }, /says oneroster\.version "1\.0"\. This reads version 1\.1 and 1\.2/],
    ['a manifest with no version', { ...files, 'manifest.csv': manifest.replace('oneroster.version,1.1\r\n', '') }, /says oneroster\.version ""/],
    ['a manifest with the wrong columns', { ...files, 'manifest.csv': 'property,value\r\noneroster.version,1.1\r\n' }, /manifest\.csv: The header has no propertyName column/],
    ['nothing', {}, /No roster file was given/],
    ['not text', { 'users.csv': 7 }, /No roster file was given/],
  ]) {
    const result = read(given);
    assert.equal(result.snapshot, null, what);
    assert.equal(result.problems.length, 1, what);
    assert.equal(result.problems[0].fatal, true, what);
    assert.match(result.problems[0].message, expected, what);
  }
  assert.equal(readRosterFiles().snapshot, null);
});

test('a file the manifest promises but that is missing, or lacks a column it cannot be read without, makes that list absent and says so', () => {
  const files = oneRosterBundle(northMiddleSchool());
  const { 'enrollments.csv': gone, ...withoutEnrollments } = files;
  assert.ok(gone);
  const missing = read(withoutEnrollments);
  assert.equal(missing.snapshot.source.modes.enrollments, 'absent', 'not an empty full list, which would say every enrollment is gone');
  assert.deepEqual(missing.snapshot.enrollments, []);
  assert.match(messages(missing).join('\n'), /enrollments\.csv The manifest says file\.enrollments is bulk, but the file was not given/);
  assert.equal(missing.problems.filter((problem) => problem.fatal).length, 1);
  assert.equal(missing.snapshot.users.length, 9, 'the other lists are still read');

  // Header names are case-sensitive in the standard.
  const wrongCase = read({ ...files, 'users.csv': files['users.csv'].replace('sourcedId,', 'SourcedId,') });
  assert.equal(wrongCase.snapshot.source.modes.users, 'absent');
  assert.match(messages(wrongCase).join('\n'), /users\.csv The header has no sourcedId column/);

  const noRole = read({ ...files, 'enrollments.csv': files['enrollments.csv'].replace(',role,', ',duty,') });
  assert.match(messages(noRole).join('\n'), /enrollments\.csv The header has no role column/);
  assert.equal(noRole.snapshot.source.modes.enrollments, 'absent');

  // A file that is there although the manifest says it is absent is not read.
  const unpromised = read({ ...files, 'manifest.csv': files['manifest.csv'].replace('file.courses,bulk', 'file.courses,absent') });
  assert.equal(unpromised.snapshot.source.modes.courses, 'absent');
  assert.deepEqual(unpromised.snapshot.courses, []);
  assert.match(messages(unpromised).join('\n'), /courses\.csv The manifest says file\.courses is absent, so this file is not read/);

  // A header that names a column twice cannot say which cell is which.
  const twice = read({ ...files, 'orgs.csv': files['orgs.csv'].replace('sourcedId,status,dateLastModified,name,', 'sourcedId,status,name,name,') });
  assert.match(messages(twice).join('\n'), /orgs\.csv The header names name more than once/);
  assert.equal(twice.snapshot.source.modes.orgs, 'absent');

  const badMode = read({ ...files, 'manifest.csv': files['manifest.csv'].replace('file.orgs,bulk', 'file.orgs,full') });
  assert.match(messages(badMode).join('\n'), /manifest\.csv file\.orgs is "full": it must be absent, bulk or delta\. orgs\.csv is not read/);
  assert.equal(badMode.snapshot.source.modes.orgs, 'absent');
  for (const name of ROSTER_LISTS) assert.ok(ONEROSTER_FILES[name].needs.includes('sourcedId'), `${name} cannot be read without its ids`);
});

test('a row it cannot read is left out and reported with its file and line, and the rows around it are still read', () => {
  const school = northMiddleSchool();
  const files = oneRosterBundle(school);
  const lines = files['users.csv'].split('\r\n');
  // Line 5 (the first student) loses a cell; line 6 gets a stray quotation mark.
  lines[4] = lines[4].split(',').slice(1).join(',');
  lines[5] = lines[5].replace('Grace', 'Gra"ce');
  const { snapshot, problems } = read({ ...files, 'users.csv': lines.join('\r\n') });
  assert.equal(snapshot.users.length, 7, 'two of nine are left out');
  assert.equal(byId(snapshot.users, 'u-1001'), undefined);
  assert.equal(byId(snapshot.users, 'u-1002'), undefined);
  assert.ok(byId(snapshot.users, 'u-1003'));
  const told = messages({ problems }).join('\n');
  assert.match(told, /users\.csv:5 Left out: the row has 17 cells where the header has 18/);
  assert.match(told, /users\.csv:6 Left out: a quotation mark is inside a cell that is not quoted/);
  // A column of the file that happens to be called "row" does not stand in for the line a problem is on.
  const withRowColumn = read({ ...files, 'orgs.csv': 'sourcedId,status,dateLastModified,name,type,identifier,parentSourcedId,row\r\ndistrict-1,,,Made-up District,district,D-001,,999\r\n,,,No Id,school,S-0,,998\r\n' });
  assert.match(messages(withRowColumn).join('\n'), /orgs\.csv:3 Left out: its sourcedId is empty/);
  // And what pointed at them is told too, since users.csv is a full list.
  assert.match(told, /enrollments\.csv:\d+ userSourcedId names an id that is not in the roster's users/);
  assert.ok(!told.includes('u-1001'), 'the message is printed: it names no student (the audit\'s R11)');
  assert.ok(problems.filter((problem) => problem.dropped).length >= 2);
});

test('a record with no id, an id used twice, a status nobody defined or no class is left out; an odd value is told and the record kept', () => {
  const school = northMiddleSchool();
  school.users.push(student('', '1007', 'No', 'Id'), student('u-1001', '1099', 'Second', 'Ada'), student(' u-1008', '1008', 'Padded', 'Id'));
  school.enrollments.push(enrolled('u-1003', ''), { ...enrolled('u-1003', 'class-alg1-5'), sourcedId: 'e-odd', role: 'observer', primary: 'maybe', beginDate: '12/09/2026' });
  school.classes.push({ ...school.classes[0], sourcedId: 'class-odd', classType: 'ext:lab' }, { ...school.classes[0], sourcedId: 'class-strange', classType: 'seminar' });
  const files = oneRosterBundle(school);
  files['orgs.csv'] = files['orgs.csv'].replace('school-north,,', 'school-north,archived,');
  const { snapshot, problems } = read(files);
  const told = messages({ problems }).join('\n');
  assert.match(told, /users\.csv:\d+ Left out: its sourcedId is empty/);
  assert.match(told, /users\.csv:\d+ Left out: this record's sourcedId is used by more than one record of users/);
  assert.ok(!told.includes('u-1001'), 'the message is printed: it names no student (the audit\'s R11)');
  assert.match(told, /users\.csv:\d+ Left out: its sourcedId has a space at one end/);
  assert.match(told, /enrollments\.csv:\d+ Left out: it has no classSourcedId/);
  assert.match(told, /orgs\.csv:\d+ Left out: its status "archived" is not one of: active, tobedeleted/);
  assert.equal(byId(snapshot.users, 'u-1001').givenName, 'Ada', 'the first record with an id is the one kept');
  assert.equal(snapshot.users.length, 9);
  assert.equal(byId(snapshot.orgs, 'school-north'), undefined);
  // Kept, with a note.
  const odd = byId(snapshot.enrollments, 'e-odd');
  assert.deepEqual([odd.role, odd.primary, odd.beginDate], ['observer', false, '']);
  assert.match(told, /enrollments\.csv:\d+ Role "observer" is not one of: administrator, proctor, student, teacher/);
  assert.match(told, /enrollments\.csv:\d+ Primary "maybe" is neither true nor false and is read as false/);
  assert.match(told, /enrollments\.csv:\d+ BeginDate "12\/09\/2026" is not a date written YYYY-MM-DD and is read as not given/);
  assert.match(told, /classes\.csv:\d+ ClassType "seminar" is not one of: homeroom, scheduled/);
  assert.doesNotMatch(told, /ext:lab/, 'a word the sender marks as its own extension is not an error');
});

/* -------------------------------------------------- the simple spreadsheet */

const SIMPLE_HEADER = ['Student ID', 'Last Name', 'First Name', 'Class', 'Period', 'Teacher Email'];
const simple = (rows, header = SIMPLE_HEADER) => ({ 'algebra-roster.csv': csvTable(header, rows.map((row) => Object.fromEntries(header.map((column, index) => [column, row[index]])))) });
const SIMPLE_ROWS = [
  ['1001', 'Lovelace', 'Ada', 'Algebra I', '3', 'Pat.Rivera@example.test'],
  ['1002', 'Hopper', 'Grace', 'Algebra I', '3', 'pat.rivera@example.test'],
  ['1004', 'Turing', 'Alan', 'Algebra I', '5', 'sam.okafor@example.test'],
];

test('one simple spreadsheet, a row per student per class, becomes the same kind of snapshot', () => {
  const { snapshot, problems } = read(simple(SIMPLE_ROWS));
  assert.deepEqual(problems, []);
  assert.deepEqual(snapshot.source, {
    system: SYSTEM, format: ROSTER_FILE_FORMATS.SIMPLE, version: '', name: 'algebra-roster.csv',
    modes: { orgs: 'absent', academicSessions: 'absent', courses: 'absent', classes: 'bulk', users: 'bulk', enrollments: 'bulk' },
  });
  assert.deepEqual(snapshot.classes.map((entry) => [entry.sourcedId, entry.title, entry.periods]), [
    ['class:pat.rivera@example.test|algebra i|3', 'Algebra I', ['3']], ['class:sam.okafor@example.test|algebra i|5', 'Algebra I', ['5']],
  ], 'two classes with one name are two classes: who teaches it and when is its identity');
  const ada = byId(snapshot.users, '1001');
  assert.deepEqual([ada.identifier, ada.givenName, ada.familyName, ada.roles[0].role], ['1001', 'Ada', 'Lovelace', 'student']);
  const rivera = byId(snapshot.users, 'pat.rivera@example.test');
  assert.deepEqual([rivera.email, rivera.roles[0].role], ['pat.rivera@example.test', 'teacher'], 'one teacher, however her address was capitalised');
  assert.equal(snapshot.users.length, 5);
  assert.deepEqual(snapshot.enrollments.map((entry) => [entry.userSourcedId, entry.role, entry.primary]).sort(), [
    ['1001', 'student', false], ['1002', 'student', false], ['1004', 'student', false],
    ['pat.rivera@example.test', 'teacher', true], ['sam.okafor@example.test', 'teacher', true],
  ]);
  for (const entry of snapshot.enrollments) assert.ok(byId(snapshot.classes, entry.classSourcedId) && byId(snapshot.users, entry.userSourcedId));
});

test('the simple spreadsheet\'s columns are found by what they are called, in any order, and a school or a class id is used when given', () => {
  const header = ['teacher_email', 'CLASS ID', 'school', 'first name', 'last name', 'class name', 'student number', 'Homeroom'];
  const { snapshot, problems } = read(simple([
    ['pat.rivera@example.test', 'SEC-301', 'North Middle School', 'Ada', 'Lovelace', 'Algebra I', '1001', 'B12'],
    ['sam.okafor@example.test', 'SEC-301', 'North Middle School', 'Grace', 'Hopper', 'Algebra I', '1002', 'B12'],
  ], header));
  assert.deepEqual(messages({ problems }), ['algebra-roster.csv Not read: the column Homeroom.']);
  assert.deepEqual(snapshot.classes.map((entry) => [entry.sourcedId, entry.schoolSourcedId]), [['SEC-301', 'school:north middle school']]);
  assert.deepEqual(snapshot.orgs.map((org) => [org.sourcedId, org.name, org.type]), [['school:north middle school', 'North Middle School', 'school']]);
  assert.equal(snapshot.source.modes.orgs, 'bulk');
  // A class with an id of its own and two teachers: the first is its teacher of record, the second is not dropped.
  assert.deepEqual(snapshot.enrollments.filter((entry) => entry.role === 'teacher').map((entry) => [entry.userSourcedId, entry.primary]), [
    ['pat.rivera@example.test', true], ['sam.okafor@example.test', false],
  ]);
});

test('a simple spreadsheet missing a column it needs is refused; a row missing a value is left out and told', () => {
  assert.deepEqual(SIMPLE_ROSTER_REQUIRED, ['studentId', 'lastName', 'firstName', 'className', 'teacherEmail']);
  const noTeacher = read(simple(SIMPLE_ROWS.map((row) => row.slice(0, 5)), SIMPLE_HEADER.slice(0, 5)));
  assert.equal(noTeacher.snapshot, null);
  assert.match(noTeacher.problems[0].message, /has no column for teacherEmail/);
  assert.equal(read(simple(SIMPLE_ROWS, [...SIMPLE_HEADER.slice(0, 5), 'Student Number'])).snapshot, null, 'two columns for the student\'s number');
  assert.match(read(simple(SIMPLE_ROWS, [...SIMPLE_HEADER.slice(0, 5), 'Student Number'])).problems[0].message, /more than one column for studentId/);
  assert.equal(read({ 'empty.csv': '' }).snapshot, null);

  const { snapshot, problems } = read(simple([
    ...SIMPLE_ROWS,
    ['', 'Jemison', 'Mae', 'Algebra I', '3', 'pat.rivera@example.test'],
    ['1005', 'Johnson', 'Katherine', 'Algebra I', '5', ''],
    ['', '', '', '', '', ''],
    ['1001', 'Lovelace', 'Augusta', 'Algebra I', '5', 'sam.okafor@example.test'],
  ]));
  assert.deepEqual(messages({ problems }), [
    'algebra-roster.csv:5 Left out: the row has no studentId.',
    'algebra-roster.csv:6 Left out: the row has no teacherEmail.',
    "algebra-roster.csv:8 This row's student has another name in row 2; the first is kept.",
  ]);
  // No student number and no email in any message: they are printed on the terminal (operator tools safety audit, finding 11).
  const crossed = read(simple([
    ...SIMPLE_ROWS,
    ['pat.rivera@example.test', 'Ross', 'Ida', 'Algebra I', '3', 'pat.rivera@example.test'],
    ['1006', 'Noether', 'Emmy', 'Algebra I', '3', '1001'],
  ]));
  assert.deepEqual(messages(crossed).filter((line) => /Left out: the (student id|teacher's email) in this row/.test(line)), [
    "algebra-roster.csv:5 Left out: the student id in this row is a teacher's email in another row.",
    "algebra-roster.csv:6 Left out: the teacher's email in this row is a student's number in another row.",
  ]);
  const everyId = [...SIMPLE_ROWS.flatMap((row) => [row[0], row[5]]), 'pat.rivera@example.test', '1006'];
  [...messages({ problems }), ...messages(crossed)].forEach((line) => everyId.forEach((id) => assert.ok(!line.includes(id), `${line} names ${id}`)));
  assert.equal(byId(snapshot.users, '1001').givenName, 'Ada');
  assert.equal(snapshot.enrollments.filter((entry) => entry.userSourcedId === '1001').length, 2, 'a student in two classes is two enrollments');
  assert.equal(byId(snapshot.users, '1005'), undefined);
});

test('the same files always read the same way, and the files are not changed', () => {
  const files = Object.freeze(oneRosterBundle(northMiddleSchool()));
  assert.deepEqual(read(files), read(files));
  assert.deepEqual(read(simple(SIMPLE_ROWS)), read(simple(SIMPLE_ROWS)));
  assert.equal(teacher('t', 'T@example.test').email, 'T@example.test', 'the made-up record itself is as written');
  assert.equal(byId(read(oneRosterBundle({ users: [teacher('t', 'T@Example.Test')], enrollments: [teaches('t', 'c')] })).snapshot.users, 't').email, 't@example.test', 'an address is kept in lower case');
});
