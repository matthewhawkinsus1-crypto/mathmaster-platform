/*
 * WHAT THE ADMINISTRATOR'S SCREENS CALL, FOR THE DEMO SCHOOL'S ADMINISTRATOR
 * (`&demo=1&as=administrator`, demoDistrict.js). fakeFunctions.js adds these
 * on that page only.
 *
 * Each is the deployed callable's answer over the in-memory school: the same
 * checks in the same words, the same fields written, the same line in the
 * audit log (functions/accountsFunctions.js names each), with the server's own
 * shared rules where it has them (functions/shared/classModel.mjs,
 * studentIdentity.mjs, assignmentPrivacy.mjs). So a change made on a call shows on the
 * next screen, and opening the address again puts the school back.
 *
 * Left out, and said so: nothing signs anyone in or out, a student's stored
 * evidence is not moved between teachers, no AI provider is asked, and what would
 * change the shared question bank is refused.
 */
import { deleteField, harnessStore, Timestamp } from './fakeFirestore.js';
import { DEMO_ADMINISTRATOR } from './demoDistrict.js';
import {
  ACCOUNT_STATUS, CLASS_STATUS, UNASSIGNED_PERIOD, classMoveFields, membershipFieldsFor, normalizeClassInput, planPeriodMigration,
} from '../../../functions/shared/classModel.mjs';
import { validateStudentNameInput } from '../../../functions/shared/studentIdentity.mjs';
import {
  ASSIGNMENT_READ_SCOPE_FLAG, PLATFORM_FLAGS_COLLECTION, STUDENT_GET_SCOPED_FIELD, STUDENT_LIST_SCOPED_FIELD,
} from '../../../functions/shared/assignmentPrivacy.mjs';

const refusal = (code, message) => Object.assign(new Error(message), { code: `functions/${code}` });
const documents = (collection) => harnessStore.paths(`${collection}/`).filter((path) => path.split('/').length === 2)
  .map((path) => ({ id: path.split('/')[1], ...harnessStore.get(path) }));
const text = (value, limit = 200) => String(value ?? '').trim().slice(0, limit);
const emailOf = (value) => {
  const email = text(value).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw refusal('invalid-argument', 'A valid email address is required.');
  return email;
};
const iso = (value) => (value?.toDate ? value.toDate().toISOString() : value || null);

let audits = 0;
const audit = (action, target, details = {}) => {
  audits += 1;
  harnessStore.set(`adminAuditLog/now-${Date.now()}-${audits}`, { action, target, details, actorEmail: DEMO_ADMINISTRATOR.email, actorUid: DEMO_ADMINISTRATOR.uid, createdAt: Timestamp.now() });
};
const studentRecord = (raw) => {
  const studentId = text(raw, 180);
  const record = studentId && !studentId.includes('/') ? harnessStore.get(`grades/${studentId}`) : null;
  if (!record) throw refusal('not-found', 'That student account is not present in MathMaster.');
  return { studentId, record };
};
const classRecord = (raw) => {
  const classId = text(raw, 120);
  const record = classId ? harnessStore.get(`classes/${classId}`) : null;
  if (!record) throw refusal('not-found', 'That class no longer exists.');
  return { classId, ...record };
};
const activeTeacher = (email) => email === DEMO_ADMINISTRATOR.email || (Boolean(harnessStore.get(`teacherDirectory/${email}`)) && harnessStore.get(`teacherDirectory/${email}`).active !== false);
const membersOf = (classId) => documents('grades').filter((student) => student.classId === classId);

