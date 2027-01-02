# The inventory: every function, rule, trigger and job, one row each

Made by program (`node slice-patches/cross-district-attack/inventory/build-inventory.mjs --write`), from the deployed functions of both codebases and the rules files as they are on this tree. Emulators and made-up districts only.

Rows: 445. event: 11; callable: 260; schedule: 17; https: 3; firestore rule: 152; storage rule: 1; realtime database rule: 1.

| Kind | Name | Where | State | Held by |
| --- | --- | --- | --- | --- |
| event | `absorbSharedStudentControls` | functions/accountsFunctions.js | not yet judged |  |
| callable | `adjustTestCycleGrade` | functions/testCycleFunctions.js | not yet judged |  |
| callable | `advanceLiveChallenge` | functions/liveChallengeFunctions.js | not yet judged |  |
| callable | `advanceSectionRecovery` | functions/gradingFunctions.js | not yet judged |  |
| callable | `allowLatePassAfterSolutions` | functions/rewardsFunctions.js | not yet judged |  |
| callable | `applyStudentAttendanceExtension` | functions/gradingFunctions.js | not yet judged |  |
| callable | `applyWorkspaceDraftRecovery` | functions/gradingFunctions.js | not yet judged |  |
| event | `archiveStudentPresenceSession` | functions/platformFunctions.js | not yet judged |  |
| callable | `assignmentAiSelfTest` | functions/authoringFunctions.js | not yet judged |  |
| callable | `assignStudentToTeacher` | functions/accountsFunctions.js | not yet judged |  |
| callable | `assignTestCycleSessions` | functions/testCycleFunctions.js | not yet judged |  |
| callable | `attachTestCycleContract` | functions/testCycleFunctions.js | not yet judged |  |
| callable | `authorAssignmentWithAI` | functions/authoringFunctions.js | not yet judged |  |
| callable | `authorHonorsAssignmentWithGemini` | functions/entry.js | not yet judged |  |
| callable | `awardClassPoints` | functions/rewardsFunctions.js | not yet judged |  |
| callable | `awardRewardGrant` | functions/rewardsFunctions.js | not yet judged |  |
| callable | `backfillRecordAuthorization` | functions/accountsFunctions.js | not yet judged |  |
| callable | `calibrateLiveChallengeClock` | functions/liveChallengeFunctions.js | not yet judged |  |
| callable | `cancelLiveChallenge` | functions/liveChallengeFunctions.js | not yet judged |  |
| callable | `checkLatePassUse` | functions/rewardsFunctions.js | not yet judged |  |
| callable | `checkPracticePassUse` | functions/rewardsFunctions.js | not yet judged |  |
| callable | `closeLiveChallengeRound` | functions/liveChallengeFunctions.js | not yet judged |  |
| schedule | `closeOverdueLiveChallengeRounds` | functions/liveChallengeFunctions.js | not yet judged |  |
| callable | `combineStudentAccounts` | functions/accountsFunctions.js | not yet judged |  |
| callable | `commitAssignmentContentUpgrade` | functions/authoringFunctions.js | not yet judged |  |
| callable | `commitFullAssignmentRepair` | functions/authoringFunctions.js | not yet judged |  |
| callable | `commitRecoveryContentUpgrade` | functions/authoringFunctions.js | not yet judged |  |
| callable | `commitTeacherQuestionRepair` | functions/authoringFunctions.js | not yet judged |  |
| callable | `configureLiveChallengeExperience` | functions/entry.js | not yet judged |  |
| callable | `confirmGradeTransferUploaded` | functions/gradingFunctions.js | not yet judged |  |
| event | `countReleasedResults` | functions/gradingFunctions.js | not yet judged |  |
| callable | `createAssignmentContentVersion` | functions/authoringFunctions.js | not yet judged |  |
| callable | `createChallengeDryRun` | functions/liveChallengeFunctions.js | not yet judged |  |
| callable | `createLiveChallenge` | functions/liveChallengeFunctions.js | not yet judged |  |
| callable | `createSecureExamSession` | functions/testCycleFunctions.js | not yet judged |  |
| callable | `createStudentAccount` | functions/accountsFunctions.js | not yet judged |  |
| schedule | `deleteExpiredStudentSpotlightFrames` | functions/platformFunctions.js | not yet judged |  |
| callable | `diagnosePathSkill` | functions/mathPathFunctions.js | not yet judged |  |
| callable | `discardChallengeDryRun` | functions/liveChallengeFunctions.js | not yet judged |  |
| callable | `discardLessonImport` | functions/lessonImportFunctions.js | not yet judged |  |
| callable | `draftAssignmentFromLesson` | functions/lessonImportFunctions.js | not yet judged |  |
| schedule | `drainClassroomPushQueue` | functions/ (entry chain) | not yet judged |  |
| callable | `ensureClassroomTopics` | functions/classroomFunctions.js | not yet judged |  |
| callable | `ensureLiveChallengeFinalStandings` | functions/liveChallengeFunctions.js | not yet judged |  |
| event | `expediteCheckpointsOnSectionClose` | functions/gradingFunctions.js | not yet judged |  |
| schedule | `expireAskTeacherQuestions` | functions/mathPathFunctions.js | not yet judged |  |
| schedule | `expireStaleStudentPresence` | functions/platformFunctions.js | not yet judged |  |
| callable | `familyMessageOutbox` | functions/disciplineFunctions.js | not yet judged |  |
| callable | `familyOutreach` | functions/gradingFunctions.js | not yet judged |  |
| schedule | `finalizeAbandonedSecureExams` | functions/testCycleFunctions.js | not yet judged |  |
| callable | `finalizeSecureExam` | functions/testCycleFunctions.js | not yet judged |  |
| schedule | `finalizeStudentResponseCheckpoints` | functions/gradingFunctions.js | not yet judged |  |
| schedule | `finishAccessMoves` | functions/accountsFunctions.js | not yet judged |  |
| callable | `finishLatePass` | functions/rewardsFunctions.js | not yet judged |  |
| callable | `finishLiveChallenge` | functions/liveChallengeFunctions.js | not yet judged |  |
| callable | `forceRepublishAssignmentToClassrooms` | functions/platformEntry.js | not yet judged |  |
| callable | `getAssignmentByLaunchId` | functions/classroomFunctions.js | not yet judged |  |
| callable | `getAssignmentEvidenceSummary` | functions/authoringFunctions.js | not yet judged |  |
| callable | `getClassroomConnectionStatus` | functions/classroomFunctions.js | not yet judged |  |
| callable | `getClassTeamsOutlook` | functions/gradingFunctions.js | not yet judged |  |
| callable | `getDisciplineSettings` | functions/disciplineFunctions.js | not yet judged |  |
| callable | `getGoogleAuthUrl` | functions/classroomFunctions.js | not yet judged |  |
| callable | `getGoogleClassroomDiagnostics` | functions/classroomFunctions.js | not yet judged |  |
| callable | `getGraphFeatureRushRound` | functions/liveChallengeFunctions.js | not yet judged |  |
| callable | `getLatePassClassSummary` | functions/rewardsFunctions.js | not yet judged |  |
| callable | `getLineGraphRound` | functions/liveChallengeFunctions.js | not yet judged |  |
| callable | `getLiveChallengeExperience` | functions/entry.js | not yet judged |  |
| callable | `getLiveChallengeHostRoster` | functions/liveChallengeFunctions.js | not yet judged |  |
| callable | `getLiveChallengeMatchRecap` | functions/liveChallengeFunctions.js | not yet judged |  |
| callable | `getMyGoal` | functions/mathPathFunctions.js | not yet judged |  |
| callable | `getMyMathPathSkillProgress` | functions/mathPathFunctions.js | not yet judged |  |
| callable | `getMyPathSessionRecap` | functions/mathPathFunctions.js | not yet judged |  |
| callable | `getMyTeamsGrades` | functions/gradingFunctions.js | not yet judged |  |
| callable | `getMyWeeklyPathCompletions` | functions/mathPathFunctions.js | not yet judged |  |
| callable | `getMyWeeklyPathHistory` | functions/mathPathFunctions.js | not yet judged |  |
| callable | `getPathRuntimeStatus` | functions/mathPathFunctions.js | not yet judged |  |
| callable | `getStudentPersistenceRecoveryReport` | functions/gradingFunctions.js | not yet judged |  |
| callable | `getStudentRewards` | functions/rewardsFunctions.js | not yet judged |  |
| callable | `getStudentSecureExamReview` | functions/testCycleFunctions.js | not yet judged |  |
| callable | `getStudentTeamsGrades` | functions/gradingFunctions.js | not yet judged |  |
| callable | `getStudentTestCycle` | functions/testCycleFunctions.js | not yet judged |  |
| callable | `getStudentWeeklyPathGoalSnapshot` | functions/mathPathFunctions.js | not yet judged |  |
| callable | `getTeacherTestCyclePlans` | functions/testCycleFunctions.js | not yet judged |  |
| callable | `getTeacherWeeklyPathCompletions` | functions/mathPathFunctions.js | not yet judged |  |
| callable | `getTeamsSyncMirror` | functions/gradingFunctions.js | not yet judged |  |
| callable | `getTeamsSyncState` | functions/gradingFunctions.js | not yet judged |  |
| callable | `getTestCycleOperation` | functions/testCycleFunctions.js | not yet judged |  |
| callable | `getTestItemAnalysis` | functions/testCycleFunctions.js | not yet judged |  |
| callable | `getWeeklyPathClassroomSync` | functions/mathPathFunctions.js | not yet judged |  |
| callable | `gradeChallengeDryRunResponse` | functions/liveChallengeFunctions.js | not yet judged |  |
| callable | `gradeTestCyclePreviewItem` | functions/testCycleFunctions.js | not yet judged |  |
| callable | `hydrateAssignmentCcmr` | functions/mathPathFunctions.js | not yet judged |  |
| callable | `ingestStudentSubmissions` | functions/gradingFunctions.js | not yet judged |  |
| callable | `initializeStarterPathQuestionBank` | functions/mathPathFunctions.js | not yet judged |  |
| callable | `inspectClassroomPublication` | functions/classroomFunctions.js | not yet judged |  |
| callable | `inspectStudentResponse` | functions/gradingFunctions.js | not yet judged |  |
| callable | `issueClassJoinCode` | functions/accountsFunctions.js | not yet judged |  |
| callable | `issueNextQuestion` | functions/mathPathFunctions.js | not yet judged |  |
| callable | `issueSecureExamQuestion` | functions/testCycleFunctions.js | not yet judged |  |
| callable | `issueTestCycleCorrectionQuestion` | functions/testCycleFunctions.js | not yet judged |  |
| callable | `joinLiveChallenge` | functions/liveChallengeFunctions.js | not yet judged |  |
| callable | `linkClassroomRosterBatch` | functions/classroomFunctions.js | not yet judged |  |
| callable | `linkGoogleAccount` | functions/classroomFunctions.js | not yet judged |  |
| callable | `linkStudentToClassroom` | functions/classroomFunctions.js | not yet judged |  |
| callable | `listAdminAuditLog` | functions/accountsFunctions.js | not yet judged |  |
| callable | `listClasses` | functions/accountsFunctions.js | not yet judged |  |
| callable | `listClassJoinCodes` | functions/accountsFunctions.js | not yet judged |  |
| callable | `listClassroomCourseMappings` | functions/classroomFunctions.js | not yet judged |  |
| callable | `listClassroomGradeSyncs` | functions/classroomFunctions.js | not yet judged |  |
| callable | `listClassroomRosterLinks` | functions/classroomFunctions.js | not yet judged |  |
| callable | `listClassroomStudents` | functions/classroomFunctions.js | not yet judged |  |
| callable | `listClassTechniqueStages` | functions/gradingFunctions.js | not yet judged |  |
| callable | `listDisciplineIncidents` | functions/disciplineFunctions.js | not yet judged |  |
| callable | `listGoogleCourses` | functions/classroomFunctions.js | not yet judged |  |
| callable | `listGradeTransferState` | functions/gradingFunctions.js | not yet judged |  |
| callable | `listProctorExamSessions` | functions/testCycleFunctions.js | not yet judged |  |
| callable | `listPublishedAssignments` | functions/classroomFunctions.js | not yet judged |  |
| callable | `listSignInAccess` | functions/accountsFunctions.js | not yet judged |  |
| callable | `listStudentSecureExamSessions` | functions/testCycleFunctions.js | not yet judged |  |
| callable | `listTeacherTestCycleRecords` | functions/testCycleFunctions.js | not yet judged |  |
| callable | `listTeamsNotices` | functions/parentNoticeFunctions.js | not yet judged |  |
| callable | `loadMyExtensionReasons` | functions/gradingFunctions.js | not yet judged |  |
| callable | `loadMyReviewWork` | functions/gradingFunctions.js | not yet judged |  |
| callable | `loadStudentCaseEvidence` | functions/gradingFunctions.js | not yet judged |  |
| callable | `loadStudentConductEvidence` | functions/disciplineFunctions.js | not yet judged |  |
| callable | `lockPreproductionResetForProduction` | functions/accountsFunctions.js | not yet judged |  |
| callable | `manageAssignmentLifecycle` | functions/authoringFunctions.js | not yet judged |  |
| callable | `managePlatformHealthReporting` | functions/platformFunctions.js | not yet judged |  |
| callable | `migrateAssignmentPrivacy` | functions/accountsFunctions.js | not yet judged |  |
| callable | `migrateClassesFromPeriods` | functions/accountsFunctions.js | not yet judged |  |
| callable | `migrateStudentAssignmentOverrides` | functions/accountsFunctions.js | not yet judged |  |
| https | `oauthCallback` | functions/classroomFunctions.js | not yet judged |  |
| callable | `overrideStudentAssignmentGrade` | functions/gradingFunctions.js | not yet judged |  |
| callable | `overrideStudentResponseGrade` | functions/gradingFunctions.js | not yet judged |  |
| callable | `permanentlyDeleteStudent` | functions/accountsFunctions.js | not yet judged |  |
| callable | `persistGradeTransferSnapshot` | functions/gradingFunctions.js | not yet judged |  |
| callable | `platformBuildInfo` | functions/platformFunctions.js | not yet judged |  |
| callable | `postTeamsReportCards` | functions/gradingFunctions.js | not yet judged |  |
| callable | `preflightTestCycleAssignment` | functions/testCycleFunctions.js | not yet judged |  |
| callable | `preflightTestCycleCandidate` | functions/testCycleFunctions.js | not yet judged |  |
| callable | `prepareTeamsNotices` | functions/parentNoticeFunctions.js | not yet judged |  |
| callable | `previewAssignmentContentUpgrade` | functions/authoringFunctions.js | not yet judged |  |
| callable | `previewGraphFeatureRush` | functions/liveChallengeFunctions.js | not yet judged |  |
| callable | `previewInequalityRush` | functions/liveChallengeFunctions.js | not yet judged |  |
| callable | `previewLineGraph` | functions/liveChallengeFunctions.js | not yet judged |  |
| callable | `previewRecoveryContentUpgrade` | functions/authoringFunctions.js | not yet judged |  |
| callable | `previewSystemsRush` | functions/liveChallengeFunctions.js | not yet judged |  |
| callable | `previewTeacherQuestionRepair` | functions/authoringFunctions.js | not yet judged |  |
| callable | `previewTestCycleSecureItems` | functions/testCycleFunctions.js | not yet judged |  |
| callable | `proctorExamAction` | functions/testCycleFunctions.js | not yet judged |  |
| callable | `promoteQuestionToPathBank` | functions/mathPathFunctions.js | not yet judged |  |
| schedule | `prunePlatformHealth` | functions/platformFunctions.js | not yet judged |  |
| callable | `publishAssignmentToClassroom` | functions/classroomFunctions.js | not yet judged |  |
| callable | `publishAssignmentToClassrooms` | functions/platformEntry.js | not yet judged |  |
| callable | `publishClassroomMaterial` | functions/classroomFunctions.js | not yet judged |  |
| callable | `publishLiveChallengeStandings` | functions/liveChallengeFunctions.js | not yet judged |  |
| callable | `publishTeamsSyncTargets` | functions/gradingFunctions.js | not yet judged |  |
| schedule | `publishTeamsSyncTargetsOnSchedule` | functions/gradingFunctions.js | not yet judged |  |
| schedule | `publishWeeklyPathGrades` | functions/mathPathFunctions.js | not yet judged |  |
| schedule | `purgeExpiredLessonImports` | functions/lessonImportFunctions.js | not yet judged |  |
| schedule | `queueClassroomGradeCheckpoints` | functions/classroomFunctions.js | not yet judged |  |
| schedule | `queueClassroomSectionGradeCheckpoints` | functions/ (entry chain) | not yet judged |  |
| callable | `queueFamilyMessages` | functions/disciplineFunctions.js | not yet judged |  |
| event | `queueReleasedAssessmentGrades` | functions/classroomFunctions.js | not yet judged |  |
| callable | `queueTeamsNotices` | functions/parentNoticeFunctions.js | not yet judged |  |
| callable | `rebuildPathCoverage` | functions/mathPathFunctions.js | not yet judged |  |
| callable | `reconcileAssignmentActivityProjection` | functions/gradingFunctions.js | not yet judged |  |
| callable | `reconcileClassroomSectionGrades` | functions/ (entry chain) | not yet judged |  |
| callable | `recordClosedPractice` | functions/gradingFunctions.js | not yet judged |  |
| callable | `recordDisciplineIncident` | functions/disciplineFunctions.js | not yet judged |  |
| callable | `recordPrincipalReportSent` | functions/disciplineFunctions.js | not yet judged |  |
| callable | `recordSecureExamIntegrityEvent` | functions/testCycleFunctions.js | not yet judged |  |
| callable | `redeemClassReward` | functions/rewardsFunctions.js | not yet judged |  |
| callable | `redeemPracticePass` | functions/rewardsFunctions.js | not yet judged |  |
| schedule | `reduceStudentAnswerHistory` | functions/platformFunctions.js | not yet judged |  |
| callable | `refreshBuiltInCoursePathBank` | functions/mathPathFunctions.js | not yet judged |  |
| callable | `refreshReleasedAsvabPathBank` | functions/mathPathFunctions.js | not yet judged |  |
| callable | `refreshReleasedCcmrPathBanks` | functions/mathPathFunctions.js | not yet judged |  |
| callable | `releaseTestCycleAnswers` | functions/testCycleFunctions.js | not yet judged |  |
| callable | `releaseTestCycleResults` | functions/testCycleFunctions.js | not yet judged |  |
| callable | `removeAssignmentClassroomPackage` | functions/classroomFunctions.js | not yet judged |  |
| callable | `removeTestQuestionsFromPathBank` | functions/mathPathFunctions.js | not yet judged |  |
| callable | `repairAssignmentQuestionWithAI` | functions/authoringFunctions.js | not yet judged |  |
| callable | `repairClassroomAssignmentPublications` | functions/classroomFunctions.js | not yet judged |  |
| callable | `repairCollapsedQuestions` | functions/authoringFunctions.js | not yet judged |  |
| callable | `reportClientCrashes` | functions/platformFunctions.js | not yet judged |  |
| callable | `reportLiveChallengeProgress` | functions/liveChallengeFunctions.js | not yet judged |  |
| callable | `reportStudentDeviceQueue` | functions/gradingFunctions.js | not yet judged |  |
| callable | `requestMyTeamsSend` | functions/gradingFunctions.js | not yet judged |  |
| callable | `resetPreproductionTestData` | functions/accountsFunctions.js | not yet judged |  |
| callable | `resetStudentPasscode` | functions/accountsFunctions.js | not yet judged |  |
| callable | `resolveClassRewardRequest` | functions/rewardsFunctions.js | not yet judged |  |
| https | `resolveClassroomSectionLaunchToken` | functions/ (entry chain) | not yet judged |  |
| callable | `resolveDisciplineFormState` | functions/disciplineFunctions.js | not yet judged |  |
| callable | `resolveFamilyMessage` | functions/disciplineFunctions.js | not yet judged |  |
| callable | `resolveHeldSectionRecovery` | functions/gradingFunctions.js | not yet judged |  |
| https | `resolveLaunchToken` | functions/classroomFunctions.js | not yet judged |  |
| callable | `resolveSignedInRole` | functions/accountsFunctions.js | not yet judged |  |
| callable | `resolveStudentPersistenceHold` | functions/gradingFunctions.js | not yet judged |  |
| callable | `resolveTeamsNotice` | functions/parentNoticeFunctions.js | not yet judged |  |
| callable | `resolveWeeklyPathGoalSnapshot` | functions/mathPathFunctions.js | not yet judged |  |
| callable | `retryAllClassroomGradeSyncs` | functions/classroomFunctions.js | not yet judged |  |
| callable | `retryClassroomGradeSync` | functions/classroomFunctions.js | not yet judged |  |
| schedule | `retryLiveChallengeAchievementJobs` | functions/liveChallengeFunctions.js | not yet judged |  |
| callable | `reverseClassPointAward` | functions/rewardsFunctions.js | not yet judged |  |
| callable | `reviewLateAnswers` | functions/gradingFunctions.js | not yet judged |  |
| callable | `reviewRetroactiveAccommodation` | functions/gradingFunctions.js | not yet judged |  |
| callable | `revokeRewardGrant` | functions/rewardsFunctions.js | not yet judged |  |
| callable | `runTestCycleBulkAction` | functions/testCycleFunctions.js | not yet judged |  |
| callable | `runWeeklyPathClassroomSyncNow` | functions/mathPathFunctions.js | not yet judged |  |
| callable | `saveClass` | functions/accountsFunctions.js | not yet judged |  |
| callable | `saveClassRewardCatalog` | functions/rewardsFunctions.js | not yet judged |  |
| callable | `saveClassroomCourseMapping` | functions/classroomFunctions.js | not yet judged |  |
| callable | `saveDisciplineSettings` | functions/disciplineFunctions.js | not yet judged |  |
| callable | `saveSecureExamDraft` | functions/testCycleFunctions.js | not yet judged |  |
| callable | `saveTeamsNoticeDefault` | functions/parentNoticeFunctions.js | not yet judged |  |
| callable | `seedPathQuestionBank` | functions/mathPathFunctions.js | not yet judged |  |
| callable | `setAssignmentOverrideStorage` | functions/accountsFunctions.js | not yet judged |  |
| callable | `setAssignmentReadScope` | functions/accountsFunctions.js | not yet judged |  |
| callable | `setAssignmentRepairerAccess` | functions/accountsFunctions.js | not yet judged |  |
| callable | `setClassStatus` | functions/accountsFunctions.js | not yet judged |  |
| callable | `setDisciplineIncidentDetail` | functions/disciplineFunctions.js | not yet judged |  |
| callable | `setFamilyMessagingMode` | functions/disciplineFunctions.js | not yet judged |  |
| callable | `setLatePassClassPolicy` | functions/rewardsFunctions.js | not yet judged |  |
| callable | `setMyCcmrPlan` | functions/mathPathFunctions.js | not yet judged |  |
| callable | `setMyGoal` | functions/mathPathFunctions.js | not yet judged |  |
| callable | `setStudentAccountStatus` | functions/accountsFunctions.js | not yet judged |  |
| callable | `setStudentAssignmentControls` | functions/accountsFunctions.js | not yet judged |  |
| callable | `setStudentClass` | functions/accountsFunctions.js | not yet judged |  |
| callable | `setStudentDataCaptureSwitch` | functions/platformFunctions.js | not yet judged |  |
| callable | `setStudentName` | functions/accountsFunctions.js | not yet judged |  |
| callable | `setStudentPathIntervention` | functions/mathPathFunctions.js | not yet judged |  |
| callable | `setStudentSisId` | functions/accountsFunctions.js | not yet judged |  |
| callable | `setTeacherAccess` | functions/accountsFunctions.js | not yet judged |  |
| callable | `setTeamsLongGameNotices` | functions/gradingFunctions.js | not yet judged |  |
| callable | `setTeamsNoticeSwitch` | functions/parentNoticeFunctions.js | not yet judged |  |
| callable | `setTeamsSyncCategory` | functions/gradingFunctions.js | not yet judged |  |
| callable | `setTeamsSyncMakeup` | functions/gradingFunctions.js | not yet judged |  |
| callable | `setTeamsSyncMakeupRule` | functions/gradingFunctions.js | not yet judged |  |
| callable | `setTeamsSyncMatches` | functions/gradingFunctions.js | not yet judged |  |
| callable | `setTeamsSyncPracticePass` | functions/gradingFunctions.js | not yet judged |  |
| callable | `setTeamsSyncRemoval` | functions/gradingFunctions.js | not yet judged |  |
| callable | `setTeamsSyncRoute` | functions/gradingFunctions.js | not yet judged |  |
| callable | `setTeamsSyncSections` | functions/gradingFunctions.js | not yet judged |  |
| callable | `setTeamsSyncSelection` | functions/gradingFunctions.js | not yet judged |  |
| callable | `setTestCycleReducedItems` | functions/testCycleFunctions.js | not yet judged |  |
| callable | `setWeeklyPathClassroomSync` | functions/mathPathFunctions.js | not yet judged |  |
| event | `shadowAssignmentKeys` | functions/entry.js | not yet judged |  |
| event | `stampCreatedAskTeacherQuestion` | functions/platformFunctions.js | not yet judged |  |
| callable | `startLessonImport` | functions/lessonImportFunctions.js | not yet judged |  |
| callable | `startLiveChallenge` | functions/liveChallengeFunctions.js | not yet judged |  |
| callable | `startMyMathPathSession` | functions/mathPathFunctions.js | not yet judged |  |
| callable | `startSecureExamSession` | functions/testCycleFunctions.js | not yet judged |  |
| callable | `storeLessonNotesPdf` | functions/classroomFunctions.js | not yet judged |  |
| callable | `studentSignIn` | functions/accountsFunctions.js | not yet judged |  |
| callable | `submitDisciplineFormsNow` | functions/disciplineFunctions.js | not yet judged |  |
| schedule | `submitDisciplineFormsOnSchedule` | functions/disciplineFunctions.js | not yet judged |  |
| callable | `submitGraphFeatureRushAttempts` | functions/liveChallengeFunctions.js | not yet judged |  |
| callable | `submitLineGraphAttempts` | functions/liveChallengeFunctions.js | not yet judged |  |
| callable | `submitLiveChallengeResponse` | functions/liveChallengeFunctions.js | not yet judged |  |
| callable | `submitModelingLab` | functions/mathPathFunctions.js | not yet judged |  |
| callable | `submitPathResponse` | functions/mathPathFunctions.js | not yet judged |  |
| callable | `submitSecureExamResponse` | functions/testCycleFunctions.js | not yet judged |  |
| callable | `submitTestCycleCorrectionResponse` | functions/testCycleFunctions.js | not yet judged |  |
| callable | `suggestMyGoals` | functions/mathPathFunctions.js | not yet judged |  |
| callable | `swapChallengeDryRunRound` | functions/liveChallengeFunctions.js | not yet judged |  |
| callable | `sweepStudentResponseCheckpoints` | functions/gradingFunctions.js | not yet judged |  |
| event | `syncGradeToClassroom` | functions/classroomFunctions.js | not yet judged |  |
| event | `syncSectionGradeToClassroom` | functions/ (entry chain) | not yet judged |  |
| callable | `syncStudentGrowthRewards` | functions/rewardsFunctions.js | not yet judged |  |
| callable | `teacherTestCycleAction` | functions/testCycleFunctions.js | not yet judged |  |
| callable | `teachingSettings` | functions/teachingSettingsFunctions.js | not yet judged |  |
| callable | `teamsNoticeOutbox` | functions/parentNoticeFunctions.js | not yet judged |  |
| callable | `teamsSyncStep` | functions/gradingFunctions.js | not yet judged |  |
| callable | `undoLatePassUse` | functions/rewardsFunctions.js | not yet judged |  |
| callable | `undoPracticePassRedemption` | functions/rewardsFunctions.js | not yet judged |  |
| callable | `unlinkStudentAccount` | functions/accountsFunctions.js | not yet judged |  |
| callable | `updateAssignmentClassroomPublications` | functions/classroomFunctions.js | not yet judged |  |
| callable | `updateLiveChallengePacing` | functions/liveChallengeFunctions.js | not yet judged |  |
| event | `updateMyMathPathMasteryFromEvidence` | functions/mathPathFunctions.js | not yet judged |  |
| callable | `updateTestCycleAudience` | functions/testCycleFunctions.js | not yet judged |  |
| callable | `updateTestCycleAvailability` | functions/testCycleFunctions.js | not yet judged |  |
| callable | `updateTestCyclePolicy` | functions/testCycleFunctions.js | not yet judged |  |
| callable | `useLatePass` | functions/rewardsFunctions.js | not yet judged |  |
| callable | `voidDisciplineIncident` | functions/disciplineFunctions.js | not yet judged |  |
| callable | `withdrawQuestionFromPathBank` | functions/mathPathFunctions.js | not yet judged |  |
| event | `writeLessonRules` | functions/teachingSettingsFunctions.js | not yet judged |  |
| callable | `getCoursePathReleaseStatusV2` | functions-path-admin/index.js | not yet judged |  |
| callable | `publishCoursePathReleaseV2` | functions-path-admin/index.js | not yet judged |  |
| callable | `resumeCoursePathReleaseV2` | functions-path-admin/index.js | not yet judged |  |
| callable | `getCoursePathReleaseJobV2` | functions-path-admin/index.js | not yet judged |  |
| firestore rule | `/liveChallengeAchievementJobs/{jobId}` | firestore.rules:5 | not yet judged |  |
| firestore rule | `/grades/{studentId}` | firestore.rules:1178 | not yet judged |  |
| firestore rule | `/grades/{studentId}/responseDetail/{assignmentId}` | firestore.rules:1223 | not yet judged |  |
| firestore rule | `/grades/{studentId}/supportProfileRevisions/{revisionId}` | firestore.rules:1237 | not yet judged |  |
| firestore rule | `/grades/{studentId}/accommodationAdjustments/{eventId}` | firestore.rules:1244 | not yet judged |  |
| firestore rule | `/grades/{studentId}/supportEvidence/{eventId}` | firestore.rules:1252 | not yet judged |  |
| firestore rule | `/grades/{studentId}/supportServiceLog/{entryId}` | firestore.rules:1262 | not yet judged |  |
| firestore rule | `/grades/{studentId}/sisGradebookSnapshots/{snapshotId}` | firestore.rules:1271 | not yet judged |  |
| firestore rule | `/grades/{studentId}/attendanceExtensionGrants/{grantId}` | firestore.rules:1284 | not yet judged |  |
| firestore rule | `/grades/{studentId}/assignmentOverrideEvents/{eventId}` | firestore.rules:1294 | not yet judged |  |
| firestore rule | `/grades/{studentId}/engagementMinutes/{ledgerId}` | firestore.rules:1301 | not yet judged |  |
| firestore rule | `/grades/{studentId}/attemptSignals/{signalId}` | firestore.rules:1320 | not yet judged |  |
| firestore rule | `/grades/{studentId}/gradeOverrideAudits/{auditId}` | firestore.rules:1332 | not yet judged |  |
| firestore rule | `/grades/{studentId}/responseInspectionEvidence/{evidenceId}` | firestore.rules:1339 | not yet judged |  |
| firestore rule | `/grades/{studentId}/scratchpads/{scratchpadId}` | firestore.rules:1343 | not yet judged |  |
| firestore rule | `/grades/{studentId}/evidenceEvents/{eventId}` | firestore.rules:1358 | not yet judged |  |
| firestore rule | `/grades/{studentId}/heldEvidenceEvents/{eventId}` | firestore.rules:1367 | not yet judged |  |
| firestore rule | `/grades/{studentId}/misconceptionEvidence/{recordId}` | firestore.rules:1379 | not yet judged |  |
| firestore rule | `/studentSupportEvents/{eventId}` | firestore.rules:1393 | not yet judged |  |
| firestore rule | `/parentContactLogs/{contactId}` | firestore.rules:1425 | not yet judged |  |
| firestore rule | `/studentPathInterventions/{studentId}` | firestore.rules:1456 | not yet judged |  |
| firestore rule | `/studentCcmrPlans/{studentId}` | firestore.rules:1470 | not yet judged |  |
| firestore rule | `/studentGoals/{goalId}` | firestore.rules:1485 | not yet judged |  |
| firestore rule | `/studentGoalCheckIns/{checkInId}` | firestore.rules:1486 | not yet judged |  |
| firestore rule | `/studentGoalWords/{goalId}` | firestore.rules:1489 | not yet judged |  |
| firestore rule | `/studentSessionSummaries/{summaryId}` | firestore.rules:1494 | not yet judged |  |
| firestore rule | `/classPointAccounts/{accountId}` | firestore.rules:1517 | not yet judged |  |
| firestore rule | `/classPointTransactions/{transactionId}` | firestore.rules:1531 | not yet judged |  |
| firestore rule | `/classPointIdempotencyKeys/{idempotencyKey}` | firestore.rules:1541 | not yet judged |  |
| firestore rule | `/classPointRewardRedemptions/{redemptionId}` | firestore.rules:1553 | not yet judged |  |
| firestore rule | `/rewardGrants/{grantId}` | firestore.rules:1567 | not yet judged |  |
| firestore rule | `/classRewardCatalogs/{classId}` | firestore.rules:1600 | not yet judged |  |
| firestore rule | `/latePassUses/{useId}` | firestore.rules:1613 | not yet judged |  |
| firestore rule | `/latePassClassPolicies/{classId}` | firestore.rules:1622 | not yet judged |  |
| firestore rule | `/classRewardRequests/{requestDocId}` | firestore.rules:1632 | not yet judged |  |
| firestore rule | `/presence/{studentId}` | firestore.rules:1645 | not yet judged |  |
| firestore rule | `/helpAcknowledgements/{studentId}` | firestore.rules:1666 | not yet judged |  |
| firestore rule | `/askTeacherQuestions/{questionId}` | firestore.rules:1788 | not yet judged |  |
| firestore rule | `/walkthroughSessions/{sessionId}` | firestore.rules:1834 | not yet judged |  |
| firestore rule | `/liveSpotlightRequests/{requestId}` | firestore.rules:1894 | not yet judged |  |
| firestore rule | `/liveSpotlightFrames/{requestId}` | firestore.rules:1938 | not yet judged |  |
| firestore rule | `/liveChallengeInvites/{studentId}` | firestore.rules:1982 | not yet judged |  |
| firestore rule | `/liveChallengeRooms/{roomId}` | firestore.rules:1987 | not yet judged |  |
| firestore rule | `/liveChallengeRooms/{roomId}/players/{playerKey}` | firestore.rules:2009 | not yet judged |  |
| firestore rule | `/liveChallengeRooms/{roomId}/standings/{snapshotId}` | firestore.rules:2022 | not yet judged |  |
| firestore rule | `/liveChallengeRooms/{roomId}/rounds/{roundIndex}` | firestore.rules:2035 | not yet judged |  |
| firestore rule | `/liveChallengeRooms/{roomId}/hostRounds/{roundIndex}` | firestore.rules:2047 | not yet judged |  |
| firestore rule | `/liveChallengeRooms/{roomId}/playerSummaries/{studentId}` | firestore.rules:2057 | not yet judged |  |
| firestore rule | `/liveChallengeRooms/{roomId}/solutions/{roundIndex}` | firestore.rules:2070 | not yet judged |  |
| firestore rule | `/liveChallengeRooms/{roomId}/diagnostics/{playerKey}` | firestore.rules:2081 | not yet judged |  |
| firestore rule | `/liveChallengeTeacherActive/{teacherEmail}` | firestore.rules:2090 | not yet judged |  |
| firestore rule | `/liveChallengeReports/{roomId}` | firestore.rules:2103 | not yet judged |  |
| firestore rule | `/liveChallengeClassMemory/{memoryId}` | firestore.rules:2115 | not yet judged |  |
| firestore rule | `/liveChallengeDryRuns/{dryRunId}` | firestore.rules:2126 | not yet judged |  |
| firestore rule | `/liveChallengeMatchResults/{roomId}` | firestore.rules:2134 | not yet judged |  |
| firestore rule | `/liveChallengePrivate/{roomId}` | firestore.rules:2140 | not yet judged |  |
| firestore rule | `/liveChallengePrivate/{roomId}/{document=**}` | firestore.rules:2143 | not yet judged |  |
| firestore rule | `/pathHistory/{studentId}` | firestore.rules:2153 | not yet judged |  |
| firestore rule | `/assignments/{assignmentId}` | firestore.rules:2387 | not yet judged |  |
| firestore rule | `/studentAssignmentOverrides/{overrideId}` | firestore.rules:2440 | not yet judged |  |
| firestore rule | `/assignmentOverrideArchives/{archiveId}` | firestore.rules:2449 | not yet judged |  |
| firestore rule | `/platformMigrations/{migrationId}` | firestore.rules:2454 | not yet judged |  |
| firestore rule | `/assignmentKeys/{assignmentId}` | firestore.rules:2477 | not yet judged |  |
| firestore rule | `/studentResponseCheckpoints/{checkpointId}` | firestore.rules:2517 | not yet judged |  |
| firestore rule | `/studentAnswerHistory/{recordId}` | firestore.rules:2593 | not yet judged |  |
| firestore rule | `/studentWorkspaceDrafts/{draftId}` | firestore.rules:2597 | not yet judged |  |
| firestore rule | `/studentSubmissionReceipts/{receiptId}` | firestore.rules:2640 | not yet judged |  |
| firestore rule | `/studentDevicePersistenceReports/{reportId}` | firestore.rules:2660 | not yet judged |  |
| firestore rule | `/studentPersistenceResolutions/{resolutionId}` | firestore.rules:2687 | not yet judged |  |
| firestore rule | `/assignmentAuthoringDrafts/{draftId}` | firestore.rules:2696 | not yet judged |  |
| firestore rule | `/assignmentQuestionReviews/{reviewId}` | firestore.rules:2717 | not yet judged |  |
| firestore rule | `/assignmentReviewScreenshots/{screenshotId}` | firestore.rules:2744 | not yet judged |  |
| firestore rule | `/settings/{docId}` | firestore.rules:2791 | not yet judged |  |
| firestore rule | `/teacherPreferences/{teacherUid}` | firestore.rules:2805 | not yet judged |  |
| firestore rule | `/platformFlags/{flagId}` | firestore.rules:2819 | not yet judged |  |
| firestore rule | `/platformHealthDaily/{day}` | firestore.rules:2838 | not yet judged |  |
| firestore rule | `/platformHealthReporters/{reporterId}` | firestore.rules:2842 | not yet judged |  |
| firestore rule | `/classes/{classId}` | firestore.rules:2848 | not yet judged |  |
| firestore rule | `/classes/{classId}/classPointAnnouncements/{announcementId}` | firestore.rules:2861 | not yet judged |  |
| firestore rule | `/pathQuestionBank/{questionId}` | firestore.rules:2878 | not yet judged |  |
| firestore rule | `/secureTestQuestions/{questionId}` | firestore.rules:2887 | not yet judged |  |
| firestore rule | `/pathCoverage/{courseId}` | firestore.rules:2896 | not yet judged |  |
| firestore rule | `/pathReleaseState/{releaseDocId}` | firestore.rules:2909 | not yet judged |  |
| firestore rule | `/pathReleaseState/{releaseDocId}/documentIndex/{shardId}` | firestore.rules:2917 | not yet judged |  |
| firestore rule | `/pathReleaseJobs/{jobId}` | firestore.rules:2925 | not yet judged |  |
| firestore rule | `/pathReleaseJobs/{jobId}/chunks/{chunkId}` | firestore.rules:2930 | not yet judged |  |
| firestore rule | `/modelingLabDefinitions/{labId}` | firestore.rules:2942 | not yet judged |  |
| firestore rule | `/examQuestionBank/{questionId}` | firestore.rules:2953 | not yet judged |  |
| firestore rule | `/studentMasteryProfiles/{studentId}` | firestore.rules:2969 | not yet judged |  |
| firestore rule | `/studentMasteryHistory/{studentId}` | firestore.rules:2978 | not yet judged |  |
| firestore rule | `/studentRetentionSchedules/{studentId}` | firestore.rules:2988 | not yet judged |  |
| firestore rule | `/teamsSyncClasses/{classId}` | firestore.rules:3000 | not yet judged |  |
| firestore rule | `/teamsSyncTargets/{targetId}` | firestore.rules:3001 | not yet judged |  |
| firestore rule | `/teamsSyncLedger/{entryId}` | firestore.rules:3002 | not yet judged |  |
| firestore rule | `/disciplineIncidents/{incidentId}` | firestore.rules:3010 | not yet judged |  |
| firestore rule | `/disciplineSettings/{teacherEmail}` | firestore.rules:3011 | not yet judged |  |
| firestore rule | `/disciplineStatus/{statusId}` | firestore.rules:3012 | not yet judged |  |
| firestore rule | `/familyMessages/{messageId}` | firestore.rules:3015 | not yet judged |  |
| firestore rule | `/aiLessonImports/{importId}` | firestore.rules:3017 | not yet judged |  |
| firestore rule | `/aiUsageBudgets/{districtId}` | firestore.rules:3018 | not yet judged |  |
| firestore rule | `/aiUsageMonths/{monthId}` | firestore.rules:3019 | not yet judged |  |
| firestore rule | `/aiUsageLedger/{lineId}` | firestore.rules:3020 | not yet judged |  |
| firestore rule | `/familyOutreachSettings/{teacherEmail}` | firestore.rules:3023 | not yet judged |  |
| firestore rule | `/classTeachingSettings/{classId}` | firestore.rules:3027 | not yet judged |  |
| firestore rule | `/classTeachingSettings/{classId}/changes/{changeId}` | firestore.rules:3028 | not yet judged |  |
| firestore rule | `/teacherTeachingSettings/{teacherEmail}` | firestore.rules:3029 | not yet judged |  |
| firestore rule | `/teacherTeachingSettings/{teacherEmail}/changes/{changeId}` | firestore.rules:3030 | not yet judged |  |
| firestore rule | `/teamsNoticeJobs/{jobId}` | firestore.rules:3034 | not yet judged |  |
| firestore rule | `/teamsNoticeSettings/{teacherEmail}` | firestore.rules:3035 | not yet judged |  |
| firestore rule | `/gradeTransferSnapshots/{transferId}` | firestore.rules:3042 | not yet judged |  |
| firestore rule | `/teacherIntegrations/{docId}` | firestore.rules:3071 | not yet judged |  |
| firestore rule | `/oauthStates/{stateId}` | firestore.rules:3072 | not yet judged |  |
| firestore rule | `/classroomLinks/{publicationId}` | firestore.rules:3073 | not yet judged |  |
| firestore rule | `/classroomRosterLinks/{rosterLinkId}` | firestore.rules:3074 | not yet judged |  |
| firestore rule | `/classroomGradeSyncs/{syncId}` | firestore.rules:3075 | not yet judged |  |
| firestore rule | `/classroomReconcileRuns/{runDocId}` | firestore.rules:3079 | not yet judged |  |
| firestore rule | `/studentCredentials/{docId}` | firestore.rules:3080 | not yet judged |  |
| firestore rule | `/studentAliases/{docId}` | firestore.rules:3081 | not yet judged |  |
| firestore rule | `/studentDirectory/{docId}` | firestore.rules:3082 | not yet judged |  |
| firestore rule | `/teacherDirectory/{docId}` | firestore.rules:3083 | not yet judged |  |
| firestore rule | `/adminAuditLog/{docId}` | firestore.rules:3084 | not yet judged |  |
| firestore rule | `/studentAccountMerges/{mergeId}` | firestore.rules:3089 | not yet judged |  |
| firestore rule | `/studentAccountMerges/{mergeId}/{document=**}` | firestore.rules:3090 | not yet judged |  |
| firestore rule | `/districts/{districtId}` | firestore.rules:3105 | not yet judged |  |
| firestore rule | `/districts/{districtId}/settings/{settingId}` | firestore.rules:3107 | not yet judged |  |
| firestore rule | `/districts/{districtId}/status/{statusId}` | firestore.rules:3111 | not yet judged |  |
| firestore rule | `/outsideIds/{key}` | firestore.rules:3121 | not yet judged |  |
| firestore rule | `/schools/{schoolId}` | firestore.rules:3129 | not yet judged |  |
| firestore rule | `/assignmentRepairAudits/{docId}` | firestore.rules:3133 | not yet judged |  |
| firestore rule | `/assignmentRepairHistory/{docId}` | firestore.rules:3134 | not yet judged |  |
| firestore rule | `/assignmentPlatformIssues/{docId}` | firestore.rules:3135 | not yet judged |  |
| firestore rule | `/assignmentVersionEvents/{docId}` | firestore.rules:3136 | not yet judged |  |
| firestore rule | `/classJoinCodes/{docId}` | firestore.rules:3137 | not yet judged |  |
| firestore rule | `/authThrottle/{docId}` | firestore.rules:3138 | not yet judged |  |
| firestore rule | `/activePathLocks/{docId}` | firestore.rules:3139 | not yet judged |  |
| firestore rule | `/weeklyPathGoalSnapshots/{docId}` | firestore.rules:3140 | not yet judged |  |
| firestore rule | `/pathSessions/{docId}` | firestore.rules:3141 | not yet judged |  |
| firestore rule | `/pathSubmissions/{docId}` | firestore.rules:3142 | not yet judged |  |
| firestore rule | `/masteryEvidenceApplications/{docId}` | firestore.rules:3143 | not yet judged |  |
| firestore rule | `/modelingLabSubmissions/{docId}` | firestore.rules:3144 | not yet judged |  |
| firestore rule | `/examSessions/{docId}` | firestore.rules:3145 | not yet judged |  |
| firestore rule | `/examSessions/{docId}/items/{itemId}` | firestore.rules:3148 | not yet judged |  |
| firestore rule | `/testCycleRecords/{docId}` | firestore.rules:3155 | not yet judged |  |
| firestore rule | `/testCycleCorrectionPlans/{docId}` | firestore.rules:3156 | not yet judged |  |
| firestore rule | `/testCycleClassSittings/{docId}` | firestore.rules:3161 | not yet judged |  |
| firestore rule | `/secureTestManifests/{docId}` | firestore.rules:3164 | not yet judged |  |
| firestore rule | `/testCycleRetestPlans/{docId}` | firestore.rules:3165 | not yet judged |  |
| firestore rule | `/testCycleOperations/{docId}` | firestore.rules:3170 | not yet judged |  |
| firestore rule | `/examSubmissions/{docId}` | firestore.rules:3171 | not yet judged |  |
| firestore rule | `/assignmentDeletionLog/{docId}` | firestore.rules:3175 | not yet judged |  |
| firestore rule | `/examIntegrityEvents/{docId}` | firestore.rules:3176 | not yet judged |  |
| firestore rule | `/{document=**}` | firestore.rules:3178 | not yet judged |  |
| storage rule | `/{allPaths=**}` | storage.rules:17 | not yet judged |  |
| realtime database rule | `/` | database.rules.json | not yet judged |  |
