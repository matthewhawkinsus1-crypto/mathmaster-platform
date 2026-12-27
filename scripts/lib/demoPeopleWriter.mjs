// THE DEMO PEOPLE WRITER (docs/plans/2026-12-17-demo-people-writer-design.md, with the audit's W1 to W8).
//
// It puts the demo district's training teachers, classes and spare made-up students in place, as the
// administrator's own functions would write them (setTeacherAccess, saveClass, createStudentAccount), each
// carrying the demo district. The administrator's functions cannot do it: each stamps the caller's district,
// the first one (KG15 (3)). This is the hand-writing both rehearsals do "as a rostering connector would",
// made into an operator tool.
//
// IT WRITES ONLY TO THE DEMO DISTRICT. Not a server function, not the seeder, not the roster import. It
// refuses everything outside:
//   - the one checked-in demo district id, whose record must carry `demo: true` (W1; no fallback);
//   - the made-up nine-digit id block (W7: the owner agrees it with the first district's id issuer first);
//   - the demo record's one email domain;
//   - a checkout whose switches keep the first district's jobs off the demo's records (W2);
//   - a project whose rules' flag is not enforced, with a fresh readiness report of the first district
//     saying so (guard 12: the F1 order).
// Nothing is overwritten and nobody is moved: every write is a create, every path is read again at
// --execute (W8). It deletes nothing, mints no sign-in and writes no credential, class code or work.
//
// The first run also writes the district's own seven settings (demoSettings.mjs): bells, marking periods, folders.
//
// People are added later with --add (demoPeopleAdding.mjs), numbered on from what is there; scripts/undo-demo-people.mjs
// takes back one such run while nobody has used it.
//
// The way back for the whole district is the existing tools': the end mark, export, purge-district-data (students, classes and staff
// records alike) and purge-district-accounts. Not purge-students: it refuses a district that is not in the
// program's own list. The demo record waits 0 days (districtRecordWriter.mjs), so this can be done the same day.
//
// Pure where it can be: the plan, the shapes and the guards below read nothing. The reads and the writes
// are in `gatherFacts` and `writePlan`, which take the Admin SDK's Firestore as `db`.

import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

import { classJoinFields, membershipFieldsFor, normalizeClassInput } from '../../functions/shared/classModel.mjs';
import { validateStudentNameInput } from '../../functions/shared/studentIdentity.mjs';
// The server's own rule for when two ids are one student (leading zeros: createStudentAccount's checks).
import { districtStudentIdVariants } from '../../functions/shared/studentDistrictId.mjs';
import { districtRecordProblems, profileOverridesFromRecord } from '../../functions/shared/districtRecord.mjs';
import { buildDistrictProfile, programDistrictIds } from '../../functions/shared/districtProfile.mjs';
import { DISTRICT_FIELD, JOB_WALKED_COLLECTIONS, jobWalksReadiness } from '../../functions/shared/districtTenancy.mjs';
import { DEMO_FIRST_NAMES, DEMO_LAST_NAMES } from './demoPeopleNames.mjs';
import { READINESS, READINESS_REPORT_KIND, RULES_FLAG_PATH } from './districtReadiness.mjs';
import { reportFactsReasons } from './districtRulesFlag.mjs';
import { DEMO_DISTRICT_ID, DISTRICT_RECORDS_COLLECTION, DISTRICT_SETTINGS_DOC, DISTRICT_SETTINGS_SUBCOLLECTION } from './districtRecordWriter.mjs';
import { addingProblems } from './demoPeopleAdding.mjs';
import { demoPeriodName, demoSettingsDocuments } from './demoSettings.mjs';
import { deploymentVouches } from './deploymentVouches.mjs';

/** The one district this tool writes to (W1). Made up; not in the program's own list. */
export { DEMO_DISTRICT_ID };

/** The made-up student ids: nine digits, in this block only (W7; the design, section 5, decision 2). */
export const DEMO_STUDENT_ID_RANGE = Object.freeze({ first: 900000000, last: 900009999 });

/** Sizes (guard 15; W3: at most 100 students a class keeps one class in one batch). */
export const DEMO_LIMITS = Object.freeze({ teachers: 10, classes: 10, studentsPerClass: 100, students: 200 });

/** The repository's own ceiling for one commit (functions/shared/studentAccountMerge.mjs MERGE_MAX_WRITES). */
export const BATCH_MAX_WRITES = 450;

/** A readiness report older than this is refused (as the flag tool refuses one). */
export const READINESS_MAX_AGE_MS = 30 * 60 * 1000;

export const TEACHER_COLLECTION = 'teacherDirectory';
export const CLASS_COLLECTION = 'classes';
export const ROSTER_COLLECTION = 'grades';
export const ALIAS_COLLECTION = 'studentAliases';
export const AUDIT_COLLECTION = 'adminAuditLog';

/** The plan's stand-in for the server's own time of the write: replaced by FieldValue.serverTimestamp() when written. */
export const SERVER_TIME = '__SERVER_TIME__';

