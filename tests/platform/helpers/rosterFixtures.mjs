// Made-up rosters for the rostering tests. Every school, person and id here is
// invented.
//
//   oneRosterBundle(description)  the files of a bundle in the rostering
//                                 standard's CSV layout (OneRoster 1.1 or
//                                 1.2), with the standard's own full header
//                                 rows, written from a compact description
//   northMiddleSchool()           a small school, as a description
//
// The header rows are the standard's, in its order, as checked against the
// published specification on 2026-12-10
// (docs/plans/2026-12-10-rostering-and-gradebook-connectors.md, section 6).
// They are written out here, not imported from the reader, so that a reader
// that forgot a column cannot pass by agreeing with itself.

const cell = (value) => {
  const text = Array.isArray(value) ? value.join(',') : String(value ?? '');
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
};
/** CSV text from a header and records keyed by column. */
export const csvTable = (header, records) => [header, ...records.map((record) => header.map((column) => record[column]))].map((row) => row.map(cell).join(',')).join('\r\n').concat('\r\n');

const COMMON = ['sourcedId', 'status', 'dateLastModified'];
export const ONEROSTER_HEADERS = Object.freeze({
  orgs: [...COMMON, 'name', 'type', 'identifier', 'parentSourcedId'],
  academicSessions: [...COMMON, 'title', 'type', 'startDate', 'endDate', 'parentSourcedId', 'schoolYear'],
  courses: [...COMMON, 'schoolYearSourcedId', 'title', 'courseCode', 'grades', 'orgSourcedId', 'subjects', 'subjectCodes'],
  classes: [...COMMON, 'title', 'grades', 'courseSourcedId', 'classCode', 'classType', 'location', 'schoolSourcedId', 'termSourcedIds', 'subjects', 'subjectCodes', 'periods'],
  enrollments: [...COMMON, 'classSourcedId', 'schoolSourcedId', 'userSourcedId', 'role', 'primary', 'beginDate', 'endDate'],
  users: {
    1.1: [...COMMON, 'enabledUser', 'orgSourcedIds', 'role', 'username', 'userIds', 'givenName', 'familyName', 'middleName', 'identifier', 'email', 'sms', 'phone', 'agentSourcedIds', 'grades', 'password'],
    1.2: [
      ...COMMON, 'enabledUser', 'username', 'userIds', 'givenName', 'familyName', 'middleName', 'identifier', 'email', 'sms', 'phone', 'agentSourcedIds', 'grades', 'password',
      'userMasterIdentifier', 'preferredGivenName', 'preferredMiddleName', 'preferredFamilyName', 'primaryOrgSourcedId', 'pronouns',
    ],
  },
  roles: [...COMMON, 'userSourcedId', 'roleType', 'role', 'beginDate', 'endDate', 'orgSourcedId', 'userProfileSourcedId'],
});

const MANIFEST_FILES = Object.freeze({
  1.1: ['academicSessions', 'categories', 'classes', 'classResources', 'courses', 'courseResources', 'demographics', 'enrollments', 'lineItems', 'orgs', 'resources', 'results', 'users'],
  1.2: [
    'academicSessions', 'categories', 'classes', 'classResources', 'courses', 'courseResources', 'demographics', 'enrollments', 'lineItemLearningObjectiveIds', 'lineItems',
    'lineItemScoreScales', 'orgs', 'resources', 'resultLearningObjectiveIds', 'results', 'resultScoreScales', 'roles', 'scoreScales', 'userProfiles', 'userResources', 'users',
  ],
});
const LISTS = ['orgs', 'academicSessions', 'courses', 'classes', 'users', 'enrollments'];

/**
 * The files of a bundle. `mode` is bulk or delta for every list given (a list
 * left out of the description is `absent`); `modes` overrides one list. In a
 * bulk file status and dateLastModified are empty, as the standard requires;
 * in a delta file a record with no status of its own is `active`.
 */
