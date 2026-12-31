// HOW MANY FUNCTIONS RUN UNDER THE REQUEST WRAPPER (functions/lib/districtRequest.js).
//
// A coverage report, not yet a gate: every deployed function
// (scripts/lib/functionsInventory.mjs), its kind, and whether its handler is
// wrapped, found by READING THE CODE (comments are not code) as the stamping
// test reads it. Which are wrapped is fixed, by name (WRAPPED): the change
// that wraps more has to name them, on purpose. A wrapped function must give
// the wrapper its own name: its reads are counted under that name.
//
// A function of a kind is wrapped only by the wrapper for that kind:
// callable → withCallerDistrict, document trigger → withRecordDistrict,
// scheduled → withEachDistrict. An http function (onRequest) has no wrapper
// yet: it is listed, never counted as wrapped.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { listDeployableFunctions } from '../../scripts/lib/functionsInventory.mjs';
import { functionsDeclarationAsWritten, topLevelDeclaration } from './helpers/functionsBackendSource.mjs';
import { executableSource } from './helpers/sourceContract.mjs';
import { DISTRICT_TENANCY } from '../../functions/shared/districtTenancy.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

/**
 * The functions that run under the wrapper, by name, fixed. Adding to it is
 * the deliberate act of wrapping functions (the lead's order: smallest module
 * first, one module per commit).
 */
