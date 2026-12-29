// Who is allowed to do what, as a pure function of the verified token.
//
// These predicates are the ones the callables enforce. They live here, apart
// from the Functions runtime, so the negative cases can be tested directly:
// it is not enough to prove an administrator can create a student, it has to be
// proven that a teacher cannot, that a student cannot, and that neither can get
// there by asserting a claim the browser made up.
//
// EVERY CLAIM READ HERE IS SERVER-VERIFIED. `request.auth.token` is decoded
// from a Firebase ID token whose signature the SDK checked; nothing a client
// puts in a request body reaches these functions. That is the whole reason the
// role lives in a custom claim rather than in a Firestore document the client
// could race, or a field in the payload.

import identity from './rolePolicyIdentity.cjs';

export const ROLE = Object.freeze({ STUDENT: 'student', TEACHER: 'teacher' });

/**
 * Whether this is the address of the one account that may administer the
 * platform. The identity is declared once, in rolePolicyIdentity.cjs, as a
 * fingerprint. The browser does not load this module: it goes by the server's
 * answer at sign-in (src/auth/administrator.js).
 */
export const isRootAdminEmail = (value) => identity.isRootAdminEmail(value);

/** Signed in at all. */
export const isAuthenticated = (auth) => Boolean(auth && auth.uid);

export const isTeacher = (auth) => isAuthenticated(auth) && auth.token?.role === ROLE.TEACHER;

export const isStudent = (auth) => (
  isAuthenticated(auth)
  && auth.token?.role === ROLE.STUDENT
  && typeof auth.token?.studentId === 'string'
  && auth.token.studentId.length > 0
);

/**
 * The root administrator.
 *
 * Four things must agree, and the last one is the important one: the caller's
 * verified email must be the root administrator's. Without it, anyone
 * who ever obtained an `admin: true` claim — a stale token, a mistaken grant,
 * a bug in a future callable — would keep administrative power. With it, the
 * claims are a necessary condition and the identity is the sufficient one.
 */
export const isRootAdmin = (auth) => (
  isTeacher(auth)
  && auth.token?.admin === true
  && auth.token?.rootAdmin === true
  && isRootAdminEmail(auth.token?.email)
);

const normalizeEmail = (value) => String(value ?? '').trim().toLowerCase();

/** A student may only ever act on their own record. */
export const ownsStudentRecord = (auth, studentId) => (
  isStudent(auth) && auth.token.studentId === String(studentId || '')
);

/**
 * Whether a teacher may see a particular student.
 *
 * The root administrator sees the school. Any other teacher sees the students
 * in the classes they are teacher of record for — and a student with no class
 * belongs to no teacher, so nobody but an administrator sees them.
 */
export const canReadStudent = (auth, { student, classes = [] }) => {
  if (isRootAdmin(auth)) return true;
  if (ownsStudentRecord(auth, student?.studentId ?? student?.id)) return true;
  if (!isTeacher(auth)) return false;
  const classRecord = classes.find((entry) => entry.classId === student?.classId);
  if (!classRecord) return false;
  return normalizeEmail(classRecord.teacherOfRecord) === normalizeEmail(auth.token?.email);
};

// The operations that change who exists and who belongs where. Every one of
// these is root-administrator-only; there is no teacher-level shortcut.
// Marked pure: only the server and the tests read it, and unmarked the bundler
// keeps it in the browser's first load, where this module is for isRootAdminEmail.
export const ADMIN_ONLY_OPERATIONS = /* @__PURE__ */ Object.freeze([
  'createStudentAccount',
  'setStudentClass',
  'setStudentAccountStatus',
  // Combining a student's two accounts into the one they use (studentAccountMerge.mjs).
  'combineStudentAccounts',
  'permanentlyDeleteStudent',
  'assignStudentToTeacher',
  'setTeacherAccess',
  'setAssignmentRepairerAccess',
  'saveClass',
  'setClassStatus',
  'migrateClassesFromPeriods',
  'backfillRecordAuthorization',
  // Student privacy on shared assignments (shared/assignmentPrivacy.mjs).
  'migrateAssignmentPrivacy',
  'setAssignmentReadScope',
  // A student's private assignment controls (studentAssignmentOverrides.mjs):
  // the staged migration and the storage switch.
  'migrateStudentAssignmentOverrides',
  'setAssignmentOverrideStorage',
  'seedPathQuestionBank',
  'initializeStarterPathQuestionBank',
  'refreshBuiltInCoursePathBank',
  'refreshReleasedAsvabPathBank',
  'getPathRuntimeStatus',
  'rebuildPathCoverage',
  'refreshReleasedCcmrPathBanks',
  'resetPreproductionTestData',
  'lockPreproductionResetForProduction',
  'diagnosePathSkill',
  // Withdrawing a question from the shared Math Path bank: was open to any
  // teacher; the administrator's since the owner's approval (2026-12-11).
  'withdrawQuestionFromPathBank',
  'removeTestQuestionsFromPathBank',
  'listAdminAuditLog',
  'assignmentAiSelfTest',
  // Crash reporting: the mode, and deleting what was collected (lib/platformHealth.js).
  'managePlatformHealthReporting',
  // The student data capture switches (captures C1 and C2; shared/studentAnswerHistory.mjs).
  'setStudentDataCaptureSwitch',
  // Whether each student needs a set-up code of their own to first sign in.
  'setStudentSetupCodesSwitch',
  // The district's family-messaging mode and the Teams notice switch: the
  // server always refused all but the administrator (requireRootAdmin after the
  // teacher and feature checks); they were missing from this list.
  'setFamilyMessagingMode',
  'setTeamsNoticeSwitch',
  // The Path release control plane, a codebase of its own
  // (functions-path-admin/index.js): each of its callables refuses all but the
  // administrator (lib/authorization.js, through authorizeRootAdmin).
  'getCoursePathReleaseStatusV2',
  'publishCoursePathReleaseV2',
  'resumeCoursePathReleaseV2',
  'getCoursePathReleaseJobV2',
]);

export const requiresRootAdmin = (operation) => ADMIN_ONLY_OPERATIONS.includes(operation);

/**
 * The single decision every administrative callable makes before doing
 * anything.
 *
 * Returns a reason rather than a boolean so the caller can map it onto the
 * right error code, and so a test can assert WHY something was refused.
 */
export const authorizeRootAdmin = (auth) => {
  if (!isAuthenticated(auth)) return { allowed: false, reason: 'unauthenticated' };
  if (!isRootAdmin(auth)) return { allowed: false, reason: 'not_root_admin' };
  return { allowed: true, reason: null };
};

/**
 * The same decision, for a named operation.
 *
 * The name is checked against the allowlist first, so an operation nobody
 * declared administrative is refused rather than quietly permitted — a new
 * callable has to be added to `ADMIN_ONLY_OPERATIONS` deliberately.
 */
export const authorizeAdminOperation = (auth, { operation }) => {
  if (!requiresRootAdmin(operation)) return { allowed: false, reason: 'unknown_operation' };
  return authorizeRootAdmin(auth);
};