export const TOOL_NAME = 'write-demo-people';
export const JOURNAL_FILE = 'demo-people-journal.json';
export const RECEIPT_FILE = 'demo-people-receipt.json';
export const PLAN_FILE = 'demo-people-plan.json';
export const INPUT_KIND = 'mathmaster-demo-people-input';

export class DemoPeopleRefused extends Error {
  constructor(problems) {
    super(`REFUSED. Nothing was written:\n  - ${problems.join('\n  - ')}`);
    this.name = 'DemoPeopleRefused';
    this.problems = problems;
  }
}

const isRecord = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const canonical = (value) => {
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`;
  if (isRecord(value)) return `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${canonical(value[key])}`).join(',')}}`;
  return JSON.stringify(value);
};
export const sha256 = (text) => createHash('sha256').update(text).digest('hex');

/** An email in the one form the staff directory keys it by: functions/lib/auth.js normalizeEmail's rule (a test holds them equal). */
export const normalizeEmail = (value) => {
  const cleaned = String(value ?? '').trim().toLowerCase();
  if (!cleaned || !cleaned.includes('@') || cleaned.includes('/') || cleaned.length > 320) return null;
  return cleaned;
};
const domainOf = (email) => email.slice(email.lastIndexOf('@') + 1);

/* ---- the shapes: each as its callable writes it (tests/integration/demoPeopleWriter/demoPeopleShapes.test.mjs pins them
   against the callables' own writes in the emulator) ---- */

/** teacherDirectory/{email}, as setTeacherAccess writes a new teacher (functions/accountsFunctions.js setTeacherAccess). */
export const teacherShape = (email, { at, by }) => ({ email, active: true, accessLevel: 'teacher', updatedAt: at, updatedBy: by });

/** classes/{id}, as saveClass writes a new class: normalizeClassInput's fields, then who and when. */
export const classShape = (input, { at, by }) => ({ ...normalizeClassInput(input), createdAt: at, createdBy: by, updatedAt: at, updatedBy: by });

/** grades/{id}, as createStudentAccount writes a new student placed in a class. */
export const rosterShape = ({ studentId, firstName, lastName, displayName, klass }, { at, by, byEmail }) => {
  const membership = membershipFieldsFor(klass);
  return {
    firstName, lastName, displayName,
    sisStudentId: studentId, sisStudentIdVerifiedAt: at, sisStudentIdVerifiedBy: byEmail,
    classId: membership.classId, ...classJoinFields({ previousClassId: null, nextClassId: membership.classId, at }), classPeriod: membership.classPeriod, status: 'active',
    assignedTeacherEmail: membership.assignedTeacherEmail,
    profile: {}, gradesByAssignment: {}, assignmentActivity: {}, dolGradesByAssignment: {}, classworkGradesByAssignment: {}, supportUsageByAssignment: {},
    createdAt: at, createdBy: by,
  };
};

/** studentAliases/{ID KEY}, as createStudentAccount writes it in the same batch as the row. */
export const aliasShape = (studentId, { at }) => ({ key: String(studentId).toUpperCase(), studentId, createdAt: at });

/** adminAuditLog/{id}, as writeAdminAudit writes one (functions/functionsCommon.js); the tool's name and plan inside `details` (W6). */
export const auditShape = ({ actorEmail, action, target, details }, { at }) => ({ actorUid: null, actorEmail, action, target, details, createdAt: at });

/* ---- the input ---- */

/**
 * The private input file, read: { input, problems }. One JSON object:
 *   { "kind": "mathmaster-demo-people-input", "district": "mathmaster-demo",
 *     "firstStudentId": "900000000",                       (optional: the block's first id)
 *     "teachers": ["teacher@demo.example.org", ...],
 *     "classes": [{ "name", "course", "courseLevel", "period", "teacher", "students": <count> }, ...] }
 * Student ids and names are made by the tool, never typed (the design, section 1).
 * With `add` (demoPeopleAdding.mjs) it holds only what is new; a class may also be { "addTo": "<class id>", "students":
 * <count> }, and firstStudentId is not taken: the ids go on from the last one used.
 */