export const WRAPPED = Object.freeze([
  // functions/parentNoticeFunctions.js: the seven TEAMS email callables.
  'listTeamsNotices', 'prepareTeamsNotices', 'queueTeamsNotices', 'resolveTeamsNotice', 'saveTeamsNoticeDefault', 'setTeamsNoticeSwitch', 'teamsNoticeOutbox',
  // functions/platformFunctions.js: five callables, the presence trigger, four scheduled jobs.
  'managePlatformHealthReporting', 'maintenanceStatus', 'platformBuildInfo', 'reportClientCrashes', 'setStudentDataCaptureSwitch',
  'archiveStudentPresenceSession',
  'deleteExpiredStudentSpotlightFrames', 'expireStaleStudentPresence', 'prunePlatformHealth', 'reduceStudentAnswerHistory',
  // functions/entry.js: three callables and the answer-key shadow trigger.
  'authorHonorsAssignmentWithGemini', 'configureLiveChallengeExperience', 'getLiveChallengeExperience',
  'shadowAssignmentKeys',
  // functions/classroomSectionEntry.js: the reconcile callable, the section grade
  // trigger, two scheduled jobs. resolveClassroomSectionLaunchToken is an http
  // function (onRequest): there is no wrapper for it, and it stays as it is.
  'reconcileClassroomSectionGrades',
  'syncSectionGradeToClassroom',
  'drainClassroomPushQueue', 'queueClassroomSectionGradeCheckpoints',
  // functions/authoringFunctions.js: thirteen callables.
  'assignmentAiSelfTest', 'authorAssignmentWithAI', 'commitAssignmentContentUpgrade', 'commitFullAssignmentRepair',
  'commitRecoveryContentUpgrade', 'commitTeacherQuestionRepair', 'repairCollapsedQuestions', 'createAssignmentContentVersion', 'getAssignmentEvidenceSummary',
  'manageAssignmentLifecycle', 'previewAssignmentContentUpgrade', 'previewRecoveryContentUpgrade', 'previewTeacherQuestionRepair',
  'repairAssignmentQuestionWithAI',
  // functions/lessonImportFunctions.js: three callables and the daily purge (Create from my lesson, first slice).
  'discardLessonImport', 'draftAssignmentFromLesson', 'purgeExpiredLessonImports', 'startLessonImport',
  // functions/teachingSettingsFunctions.js: two callables (a teacher's starting values for a new lesson; the built-in AI's proposals for them),
  // the trigger that writes a class's rules onto a lesson given to it, and the one that gives late points back
  // when a student's plan gives them more time.
  'proposeTeachingSettings', 'teachingSettings', 'writeLessonRules', 'returnLatePointsForPlan',
  // functions/disciplineFunctions.js: fourteen callables and the scheduled form submission.
  'familyMessageOutbox', 'getDisciplineSettings', 'listDisciplineIncidents', 'loadStudentConductEvidence', 'queueFamilyMessages',
  'recordDisciplineIncident', 'recordPrincipalReportSent', 'resolveDisciplineFormState', 'resolveFamilyMessage', 'saveDisciplineSettings',
  'setDisciplineIncidentDetail', 'setFamilyMessagingMode', 'submitDisciplineFormsNow', 'voidDisciplineIncident',
  'submitDisciplineFormsOnSchedule',
  // functions/rewardsFunctions.js: nineteen callables (finishLatePass: LP2, 2026-12-18).
  'allowLatePassAfterSolutions', 'awardClassPoints', 'awardRewardGrant', 'checkLatePassUse', 'checkPracticePassUse', 'finishLatePass', 'getLatePassClassSummary',
  'getStudentRewards', 'redeemClassReward', 'redeemPracticePass', 'resolveClassRewardRequest', 'reverseClassPointAward', 'revokeRewardGrant',
  'saveClassRewardCatalog', 'setLatePassClassPolicy', 'syncStudentGrowthRewards', 'undoLatePassUse', 'undoPracticePassRedemption', 'useLatePass',
  // functions/mathPathFunctions.js: thirty-two callables, two scheduled jobs and the evidence trigger.
  'diagnosePathSkill', 'expireAskTeacherQuestions', 'getGoalEvidenceReport', 'getMyGoal', 'getMyMathPathSkillProgress', 'getMyPathSessionRecap', 'getMyWeeklyPathCompletions',
  'getMyWeeklyPathHistory', 'getPathRuntimeStatus', 'getStudentWeeklyPathGoalSnapshot', 'getTeacherWeeklyPathCompletions', 'getWeeklyPathClassroomSync',
  'hydrateAssignmentCcmr', 'initializeStarterPathQuestionBank', 'issueNextQuestion', 'promoteQuestionToPathBank', 'publishWeeklyPathGrades',
  'rebuildPathCoverage', 'refreshBuiltInCoursePathBank', 'refreshReleasedAsvabPathBank', 'refreshReleasedCcmrPathBanks', 'resolveWeeklyPathGoalSnapshot',
  'removeTestQuestionsFromPathBank', 'runWeeklyPathClassroomSyncNow', 'seedPathQuestionBank', 'setMyCcmrPlan', 'setMyGoal', 'setStudentPathIntervention', 'setWeeklyPathClassroomSync',
  'startMyMathPathSession', 'submitModelingLab', 'suggestMyGoals', 'submitPathResponse', 'updateMyMathPathMasteryFromEvidence', 'withdrawQuestionFromPathBank',
  // functions/accountsFunctions.js: thirty callables and the shared-controls trigger.
  'absorbSharedStudentControls', 'assignStudentToTeacher', 'backfillRecordAuthorization', 'combineStudentAccounts', 'createStudentAccount',
  'finishAccessMoves', 'makeStudentSetupCodes', 'setStudentSetupCodesSwitch',
  'issueClassJoinCode', 'listAdminAuditLog', 'listClassJoinCodes', 'listClasses', 'listSignInAccess',
  'lockPreproductionResetForProduction', 'migrateAssignmentPrivacy', 'migrateClassesFromPeriods', 'migrateStudentAssignmentOverrides', 'permanentlyDeleteStudent',
  'resetPreproductionTestData', 'resetStudentPasscode', 'resolveSignedInRole', 'saveClass', 'setAssignmentOverrideStorage',
  'setAssignmentReadScope', 'setAssignmentRepairerAccess', 'setClassStatus', 'setStudentAccountStatus', 'setStudentAssignmentControls',
  'setStudentClass', 'setStudentName', 'setStudentSisId', 'setTeacherAccess', 'studentSignIn',
  'unlinkStudentAccount',
  // functions/classroomFunctions.js: twenty-six callables (publishAssignmentToClassrooms and
  // forceRepublishAssignmentToClassrooms deployed as platformEntry.js's, also wrapped, which run
  // the module's own through .run), the two grade triggers, the checkpoint job, and the OAuth
  // callback (an http function: withRequestBeforeSignIn, its district settled from the OAuth state).
  // The launch-token redirect is left out on purpose (UNWRAPPED_BY_DESIGN).
  'oauthCallback',
  'ensureClassroomTopics', 'forceRepublishAssignmentToClassrooms', 'getAssignmentByLaunchId', 'getClassroomConnectionStatus', 'getGoogleAuthUrl',
  'getGoogleClassroomDiagnostics', 'inspectClassroomPublication', 'linkClassroomRosterBatch', 'linkGoogleAccount', 'linkStudentToClassroom',
  'listClassroomCourseMappings', 'listClassroomGradeSyncs', 'listClassroomRosterLinks', 'listClassroomStudents', 'listGoogleCourses',
  'listPublishedAssignments', 'publishAssignmentToClassroom', 'publishAssignmentToClassrooms', 'publishClassroomMaterial',
  'queueClassroomGradeCheckpoints', 'queueReleasedAssessmentGrades', 'removeAssignmentClassroomPackage', 'repairClassroomAssignmentPublications',
  'retryAllClassroomGradeSyncs', 'retryClassroomGradeSync', 'saveClassroomCourseMapping', 'storeLessonNotesPdf', 'syncGradeToClassroom',
  'updateAssignmentClassroomPublications',
  // functions/gradingFunctions.js: forty-three callables, the section-close and release triggers and two scheduled jobs.
  'advanceSectionRecovery', 'applyStudentAttendanceExtension', 'applyWorkspaceDraftRecovery', 'confirmGradeTransferUploaded', 'countReleasedResults', 'expediteCheckpointsOnSectionClose',
  'familyOutreach', 'finalizeStudentResponseCheckpoints', 'getClassNotesProgress', 'getClassTeamsOutlook', 'getMyTeamsGrades', 'getStudentPersistenceRecoveryReport',
  'getStudentTeamsGrades', 'getTeamsSyncMirror', 'getTeamsSyncState', 'ingestStudentSubmissions', 'inspectStudentResponse',
  'listClassTechniqueStages', 'listGradeTransferState', 'loadMyExtensionReasons', 'loadMyReviewWork', 'loadStudentCaseEvidence', 'overrideStudentAssignmentGrade',
  'overrideStudentResponseGrade', 'persistGradeTransferSnapshot', 'postTeamsReportCards', 'publishTeamsSyncTargets', 'publishTeamsSyncTargetsOnSchedule',
  'reconcileAssignmentActivityProjection', 'recordClosedPractice', 'reportStudentDeviceQueue', 'requestMyTeamsSend', 'resolveHeldSectionRecovery',
  'resolveStudentPersistenceHold', 'reviewLateAnswers', 'reviewRetroactiveAccommodation', 'setTeamsLongGameNotices', 'setTeamsSyncCategory', 'setTeamsSyncMakeup',
  'setTeamsSyncMakeupRule', 'setTeamsSyncMatches', 'setTeamsSyncPracticePass', 'setTeamsSyncRemoval', 'setTeamsSyncRoute',
  'setTeamsSyncSections', 'setTeamsSyncSelection', 'sweepStudentResponseCheckpoints', 'teamsSyncStep',
  // functions/testCycleFunctions.js: thirty-three callables and the abandoned-exam job.
  'adjustTestCycleGrade', 'assignTestCycleSessions', 'attachTestCycleContract', 'createSecureExamSession', 'finalizeAbandonedSecureExams',
  'finalizeSecureExam', 'getStudentSecureExamReview', 'getStudentTestCycle', 'getTeacherTestCyclePlans', 'getTestCycleOperation', 'getTestItemAnalysis',
  'gradeTestCyclePreviewItem', 'issueSecureExamQuestion', 'issueTestCycleCorrectionQuestion', 'listProctorExamSessions', 'listStudentSecureExamSessions',
  'listTeacherTestCycleRecords', 'preflightTestCycleAssignment', 'preflightTestCycleCandidate', 'previewTestCycleSecureItems', 'proctorExamAction',
  'recordSecureExamIntegrityEvent', 'releaseTestCycleAnswers', 'releaseTestCycleResults', 'runTestCycleBulkAction', 'saveSecureExamDraft',
  'setTestCycleReducedItems', 'startSecureExamSession', 'submitSecureExamResponse', 'submitTestCycleCorrectionResponse', 'teacherTestCycleAction',
  'updateTestCycleAudience', 'updateTestCycleAvailability', 'updateTestCyclePolicy',
  // functions/liveChallengeFunctions.js: twenty-seven callables and two scheduled jobs.
  'advanceLiveChallenge', 'calibrateLiveChallengeClock', 'cancelLiveChallenge', 'closeLiveChallengeRound', 'closeOverdueLiveChallengeRounds',
  'createChallengeDryRun', 'createLiveChallenge', 'discardChallengeDryRun', 'ensureLiveChallengeFinalStandings', 'finishLiveChallenge',
  'getGraphFeatureRushRound', 'getLineGraphRound', 'getLiveChallengeHostRoster', 'getLiveChallengeMatchRecap', 'gradeChallengeDryRunResponse',
  'joinLiveChallenge', 'previewGraphFeatureRush', 'previewInequalityRush', 'previewLineGraph', 'previewSystemsRush', 'publishLiveChallengeStandings',
  'reportLiveChallengeProgress', 'retryLiveChallengeAchievementJobs', 'startLiveChallenge', 'submitGraphFeatureRushAttempts',
  'submitLineGraphAttempts', 'submitLiveChallengeResponse', 'swapChallengeDryRunRound', 'updateLiveChallengePacing',
]);
const KINDS = Object.freeze({ callable: 'withCallerDistrict', event: 'withRecordDistrict', schedule: 'withEachDistrict', https: 'withRequestBeforeSignIn' });

