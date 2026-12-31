// Which pull requests run which workflow.
//
// .github/workflows/ci.yml is the one entry point for pull requests and for
// pushes to main, and its "CI gate" job is the one check a pull request must
// pass. It calls every workflow that guards main. A workflow named here runs
// on a pull request only when the pull request changes a file its patterns
// reach; full-platform-suite.yml, which is not named, runs on every one. A
// push to main, a manual run, and any change to CI itself (RUN_EVERYTHING)
// run them all.
//
// The patterns are the `paths` each workflow had when it triggered itself,
// and they are read the way GitHub reads `paths`: in order, the last pattern
// that matches decides, and `!` excludes. `*` stays inside one folder and `**`
// crosses folders, dotfiles included (path.matchesGlob skips dotfiles, so it is
// not used). GitHub gives `?`, `+` and `[]` meanings of its own; no pattern
// uses them, and tests/platform/ciAreas.test.mjs keeps it that way.
//
// Since December 2026 a pull request's run is also sized by its tier and
// queued in lanes (ciPlan, at the end of this file; docs/ci.md says it in
// plain words):
//   - a DRAFT pull request runs the fast tier: full-platform-suite.yml, the
//     two audits that take under a minute, and one browser job for changed
//     lessons. Marking it ready for review runs the browser workflows of the
//     areas it changed. The label `full-ci` runs every workflow, as main does.
//   - a workflow can be run in part (AREA_PARTS, SUITE_LIGHT_JOBS) when the
//     change can only reach some of its jobs.
//   - pull requests take turns at each heavy workflow (the lanes: two by
//     default, each run joining the least busy), so that a burst of them
//     leaves runners for main. Main is never in a lane.
// A push to main is none of this: every workflow, whole, at once.

/** A change to any of these runs every workflow: CI is checking itself. */
export const RUN_EVERYTHING = [
  '.github/**',
  'scripts/lib/ciAreas.mjs',
  'scripts/ci-changed-areas.mjs',
  'scripts/lib/ciGate.mjs',
  'scripts/ci-gate.mjs',
];

/**
 * The lessons a browser driver other than everyQuestionRenders loads by name
 * (tests/browser, the fixtures and the platform helpers the drivers build
 * assignments with). A folder is here whole when a driver reads it as a folder.
 */
export const DRIVER_LESSONS = [
  'teacher-import-jsons/algebra1-dol1/District_DOL1_Technology_Graph_Analysis_Review.json',
  'teacher-import-jsons/algebra1-dol3/Algebra1_DOL3_Review.json',
  'teacher-import-jsons/algebra1-module2-topic2/**',
  'teacher-import-jsons/algebra1-module3/T1_L1_Solving_Linear_Equations.json',
  'teacher-import-jsons/algebra1-module3/T2_L1_Solving_Systems_by_Graphing.json',
  'teacher-import-jsons/algebra1-module3/T2_L2_Solving_Systems_by_Substitution.json',
  'teacher-import-jsons/algebra1-module3/T2_L2_Solving_Systems_by_Substitution_Honors.json',
  'teacher-import-jsons/algebra1-module3/T2_L4_Graphing_Inequalities_in_Two_Variables.json',
  'teacher-import-jsons/algebra1-module3/T2_L5_Systems_of_Linear_Inequalities.json',
  'teacher-import-jsons/algebra2-honors-dol2/**',
  'teacher-import-jsons/algebra2-honors-module1/**',
  'teacher-import-jsons/algebra2-honors-radicals/**',
  'teacher-import-jsons/algebra2-polynomials-radicals-honors/1_Factoring_Polynomials_Honors.json',
  'teacher-import-jsons/algebra2-polynomials-radicals-honors/3_Radical_Expressions_Honors.json',
  'teacher-import-jsons/algebra2-polynomials-radicals-honors/5_Solving_Radical_Equations_Honors_Step_Algebra.json',
  'teacher-import-jsons/algebra2-polynomials-radicals-honors/6_Unit_Test_Polynomials_Radicals_Honors.json',
  'teacher-import-jsons/algebra2-polynomials-radicals/1_Factoring_Polynomials.json',
  'teacher-import-jsons/algebra2-polynomials-radicals/2_Remainder_and_Factor_Theorems.json',
  'teacher-import-jsons/algebra2-polynomials-radicals/3_Radical_Expressions.json',
  'teacher-import-jsons/algebra2-polynomials-radicals/4_Rational_Exponents.json',
  'teacher-import-jsons/thanksgiving-packet/**',
];