export const readInput = (text, { add = false } = {}) => {
  let parsed;
  try {
    parsed = JSON.parse(String(text));
  } catch (error) {
    return { input: null, problems: [`The input is not JSON: ${error.message}`] };
  }
  const problems = [];
  if (!isRecord(parsed)) return { input: null, problems: ['The input must be one JSON object.'] };
  const known = ['kind', 'district', ...(add ? [] : ['firstStudentId']), 'teachers', 'classes'];
  Object.keys(parsed).filter((key) => !known.includes(key)).sort().forEach((key) => problems.push(`Unknown field "${key}": the input holds only ${known.join(', ')}.`));
  if (parsed.kind !== INPUT_KIND) problems.push(`kind must be "${INPUT_KIND}".`);
  if (typeof parsed.district !== 'string') problems.push('district is required, as text.');
  if (!Array.isArray(parsed.teachers)) problems.push('teachers must be a list of email addresses.');
  if (!Array.isArray(parsed.classes)) problems.push('classes must be a list.');
  if (problems.length) return { input: null, problems };
  const teachers = parsed.teachers.map((email) => normalizeEmail(email));
  parsed.teachers.forEach((email, index) => { if (!teachers[index]) problems.push(`teachers[${index}] is not an email address.`); });
  if (new Set(teachers).size !== teachers.length) problems.push('teachers must not repeat.');
  const classes = parsed.classes.map((entry, index) => {
    if (!isRecord(entry)) {
      problems.push(`classes[${index}] must be an object.`);
      return null;
    }
    if (add && entry.addTo !== undefined) {
      Object.keys(entry).filter((key) => !['addTo', 'students'].includes(key)).forEach((key) => problems.push(`classes[${index}] adds to a class that is there: it holds only addTo and students, not "${key}".`));
      if (typeof entry.addTo !== 'string' || !/^[\w-]+$/.test(entry.addTo)) problems.push(`classes[${index}].addTo must be a class id.`);
      if (!Number.isInteger(entry.students) || entry.students < 1) problems.push(`classes[${index}].students must be a whole number of students, at least 1.`);
      return { addTo: entry.addTo, students: entry.students };
    }
    const allowed = ['name', 'course', 'courseLevel', 'period', 'teacher', 'students'];
    Object.keys(entry).filter((key) => !allowed.includes(key)).forEach((key) => problems.push(`classes[${index}] has an unknown field "${key}".`));
    const teacher = normalizeEmail(entry.teacher);
    if (!teacher || !teachers.includes(teacher)) problems.push(`classes[${index}].teacher must be one of the teachers listed.`);
    if (!Number.isInteger(entry.students) || entry.students < 1) problems.push(`classes[${index}].students must be a whole number of students, at least 1.`);
    // The name every screen knows a period by; any other would be a class with no bell.
    const period = demoPeriodName(entry.period);
    if (!period) problems.push(`classes[${index}].period must be a period of the day, 1 to 8.`);
    let normalized = null;
    try {
      normalized = normalizeClassInput({ name: entry.name, course: entry.course, courseLevel: entry.courseLevel, period: period ?? undefined, teacherOfRecord: teacher ?? '' });
    } catch (error) {
      problems.push(`classes[${index}]: ${error.message}`);
    }
    return normalized && { ...normalized, students: entry.students };
  });
  const firstStudentId = parsed.firstStudentId === undefined ? String(DEMO_STUDENT_ID_RANGE.first) : parsed.firstStudentId;
  if (typeof firstStudentId !== 'string' || !/^\d{9}$/.test(firstStudentId)) problems.push('firstStudentId must be nine digits, as text.');
  return problems.length ? { input: null, problems } : { input: { district: parsed.district, firstStudentId, teachers, classes }, problems: [] };
};

/* ---- the plan ---- */

const nameFor = (serial) => ({ firstName: DEMO_FIRST_NAMES[(serial * 7) % DEMO_FIRST_NAMES.length], lastName: DEMO_LAST_NAMES[(serial * 3 + Math.floor(serial / DEMO_LAST_NAMES.length)) % DEMO_LAST_NAMES.length] });

/** The class ids the plan uses: fixed, from the district and the class's place in the input. */
export const demoClassId = (district, index) => `${district}-class-${index + 1}`;

/**
 * The plan: one batch per class (W3) and, in a first run, one after them for the settings; each its documents in a fixed order, and a fingerprint over the whole
 * (the project and the district in it). Pure. Throws DemoPeopleRefused for a plan that cannot be made
 * (a name the validator refuses, which the invented lists never are).
 *
 * `add` is what is already there (demoPeopleAdding.mjs readAddFacts): the class numbers, student ids and names go on
 * from it, a teacher already on staff is not written, and `addTo` adds students to a class that is there.
 */
