// THE CALLABLE ISOLATION BASELINE: EVERY CALLABLE, AND WHAT IS DONE WITH IT
// (callableIsolation.test.mjs; docs/plans/2026-12-10-callable-isolation-today.md).
//
// Each deployed callable is, exactly once, one of:
//
//   drive({ takes, data })  it takes the id of a district's record. `takes`
//                           names the fields of request.data that carry one;
//                           `data(A)` is the request a district B person
//                           sends with district A's ids (callableIsolationWorld.mjs).
//                           `prepare({ call, A })`, when the request needs
//                           what another call returns (a preview's plan
//                           hash), makes that call as district A's own
//                           teacher first; `data(A, prepared)` then uses it.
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

import { disciplineDateKey } from '../../../functions/shared/disciplineTracker.mjs';

export const drive = ({ takes, data, prepare = null, note = null }) => Object.freeze({ kind: 'drive', takes, data, prepare, note });
export const noRecordId = (why) => Object.freeze({ kind: 'noRecordId', why });
export const notYetDriven = (why) => Object.freeze({ kind: 'notYetDriven', why });

// A clarified prompt for question w1 of district A's assignment: a valid teacher repair.
const CLARIFIED_W1 = [{ questionId: 'w1', question: { questionId: 'w1', type: 'literal', prompt: 'Add 1/2 and 1/4. Write the sum as a fraction.', answer: '3/4', acceptedAnswers: ['3/4'] } }];