/**
 * THE FUNCTIONS LEFT OUTSIDE THE WRAPPER ON PURPOSE, each with its reason (the lead's decision of
 * 2026-12-11), and the four creation stamps (the owner's yes of 2026-12-12, below). The first two are a student's Classroom link: they decrypt the link's token and redirect to the
 * app, before anyone signs in, reading and writing nothing and calling no sign-in service, so there
 * is no district for them to run in. tests/platform/launchRedirectsTouchNothing.test.mjs pins it.
 */
export const UNWRAPPED_BY_DESIGN = Object.freeze({
  resolveLaunchToken: 'a redirect from the link\'s own token: no database, no sign-in service, no district',
  resolveClassroomSectionLaunchToken: 'a redirect from the link\'s own token: no database, no sign-in service, no district',
  // The creation stamp (the owner's yes of 2026-12-12, cut to ask-teacher questions on 2026-12-16;
  // functions/platformFunctions.js). withRecordDistrict refuses a record naming an unknown district, and correcting that
  // record is its work: it takes its district from the student's class, never from the record
  // (tests/integration/recordDistrict proves it runs outside the wrapper and corrects it).
  stampCreatedAskTeacherQuestion: 'stamps a new record from its student\'s class: the record\'s own district is what it corrects',
});

/**
 * THE DEPLOYED DECLARATION of a function: what the deployed entry
 * (functions/package.json main, platformEntry.js) exports under that name.
 * platformEntry.js loads entry.js, which loads the domain modules, and a file
 * nearer the entry can replace a function with its own: platformEntry.js does
 * for publishAssignmentToClassrooms and forceRepublishAssignmentToClassrooms,
 * which then call the module's own through .run. So the entry files are read
 * first, nearest first, and the domain modules last; an inner function wrapped
 * under an outer one that is not is reported as not wrapped.
 */