export const buildPlan = ({ input, project, operatorEmail = null, add = null }) => {
  const at = SERVER_TIME;
  const by = null; // W6: the callables write the administrator's uid; the tool has none.
  const district = input.district;
  const seenTeachers = new Set(add ? Object.keys(add.teachers) : []);
  const firstStudentId = add ? add.lastStudent + 1 : Number(input.firstStudentId);
  // The names go on where the ids do, so the added students are not the first run's names again.
  const firstName = add ? firstStudentId - DEMO_STUDENT_ID_RANGE.first : 0;
  let serial = 0;
  let newClasses = add ? add.lastClass : 0;
  const batches = input.classes.map((entry, index) => {
    const there = entry.addTo ? add?.classes.find((klass) => klass.classId === entry.addTo) ?? { classId: entry.addTo } : null;
    const classId = there ? there.classId : demoClassId(district, newClasses);
    if (!there) newClasses += 1;
    const docs = [];
    const audit = [];
    if (!there && !seenTeachers.has(entry.teacherOfRecord)) {
      seenTeachers.add(entry.teacherOfRecord);
      docs.push({ path: `${TEACHER_COLLECTION}/${entry.teacherOfRecord}`, kind: 'teacher', data: { ...teacherShape(entry.teacherOfRecord, { at, by }), [DISTRICT_FIELD]: district } });
      audit.push({ action: 'teacher_access_granted', target: entry.teacherOfRecord, details: { existingAccount: false, hasSignedIn: false } });
    }
    const klassInput = { name: entry.name, course: entry.course, courseLevel: entry.courseLevel, period: entry.period, teacherOfRecord: entry.teacherOfRecord };
    const klass = there ?? classShape(klassInput, { at, by });
    if (!there) {
      docs.push({ path: `${CLASS_COLLECTION}/${classId}`, kind: 'class', data: { ...klass, [DISTRICT_FIELD]: district } });
      audit.push({ action: 'class_created', target: classId, details: { ...normalizeClassInput(klassInput), rostersUpdated: 0 } });
    }
    for (let count = 0; count < entry.students; count += 1) {
      const studentId = String(firstStudentId + serial);
      const named = validateStudentNameInput(nameFor(firstName + serial), { studentId, sisStudentId: studentId });
      serial += 1;
      if (!named.ok) throw new DemoPeopleRefused([`The made-up name for the student numbered ${serial} was refused by the name check: ${named.error}`]);
      const row = rosterShape({ studentId, firstName: named.firstName, lastName: named.lastName, displayName: named.displayName, klass: { classId, ...klass } }, { at, by, byEmail: operatorEmail });
      docs.push({ path: `${ROSTER_COLLECTION}/${studentId}`, kind: 'student', data: { ...row, [DISTRICT_FIELD]: district } });
      docs.push({ path: `${ALIAS_COLLECTION}/${studentId.toUpperCase()}`, kind: 'alias', data: { ...aliasShape(studentId, { at }), [DISTRICT_FIELD]: district } });
      audit.push({
        action: 'student_account_created',
        target: studentId,
        details: {
          classId, classPeriod: row.classPeriod, assignedTeacherEmail: row.assignedTeacherEmail,
          firstName: named.firstName, lastName: named.lastName, displayName: named.displayName,
        },
      });
    }
    return { index, classId, docs, audit };
  });
  // The district's own settings: a batch of its own, the last, with the first people only.
  if (!add) {
    const classes = input.classes.map((entry, index) => ({ classId: demoClassId(district, index), period: entry.period, course: entry.course, courseLevel: entry.courseLevel }));
    const docs = demoSettingsDocuments(district, classes).map((entry) => ({ path: entry.path, kind: 'setting', data: entry.data }));
    batches.push({ index: batches.length, classId: null, docs, audit: [{ action: 'school_settings_written', target: district, details: { settings: docs.length } }] });
  }
  // The fingerprint is over everything but the audit entries' own copy of it.
  const body = { tool: TOOL_NAME, project, district, operatorEmail, ...(add ? { add: { undone: add.undone } } : {}), batches: batches.map(({ classId, docs, audit }) => ({ classId, docs, audit })) };
  const fingerprint = sha256(canonical(body)).slice(0, 16);
  const withAudit = batches.map((batch) => ({
    ...batch,
    docs: [
      ...batch.docs,
      ...batch.audit.map((entry, number) => ({
        path: `${AUDIT_COLLECTION}/${TOOL_NAME}-${fingerprint}-${batch.index + 1}-${number + 1}`,
        kind: 'audit',
        data: { ...auditShape({ actorEmail: operatorEmail, action: entry.action, target: entry.target, details: { ...entry.details, tool: TOOL_NAME, plan: fingerprint } }, { at }), [DISTRICT_FIELD]: district },
      })),
    ],
  }));
  const studentIds = withAudit.flatMap((batch) => batch.docs.filter((doc) => doc.kind === 'student').map((doc) => doc.path.slice(ROSTER_COLLECTION.length + 1)));
  return {
    tool: TOOL_NAME, project, district, fingerprint, operatorEmail,
    teachers: add ? input.teachers : [...seenTeachers], studentIds,
    ...(add ? { add: { facts: add, problems: addingProblems({ input, facts: add, limits: DEMO_LIMITS }) } } : {}),
    batches: withAudit.map(({ index, classId, docs }) => ({ index, classId, docs })),
  };
};

/** The counts a dry run prints and a receipt keeps: no email, no id, no name (guard 14). */
export const planCounts = (plan) => {
  const docs = plan.batches.flatMap((batch) => batch.docs);
  const count = (kind) => docs.filter((doc) => doc.kind === kind).length;
  return { teachers: count('teacher'), classes: count('class'), students: count('student'), settings: count('setting'), aliases: count('alias'), auditEntries: count('audit'), batches: plan.batches.length, documents: docs.length };
};

/* ---- the guards (pure: each returns its problems as sentences) ---- */

