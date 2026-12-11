// A ROSTER FROM FILES: the reader behind the `roster-file` rostering
// connector (districtConnectorCatalog.mjs).
//
// It is given the TEXT of the files (unzipping and uploading are someone
// else's job) and hands back a roster snapshot in the standard's terms
// (rosterContract.mjs), with every place in the files it could not read. It
// compares nothing and changes nothing.
//
// It reads either of two things:
//
//   1. A BUNDLE IN THE ROSTERING STANDARD'S LAYOUT (OneRoster CSV, version
//      1.1 or 1.2): `manifest.csv` and the files it names. Of those,
//      orgs.csv, academicSessions.csv, courses.csv, classes.csv, users.csv
//      and enrollments.csv are read, and version 1.2's roles.csv; the rest
//      (demographics, results, resources) are not opened.
//   2. ONE SIMPLE SPREADSHEET, for a district that has nothing else: one row
//      per student per class. A class and a teacher have no ids of their own
//      in such a file, so theirs are made from the file's own values; a
//      bundle is better whenever a district can produce one.
//
// IT DOES NOT STOP AT THE FIRST THING WRONG. A row it cannot read is left out
// and reported with its file and line, so a person sees everything wrong with
// a file at once. What it refuses outright is a set of files it cannot
// identify: no manifest and not a single spreadsheet, or a version of the
// standard it was not written for.
//
// The column names are the standard's, checked against its published pages
// (docs/plans/2026-12-10-rostering-and-gradebook-connectors.md, section 6).
//
// Pure and shared. No Firestore, no React, no Node built-ins.

import { parseCsv } from './csvText.mjs';
import { ROSTER_LISTS, ROSTER_LIST_MODES, buildRosterSnapshot } from './rosterContract.mjs';

export const ROSTER_FILE_FORMATS = Object.freeze({ ONEROSTER: 'oneroster-csv', SIMPLE: 'simple-csv' });

/** The versions of the standard's CSV layout this reads. */
export const ONEROSTER_CSV_VERSIONS = Object.freeze(['1.1', '1.2']);

export const ROSTER_MANIFEST_FILE = 'manifest.csv';

/**
 * The file of each list, and the columns it cannot be read without: those the
 * standard requires, among the ones MathMaster reads. (`status` and
 * `dateLastModified` are empty in a full file by the standard's own rule, so
 * a file without them is read as full.)
 */
export const ONEROSTER_FILES = Object.freeze({
  orgs: Object.freeze({ file: 'orgs.csv', needs: Object.freeze(['sourcedId', 'name', 'type']) }),
  academicSessions: Object.freeze({ file: 'academicSessions.csv', needs: Object.freeze(['sourcedId', 'title', 'type', 'startDate', 'endDate', 'schoolYear']) }),
  courses: Object.freeze({ file: 'courses.csv', needs: Object.freeze(['sourcedId', 'title', 'orgSourcedId']) }),
  classes: Object.freeze({ file: 'classes.csv', needs: Object.freeze(['sourcedId', 'title', 'courseSourcedId', 'classType', 'schoolSourcedId', 'termSourcedIds']) }),
  users: Object.freeze({ file: 'users.csv', needs: Object.freeze(['sourcedId', 'enabledUser', 'givenName', 'familyName']) }),
  enrollments: Object.freeze({ file: 'enrollments.csv', needs: Object.freeze(['sourcedId', 'classSourcedId', 'schoolSourcedId', 'userSourcedId', 'role']) }),
});
// Version 1.1 gives a user one role and a list of orgs, in users.csv itself.
const USERS_NEEDS_1_1 = Object.freeze(['role', 'orgSourcedIds']);
// Version 1.2 moved them to a file of their own.
const ROLES_FILE = Object.freeze({ file: 'roles.csv', needs: Object.freeze(['sourcedId', 'userSourcedId', 'roleType', 'role', 'orgSourcedId']) });

/** A cell that holds a list: comma separated (the standard's rule), blanks dropped. */
const listCell = (cell) => String(cell ?? '').split(',').map((entry) => entry.trim()).filter(Boolean);

/**
 * One CSV file as records keyed by its header row. `fatal` says the file
 * could not be used at all (no header, a needed column missing).
 */
