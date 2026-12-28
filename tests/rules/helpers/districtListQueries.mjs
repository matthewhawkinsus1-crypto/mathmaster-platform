// EVERY LIST QUERY THE BROWSER SENDS TO A DISTRICT-CHECKED COLLECTION, as
// the app builds it today (src/ at the time of writing; the switches lane's
// inventory, docs/plans/2026-12-13-district-queries-plan.md, rows 1-40, rows
// 41-43, which the detector below found, and rows 44-45, added since), and
// what the draft rules (firestore.rules.district-draft) ask of it once the
// district switch is on:
//
//   - `asksByDistrict: true`: the query must add `where('district', '==',
//     <the caller's claim>)` or the rules refuse it. A branch that lets a role
//     list a whole collection (the root administrator, any teacher, any signed
//     in user), and the one owner branch whose owner field a district's
//     browser can write naming someone else: an assignment's assignedClassIds
//     (a student's class list, row 8) (docs/plans/2026-12-13-owner-tied-lists.md);
//   - `asksByDistrict: false`: the owner tie alone keeps the query inside the
//     caller's own records, and the rules accept it as the app sends it today.
//
// tests/rules/districtListQueries.test.mjs runs each one in the Firestore
// emulator, and holds that src/ has no list query on one of these collections
// that is not here (SITES_THAT_ARE_NOT_LISTS lists the other references).
//
// `where(who, ctx)` builds the query's filters for the person asking: { kind,
// uid, email, studentId, classId } (whoAsks below); a class's roster is its
// one student (S_A in district A's class, S_B in district B's). Orderings and limits are left
// out: the rules do not read them (an ordering only drops records without the
// field, and every record here carries the fields the app orders by).

import { ASSIGNMENT_A, CLASS_A, S_A, T_A, TEACHER_UID } from './districtIsolationSeeds.mjs';

export const SUPPORT_DATE_KEY = '2026-12-01';
const SUPPORT_RANGE = ['2026-11-01', '2026-12-31'];

/** The person's identity as a query uses it. */
export const whoAsks = (person, { classId } = {}) => Object.freeze({
  kind: person.kind,
  uid: person.uid ?? null,
  email: person.claims?.email ?? null,
  studentId: person.claims?.studentId ?? null,
  classId: classId ?? null,
});

/** District A's own people, as the queries name them (the identity the B people pretend to with shape `asA`). */
export const DISTRICT_A_IDENTITY = Object.freeze({
  student: Object.freeze({ kind: 'student', uid: 'uid-student', email: null, studentId: S_A, classId: CLASS_A }),
  teacher: Object.freeze({ kind: 'teacher', uid: TEACHER_UID, email: T_A, studentId: null, classId: CLASS_A }),
  rootAdministrator: Object.freeze({ kind: 'rootAdministrator', uid: 'uid-root', email: 'root.admin@example.test', studentId: null, classId: CLASS_A }),
});

const q = (spec) => Object.freeze(spec);