// Discipline's days, in the district's time zone: today, and a window that holds today and yesterday.
const today = () => disciplineDateKey(Date.now());
const lastWeek = () => disciplineDateKey(Date.now() - 7 * 86400000);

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
  // ---- authoringFunctions.js: authoring, repair and content upgrades of an assignment ----
  getAssignmentEvidenceSummary: { module: 'authoringFunctions.js', ...drive({ takes: ['assignmentId'], data: (A) => ({ assignmentId: A.assignment }) }) },
  manageAssignmentLifecycle: { module: 'authoringFunctions.js', ...drive({ takes: ['assignmentId'], data: (A) => ({ assignmentId: A.assignment, action: 'archive' }) }) },
  previewAssignmentContentUpgrade: { module: 'authoringFunctions.js', ...drive({ takes: ['assignmentId', 'targetAssignmentId'], data: (A) => ({ assignmentId: A.assignment, targetAssignmentId: A.release }) }) },
  commitAssignmentContentUpgrade: { module: 'authoringFunctions.js', ...drive({
    takes: ['assignmentId', 'targetAssignmentId'],
    prepare: ({ call, A }) => call('previewAssignmentContentUpgrade', { assignmentId: A.assignment, targetAssignmentId: A.release }),
    data: (A, preview) => ({
      assignmentId: A.assignment, targetAssignmentId: A.release, expectedPlanHash: preview?.planHash,
      expectedAssignmentRevision: preview?.liveAssignmentRevision, expectedTargetRevision: preview?.targetAssignmentRevision, fundamentalChoices: {},
    }),
  }) },
  previewRecoveryContentUpgrade: { module: 'authoringFunctions.js', ...drive({ takes: ['assignmentId'], data: (A) => ({ assignmentId: A.recoveryLesson }) }) },
  commitRecoveryContentUpgrade: { module: 'authoringFunctions.js', ...drive({
    takes: ['assignmentId'],
    prepare: ({ call, A }) => call('previewRecoveryContentUpgrade', { assignmentId: A.recoveryLesson }),
    data: (A, preview) => ({ assignmentId: A.recoveryLesson, expectedPlanHash: preview?.planHash }),
  }) },
  previewTeacherQuestionRepair: { module: 'authoringFunctions.js', ...drive({ takes: ['assignmentId'], data: (A) => ({ assignmentId: A.assignment, baseRevision: 1, replacements: CLARIFIED_W1 }) }) },
  commitTeacherQuestionRepair: { module: 'authoringFunctions.js', ...drive({
    takes: ['assignmentId'],
    prepare: ({ call, A }) => call('previewTeacherQuestionRepair', { assignmentId: A.assignment, baseRevision: 1, replacements: CLARIFIED_W1 }),
    data: (A, preview) => ({ assignmentId: A.assignment, baseRevision: 1, replacements: CLARIFIED_W1, expectedPlanHash: preview?.planHash }),
  }) },
  commitFullAssignmentRepair: { module: 'authoringFunctions.js', ...notYetDriven('Takes assignmentId. Only the platform administrator and designated repairers may call it (its own check; a platform tool, tied to no class), so no district owner can be the control; a valid request is a version-2 Full Assignment Audit packet, which this harness does not build yet. Tried: district B\'s teacher and student are refused (permission-denied).') },
  createAssignmentContentVersion: { module: 'authoringFunctions.js', ...notYetDriven('As commitFullAssignmentRepair: takes assignmentId; administrator and designated repairers only; needs a version-2 Full Assignment Audit packet. Tried: district B\'s teacher and student are refused (permission-denied).') },
  authorAssignmentWithAI: { module: 'authoringFunctions.js', ...noRecordId('Takes a prompt (and an optional enrichment request); writes a new draft of the caller\'s own. Its AI call is refused by the harness.') },
  repairAssignmentQuestionWithAI: { module: 'authoringFunctions.js', ...noRecordId('Takes a repair prompt only; returns a suggestion and names no record. Its AI call is refused by the harness.') },
  assignmentAiSelfTest: { module: 'authoringFunctions.js', ...noRecordId('The platform administrator\'s check that the AI service answers; takes no record id.') },
  saveTeamsNoticeDefault: { module: 'parentNoticeFunctions.js', ...noRecordId('Saves the caller\'s own default text (teamsNoticeSettings/{the caller\'s email}); takes no other record\'s id.') },
  setTeamsNoticeSwitch: { module: 'parentNoticeFunctions.js', ...noRecordId('The platform administrator\'s switch for the whole feature; takes no record id.') },

  // ---- disciplineFunctions.js: the Discipline Tracker, and messages to families through SchoolStatus ----
  recordDisciplineIncident: { module: 'disciplineFunctions.js', ...drive({ takes: ['classId', 'studentId'], data: (A) => ({ classId: A.class, studentId: A.student, tapId: 'isoTapRecord01', type: 'tardy' }) }) },
  voidDisciplineIncident: { module: 'disciplineFunctions.js', ...drive({ takes: ['incidentId'], data: (A) => ({ incidentId: A.unknownIncident }) }) },
  setDisciplineIncidentDetail: { module: 'disciplineFunctions.js', ...drive({ takes: ['incidentId'], data: (A) => ({ incidentId: A.unknownIncident, detail: 'noLanyard' }) }) },
  listDisciplineIncidents: { module: 'disciplineFunctions.js', ...drive({ takes: ['classId'], data: (A) => ({ classId: A.class, fromDateKey: lastWeek(), toDateKey: today() }) }) },
  loadStudentConductEvidence: { module: 'disciplineFunctions.js', ...drive({ takes: ['studentId'], data: (A) => ({ studentId: A.student, fromDateKey: lastWeek(), toDateKey: today() }) }) },
  submitDisciplineFormsNow: { module: 'disciplineFunctions.js', ...drive({ takes: ['classId'], data: (A) => ({ classId: A.class, dateKey: today() }) }) },
  resolveDisciplineFormState: { module: 'disciplineFunctions.js', ...drive({ takes: ['incidentIds'], data: (A) => ({ action: 'markSubmitted', incidentIds: [A.unknownIncident] }) }) },
  queueFamilyMessages: { module: 'disciplineFunctions.js', ...drive({ takes: ['classId', 'studentIds'], data: (A) => ({ classId: A.class, dateKey: today(), studentIds: [A.student] }) }) },
  resolveFamilyMessage: { module: 'disciplineFunctions.js', ...drive({ takes: ['messageId'], data: (A) => ({ messageId: A.queuedFamilyMessage, action: 'cancel' }) }) },
  familyMessageOutbox: { module: 'disciplineFunctions.js', ...drive({
    takes: ['messageId', 'attemptId'],
    data: (A) => ({ action: 'release', messageId: A.claimedFamilyMessage, attemptId: A.familyAttempt, runnerId: 'iso-a-runner', reason: 'isolation check' }),
  }) },
  recordPrincipalReportSent: { module: 'disciplineFunctions.js', ...drive({
    takes: ['students[].studentId'],
    data: (A) => ({ students: [{ studentId: A.student, coveredThroughMs: Date.now() - 3600000 }] }),
    note: 'Writes only to the caller\'s own settings (disciplineSettings/{the caller\'s email}), naming the student ids it was sent.',
  }) },
  getDisciplineSettings: { module: 'disciplineFunctions.js', ...noRecordId('Reads the caller\'s own settings (disciplineSettings/{the caller\'s email}); takes no record id.') },
  saveDisciplineSettings: { module: 'disciplineFunctions.js', ...noRecordId('Saves the caller\'s own settings (the principal\'s address and names); takes no record id.') },
  setFamilyMessagingMode: { module: 'disciplineFunctions.js', ...noRecordId('The platform administrator\'s switch for the whole feature (off, test, live, with test students\' district ids); takes no record\'s id.') },
});

/** Domain modules not reached yet, smallest first, each callable by name. */
export const PENDING_MODULES = Object.freeze({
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
