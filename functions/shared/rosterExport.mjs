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
// EVERY ID IN THE FILES COMES FROM exportIdFor (rosterExportIds.mjs), and
// from nowhere else: each record's sourcedId and every column that points at
// another record (classSourcedId, orgSourcedIds, ...). The ids in the lists it
// is handed are MathMaster's own, which are not fit to leave the platform (a
// teacher's email, internal separators); they are used only to ask
// exportIdFor which id to write. A column that points somewhere this does not
// know is written empty. Every id written is checked against the standard's
// rules. Today exportIdFor refuses, so nothing can be exported until export
// ids are issued (docs/plans/2026-12-10-outside-ids-lookup-design.md, O9).
// A test hands it a stand-in to prove the layout and the round trip.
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
import { exportIdFor as issuedExportIdFor, exportIdProblem } from './rosterExportIds.mjs';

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

/** The kind each list's records are, in the standard's words (rosterExportIds.mjs EXPORT_ID_KINDS). */
const KIND_OF_LIST = Object.freeze({ orgs: 'org', academicSessions: 'academicSession', courses: 'course', classes: 'class', users: 'user', enrollments: 'enrollment' });

/**
 * What each column that points at another record points at. `parentSourcedId`
 * points at a record of its own list. Any other column whose name ends in
 * SourcedId or SourcedIds and is not here is written empty.
 */
const POINTS_AT = Object.freeze({
  orgSourcedId: 'org', schoolSourcedId: 'org', orgSourcedIds: 'org', primaryOrgSourcedId: 'org',
  schoolYearSourcedId: 'academicSession', termSourcedIds: 'academicSession',
  courseSourcedId: 'course', classSourcedId: 'class', userSourcedId: 'user', agentSourcedIds: 'user',
});
const isIdColumn = (column) => column === 'sourcedId' || /SourcedIds?$/.test(column);
/** Never written, whatever a list carries: a password, and other systems' ids for a person. */
const NEVER_WRITTEN = Object.freeze(['password', 'userIds', 'userMasterIdentifier']);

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

/** The id exportIdFor gives a record, checked against the standard's rules. */
const issuedId = (exportIdFor, kind, record) => {
  const id = exportIdFor(kind, record);
  const problem = exportIdProblem(id);
  if (problem) throw new RosterContractError(`${problem} (a ${kind}).`);
  return id;
};

/** A row with every id column rewritten from exportIdFor: its own sourcedId, and each reference. */
const withExportIds = (row, header, kind, exportIdFor) => {
  const out = { ...row };
  NEVER_WRITTEN.forEach((column) => { out[column] = ''; });
  header.filter(isIdColumn).forEach((column) => {
    if (column === 'sourcedId') { out.sourcedId = issuedId(exportIdFor, kind, row); return; }
    const target = column === 'parentSourcedId' ? kind : POINTS_AT[column];
    const value = row[column];
    if (!target || value === undefined || value === null || value === '') { out[column] = ''; return; }
    const ours = Array.isArray(value) ? value.map((entry) => String(entry ?? '')).filter(Boolean) : [String(value)];
    const ids = ours.map((sourcedId) => issuedId(exportIdFor, target, { sourcedId }));
    out[column] = Array.isArray(value) ? ids : ids[0];
  });
  return out;
};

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
 *   exportIdFor (kind, record) => the id the files name a record by. Left
 *               out, the platform's (rosterExportIds.mjs), which refuses
 *               until export ids are issued.
 *
 * Returns { 'manifest.csv': text, 'users.csv': text, … }.
 */
export const writeOneRosterFiles = ({ version = '1.2', systemName = 'MathMaster', exportIdFor = issuedExportIdFor, ...lists } = {}) => {
  if (typeof exportIdFor !== 'function') throw new RosterContractError('exportIdFor names each record: it is a function.');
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
      const header = ONEROSTER_HEADERS.users[version];
      files[ONEROSTER_FILES.users.file] = table(header, records.map((user) => withExportIds(userRow(user, version), header, 'user', exportIdFor)));
      if (version === '1.2') {
        // A role has no record of its own in MathMaster: its id is its person's export id and its place.
        const roleRows = records.flatMap((user) => {
          const userId = issuedId(exportIdFor, 'user', user);
          return (Array.isArray(user.roles) ? user.roles.filter(isRecord) : []).map((entry, index) => asFull({
            sourcedId: `${userId}-role-${index + 1}`,
            userSourcedId: userId,
            roleType: entry.roleType || 'primary',
            role: entry.role,
            orgSourcedId: entry.orgSourcedId ? issuedId(exportIdFor, 'org', { sourcedId: entry.orgSourcedId }) : '',
          }));
        });
        files['roles.csv'] = table(ONEROSTER_HEADERS.roles, roleRows);
        sent.add('roles');
      }
    } else {
      files[ONEROSTER_FILES[name].file] = table(ONEROSTER_HEADERS[name], records.map((record) => withExportIds(asFull(record), ONEROSTER_HEADERS[name], KIND_OF_LIST[name], exportIdFor)));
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