/** Guards 9, 10 (the input's side), 15 and W1's id: what the plan itself must be. */
export const planProblems = (plan) => {
  const problems = [];
  if (plan.district !== DEMO_DISTRICT_ID) problems.push(`The district is "${plan.district}". This tool writes only to the demo district, "${DEMO_DISTRICT_ID}" (W1).`);
  if (plan.add) problems.push(...plan.add.problems);
  const counts = planCounts(plan);
  if (plan.teachers.length > DEMO_LIMITS.teachers) problems.push(`${plan.teachers.length} teachers: at most ${DEMO_LIMITS.teachers}.`);
  if (counts.classes > DEMO_LIMITS.classes) problems.push(`${counts.classes} classes: at most ${DEMO_LIMITS.classes}.`);
  if (counts.students > DEMO_LIMITS.students) problems.push(`${counts.students} students: at most ${DEMO_LIMITS.students}.`);
  for (const batch of plan.batches) {
    const students = batch.docs.filter((doc) => doc.kind === 'student').length;
    if (students > DEMO_LIMITS.studentsPerClass) problems.push(`Class ${batch.index + 1} has ${students} students: at most ${DEMO_LIMITS.studentsPerClass} a class (W3).`);
    if (batch.docs.length > BATCH_MAX_WRITES) problems.push(`Class ${batch.index + 1} is ${batch.docs.length} writes in one batch: at most ${BATCH_MAX_WRITES}.`);
  }
  const outside = plan.studentIds.filter((id) => !/^\d{9}$/.test(id) || Number(id) < DEMO_STUDENT_ID_RANGE.first || Number(id) > DEMO_STUDENT_ID_RANGE.last);
  if (outside.length) problems.push(`${outside.length} student id(s) fall outside the made-up block ${DEMO_STUDENT_ID_RANGE.first} to ${DEMO_STUDENT_ID_RANGE.last} (guard 9, W7).`);
  return problems;
};

/** Guard 8 (W1) and guard 10: the demo district's record, and its one email domain, held by no other district. */
export const recordProblems = ({ plan, records }) => {
  const problems = [];
  const own = records.find((entry) => entry.id === plan.district);
  if (programDistrictIds().includes(plan.district)) problems.push(`"${plan.district}" is in the program's own list of districts: a real district, never the demo (W1).`);
  if (!own?.record) return [...problems, `The demo district "${plan.district}" has no record: write it first (the page, step 18).`];
  const recordIssues = districtRecordProblems({ record: own.record, settings: own.settings });
  if (recordIssues.length) problems.push(`The demo district's record is not valid: ${recordIssues.join(' ')}`);
  if (own.record.status !== 'active') problems.push(`The demo district's record says "${own.record.status}", not "active".`);
  if (own.record.demo !== true) problems.push('The demo district\'s record does not carry demo: true. This tool writes only to a record marked as a demo district (W1); there is no fallback.');
  if (recordIssues.length) return problems;
  const domainsOf = (entry) => {
    try {
      return buildDistrictProfile(entry.id, profileOverridesFromRecord({ record: entry.record, settings: entry.settings })).identity.allowedEmailDomains ?? [];
    } catch {
      return [];
    }
  };
  const domains = domainsOf(own);
  if (domains.length !== 1) {
    problems.push(`The demo district's record names ${domains.length} email domains (identity.allowedEmailDomains): it must name exactly one (guard 10).`);
    return problems;
  }
  const [domain] = domains;
  const sharing = records.filter((entry) => entry.id !== own.id && entry.record && domainsOf(entry).includes(domain)).map((entry) => entry.id);
  if (sharing.length) problems.push(`The demo domain "${domain}" is also named by ${sharing.join(', ')}: it must be the demo district's alone (guard 10).`);
  const offDomain = plan.teachers.filter((email) => domainOf(email) !== domain);
  if (offDomain.length) problems.push(`${offDomain.length} teacher address(es) are not on the demo domain "${domain}" (guard 10).`);
  return problems;
};

/**
 * Guard 7 (W2): the switches of this checkout. claimRequired on, and the scheduled jobs' own rule
 * (jobWalksReadiness) answering ready for two active districts, with the browser's switch, the program's
 * districts without an active record, and the walked collections' counts from the first district's
 * readiness report (line 3).
 */
export const switchProblems = ({ switches, browserCarriesDistrict, withoutActiveRecord = [], unstamped = null }) => {
  const problems = [];
  if (switches.claimRequired !== true) problems.push('claimRequired is off in this checkout: a sign-in with no district could still be read as the first district\'s (W2).');
  const jobs = jobWalksReadiness({ switches: { ...switches, BROWSER_CARRIES_DISTRICT: browserCarriesDistrict === true }, activeDistricts: 2, unstamped, withoutActiveRecord });
  if (!jobs.ready) problems.push(...jobs.problems.map((problem) => `The scheduled jobs' rule for two districts says: ${problem} (W2)`));
  return problems;
};

/** The walked collections' counts of records without a district, as the readiness report's line 3 gives them (0 when READY). */
export const unstampedFromReport = (report) => {
  const counts = {};
  for (const entry of report?.lines ?? []) {
    if (entry.number !== 3 || !String(entry.topic).startsWith('backfill ')) continue;
    const collection = String(entry.topic).slice('backfill '.length);
    if (!JOB_WALKED_COLLECTIONS.includes(collection)) continue;
    const counted = /^(\d+) record/.exec(String(entry.why));
    counts[collection] = entry.status === READINESS.READY ? 0 : (counted ? Number(counted[1]) : 1);
  }
  return counts;
};

/**
 * Guard 12: the rules' flag enforced, read from the project, and a readiness report of the first district,
 * this project's, under 30 minutes old, its facts agreeing with its lines, with line 7 READY (made with
 * --expect enforced=true). Like the flag tool, this cannot see which rules are deployed.
 */
