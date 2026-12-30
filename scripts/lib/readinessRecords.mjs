// THE RECORDS BEHIND READINESS LINES 12, 19 AND 22, BY KIND. READS ONLY.
//
// The readiness report (scripts/lib/districtReadiness.mjs) says how many; this says of what kind, and, of each kind,
// whether a clean-up can put it right by itself or a person must look. Two tools use it:
//   scripts/count-readiness-records.mjs      prints the counts
//   scripts/clean-up-readiness-records.mjs   prints, and only when told to twice, makes the changes
//
//   12  student records in no class, or whose class was deleted
//   19  student records whose teacher is not their class's teacher of record
//   22  assignments in no class
//
// WHAT IS COUNTED IS WHAT THE REPORT COUNTS (tests/integration/districtReadiness/readinessRecords.test.mjs holds the
// two equal). A KIND IS PUT RIGHT ONLY WHERE THE PLATFORM'S OWN RULE GIVES ONE ANSWER:
//   12  a student with no class and a period that exactly one active class has is already shown in that class on
//       every screen (functions/shared/classModel.mjs studentsInClass): the clean-up writes that class down. A
//       deleted class is never replaced by a guess (planPeriodMigration says why), and a student taken out of their
//       class is left out.
//   19  "a student is in a class, and the class sets their teacher" (accountsFunctions.js): the class's teacher is
//       copied onto the record, as saveClass does.
//   22  the district is written only with proof: a teacher the assignment names is this district's, or it was made
//       before any other district had a record, when the program's one district was the only one there was.
// Everything else is counted for a person and never changed. Nothing here deletes anything.
//
// NO NAME, EMAIL OR FIELD VALUE leaves this module in a count.

import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';

import { assignmentClassIds, assignmentTeachers } from '../../functions/shared/assignmentAnchors.mjs';
import { ACCOUNT_STATUS, CLASS_STATUS, UNASSIGNED_PERIOD } from '../../functions/shared/classModel.mjs';
import { isConnectionProbe } from '../../functions/shared/connectionProbe.js';
import { programDistrictIds } from '../../functions/shared/districtProfile.mjs';
import { DISTRICT_FIELD } from '../../functions/shared/districtScope.mjs';
import { classIdsOfStudent, teachersOfClass, teachersOfStudent } from '../../functions/shared/rosterMembership.mjs';

const { districtRecordsFor } = createRequire(import.meta.url)('../../functions/lib/districtRecords.js');

/** `cure: true`: the clean-up can put this kind right. Otherwise a person must look, or nothing is needed (`fine`). */
const kind = (words, { cure = false, fine = false } = {}) => Object.freeze({ words, cure, fine });

export const READINESS_LINES = Object.freeze({
  12: Object.freeze({
    topic: 'student records in no class',
    collection: 'grades',
    fields: Object.freeze(['classId', 'assignedTeacherEmail']),
    kinds: Object.freeze({
      'one-class-of-their-period': kind('no class is written, but their period has exactly one active class, where every screen already shows them', { cure: true }),
      'class-deleted': kind('their class no longer exists'),
      'no-class-no-period': kind('in no class and no period (taken out of their class, or never put in one)'),
      'period-with-no-class': kind('in a period that has no active class'),
      'period-with-several-classes': kind('in a period that several active classes have'),
      'class-has-no-teacher': kind('their period has one active class, but it has no teacher of record'),
      'class-or-teacher-not-this-districts': kind('their period has one active class, but it, or its teacher, is not known to be this district\'s'),
      'names-a-different-teacher': kind('their period has one active class, but their record names a different teacher'),
      'names-another-district': kind('the record names another district'),
      'combined-account': kind('an account that was combined into another one'),
      'sign-in-off': kind('an account whose sign-in is turned off'),
      'odd-value': kind('a field holds something that is not text'),
    }),
  }),
  19: Object.freeze({
    topic: 'student records not naming their class\'s teacher',
    collection: 'grades',
    fields: Object.freeze(['assignedTeacherEmail']),
    kinds: Object.freeze({
      'names-no-teacher': kind('the record names no teacher, and the class has one', { cure: true }),
      'names-a-different-teacher': kind('the record names a teacher other than the class\'s', { cure: true }),
      'class-has-no-teacher': kind('the class has no teacher of record'),
      'teacher-not-this-districts': kind('the class\'s teacher is not known to be this district\'s, or the record names another district\'s teacher'),
      'names-another-district': kind('the record names another district'),
      'odd-value': kind('a field holds something that is not text'),
    }),
  }),
  22: Object.freeze({
    topic: 'assignments in no class',
    collection: 'assignments',
    fields: Object.freeze([DISTRICT_FIELD]),
    kinds: Object.freeze({
      'names-this-districts-teacher': kind('no district is written, and a teacher the assignment names is this district\'s', { cure: true }),
      'made-before-any-other-district': kind('no district is written, no teacher is named, and it was made before any other district had a record', { cure: true }),
      'names-another-districts-teacher': kind('no district is written, and a teacher the assignment names is another district\'s'),
      'nothing-proves-it': kind('no district is written, and nothing proves whose it is'),
      'carries-this-district': kind('carries this district already: nothing to change', { fine: true }),
      'carries-another-district': kind('carries another district: nothing to change here', { fine: true }),
      'odd-value': kind('the district holds something that is not text'),
    }),
  }),
});
export const LINE_NUMBERS = Object.freeze(Object.keys(READINESS_LINES));
export const curableKinds = (line) => Object.entries(READINESS_LINES[line].kinds).filter(([, entry]) => entry.cure).map(([name]) => name);