export const CI_AREAS = {
  'accessibility-certification': [
    'src/**',
    'index.html',
    'tests/browser/accessibility*',
    // The accessibility fixes' cases, one file for each group (accessibilityFixes.mjs runs them).
    'tests/browser/accessibilityFixes/**',
    // The November teacher screens' sweep (docs/audits/2026-11-28-teacher-screens-a11y.md).
    'tests/browser/teacherScreensA11ySweep*',
    'tests/browser/mathSpeech*',
    'tests/browser/graphDescription*',
    'tests/browser/accessiblePrimitives*',
    'tests/browser/calculatorKeyboard*',
    'tests/browser/hostAccessibility*',
    'tests/browser/studentShellLargeText*',
    'tests/browser/recoveryDiscovery*',
    'scripts/codemods/**',
    'tests/browser/contrastReview*',
    'tests/browser/support/backgroundLayers*',
    'tests/browser/toolKeyboard*',
    'tests/browser/liveChallengeChoiceKeyboard*',
    'tests/browser/closedVerdictChip*',
    'tests/browser/workBarPrimaryLabel*',
    'tests/browser/myMathPathLandmarks*',
    // The topic browser's journey, and the helper its page builds its lesson
    // evidence with.
    'tests/browser/pathTopicBrowser*',
    'tests/platform/helpers/assignmentWork.mjs',
    'tests/browser/studentAccessibleNames*',
    'tests/browser/support/touchEmulation*',
    'tests/browser/support/sceneShards*',
    'tests/browser/support/targetSize*',
    'tests/browser/targetSizePinnedBar*',
    'tests/browser/staleTabRecord*',
    'tests/browser/dolCloseCopy*',
    'tests/browser/unchangedConfirmWorkView*',
    'tests/browser/keyboardSweep*',
    // The sweep's gate (the browser-keyboard-sweep jobs judge every scene by it).
    'tests/browser/support/keyboardSweepGate*',
    'tests/browser/teacherWorkflow/**',
    'tests/browser/emulator/**',
    'tests/browser/studentUxPlatform*',
    'tests/platform/accessibility*',
    'scripts/accessibility-baseline.json',
    'scripts/lib/accessibilityRatchet.mjs',
    // Axe's own contrast verdicts in the dark theme, and the failures accepted today.
    'scripts/accessibility-dark-contrast-baseline.json',
    'scripts/lib/darkContrastRatchet.mjs',
    'scripts/lib/keyboardReach.mjs',
    'package.json',
    'package-lock.json',
  ],
  'algebra1-fidelity-v2-certification': [
    'drafts/fidelity-v2/algebra1/**',
    'scripts/build-algebra1-fidelity-v2-candidate.mjs',
    'scripts/verify-path-drafts.mjs',
    'scripts/audit-algebra1-semantic-fidelity-v2.mjs',
    'scripts/audit-algebra1-cognitive-fidelity-v2.mjs',
    'scripts/audit-generator-health.mjs',
    'scripts/audit-algebra1-path-tool-readiness-v2.mjs',
    'functions/lib/mathPath.js',
    'functions/shared/pathToolContracts.mjs',
    'functions/shared/pathToolIds.mjs',
    'functions/shared/pathDataModelingGrading.mjs',
    'functions/shared/pathSystemsInequalityGrading.mjs',
    'tests/platform/algebra1FidelityV2*.test.mjs',
  ],
  'answer-acceptance-audit': [
    'functions/shared/**',
    'functions/lib/mathPath.js',
    'src/MathInput.jsx',
    'src/platform/interaction/mobileKeypadPolicy.js',
    'tests/platform/mobileEquationKeypadPolicy.test.mjs',
    'tests/platform/mathInputMobileBackspace.test.mjs',
    'tests/platform/functionInvestigationIntervalGrading.test.mjs',
    'src/InteractiveGraphWorkspace.jsx',
    'functions/seeds/pathQuestionBank/**',
    'functions/seeds/secureAssessments/**',
    'scripts/check-family-version-bumps.mjs',
    'tests/platform/familyVersionBumpCheck.test.mjs',
    'seed/pathQuestionBank/**',
    'src/grading/**',
    'teacher-import-jsons/**',
    'tests/fixtures/lessons/**',
    'scripts/audit-correct-answer-acceptance.mjs',
    'tests/platform/correctAnswerAcceptance.test.mjs',
    'tests/platform/pathPassCompletion.test.mjs',
    'package.json',
  ],
  'interactive-capability-certification': [
    'src/**',
    'tests/browser/**',
    'index.html',
    'vite.config.js',
    'package.json',
    'package-lock.json',
    'scripts/certify-interactive-capabilities.mjs',
  ],
  'live-challenge-option-b': [
    'functions/**',
    'src/components/liveChallenge/**',
    'src/platform/liveChallenge/**',
    'tests/platform/liveChallenge*.test.mjs',
    'tests/platform/warmupChallengeOptionB.test.mjs',
    'src/components/rewards/**',
    'src/components/student/rewards/**',
    'src/platform/rewards/**',
    'tests/browser/classRewardsQa*',
    'tests/browser/liveChallengeTeachingQa*',
    'tests/browser/support/touchEmulation*',
    'tests/browser/liveChallengeProjectorPrivacyQa.mjs',
    'tests/browser/emulator/**',
  ],
  'path-tool-browser-contract': [
    'functions/shared/pathToolContracts.mjs',
    'functions/shared/pathToolIds.mjs',
    'functions/shared/pathDataModelingGrading.mjs',
    'functions/shared/pathRegressionCalculatorGrading.mjs',
    'src/QuestionEngine.jsx',
    'src/components/common/WorkViewShell.css',
    'src/components/student/MobileViewportContainer.jsx',
    'src/components/student/MathToolMobileLayout.css',
    'src/platform/path/pathToolResponses.js',
    'src/tools/dataModeling/**',
    'src/tools/regressionCalculator/**',
    'src/tools/workViewCertificationManifest.js',
    'tests/browser/workViewCertification*',
    'tests/platform/workViewStage4Certification.test.mjs',
    'tests/browser/captureToolResponses*',
    'tests/browser/regressionCalculatorPhone.mjs',
    'tests/browser/support/touchEmulation*',
    'tests/platform/fixtures/pathToolQuestions.mjs',
    'tests/platform/fixtures/capturedToolResponses.json',
    'tests/platform/toolResponseContracts.test.mjs',
    // CI02: four registry tools the Path capture never reached, recaptured
    // whenever what they send could change.
    'src/tools/polynomialWorkshop/**',
    'src/tools/representationBridge/**',
    'src/tools/representationMatch/**',
    'src/tools/matrixLab/**',
    'functions/shared/serverGrading/tools/polynomialWorkshop.mjs',
    'functions/shared/serverGrading/tools/representationBridge*',
    'functions/shared/serverGrading/tools/representationMatch.mjs',
    'functions/shared/serverGrading/tools/matrixLab.mjs',
    'functions/shared/toolMath/polynomialWorkshop/**',
    'functions/shared/toolMath/representationBridge/**',
    'functions/shared/toolMath/representationMatch/**',
    'functions/shared/toolMath/matrixLab/**',
    'tests/browser/captureRegistryToolResponses*',
    'tests/platform/fixtures/registryToolQuestions.mjs',
    'tests/platform/fixtures/capturedRegistryToolResponses.json',
    'tests/platform/registryToolCapturedResponses.test.mjs',
  ],
  'question-family-cases-browser': [
    'functions/shared/questionFamil*.mjs',
    'functions/shared/questionGenerationIdentity.mjs',
    'functions/shared/hashString32.mjs',
    'functions/shared/toolMath/algebra-relations/**',
    'functions/shared/toolMath/systemsWorkspace/**',
    'functions/shared/serverGrading/stepAlgebra*.mjs',
    'functions/shared/serverGrading/tools/systemsWorkspace/**',
    'functions/shared/serverGrading/questionGraders/stepAlgebra.mjs',
    'src/StepByStepAlgebraCore.jsx',
    'src/MultiRelationAlgebraCore.jsx',
    'src/StepByStepAlgebra.css',
    'src/AlgebraTermRow.jsx',
    'src/algebraAstEngine.js',
    'src/QuestionEngine.jsx',
    'src/tools/systemsWorkspace/**',
    'src/components/common/EnlargeableFigure.jsx',
    'src/components/common/WorkViewShell.css',
    'src/platform/generation/**',
    'tests/browser/questionFamilyCases*',
    'tests/browser/support/touchEmulation*',
    'tests/browser/relationWorkspaceDriver.mjs',
    'tests/browser/equationWorkspacePlanner.mjs',
    'tests/browser/systemsWorkspaceDriver.mjs',
    'tests/browser/stepAlgebraDriver.mjs',
  ],
  'student-pass3-emulator-journeys': [
    'functions/**',
    // All of src/, then the directories neither driver loads. GitHub reads
    // the patterns in order and the last match wins, so the exclusions come
    // after src/**. scripts/check-emulator-journey-paths.mjs rebuilds both
    // drivers' import graphs with Vite and checks every file is reached
    // (platform/context and platform/curriculum ARE loaded: not excluded).
    'src/**',
    '!src/app/routes/**',
    '!src/app/shell/**',
    '!src/app/student/**',
    '!src/app/teacher/**',
    '!src/components/admin/**',
    '!src/components/analytics/**',
    '!src/components/demo/**',
    '!src/components/rewards/**',
    '!src/platform/admin/**',
    '!src/platform/analytics/**',
    '!src/platform/assignment/**',
    '!src/platform/attendance/**',
    '!src/platform/authoring/**',
    '!src/platform/caseReview/**',
    '!src/platform/certification/**',
    '!src/platform/classroom/**',
    '!src/platform/gradeTransfer/**',
    '!src/platform/history/**',
    '!src/platform/mastery/**',
    '!src/platform/preflight/**',
    '!src/platform/profile/**',
    '!src/platform/publishing/**',
    '!src/platform/quality/**',
    '!src/platform/recovery/**',
    '!src/platform/resources/**',
    '!src/platform/retention/**',
    '!src/platform/rigor/**',
    '!src/platform/simulation/**',
    '!src/platform/supportEvidence/**',
    'tests/browser/emulator/**',
    'tests/browser/support/**',
    'tests/browser/testCycleRichToolQa*',
    'tests/browser/testCycleLifecycleQa*',
    'tests/browser/liveChallengeShellQa*',
    'tests/browser/graphFeatureRushGame*',
    'tests/browser/lineGraphGame*',
    'tests/browser/graphFeatureRushStudent*',
    'tests/browser/graphFeatureRushTeacher*',
    // Systems of Equations Rush's round screen (S5): its driver and page, and
    // the plain dev server's config it serves the page with.
    'tests/browser/systemsRushScreens*',
    'vite.config.js',
    'tests/fixtures/secureRichToolAnswers.mjs',
    'tests/fixtures/testCycleCertificationFixture.mjs',
    // The drivers load it in node, before the server: the emulator's closed
    // transaction re-run as production re-runs it.
    'tests/integration/support/emulatorTransactions.mjs',
    // liveChallengeShellQa loads it in node to work a banked line's equation
    // step by step (scripts/check-emulator-journey-paths.mjs found it missing).
    'tests/browser/equationWorkspacePlanner.mjs',
    'scripts/check-emulator-journey-paths.mjs',
    'package.json',
    'package-lock.json',
  ],
  'student-runtime-browser-gates': [
    'src/**',
    // The new student view's phone bar at large text (pass3-student-screens-2) and its harness, the switch forced on.
    'tests/browser/newStudentViewBarText.mjs',
    // A secure Test in it (the same job), and what the harness's Test Cycle card is made of.
    'tests/browser/newStudentViewSecureTest.mjs',
    'tests/browser/support/newStudentViewHarness.mjs',
    'tests/browser/teacherWorkflow/fakeTestCycleService.js',
    'tests/browser/teacherWorkflow/innerScreensFixture.js',
    // Its Assignments list and assignment page (slice 3), on the same harness.
    // Its Home, Assignments list and assignment page (slices 3 and 4, pass3-student-screens), on the same harness.
    'tests/browser/newStudentViewScreens.mjs',
    'tests/browser/accessibilityAudit.mjs',
    'tests/browser/teacherWorkflow/recoveryFixture.js',
    'tests/browser/teacherWorkflow/schoolClock.mjs',
    // Submit on an untouched tool, both student views and the teacher's preview, on the same harness.
    'tests/browser/blankSubmit.mjs',
    // Its question frame by keyboard, every answer format and tool (the same job), and the lesson it answers.
    'tests/browser/newStudentViewQuestion.mjs',
    'tests/browser/teacherWorkflow/questionFormatsLesson.js',
    'tests/browser/newStudentViewFrame.mjs',
    // Closing MathMaster: the notice and the closed screen (the same job).
    'tests/browser/maintenanceNotice.mjs',
    'tests/browser/teacherWorkflow/maintenance.vite.config.mjs',
    'tests/browser/newStudentViewGrades.mjs',
    // My Path, Recovery, the Test Cycle, Tests and Rewards in it (slice 6), and the page a Path session is drawn on.
    'tests/browser/newStudentViewPlaces.mjs',
    'tests/browser/newStudentViewPlaces.html',
    'tests/browser/newStudentViewPlacesMain.jsx',
    'tests/browser/newStudentGradesQa.html',
    'tests/browser/newStudentGradesQaMain.jsx',
    'tests/browser/support/newStudentViewHarness.mjs',
    'tests/browser/teacherWorkflow/newStudentView.vite.config.mjs',
    // Grab the Graph (pass3-student-screens-2): the driver, its page and its two configs, the switch forced on.
    'tests/browser/grabTheGraph*',
    'functions/shared/**',
    'tests/browser/mathEntryContract*',
    // mathEntryContract grades typed radicals on these lessons' own keys,
    // compiled by the teacher import (which reads only src/).
    'teacher-import-jsons/algebra2-honors-radicals/**',
    'scripts/check-teacher-import.mjs',
    'tests/browser/renderStability*',
    'tests/browser/errorRecovery*',
    'tests/browser/duplicateTabs.mjs',
    'tests/browser/graphPointCheck*',
    'tests/browser/phoneToolPanelReach*',
    'tests/browser/algebra1Module2Topic2*',
    'teacher-import-jsons/algebra1-module2-topic2/**',
    // Radical equations on Step Algebra (#548): the driver, its page and
    // student emulator, the scenarios it appends, the lesson it imports, and
    // the dev server's config (one mathjs for browser and server grading).
    'tests/browser/algebra2RadicalStepAlgebra*',
    // The Radical Workshop's driver, its page, and the example items it imports.
    'tests/browser/radicalWorkshop*',
    'tests/platform/fixtures/radicalWorkshopItems.json',
    // Answer Formats' driver, its page, and the sample assignment it imports.
    'tests/browser/responseFormats*',
    'docs/assignments/staar-answer-formats/**',
    'tests/browser/radicalStepAlgebraDriver.mjs',
    'tests/browser/fixtures/radicalStepAlgebraScenarios.json',
    'teacher-import-jsons/algebra2-polynomials-radicals-honors/5_Solving_Radical_Equations_Honors_Step_Algebra.json',
    'vite.config.js',
    'tests/browser/undoTyping*',
    'tests/browser/toolFocusAndUndo*',
    'tests/browser/composedOutcomePolicy*',
    'tests/browser/toolPolicyGates*',
    'tests/browser/representationBridgePhoneStages*',
    'tests/browser/hintsThatFit*',
    'tests/browser/workViewHelpReach*',
    'tests/browser/relationPlotGrading*',
    'tests/browser/mathFontsProduction.mjs',
    'tests/browser/toolAttemptOutcome*',
    'tests/browser/assessmentLeakGates*',
    'tests/browser/support/assessmentLadderWords*',
    'tests/browser/assignmentGraphingCalculator*',
    'tests/browser/graphingCalculatorDesmos*',
    'tests/browser/systemsWorkspaceStudio*',
    'tests/browser/relationWorkspaceDriver.mjs',
    'tests/browser/clickMapLetterbox*',
    'tests/browser/figureDescriptions*',
    'tests/browser/mathKeypadToolbar*',
    'tests/browser/mathBoxFocus*',
    'tests/browser/workViewReference*',
    'tests/browser/stagedQuestion*',
    'tests/browser/unansweredChoiceGates*',
    'tests/browser/graphKeyboardRoute*',
    'tests/browser/planePhoneReach*',
    'tests/browser/plotInteraction*',
    'tests/browser/planeReadoutEscape*',
    'tests/browser/wheelEscape*',
    'tests/browser/focusSafeToolControls*',
    'tests/browser/composedDraftRestore*',
    'tests/browser/draftEditTime.mjs',
    'tests/browser/fractionTemplateGrading*',
    'tests/browser/typedEntryRefusal*',
    'tests/browser/moduleRecoveryLock*',
    'tests/browser/closedQuestionEnter*',
    'tests/browser/feedbackTeaches*',
    'tests/browser/workedExamplePlayer*',
    'tests/browser/referenceCards*',
    'tests/browser/stepAlgebraReplay*',
    'tests/browser/radicalReplay*',
    'tests/browser/planeReplay*',
    'tests/browser/divisionReplay*',
    'tests/browser/showTheStep*',
    'tests/browser/draftPersistence*',
    'tests/browser/harnessProduction.config.mjs',
    'scripts/serve-static-spa.mjs',
    'tests/browser/studentUxPlatform*',
    'tests/browser/stepAlgebraDriver.mjs',
    // Student pass 3's drivers and the harness pages they open
    'tests/browser/submitNotQueued*',
    'tests/browser/toolDraftSyncSweep*',
    'tests/browser/toolOpenAudit*',
    'tests/browser/matrixLabFeedback*',
    'tests/browser/algebra2MatricesLesson*',
    'tests/browser/afterLastMiss*',
    'tests/browser/day1Systems*',
    'tests/browser/day2Nonunique*',
    'tests/browser/assignmentMobile*',
    'tests/browser/studentHomeToday*',
    // My Math Path's weekly panel, a session's end and My Progress, run after Home.
    'tests/browser/pathProgressTruth*',
    'tests/browser/pathSessionEnd*',
    'tests/browser/myMathPathProgress*',
    // College and Career: its plan, and the search box's own examples (polish walk row 480).
    'tests/browser/ccmrPlanHub*',
    // A failing week freeze asked for once (MyMathPathApp, weeklyFreezeAttempts).
    'tests/browser/myPathFreezeFailure*',
    'tests/browser/studentGradesRaise*',
    'tests/browser/studentResultUpNext*',
    'tests/browser/studentWhatChanged*',
    'tests/browser/gradeCenterMobile*',
    'tests/browser/stepNotQueued*',
    // #386 R12 and R5: the first operand on a fresh Step Algebra stage, and
    // Enter in a composed question's step (its driver opens the same page).
    'tests/browser/stepAlgebraFirstOperand*',
    'tests/browser/workflowStepEnter*',
    'tests/browser/toolOutcomeReach*',
    'tests/browser/feedbackReasons2*',
    'tests/browser/toolChoiceGroups*',
    'tests/browser/secureResults*',
    'tests/browser/secureExamNavigation*',
    // A Test answer whose save failed is tried again; it opens secureExamNavigation's page.
    'tests/browser/secureSaveRetry*',
    'tests/browser/secureAccessParity*',
    // secureExamToolFocus opens the practice test of the app harness's
    // `&innerScreens=1` school.
    'tests/browser/secureExamToolFocus*',
    'tests/browser/accessibilityAppHarness.vite.config.mjs',
    'tests/browser/teacherWorkflow/innerScreensFixture.js',
    'tests/browser/teacherWorkflow/fakeSecureExamService.js',
    // The touch helper the phone drivers above take their screenshots through,
    // and the proof that it keeps a phone a phone (CI12).
    'tests/browser/support/touchEmulation*',
    'tests/browser/touchAfterScreenshot*',
    'tests/browser/keyboardSweep.html',
    'tests/browser/emulator/**',
    // secureAccessParity grades with the server's own code (functions/shared
    // is above): these files and what they require.
    'functions/lib/mathPath.js',
    'functions/lib/pathContentCompiler.js',
    'functions/lib/pathFirestoreShape.js',
    'functions/lib/secureItems.js',
    'functions/lib/secureItemStorage.js',
    'package.json',
    'package-lock.json',
  ],
  'student-teacher-journeys': [
    'src/**',
    'functions/shared/**',
    // Failure notices through TEAMS: the extension's Email Parents page steps
    // and the teacher's screen (job teams-family-emails).
    'extensions/teams-sync/**',
    'tests/browser/teamsEmailPage*',
    'tests/browser/teamsReportCardPage*',
    'tests/browser/teamsFailureNotices*',
    'functions/lib/ccmrAssignmentBank.js',
    'tests/browser/teacherWorkflow/**',
    // The teacher harness swaps two services with it (NV14).
    'tests/browser/emulator/swapModules.mjs',
    'tests/browser/accessibilityAppHarness*',
    'tests/browser/studentUxPlatform*',
    'tests/browser/linearMultipleRepresentations*',
    'tests/browser/lmrProcess*',
    'tests/browser/warmupReopenDraft*',
    'tests/browser/familyPinContainment*',
    // Polish row 665: its own page, served by the teacher harness (job polish-screens).
    'tests/browser/matrixStudentPanel*',
    'tests/browser/feedbackTeaches*',
    'tests/browser/workedExamplePlayer*',
    // Every question of every lesson renders (its own job): the driver and its
    // page. Every lesson file it compiles is that job's own part (AREA_PARTS
    // below): a lesson no other driver loads runs that job alone.
    'tests/browser/everyQuestionRenders*',
    // The lessons the other drivers of this workflow, and the harness
    // fixtures, load by name (a folder where one is read as a folder). A
    // change to one of these runs every job, as any lesson did before.
    // tests/platform/ciPlan.test.mjs reads the drivers and fails when one
    // names a lesson that is missing here.
    ...DRIVER_LESSONS,
    // Our own test lessons: the drivers open these too.
    'tests/fixtures/lessons/**',
    'tests/browser/referenceCards*',
    'tests/browser/stepAlgebraReplay*',
    'tests/browser/radicalReplay*',
    'tests/browser/planeReplay*',
    'tests/browser/divisionReplay*',
    'tests/browser/showTheStep*',
    'tests/browser/readAloudTranslate*',
    'tests/browser/reviewMyWork*',
    'tests/browser/scratchpadKept*',
    // The accommodation review's QA journey, run after its emulator test.
    'tests/browser/accommodationReviewQa*',
    // The Question Editor's own checks, and the assignments they build in node.
    'tests/browser/questionEditor*',
    'tests/platform/helpers/editorPreflightFixtures.mjs',
    'tests/platform/helpers/honorsExtensionFixtures.mjs',
    // The lesson the Pre-Flight check edits, and the import that compiles it.
    'teacher-import-jsons/algebra1-module3/T2_L2_Solving_Systems_by_Substitution.json',
    'scripts/check-teacher-import.mjs',
    'tests/browser/support/touchEmulation*',
    // How readAloudTranslate, studentUxPlatform and the matrices lesson on a phone read the Work View opener's cover.
    'tests/browser/support/openerCover*',
    // The radical server-grading journeys (#548): the student emulator they
    // solve with, and the lesson the harness imports as today's.
    'tests/browser/radicalStepAlgebraDriver.mjs',
    'tests/browser/relationWorkspaceDriver.mjs',
    'teacher-import-jsons/algebra2-polynomials-radicals-honors/5_Solving_Radical_Equations_Honors_Step_Algebra.json',
    'package.json',
    'package-lock.json',
    'firebase.json',
    // Polish row 659: its own page, served by the teacher harness (job polish-screens-2).
    'tests/browser/caseTimelineClosedDays*',
  ],
  'systems-substitution-browser': [
    'src/tools/systemsWorkspace/**',
    'src/StepByStepAlgebraCore.jsx',
    'src/StepByStepAlgebra.css',
    'src/AlgebraTermRow.jsx',
    'src/algebraAstEngine.js',
    'src/algebraDistributionModel.js',
    'src/algebraLikeTermsModel.js',
    'src/tools/stepAlgebra2/StepAlgebra2.jsx',
    'src/tools/shared/usePersistentToolState.js',
    'src/platform/workView/useMathUndoHistory.js',
    'tests/browser/algebraicSubstitutionHandoff*',
    'tests/browser/algebraicSystems3x3*',
    'tests/browser/stepAlgebraDriver.mjs',
    'tests/platform/fixtures/classworkQ2RuntimeCapture.json',
    // A back-substitution ending on a negative fraction: the step's
    // final-form check is the shared engine's, the question the family's.
    'tests/browser/systemsBackSubstitution*',
    'tests/browser/systemsWorkspaceDriver.mjs',
    'tests/browser/equationWorkspacePlanner.mjs',
    'tests/browser/relationWorkspaceDriver.mjs',
    'tests/browser/support/touchEmulation.mjs',
    'functions/shared/algebra/**',
    'functions/shared/toolMath/systemsWorkspace/**',
    'functions/shared/serverGrading/**',
    'functions/shared/questionFamiliesSystemsAlgebraic.mjs',
    'functions/shared/questionFamilyEngine.mjs',
    'functions/shared/questionFamilyContract.mjs',
  ],
  'theme-certification': [
    'src/**',
    'index.html',
    'scripts/audit-theme-colors.mjs',
    'scripts/lib/themeColorFlow.mjs',
    'scripts/theme-color-baseline.json',
    'scripts/theme-token-baseline.json',
    'scripts/theme-indirect-baseline.json',
    'tests/browser/darkModeCertification.mjs',
    'tests/browser/themeAudit.mjs',
    'tests/browser/workViewCertification*',
    'tests/browser/teacherWorkflow/**',
    'tests/platform/themeArchitecture.test.mjs',
    'tests/platform/darkModeArchitecture.test.mjs',
    // Windows' contrast themes: the forced-colours walk, its rules and its self-test, and what it walks and
    // imports (the certified scenes and the modules they load, their standalone pages, the stubbed server that
    // serves them, and the Tab walk's focus-indicator rule it judges focus by).
    'tests/browser/forcedColors*',
    'scripts/lib/forcedColors.mjs',
    'tests/platform/forcedColors*',
    // What colour alone told apart, read in the app's own themes (WCAG 1.4.1), and walked under forced colours too.
    'tests/browser/colourAloneCues*',
    'tests/browser/accessibilityCertification.mjs',
    'tests/browser/accessibilityTeacherScreens.mjs',
    'tests/browser/accessibilityAudit.mjs',
    'tests/browser/accessibilityKeyboardReach.mjs',
    'tests/browser/accessibilitySecureExam*',
    'tests/browser/support/touchEmulation*',
    'tests/browser/studentUxPlatform*',
    'tests/browser/keyboardSweep*',
    'tests/browser/emulator/**',
    'scripts/lib/keyboardReach.mjs',
    'scripts/lib/accessibilityRatchet.mjs',
    'package.json',
  ],
  'work-view-browser-matrix': [
    'src/components/common/EnlargeableFigure.jsx',
    'src/components/common/WorkViewShell.css',
    'src/components/student/MobileViewportContainer.jsx',
    'src/components/student/MathToolMobileLayout.css',
    // Submit's own layout in the action bar the opener sweep's room check holds to the screen.
    'src/components/student/SubmitCost.css',
    'src/platform/workView/**',
    'src/platform/graph/graphScaleService.js',
    'src/QuestionEngine.jsx',
    'src/questionDraftStorage.js',
    'src/tools/shared/usePersistentToolState.js',
    'src/tools/toolStatePersistence.js',
    'src/platform/workflow/WorkflowRunner.jsx',
    // A staged step's room in Work View: measured by the runner, laid out by WorkViewShell.css (opener sweep, staged).
    'src/platform/workflow/stepRoom.js',
    'src/platform/workflow/useStepRoom.js',
    'src/platform/workflow/WorkflowFocusMode.css',
    // A hint asked for on a staged step stays in sight while the step settles, and takes focus (opener sweep, hint).
    'src/platform/supports/hints/hintPanelReveal.js',
    'src/platform/supports/hints/HintPanel.jsx',
    'src/tools/**',
    'scripts/run-draft-persistence-certification.mjs',
    'scripts/lib/gateServer.mjs',
    'tests/browser/emulator/**',
    'tests/browser/draftPersistence*',
    'tests/platform/toolDraftPersistence*.test.mjs',
    'tests/platform/draftPersistenceFindings.test.mjs',
    'tests/platform/fixtures/draftPersistenceFindings.json',
    'src/platform/performance/**',
    'scripts/certify-performance*.mjs',
    'tests/platform/durableActionOutbox.test.mjs',
    'tests/browser/testCycleDevice.mjs',
    'tests/browser/durableOutbox*',
    'src/InteractiveGraphWorkspace.jsx',
    'src/tools/shared/CoordinatePlane.jsx',
    'src/tools/transformations/**',
    'src/tools/graphing2/**',
    'src/tools/functionInvestigation2/**',
    'src/tools/constraintFunctionBuilder/**',
    'src/tools/sequenceExplorer/**',
    'src/tools/systemsWorkspace/**',
    'src/algebraAstEngine.js',
    'tests/browser/algebraicSubstitutionHandoff*',
    'tests/platform/fixtures/classworkQ2RuntimeCapture.json',
    'src/SystemGrader.jsx',
    'src/StepByStepAlgebra.jsx',
    'src/StepByStepAlgebraCore.jsx',
    'src/MultiRelationAlgebra.jsx',
    'src/MultiRelationAlgebraCore.jsx',
    'src/tools/stepAlgebra2/**',
    'src/tools/inverseComposition/**',
    'src/tools/functionOperations/**',
    'src/tools/parabolaGeometry/**',
    'src/tools/polynomialWorkshop/**',
    'src/tools/signSolutionAnalyzer/**',
    'src/tools/complexPlane/**',
    'src/tools/exponentialLog/**',
    'src/tools/representationMatch/**',
    'src/tools/intervalNumberLine/**',
    'src/tools/relationMapping/**',
    'src/tools/openSortBoard/**',
    'src/tools/workViewInventory.js',
    'src/tools/workViewCertificationManifest.js',
    'tests/browser/workViewCertification*',
    'tests/platform/workViewStage4Certification.test.mjs',
    'src/ScratchpadOverlay.jsx',
    'tests/browser/workViewMatrix*',
    'tests/platform/fixtures/workViewMatrixFindings.json',
    'tests/platform/workViewMatrixFindings.test.mjs',
    // What Work View's opener covers on every surface it floats over, the assignment screen's tries and completion
    // badges, and one scroller in Work View (work-view-opener-cover): the driver, its reader, the pages it reads,
    // the harnesses that serve them, and what draws the rows, figures and badges it measures.
    'tests/browser/workViewOpenerCover*',
    'tests/browser/support/openerCover*',
    'tests/browser/studentUxPlatform*',
    'tests/browser/hostAccessibility*',
    'tests/browser/colourAloneCues*',
    'tests/browser/accessibilityCertification.mjs',
    'tests/browser/accessibilityTeacherScreens.mjs',
    'tests/browser/forcedColors.vite.config.mjs',
    'tests/browser/teacherWorkflow/**',
    'tests/platform/fixtures/pathToolQuestions.mjs',
    'tests/platform/workViewOpenerCover.test.mjs',
    'src/App.css',
    'src/GraphDisplay.jsx',
    'src/GraphScenarioMatch.jsx',
    'src/components/labs/**',
    'src/components/student/PathQuestionStimulus.jsx',
    'src/components/student/MyMathPathSessionRecap.jsx',
    'src/components/question/RichQuestionRuntime.jsx',
    'src/dev/MathToolsLab.jsx',
  ],
  'work-view-stage-4-certification': [
    'src/tools/**',
    'src/QuestionEngine.jsx',
    'src/dev/MathToolsLab.jsx',
    'src/App.css',
    'src/index.css',
    'src/components/common/**',
    'src/components/student/**',
    'src/platform/workView/**',
    'src/platform/mobile/**',
    'src/ScratchpadOverlay.jsx',
    'tests/browser/workViewCertification*',
    // The terminal transition's driver and the page it opens.
    'tests/browser/workViewTerminalTransition*',
    'tests/platform/workViewStage4Certification.test.mjs',
  ],
};