export const enforcementProblems = ({ flag, report, project, firstDistrict, now = new Date() }) => {
  const problems = [];
  if (!flag?.exists || flag.data?.enforced !== true) problems.push(`${RULES_FLAG_PATH} is not enforced: the two-district rules come before any of the demo district's people (the F1 order, guard 12).`);
  if (!report || report.kind !== READINESS_REPORT_KIND || !Array.isArray(report.lines)) return [...problems, '--readiness is not a readiness report: give the file `node scripts/district-readiness.mjs ... --expect enforced=true --json` wrote.'];
  if (report.project !== project) problems.push(`The readiness report is for the project "${report.project}", not "${project}".`);
  if (report.district !== firstDistrict) problems.push(`The readiness report is for "${report.district}", not the first district "${firstDistrict}".`);
  const checkedAt = new Date(report.checkedAt).getTime();
  if (!Number.isFinite(checkedAt)) problems.push('The readiness report says no time it was made.');
  else if (now.getTime() - checkedAt > READINESS_MAX_AGE_MS) problems.push(`The readiness report was made at ${report.checkedAt}, more than 30 minutes ago: run it again.`);
  else if (checkedAt - now.getTime() > 60 * 1000) problems.push(`The readiness report says it was made at ${report.checkedAt}, in the future.`);
  problems.push(...reportFactsReasons(report));
  const line7 = report.lines.filter((entry) => entry.number === 7);
  if (line7.length !== 1 || line7[0].status !== READINESS.READY || !/expected true/.test(String(line7[0].why))) {
    problems.push('The readiness report\'s line 7 is not READY for the flag enforced: make it with --expect enforced=true.');
  }
  return problems;
};

/**
 * Guard 16, the deployment (the first audit's change A on DP). Guard 7 judges the switches of THIS checkout, and
 * the scheduled jobs that walk the demo's records run the DEPLOYED code. So at --execute against a live project,
 * this checkout must be exactly the commit the deployed functions run, from a clean tree, and clean itself: the
 * purge tool's own check (scripts/lib/deploymentVouches.mjs). A dry run, and the emulators, have no deployment to
 * ask: nothing is asked. `checkout` is what readCheckout read.
 */
export const deploymentProblems = async ({ execute, backend, project, checkout, fetchImpl = globalThis.fetch }) => {
  if (!execute || backend !== 'live') return [];
  const vouched = await deploymentVouches({ project, ...checkout, fetchImpl });
  return vouched.vouches ? [] : [`${vouched.problem} Guard 7 judges this checkout's switches, so this checkout must be what the deployed functions run (guard 16).`];
};

/** Guards 9 and 11: nothing the plan writes is there, no teacher has a staff record anywhere, no id is taken. */
export const existenceProblems = ({ plan, existing, sisHolders = [], accountHolders = [] }) => {
  const problems = [];
  const there = plan.batches.flatMap((batch) => batch.docs).filter((doc) => existing.has(doc.path));
  const byKind = (kind) => there.filter((doc) => doc.kind === kind).length;
  if (byKind('teacher')) problems.push(`${byKind('teacher')} teacher(s) already have a staff record, in some district: one account belongs to one district, and nothing moves it (guard 11).`);
  if (byKind('class')) problems.push(`${byKind('class')} class id(s) are taken (guard 11).`);
  if (byKind('setting')) problems.push(`${byKind('setting')} of the demo district's own settings are already there: a first run has been made, or someone saved one. People are added with --add.`);
  if (byKind('student') || byKind('alias')) problems.push(`${Math.max(byKind('student'), byKind('alias'))} student id(s) are already on the roster or held as an alias (guard 9).`);
  if (byKind('audit')) problems.push(`${byKind('audit')} of this plan's audit entries are already written: this plan has run. A rerun is refused; --resume finishes a run that was cut off.`);
  if (sisHolders.length) problems.push(`${sisHolders.length} student id(s) are already some student's district id (sisStudentId), in some written form (guard 9).`);
  if (accountHolders.length) problems.push(`${accountHolders.length} student id(s) are already some student's account id or alias written with other leading zeros, which the server reads as the same student (guard 9).`);
  return problems;
};

/* ---- reading and writing ---- */

