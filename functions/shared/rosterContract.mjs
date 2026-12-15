// THE ROSTER SNAPSHOT: what every rostering connector hands core, in the
// rostering standard's own terms (OneRoster, published by 1EdTech).
//
// A roster, whoever sends it, is five lists and one more:
//
//   orgs              the district and each school
//   academicSessions  terms: a school year, a semester, a grading period
//   courses           "Algebra I" as a subject, with no teacher or students
//   classes           one section of a course: "Algebra I, period 3"
//   users             people: students, teachers, and others
//   enrollments       one person in one class in one role
//
// A connector for the rostering slot (districtConnectors.mjs) does one job:
// read its source and hand back a snapshot in this shape. It does not
// compare, match or change anything; one piece of core code does that for
// every connector (rosterReport.mjs). So a file, ClassLink, Clever and Edlink
// are each a translator into the same six lists
// (docs/plans/2026-12-10-rostering-and-gradebook-connectors.md, section 3).
//
// THE FIELD NAMES ARE THE STANDARD'S, checked against its published pages on
// 2026-12-10 (the design document, section 6, says which and how).
//
// MEMBERSHIP EXISTS HERE ONLY AS ENROLLMENTS. No field on a user says which
// class they are in, and no field on a class says who teaches it. MathMaster
// holds one class per student and one teacher per class today; a feed sends a
// student in several sections and a section with co-teachers. Nothing written
// against this shape can be written against "one class per student".
//
// WHAT IS NOT IN THE TABLE BELOW IS NOT KEPT. A feed offers far more about a
// child than a math platform should hold (birth date, sex, race, a password,
// phone numbers, guardians). A field is added here the day a feature needs
// it, and not before.
//
// Pure and shared. No Firestore, no React, no Node built-ins.

import { isOurLabel, outsideIdTextProblem } from './outsideIds.mjs';

export class RosterContractError extends Error {
  constructor(message) {
    super(message);
    this.name = 'RosterContractError';
  }
}

/** The version of the rostering contract this shape belongs to (CONNECTOR_SLOTS.rostering.version). */
export const ROSTER_CONTRACT_VERSION = 2;

/** The lists of a snapshot, in the order a reader needs them (what is pointed at, before what points). */
export const ROSTER_LISTS = Object.freeze(['orgs', 'academicSessions', 'courses', 'classes', 'users', 'enrollments']);

/**
 * How a list was sent. `bulk`: everything, so a record that is absent is
 * gone. `delta`: only what changed, so a record that is absent is unchanged
 * and removal is said with status `tobedeleted`. `absent`: the list was not
 * sent at all, which says nothing about its records.
 */
export const ROSTER_LIST_MODES = Object.freeze(['absent', 'bulk', 'delta']);

export const ROSTER_STATUSES = Object.freeze(['active', 'tobedeleted']);
export const ORG_TYPES = Object.freeze(['department', 'school', 'district', 'local', 'state', 'national']);
export const ACADEMIC_SESSION_TYPES = Object.freeze(['gradingPeriod', 'semester', 'schoolYear', 'term']);
export const CLASS_TYPES = Object.freeze(['homeroom', 'scheduled']);
export const ENROLLMENT_ROLES = Object.freeze(['administrator', 'proctor', 'student', 'teacher']);
/** A person's role at an org: version 1.1's list and version 1.2's, together. */
export const USER_ROLES = Object.freeze([
  'administrator', 'aide', 'counselor', 'districtAdministrator', 'guardian', 'parent', 'principal', 'proctor', 'relative',
  'siteAdministrator', 'student', 'systemAdministrator', 'teacher',
]);
export const ROLE_TYPES = Object.freeze(['primary', 'secondary']);

/** Who keeps a district's roster: people in MathMaster's own screens, an outside system, or nobody. */
export const ROSTER_AUTHORITIES = Object.freeze(['manual', 'sync', 'none']);

const text = Object.freeze({ kind: 'text' });
const date = Object.freeze({ kind: 'date' });
const list = Object.freeze({ kind: 'list' });
const yes = Object.freeze({ kind: 'boolean', otherwise: true });
const no = Object.freeze({ kind: 'boolean', otherwise: false });
const oneOf = (values) => Object.freeze({ kind: 'word', values });
const pointsAt = (target, required = false) => Object.freeze({ kind: 'ref', target, required });
const pointAt = (target) => Object.freeze({ kind: 'refs', target });

/**
 * THE FIELDS MATHMASTER READS, list by list, beside `sourcedId` and `status`
 * (which every record has). The names are the standard's.
 */