const escape = (text) => text.replace(/[.+?^${}()|[\]\\]/g, '\\$&');

/** A `paths` pattern as a regular expression: `**` crosses folders, `*` does not. */
export const patternRegExp = (pattern) => new RegExp(`^${pattern.split('**').map((part) => part.split('*').map(escape).join('[^/]*')).join('.*')}$`);

/** GitHub's rule: patterns in order, the last one that matches decides. */
export const reachedBy = (file, patterns) => {
  let reached = false;
  for (const pattern of patterns) {
    const negated = pattern.startsWith('!');
    if (patternRegExp(negated ? pattern.slice(1) : pattern).test(file)) reached = !negated;
  }
  return reached;
};

/**
 * For each workflow in `areas`, whether a change to `files` runs it. `files`
 * is null when the change is unknown (a push to main, a manual run, a diff
 * that could not be read): then everything runs.
 */
export const changedAreas = (files, areas = CI_AREAS) => {
  const everything = files === null || files.some((file) => reachedBy(file, RUN_EVERYTHING));
  return Object.fromEntries(Object.entries(areas)
    .map(([workflow, patterns]) => [workflow, everything || files.some((file) => reachedBy(file, patterns))]));
};

/** The first changed file that runs `workflow`, for the run's summary; null if none does. */
export const firstReaching = (files, patterns) => (files || []).find((file) => reachedBy(file, patterns)) ?? null;

