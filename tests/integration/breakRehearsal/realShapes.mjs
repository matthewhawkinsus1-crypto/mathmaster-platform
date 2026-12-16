// RECORDS AS THE APP WRITES THEM, for the two rehearsals (this one and tests/integration/twoDistrictRehearsal).
//
// A rehearsal that seeds a record the app could never write can pass for a reason production does not have: the
// K2 outage (every published assignment's triggers refused with requestDistrictFromAccount on) passed both
// rehearsals because their assignments named a teacher, which no publish does. So every record a rehearsal seeds
// is built here, one of two ways:
//   - by the writer's own code: the teacher's publish (src/app/teacher/workspaceAssignmentActions.js, run as
//     written through tests/platform/helpers/teacherAssignmentActions.mjs, Firebase replaced by a recorder), the
//     answer-key shadow's plan, the class model's normaliser and membership fields, the PIN hash, the reward
//     catalog's, CCMR plan's, override's and family contact's builders, the Path bank's compiler;
//   - or, where the writer is a callable with its literal inline (a roster row, a class's save stamps, a staff
//     record, a Google link, a PIN credential), as a copy of that literal, named here with the writer's file. Each
//     such copy is pinned by one of the two rehearsals against the callable's own output in the emulator
//     (`shapeOf` below), so a writer that changes its fields turns the rehearsal red.
// The two copies the two-district rehearsal uses for its kept records (disciplineIncident, familyMessage) are pinned there
// against what recordDisciplineIncident and queueFamilyMessages wrote in the emulator (section 6).
// Times: a Date stands where the writer puts the server's time.
// Two limits of these pins: `shapeOf` compares top-level field names only, never values or their types; and the fall's
// evidence-event check is one way (every field of the fall's is one the grading writes, not the reverse).

import { createHash } from 'node:crypto';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

import { membershipFieldsFor, normalizeClassInput } from '../../../functions/shared/classModel.mjs';
import { buildCatalogDocument, validateCatalogInput } from '../../../functions/shared/classRewardCatalog.mjs';
import { normalizeOutreachSettings } from '../../../functions/shared/familyOutreach.mjs';
import { parentContactForFamilyMessage } from '../../../functions/shared/familyMessages.mjs';
import { buildCcmrPlanRecord } from '../../../functions/shared/ccmrPlan.mjs';
import { buildStudentOverrideRecord, overrideAuthorizationContext } from '../../../functions/shared/studentAssignmentOverrides.mjs';
import { buildAttemptSignalRecord } from '../../../src/platform/signals/attemptSignalFacts.js';
import { startTeacherActions } from '../../platform/helpers/teacherAssignmentActions.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../..');
const requireFunctions = createRequire(path.join(repo, 'functions', 'package.json'));
const { planAssignmentKeys } = requireFunctions('./lib/assignmentKeyShadow.js');
const authLib = requireFunctions('./lib/auth.js');
const { compilePathRecordForStorage } = requireFunctions('./lib/pathFirestoreShape.js');
const { newIncidentFormState } = requireFunctions('./lib/disciplineFormBatch.js');

/** The top-level field names of a record, sorted, without the district field and without `id`: what a pin compares. */
export const shapeOf = (record, districtField = 'district') => Object.keys(record || {}).filter((key) => key !== districtField && key !== 'id').sort();

/* ---- assignments: the teacher's publish, run as written ----------------------------------------------- */

let actions = null;
/** Stop the publish's module server (call once, in the suite's after()). */
export const closeShapes = async () => { await actions?.close(); actions = null; };

/**
 * A typed-answer question as a teacher authors one (enterAnswer): Preflight compiles it to a `literal` question
 * with its own id (q_section-1_1_<n>) and keeps `answer`.
 */
export const typedQuestion = (prompt, answer, standard = 'A.5A') => ({ standard, prompt, studentActions: ['enterAnswer'], type: 'literal', solveFor: 'x', answer: String(answer) });