const none = (value) => value === undefined || value === null || value === '';
const isTextOrNone = (value) => none(value) || typeof value === 'string';
const same = (a, b) => (a === undefined ? b === undefined : JSON.stringify(a) === JSON.stringify(b));
const answer = (kindName, set = null, from = null) => ({ kind: kindName, set, from });

/** Whether `email` has a staff record naming the typed district, another one, or neither ('this' | 'another' | null). */
const staffSide = (email, { district, staff }) => {
  const named = staff.get(String(email).trim().toLowerCase());
  if (typeof named !== 'string' || named === '') return null;
  return named === district ? 'this' : 'another';
};

/** Line 12: the kind of one student record, and what would be written; null when the line does not count it. Pure. */
export const judgeStudentInNoClass = (data, context) => {
  const { classes, district } = context;
  const [classId] = classIdsOfStudent(data);
  if (classId && classes.has(classId)) return null;
  const own = data[DISTRICT_FIELD];
  if (![data.classId, data.classPeriod, data.assignedTeacherEmail, own].every((value) => isTextOrNone(value) || typeof value === 'number')) return answer('odd-value');
  if (!none(own) && own !== district) return answer('names-another-district');
  if (data.mergedInto) return answer('combined-account');
  if (data.status === ACCOUNT_STATUS.DISABLED) return answer('sign-in-off');
  if (classId) return answer('class-deleted');
  const period = data.classPeriod;
  if (none(period) || period === UNASSIGNED_PERIOD) return answer('no-class-no-period');
  // Every district's classes are looked at unless the record says it is this district's: "Period 3" alone is not proof.
  const ofPeriod = [...classes].filter(([, record]) => record.status !== CLASS_STATUS.ARCHIVED && record.period === period
    && (none(own) || none(record[DISTRICT_FIELD]) || record[DISTRICT_FIELD] === district));
  if (!ofPeriod.length) return answer('period-with-no-class');
  if (ofPeriod.length > 1) return answer('period-with-several-classes');
  const [[id, record]] = ofPeriod;
  const teacher = teachersOfClass(record)[0]?.email;
  if (!teacher) return answer('class-has-no-teacher');
  if (record[DISTRICT_FIELD] !== district || staffSide(teacher, context) !== 'this') return answer('class-or-teacher-not-this-districts');
  const named = teachersOfStudent(data)[0]?.email;
  if (named && named !== teacher) return answer('names-a-different-teacher');
  return answer('one-class-of-their-period', { classId: id, ...(named ? {} : { assignedTeacherEmail: teacher }) }, id);
};