/* --- tiers, parts and lanes ------------------------------------------------ */

/** The label that runs every workflow on a pull request, draft or not. */
export const FULL_CI_LABEL = 'full-ci';

/** The workflow every run calls, whatever changed. */
export const SUITE = 'full-platform-suite';

/**
 * The area workflows a draft pull request still runs: no browser, under a
 * minute each. Every other area workflow drives a browser and waits for the
 * pull request to be marked ready for review.
 */
export const FAST_TIER_AREAS = ['algebra1-fidelity-v2-certification', 'answer-acceptance-audit'];

/**
 * Jobs of a workflow that a change can reach without reaching the rest of it.
 * When the changed files reach a workflow only through a part's patterns, the
 * workflow is called with `only` set to that part's jobs. `fast` parts also
 * run on a draft. The workflow must declare the `only` input, and each of its
 * jobs must honour it (tests/platform/ciPlan.test.mjs).
 */
export const AREA_PARTS = {
  'student-teacher-journeys': {
    // Every question of every lesson compiles and renders: five minutes, and
    // the one browser job that reads every lesson file.
    lessons: { jobs: ['every-question-renders'], patterns: ['teacher-import-jsons/**', 'tests/fixtures/lessons/**'], fast: true },
  },
};

/**
 * A change made only of these cannot reach the emulator jobs of
 * full-platform-suite.yml that SUITE_LIGHT_JOBS leaves out: lessons, documents
 * and plans are read by the platform tests, the audits and one integration
 * suite (kept), never by the Firestore rules or the other emulator runs
 * (tests/platform/ciPlan.test.mjs reads those tests to keep it true).
 */
