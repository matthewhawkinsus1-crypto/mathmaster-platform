// What belongs to a district and what belongs to the platform: every Firestore
// collection and every deployed Cloud Function, classified once, as data.
//
// This is step 0 of docs/plans/2026-12-07-district-tenancy-design.md (section
// 6: "inventory first"), and the table of its section 2.5 made checkable.
// NOTHING reads this file at run time yet, which is why it lives beside the
// tests and not in functions/shared/: it names every collection, and two
// guards (attemptSignalsNeverGrade, classRewardNoAcademicReach) rightly fail
// on server code that names theirs. It moves into functions/shared/ the day
// the server reads it, with a one-line reason in each guard. It exists so that:
//
//   - a new collection, rules `match` block or Cloud Function cannot ship
//     without someone saying whose data it is
//     (tests/platform/tenancyInventory.test.mjs fails until it is listed);
//   - the later steps (stamping `district`, the rules predicate, the server's
//     district scope) have one list to work through and one to be tested
//     against (functions/shared/districtScope.mjs is given it).
//
// DECIDED 2026-12-09 (docs/plans/2026-12-09-district-platform-decisions.md, Q3 and R4):
//   - The classification below is confirmed. The rule for a new collection:
//     documents about a person, a class, a student or a teacher's own
//     settings are a district's; what describes the shared question bank or
//     the platform's own health is the platform's; in doubt, a district's,
//     because a district collection is filtered and a platform one is not.
//   - Nothing is `undecided` today. The scope stays for the next collection
//     whose owner is an open question; it must name the question, and it is
//     handled as a district's until answered.
//   - Collections the design's table does not name are marked "not in 2.5".
//
// Adding a collection: put its path here under the scope it belongs to. A
// subcollection is `parent/name` and always has its parent's scope. A platform
// collection needs a line in PLATFORM_COLLECTION_REASONS saying why no district
// owns it.

/** The scopes, in the words of the tenancy design, section 2.5. */
export const TENANCY_SCOPES = Object.freeze({
  /** One district's records: each document gets a `district` (or sits under one that has it). */
  DISTRICT: 'district',
  /** Singleton settings documents that become one per district (a new path, not a new field). */
  DISTRICT_SETTINGS: 'districtSettings',
  /**
   * A district's own record and what sits beneath it (`districts/{id}`). The
   * district is the document's id, so nothing is stamped and nothing is
   * filtered by a field: it is reached by its path. The platform writes the
   * record; an export of a district takes its own and no other.
   */
  DISTRICT_RECORD: 'districtRecord',
  /** The same for every district; only the platform's own administrators write it. */
  PLATFORM: 'platform',
  /** Whose it is is an open question, named in UNDECIDED_COLLECTION_QUESTIONS. Handled as a district's until answered. */
  UNDECIDED: 'undecided',
});

