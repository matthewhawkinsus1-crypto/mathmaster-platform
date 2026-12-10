// A ROSTER, WRITTEN AS FILES IN THE STANDARD'S LAYOUT (OneRoster CSV, 1.1 or
// 1.2): the other direction of rosterFile.mjs.
//
// It writes whatever lists it is handed in the standard's own field names
// (the shape buildRosterSnapshot takes and rosterReport.mjs statedRoster
// returns) as a bundle: manifest.csv and one file per list, each with the
// standard's full header row, in the standard's column order. A field
// MathMaster does not hold is written as an empty cell, never guessed.
// rosterFile.mjs reads back what this writes
// (tests/platform/rosterExport.test.mjs).
//
// WHAT IT DOES NOT DECIDE. Which ids go into the files is the caller's: this
// writes each record's sourcedId exactly as given. Whether MathMaster's own
// ids are fit to leave MathMaster (the standard says a sourcedId carries no
// personal information, and limits its characters) is a question about what
// is handed in, not about the writer
// (docs/handoffs/lanes/connectors-rostering.md, "Needs the lead").
//
// Full ("bulk") files only: `status` and `dateLastModified` are empty, as the
// standard requires of a full file, and a record marked for deletion is not
// written (in a full file, absent means gone). A change ("delta") file needs the time
// each record last changed, which MathMaster does not keep for a roster.
//
// Pure and shared. No Firestore, no React, no Node built-ins.

import { csvLine } from './csvText.mjs';
import { ONEROSTER_CSV_VERSIONS, ONEROSTER_FILES, ROSTER_MANIFEST_FILE } from './rosterFile.mjs';
import { ROSTER_LISTS, RosterContractError } from './rosterContract.mjs';

const COMMON = Object.freeze(['sourcedId', 'status', 'dateLastModified']);

/**
 * Each file's header row, in the standard's order, as published by 1EdTech
 * (docs/plans/2026-12-10-rostering-and-gradebook-connectors.md, section 6).
 * users.csv differs by version; roles.csv exists only in 1.2.
 */
export const ONEROSTER_HEADERS = Object.freeze({
  orgs: Object.freeze([...COMMON, 'name', 'type', 'identifier', 'parentSourcedId']),
  academicSessions: Object.freeze([...COMMON, 'title', 'type', 'startDate', 'endDate', 'parentSourcedId', 'schoolYear']),
  courses: Object.freeze([...COMMON, 'schoolYearSourcedId', 'title', 'courseCode', 'grades', 'orgSourcedId', 'subjects', 'subjectCodes']),
  classes: Object.freeze([
    ...COMMON, 'title', 'grades', 'courseSourcedId', 'classCode', 'classType', 'location', 'schoolSourcedId', 'termSourcedIds', 'subjects', 'subjectCodes', 'periods',
  ]),
  enrollments: Object.freeze([...COMMON, 'classSourcedId', 'schoolSourcedId', 'userSourcedId', 'role', 'primary', 'beginDate', 'endDate']),
  users: Object.freeze({
    1.1: Object.freeze([
      ...COMMON, 'enabledUser', 'orgSourcedIds', 'role', 'username', 'userIds', 'givenName', 'familyName', 'middleName', 'identifier', 'email', 'sms', 'phone',
      'agentSourcedIds', 'grades', 'password',
    ]),
    1.2: Object.freeze([
      ...COMMON, 'enabledUser', 'username', 'userIds', 'givenName', 'familyName', 'middleName', 'identifier', 'email', 'sms', 'phone', 'agentSourcedIds', 'grades',
      'password', 'userMasterIdentifier', 'preferredGivenName', 'preferredMiddleName', 'preferredFamilyName', 'primaryOrgSourcedId', 'pronouns',
    ]),
  }),
  roles: Object.freeze([...COMMON, 'userSourcedId', 'roleType', 'role', 'beginDate', 'endDate', 'orgSourcedId', 'userProfileSourcedId']),
});

/** Every file a manifest names, per version: each written file is `bulk`, every other one `absent`. */
export const ONEROSTER_MANIFEST_FILES = Object.freeze({
  1.1: Object.freeze([
    'academicSessions', 'categories', 'classes', 'classResources', 'courses', 'courseResources', 'demographics', 'enrollments', 'lineItems', 'orgs', 'resources',
    'results', 'users',
  ]),
  1.2: Object.freeze([
    'academicSessions', 'categories', 'classes', 'classResources', 'courses', 'courseResources', 'demographics', 'enrollments', 'lineItemLearningObjectiveIds',
    'lineItems', 'lineItemScoreScales', 'orgs', 'resources', 'resultLearningObjectiveIds', 'results', 'resultScoreScales', 'roles', 'scoreScales', 'userProfiles',
    'userResources', 'users',
  ]),
});