export const LIGHT_CHANGE = ['docs/**', 'teacher-import-jsons/**', '*.md'];

/** What full-platform-suite.yml runs for a LIGHT_CHANGE. Left out: live-challenge-launch, the four firestore-certifications-* jobs and real-rules-browser. */
export const SUITE_LIGHT_JOBS = ['platform-tests', 'live-challenge-finish', 'audits-and-builds', 'switch-ledger'];

/** Workflows that can be called in part, and so declare the `only` input. */
export const PARTIAL_WORKFLOWS = [SUITE, ...Object.keys(AREA_PARTS)];

/**
 * How many lanes pull requests share: browser workflows (CI_PR_HEAVY_SLOTS)
 * and the full platform suite (CI_PR_SUITE_SLOTS). The caps keep the pull-
 * request work that can sit in the runner queue in front of main bounded
 * whatever the repository variables say (docs/ci.md works the minutes out).
 */
export const LANE_SLOTS = Object.freeze({
  heavy: { fallback: 2, max: 3 },
  suite: { fallback: 3, max: 6 },
});

const slots = (value, { fallback, max }) => {
  const count = Number.parseInt(value, 10);
  return Number.isInteger(count) && String(count) === String(value).trim() && count >= 1 && count <= max ? count : fallback;
};

/**
 * Which of `count` lanes a pull request's run joins: the one the fewest other
 * pull requests' unfinished runs are in. `busy` is the lane index of each of
 * those runs (read back from their "Changed areas" job, laneTag below; a run
 * whose lane could not be read is left out). Ties go round-robin by the run's
 * number, so with nothing readable runs spread across the lanes in the order
 * they arrive instead of piling into lane 0, and never by pull-request number
 * (two numbers with the same remainder used to share a lane while another
 * stood empty).
 */