/**
 * assignments/{id}, as the teacher's publish writes it for `classes` (each { classId, period, name, course,
 * courseLevel, status, teacherOfRecord }), from a lesson of typed-answer `questions` in one classwork section:
 * the import, Preflight and the confirmed publish of workspaceAssignmentActions.js, with the teacher `teacherEmail`
 * signed in. One record per class group, as the publish makes one; this returns the first. The publish names no
 * teacher on it: no teacherEmail, no ownerEmail.
 */
export const publishedAssignment = async ({ title, courseId = 'algebra1', classes, questions, teacherEmail, teacherUid = 'teacher-uid' }) => {
  if (actions) await closeShapes();
  actions = await startTeacherActions({ classes });
  // The browser's district helpers (src/firebase.js hangs them on db when the browser carries the district, as this
  // process may): here they add nothing, so the record is the publish's own; a rehearsal's browser write adds the
  // caller's district as the browser does.
  Object.assign(actions.recording.db, { callerDistrictReady: async () => {}, withCallerDistrict: (record) => record, callerDistrictField: () => ({}) });
  const lesson = { schemaVersion: 5, assignment: { title, courseId }, sections: [{ role: 'classwork', questions }] };
  const pasted = await actions.paste(lesson);
  if (!pasted.ok) throw new Error(`the lesson "${title}" did not import: ${(pasted.errors || []).join('; ')}`);
  const review = actions.state.preflight;
  const before = actions.recording.created.length;
  actions.state.toasts = [];
  await actions.actions({ user: { uid: teacherUid, email: teacherEmail } }).confirmAssignmentPreflight({
    draft: { ...review.initialDraft, assignedClassIds: classes.map((entry) => entry.classId) },
    assignmentV5: review.assignmentV5,
  });
  const errors = actions.state.toasts.filter((toast) => toast.startsWith('error'));
  if (errors.length) throw new Error(`the publish of "${title}" was refused: ${errors.join('; ')}`);
  const written = actions.recording.created.slice(before).filter((write) => write.path === 'assignments');
  if (!written.length) throw new Error(`the publish of "${title}" wrote no assignment`);
  return structuredClone(written[0].data);
};

/**
 * A typed-answer question in a field, as a teacher authors one (multipleResponses with one typed response):
 * Preflight compiles it to a `multiAnswer` question whose field carries the key, which the server regrades.
 */
export const typedFieldQuestion = (prompt, answer, standard = 'A.5A') => ({ standard, prompt, studentActions: ['multipleResponses'], responses: [{ id: 'x', label: 'x =', answer: String(answer) }] });
/** What the browser sends for a field question's answer (src/platform/preflight/questionGenerationPreflight.js's shape). */
export const fieldsResponse = (value, id = 'x') => ({ kind: 'fields', type: 'multiAnswer', value: '', fields: [{ id, value: String(value), isComplete: true }] });
/** What the browser sends for a typed (literal) answer. */
export const literalResponse = (value) => ({ kind: 'scalar', type: 'literal', value: String(value), fields: [] });

/** The published questions of an assignment, in order: what a student's submission names. */
export const questionsOf = (assignment) => (assignment.sections || []).flatMap((section) => section.questions || []);

/** assignmentKeys/{id}, as the shadow trigger writes it for `assignment` (functions/lib/assignmentKeyShadow.js planAssignmentKeys). */
export const assignmentKeysFor = async (assignment, at) => {
  const plan = await planAssignmentKeys({ assignment, existing: null });
  if (plan.action !== 'write') throw new Error(`the key shadow would not write a key for this assignment (${plan.outcome})`);
  return { ...plan.document, updatedAt: at };
};

/* ---- classes, roster rows, staff and student sign-in records: copies of the callables' literals --------- */

/** classes/{id}, as saveClass creates one (functions/accountsFunctions.js saveClass; the fields by classModel's normalizeClassInput). */
export const classRecord = (input, { at, by }) => ({ ...normalizeClassInput(input), createdAt: at, createdBy: by, updatedAt: at, updatedBy: by });