const readTable = (name, source, needs) => {
  const problems = [];
  const { rows, problems: malformed } = parseCsv(source);
  malformed.forEach(({ line, message }) => problems.push({ file: name, row: line, message: `Left out: ${message}.`, dropped: true }));
  if (!rows.length) return { records: [], problems: [{ file: name, message: 'The file has no header row.', fatal: true }] };
  const header = rows[0].cells.map((cell) => cell.trim());
  const twice = header.filter((column, index) => column && header.indexOf(column) !== index);
  if (twice.length) return { records: [], problems: [{ file: name, message: `The header names ${[...new Set(twice)].join(', ')} more than once.`, fatal: true }] };
  // Header names are case-sensitive in the standard: "SourcedId" is not "sourcedId".
  const missing = needs.filter((column) => !header.includes(column));
  if (missing.length) return { records: [], problems: [{ file: name, message: `The header has no ${missing.join(', ')} column${missing.length === 1 ? '' : 's'}.`, fatal: true }] };
  const records = [];
  rows.slice(1).forEach(({ line, cells }) => {
    if (cells.length !== header.length) {
      problems.push({ file: name, row: line, message: `Left out: the row has ${cells.length} cell${cells.length === 1 ? '' : 's'} where the header has ${header.length}.`, dropped: true });
      return;
    }
    // The line last, so a column that happens to be called "row" cannot stand in for it.
    records.push({ ...Object.fromEntries(header.map((column, index) => [column, cells[index]]).filter(([column]) => column)), row: line });
  });
  return { records, problems };
};

const unreadable = (message) => ({ snapshot: null, problems: Object.freeze([Object.freeze({ message, fatal: true })]) });

const readOneRosterBundle = (files, system) => {
  const manifest = readTable(ROSTER_MANIFEST_FILE, files[ROSTER_MANIFEST_FILE], ['propertyName', 'value']);
  if (manifest.problems.some((problem) => problem.fatal)) return unreadable(`${ROSTER_MANIFEST_FILE}: ${manifest.problems.find((problem) => problem.fatal).message}`);
  const said = new Map(manifest.records.map((record) => [record.propertyName.trim(), record.value.trim()]));
  const version = said.get('oneroster.version') || '';
  if (!ONEROSTER_CSV_VERSIONS.includes(version)) {
    return unreadable(`${ROSTER_MANIFEST_FILE} says oneroster.version "${version}". This reads version ${ONEROSTER_CSV_VERSIONS.join(' and ')}.`);
  }

  const problems = [...manifest.problems];
  const modes = {};
  const lists = {};
  const modeOf = (property, file) => {
    const mode = said.get(property);
    if (ROSTER_LIST_MODES.includes(mode)) return mode;
    problems.push({ file: ROSTER_MANIFEST_FILE, message: `${property} is ${mode === undefined ? 'not given' : `"${mode}"`}: it must be absent, bulk or delta. ${file} is not read.`, fatal: true });
    return 'absent';
  };
  /** The records of one file the manifest says was sent, or null when it cannot be used. */
  const tableOf = (property, { file, needs }) => {
    const mode = modeOf(property, file);
    if (mode === 'absent') {
      if (typeof files[file] === 'string') problems.push({ file, message: `The manifest says ${property} is absent, so this file is not read.`, fatal: false });
      return { mode, records: null };
    }
    if (typeof files[file] !== 'string') {
      problems.push({ file, message: `The manifest says ${property} is ${mode}, but the file was not given.`, fatal: true });
      return { mode: 'absent', records: null };
    }
    const table = readTable(file, files[file], needs);
    problems.push(...table.problems);
    return table.problems.some((problem) => problem.fatal) ? { mode: 'absent', records: null } : { mode, records: table.records };
  };

  for (const name of ROSTER_LISTS) {
    const spec = ONEROSTER_FILES[name];
    const needs = name === 'users' && version === '1.1' ? [...spec.needs, ...USERS_NEEDS_1_1] : spec.needs;
    const { mode, records } = tableOf(`file.${name}`, { file: spec.file, needs });
    modes[name] = mode;
    if (records) lists[name] = records;
  }

  // A person's roles. 1.1: one role, at each org the user row lists. 1.2: the rows of roles.csv.
  if (lists.users && version === '1.1') {
    lists.users = lists.users.map((user) => {
      const orgs = listCell(user.orgSourcedIds);
      return { ...user, roles: (orgs.length ? orgs : ['']).map((orgSourcedId) => ({ role: user.role, roleType: 'primary', orgSourcedId })) };
    });
  } else if (lists.users) {
    const roles = said.has('file.roles') ? tableOf('file.roles', ROLES_FILE).records : null;
    const byUser = new Map();
    (roles || []).filter((role) => !['tobedeleted', 'inactive'].includes(String(role.status ?? '').trim())).forEach((role) => {
      byUser.set(role.userSourcedId, [...(byUser.get(role.userSourcedId) || []), { role: role.role, roleType: role.roleType, orgSourcedId: role.orgSourcedId }]);
    });
    lists.users = lists.users.map((user) => ({ ...user, roles: byUser.get(user.sourcedId) || [] }));
  }
  if (lists.classes) lists.classes = lists.classes.map((entry) => ({ ...entry, termSourcedIds: listCell(entry.termSourcedIds), periods: listCell(entry.periods) }));

  const built = buildRosterSnapshot({
    source: { system, format: ROSTER_FILE_FORMATS.ONEROSTER, version, name: said.get('source.systemName') || '', modes },
    ...lists,
  });
  const fileOf = (list) => ONEROSTER_FILES[list].file;
  return {
    snapshot: built.snapshot,
    problems: Object.freeze([...problems, ...built.problems.map((problem) => ({ file: fileOf(problem.list), ...problem }))].map((problem) => Object.freeze(problem))),
  };
};