export const chooseLane = (count, busy = [], runNumber = 0) => {
  const load = Array.from({ length: count }, () => 0);
  (Array.isArray(busy) ? busy : []).forEach((lane) => { if (Number.isInteger(lane) && lane >= 0 && lane < count) load[lane] += 1; });
  const start = (Number.isInteger(Number(runNumber)) && Number(runNumber) >= 0 ? Number(runNumber) : 0) % count;
  let best = start;
  for (let step = 1; step < count; step += 1) {
    const lane = (start + step) % count;
    if (load[lane] < load[best]) best = lane;
  }
  return best;
};

/**
 * The lanes a run is in, as the name of a step of its "Changed areas" job
 * (ci.yml), which is how the next run reads them back through the API.
 */
export const laneTag = ({ heavy = null, suite = null } = {}) => `Lanes: heavy=${heavy ?? 'none'} suite=${suite ?? 'none'}`;

/** laneTag's inverse; null for anything else. */
export const parseLaneTag = (name) => {
  const match = /^Lanes: heavy=(\d{1,2}|none) suite=(\d{1,2}|none)$/.exec(String(name ?? ''));
  if (!match) return null;
  const read = (value) => (value === 'none' ? null : Number(value));
  return { heavy: read(match[1]), suite: read(match[2]) };
};