/**
 * grades/{studentId}, as createStudentAccount creates a roster row placed in a class (functions/accountsFunctions.js
 * createStudentAccount; class, period and teacher by classModel's membershipFieldsFor). `klass` is the class record
 * with its id as `classId`.
 */
export const rosterRow = ({ studentId, firstName, lastName, klass }, { at, by, byEmail }) => {
  const membership = membershipFieldsFor(klass);
  return {
    firstName, lastName, displayName: `${firstName} ${lastName}`.trim(),
    sisStudentId: studentId, sisStudentIdVerifiedAt: at, sisStudentIdVerifiedBy: byEmail,
    classId: membership.classId, classJoinedAt: at, classPeriod: membership.classPeriod, status: 'active',
    assignedTeacherEmail: membership.assignedTeacherEmail,
    profile: {}, gradesByAssignment: {}, assignmentActivity: {}, dolGradesByAssignment: {}, classworkGradesByAssignment: {}, supportUsageByAssignment: {},
    createdAt: at, createdBy: by,
  };
};

/** teacherDirectory/{email}, as setTeacherAccess writes it when an administrator adds a teacher (functions/accountsFunctions.js setTeacherAccess). */
export const teacherRecord = (email, { at, by, active = true }) => ({ email: String(email).toLowerCase(), active, accessLevel: 'teacher', updatedAt: at, updatedBy: by });

/** studentDirectory/{email}, as linkGoogleAccount writes it (functions/classroomFunctions.js linkGoogleAccount). */
export const studentDirectoryRecord = ({ email, studentId, uid }, at) => ({ email: String(email).toLowerCase(), studentId, linkedAt: at, uid });

/** studentCredentials/{STUDENT ID}, as studentSignIn writes a student's first PIN (functions/accountsFunctions.js studentSignIn; the hash by auth.js hashPasscode). */
export const credentialRecord = (studentId, pin, at, extra = {}) => ({
  studentIdKey: String(studentId).toUpperCase(), ...authLib.hashPasscode(pin), resetRequired: false, updatedAt: at, createdAt: at, ...extra,
});

/* ---- the rest, by the writers' own builders -------------------------------------------------------------- */

/** grades/{id}/attemptSignals/{id}, as the browser's attempt-signal store writes one (src/platform/signals/attemptSignalFacts.js buildAttemptSignalRecord; the store adds recordedAt). */
export const attemptSignal = ({ studentId, assignmentId, questionIndex = 0, kind = 'hardFirstTry', attemptNumber = 1 }, at) => {
  const record = buildAttemptSignalRecord({ studentId, assignmentId, questionIndex, activityRole: 'classwork', fact: { kind, attemptNumber } });
  if (!record) throw new Error('the attempt-signal builder refused the signal');
  return { ...record, recordedAt: at };
};

/** classRewardCatalogs/{classId}, as the catalog save writes one (functions/shared/classRewardCatalog.mjs validateCatalogInput + buildCatalogDocument). */
export const rewardCatalog = ({ classId, items, teacherEmail, previous = null }, at) => {
  const valid = validateCatalogInput({ classId, items });
  return buildCatalogDocument({ classId: valid.classId, items: valid.items, previous, teacherEmail, at: at.toISOString() });
};

/** familyOutreachSettings/{teacherEmail}, as the outreach settings save writes them (functions/shared/familyOutreach.mjs normalizeOutreachSettings; the store adds updatedAtMs). */
export const outreachSettings = (input, at) => ({ ...normalizeOutreachSettings(input), updatedAtMs: at.getTime() });

/** pathQuestionBank/{id}, as the bank's seed import stores an item (functions/mathPathFunctions.js processPathSeedImport, by pathFirestoreShape.js compilePathRecordForStorage). */
export const pathBankRecord = (item, at, by = 'rehearsal-operator') => {
  const compiled = compilePathRecordForStorage({ ...item, active: item.active ?? true });
  if (!compiled.ok) throw new Error(`the Path bank compiler refused ${item.id}: ${JSON.stringify(compiled.errors).slice(0, 300)}`);
  const { id: _id, ...document } = compiled.document;
  return { ...document, seededAt: at, seededBy: by };
};