/** Line 19: the same, for a record in a class (functions/lib/districtRequest.js rowTeacherRefusal's comparison). Pure. */
export const judgeStudentsTeacher = (data, context) => {
  const { classes, district } = context;
  const [classId] = classIdsOfStudent(data);
  const record = classId ? classes.get(classId) : null;
  if (!record) return null;
  const ofClass = record[DISTRICT_FIELD];
  if (typeof ofClass === 'string' && ofClass !== '' && ofClass !== district) return null; // that district's own report counts it
  const teacher = teachersOfClass(record)[0]?.email;
  const named = teachersOfStudent(data)[0]?.email;
  if (teacher && teacher === named) return null;
  if (!isTextOrNone(data.assignedTeacherEmail) || !isTextOrNone(data[DISTRICT_FIELD])) return answer('odd-value');
  if (!none(data[DISTRICT_FIELD]) && data[DISTRICT_FIELD] !== district) return answer('names-another-district');
  if (!teacher) return answer('class-has-no-teacher');
  if (ofClass !== district || staffSide(teacher, context) !== 'this' || (named && staffSide(named, context) === 'another')) return answer('teacher-not-this-districts');
  return answer(named ? 'names-a-different-teacher' : 'names-no-teacher', { assignedTeacherEmail: teacher }, classId);
};

/** Line 22: the same, for an assignment. `createdAtMs` is when the database made the record. Pure. */
export const judgeAssignmentInNoClass = (data, context, createdAtMs = NaN) => {
  const { district, accountEmails, otherDistrictSinceMs, onlyProgramDistrict } = context;
  if (assignmentClassIds(data).length) return null;
  const own = data[DISTRICT_FIELD];
  if (!isTextOrNone(own)) return answer('odd-value');
  if (!none(own)) return answer(own === district ? 'carries-this-district' : 'carries-another-district');
  const sides = assignmentTeachers(data).map((person) => {
    const email = person.kind === 'staff' ? person.value : accountEmails.get(person.value);
    return email ? staffSide(email, context) : null;
  });
  if (sides.includes('another')) return answer('names-another-districts-teacher');
  if (sides.includes('this')) return answer('names-this-districts-teacher', { [DISTRICT_FIELD]: district });
  // An unlabelled record is the program's one district's only from the time it was the only one.
  if (onlyProgramDistrict === district && createdAtMs < otherDistrictSinceMs) return answer('made-before-any-other-district', { [DISTRICT_FIELD]: district });
  return answer('nothing-proves-it');
};

export const JUDGES = Object.freeze({ 12: judgeStudentInNoClass, 19: judgeStudentsTeacher, 22: judgeAssignmentInNoClass });

/** Why these tools may not work for `district`: only one with a sound, active record. '' when they may. */
export const districtProblem = async (db, district) => {
  const reader = districtRecordsFor(db, { ttlMs: 0 });
  if (!(await reader.readDistrictRecord(district))) return `There is no record for the district "${district}". Check how it is written.`;
  const { allowed, reason } = await reader.districtAllowsSignIn(district);
  return allowed ? '' : `The district "${district}" is not active: ${reason ?? 'its record does not say so'}`;
};

const mapOf = async (db, collection, fields, valueOf) => new Map((await db.collection(collection).select(...fields).get()).docs.map((doc) => [doc.id, valueOf(doc.data())]));

const emailsOfAccounts = async (auth, uids) => {
  const found = new Map();
  for (let start = 0; start < uids.length; start += 100) {
    // eslint-disable-next-line no-await-in-loop
    const { users } = await auth.getUsers(uids.slice(start, start + 100).map((uid) => ({ uid })));
    users.filter((user) => !user.disabled && user.email).forEach((user) => found.set(user.uid, user.email));
  }
  return found;
};

const FIELDS_READ = Object.freeze({
  grades: ['classId', 'classPeriod', 'assignedTeacherEmail', 'status', 'mergedInto', DISTRICT_FIELD],
  assignments: ['assignedClassIds', 'ownerEmail', 'teacherEmail', 'archivedBy', 'unpublishedBy', 'lifecycleHistory', 'recoveryContent.history', DISTRICT_FIELD],
});

/**
 * READS ONLY: every record a line counts, judged. Answers { line, district, scanned, found: [{ path, kind, set, from,
 * before }], context }. `before` is what the fields to be written hold now ({ absent: true } or { value }).
 */