export const oneRosterBundle = ({ version = '1.1', mode = 'bulk', modes = {}, systemName = 'Made-up SIS', manifest = {}, ...lists } = {}) => {
  const files = {};
  const sent = {};
  const stamp = (name, record) => (
    (modes[name] || mode) === 'delta' ? { status: 'active', dateLastModified: '2026-12-09T06:00:00.000Z', ...record } : { ...record, status: record.status ?? '', dateLastModified: '' }
  );
  for (const name of LISTS) {
    if (!Array.isArray(lists[name])) continue;
    sent[name] = modes[name] || mode;
    const header = name === 'users' ? ONEROSTER_HEADERS.users[version] : ONEROSTER_HEADERS[name];
    let records = lists[name].map((record) => stamp(name, record));
    if (name === 'users' && version === '1.1') {
      // One role, and a list of orgs, on the user's own row.
      records = records.map(({ roles = [], ...user }) => ({ ...user, role: roles[0]?.role ?? '', orgSourcedIds: roles.map((entry) => entry.orgSourcedId).filter(Boolean), username: user.username ?? user.sourcedId }));
    } else if (name === 'users') {
      const roleRows = lists.users.flatMap(({ sourcedId, roles = [] }) => roles.map((entry, index) => stamp('users', { sourcedId: `${sourcedId}-role-${index + 1}`, userSourcedId: sourcedId, roleType: 'primary', ...entry })));
      files['roles.csv'] = csvTable(ONEROSTER_HEADERS.roles, roleRows);
      sent.roles = sent.users;
      records = records.map(({ roles, ...user }) => { void roles; return { ...user, username: user.username ?? user.sourcedId }; });
    }
    files[`${name}.csv`] = csvTable(header, records);
  }
  const properties = [
    ['manifest.version', '1.0'],
    ['oneroster.version', version],
    ...MANIFEST_FILES[version].map((name) => [`file.${name}`, sent[name] || 'absent']),
    ['source.systemName', systemName],
    ['source.systemCode', 'made-up-1'],
  ].map(([propertyName, value]) => ({ propertyName, value: manifest[propertyName] ?? value })).filter((row) => row.value !== null);
  files['manifest.csv'] = csvTable(['propertyName', 'value'], properties);
  return files;
};

/* ------------------------------------------------------------- a made-up school */

export const student = (sourcedId, identifier, givenName, familyName, extra = {}) => ({
  sourcedId, identifier, givenName, familyName, enabledUser: 'true', roles: [{ role: 'student', orgSourcedId: 'school-north' }], ...extra,
});
export const teacher = (sourcedId, email, givenName = 'Pat', familyName = 'Rivera', extra = {}) => ({
  sourcedId, email, givenName, familyName, enabledUser: 'true', roles: [{ role: 'teacher', orgSourcedId: 'school-north' }], ...extra,
});
export const rosterClass = (sourcedId, title, period, extra = {}) => ({
  sourcedId, title, classType: 'scheduled', courseSourcedId: 'course-alg1', schoolSourcedId: 'school-north', termSourcedIds: ['term-fall'], periods: [period], ...extra,
});
export const enrolled = (userSourcedId, classSourcedId, extra = {}) => ({
  sourcedId: `e-${classSourcedId}-${userSourcedId}`, classSourcedId, schoolSourcedId: 'school-north', userSourcedId, role: 'student', ...extra,
});
export const teaches = (userSourcedId, classSourcedId, primary = 'true', extra = {}) => ({
  sourcedId: `e-${classSourcedId}-${userSourcedId}`, classSourcedId, schoolSourcedId: 'school-north', userSourcedId, role: 'teacher', primary, ...extra,
});

/**
 * North Middle School: one district, one school, a school year with two terms,
 * one course, two Algebra I sections taught by two teachers, and an English
 * class no MathMaster teacher teaches. Six students.
 */