/**
 * classroomCourseMappings/{id}, as saveClassroomCourseMapping writes one (functions/classroomFunctions.js; its id is
 * classroomMappingDocumentId's, which the module does not export: the same hash, copied).
 */
export const classroomMappingId = (teacherUid, courseId) => createHash('sha256').update(`${teacherUid}|${courseId}`).digest('hex').slice(0, 32);
export const classroomMapping = ({ teacherUid, teacherEmail, courseId, courseName, courseSection = '', klass }, at) => ({
  mappingId: classroomMappingId(teacherUid, courseId), teacherUid, teacherEmail: teacherEmail || null, courseId: String(courseId),
  courseName: courseName || String(courseId), courseSection, classId: String(klass.classId), className: klass.name || null, classPeriod: klass.period || null, updatedAt: at,
});

/**
 * studentAssignmentOverrides/{id}, as the server's override store writes one for a student's class
 * (functions/shared/studentAssignmentOverrides.mjs overrideAuthorizationContext + buildStudentOverrideRecord; the
 * store adds updatedAt).
 */
export const studentOverride = ({ studentId, assignmentId, klass, override = {} }, at) => ({
  ...buildStudentOverrideRecord({ studentId, assignmentId, override, authorization: overrideAuthorizationContext({ studentId, classRecord: klass }) }),
  updatedAt: at,
});

/** studentCcmrPlans/{studentId}, as setMyCcmrPlan writes a student's plan (functions/shared/ccmrPlan.mjs buildCcmrPlanRecord). */
export const ccmrPlan = ({ studentId, klass, goals = [] }, at) => buildCcmrPlanRecord({
  studentId, plan: { goals, testDate: null, testFramework: null }, classRecord: klass, now: at.getTime(),
}).record;

/**
 * disciplineIncidents/{classId}_{tapId}, as recordDisciplineIncident writes a teacher's tap (functions/disciplineFunctions.js;
 * its literal copied; the form state by disciplineFormBatch.js newIncidentFormState, for a district with no form).
 */
export const disciplineIncident = ({ klass, studentId, tapId, teacherUid, type = 'tardy', detail = '' }, at) => ({
  id: `${klass.classId}_${tapId}`,
  record: {
    classId: klass.classId, classPeriod: klass.period, classLabel: klass.name || klass.period, studentId, type, detail,
    occurredAtMs: at.getTime(), occurredAt: at, dateKey: at.toISOString().slice(0, 10), teacherOfRecord: klass.teacherOfRecord,
    recordedByEmail: klass.teacherOfRecord, recordedByUid: teacherUid, source: 'teacher', form: newIncidentFormState(null),
  },
});

/**
 * familyMessages/{id}, as queueFamilyMessages queues a student's discipline message (functions/lib/familyMessageOutbox.js;
 * its literal copied, the draft's words made up).
 */
export const familyMessage = ({ klass, studentId, studentName, incidentIds, messageKey }, at) => ({
  schemaVersion: 1, messageKey, sequence: 1, teacherOfRecord: klass.teacherOfRecord, classId: klass.classId, classLabel: klass.name,
  classPeriod: String(klass.period || '').slice(0, 40), studentId, studentName, sisStudentId: studentId, dateKey: at.toISOString().slice(0, 10),
  incidentIds, subject: 'A note from math class', body: 'A made-up message about today.', contactCategory: 'behavior', mode: 'test', state: 'queued',
  reason: null, attempt: null, unknownFromLease: false, queuedAtMs: at.getTime(), queuedByEmail: klass.teacherOfRecord,
  history: [{ state: 'queued', atMs: at.getTime(), by: klass.teacherOfRecord }],
});

/** parentContactLogs/{id}, as the outbox logs a sent family message (functions/shared/familyMessages.mjs parentContactForFamilyMessage; the outbox adds createdAtServer). */
export const parentContactForMessage = (message, at) => ({ ...parentContactForFamilyMessage(message, { sentAtMs: at.getTime(), nowMs: at.getTime() }), createdAtServer: at });