/**
 * What one run of ci.yml calls.
 *
 * @param {object} run
 * @param {string} run.event        github.event_name
 * @param {string[]|null} run.files the pull request's changed files; null when unknown
 * @param {boolean} [run.draft]     the pull request is a draft
 * @param {string[]} [run.labels]   the pull request's labels
 * @param {number|null} [run.prNumber]
 * @param {string|number} [run.runId]
 * @param {string|number} [run.runNumber] github.run_number: breaks ties between equally busy lanes
 * @param {number|string} [run.heavySlots] pull requests that may run browser workflows at once (default 2, at most 3)
 * @param {number|string} [run.suiteSlots] pull requests that may run full-platform-suite.yml at once (default 3, at most 6)
 * @param {object} [run.busy]       { heavy: number[], suite: number[] }: the lane of each other
 *                                  pull request's unfinished run (chooseLane)
 *
 * Returns, for every job of ci.yml that calls a workflow:
 *   areas[job]  whether this run calls it (the suite is always called)
 *   only[job]   '' for the whole workflow, or the comma-separated jobs to run
 *   lanes[job]  the concurrency lane: `pr-<i>` shared between pull requests, or `run-<id>`, this run's own
 *   why[job]    one line for the run's summary
 * and `tier` (fast | full), `required` (the jobs the CI gate must see succeed),
 * `lane` ({ heavy, suite }: the shared lane indices this run is in, null for
 * none) and `laneTag` (the same, as ci.yml names a step with it).
 *
 * Anything that is not a pull request is tier `full`, every workflow, whole,
 * in no shared lane: nothing a pull request does or is labelled can reach it.
 */