const LINE_END = '\r\n';
const isRecord = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);

/** One cell: a list as the standard writes one (comma separated, inside the cell), a yes or no as `true`/`false`, anything else as text. */
const cellOf = (value) => {
  if (Array.isArray(value)) return value.map((entry) => String(entry ?? '')).filter(Boolean).join(',');
  if (typeof value === 'boolean') return value ? 'true' : 'false';
  if (typeof value === 'number') return String(value);
  return typeof value === 'string' ? value : '';
};

const table = (header, rows) => [header, ...rows.map((row) => header.map((column) => cellOf(row[column])))].map((cells) => csvLine(cells)).join(LINE_END) + LINE_END;

/** A full file holds no status and no time of change: both are the standard's for change files. */
const asFull = (record) => ({ ...record, status: '', dateLastModified: '' });

/** A user's row. 1.1 has one role and a list of orgs on the row; 1.2 has neither (they are in roles.csv). */
const userRow = (user, version) => {
  const roles = Array.isArray(user.roles) ? user.roles.filter(isRecord) : [];
  const row = asFull(user);
  if (version === '1.1') {
    // 1.1 holds one role: the primary one if a role says it is, else the first.
    row.role = (roles.find((entry) => entry.roleType === 'primary') ?? roles[0])?.role ?? '';
    row.orgSourcedIds = [...new Set(roles.map((entry) => entry.orgSourcedId).filter(Boolean))];
  }
  return row;
};

/**
 * The files of a full bundle.
 *
 *   lists       orgs, academicSessions, courses, classes, users, enrollments:
 *               arrays of records in the standard's field names. A list left
 *               out is written as `absent` in the manifest, not as an empty
 *               file: an empty full file would say everything is gone.
 *   version     '1.1' or '1.2'
 *   systemName  the manifest's source.systemName
 *
 * Returns { 'manifest.csv': text, 'users.csv': text, … }.
 */
export const writeOneRosterFiles = ({ version = '1.2', systemName = 'MathMaster', ...lists } = {}) => {
  if (!ONEROSTER_CSV_VERSIONS.includes(version)) throw new RosterContractError(`A roster is written in version ${ONEROSTER_CSV_VERSIONS.join(' or ')} of the standard's layout.`);
  Object.keys(lists).filter((name) => !ROSTER_LISTS.includes(name)).forEach((name) => { throw new RosterContractError(`"${name}" is not a list of a roster (${ROSTER_LISTS.join(', ')}).`); });
  const files = {};
  const sent = new Set();
  for (const name of ROSTER_LISTS) {
    if (lists[name] === undefined) continue;
    if (!Array.isArray(lists[name])) throw new RosterContractError(`The ${name} list is an array of records.`);
    // A full file lists what exists: a record marked for deletion is left out, never written with its mark blanked.
    const records = lists[name].filter(isRecord).filter((record) => record.status !== 'tobedeleted');
    sent.add(name);
    if (name === 'users') {
      files[ONEROSTER_FILES.users.file] = table(ONEROSTER_HEADERS.users[version], records.map((user) => userRow(user, version)));
      if (version === '1.2') {
        const roleRows = records.flatMap((user) => (Array.isArray(user.roles) ? user.roles.filter(isRecord) : []).map((entry, index) => asFull({
          sourcedId: `${user.sourcedId}-role-${index + 1}`, userSourcedId: user.sourcedId, roleType: entry.roleType || 'primary', role: entry.role, orgSourcedId: entry.orgSourcedId,
        })));
        files['roles.csv'] = table(ONEROSTER_HEADERS.roles, roleRows);
        sent.add('roles');
      }
    } else {
      files[ONEROSTER_FILES[name].file] = table(ONEROSTER_HEADERS[name], records.map(asFull));
    }
  }
  const manifest = [
    ['manifest.version', '1.0'],
    ['oneroster.version', version],
    ...ONEROSTER_MANIFEST_FILES[version].map((name) => [`file.${name}`, sent.has(name) ? 'bulk' : 'absent']),
    ['source.systemName', systemName],
  ].map(([propertyName, value]) => ({ propertyName, value }));
  files[ROSTER_MANIFEST_FILE] = table(['propertyName', 'value'], manifest);
  return files;
};
