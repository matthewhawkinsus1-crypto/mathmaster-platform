// THE CALLABLE ISOLATION BASELINE: EVERY CALLABLE, AND WHAT IS DONE WITH IT
// (callableIsolation.test.mjs; docs/plans/2026-12-10-callable-isolation-today.md).
//
// Each deployed callable is, exactly once, one of:
//
//   drive({ takes, data })  it takes the id of a district's record. `takes`
//                           names the fields of request.data that carry one;
//                           `data(A)` is the request a district B person
//                           sends with district A's ids (callableIsolationWorld.mjs).
//   noRecordId(why)         it takes no id of a district's record (it works on
//                           the caller's own records only, or the platform's).
//   notYetDriven(why)       it takes one, but the harness cannot call it yet;
//                           why not. Never a silent skip.
//   PENDING_MODULES         a domain module not reached yet, by name: the
//                           baseline is built a module at a time, smallest
//                           first (the lead, 2026-12-10).
//
// tests/platform/callableIsolationCoverage.test.mjs fails when a deployed
// callable is in none of them, or in two. Pure: no Firebase here.

export const drive = ({ takes, data, note = null }) => Object.freeze({ kind: 'drive', takes, data, note });
export const noRecordId = (why) => Object.freeze({ kind: 'noRecordId', why });
export const notYetDriven = (why) => Object.freeze({ kind: 'notYetDriven', why });

/** Callable -> its module and what is done with it. */
export const CALLABLES = Object.freeze({
  // ---- platformFunctions.js: the platform's own health reporting ----
  platformBuildInfo: { module: 'platformFunctions.js', ...noRecordId('Says which build is deployed; reads and names no district record.') },
  reportClientCrashes: { module: 'platformFunctions.js', ...noRecordId('Counts crashes into the platform\'s health counters (closed-shape buckets); takes no record id.') },
  managePlatformHealthReporting: { module: 'platformFunctions.js', ...noRecordId('The platform\'s crash-reporting switch (status, set, purge); takes no record id.') },

  // ---- entry.js ----
  getLiveChallengeExperience: { module: 'entry.js', ...drive({ takes: ['roomId'], data: (A) => ({ roomId: A.room }) }) },
  configureLiveChallengeExperience: { module: 'entry.js', ...drive({ takes: ['roomId'], data: (A) => ({ roomId: A.room, speedInfluencePercent: 40, playerDisplayMode: 'realName' }) }) },
  authorHonorsAssignmentWithGemini: { module: 'entry.js', ...noRecordId('Takes a repair prompt only (and the caller\'s own build counter); names no district record. Its AI call is refused by the harness.') },

  // ---- parentNoticeFunctions.js: failure notices sent to families through TEAMS ----
  prepareTeamsNotices: { module: 'parentNoticeFunctions.js', ...drive({ takes: ['classId'], data: (A) => ({ classId: A.class, kind: 'failure' }) }) },
  queueTeamsNotices: { module: 'parentNoticeFunctions.js', ...drive({ takes: ['classId', 'studentIds'], data: (A) => ({ classId: A.class, kind: 'failure', studentIds: [A.student], subject: '', body: 'Your student is failing.', familyCount: 1 }) }) },
  listTeamsNotices: { module: 'parentNoticeFunctions.js', ...drive({ takes: ['classId'], data: (A) => ({ classId: A.noticeClass }) }) },
  resolveTeamsNotice: { module: 'parentNoticeFunctions.js', ...drive({ takes: ['jobId'], data: (A) => ({ jobId: A.queuedNoticeJob, action: 'cancel' }) }) },
  teamsNoticeOutbox: { module: 'parentNoticeFunctions.js', ...drive({ takes: ['jobId'], data: (A) => ({ action: 'release', jobId: A.claimedNoticeJob, attemptId: A.noticeAttempt, runnerId: 'iso-b-runner', reason: 'not used' }) }) },
  saveTeamsNoticeDefault: { module: 'parentNoticeFunctions.js', ...noRecordId('Saves the caller\'s own default text (teamsNoticeSettings/{the caller\'s email}); takes no other record\'s id.') },
  setTeamsNoticeSwitch: { module: 'parentNoticeFunctions.js', ...noRecordId('The platform administrator\'s switch for the whole feature; takes no record id.') },
});

