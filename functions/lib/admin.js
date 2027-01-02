// Pure administrative policy helpers. Keep these dependency-free so the
// destructive-account contract can be regression-tested without booting the
// Firebase Functions runtime.

const STUDENT_QUERY_COLLECTIONS = Object.freeze([
  "classroomRosterLinks",
  "classroomGradeSyncs",
  "activePathLocks",
  "pathSessions",
  "pathSubmissions",
  "masteryEvidenceApplications",
  "modelingLabSubmissions",
  "examSessions",
  "examSubmissions",
  "examIntegrityEvents",
  "studentSupportEvents",
  "studentSessionSummaries",
  // A student's private assignment controls (shared/studentAssignmentOverrides.mjs).
  "studentAssignmentOverrides",
  // A student's goals, their weekly look-backs and their own words (the goal-setting build; each carries studentId).
  "studentGoals",
  "studentGoalCheckIns",
  "studentGoalWords",
  "studentPathInterventionAudit",
  "liveSpotlightRequests",
  "liveSpotlightFrames",
  // A student's class reward requests (classRewardCatalog.mjs). They carry
  // the student's display label, and a pending one left behind could be
  // "declined" into a re-created wallet for an erased student.
  "classRewardRequests",
  // "Ask my teacher": the questions a student left for their teacher and the
  // answers (src/platform/supports/askTeacher.js). The student's own words.
  "askTeacherQuestions",
  // The student's unfinished work and its delivery trail (SI06): server-held
  // response checkpoints and workspace drafts (their answers), submission
  // receipts, their devices' queue reports, and a teacher's acknowledgement of
  // a persistence incident. Each carries `studentId`; none was erased before.
  "studentResponseCheckpoints",
  "studentWorkspaceDrafts",
  "studentSubmissionReceipts",
  "studentDevicePersistenceReports",
  "studentPersistenceResolutions",
  // Every attempt's answer (captures C1 and C2, shared/studentAnswerHistory.mjs):
  // the student's own typed work, one record per question, with `studentId`.
  "studentAnswerHistory",
  // The student's own work and what it produced, one record per student, each with a
  // `studentId` (the owner's deletion rule, 2026-12-12, group 1 of
  // docs/plans/2026-12-11-student-deletion-trace.md): their Test Cycle records,
  // correction plans (their own sentences) and retest plans, their weekly Path goal
  // snapshots, their late-pass uses and their queued Classroom pushes.
  "testCycleRecords",
  "testCycleCorrectionPlans",
  "testCycleRetestPlans",
  "weeklyPathGoalSnapshots",
  "latePassUses",
  "classroomPushQueue",
]);

const STUDENT_DIRECT_COLLECTIONS = Object.freeze([
  "studentMasteryProfiles",
  // Weekly growth snapshots of the profile above (shared/masteryHistory.mjs).
  "studentMasteryHistory",
  "studentRetentionSchedules",
  "studentPathInterventions",
  // growthRewardState/{studentId} (functions/lib/growthRewards.js): created
  // the first time a student opens the app; holds their mastery baseline.
  "growthRewardState",
  // The student's CCMR plan, keyed by studentId (shared/ccmrPlan.mjs).
  "studentCcmrPlans",
  // accessMoves/{studentId}: their records still to be moved to a new teacher (lib/accessMoves.js).
  "accessMoves",
  // helpAcknowledgements/{studentId}: the teacher's latest "Seen" / "On my
  // way" for the student's raised hand (src/platform/supports/askTeacher.js).
  "helpAcknowledgements",
  // presence/{studentId}: the live heartbeat of a student deleted while their
  // tab was open (SI06). Its deletion trigger archives nothing for a student
  // whose roster row is gone (archiveStudentPresenceSnapshot), and the roster
  // row is deleted before this list.
  "presence",
  // pathHistory/{studentId}: the student's own My Math Path history (SI06).
  "pathHistory",
]);

const PREPRODUCTION_RESET_CONFIRMATION = "RESET TEST DATA";
const PREPRODUCTION_LOCK_CONFIRMATION = "LOCK FOR PRODUCTION";
const PREPRODUCTION_CONTROL_DOCUMENT = "adminControl/preproductionReset";