export const readReadinessRecords = async ({ db, auth, line, district }) => {
  const { collection } = READINESS_LINES[line];
  const docs = (await db.collection(collection).select(...FIELDS_READ[collection]).get()).docs;
  const context = { district, staff: await mapOf(db, 'teacherDirectory', [DISTRICT_FIELD], (data) => data[DISTRICT_FIELD]) };
  if (collection === 'grades') {
    context.classes = await mapOf(db, 'classes', ['period', 'status', 'teacherOfRecord', DISTRICT_FIELD], (data) => data);
  } else {
    const uids = docs.filter((doc) => !assignmentClassIds(doc.data()).length).flatMap((doc) => assignmentTeachers(doc.data())).filter((person) => person.kind === 'account').map((person) => person.value);
    context.accountEmails = await emailsOfAccounts(auth, [...new Set(uids)]);
    const others = (await db.collection('districts').get()).docs.filter((doc) => doc.id !== district);
    context.otherDistrictSinceMs = Math.min(...others.map((doc) => doc.createTime.toMillis()));
    context.onlyProgramDistrict = programDistrictIds().length === 1 ? programDistrictIds()[0] : null;
  }
  const found = [];
  for (const doc of docs) {
    if (isConnectionProbe(collection, doc.id)) continue;
    const data = doc.data();
    const judged = JUDGES[line](data, context, doc.createTime.toMillis());
    if (judged) found.push({ path: doc.ref.path, ...judged, before: fieldsBefore(data, judged.set) });
  }
  found.sort((a, b) => (a.path < b.path ? -1 : 1));
  return { line: String(line), district, scanned: docs.filter((doc) => !isConnectionProbe(collection, doc.id)).length, found, context };
};

/** What the fields `set` would write hold now. */
export const fieldsBefore = (data, set) => (set
  ? Object.fromEntries(Object.keys(set).map((name) => [name, data[name] === undefined ? { absent: true } : { value: data[name] }]))
  : null);

/** Whether a record's fields hold exactly `wanted` ({ name: { absent } | { value } }). */
export const fieldsHold = (data, wanted) => Object.entries(wanted).every(([name, entry]) => same(data[name], entry.absent ? undefined : entry.value));

/** The changes a clean-up of these kinds would make, and the code that names exactly those, in this project. */
export const planChanges = (read, { project, kinds }) => {
  const changes = read.found.filter((entry) => entry.set && kinds.includes(entry.kind));
  const code = createHash('sha256').update(JSON.stringify([project, read.line, read.district, [...kinds].sort(), changes.map(({ path, kind: name, set, before }) => [path, name, set, before])])).digest('hex').slice(0, 16);
  return { changes, code };
};

/** Counts by kind, in the table's order: { counts, total, curable, person, fine }. */
export const countByKind = (read) => {
  const table = READINESS_LINES[read.line].kinds;
  const counts = Object.fromEntries(Object.keys(table).map((name) => [name, 0]));
  read.found.forEach((entry) => { counts[entry.kind] += 1; });
  const sum = (test) => Object.entries(table).filter(([, entry]) => test(entry)).reduce((total, [name]) => total + counts[name], 0);
  return { counts, total: read.found.length, curable: sum((entry) => entry.cure), fine: sum((entry) => entry.fine), person: sum((entry) => !entry.cure && !entry.fine) };
};

/** The lines a count prints: numbers and kinds only. */
export const countText = (read) => {
  const { topic, kinds, collection } = READINESS_LINES[read.line];
  const { counts, total, curable, person, fine } = countByKind(read);
  const group = (heading, test) => {
    const rows = Object.entries(kinds).filter(([name, entry]) => test(entry) && counts[name]);
    return rows.length ? [`  ${heading}`, ...rows.map(([name, entry]) => `    ${String(counts[name]).padStart(6)}  ${name}: ${entry.words}`)] : [];
  };
  return [
    `LINE ${read.line}, ${topic}: ${total} of ${read.scanned} ${collection === 'grades' ? 'student records' : 'assignments'}.`,
    ...group('The clean-up can put these right:', (entry) => entry.cure),
    ...group('A person must look at these; the clean-up never changes them:', (entry) => !entry.cure && !entry.fine),
    ...group('Nothing to change:', (entry) => entry.fine),
    `  TOTALS: clean-up ${curable}, a person ${person}, nothing to change ${fine}.`,
  ].join('\n');
};