export const ciPlan = ({ event, files = null, draft = false, labels = [], prNumber = null, runId = '', runNumber = 0, heavySlots, suiteSlots, busy = {} } = {}) => {
  const pullRequest = event === 'pull_request';
  const forced = pullRequest && labels.includes(FULL_CI_LABEL);
  const known = pullRequest && Array.isArray(files);
  const ciChange = known ? firstReaching(files, RUN_EVERYTHING) : null;
  const everything = !known || forced || Boolean(ciChange);
  const tier = pullRequest && draft && !forced ? 'fast' : 'full';
  const everythingBecause = !pullRequest ? `${event || 'not a pull request'}: every workflow runs`
    : forced ? `label ${FULL_CI_LABEL}`
      : !known ? 'the change could not be read'
        : `CI changed (${ciChange})`;

  const ownLane = `run-${runId || 'local'}`;
  // A pull request's run joins the least busy of the shared lanes; anything
  // else (and a run that cannot say which pull request it is) is in its own.
  const shared = pullRequest && Number.isInteger(Number.parseInt(prNumber, 10));
  const heavyLane = shared ? chooseLane(slots(heavySlots, LANE_SLOTS.heavy), busy?.heavy, Number.parseInt(runNumber, 10)) : null;
  const suiteLane = shared ? chooseLane(slots(suiteSlots, LANE_SLOTS.suite), busy?.suite, Number.parseInt(runNumber, 10)) : null;
  let inHeavyLane = false;

  const areas = {};
  const only = {};
  const lanes = {};
  const why = {};

  const light = known && !everything && files.length > 0 && files.every((file) => reachedBy(file, LIGHT_CHANGE));
  areas[SUITE] = true;
  only[SUITE] = light ? SUITE_LIGHT_JOBS.join(',') : '';
  lanes[SUITE] = shared ? `pr-${suiteLane}` : ownLane;
  why[SUITE] = light ? `runs on every pull request; only lessons and documents changed, so without the emulator jobs they cannot reach` : 'runs on every pull request';

  for (const [area, patterns] of Object.entries(CI_AREAS)) {
    const whole = everything ? everythingBecause : (firstReaching(files, patterns) ?? null);
    const parts = Object.entries(AREA_PARTS[area] || {})
      .map(([name, part]) => ({ name, ...part, because: everything ? everythingBecause : (firstReaching(files, part.patterns) ?? null) }))
      .filter((part) => part.because);
    const fastArea = FAST_TIER_AREAS.includes(area);
    const partial = tier === 'fast' && !fastArea ? parts.filter((part) => part.fast) : (whole ? [] : parts);
    const runsWhole = Boolean(whole) && (tier === 'full' || fastArea);

    areas[area] = runsWhole || partial.length > 0;
    only[area] = runsWhole ? '' : [...new Set(partial.flatMap((part) => part.jobs))].join(',');
    // A whole browser workflow takes its turn among pull requests. A part of
    // one, a workflow with no browser, and anything skipped stay out of the lanes.
    // A draft never runs a browser workflow whole, so it is never in these lanes.
    const heavy = shared && runsWhole && !fastArea;
    inHeavyLane ||= heavy;
    lanes[area] = heavy ? `pr-${heavyLane}` : ownLane;
    why[area] = runsWhole ? whole
      : partial.length ? `${partial.map((part) => part.because).join(', ')}: only ${only[area]}`
        : whole || parts.length ? `draft pull request: runs when it is marked ready for review (${whole || parts[0].because})`
          : 'no file in its area changed';
  }

  const required = Object.keys(areas).filter((job) => areas[job]);
  const lane = { heavy: inHeavyLane ? heavyLane : null, suite: shared ? suiteLane : null };
  return { event: event || '', tier, everything, areas, only, lanes, why, required, lane, laneTag: laneTag(lane) };
};