/** Collection path (`name` or `parent/name`) -> scope. */
export const TENANCY_COLLECTIONS = Object.freeze({
  // district (144)
  accessMoves: 'district',
  activePathLocks: 'district',
  aiLessonImports: 'district',
  aiUsageBudgets: 'district',
  aiUsageLedger: 'district',
  aiUsageMonths: 'district',
  adminAuditLog: 'district',
  askTeacherQuestions: 'district',
  assignmentAiAudit: 'district',
  assignmentAiUsage: 'district',
  assignmentAuthoringDrafts: 'district',
  assignmentCcmrHydrationAudit: 'district',
  assignmentDeletionLog: 'district',
  assignmentKeys: 'district',
  assignmentOverrideArchives: 'district',
  assignmentPlatformIssues: 'district',
  assignmentQuestionReviews: 'district',
  assignmentRepairAudits: 'district',
  assignmentRepairHistory: 'district',
  assignmentReviewScreenshots: 'district',
  assignmentVersionEvents: 'district',
  assignments: 'district',
  authThrottle: 'district',
  classJoinCodes: 'district',
  classPointAccounts: 'district',
  classPointIdempotencyKeys: 'district',
  classPointRewardRedemptions: 'district',
  classPointTransactions: 'district',
  classRewardCatalogs: 'district',
  classRewardRequests: 'district',
  classes: 'district',
  'classes/classPointAnnouncements': 'district',
  classroomCourseMappings: 'district',
  classroomGradeCheckpointState: 'district',
  classroomGradeSyncs: 'district',
  classroomLinks: 'district',
  classroomMaterialLinks: 'district',
  classroomPushQueue: 'district',
  classroomReconcileRuns: 'district',
  classroomRosterLinks: 'district',
  classroomSectionGradeCheckpointState: 'district',
  disciplineIncidents: 'district',
  disciplineSettings: 'district',
  disciplineStatus: 'district',
  examIntegrityEvents: 'district',
  examSessions: 'district',
  'examSessions/items': 'district',
  examSubmissions: 'district',
  // Teacher-written, with answer keys: a district's own (decided 2026-12-09, Q3). A shared library
  // would be a separate collection a district copies from.
  examQuestionBank: 'district',
  familyMessages: 'district',
  // Not in 2.5 (added by "Message a family"): one teacher's signature and tutoring times, keyed by their email.
  familyOutreachSettings: 'district',
  gradeTransferSnapshots: 'district',
  grades: 'district',
  'grades/accommodationAdjustments': 'district',
  'grades/assignmentOverrideEvents': 'district',
  'grades/attemptSignals': 'district',
  'grades/attendanceExtensionGrants': 'district',
  'grades/ccmrProgress': 'district',
  'grades/engagementMinutes': 'district',
  'grades/evidenceEvents': 'district',
  'grades/gradeOverrideAudits': 'district',
  // Not in 2.5 (added by the owner's Q482): evidenceEvents waiting for a Quiz's or Test's release.
  'grades/heldEvidenceEvents': 'district',
  // Not in 2.5 (added by the closed-work Late Pass): one student's unlock of one assignment's solutions.
  'grades/latePassSolutionUnlocks': 'district',
  'grades/misconceptionEvidence': 'district',
  'grades/responseDetail': 'district',
  'grades/responseInspectionEvidence': 'district',
  // One student's records on a repaired question, as they were before the repair emptied them (server only).
  'grades/questionRepairCopies': 'district',
  'grades/reviewMyWorkOpens': 'district',
  'grades/scratchpads': 'district',
  'grades/sisGradebookSnapshots': 'district',
  'grades/supportEvidence': 'district',
  'grades/supportProfileRevisions': 'district',
  'grades/supportServiceLog': 'district',
  growthRewardState: 'district',
  helpAcknowledgements: 'district',
  latePassClassPolicies: 'district',
  latePassUses: 'district',
  liveChallengeAchievementJobs: 'district',
  liveChallengeClassMemory: 'district',
  liveChallengeDryRuns: 'district',
  liveChallengeExperience: 'district',
  liveChallengeInvites: 'district',
  liveChallengeMatchResults: 'district',
  liveChallengePrivate: 'district',
  'liveChallengePrivate/players': 'district',
  'liveChallengePrivate/rounds': 'district',
  liveChallengeReports: 'district',
  liveChallengeRooms: 'district',
  'liveChallengeRooms/diagnostics': 'district',
  'liveChallengeRooms/hostRounds': 'district',
  'liveChallengeRooms/playerSummaries': 'district',
  'liveChallengeRooms/players': 'district',
  'liveChallengeRooms/rounds': 'district',
  'liveChallengeRooms/solutions': 'district',
  'liveChallengeRooms/standings': 'district',
  liveChallengeTeacherActive: 'district',
  liveSpotlightFrames: 'district',
  liveSpotlightRequests: 'district',
  masteryEvidenceApplications: 'district',
  modelingLabDefinitions: 'district', // Q3, as examQuestionBank
  modelingLabSubmissions: 'district',
  oauthStates: 'district',
  outsideIds: 'district',
  parentContactLogs: 'district',
  pathHistory: 'district',
  pathSessions: 'district',
  pathSubmissions: 'district',
  presence: 'district',
  rewardGrants: 'district',
  schools: 'district',
  secureTestManifests: 'district',
  studentAccountMerges: 'district',
  'studentAccountMerges/parts': 'district',
  studentAliases: 'district',
  // Every attempt's answer (captures C1 and C2), server-written only: functions/shared/studentAnswerHistory.mjs.
  studentAnswerHistory: 'district',
  studentAssignmentOverrides: 'district',
  scheduledJobRuns: 'district',
  studentCcmrPlans: 'district',
  // A student's goal, its weekly look-backs and their own words on it: written only by the studentGoals functions,
  // stamped at the first write (the goal-setting design, 5.1; behind studentGoals, off).
  // A class's goal cycle and its teacher's settings: written only by the goal cycle functions, stamped at the first
  // write (functions/shared/goalCycles.mjs; behind studentGoals and the goal cycles switch, both off).
  classGoalCycles: 'district',
  studentGoalCheckIns: 'district',
  studentGoalWords: 'district',
  studentGoals: 'district',
  studentCredentials: 'district',
  studentDevicePersistenceReports: 'district',
  studentDirectory: 'district',
  studentMasteryHistory: 'district',
  studentMasteryProfiles: 'district',
  studentPathInterventionAudit: 'district',
  studentPathInterventions: 'district',
  studentPersistenceResolutions: 'district',
  studentResponseCheckpoints: 'district',
  studentRetentionSchedules: 'district',
  studentSessionSummaries: 'district',
  studentSubmissionReceipts: 'district',
  studentSupportEvents: 'district',
  studentWorkspaceDrafts: 'district',
  teacherDirectory: 'district',
  teacherIntegrations: 'district',
  teacherPreferences: 'district',
  // How a teacher's new lessons start, for one class and for all of their classes, each with its record of changes
  // (the callable teachingSettings, behind TEACHING_SETTINGS, on).
  classTeachingSettings: 'district',
  'classTeachingSettings/changes': 'district',
  teacherTeachingSettings: 'district',
  'teacherTeachingSettings/changes': 'district',
  teamsNoticeJobs: 'district',
  teamsNoticeSettings: 'district',
  teamsSyncClasses: 'district',
  'teamsSyncClasses/gradebook': 'district',
  'teamsSyncClasses/mirror': 'district',
  'teamsSyncClasses/reportCard': 'district',
  teamsSyncLedger: 'district',
  teamsSyncTargets: 'district',
  testCycleAnswerReleases: 'district',
  testCycleClassSittings: 'district',
  testCycleCorrectionPlans: 'district',
  testCycleOperations: 'district',
  testCycleRecords: 'district',
  testCycleRetestPlans: 'district',
  walkthroughSessions: 'district',
  weeklyPathClassroomConfig: 'district',
  weeklyPathClassroomSyncs: 'district',
  weeklyPathGoalSnapshots: 'district',
  // districtSettings (1)
  settings: 'districtSettings',
  // a district's own record (3)
  districts: 'districtRecord',
  'districts/settings': 'districtRecord',
  'districts/status': 'districtRecord',

  // platform (15)
  adminControl: 'platform',
  classroomPushQueueState: 'platform',
  pathBankReleases: 'platform',
  pathContentReleases: 'platform',
  pathCoverage: 'platform',
  pathQuestionBank: 'platform',
  pathReleaseJobs: 'platform',
  'pathReleaseJobs/chunks': 'platform',
  pathReleaseState: 'platform',
  'pathReleaseState/documentIndex': 'platform',
  platformFlags: 'platform',
  platformHealthDaily: 'platform',
  platformHealthReporters: 'platform',
  platformMigrations: 'platform',
  secureTestQuestions: 'platform',
});