const ENTRY_FILES = ['functions/platformEntry.js', 'functions/entry.js', 'functions/classroomSectionEntry.js'];
const entrySources = () => ENTRY_FILES.map((file) => [file, fs.readFileSync(path.join(repoRoot, file), 'utf8')]);
export const deployedDeclarationOf = (name, { entries = entrySources(), domain = functionsDeclarationAsWritten } = {}) => {
  for (const [, text] of entries) {
    const source = executableSource(text);
    for (const form of [`exports.${name}`, name]) {
      try {
        return topLevelDeclaration(source, form);
      } catch {
        // not this form, or not this file
      }
    }
  }
  return domain(name);
};
const declarationOf = (name) => deployedDeclarationOf(name);

/**
 * Whether a declaration's handler runs under the wrapper for its kind; the
 * wrapper's name, or null. With `name`, the wrapper must be given that name.
 */
export const wrapperIn = (declaration, kind, name = null) => {
  const code = executableSource(declaration);
  const used = Object.values(KINDS).filter(Boolean).filter((wrapper) => new RegExp(`\\b${wrapper}\\s*\\(`).test(code));
  if (!used.length) return null;
  if (used.length > 1 || used[0] !== KINDS[kind]) throw new Error(`a ${kind} function wrapped with ${used.join(', ')}: it takes ${KINDS[kind] ?? 'no wrapper'}`);
  if (name !== null) {
    const given = code.match(new RegExp(`\\b${used[0]}\\s*\\(\\s*["'\`]([^"'\`]*)["'\`]`))?.[1];
    if (given !== name) throw new Error(`${name} is wrapped under the name ${given === undefined ? '(not a plain string)' : `"${given}"`}: give the wrapper its own name`);
  }
  return used[0];
};

