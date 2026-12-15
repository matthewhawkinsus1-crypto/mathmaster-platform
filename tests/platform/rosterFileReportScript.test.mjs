// THE ROSTER-FILE REPORT SCRIPT READS AND NEVER WRITES
// (scripts/report-roster-file.mjs; docs/handoffs/lanes/connectors-rostering.md,
// "Next", item 4).
//
// Proven here, on a made-up district and a made-up school:
//   - against a database that refuses every write, it reads the district's
//     students, classes and teachers and makes the same report as the
//     comparison does from the same records handed over directly;
//   - it reads only the fields it names (a field mask on every read), so a
//     student's PIN or contacts never enter the process;
//   - a record stamped with another district is left out, and counted;
//   - with no database it reads the files and nothing else;
//   - a district whose profile does not name roster-file is refused;
//   - only the .csv files directly in the folder are opened;
//   - what it prints names no student;
//   - nothing in its source can write to the database.

import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { buildDistrictProfile, resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import { readRosterFiles } from '../../functions/shared/rosterFile.mjs';
import { describeRosterReport, planRosterReport } from '../../functions/shared/rosterReport.mjs';
import {
  RECORD_FIELDS, SCRIPT_PATH, dayIn, readDistrictRoster, readRosterFolder, runRosterFileReport,
} from '../../scripts/report-roster-file.mjs';
import { readOnlyStore } from './helpers/readOnlyFirestore.mjs';
import { executableSource } from './helpers/sourceContract.mjs';
import { enrolled, northMiddleSchool, northMiddleSchoolRecords, oneRosterBundle } from './helpers/rosterFixtures.mjs';

const TODAY = '2026-12-10';
const DISTRICT = buildDistrictProfile('made-up-district', {
  name: 'Made-up District', shortName: 'Made-up', state: 'TX', rostering: { source: 'roster-file', system: 'made-up-sis' },
});

/** The roster moves one student (1003) from 3rd period to 5th. */
const movedSchool = () => {
  const school = northMiddleSchool();
  school.enrollments = school.enrollments.filter((entry) => !(entry.userSourcedId === 'u-1003' && entry.classSourcedId === 'class-alg1-3'));
  school.enrollments.push(enrolled('u-1003', 'class-alg1-5'));
  return school;
};

/** The made-up school's records as stored: each with fields the script must never read, and one record of another district. */
const storedDocuments = (records = northMiddleSchoolRecords()) => {
  const documents = new Map();
  records.students.forEach(({ id, ...student }) => documents.set(`grades/${id}`, { ...student, pin: '4321', parentEmail: 'family@example.test', accommodations: ['extra time'] }));
  records.classes.forEach(({ classId, ...entry }) => documents.set(`classes/${classId}`, { ...entry, joinCode: 'ABC123' }));
  records.teachers.forEach(({ email }) => documents.set(`teacherDirectory/${email}`, { displayName: 'A teacher', assignmentRepairer: false }));
  documents.set('grades/9999', { firstName: 'Other', lastName: 'District', sisStudentId: '1001', classId: 'mm-alg1-p3', status: 'active', district: 'another-district' });
  return documents;
};

test('against a database that refuses every write, the script makes the report the comparison makes from the same records', async () => {
  const store = readOnlyStore(storedDocuments());
  const files = oneRosterBundle(movedSchool());
  const result = await runRosterFileReport({ db: store.db, files, profile: DISTRICT, today: TODAY });

  assert.deepEqual(store.attempts, [], 'no write was attempted');
  const read = readRosterFiles({ files, system: 'made-up-sis' });
  const direct = planRosterReport({ snapshot: read.snapshot, problems: read.problems, records: northMiddleSchoolRecords(), district: 'made-up-district', today: TODAY });
  assert.deepEqual(JSON.parse(JSON.stringify(result.report)), JSON.parse(JSON.stringify(direct)));
  assert.equal(result.report.movedStudents.length, 1, 'the one moved student is reported');
  assert.deepEqual(result.lines, describeRosterReport(direct));
  assert.deepEqual(new Set(store.reads), new Set(['grades', 'classes', 'teacherDirectory']), 'it reads those three collections, and no other');
});

test('every read is masked to the fields the script names, so nothing else about a student enters the process', async () => {
  const store = readOnlyStore(storedDocuments());
  await runRosterFileReport({ db: store.db, files: oneRosterBundle(northMiddleSchool()), profile: DISTRICT, today: TODAY });
  assert.ok(store.masks.length >= 3);
  store.masks.forEach(([collection, fields]) => assert.deepEqual(fields, [...RECORD_FIELDS[collection]], `${collection} is read through its mask`));
  ['pin', 'parentEmail', 'accommodations', 'joinCode', 'displayName'].forEach((field) => {
    Object.values(RECORD_FIELDS).forEach((fields) => assert.ok(!fields.includes(field), `${field} is never read`));
  });
});

test('a record stamped with another district is left out of the comparison and counted', async () => {
  const store = readOnlyStore(storedDocuments());
  const result = await runRosterFileReport({ db: store.db, files: oneRosterBundle(northMiddleSchool()), profile: DISTRICT, today: TODAY });
  assert.deepEqual(result.tally.grades, { same: 0, unstamped: 6, other: 1 });
  assert.deepEqual(result.tally.classes, { same: 0, unstamped: 2, other: 0 });
  // Had the other district's student been read in, two of ours would share the number 1001.
  assert.ok(!result.report.findings.some((finding) => /duplicate|same/i.test(finding.code)), JSON.stringify(result.report.findings.map((finding) => finding.code)));
  assert.equal(result.report.counts.studentsUnchanged, 6);
});

test('reading is paged, and a small page gives the same report', async () => {
  const files = oneRosterBundle(movedSchool());
  const whole = await runRosterFileReport({ db: readOnlyStore(storedDocuments()).db, files, profile: DISTRICT, today: TODAY });
  const { readDistrictRecords } = await import('../../scripts/report-roster-file.mjs');
  const paged = await readDistrictRecords(readOnlyStore(storedDocuments()).db, 'made-up-district', { pageSize: 2 });
  assert.equal(paged.records.students.length, 6);
  assert.equal(paged.records.classes.length, 2);
  assert.equal(paged.records.teachers.length, 2);
  assert.deepEqual(paged.tally, whole.tally);
});

test('with no database, the files are read and nothing else', async () => {
  const result = await runRosterFileReport({ files: oneRosterBundle(northMiddleSchool()), profile: DISTRICT, today: TODAY });
  assert.equal(result.report, null);
  assert.equal(result.tally, null);
  assert.ok(result.read.some((line) => line === 'users: 9 (bulk).'), result.read.join('\n'));
  assert.ok(result.read.some((line) => line.startsWith('Read as oneroster-csv 1.1, ids issued by "made-up-sis"')), result.read.join('\n'));
});

test('a row that cannot be read is said, with its file and row', async () => {
  const files = oneRosterBundle(northMiddleSchool());
  files['enrollments.csv'] = files['enrollments.csv'].replace('\r\n', '\r\nbroken-row\r\n');
  const result = await runRosterFileReport({ files, profile: DISTRICT, today: TODAY });
  assert.ok(result.read.some((line) => line.startsWith('Left out: enrollments.csv, row ')), result.read.join('\n'));
});

test('a district whose profile does not name roster-file is refused, before anything is read', async () => {
  const store = readOnlyStore(storedDocuments());
  const manual = buildDistrictProfile('made-up-manual', { name: 'Made-up Manual', shortName: 'Manual', state: 'TX' });
  await assert.rejects(runRosterFileReport({ db: store.db, files: oneRosterBundle(northMiddleSchool()), profile: manual, today: TODAY }), /reads no outside source/);
  assert.throws(() => readDistrictRoster({ files: oneRosterBundle(northMiddleSchool()), profile: resolveDistrictProfile() }), /reads no outside source/);
  assert.deepEqual(store.reads, []);
});

test('only the .csv files directly in the folder are opened', () => {
  const folder = mkdtempSync(path.join(os.tmpdir(), 'roster-folder-'));
  try {
    Object.entries(oneRosterBundle(northMiddleSchool())).forEach(([name, text]) => writeFileSync(path.join(folder, name), text));
    writeFileSync(path.join(folder, 'notes.txt'), 'not a roster');
    mkdirSync(path.join(folder, 'old.csv'));
    mkdirSync(path.join(folder, 'archive'));
    writeFileSync(path.join(folder, 'archive', 'users.csv'), 'sourcedId\r\n');
    const files = readRosterFolder(folder);
    assert.deepEqual(Object.keys(files), Object.keys(oneRosterBundle(northMiddleSchool())).sort());
    assert.equal(files['users.csv'], oneRosterBundle(northMiddleSchool())['users.csv']);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
});

test('what the script prints names no student and no student number', async () => {
  const result = await runRosterFileReport({ db: readOnlyStore(storedDocuments()).db, files: oneRosterBundle(movedSchool()), profile: DISTRICT, today: TODAY });
  const printed = [...result.read, ...result.lines].join('\n');
  northMiddleSchoolRecords().students.forEach((student) => {
    [student.firstName, student.lastName, student.sisStudentId].forEach((value) => assert.ok(!printed.includes(value), `${value} is not printed`));
  });
});

test('the day defaults to the district\'s own calendar day', () => {
  assert.equal(dayIn('America/Chicago', new Date('2026-12-11T03:00:00Z')), '2026-12-10');
  assert.equal(dayIn('UTC', new Date('2026-12-11T03:00:00Z')), '2026-12-11');
});

test('nothing in the script can write to the database, and it has no write mode', () => {
  const source = executableSource(readFileSync(SCRIPT_PATH, 'utf8'));
  assert.doesNotMatch(source, /\.(set|update|delete|create|add|batch|runTransaction|bulkWriter|recursiveDelete)\s*\(/);
  assert.doesNotMatch(source, /--execute|--apply/);
  assert.doesNotMatch(source, /scope\.stamp|\.stamp\(/);
});

test('what the script prints names no student number and no email, whatever the files hold (the audit\'s R11, the script\'s own header)', async () => {
  const ids = ['7781001', '7781002', '7781003', 'made.up.teacher@example.test', 'other.teacher@example.test'];
  const files = {
    'algebra-roster.csv': [
      'studentId,lastName,firstName,className,period,teacherEmail',
      '7781001,Lovelace,Ada,Algebra I,3,made.up.teacher@example.test',
      '7781001,Lovelace,Augusta,Algebra I,5,other.teacher@example.test',
      'made.up.teacher@example.test,Ross,Ida,Algebra I,3,made.up.teacher@example.test',
      '7781003,Noether,Emmy,Algebra I,3,7781002',
      '7781002,Hopper,Grace,Algebra I,3,made.up.teacher@example.test',
      '',
    ].join('\n'),
  };
  const result = await runRosterFileReport({ files, profile: DISTRICT, today: TODAY });
  const printed = [...result.read, ...(result.lines ?? [])].join('\n');
  assert.match(printed, /Left out|another name/, 'the problems are told');
  ids.forEach((id) => assert.ok(!printed.includes(id), `${id} is not printed`));
  // And the OneRoster checks: a sourcedId used twice, and an enrollment pointing at a user the files do not hold.
  const bundle = oneRosterBundle(northMiddleSchool());
  const users = bundle['users.csv'].split('\n');
  const duplicated = { ...bundle, 'users.csv': [...users.slice(0, 2), users[1], ...users.slice(2)].join('\n') };
  const told = (await runRosterFileReport({ files: duplicated, profile: DISTRICT, today: TODAY })).read.join('\n');
  assert.match(told, /is used by more than one record/);
  const duplicatedId = users[1].split(',')[0];
  assert.ok(duplicatedId && !told.includes(`"${duplicatedId}"`), 'the duplicated sourcedId is not printed');
});

test('a row with its columns shifted prints no value it holds (the re-check of c64d500b)', async () => {
  // Every list's rows shifted one column right: each student's id, number and names land in other fields
  // (status, dates, true/false, words, roles), which a message that quoted its value would print.
  const shift = (text) => text.split('\r\n').map((row, index) => (index === 0 || !row ? row : row.replace(/^([^,]*),/, '$1,,'))).join('\r\n');
  const files = Object.fromEntries(Object.entries(oneRosterBundle(northMiddleSchool())).map(([name, text]) => [name, name === 'manifest.csv' ? text : shift(text)]));
  const result = await runRosterFileReport({ db: readOnlyStore(storedDocuments()).db, files, profile: DISTRICT, today: TODAY });
  const printed = [...result.read, ...result.lines].join('\n');
  assert.match(printed, /users\.csv, row \d+/, 'the shifted rows are reported, by file and row');
  // Every id, number, name, email and date in the files; not the standard's own lowercase words ("student",
  // "district", "active"), which the report prints as words of its own.
  const values = Object.values(northMiddleSchool()).flatMap((list) => (Array.isArray(list) ? list : [])).flatMap((record) => Object.values(record))
    .filter((value) => typeof value === 'string' && value.length >= 3 && !/^[a-z]+$/.test(value));
  northMiddleSchoolRecords().students.forEach((student) => values.push(student.firstName, student.lastName, student.sisStudentId));
  const said = (text, value) => new RegExp(`(?:^|[^\\w-])${value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?:[^\\w-]|$)`).test(text);
  const echoed = [...new Set(values)].filter((value) => said(printed, value));
  assert.deepEqual(echoed, [], 'no value from the file is printed');
});