/* ------------------------------------------------------ the simple spreadsheet */

/** The columns of the simple spreadsheet, and the header words each answers to (letters and digits only, any case). */
export const SIMPLE_ROSTER_COLUMNS = Object.freeze({
  studentId: Object.freeze(['studentid', 'studentnumber', 'districtid', 'districtstudentid']),
  lastName: Object.freeze(['lastname', 'familyname']),
  firstName: Object.freeze(['firstname', 'givenname']),
  className: Object.freeze(['class', 'classname', 'section']),
  teacherEmail: Object.freeze(['teacheremail', 'teacher']),
  period: Object.freeze(['period']),
  classId: Object.freeze(['classid', 'sectionid']),
  school: Object.freeze(['school', 'schoolname']),
  course: Object.freeze(['course', 'coursename']),
});
export const SIMPLE_ROSTER_REQUIRED = Object.freeze(['studentId', 'lastName', 'firstName', 'className', 'teacherEmail']);

const headerWord = (cell) => String(cell ?? '').toLowerCase().replace(/[^a-z0-9]/g, '');
const fold = (value) => String(value ?? '').trim().toLowerCase().replace(/\s+/g, ' ');

const readSimpleRoster = (name, source, system) => {
  const { rows, problems: malformed } = parseCsv(source);
  const problems = malformed.map(({ line, message }) => ({ file: name, row: line, message: `Left out: ${message}.`, dropped: true }));
  if (!rows.length) return unreadable(`${name} has no header row.`);
  const columnOf = {};
  const ignored = [];
  let clash = '';
  rows[0].cells.forEach((cell, index) => {
    const field = Object.keys(SIMPLE_ROSTER_COLUMNS).find((key) => SIMPLE_ROSTER_COLUMNS[key].includes(headerWord(cell)));
    if (!field) { if (cell.trim()) ignored.push(cell.trim()); return; }
    if (field in columnOf) clash ||= field;
    columnOf[field] = index;
  });
  if (clash) return unreadable(`${name} has more than one column for ${clash}.`);
  const missing = SIMPLE_ROSTER_REQUIRED.filter((field) => !(field in columnOf));
  if (missing.length) return unreadable(`${name} has no column for ${missing.join(', ')}. A simple roster needs a column each for the student's number, last name, first name, class and teacher's email.`);
  if (ignored.length) problems.push({ file: name, message: `Not read: the column${ignored.length === 1 ? '' : 's'} ${ignored.join(', ')}.`, fatal: false });

  const orgs = new Map();
  const courses = new Map();
  const classes = new Map();
  const users = new Map();
  const enrollments = new Map();
  const classesWithATeacher = new Set();
  rows.slice(1).forEach(({ line, cells }) => {
    const value = (field) => (field in columnOf ? String(cells[columnOf[field]] ?? '').trim() : '');
    if (cells.every((cell) => !cell.trim())) return;
    const lacking = SIMPLE_ROSTER_REQUIRED.filter((field) => !value(field));
    if (lacking.length) { problems.push({ file: name, row: line, message: `Left out: the row has no ${lacking.join(', ')}.`, dropped: true }); return; }

    const studentId = value('studentId');
    const teacherEmail = value('teacherEmail').toLowerCase();
    const schoolSourcedId = value('school') ? `school:${fold(value('school'))}` : '';
    const courseSourcedId = value('course') ? `course:${fold(value('course'))}` : '';
    if (schoolSourcedId && !orgs.has(schoolSourcedId)) orgs.set(schoolSourcedId, { row: line, sourcedId: schoolSourcedId, name: value('school'), type: 'school' });
    if (courseSourcedId && !courses.has(courseSourcedId)) courses.set(courseSourcedId, { row: line, sourcedId: courseSourcedId, title: value('course'), orgSourcedId: schoolSourcedId });
    // A class has no id of its own in a simple file: who teaches it, what it is called and when it meets is its identity.
    const classSourcedId = value('classId') || `class:${teacherEmail}|${fold(value('className'))}|${fold(value('period'))}`;
    if (!classes.has(classSourcedId)) {
      classes.set(classSourcedId, {
        row: line, sourcedId: classSourcedId, title: value('className'), classType: 'scheduled', periods: value('period') ? [value('period')] : [],
        schoolSourcedId, courseSourcedId, termSourcedIds: [],
      });
    }

    const known = users.get(studentId);
    if (known && known.role !== 'student') { problems.push({ file: name, row: line, message: 'Left out: the student id in this row is a teacher\'s email in another row.', dropped: true }); return; }
    if (known && (fold(known.givenName) !== fold(value('firstName')) || fold(known.familyName) !== fold(value('lastName')))) {
      problems.push({ file: name, row: line, message: `This row's student has another name in row ${known.row}; the first is kept.`, dropped: false });
    }
    if (!known) users.set(studentId, { row: line, role: 'student', sourcedId: studentId, identifier: studentId, givenName: value('firstName'), familyName: value('lastName'), enabledUser: true, roles: [{ role: 'student', roleType: 'primary', orgSourcedId: schoolSourcedId }] });
    if (users.get(teacherEmail)?.role === 'student') { problems.push({ file: name, row: line, message: 'Left out: the teacher\'s email in this row is a student\'s number in another row.', dropped: true }); return; }
    if (!users.has(teacherEmail)) users.set(teacherEmail, { row: line, role: 'teacher', sourcedId: teacherEmail, email: teacherEmail, enabledUser: true, roles: [{ role: 'teacher', roleType: 'primary', orgSourcedId: schoolSourcedId }] });

    const studentEnrollment = `${classSourcedId}|student|${studentId}`;
    if (!enrollments.has(studentEnrollment)) enrollments.set(studentEnrollment, { row: line, sourcedId: studentEnrollment, classSourcedId, schoolSourcedId, userSourcedId: studentId, role: 'student' });
    const teacherEnrollment = `${classSourcedId}|teacher|${teacherEmail}`;
    if (!enrollments.has(teacherEnrollment)) {
      // The first teacher a class is given is its teacher of record; a second, on a class with an id of its own, is not.
      const first = !classesWithATeacher.has(classSourcedId);
      classesWithATeacher.add(classSourcedId);
      enrollments.set(teacherEnrollment, { row: line, sourcedId: teacherEnrollment, classSourcedId, schoolSourcedId, userSourcedId: teacherEmail, role: 'teacher', primary: first });
    }
  });

  const lists = {
    ...(orgs.size ? { orgs: [...orgs.values()] } : {}),
    ...(courses.size ? { courses: [...courses.values()] } : {}),
    classes: [...classes.values()],
    users: [...users.values()].map(({ role, ...user }) => { void role; return user; }),
    enrollments: [...enrollments.values()],
  };
  const built = buildRosterSnapshot({ source: { system, format: ROSTER_FILE_FORMATS.SIMPLE, version: '', name }, ...lists });
  return {
    snapshot: built.snapshot,
    problems: Object.freeze([...problems, ...built.problems.map((problem) => ({ file: name, ...problem }))].map((problem) => Object.freeze(problem))),
  };
};

/**
 * A roster from files.
 *
 *   files   { 'manifest.csv': text, 'users.csv': text, … } for a bundle in
 *           the standard's layout, or { '<any name>.csv': text } for one
 *           simple spreadsheet
 *   system  our label for whoever issued the ids in the files
 *           (rosterContract.mjs rosterSystemOf)
 *
 * Returns { snapshot, problems }. `snapshot` is null when the files cannot be
 * identified. A problem is { file, row, message } with `dropped` (a row or
 * record left out) or `fatal` (a file, or all of them, could not be used).
 */
export const readRosterFiles = ({ files, system } = {}) => {
  const given = files && typeof files === 'object' && !Array.isArray(files) ? files : {};
  const names = Object.keys(given).filter((name) => typeof given[name] === 'string');
  if (!names.length) return unreadable('No roster file was given.');
  if (names.includes(ROSTER_MANIFEST_FILE)) return readOneRosterBundle(given, system);
  if (names.length === 1) return readSimpleRoster(names[0], given[names[0]], system);
  return unreadable(`${names.length} files were given with no ${ROSTER_MANIFEST_FILE}. A bundle in the rostering standard's layout has one; a simple roster is a single file.`);
};