/** Why no district owns each platform collection (top-level names). */
export const PLATFORM_COLLECTION_REASONS = Object.freeze({
  adminControl: 'The platform administrator\'s own control document for the whole deployment (the pre-production reset and its lock). Not in 2.5. Reached only by its whole path, which the scan did not read until 2026-12-10.',
  classroomPushQueueState: 'The lease that keeps two runs of the one scheduled Classroom push from overlapping: one for the whole deployment, about no district\'s people. Not in 2.5. Reached only by its whole path.',
  pathBankReleases: 'Releases of the shared question bank. Not in 2.5: classified with the bank it describes.',
  pathContentReleases: 'Release manifests of the shared question bank. Not in 2.5: classified with the bank it describes.',
  pathCoverage: 'Derived from the shared question bank.',
  pathQuestionBank: 'The shared Math Path question bank: content, the same for every district.',
  pathReleaseJobs: 'Bookkeeping of a release of the shared question bank.',
  pathReleaseState: 'Which release of the shared question bank is live.',
  platformFlags: 'Operational switches for the whole deployment.',
  platformHealthDaily: 'Crash and health counters for the whole deployment.',
  platformHealthReporters: 'Who may report platform health.',
  platformMigrations: 'Markers of one-time data migrations of the whole deployment.',
  secureTestQuestions: 'The secure Test questions: content, the same for every district, as the shared question bank is.',
});