export const ROSTER_FIELDS = Object.freeze({
  orgs: Object.freeze({ name: text, type: oneOf(ORG_TYPES), identifier: text, parentSourcedId: pointsAt('orgs') }),
  academicSessions: Object.freeze({
    title: text, type: oneOf(ACADEMIC_SESSION_TYPES), startDate: date, endDate: date, parentSourcedId: pointsAt('academicSessions'), schoolYear: text,
  }),
  courses: Object.freeze({ title: text, courseCode: text, orgSourcedId: pointsAt('orgs') }),
  classes: Object.freeze({
    title: text, classCode: text, classType: oneOf(CLASS_TYPES), courseSourcedId: pointsAt('courses'), schoolSourcedId: pointsAt('orgs'),
    termSourcedIds: pointAt('academicSessions'), periods: list,
  }),
  users: Object.freeze({
    enabledUser: yes, givenName: text, familyName: text, middleName: text, identifier: text, email: Object.freeze({ kind: 'email' }),
    // Version 1.2's shape: a list of roles, each at one org. A version 1.1 user (one role, a list of orgs) is read into it.
    roles: Object.freeze({ kind: 'roles' }),
  }),
  enrollments: Object.freeze({
    classSourcedId: pointsAt('classes', true), schoolSourcedId: pointsAt('orgs'), userSourcedId: pointsAt('users', true),
    role: oneOf(ENROLLMENT_ROLES), primary: no, beginDate: date, endDate: date,
  }),
});

const isRecord = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const clean = (value) => (typeof value === 'string' || typeof value === 'number' ? String(value).trim() : '');
const DATE = /^\d{4}-\d{2}-\d{2}$/;
// Version 1.2 lets a sender extend a list of words with its own, which begin "ext:".
const isExtension = (value) => value.startsWith('ext:');

/** A reference as it is kept: the id exactly as given, or '' when there is none. */
const refOf = (value) => (typeof value === 'string' ? value : typeof value === 'number' ? String(value) : '');

/**
 * One record of a list, with only the fields MathMaster reads, or the reason
 * it cannot be kept. A reason or note names the FIELD, never the value it
 * holds: in a file with a column shifted, a field can hold another column's
 * value (a student's id in a date, a name in a status), and the report that
 * prints these is read on a terminal (the audit's R11, re-checked on
 * c64d500b). The file and row say where to look. `notes` are things worth telling a person that do not
 * stop the record being used.
 */
const readRecord = (listName, raw) => {
  const notes = [];
  if (!isRecord(raw)) return { dropped: 'is not a record' };
  const sourcedId = refOf(raw.sourcedId);
  const wrongId = outsideIdTextProblem(sourcedId);
  if (wrongId) return { dropped: wrongId.replace('The outside id', 'its sourcedId') };

  const given = clean(raw.status);
  // Version 1.1 removed "inactive" and says to read it as "tobedeleted".
  const status = given === '' ? 'active' : given === 'inactive' ? 'tobedeleted' : given;
  if (!ROSTER_STATUSES.includes(status)) return { sourcedId, dropped: `its status is not one of: ${ROSTER_STATUSES.join(', ')}` };

  const record = { sourcedId, status };
  for (const [field, spec] of Object.entries(ROSTER_FIELDS[listName])) {
    const value = raw[field];
    if (spec.kind === 'text') record[field] = clean(value);
    else if (spec.kind === 'email') record[field] = clean(value).toLowerCase();
    else if (spec.kind === 'date') {
      const day = clean(value);
      record[field] = DATE.test(day) ? day : '';
      if (day && !record[field]) notes.push(`${field} is not a date written YYYY-MM-DD and is read as not given`);
    } else if (spec.kind === 'boolean') {
      const said = value === true || value === 'true' ? true : value === false || value === 'false' ? false : null;
      record[field] = said === null ? spec.otherwise : said;
      if (said === null && clean(value)) notes.push(`${field} is neither true nor false and is read as ${spec.otherwise}`);
    } else if (spec.kind === 'word') {
      record[field] = clean(value);
      if (record[field] && !spec.values.includes(record[field]) && !isExtension(record[field])) notes.push(`${field} is not one of: ${spec.values.join(', ')}`);
    } else if (spec.kind === 'list') record[field] = Object.freeze((Array.isArray(value) ? value : []).map(clean).filter(Boolean));
    else if (spec.kind === 'refs') record[field] = Object.freeze((Array.isArray(value) ? value : []).map(refOf).filter(Boolean));
    else if (spec.kind === 'ref') {
      record[field] = refOf(value);
      if (spec.required && !record[field]) return { sourcedId, dropped: `it has no ${field}` };
    } else if (spec.kind === 'roles') {
      record[field] = Object.freeze((Array.isArray(value) ? value : []).filter(isRecord).map((entry) => {
        const role = clean(entry.role);
        if (role && !USER_ROLES.includes(role) && !isExtension(role)) notes.push('one of its roles is not one the standard lists');
        const roleType = ROLE_TYPES.includes(clean(entry.roleType)) ? clean(entry.roleType) : 'primary';
        return Object.freeze({ role, roleType, orgSourcedId: refOf(entry.orgSourcedId) });
      }).filter((entry) => entry.role));
    }
  }
  return { sourcedId, record: Object.freeze(record), notes };
};