/** Domain modules not reached yet, smallest first, each callable by name. */
export const PENDING_MODULES = Object.freeze({
  'authoringFunctions.js': [
    'assignmentAiSelfTest', 'authorAssignmentWithAI', 'commitAssignmentContentUpgrade', 'commitFullAssignmentRepair',
    'commitRecoveryContentUpgrade', 'commitTeacherQuestionRepair', 'createAssignmentContentVersion',
    'getAssignmentEvidenceSummary', 'manageAssignmentLifecycle', 'previewAssignmentContentUpgrade',
    'previewRecoveryContentUpgrade', 'previewTeacherQuestionRepair', 'repairAssignmentQuestionWithAI',
  ],
  'disciplineFunctions.js': [
    'familyMessageOutbox', 'getDisciplineSettings', 'listDisciplineIncidents', 'loadStudentConductEvidence',
    'queueFamilyMessages', 'recordDisciplineIncident', 'recordPrincipalReportSent', 'resolveDisciplineFormState',
    'resolveFamilyMessage', 'saveDisciplineSettings', 'setDisciplineIncidentDetail', 'setFamilyMessagingMode',
    'submitDisciplineFormsNow', 'voidDisciplineIncident',
  ],
  'rewardsFunctions.js': [
    'allowLatePassAfterSolutions', 'awardClassPoints', 'awardRewardGrant', 'checkLatePassUse', 'checkPracticePassUse',
    'getLatePassClassSummary', 'getStudentRewards', 'redeemClassReward', 'redeemPracticePass',
    'resolveClassRewardRequest', 'reverseClassPointAward', 'revokeRewardGrant', 'saveClassRewardCatalog',
    'setLatePassClassPolicy', 'syncStudentGrowthRewards', 'undoLatePassUse', 'undoPracticePassRedemption',
    'useLatePass',
  ],
  'classroomFunctions.js': [
    'ensureClassroomTopics', 'forceRepublishAssignmentToClassrooms', 'getAssignmentByLaunchId',
    'getClassroomConnectionStatus', 'getGoogleAuthUrl', 'getGoogleClassroomDiagnostics',
    'inspectClassroomPublication', 'linkClassroomRosterBatch', 'linkGoogleAccount', 'linkStudentToClassroom',
    'listClassroomCourseMappings', 'listClassroomGradeSyncs', 'listClassroomRosterLinks', 'listClassroomStudents',
    'listGoogleCourses', 'listPublishedAssignments', 'publishAssignmentToClassroom', 'publishAssignmentToClassrooms',
    'publishClassroomMaterial', 'removeAssignmentClassroomPackage', 'repairClassroomAssignmentPublications',
    'retryAllClassroomGradeSyncs', 'retryClassroomGradeSync', 'saveClassroomCourseMapping', 'storeLessonNotesPdf',
    'updateAssignmentClassroomPublications',
  ],
  'classroomSectionEntry.js': [
    'reconcileClassroomSectionGrades',
  ],
  'liveChallengeFunctions.js': [
    'advanceLiveChallenge', 'calibrateLiveChallengeClock', 'cancelLiveChallenge', 'closeLiveChallengeRound',
    'createChallengeDryRun', 'createLiveChallenge', 'discardChallengeDryRun', 'ensureLiveChallengeFinalStandings',
    'finishLiveChallenge', 'getGraphFeatureRushRound', 'getLineGraphRound', 'getLiveChallengeHostRoster',
    'getLiveChallengeMatchRecap', 'gradeChallengeDryRunResponse', 'joinLiveChallenge', 'previewGraphFeatureRush',
    'previewInequalityRush', 'previewLineGraph', 'previewSystemsRush', 'publishLiveChallengeStandings',
    'reportLiveChallengeProgress', 'startLiveChallenge', 'submitGraphFeatureRushAttempts', 'submitLineGraphAttempts',
    'submitLiveChallengeResponse', 'swapChallengeDryRunRound', 'updateLiveChallengePacing',
  ],
  'mathPathFunctions.js': [
    'diagnosePathSkill', 'getMyMathPathSkillProgress', 'getMyPathSessionRecap', 'getMyWeeklyPathCompletions',
    'getMyWeeklyPathHistory', 'getPathRuntimeStatus', 'getStudentWeeklyPathGoalSnapshot',
    'getTeacherWeeklyPathCompletions', 'getWeeklyPathClassroomSync', 'hydrateAssignmentCcmr',
    'initializeStarterPathQuestionBank', 'issueNextQuestion', 'promoteQuestionToPathBank', 'rebuildPathCoverage',
    'refreshBuiltInCoursePathBank', 'refreshReleasedAsvabPathBank', 'refreshReleasedCcmrPathBanks',
    'resolveWeeklyPathGoalSnapshot', 'runWeeklyPathClassroomSyncNow', 'seedPathQuestionBank', 'setMyCcmrPlan',
    'setStudentPathIntervention', 'setWeeklyPathClassroomSync', 'startMyMathPathSession', 'submitModelingLab',
    'submitPathResponse', 'withdrawQuestionFromPathBank',
  ],
  'accountsFunctions.js': [
    'assignStudentToTeacher', 'backfillRecordAuthorization', 'combineStudentAccounts', 'createStudentAccount',
    'issueClassJoinCode', 'listAdminAuditLog', 'listClassJoinCodes', 'listClasses', 'listSignInAccess',
    'lockPreproductionResetForProduction', 'migrateAssignmentPrivacy', 'migrateClassesFromPeriods',
    'migrateStudentAssignmentOverrides', 'permanentlyDeleteStudent', 'resetPreproductionTestData',
    'resetStudentPasscode', 'resolveSignedInRole', 'saveClass', 'setAssignmentOverrideStorage',
    'setAssignmentReadScope', 'setAssignmentRepairerAccess', 'setClassStatus', 'setStudentAccountStatus',
    'setStudentAssignmentControls', 'setStudentClass', 'setStudentName', 'setStudentSisId', 'setTeacherAccess',
    'studentSignIn', 'unlinkStudentAccount',
  ],
  'testCycleFunctions.js': [
    'adjustTestCycleGrade', 'assignTestCycleSessions', 'attachTestCycleContract', 'createSecureExamSession',
    'finalizeSecureExam', 'getStudentSecureExamReview', 'getStudentTestCycle', 'getTeacherTestCyclePlans',
    'getTestCycleOperation', 'gradeTestCyclePreviewItem', 'issueSecureExamQuestion',
    'issueTestCycleCorrectionQuestion', 'listProctorExamSessions', 'listStudentSecureExamSessions',
    'listTeacherTestCycleRecords', 'preflightTestCycleAssignment', 'preflightTestCycleCandidate',
    'previewTestCycleSecureItems', 'proctorExamAction', 'recordSecureExamIntegrityEvent', 'releaseTestCycleAnswers',
    'releaseTestCycleResults', 'runTestCycleBulkAction', 'saveSecureExamDraft', 'setTestCycleReducedItems',
    'startSecureExamSession', 'submitSecureExamResponse', 'submitTestCycleCorrectionResponse',
    'teacherTestCycleAction', 'updateTestCycleAudience', 'updateTestCycleAvailability', 'updateTestCyclePolicy',
  ],
  'gradingFunctions.js': [
    'advanceSectionRecovery', 'applyStudentAttendanceExtension', 'applyWorkspaceDraftRecovery',
    'confirmGradeTransferUploaded', 'familyOutreach', 'getClassTeamsOutlook', 'getMyTeamsGrades',
    'getStudentPersistenceRecoveryReport', 'getStudentTeamsGrades', 'getTeamsSyncMirror', 'getTeamsSyncState',
    'ingestStudentSubmissions', 'inspectStudentResponse', 'listGradeTransferState', 'loadMyExtensionReasons',
    'loadMyReviewWork', 'loadStudentCaseEvidence', 'overrideStudentAssignmentGrade', 'overrideStudentResponseGrade',
    'persistGradeTransferSnapshot', 'postTeamsReportCards', 'publishTeamsSyncTargets',
    'reconcileAssignmentActivityProjection', 'recordClosedPractice', 'reportStudentDeviceQueue', 'requestMyTeamsSend',
    'resolveHeldSectionRecovery', 'resolveStudentPersistenceHold', 'reviewRetroactiveAccommodation',
    'setTeamsLongGameNotices', 'setTeamsSyncCategory', 'setTeamsSyncMakeup', 'setTeamsSyncMakeupRule',
    'setTeamsSyncMatches', 'setTeamsSyncPracticePass', 'setTeamsSyncRemoval', 'setTeamsSyncRoute',
    'setTeamsSyncSections', 'setTeamsSyncSelection', 'sweepStudentResponseCheckpoints', 'teamsSyncStep',
  ],
});