/** Everything the guards read, from the project. */
export const gatherFacts = async ({ db, plan }) => {
  const recordRefs = await db.collection(DISTRICT_RECORDS_COLLECTION).listDocuments();
  const records = await Promise.all(recordRefs.map(async (ref) => {
    const [record, settings] = await Promise.all([ref.get(), ref.collection(DISTRICT_SETTINGS_SUBCOLLECTION).doc(DISTRICT_SETTINGS_DOC).get()]);
    return { id: ref.id, record: record.exists ? record.data() : null, settings: settings.exists ? settings.data() : null };
  }));
  const flagSnapshot = await db.doc(RULES_FLAG_PATH).get();
  const flag = { exists: flagSnapshot.exists, data: flagSnapshot.exists ? flagSnapshot.data() : null };
  const paths = plan.batches.flatMap((batch) => batch.docs.map((doc) => doc.path));
  const snapshots = paths.length ? await db.getAll(...paths.map((where) => db.doc(where))) : [];
  const existing = new Map(snapshots.filter((snapshot) => snapshot.exists).map((snapshot) => [snapshot.ref.path, snapshot.data()]));
  // Guard 9, by the server's own rule: an id is one student however many leading zeros it was written with
  // (districtStudentIdVariants, as createStudentAccount asks). Every written form of each planned id, as a district
  // id (sisStudentId) and as an account id or alias (the document's key).
  const sisHolders = [];
  for (const studentId of plan.studentIds) {
    // eslint-disable-next-line no-await-in-loop
    const found = await db.collection(ROSTER_COLLECTION).where('sisStudentId', 'in', districtStudentIdVariants(studentId)).select().get();
    // A row the plan itself writes is guard 11's (or the journal's, on --resume), not another student's id.
    sisHolders.push(...found.docs.map((doc) => doc.id).filter((id) => !plan.studentIds.includes(id)));
  }
  const otherForms = plan.studentIds.flatMap((studentId) => districtStudentIdVariants(studentId).filter((form) => form !== studentId)
    .flatMap((form) => [`${ROSTER_COLLECTION}/${form}`, `${ALIAS_COLLECTION}/${form.toUpperCase()}`]));
  const accountHolders = [];
  for (let start = 0; start < otherForms.length; start += 300) {
    // eslint-disable-next-line no-await-in-loop
    const found = await db.getAll(...otherForms.slice(start, start + 300).map((where) => db.doc(where)));
    accountHolders.push(...found.filter((snapshot) => snapshot.exists).map((snapshot) => snapshot.ref.path));
  }
  return { records, flag, existing, sisHolders: [...new Set(sisHolders)], accountHolders };
};

/** Every problem, all at once. `facts` from gatherFacts; the checkout's switches and the readiness report handed in. */
export const allProblems = ({ plan, facts, switches, browserCarriesDistrict, report, project, firstDistrict, now = new Date() }) => {
  const withoutActiveRecord = programDistrictIds().filter((id) => {
    const entry = facts.records.find((candidate) => candidate.id === id);
    return !(entry?.record?.status === 'active' && !districtRecordProblems({ record: entry.record, settings: entry.settings }).length);
  });
  return [
    ...planProblems(plan),
    ...recordProblems({ plan, records: facts.records }),
    ...switchProblems({ switches, browserCarriesDistrict, withoutActiveRecord, unstamped: unstampedFromReport(report) }),
    ...enforcementProblems({ flag: facts.flag, report, project, firstDistrict, now }),
    ...existenceProblems({ plan, existing: facts.existing, sisHolders: facts.sisHolders, accountHolders: facts.accountHolders ?? [] }),
  ];
};

/** A stored document equal to the planned one: every field the same, the server's times present as times. */
export const sameAsPlanned = (stored, planned) => {
  if (!isRecord(stored)) return false;
  const keys = new Set([...Object.keys(stored), ...Object.keys(planned)]);
  for (const key of keys) {
    if (planned[key] === SERVER_TIME) {
      if (typeof stored[key]?.toDate !== 'function') return false;
    } else if (isRecord(planned[key]) && isRecord(stored[key])) {
      if (!sameAsPlanned(stored[key], planned[key])) return false;
    } else if (canonical(stored[key]) !== canonical(planned[key])) return false;
  }
  return true;
};

const withServerTime = (value, serverTime) => {
  if (value === SERVER_TIME) return serverTime;
  if (Array.isArray(value)) return value.map((entry) => withServerTime(entry, serverTime));
  if (isRecord(value)) return Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, withServerTime(entry, serverTime)]));
  return value;
};

export const writeJson = (file, value) => {
  const temporary = `${file}.${process.pid}.tmp`;
  fs.writeFileSync(temporary, `${JSON.stringify(value, null, 2)}\n`, { mode: 0o600 });
  fs.renameSync(temporary, file);
};

/** The log entry undo-demo-people.mjs writes when it takes a batch of `plan` back. */
export const undoEntryPath = (plan, index) => `${AUDIT_COLLECTION}/undo-demo-people-${plan.fingerprint}-${index + 1}`;

/** The receipt: counts and facts, naming nobody (guard 14). */
export const receiptOf = ({ plan, journal, outcome, operator, tool }) => ({
  kind: 'mathmaster-demo-people-receipt',
  tool,
  project: plan.project,
  district: plan.district,
  plan: plan.fingerprint,
  // The block by its name, not its numbers: its first number is the first student's id.
  idBlock: 'DEMO_STUDENT_ID_RANGE (scripts/lib/demoPeopleWriter.mjs)',
  counts: planCounts(plan),
  batchesWritten: journal.committed.length,
  resumed: journal.resumed === true,
  startedAt: journal.startedAt,
  finishedAt: journal.finishedAt ?? null,
  outcome,
  operatorName: operator,
  note: 'The rules deployed cannot be seen by this tool: it read the rules\' flag only. '
    + 'The audit entries it wrote name the demo teachers\' addresses and the made-up students, and the first district\'s administrator\'s audit screen (listAdminAuditLog) has no district filter yet: that administrator sees them until it gains one. '
    + (plan.add ? 'To take back these people alone, while nobody has used them: undo-demo-people.mjs. ' : '')
    + 'Its way back: the end mark, export and purge-district-data for the students, classes and staff records, then purge-district-accounts for the sign-in accounts.',
});