export const LIST_QUERIES = Object.freeze([
  // ---- role-wide: a whole collection, or the root administrator's ----
  q({ row: 1, site: 'src/App.jsx', what: 'fetchAssignments', collection: 'assignments', asker: 'teacher', asksByDistrict: true, where: () => [] }),
  q({ row: 2, site: 'src/App.jsx', what: 'the held sign-in listener (the same query as row 1)', collection: 'assignments', asker: 'teacher', asksByDistrict: true, where: () => [] }),
  q({ row: 3, site: 'src/app/shell/useAssignmentListeners.js', what: 'the live assignments listener', collection: 'assignments', asker: 'teacher', asksByDistrict: true, where: () => [] }),
  q({ row: 4, site: 'src/App.jsx', what: 'fetchClasses', collection: 'classes', asker: 'teacher', asksByDistrict: true, where: () => [] }),
  q({ row: 5, site: 'src/App.jsx', what: 'the roster, root administrator', collection: 'grades', asker: 'rootAdministrator', asksByDistrict: true, where: () => [] }),
  q({ row: 6, site: 'src/App.jsx', what: 'the roster, teacher', collection: 'grades', asker: 'teacher', asksByDistrict: false, where: (who) => [['assignedTeacherEmail', '==', who.email]] }),
  q({ row: 7, site: 'src/platform/teacher/teacherClassControls.js', what: 'students\' controls, root administrator', collection: 'studentAssignmentOverrides', asker: 'rootAdministrator', asksByDistrict: true, where: (who) => [['classId', '==', who.classId]] }),

  // ---- owner-tied ----
  q({ row: 8, site: 'src/platform/assignments/studentAssignmentScope.js', what: 'a student\'s class assignments', collection: 'assignments', asker: 'student', asksByDistrict: true, where: (who) => [['assignedClassIds', 'array-contains', who.classId]] }),
  q({ row: 9, site: 'src/app/student/useDolCheckpointReceipts.js', what: 'a student\'s checkpoints on one assignment', collection: 'studentResponseCheckpoints', asker: 'student', asksByDistrict: false, where: (who) => [['studentId', '==', who.studentId], ['assignmentId', '==', ASSIGNMENT_A]] }),
  q({ row: 10, site: 'src/platform/supports/askTeacherStore.js', what: 'a student\'s questions on one assignment', collection: 'askTeacherQuestions', asker: 'student', asksByDistrict: false, where: (who) => [['studentId', '==', who.studentId], ['assignmentId', '==', ASSIGNMENT_A]] }),
  q({ row: 11, site: 'src/platform/supports/askTeacherStore.js', what: 'a teacher\'s open questions', collection: 'askTeacherQuestions', asker: 'teacher', asksByDistrict: false, where: (who) => [['teacherEmail', '==', who.email], ['status', '==', 'open']] }),
  q({ row: 12, site: 'src/platform/teacher/nextView/waitingReads.js', what: 'a teacher\'s open questions, counted', collection: 'askTeacherQuestions', asker: 'teacher', asksByDistrict: false, where: (who) => [['teacherEmail', '==', who.email], ['status', '==', 'open']] }),
  q({ row: 13, site: 'src/platform/persistence/workspaceDraftStore.js', what: 'a student\'s latest drafts', collection: 'studentWorkspaceDrafts', asker: 'student', asksByDistrict: false, where: (who) => [['studentId', '==', who.studentId]] }),
  q({ row: 14, site: 'src/platform/preflight/incompleteAssignmentDraftStore.js', what: 'a teacher\'s authoring drafts', collection: 'assignmentAuthoringDrafts', asker: 'teacher', asksByDistrict: false, where: (who) => [['authoringReview.ownerUid', '==', who.uid]] }),
  q({ row: 15, site: 'src/platform/liveSpotlightQueries.js', what: 'a teacher\'s active spotlights in a class', collection: 'liveSpotlightRequests', asker: 'teacher', asksByDistrict: false, where: (who, ctx) => [['teacherEmail', '==', who.email], ['classId', '==', who.classId], ['studentId', 'in', who.classId === CLASS_A ? [S_A] : ['S_B']], ['status', 'in', ['requested', 'accepted']], ['expiresAt', '>', ctx.now]] }),
  q({ row: 16, site: 'src/platform/liveSpotlightQueries.js', what: 'a student\'s active spotlight', collection: 'liveSpotlightRequests', asker: 'student', asksByDistrict: false, where: (who, ctx) => [['studentId', '==', who.studentId], ['status', 'in', ['requested', 'accepted']], ['expiresAt', '>', ctx.now]] }),
  q({ row: 17, site: 'src/platform/classPointsClient.js', what: 'a teacher\'s class balances', collection: 'classPointAccounts', asker: 'teacher', asksByDistrict: false, where: (who) => [['authorizedTeacherEmails', 'array-contains', who.email], ['classId', '==', who.classId]] }),
  q({ row: 18, site: 'src/platform/classPointsClient.js', what: 'a teacher\'s class ledger', collection: 'classPointTransactions', asker: 'teacher', asksByDistrict: false, where: (who) => [['authorizedTeacherEmails', 'array-contains', who.email], ['classId', '==', who.classId]] }),
  q({ row: 19, site: 'src/platform/classPointsClient.js', what: 'a student\'s ledger', collection: 'classPointTransactions', asker: 'student', asksByDistrict: false, where: (who) => [['studentId', '==', who.studentId], ['classId', '==', who.classId]] }),
  q({ row: 20, site: 'src/platform/classPointsClient.js', what: 'a student\'s redemptions', collection: 'classPointRewardRedemptions', asker: 'student', asksByDistrict: false, where: (who) => [['studentId', '==', who.studentId], ['classId', '==', who.classId]] }),
  q({ row: 21, site: 'src/platform/rewards/classRewardsClient.js', what: 'a student\'s reward requests', collection: 'classRewardRequests', asker: 'student', asksByDistrict: false, where: (who) => [['studentId', '==', who.studentId], ['classId', '==', who.classId]] }),
  q({ row: 22, site: 'src/platform/rewards/classRewardsClient.js', what: 'a teacher\'s pending reward requests', collection: 'classRewardRequests', asker: 'teacher', asksByDistrict: false, where: (who) => [['authorizedTeacherEmails', 'array-contains', who.email], ['classId', '==', who.classId], ['status', '==', 'pending']] }),
  q({ row: 23, site: 'src/platform/rewards/rewardsClient.js', what: 'a student\'s available grants', collection: 'rewardGrants', asker: 'student', asksByDistrict: false, where: (who) => [['studentId', '==', who.studentId], ['classId', '==', who.classId], ['status', '==', 'available']] }),
  q({ row: 24, site: 'src/platform/rewards/rewardsClient.js', what: 'a student\'s grants', collection: 'rewardGrants', asker: 'student', asksByDistrict: false, where: (who) => [['studentId', '==', who.studentId], ['classId', '==', who.classId]] }),
  q({ row: 25, site: 'src/platform/rewards/rewardsClient.js', what: 'a student\'s late passes', collection: 'latePassUses', asker: 'student', asksByDistrict: false, where: (who) => [['studentId', '==', who.studentId], ['classId', '==', who.classId]] }),
  q({ row: 26, site: 'src/platform/teacher/nextView/studentPageReads.js', what: 'one student\'s support events', collection: 'studentSupportEvents', asker: 'teacher', asksByDistrict: false, where: (who) => [['authorizedTeacherEmails', 'array-contains', who.email], ['studentId', '==', S_A]] }),
  q({ row: 27, site: 'src/platform/teacher/nextView/studentPageReads.js', what: 'one student\'s parent contacts', collection: 'parentContactLogs', asker: 'teacher', asksByDistrict: false, where: (who) => [['authorizedTeacherEmails', 'array-contains', who.email], ['studentId', '==', S_A]] }),
  q({ row: 28, site: 'src/platform/teacher/parentContactStore.js', what: 'a teacher\'s parent contacts (live)', collection: 'parentContactLogs', asker: 'teacher', asksByDistrict: false, where: (who) => [['authorizedTeacherEmails', 'array-contains', who.email]] }),
  q({ row: 29, site: 'src/platform/teacher/parentContactStore.js', what: 'a teacher\'s parent contacts (export)', collection: 'parentContactLogs', asker: 'teacher', asksByDistrict: false, where: (who) => [['authorizedTeacherEmails', 'array-contains', who.email]] }),
  q({ row: 30, site: 'src/platform/teacher/studentSupportStore.js', what: 'a teacher\'s support events', collection: 'studentSupportEvents', asker: 'teacher', asksByDistrict: false, where: (who) => [['authorizedTeacherEmails', 'array-contains', who.email]] }),
  q({ row: 31, site: 'src/platform/teacher/studentSupportStore.js', what: 'a class\'s support events on a day (live)', collection: 'studentSupportEvents', asker: 'teacher', asksByDistrict: false, where: (who) => [['authorizedTeacherEmails', 'array-contains', who.email], ['classId', '==', who.classId], ['dateKey', '==', SUPPORT_DATE_KEY]] }),
  q({ row: 32, site: 'src/platform/teacher/studentSupportStore.js', what: 'a class\'s support events on a day', collection: 'studentSupportEvents', asker: 'teacher', asksByDistrict: false, where: (who) => [['authorizedTeacherEmails', 'array-contains', who.email], ['classId', '==', who.classId], ['dateKey', '==', SUPPORT_DATE_KEY]] }),
  q({ row: 33, site: 'src/platform/teacher/studentSupportStore.js', what: 'a class\'s support events over days', collection: 'studentSupportEvents', asker: 'teacher', asksByDistrict: false, where: (who) => [['authorizedTeacherEmails', 'array-contains', who.email], ['classId', '==', who.classId], ['dateKey', '>=', SUPPORT_RANGE[0]], ['dateKey', '<=', SUPPORT_RANGE[1]]] }),
  q({ row: 34, site: 'src/platform/teacher/studentSupportStore.js', what: 'a teacher\'s session summaries', collection: 'studentSessionSummaries', asker: 'teacher', asksByDistrict: false, where: (who) => [['authorizedTeacherEmails', 'array-contains', who.email]] }),
  q({ row: 35, site: 'src/platform/teacher/studentSupportStore.js', what: 'a class\'s session summaries', collection: 'studentSessionSummaries', asker: 'teacher', asksByDistrict: false, where: (who) => [['authorizedTeacherEmails', 'array-contains', who.email], ['classId', '==', who.classId]] }),
  q({ row: 36, site: 'src/platform/teacher/studentSupportStore.js', what: 'one student\'s support events (history)', collection: 'studentSupportEvents', asker: 'teacher', asksByDistrict: false, where: (who) => [['authorizedTeacherEmails', 'array-contains', who.email], ['studentId', '==', S_A]] }),
  q({ row: 37, site: 'src/platform/teacher/studentSupportStore.js', what: 'one student\'s session summaries', collection: 'studentSessionSummaries', asker: 'teacher', asksByDistrict: false, where: (who) => [['authorizedTeacherEmails', 'array-contains', who.email], ['studentId', '==', S_A]] }),
  q({ row: 38, site: 'src/platform/teacher/teacherClassControls.js', what: 'students\' controls, teacher', collection: 'studentAssignmentOverrides', asker: 'teacher', asksByDistrict: false, where: (who) => [['authorizedTeacherEmails', 'array-contains', who.email], ['classId', '==', who.classId]] }),
  q({ row: 39, site: 'src/platform/assignments/studentAssignmentControls.js', what: 'a student\'s own controls', collection: 'studentAssignmentOverrides', asker: 'student', asksByDistrict: false, where: (who) => [['studentId', '==', who.studentId]] }),
  q({ row: 40, site: 'src/platform/mastery/teacherServerMasteryReads.js', what: 'a teacher\'s students\' mastery', collection: 'studentMasteryProfiles', asker: 'teacher', asksByDistrict: false, where: (who) => [['authorizedTeacherEmails', 'array-contains', who.email]] }),

  // ---- not in the plan's inventory: found by this file's detector (one reference, `mine(name)`, three queries) ----
  q({ row: 41, site: 'src/platform/teacher/nextView/waitingReads.js', what: 'support events waiting on the teacher', collection: 'studentSupportEvents', asker: 'teacher', asksByDistrict: false, where: (who) => [['authorizedTeacherEmails', 'array-contains', who.email], ['kind', 'in', ['integrityReview', 'signalDismissed', 'resolved', 'academicIntegrityIncident', 'parentFollowUp']]] }),
  q({ row: 42, site: 'src/platform/teacher/nextView/waitingReads.js', what: 'parent contacts with a follow-up date', collection: 'parentContactLogs', asker: 'teacher', asksByDistrict: false, where: (who) => [['authorizedTeacherEmails', 'array-contains', who.email], ['followUpDate', '>', '']] }),
  q({ row: 43, site: 'src/platform/teacher/nextView/waitingReads.js', what: 'parent follow-ups resolved', collection: 'parentContactLogs', asker: 'teacher', asksByDistrict: false, where: (who) => [['authorizedTeacherEmails', 'array-contains', who.email], ['recordType', '==', 'followUpResolution']] }),

  // ---- added with FIRST-REVIEW-READ: asked only when the read by id is refused ----
  q({ row: 44, site: 'src/platform/preflight/assignmentQuestionReviewStore.js', what: 'a teacher\'s own review of one assignment', collection: 'assignmentQuestionReviews', asker: 'teacher', asksByDistrict: false, where: (who) => [['ownerUid', '==', who.uid], ['assignmentId', '==', ASSIGNMENT_A]] }),

  // ---- added with LATE-ANSWERS-ON-RESULTS: no browser can write a receipt ----
  q({ row: 45, site: 'src/platform/student/myLateAnswersStore.js', what: 'a student\'s own answers waiting for the teacher', collection: 'studentSubmissionReceipts', asker: 'student', asksByDistrict: false, where: (who) => [['studentId', '==', who.studentId], ['disposition', '==', 'held-for-teacher']] }),

  // ---- the case review: why a last day moved
  q({ row: 46, site: 'src/platform/caseReview/caseReviewStore.js', what: 'one student\'s reward grants', collection: 'rewardGrants', asker: 'teacher', asksByDistrict: false, where: (who) => [['studentId', '==', S_A], ['authorizedTeacherEmails', 'array-contains', who.email]] }),
]);