const coverage = () => listDeployableFunctions().functions.map((entry) => ({ name: entry.name, kind: entry.trigger, wrapper: wrapperIn(declarationOf(entry.name), entry.trigger, entry.name) }));

test('every deployed function, its kind, and whether it runs under the request wrapper, by name', () => {
  const report = coverage();
  const byKind = {};
  report.forEach(({ kind, wrapper }) => {
    byKind[kind] = byKind[kind] || { functions: 0, wrapped: 0 };
    byKind[kind].functions += 1;
    if (wrapper) byKind[kind].wrapped += 1;
  });
  assert.deepEqual(byKind, {
    callable: { functions: 262, wrapped: 262 },
    event: { functions: 12, wrapped: 11 },
    schedule: { functions: 17, wrapped: 17 },
    https: { functions: 3, wrapped: 1 },
  });
  assert.deepEqual(report.filter(({ wrapper }) => wrapper).map(({ name }) => name).sort(), [...WRAPPED].sort(), 'which functions are wrapped moved: change WRAPPED on purpose, in the change that wraps');
});

test('the report sees a wrapped function, of each kind, and is not fooled by a comment or the wrong wrapper', () => {
  const callable = 'exports.madeUp = onCall(withCallerDistrict("madeUp", async (request) => {\n  return { ok: true };\n}));';
  const trigger = 'exports.madeUpTrigger = onDocumentWritten("grades/{studentId}", withRecordDistrict("madeUpTrigger", async (event) => {}));';
  const scheduled = 'const madeUpJob = onSchedule({ schedule: "every 5 minutes" }, withEachDistrict("madeUpJob", undefined, async () => {}));';
  const commented = 'exports.madeUp = onCall(async (request) => {\n  // withCallerDistrict("madeUp", ...) later\n  return 1;\n});';
  assert.equal(wrapperIn(callable, 'callable'), 'withCallerDistrict');
  assert.equal(wrapperIn(trigger, 'event'), 'withRecordDistrict');
  assert.equal(wrapperIn(scheduled, 'schedule'), 'withEachDistrict');
  assert.equal(wrapperIn(commented, 'callable'), null, 'a wrapper named in a comment is not a wrapper');
  assert.throws(() => wrapperIn(callable, 'event'), /a event function wrapped with withCallerDistrict: it takes withRecordDistrict/);
  // Given its own name, or refused: its reads would be counted under another's.
  assert.equal(wrapperIn(callable, 'callable', 'madeUp'), 'withCallerDistrict');
  assert.throws(() => wrapperIn(callable, 'callable', 'somethingElse'), /somethingElse is wrapped under the name "madeUp"/);
  assert.throws(() => wrapperIn(callable.replace('"madeUp"', 'NAME'), 'callable', 'madeUp'), /not a plain string/);
  // And read through the same path as the real functions: a module declaring one wrapped function.
  const source = executableSource(`const x = 1;\n${callable}\nconst y = 2;\n`);
  assert.equal(wrapperIn(topLevelDeclaration(source, 'exports.madeUp'), 'callable'), 'withCallerDistrict');
});