/** Which open question each undecided collection waits on. */
export const UNDECIDED_COLLECTION_QUESTIONS = Object.freeze({
  // None today. Q3 (the question banks) was decided on 2026-12-09: a district's.
});

/**
 * The documents of `settings`. The district's own move to
 * `districts/{districtId}/settings/{doc}`; the platform's stay where they are.
 */
export const DISTRICT_SETTINGS_DOCS = Object.freeze([
  'assignmentFolders', 'classPacing', 'classSchedule', 'courseProfiles', 'gradingPeriods', 'skillOverrides', 'weeklyPathGoals',
]);
export const PLATFORM_SETTINGS_DOCS = Object.freeze(['aiKillSwitch', 'serverGrading']);

/**
 * Every deployed Cloud Function of the main codebase (`functions/`), by whose
 * data it works on. The path-admin codebase (`functions-path-admin/`) is the
 * platform's own and is not listed.
 *
 *   platform        touches no district's records.
 *   beforeDistrict  runs before the caller's district is known: it is where
 *                   the district will be decided (tenancy Q5, Q8).
 *   district        everything else: it will act inside the caller's district.
 */
export const TENANCY_FUNCTIONS = Object.freeze({
  platform: Object.freeze({
    getPathRuntimeStatus: 'Reports the state of the shared question bank.',
    initializeStarterPathQuestionBank: 'Fills the shared question bank.',
    managePlatformHealthReporting: 'Who may report platform health: a platform setting.',
    platformBuildInfo: 'Which build is deployed.',
    prunePlatformHealth: 'Trims the platform health counters.',
    rebuildPathCoverage: 'Rebuilds the coverage of the shared question bank.',
    refreshBuiltInCoursePathBank: 'Refreshes the shared question bank.',
    refreshReleasedAsvabPathBank: 'Refreshes the shared question bank.',
    refreshReleasedCcmrPathBanks: 'Refreshes the shared question bank.',
    reportClientCrashes: 'Counts crashes into the platform health counters.',
    removeTestQuestionsFromPathBank: 'Takes secure Test questions out of the shared question bank.',
    seedPathQuestionBank: 'Fills the shared question bank.',
    setStudentDataCaptureSwitch: 'The student data capture switches: a platform setting, and its admin audit entry.',
  }),
  beforeDistrict: Object.freeze({
    oauthCallback: 'Google returns here; the teacher is known only from the state it carries.',
    resolveClassroomSectionLaunchToken: 'A launch link is opened before anyone has signed in.',
    resolveLaunchToken: 'A launch link is opened before anyone has signed in.',
    resolveSignedInRole: 'Decides the role, and later the district, of the person signing in.',
    studentSignIn: 'A student types an ID and PIN: which district is tenancy Q5 and Q8.',
  }),
  district: Object.freeze(`
    absorbSharedStudentControls adjustTestCycleGrade advanceLiveChallenge advanceSectionRecovery allowLatePassAfterSolutions
    applyStudentAttendanceExtension applyWorkspaceDraftRecovery archiveStudentPresenceSession
    assignStudentToTeacher assignTestCycleSessions assignmentAiSelfTest attachTestCycleContract
    authorAssignmentWithAI authorHonorsAssignmentWithGemini awardClassPoints awardRewardGrant
    backfillRecordAuthorization calibrateLiveChallengeClock cancelLiveChallenge checkLatePassUse
    checkPracticePassUse closeLiveChallengeRound closeOverdueLiveChallengeRounds combineStudentAccounts
    commitAssignmentContentUpgrade commitFullAssignmentRepair commitRecoveryContentUpgrade countReleasedResults
    commitTeacherQuestionRepair configureLiveChallengeExperience confirmGradeTransferUploaded
    createAssignmentContentVersion createChallengeDryRun createLiveChallenge createSecureExamSession
    createStudentAccount deleteExpiredStudentSpotlightFrames diagnosePathSkill discardChallengeDryRun discardLessonImport draftAssignmentFromLesson
    drainClassroomPushQueue ensureClassroomTopics ensureLiveChallengeFinalStandings
    expediteCheckpointsOnSectionClose expireAskTeacherQuestions expireStaleStudentPresence
    familyMessageOutbox familyOutreach finalizeAbandonedSecureExams finalizeSecureExam finishAccessMoves
    finalizeStudentResponseCheckpoints finishLatePass finishLiveChallenge forceRepublishAssignmentToClassrooms
    getAssignmentByLaunchId getAssignmentEvidenceSummary getClassTeamsOutlook
    getClassroomConnectionStatus getDisciplineSettings getGoogleAuthUrl getGoogleClassroomDiagnostics
    getGraphFeatureRushRound getLatePassClassSummary getLineGraphRound getLiveChallengeExperience
    getLiveChallengeHostRoster getLiveChallengeMatchRecap getMyMathPathSkillProgress
    getClassGoalCycle saveClassGoalCycle getMyGoalCycle setMyCycleGoal conferOnClassGoal reflectOnMyGoal getClassGoalProgress
    getGoalEvidenceReport getMyGoal getMyPathSessionRecap getMyTeamsGrades getMyWeeklyPathCompletions getMyWeeklyPathHistory
    getStudentPersistenceRecoveryReport getStudentRewards getStudentSecureExamReview
    getStudentTeamsGrades getStudentTestCycle getStudentWeeklyPathGoalSnapshot getTeacherTestCyclePlans
    getTeacherWeeklyPathCompletions getTeamsSyncMirror getTeamsSyncState getTestCycleOperation getTestItemAnalysis
    getWeeklyPathClassroomSync gradeChallengeDryRunResponse gradeTestCyclePreviewItem
    hydrateAssignmentCcmr ingestStudentSubmissions inspectClassroomPublication inspectStudentResponse
    issueClassJoinCode issueNextQuestion issueSecureExamQuestion issueTestCycleCorrectionQuestion
    joinLiveChallenge linkClassroomRosterBatch linkGoogleAccount linkStudentToClassroom
    listAdminAuditLog listClassJoinCodes listClassTechniqueStages listClasses listClassroomCourseMappings listClassroomGradeSyncs
    listClassroomRosterLinks listClassroomStudents listDisciplineIncidents listGoogleCourses
    listGradeTransferState listProctorExamSessions listPublishedAssignments listSignInAccess
    listStudentSecureExamSessions listTeacherTestCycleRecords listTeamsNotices loadMyExtensionReasons
    loadMyReviewWork loadStudentCaseEvidence loadStudentConductEvidence
    lockPreproductionResetForProduction manageAssignmentLifecycle migrateAssignmentPrivacy
    migrateClassesFromPeriods migrateStudentAssignmentOverrides overrideStudentAssignmentGrade
    overrideStudentResponseGrade permanentlyDeleteStudent persistGradeTransferSnapshot
    postTeamsReportCards preflightTestCycleAssignment preflightTestCycleCandidate prepareTeamsNotices
    previewAssignmentContentUpgrade previewGraphFeatureRush previewInequalityRush previewLineGraph
    previewRecoveryContentUpgrade previewSystemsRush previewTeacherQuestionRepair
    previewTestCycleSecureItems proctorExamAction promoteQuestionToPathBank publishAssignmentToClassroom
    publishAssignmentToClassrooms publishClassroomMaterial publishLiveChallengeStandings
    publishTeamsSyncTargets publishTeamsSyncTargetsOnSchedule publishWeeklyPathGrades purgeExpiredLessonImports
    queueClassroomGradeCheckpoints queueClassroomSectionGradeCheckpoints queueFamilyMessages
    queueReleasedAssessmentGrades queueTeamsNotices reconcileAssignmentActivityProjection
    reconcileClassroomSectionGrades recordClosedPractice recordDisciplineIncident recordPrincipalReportSent
    recordSecureExamIntegrityEvent redeemClassReward redeemPracticePass reduceStudentAnswerHistory releaseTestCycleAnswers
    releaseTestCycleResults removeAssignmentClassroomPackage repairAssignmentQuestionWithAI repairCollapsedQuestions
    repairClassroomAssignmentPublications reportLiveChallengeProgress reportStudentDeviceQueue
    requestMyTeamsSend resetPreproductionTestData resetStudentPasscode resolveClassRewardRequest
    resolveDisciplineFormState resolveFamilyMessage resolveHeldSectionRecovery
    resolveStudentPersistenceHold resolveTeamsNotice resolveWeeklyPathGoalSnapshot
    retryAllClassroomGradeSyncs retryClassroomGradeSync retryLiveChallengeAchievementJobs
    reverseClassPointAward reviewLateAnswers reviewRetroactiveAccommodation revokeRewardGrant runTestCycleBulkAction
    runWeeklyPathClassroomSyncNow saveClass saveClassRewardCatalog saveClassroomCourseMapping
    saveDisciplineSettings saveSecureExamDraft saveTeamsNoticeDefault setAssignmentOverrideStorage
    setAssignmentReadScope setAssignmentRepairerAccess setClassStatus setDisciplineIncidentDetail
    setFamilyMessagingMode setLatePassClassPolicy setMyCcmrPlan setMyGoal setStudentAccountStatus
    setStudentAssignmentControls setStudentClass setStudentName setStudentPathIntervention
    setStudentSisId setTeacherAccess setTeamsLongGameNotices setTeamsNoticeSwitch setTeamsSyncCategory
    setTeamsSyncMakeup setTeamsSyncMakeupRule setTeamsSyncMatches setTeamsSyncPracticePass
    setTeamsSyncRemoval setTeamsSyncRoute setTeamsSyncSections setTeamsSyncSelection
    setTestCycleReducedItems setWeeklyPathClassroomSync shadowAssignmentKeys
    stampCreatedAskTeacherQuestion startLessonImport startLiveChallenge
    startMyMathPathSession startSecureExamSession storeLessonNotesPdf submitDisciplineFormsNow
    submitDisciplineFormsOnSchedule submitGraphFeatureRushAttempts submitLineGraphAttempts
    submitLiveChallengeResponse submitModelingLab submitPathResponse submitSecureExamResponse
    submitTestCycleCorrectionResponse suggestMyGoals swapChallengeDryRunRound sweepStudentResponseCheckpoints
    syncGradeToClassroom syncSectionGradeToClassroom syncStudentGrowthRewards teacherTestCycleAction
    teachingSettings teamsNoticeOutbox teamsSyncStep undoLatePassUse undoPracticePassRedemption unlinkStudentAccount
    updateAssignmentClassroomPublications updateLiveChallengePacing updateMyMathPathMasteryFromEvidence
    updateTestCycleAudience updateTestCycleAvailability updateTestCyclePolicy useLatePass
    voidDisciplineIncident withdrawQuestionFromPathBank writeLessonRules
  `.trim().split(/\s+/)),
});

const topLevel = (path) => String(path ?? '').split('/')[0];

/** The scope of a collection path, or null when the inventory does not list it. */
export const tenancyScopeOf = (path) => TENANCY_COLLECTIONS[String(path ?? '')] ?? null;

/** True when documents of this top-level collection belong to one district (undecided ones included). */
export const isDistrictCollection = (name) => {
  const scope = tenancyScopeOf(topLevel(name));
  return scope === TENANCY_SCOPES.DISTRICT || scope === TENANCY_SCOPES.UNDECIDED;
};

/** The top-level collections whose documents belong to one district, sorted. */
export const DISTRICT_COLLECTIONS = Object.freeze(Object.keys(TENANCY_COLLECTIONS).filter((path) => !path.includes('/') && isDistrictCollection(path)).sort());

/** 'platform', 'beforeDistrict' or 'district' for a deployed function; null when it is not listed. */
export const tenancyFunctionScope = (name) => {
  if (Object.hasOwn(TENANCY_FUNCTIONS.platform, name)) return 'platform';
  if (Object.hasOwn(TENANCY_FUNCTIONS.beforeDistrict, name)) return 'beforeDistrict';
  return TENANCY_FUNCTIONS.district.includes(name) ? 'district' : null;
};