/** Why a cut-off run must not be finished: it was taken back, in whole or in part, or what it had written is gone. */
const takenBackSince = async ({ db, plan, journal }) => {
  const undone = await db.getAll(...plan.batches.map((batch) => db.doc(undoEntryPath(plan, batch.index))));
  if (undone.some((snapshot) => snapshot.exists)) return ['That run has been taken back (undo-demo-people.mjs), in whole or in part: --resume would write half of it. Run --add again, from its dry run.'];
  const committed = plan.batches.filter((batch) => journal.committed.includes(batch.index)).flatMap((batch) => batch.docs);
  const stored = committed.length ? await db.getAll(...committed.map((doc) => db.doc(doc.path))) : [];
  const missing = stored.filter((snapshot) => !snapshot.exists).length;
  return missing ? [`${missing} of the ${committed.length} records that run had written are no longer there: --resume would write half of it. Nothing more was written.`] : [];
};

/**
 * Writes the plan, one batch per class, journaled. A batch already journaled is skipped. A batch whose
 * documents are all there and equal to the plan (a crash between its commit and its journal line) is
 * recorded; one that is partly there, or differs, refuses. Every write is a create.
 */
export const writePlan = async ({ db, plan, outDir, serverTime, resume = false, operator, tool, now = () => new Date() }) => {
  const journalFile = path.join(outDir, JOURNAL_FILE);
  let journal;
  const planText = `${JSON.stringify(plan, null, 2)}\n`;
  if (resume) {
    journal = JSON.parse(fs.readFileSync(journalFile, 'utf8'));
    if (journal.plan !== plan.fingerprint || journal.project !== plan.project) throw new DemoPeopleRefused(['The journal in --out is for another plan or project: --resume finishes the same run only.']);
    const gone = await takenBackSince({ db, plan, journal });
    if (gone.length) throw new DemoPeopleRefused(gone);
    journal.resumed = true;
  } else {
    journal = { kind: 'mathmaster-demo-people-journal', plan: plan.fingerprint, project: plan.project, district: plan.district, startedAt: now().toISOString(), committed: [], ...(plan.add ? { add: plan.add.facts, planFile: sha256(planText) } : {}) };
  }
  writeJson(journalFile, journal);
  // undo-demo-people.mjs takes back exactly what this file lists, and only as it is written here (planFile above).
  if (plan.add) fs.writeFileSync(path.join(outDir, PLAN_FILE), planText, { mode: 0o600 });
  for (const batch of plan.batches) {
    if (journal.committed.includes(batch.index)) continue;
    // eslint-disable-next-line no-await-in-loop
    const snapshots = await db.getAll(...batch.docs.map((doc) => db.doc(doc.path)));
    const present = snapshots.filter((snapshot) => snapshot.exists);
    if (present.length === batch.docs.length && batch.docs.every((doc, at) => sameAsPlanned(snapshots[at].data(), doc.data))) {
      journal.committed.push(batch.index);
      writeJson(journalFile, journal);
      continue;
    }
    if (present.length) throw new DemoPeopleRefused([`${batch.classId === null ? 'The settings' : `Class ${batch.index + 1}'s documents`} are partly there, or differ from the plan (${present.length} of ${batch.docs.length}): something else wrote them. Nothing more was written.`]);
    const write = db.batch();
    for (const doc of batch.docs) write.create(db.doc(doc.path), withServerTime(doc.data, serverTime));
    // eslint-disable-next-line no-await-in-loop
    await write.commit();
    journal.committed.push(batch.index);
    writeJson(journalFile, journal);
  }
  journal.finishedAt = now().toISOString();
  writeJson(journalFile, journal);
  const receipt = receiptOf({ plan, journal, outcome: 'written', operator, tool });
  writeJson(path.join(outDir, RECEIPT_FILE), receipt);
  return receipt;
};

/**
 * The whole run, as the command line and the emulator suite both make it: read the facts, refuse on any
 * problem (every one at once, nothing written), then, with `execute`, write. On `resume` the plan's own
 * documents are expected to be partly there, so guard 11 is left to the journal and writePlan's own check.
 */
export const runDemoPeople = async ({
  db, plan, report, switches, browserCarriesDistrict, firstDistrict, execute = false, resume = false, outDir, serverTime, operator, tool, now = () => new Date(),
}) => {
  const facts = await gatherFacts({ db, plan });
  const refusals = allProblems({ plan, facts: resume ? { ...facts, existing: new Map() } : facts, switches, browserCarriesDistrict, report, project: plan.project, firstDistrict, now: now() });
  if (refusals.length) throw new DemoPeopleRefused(refusals);
  if (!execute) return { written: false };
  return { written: true, receipt: await writePlan({ db, plan, outDir, serverTime, resume, operator, tool, now }) };
};