export const northMiddleSchool = () => ({
  orgs: [
    { sourcedId: 'district-1', name: 'Made-up District', type: 'district', identifier: 'D-001' },
    { sourcedId: 'school-north', name: 'North Middle School', type: 'school', identifier: 'S-014', parentSourcedId: 'district-1' },
  ],
  academicSessions: [
    { sourcedId: 'year-2026', title: '2026-27', type: 'schoolYear', startDate: '2026-08-12', endDate: '2027-05-28', schoolYear: '2027' },
    { sourcedId: 'term-fall', title: 'Fall', type: 'semester', startDate: '2026-08-12', endDate: '2026-12-19', parentSourcedId: 'year-2026', schoolYear: '2027' },
    { sourcedId: 'term-spring', title: 'Spring', type: 'semester', startDate: '2027-01-06', endDate: '2027-05-28', parentSourcedId: 'year-2026', schoolYear: '2027' },
  ],
  courses: [
    { sourcedId: 'course-alg1', title: 'Algebra I', courseCode: 'ALG1', orgSourcedId: 'school-north' },
    { sourcedId: 'course-eng8', title: 'English 8', courseCode: 'ENG8', orgSourcedId: 'school-north' },
  ],
  classes: [
    rosterClass('class-alg1-3', 'Algebra I - 3', '3'),
    rosterClass('class-alg1-5', 'Algebra I - 5', '5'),
    rosterClass('class-eng8-2', 'English 8 - 2', '2', { courseSourcedId: 'course-eng8' }),
  ],
  users: [
    teacher('t-rivera', 'pat.rivera@example.test'),
    teacher('t-okafor', 'sam.okafor@example.test', 'Sam', 'Okafor'),
    teacher('t-english', 'lee.english@example.test', 'Lee', 'English'),
    student('u-1001', '1001', 'Ada', 'Lovelace'),
    student('u-1002', '1002', 'Grace', 'Hopper'),
    student('u-1003', '1003', 'Mae', 'Jemison'),
    student('u-1004', '1004', 'Alan', 'Turing'),
    student('u-1005', '1005', 'Katherine', 'Johnson'),
    student('u-1006', '1006', 'Edsger', 'Dijkstra'),
  ],
  enrollments: [
    teaches('t-rivera', 'class-alg1-3'),
    teaches('t-okafor', 'class-alg1-5'),
    teaches('t-english', 'class-eng8-2'),
    enrolled('u-1001', 'class-alg1-3'),
    enrolled('u-1002', 'class-alg1-3'),
    enrolled('u-1003', 'class-alg1-3'),
    enrolled('u-1004', 'class-alg1-5'),
    enrolled('u-1005', 'class-alg1-5'),
    enrolled('u-1006', 'class-alg1-5'),
    // Everyone takes English too: a feed holds every class, and almost none are ours.
    ...['u-1001', 'u-1002', 'u-1003', 'u-1004', 'u-1005', 'u-1006'].map((id) => enrolled(id, 'class-eng8-2')),
  ],
});

/** MathMaster's own records for the same school, as stored: the two Algebra I classes and their students. */
export const northMiddleSchoolRecords = () => ({
  teachers: [{ email: 'pat.rivera@example.test' }, { email: 'sam.okafor@example.test' }],
  classes: [
    { classId: 'mm-alg1-p3', name: 'Algebra I — 3rd Period', period: 'Period 3', teacherOfRecord: 'pat.rivera@example.test', status: 'active' },
    { classId: 'mm-alg1-p5', name: 'Algebra I — 5th Period', period: 'Period 5', teacherOfRecord: 'sam.okafor@example.test', status: 'active' },
  ],
  students: [
    { id: '1001', firstName: 'Ada', lastName: 'Lovelace', sisStudentId: '1001', classId: 'mm-alg1-p3', status: 'active' },
    { id: '1002', firstName: 'Grace', lastName: 'Hopper', sisStudentId: '1002', classId: 'mm-alg1-p3', status: 'active' },
    { id: '1003', firstName: 'Mae', lastName: 'Jemison', sisStudentId: '1003', classId: 'mm-alg1-p3', status: 'active' },
    { id: '1004', firstName: 'Alan', lastName: 'Turing', sisStudentId: '1004', classId: 'mm-alg1-p5', status: 'active' },
    { id: '1005', firstName: 'Katherine', lastName: 'Johnson', sisStudentId: '1005', classId: 'mm-alg1-p5', status: 'active' },
    { id: '1006', firstName: 'Edsger', lastName: 'Dijkstra', sisStudentId: '1006', classId: 'mm-alg1-p5', status: 'active' },
  ],
});