test('the deployed declaration is the entry\'s: an inner function wrapped under an outer one that is not is NOT wrapped', () => {
  const inner = 'exports.publishThing = onCall(withCallerDistrict("publishThing", async (request) => {\n  return 1;\n}));';
  const outerBare = 'const base = require("./entry.js");\nexports.publishThing = onCall(async (request) => {\n  return base.publishThing.run(request);\n});';
  const outerWrapped = 'const base = require("./entry.js");\nexports.publishThing = onCall(withCallerDistrict("publishThing", async (request) => {\n  return base.publishThing.run(request);\n}));';
  const domain = () => inner;
  // Only the inner one wrapped: the deployed function (the outer) is not.
  assert.equal(wrapperIn(deployedDeclarationOf('publishThing', { entries: [['functions/platformEntry.js', outerBare]], domain }), 'callable', 'publishThing'), null);
  // Both wrapped: the deployed one is.
  assert.equal(wrapperIn(deployedDeclarationOf('publishThing', { entries: [['functions/platformEntry.js', outerWrapped]], domain }), 'callable', 'publishThing'), 'withCallerDistrict');
  // Nothing in the entries: the domain module's is the deployed one.
  assert.equal(deployedDeclarationOf('publishThing', { entries: [['functions/platformEntry.js', 'const x = 1;']], domain }), inner);
  // The real overrides are read from platformEntry.js, not from the classroom module.
  for (const name of ['publishAssignmentToClassrooms', 'forceRepublishAssignmentToClassrooms']) {
    const deployed = deployedDeclarationOf(name);
    assert.match(deployed, /await refuseTeacherWithoutLms\(request\)/, `${name}: platformEntry.js's own`);
    assert.match(deployed, /\.run\(request\)/, `${name}: it runs the module's own for a whole assignment`);
    assert.equal(wrapperIn(deployed, 'callable', name), 'withCallerDistrict', name);
  }
});

// THE FUNCTIONS NOT YET UNDER THE WRAPPER, COUNTED, AND WHY claimRequired WAITS FOR ZERO
// (docs/plans/2026-12-11-callers-district-design.md, piece 1). Inside a wrapped request the
// wrapper decides the district once; outside one, requestDistrict() is callerDistrictId(),
// which refuses every caller with no label (and every trigger or job, which has none) once
// claimRequired is on. So claimRequired may only be turned on when this count is zero.
test('the functions not yet wrapped, counted by kind; claimRequired stays off while any is left', () => {
  const unwrapped = coverage().filter(({ wrapper }) => !wrapper);
  const byKind = {};
  unwrapped.forEach(({ kind }) => { byKind[kind] = (byKind[kind] || 0) + 1; });
  console.log(`Not yet under the request wrapper: ${unwrapped.length} (${Object.entries(byKind).map(([kind, count]) => `${kind} ${count}`).join(', ')}).`);
  // Every function outside the wrapper is one left out on purpose, with its reason.
  assert.deepEqual(unwrapped.map(({ name }) => name).sort(), Object.keys(UNWRAPPED_BY_DESIGN).sort(), 'only the functions left out on purpose run outside the wrapper');
  // Those never ask the wrapper for a district (the redirects: launchRedirectsTouchNothing.test.mjs; the creation stamps take
  // theirs from the student's class), so claimRequired cannot refuse them.
  const pending = unwrapped.filter(({ name }) => !Object.hasOwn(UNWRAPPED_BY_DESIGN, name));
  assert.ok(pending.length === 0 || DISTRICT_TENANCY.claimRequired === false,
    `claimRequired is on while ${pending.length} function(s) run outside the wrapper, where every caller with no label, and every trigger and job, would be refused.`);
});