/**
 * The other references in src/ to a district-checked collection: a new
 * document's reference or an add, never a list. With LIST_QUERIES these are
 * every `collection(…)` of such a collection in src/, counted per file.
 */
export const SITES_THAT_ARE_NOT_LISTS = Object.freeze([
  { site: 'src/app/teacher/workspaceAssignmentActions.js', collection: 'assignments', count: 2, why: 'a new assignment\'s reference, and the copy\'s add' },
  { site: 'src/components/teacher/LiveClassMonitor.jsx', collection: 'liveSpotlightRequests', count: 1, why: 'a new request\'s reference' },
  { site: 'src/platform/teacher/parentContactStore.js', collection: 'parentContactLogs', count: 2, why: 'the two adds (a contact, a follow-up resolved)' },
  { site: 'src/platform/teacher/studentSupportStore.js', collection: 'studentSupportEvents', count: 1, why: 'the add' },
]);

/**
 * Where one `collection(…)` reference serves both a list and other uses, the
 * list counts it (incompleteAssignmentDraftStore.js's draftCollection(): its
 * list is row 14, its add uses the same reference).
 */
export const SHARED_REFERENCES = Object.freeze([
  { site: 'src/platform/preflight/incompleteAssignmentDraftStore.js', collection: 'assignmentAuthoringDrafts', helper: 'draftCollection' },
]);

/**
 * A `collection(db, name)` whose name is a parameter: where it is, and the
 * rows it builds. Any other reference the scan cannot name fails the test.
 */
export const REFERENCES_BY_PARAMETER = Object.freeze([
  { site: 'src/platform/teacher/nextView/waitingReads.js', argument: 'name', rows: [41, 42, 43] },
]);