export const administratorHandlers = {
  // ------------------------------------------------------------------ classes
  saveClass: (input = {}) => {
    const existing = text(input.classId, 120) ? classRecord(input.classId) : null;
    let record;
    try {
      record = normalizeClassInput(input, { existing });
    } catch (error) {
      throw refusal('invalid-argument', error.message);
    }
    if (record.teacherOfRecord && !activeTeacher(record.teacherOfRecord)) throw refusal('failed-precondition', `${record.teacherOfRecord} is not an active MathMaster teacher. Add them under Teachers first.`);
    const classId = existing?.classId || `c-new-${Date.now()}`;
    harnessStore.set(`classes/${classId}`, { ...harnessStore.get(`classes/${classId}`), ...record, updatedAt: Timestamp.now() });
    let rostersUpdated = 0;
    if (existing && (existing.period !== record.period || (existing.teacherOfRecord || null) !== record.teacherOfRecord)) {
      membersOf(classId).forEach(({ id }) => { harnessStore.update(`grades/${id}`, { classPeriod: record.period, assignedTeacherEmail: record.teacherOfRecord }); rostersUpdated += 1; });
    }
    audit(existing ? 'class_updated' : 'class_created', classId, { ...record, rostersUpdated });
    return { classId, ...record, rostersUpdated };
  },
  migrateClassesFromPeriods: ({ dryRun } = {}) => {
    const plan = planPeriodMigration({
      students: documents('grades').filter(({ id }) => id !== 'test_connection'),
      classes: documents('classes').map(({ id, ...data }) => ({ classId: id, ...data })),
      courseProfiles: harnessStore.get('settings/courseProfiles')?.profiles || {},
    });
    if (dryRun !== true) {
      plan.classesToCreate.forEach((record) => harnessStore.set(`classes/${record.classId}`, record));
      plan.studentUpdates.forEach(({ studentId, fields }) => harnessStore.update(`grades/${studentId}`, fields));
      audit('classes_migrated_from_periods', 'classes', plan.report);
    }
    return { dryRun: dryRun === true, ...plan.report };
  },
  // The made-up school's records all carry their teacher, so there is nothing to give one to.
  backfillRecordAuthorization: ({ dryRun } = {}) => {
    const students = documents('grades').filter(({ id }) => id !== 'test_connection');
    const studentsWithNoTeacher = students.filter((student) => student.status !== ACCOUNT_STATUS.DISABLED && !harnessStore.get(`classes/${student.classId}`)?.teacherOfRecord).map(({ id }) => id);
    const report = { dryRun: dryRun === true, studentsScanned: students.length, recordsScanned: harnessStore.paths('grades/').filter((path) => path.split('/').length === 4).length, recordsUpdated: 0, studentsWithNoTeacher, readyForScopedChildRules: studentsWithNoTeacher.length === 0 };
    if (dryRun !== true) audit('record_authorization_backfilled', 'children', report);
    return report;
  },
  migrateAssignmentPrivacy: ({ dryRun } = {}) => {
    const report = {
      dryRun: dryRun !== false, assignmentsScanned: documents('assignments').length, assignmentsWithDetails: 0, extensionsMinimized: 0, extensionsAlreadyMinimal: 0,
      grantRecordsCreated: 0, failures: [], studentListScoped: harnessStore.get(`${PLATFORM_FLAGS_COLLECTION}/${ASSIGNMENT_READ_SCOPE_FLAG}`)?.[STUDENT_LIST_SCOPED_FIELD] === true, sharedDocumentsClean: true,
    };
    if (dryRun === false) audit('assignment_privacy_migrated', 'assignments', report);
    return report;
  },
  setAssignmentReadScope: ({ studentListScoped, studentGetScoped } = {}) => {
    const path = `${PLATFORM_FLAGS_COLLECTION}/${ASSIGNMENT_READ_SCOPE_FLAG}`;
    const stored = harnessStore.get(path) || {};
    const now = { studentListScoped: stored[STUDENT_LIST_SCOPED_FIELD] === true, studentGetScoped: stored[STUDENT_GET_SCOPED_FIELD] === true };
    const wantsList = typeof studentListScoped === 'boolean';
    const wantsGet = typeof studentGetScoped === 'boolean';
    if (!wantsList && !wantsGet) return { ...now, changed: false };
    const next = { studentListScoped: wantsList ? studentListScoped : now.studentListScoped, studentGetScoped: wantsGet ? studentGetScoped : now.studentGetScoped };
    if (next.studentGetScoped && !next.studentListScoped) {
      throw refusal('failed-precondition', wantsGet && studentGetScoped
        ? 'Turn on class-scoped assignment lists first: limiting who opens an assignment protects nothing while every assignment can still be listed.'
        : 'Turn off class-scoped opening of an assignment first: it protects nothing once every assignment can be listed again.');
    }
    harnessStore.set(path, { ...stored, [STUDENT_LIST_SCOPED_FIELD]: next.studentListScoped, [STUDENT_GET_SCOPED_FIELD]: next.studentGetScoped });
    if (wantsList) audit(next.studentListScoped ? 'assignment_read_scope_enforced' : 'assignment_read_scope_relaxed', ASSIGNMENT_READ_SCOPE_FLAG, { studentListScoped: next.studentListScoped });
    if (wantsGet) audit(next.studentGetScoped ? 'assignment_get_scope_enforced' : 'assignment_get_scope_relaxed', ASSIGNMENT_READ_SCOPE_FLAG, { studentGetScoped: next.studentGetScoped });
    return { ...next, changed: true };
  },

  // ----------------------------------------------------------------- students
  setStudentClass: ({ studentId: raw, classId } = {}) => {
    const { studentId, record } = studentRecord(raw);
    const next = text(classId, 120) ? classRecord(classId) : null;
    if (next?.status === CLASS_STATUS.ARCHIVED) throw refusal('failed-precondition', 'That class is archived. Restore it first, or choose an active class.');
    harnessStore.update(`grades/${studentId}`, { ...membershipFieldsFor(next), ...classMoveFields({ previous: record, periodClassId: null, nextClass: next, at: Timestamp.now() }) });
    audit(next ? 'student_class_assigned' : 'student_removed_from_class', studentId, { fromClassId: record.classId || null, toClassId: next?.classId || null });
    return { studentId, classId: next?.classId || null, classPeriod: next?.period || UNASSIGNED_PERIOD, assignedTeacherEmail: next?.teacherOfRecord || null, reauthorized: {} };
  },
  setStudentAccountStatus: ({ studentId: raw, active } = {}) => {
    const { studentId } = studentRecord(raw);
    const status = active === false ? ACCOUNT_STATUS.DISABLED : ACCOUNT_STATUS.ACTIVE;
    harnessStore.update(`grades/${studentId}`, { status });
    audit(active === false ? 'student_account_deactivated' : 'student_account_reactivated', studentId);
    return { studentId, status, sessionsRevoked: 0, accountsNotChanged: [] };
  },
  createStudentAccount: ({ studentId: raw, firstName, lastName, classId } = {}) => {
    const studentId = text(raw, 40);
    if (!/^\d{1,20}$/.test(studentId)) throw refusal('invalid-argument', 'New student accounts must use the district SIS student ID (digits only).');
    const name = validateStudentNameInput({ firstName, lastName }, { studentId, sisStudentId: studentId });
    if (!name.ok) throw refusal('invalid-argument', name.error);
    const inClass = classRecord(classId);
    if (inClass.status === CLASS_STATUS.ARCHIVED) throw refusal('failed-precondition', 'That class is archived. Choose an active class for a new student.');
    if (!inClass.teacherOfRecord) throw refusal('failed-precondition', 'That class has no teacher of record. Assign a teacher to the class first.');
    if (documents('grades').some((student) => student.id === studentId || student.sisStudentId === studentId)) {
      throw refusal('already-exists', 'That student ID already exists in MathMaster. Refresh the account list before creating it again.');
    }
    const { displayName } = name;
    harnessStore.set(`grades/${studentId}`, { firstName: name.firstName, lastName: name.lastName, displayName, sisStudentId: studentId, ...membershipFieldsFor(inClass), status: 'active', profile: {}, gradesByAssignment: {}, assignmentActivity: {} });
    audit('student_account_created', studentId, { classId: inClass.classId });
    return { studentId, displayName, classId: inClass.classId, classPeriod: inClass.period, assignedTeacherEmail: inClass.teacherOfRecord };
  },
  resetStudentPasscode: ({ studentId: raw } = {}) => {
    const { studentId } = studentRecord(raw);
    harnessStore.set(`studentCredentials/${studentId}`, { studentIdKey: studentId, resetRequired: true });
    return { studentIdKey: studentId, resetRequired: true };
  },
  unlinkStudentAccount: ({ studentId: raw } = {}) => {
    const { studentId } = studentRecord(raw);
    const links = documents('studentDirectory').filter((entry) => entry.studentId === studentId);
    links.forEach(({ id }) => harnessStore.remove(`studentDirectory/${id}`));
    harnessStore.update(`grades/${studentId}`, { linkedEmail: deleteField() });
    return { studentId, unlinked: links.length };
  },
  issueClassJoinCode: ({ classId: raw } = {}) => {
    const { classId, name, period, status } = classRecord(raw);
    if (status === CLASS_STATUS.ARCHIVED) throw refusal('failed-precondition', 'Archived classes cannot issue join codes.');
    documents('classJoinCodes').filter((entry) => entry.classId === classId).forEach(({ id }) => harnessStore.update(`classJoinCodes/${id}`, { active: false }));
    const letters = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
    const code = Array.from({ length: 6 }, () => letters[Math.floor(Math.random() * letters.length)]).join('');
    harnessStore.set(`classJoinCodes/${code}`, { code, classId, className: name || null, classPeriod: period || 'Unassigned', active: true });
    return { code, classId, className: name || null, classPeriod: period || 'Unassigned' };
  },

  // ----------------------------------------------------------------- teachers
  setTeacherAccess: ({ email: raw, active } = {}) => {
    const email = emailOf(raw);
    if (email === DEMO_ADMINISTRATOR.email) throw refusal('failed-precondition', 'The root administrator cannot be revoked or changed from the teacher access list.');
    const stored = harnessStore.get(`teacherDirectory/${email}`);
    harnessStore.set(`teacherDirectory/${email}`, { ...stored, email, active: active !== false, accessLevel: 'teacher' });
    audit(active === false ? 'teacher_access_revoked' : 'teacher_access_granted', email, { existingAccount: Boolean(stored), hasSignedIn: Boolean(stored?.uid) });
    return { email, active: active !== false };
  },
  setAssignmentRepairerAccess: ({ email: raw, enabled } = {}) => {
    const email = emailOf(raw);
    const stored = harnessStore.get(`teacherDirectory/${email}`);
    if (!stored || stored.active === false) throw refusal('failed-precondition', 'Assignment Repairer access can only be changed for an active teacher.');
    harnessStore.update(`teacherDirectory/${email}`, { assignmentRepairer: enabled === true });
    audit(enabled === true ? 'assignment_repairer_granted' : 'assignment_repairer_revoked', email, { hasSignedIn: Boolean(stored.uid) });
    return { email, assignmentRepairer: enabled === true, tokenRefreshRequired: Boolean(stored.uid) };
  },
  listAdminAuditLog: ({ limit } = {}) => ({
    events: documents('adminAuditLog')
      .map(({ id, actorEmail, action, target, details, createdAt }) => ({ id, actorEmail: actorEmail || null, action: action || 'administrative_action', target: target || null, details: details || {}, createdAt: iso(createdAt) }))
      .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
      .slice(0, Math.max(1, Math.min(100, Number(limit) || 40))),
  }),

  // ------------------------------------------------------- content and service
  rebuildPathCoverage: () => ({ indexes: Object.fromEntries(documents('pathCoverage').map(({ id, ...index }) => [id, index])) }),
  removeTestQuestionsFromPathBank: () => ({ found: 0, removable: 0, onlyHere: [], removed: 0 }),
  // No provider is asked, so it says that and claims no result.
  assignmentAiSelfTest: () => ({
    ok: false, stage: 'demo', requestedModel: null, message: 'This is the demonstration school. It is not connected to an AI provider, so there is nothing to check here.',
  }),
};

/** A teacher's row in listSignInAccess, as the server writes it (its administrator first, then by address). */
export const administratorTeacherRows = () => documents('teacherDirectory').map((entry) => ({
  email: entry.id, active: entry.active !== false, assignmentRepairer: entry.assignmentRepairer === true,
  accessLevel: entry.id === DEMO_ADMINISTRATOR.email ? 'rootAdmin' : 'teacher', hasSignedIn: Boolean(entry.uid), lastSignInAt: iso(entry.lastSignInAt),
})).sort((a, b) => (a.accessLevel === 'rootAdmin' ? -1 : b.accessLevel === 'rootAdmin' ? 1 : a.email.localeCompare(b.email)));