// These collections are test/runtime state, not platform configuration.
// The reset deliberately preserves classes, settings, teacherDirectory,
// teacherIntegrations, question banks, coverage, curriculum definitions, and
// the admin audit log.
const PREPRODUCTION_RESET_COLLECTIONS = Object.freeze([
  "assignments",
  "presence",
  "liveChallengeInvites",
  "liveChallengeRooms",
  "liveChallengeTeacherActive",
  "liveChallengePrivate",
  "liveSpotlightRequests",
  "liveSpotlightFrames",
  "pathHistory",
  "classroomLinks",
  "classroomRosterLinks",
  "classroomGradeSyncs",
  "studentCredentials",
  "studentAliases",
  "studentDirectory",
  "classJoinCodes",
  "authThrottle",
  "oauthStates",
  "activePathLocks",
  "weeklyPathGoalSnapshots",
  "pathSessions",
  "pathSubmissions",
  "masteryEvidenceApplications",
  "modelingLabSubmissions",
  "examSessions",
  "examSubmissions",
  "examIntegrityEvents",
  "studentSupportEvents",
  "studentSessionSummaries",
  "studentPathInterventionAudit",
  "studentPathInterventions",
  "studentMasteryProfiles",
  "studentMasteryHistory",
  "studentRetentionSchedules",
  "studentCcmrPlans",
  // Every attempt's answer (captures C1 and C2): student work, cleared with the test data.
  "studentAnswerHistory",
  // Class Points runtime state. `classPointAnnouncements` is deliberately NOT
  // here -- it is nested under the preserved `classes/{classId}` documents,
  // so the reset clears that subcollection separately (collection-group
  // delete) without touching the class documents themselves. See
  // resetPreproductionTestData in functions/index.js.
  "classPointAccounts",
  "classPointTransactions",
  "liveChallengeAchievementJobs",
  "classPointIdempotencyKeys",
  // Reward redemptions and item grants are ledger-side reward state: clearing
  // the transactions above while keeping these would leave a waiver or a
  // Practice Pass pointing at history that no longer exists.
  "classPointRewardRedemptions",
  "rewardGrants",
  // Class rewards: the teacher's catalog (keyed by classId; test classes'
  // lists go with the test data), the students' requests, and each student's
  // growth-reward baseline.
  "classRewardCatalogs",
  "classRewardRequests",
  "growthRewardState",
  // The rest of the Live Challenge runtime: finished-match results and
  // reports (both name students), room scoring/name settings, and teacher
  // rehearsals.
  "liveChallengeMatchResults",
  "liveChallengeReports",
  "liveChallengeExperience",
  "liveChallengeDryRuns",
  // "Ask my teacher": students' questions, teachers' answers, and the
  // in-class "Seen" / "On my way" acknowledgements.
  "askTeacherQuestions",
  "helpAcknowledgements",
  // Student goals (the goal-setting build, S1b): goals, weekly look-backs and the words typed on a goal. Root-only
  // test data like the rest: listed unconditionally, so the preview shows three more lines (zero while no goal exists).
  "studentGoals",
  "studentGoalCheckIns",
  "studentGoalWords",
  // A class's goal cycles (functions/shared/goalCycles.mjs): test data like the goals they hold.
  "classGoalCycles",
]);

const PREPRODUCTION_PRESERVED_COLLECTIONS = Object.freeze([
  "classes",
  "settings",
  "teacherDirectory",
  "teacherIntegrations",
  "classroomCourseMappings",
  "adminControl",
  "adminAuditLog",
  "pathQuestionBank",
  "secureTestQuestions",
  "pathCoverage",
  "examQuestionBank",
  "modelingLabDefinitions",
]);

function preproductionResetConfirmation() {
  return PREPRODUCTION_RESET_CONFIRMATION;
}

function isPreproductionResetConfirmed(confirmation) {
  return String(confirmation || "").trim() === PREPRODUCTION_RESET_CONFIRMATION;
}

function preproductionLockConfirmation() {
  return PREPRODUCTION_LOCK_CONFIRMATION;
}

function isPreproductionLockConfirmed(confirmation) {
  return String(confirmation || "").trim() === PREPRODUCTION_LOCK_CONFIRMATION;
}

function permanentDeleteConfirmation(studentId) {
  return `DELETE ${String(studentId || "").trim()}`;
}

function isPermanentDeleteConfirmed(studentId, confirmation) {
  return String(confirmation || "").trim() === permanentDeleteConfirmation(studentId);
}

module.exports = {
  PREPRODUCTION_CONTROL_DOCUMENT,
  PREPRODUCTION_LOCK_CONFIRMATION,
  PREPRODUCTION_PRESERVED_COLLECTIONS,
  PREPRODUCTION_RESET_COLLECTIONS,
  PREPRODUCTION_RESET_CONFIRMATION,
  STUDENT_DIRECT_COLLECTIONS,
  STUDENT_QUERY_COLLECTIONS,
  isPermanentDeleteConfirmed,
  isPreproductionLockConfirmed,
  isPreproductionResetConfirmed,
  permanentDeleteConfirmation,
  preproductionLockConfirmation,
  preproductionResetConfirmation,
};