/**
 * A snapshot from what a connector read, and everything in it that could not
 * be kept or is worth telling a person.
 *
 *   source   { system, format, version, name, modes }
 *            system   our own label for whoever issued the ids (outsideIds.mjs)
 *            format   how it arrived, in the connector's words ("oneroster-csv")
 *            modes    list -> absent | bulk | delta. Left out, a list that was
 *                     given is `bulk` and one that was not is `absent`.
 *   lists    orgs, academicSessions, courses, classes, users, enrollments:
 *            arrays of records in the standard's field names
 *
 * Returns { snapshot, problems }. A problem is { list, sourcedId, message,
 * dropped }: `dropped` records are NOT in the snapshot (no id, an id used
 * twice, a status nobody defined, an enrollment with no class or no person).
 * A snapshot with a dropped record is still usable, but nobody may conclude
 * from it that something is gone: the comparison is told through `problems`.
 */
export const buildRosterSnapshot = ({ source = {}, ...lists } = {}) => {
  if (!isOurLabel(source.system)) throw new RosterContractError('A roster snapshot says which system issued its ids: source.system is one of our own labels (lowercase letters, digits and hyphens).');
  Object.keys(lists).filter((name) => !ROSTER_LISTS.includes(name)).forEach((name) => { throw new RosterContractError(`"${name}" is not a list of a roster snapshot (${ROSTER_LISTS.join(', ')}).`); });

  const problems = [];
  const modes = {};
  const built = {};
  // Where each kept record came from (its row in a file, or its place in the list), for a problem found later.
  const placeOf = new Map();
  for (const name of ROSTER_LISTS) {
    const given = Array.isArray(lists[name]);
    const mode = source.modes?.[name] ?? (given ? 'bulk' : 'absent');
    if (!ROSTER_LIST_MODES.includes(mode)) throw new RosterContractError(`source.modes.${name} must be one of: ${ROSTER_LIST_MODES.join(', ')}.`);
    if (mode !== 'absent' && !given) throw new RosterContractError(`The ${name} list is said to be sent (${mode}) but was not given.`);
    modes[name] = mode;
    const seen = new Set();
    const kept = [];
    (mode === 'absent' ? [] : lists[name]).forEach((raw, index) => {
      const { sourcedId = '', record, dropped, notes = [] } = readRecord(name, raw);
      const where = { list: name, sourcedId, ...(isRecord(raw) && raw.row !== undefined ? { row: raw.row } : { index }) };
      if (dropped) { problems.push({ ...where, message: `Left out: ${dropped}.`, dropped: true }); return; }
      if (seen.has(sourcedId)) { problems.push({ ...where, message: `Left out: this record's sourcedId is used by more than one record of ${name}.`, dropped: true }); return; }
      seen.add(sourcedId);
      placeOf.set(record, where);
      notes.forEach((note) => problems.push({ ...where, message: `${note[0].toUpperCase()}${note.slice(1)}.`, dropped: false }));
      kept.push(record);
    });
    built[name] = Object.freeze(kept);
  }

  // A record that points at something a FULL list does not contain. (A list
  // sent as changes only, or not sent, may rightly lack what is pointed at.)
  // The ids of each list are gathered once: a district's roster is tens of thousands of enrollments.
  const idsOf = Object.fromEntries(ROSTER_LISTS.map((name) => [name, new Set(built[name].map((entry) => entry.sourcedId))]));
  for (const name of ROSTER_LISTS) {
    const pointers = Object.entries(ROSTER_FIELDS[name]).filter(([, spec]) => (spec.kind === 'ref' || spec.kind === 'refs') && modes[spec.target] === 'bulk');
    if (!pointers.length) continue;
    for (const record of built[name]) {
      for (const [field, spec] of pointers) {
        (spec.kind === 'ref' ? [record[field]] : record[field]).filter(Boolean).filter((id) => !idsOf[spec.target].has(id))
          .forEach(() => problems.push({ ...placeOf.get(record), message: `${field} names an id that is not in the roster's ${spec.target}.`, dropped: false }));
      }
    }
  }

  const snapshot = Object.freeze({
    contract: ROSTER_CONTRACT_VERSION,
    source: Object.freeze({
      system: source.system,
      format: clean(source.format),
      version: clean(source.version),
      name: clean(source.name),
      modes: Object.freeze(modes),
    }),
    ...built,
  });
  return { snapshot, problems: Object.freeze(problems.map((problem) => Object.freeze(problem))) };
};

/**
 * Our label for whoever issued a district's roster ids: the district's own
 * choice (`rostering.system`), or the connector's id. Two connectors that
 * deliver the same system's ids share a label, so changing how a roster
 * arrives keeps every link.
 */
export const rosterSystemOf = (section) => {
  const system = section?.system === undefined || section?.system === '' ? section?.source : section.system;
  if (!isOurLabel(system)) throw new RosterContractError('rostering.system must be one of our own labels (lowercase letters, digits and hyphens).');
  return system;
};

/** Whether a record counts on a day: its begin date has come and its end date, which the standard makes exclusive, has not. */
export const countsOn = (record, today) => (!record.beginDate || record.beginDate <= today) && (!record.endDate || today < record.endDate);
