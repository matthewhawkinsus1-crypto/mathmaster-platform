// Student pass 3's browser drivers run in CI (wave 7, CI hygiene).
//
// Twenty of them ran by hand only: a driver no workflow runs finds nothing,
// and two of them (toolDraftSyncSweep, studentHomeToday) had been red on main
// without anyone seeing it. This pins each one to a job, and that job to the
// server the driver needs:
//
//   plain   `npx vite --host 127.0.0.1 --port 5199` (AUDIT_ORIGIN)
//   teacher the teacher-workflow harness on 5188 (TEACHER_HARNESS_ORIGIN)
//   a11yApp the accessibility App harness, which askMyTeacherJourneys needs
//   stubbed the emulator Vite config's stubbed services (secureAccessParity)
//   self    the driver starts its own servers (emulator, bridge, Vite)
//   vite    the driver starts the plain dev server itself, and nothing else:
//           no emulator, no bridge, no callables (systemsRushScreens)
//
// A step that only runs on a schedule counts only where it is meant to.

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { jobsOf, readWorkflow as read, runsOnPullRequest, stepsOf } from './helpers/ciWorkflows.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

const SERVERS = {
  plain: /npx vite --host 127\.0\.0\.1 --port 5199 --strictPort/,
  teacher: /npx vite --config tests\/browser\/teacherWorkflow\/vite\.config\.mjs/,
  a11yApp: /TEACHER_HARNESS_PORT=(\d+) npx vite --config tests\/browser\/accessibilityAppHarness\.vite\.config\.mjs/,
  stubbed: /npx vite --config tests\/browser\/emulator\/vite\.config\.mjs[^\n]*--port (\d+)/,
  self: null,
  vite: null,
};

const DRIVERS = [
  // Two jobs of about seven minutes: one runner took fourteen for them all.
  ['student-runtime-browser-gates.yml', 'pass3-student-screens', 'plain', [
    'submitNotQueued', 'toolDraftSyncSweep', 'matrixLabFeedback', 'day1SystemsJourney', 'day2NonuniqueJourneys',
  ]],
  ['student-runtime-browser-gates.yml', 'pass3-student-screens-2', 'plain', [
    'afterLastMiss', 'assignmentMobile', 'studentHomeToday', 'studentGradesRaise', 'studentResultUpNext',
    'studentWhatChanged', 'gradeCenterMobile', 'stepNotQueued', 'toolOutcomeReach', 'feedbackReasons2',
    'toolChoiceGroups',
    // #386 R12: the first operand on a fresh Step Algebra stage is kept.
    // #386 R5: Enter in a composed question's step never submits it.
    'stepAlgebraFirstOperand', 'workflowStepEnter',
    // My Math Path's weekly panel (the grade so far), a session's end (the next
    // weekly session) and My Progress (the weeks hit). They ran by hand only,
    // and each had failed since 10 to 13 October. What they show is worked out
    // in functions/shared, which this workflow's area reaches.
    'pathProgressTruth', 'pathSessionEnd', 'myMathPathProgress',
    // College and Career's plan and search box (polish walk row 480), by hand only until then.
    'ccmrPlanHub',
  ]],
  // The new student view's screens, on a server of its own. The check had stood only among the files that start jobs.
  ['student-runtime-browser-gates.yml', 'pass3-student-screens', 'self', ['newStudentViewScreens']],
  ['student-runtime-browser-gates.yml', 'pass3-secure-screens', 'self', ['secureResults', 'secureExamNavigation', 'secureSaveRetry']],
  // CI10: the M2 T2 lessons' every question, laptop and phone, and their tries.
  ['student-runtime-browser-gates.yml', 'student-runtime-2', 'plain', ['algebra1Module2Topic2']],
  // WCAG 1.4.13: the plane's hover readout and the wheels' detail close on Escape.
  ['student-runtime-browser-gates.yml', 'student-runtime-3', 'plain', ['planeReadoutEscape', 'wheelEscape']],
  // Ran by hand only, and had gone stale: Graphing 2's plane stays put while
  // points are placed (it jumped 18px), and a point is dragged from its dot.
  ['student-runtime-browser-gates.yml', 'student-runtime-3', 'plain', ['plotInteraction']],
  // Focus that leaves a math box inside MathLive's 60 ms hand-over stays where
  // it went (math-box-focus): a Tab, a held Tab, the page's moves, a blur.
  // In student-runtime-4 since 2026-12-19, when student-runtime-3's eighteen drivers became two jobs of nine.
  ['student-runtime-browser-gates.yml', 'student-runtime-4', 'plain', ['mathBoxFocus']],
  // FB10: after a miss, the hint opens under it and Check stays in view.
  // In student-teaching since the student job was split (28 minutes of its 35).
  ['student-teacher-journeys.yml', 'student-teaching', 'plain', ['feedbackTeachesHintPlace']],
  // The worked-example replays, out of the student job and its 35 minutes (WE-E2).
  ['student-teacher-journeys.yml', 'student-replays', 'plain', ['stepAlgebraReplay', 'radicalReplay', 'planeReplay', 'divisionReplay']],
  ['student-runtime-browser-gates.yml', 'pass3-secure-screens', 'stubbed', ['secureAccessParity']],
  // The secure exam's reference sheet and graphing calculator stay in the
  // test's Tab round, in the real app (student-a11y-2).
  ['student-runtime-browser-gates.yml', 'pass3-secure-screens', 'a11yApp', ['secureExamToolFocus']],
  // Two jobs since 25 December 2026 (27 minutes of its 30, then cancelled at 30 with one step to go): the halves are below.
  ['student-teacher-journeys.yml', 'pass3-student-journeys', 'teacher', [
    'teacherWorkflow/assignmentChromeJourneys', 'teacherWorkflow/studentNameJourneys',
    // A student's panel opens that student's own record, from every way in.
    'teacherWorkflow/fullStudentRecordJourneys',
    'teacherWorkflow/draftSaveNoticeReloadJourneys', 'teacherWorkflow/phoneSaveLineJourneys',
  ]],
  ['student-teacher-journeys.yml', 'pass3-student-journeys-2', 'teacher', [
    // LC23: the Practice Passes switch in the real Review, desktop and phone.
    'teacherWorkflow/practicePassSwitchJourneys',
    'teacherWorkflow/setupTitleOnceJourneys',
    // The matrices lesson on a phone in the real App (PH10, PH03, P-4), run by hand only until student-keyboard-ci.
    'teacherWorkflow/matrixLabPhoneJourneys',
  ]],
  ['student-teacher-journeys.yml', 'pass3-student-journeys-2', 'a11yApp', ['teacherWorkflow/askMyTeacherJourneys']],
  // The support evidence report, read from the PDF it prints.
  ['student-teacher-journeys.yml', 'teacher-case-review', 'teacher', ['teacherWorkflow/supportReportPrintJourneys']],
  ['student-teacher-journeys.yml', 'teacher-case-review', 'teacher', ['teacherWorkflow/caseReviewPrintJourneys']],
  // Create and Assign speaks to a teacher, first try included.
  ['student-teacher-journeys.yml', 'teacher-case-review', 'teacher', ['teacherWorkflow/createAndAssignWordsJourneys']],
  // The Path Simulator's Question bench opens lessons, and no Test.
  ['student-teacher-journeys.yml', 'teacher-case-review', 'teacher', ['teacherWorkflow/questionBenchJourneys']],
  // The Google Classroom page counts its steps in order.
  ['student-teacher-journeys.yml', 'polish-screens', 'teacher', ['teacherWorkflow/classroomStepsJourneys']],
  // Polish walk: A content upgrade says it saved once.
  ['student-teacher-journeys.yml', 'polish-screens', 'teacher', ['teacherWorkflow/contentUpgradeSaidOnceJourneys']],
  // Polish walk: A notice never covers a dialog's buttons.
  ['student-teacher-journeys.yml', 'polish-screens', 'teacher', ['teacherWorkflow/noticesAboveFooterJourneys']],
  // Polish walk: Published comes first after Create & Assign.
  ['student-teacher-journeys.yml', 'polish-screens', 'teacher', ['teacherWorkflow/publishedComesFirstJourneys']],
  // Polish walk: Too few questions reads as too few questions.
  ['student-teacher-journeys.yml', 'polish-screens', 'teacher', ['teacherWorkflow/matrixTooFewQuestionsJourneys']],
  // Polish walk: The pressed student's card stays beside a long Student Matrix (row 665).
  ['student-teacher-journeys.yml', 'polish-screens', 'teacher', ['matrixStudentPanel']],
  // Polish walk: Home before a teacher's first class.
  ['student-teacher-journeys.yml', 'polish-screens', 'teacher', ['teacherWorkflow/homeBeforeFirstClassJourneys']],
  // Polish walk: The Math Tools list is never under the tool.
  ['student-teacher-journeys.yml', 'polish-screens', 'teacher', ['teacherWorkflow/mathToolsListStaysPutJourneys']],
  // The demo school names the skill.
  ['student-teacher-journeys.yml', 'polish-screens', 'teacher', ['teacherWorkflow/demoPathNamedJourneys']],
  // The upgrade dialog shows questions, not the lesson file.
  ['student-teacher-journeys.yml', 'polish-screens', 'teacher', ['teacherWorkflow/upgradeNamesTheQuestionJourneys']],
  // Classes & rosters names a tab that is there.
  ['student-teacher-journeys.yml', 'polish-screens', 'teacher', ['teacherWorkflow/accountsTabNamedJourneys']],
  // In View as Student, Teacher review lay on Submit.
  ['student-teacher-journeys.yml', 'polish-screens', 'teacher', ['teacherWorkflow/teacherReviewClearsSubmitJourneys']],
  // My Math Path told a new student how their recent work went.
  ['student-teacher-journeys.yml', 'polish-screens', 'teacher', ['teacherWorkflow/reviewClaimsNoRecentWorkJourneys']],
  // A skill the class had not reached was called Review.
  ['student-teacher-journeys.yml', 'polish-screens', 'teacher', ['teacherWorkflow/notReachedIsNotReviewJourneys']],
  // A refused My Math Path read is said in words.
  ['student-teacher-journeys.yml', 'polish-screens', 'teacher', ['teacherWorkflow/noDatabaseTextJourneys']],
  // A finished Recovery says its limit
  ['student-teacher-journeys.yml', 'polish-screens', 'teacher', ['teacherWorkflow/recoverySaysTheCapJourneys']],
  // A TEAMS tab is never a blank page
  ['student-teacher-journeys.yml', 'polish-screens', 'teacher', ['teacherWorkflow/teamsTabWithoutClassesJourneys']],
  // A closed lesson's Recovery is not "Ready"
  ['student-teacher-journeys.yml', 'polish-screens', 'teacher', ['teacherWorkflow/closedRecoveryNotReadyJourneys']],
  // Set to 5 or 6, no student could start the week.
  ['student-teacher-journeys.yml', 'polish-screens', 'teacher', ['teacherWorkflow/weeklyCountAsSetJourneys']],
  // Home told the teacher to check the device of a student who had finished.
  ['student-teacher-journeys.yml', 'polish-screens', 'teacher', ['teacherWorkflow/leftTheLessonJourneys']],
  // A refused Delete said why 2,500 pixels above the window.
  ['student-teacher-journeys.yml', 'polish-screens', 'teacher', ['teacherWorkflow/adminAnswerInSightJourneys']],
  // Six solid colors that meant nothing.
  ['student-teacher-journeys.yml', 'polish-screens', 'teacher', ['teacherWorkflow/oneColourMenuJourneys']],
  // 238 pixels stood between "y =" and its answer box.
  ['student-teacher-journeys.yml', 'polish-screens', 'teacher', ['teacherWorkflow/labelBesideItsBoxJourneys']],
  // "31 finalized grades · No finalized grade could be produced yet".
  ['student-teacher-journeys.yml', 'polish-screens', 'teacher', ['teacherWorkflow/needsReviewAgreesJourneys']],
  // A student's My Math Path, opened by a teacher, is headed with their name in reading order
  ['student-teacher-journeys.yml', 'polish-screens', 'teacher', ['teacherWorkflow/pathGreetsByNameJourneys']],
  // The page read the chosen class only as it opened.
  ['student-teacher-journeys.yml', 'polish-screens', 'teacher', ['teacherWorkflow/classPageFollowsTheBarJourneys']],
  // "No students match that search" on an empty roster nobody had searched.
  ['student-teacher-journeys.yml', 'polish-screens', 'teacher', ['teacherWorkflow/noSearchNoMatchJourneys']],
  // Find looked for the "&" as a word.
  ['student-teacher-journeys.yml', 'polish-screens-2', 'teacher', ['teacherWorkflow/findWithAndJourneys']],
  // Each mark dropped the keyboard's place.
  ['student-teacher-journeys.yml', 'polish-screens-2', 'teacher', ['teacherWorkflow/attendanceKeepsPlaceJourneys']],
  // Two attendance lists went by first name, the rest of the product by last.
  ['student-teacher-journeys.yml', 'polish-screens-2', 'teacher', ['teacherWorkflow/attendanceByLastNameJourneys']],
  // "Algebra II — Period 3", then "Period 3" again.
  ['student-teacher-journeys.yml', 'polish-screens-2', 'teacher', ['teacherWorkflow/classesSaidOnceJourneys']],
  // A button that did nothing for a teacher.
  ['student-teacher-journeys.yml', 'polish-screens-2', 'teacher', ['teacherWorkflow/classMembershipIsTextJourneys']],
  // The Mac shortcut was shown on a Chromebook.
  ['student-teacher-journeys.yml', 'polish-screens-2', 'teacher', ['teacherWorkflow/findKeyForThisComputerJourneys']],
  // "Algebra II — Period 3 · Period 3"
  ['student-teacher-journeys.yml', 'polish-screens-2', 'teacher', ['teacherWorkflow/periodOnceInChoicesJourneys']],
  // A press on the words saved 3 sessions.
  ['student-teacher-journeys.yml', 'polish-screens-2', 'teacher', ['teacherWorkflow/sessionsPerWeekNamedJourneys']],
  // The times stayed on the other day.
  ['student-teacher-journeys.yml', 'polish-screens-2', 'teacher', ['teacherWorkflow/bellTimesFollowTheDayJourneys']],
  // Award turned into Retry when nothing had been sent.
  ['student-teacher-journeys.yml', 'polish-screens-2', 'teacher', ['teacherWorkflow/awardButtonSaysAwardJourneys']],
  // "Nothing from Ellis, Gray's attempts"
  ['student-teacher-journeys.yml', 'polish-screens-2', 'teacher', ['teacherWorkflow/conversationNamesTheStudentJourneys']],
  // The status looked indented.
  ['student-teacher-journeys.yml', 'polish-screens-2', 'teacher', ['teacherWorkflow/statusUnderItsHeadingJourneys']],
  // A menu with no name.
  ['student-teacher-journeys.yml', 'polish-screens-2', 'teacher', ['teacherWorkflow/previewSectionNamedJourneys']],
  // Edit Questions: the arrows offer only a move that Save keeps.
  ['student-teacher-journeys.yml', 'polish-screens-2', 'teacher', ['teacherWorkflow/reorderWithinTheSectionJourneys']],
  // Curriculum Pacing: the preview shows no score and no confidence level.
  ['student-teacher-journeys.yml', 'polish-screens-2', 'teacher', ['teacherWorkflow/pacingPreviewInWordsJourneys']],
  // The new view, Families: Failure notices is titled once.
  ['student-teacher-journeys.yml', 'polish-screens-2', 'teacher', ['teacherWorkflow/failureNoticesTitledOnceJourneys']],
  // Case review, Grades: the last column is not cut on a laptop.
  ['student-teacher-journeys.yml', 'polish-screens-2', 'teacher', ['teacherWorkflow/gradesTableFitsJourneys']],
  // Combine accounts: from and to only when the district ID changes.
  ['student-teacher-journeys.yml', 'polish-screens-2', 'teacher', ['teacherWorkflow/combineSameNumberJourneys']],
  // Teacher review: what staging says is under its button.
  ['student-teacher-journeys.yml', 'polish-screens-2', 'teacher', ['teacherWorkflow/repairAnswerBesideButtonJourneys']],
  // Row 550: Home asks for a class only when there is one to choose
  ['student-teacher-journeys.yml', 'polish-screens-2', 'teacher', ['teacherWorkflow/noClassToChooseJourneys']],
  // Polish walk, row 415: a closed question has one Next button, in the bar, and Enter still goes on.
  ['student-teacher-journeys.yml', 'polish-screens-2', 'teacher', ['teacherWorkflow/oneNextButtonJourneys']],
  // Polish walk, row 498: on My Math Path a choice marked wrong shows a ✗, not the ✓ of a chosen one.
  ['student-teacher-journeys.yml', 'polish-screens-2', 'teacher', ['teacherWorkflow/pathMarkedChoiceJourneys']],
  // Polish walk, row 477: Home and the live room do not load levels, so they no longer call every student Establishing Baseline.
  ['student-teacher-journeys.yml', 'polish-screens-2', 'teacher', ['teacherWorkflow/homeBadgeSaysOnlyWhatIsKnownJourneys']],
  // Polish walk, row 482: the button that closes the reference sheet is as wide as its words.
  ['student-teacher-journeys.yml', 'polish-screens-2', 'teacher', ['teacherWorkflow/referenceCloseFitsJourneys']],
  // Polish walk, row 442: one student counted reads student, not students.
  ['student-teacher-journeys.yml', 'polish-screens-2', 'teacher', ['teacherWorkflow/oneUniqueStudentJourneys']],
  // Polish walk, row 462: Inspect Response shows a teacher's result and history only after a teacher changed the grade.
  ['student-teacher-journeys.yml', 'polish-screens-2', 'teacher', ['teacherWorkflow/inspectorSaysWhoGradedJourneys']],
  // Polish walk, row 378: the Discipline Tracker names no district's own form.
  ['student-teacher-journeys.yml', 'polish-screens-2', 'teacher', ['teacherWorkflow/conductFormWordsJourneys']],
  // Home and the class page do not explain the program.
  ['student-teacher-journeys.yml', 'polish-screens-2', 'teacher', ['teacherWorkflow/plainHomeWordsJourneys']],
  // Polish walk: A student's empty Progress tab says what will appear (row 655).
  ['student-teacher-journeys.yml', 'polish-screens-2', 'teacher', ['teacherWorkflow/progressTabEmptyJourneys']],
  // Polish walk: A closed day on the case review Timeline says what happened (row 659).
  ['student-teacher-journeys.yml', 'polish-screens-2', 'teacher', ['caseTimelineClosedDays']],
  // Polish walk: Offline, the teacher's screens say whose connection it is (row 669).
  ['student-teacher-journeys.yml', 'polish-screens-2', 'teacher', ['teacherWorkflow/teacherOfflineNoticeJourneys']],
  // The 3-2-1 before a Live Challenge round, inside its box.
  ['student-teacher-journeys.yml', 'question-editor', 'teacher', ['teacherWorkflow/countdownInItsBoxJourneys']],
  // A Solver Race round's equation, on the projector.
  ['student-teacher-journeys.yml', 'question-editor', 'teacher', ['teacherWorkflow/liveChallengeProjectorEquation']],
  // The winners' names on a teacher's phone.
  ['student-teacher-journeys.yml', 'question-editor', 'teacher', ['teacherWorkflow/finalStandingsNames']],
  // Polish walk, row 439: with nothing chosen, Grades opens on the first lesson that anyone in the class has begun.
  ['student-teacher-journeys.yml', 'app-urls', 'teacher', ['teacherWorkflow/gradesOpensOnWorkJourneys']],
  // Polish walk, row 157: opening words at the left, no code in ordinary letters, a period once, and no repeat of the teacher's own email.
  ['student-teacher-journeys.yml', 'app-urls', 'teacher', ['teacherWorkflow/studentAccessReadsLeftJourneys']],
  // Polish walk, row 378: Grade Export says its files are for the district's gradebook.
  ['student-teacher-journeys.yml', 'app-urls', 'teacher', ['teacherWorkflow/gradeExportWordsJourneys']],
  // What prints from the dark theme is what prints from the light one: the worksheet PDF, pixel for pixel, and five screens' text and background colors.
  ['student-teacher-journeys.yml', 'app-urls', 'teacher', ['teacherWorkflow/printFromDarkTheme']],
  // My Math Path's week: a skill with no published practice yet says so and offers no Start, and "Do this next" is one that can be started.
  ['student-teacher-journeys.yml', 'app-urls', 'teacher', ['teacherWorkflow/weeklyPathReadySkills']],
  // At 100%, 150% and 200% text the projector's lobby shows its count and Start Challenge can be pressed.
  ['student-teacher-journeys.yml', 'app-urls', 'teacher', ['teacherWorkflow/projectorLobbyStartJourneys']],
  // Review shows each question with its numbers in, and counts them one way.
  ['student-teacher-journeys.yml', 'app-urls', 'teacher', ['teacherWorkflow/reviewFilledExampleJourneys']],
  // A teacher whose email is not added yet is not asked for a student ID.
  ['student-teacher-journeys.yml', 'app-urls', 'teacher', ['teacherWorkflow/teacherNotAddedJourneys']],
  // The gradebook's table: heads apart, pills whole, one dash for nothing.
  ['student-teacher-journeys.yml', 'app-urls', 'teacher', ['teacherWorkflow/gradebookTableJourneys']],
  // Where the built-in AI cannot run, a teacher reads who to ask.
  ['student-teacher-journeys.yml', 'app-urls', 'teacher', ['teacherWorkflow/aiNotSetUpJourneys']],
  // The database's own sentence under "Could not close Classwork".
  ['student-teacher-journeys.yml', 'app-urls', 'teacher', ['teacherWorkflow/refusedControlsInWordsJourneys']],
  // A live tile and the inspector show no code for maths.
  ['student-teacher-journeys.yml', 'app-urls', 'teacher', ['teacherWorkflow/liveTileMathJourneys']],
  // NV14: Back and a reload inside Recovery, Corrections and a Test review.
  ['student-teacher-journeys.yml', 'app-urls', 'teacher', ['teacherWorkflow/innerScreenBackJourneys']],
  // Home called every student late for a lesson that had closed the day before.
  ['student-teacher-journeys.yml', 'app-urls', 'teacher', ['teacherWorkflow/morningAfterJourneys']],
  // Home called a class sitting a Test late for a lesson.
  ['student-teacher-journeys.yml', 'app-urls', 'teacher', ['teacherWorkflow/testInClassJourneys']],
  // The standards page listed every class's lessons for one chosen class, and cut its second standard in half.
  ['student-teacher-journeys.yml', 'teacher-new-view', 'teacher', ['teacherWorkflow/standardsPageJourneys']],
  // A saved scratchpad drawing is there when it is opened again (polish walk row 494).
  ['student-teacher-journeys.yml', 'app-urls', 'teacher', ['scratchpadKept']],
  // The calculator's number keys, read where they are on the screen, in every mode.
  ['student-teacher-journeys.yml', 'pass3-student-journeys-2', 'teacher', ['teacherWorkflow/calculatorKeypadJourneys']],
  ['student-pass3-emulator-journeys.yml', 'pass3-test-cycle-rich-tools', 'self', ['testCycleRichToolQa']],
  // CI16: a whole Test Cycle, ran by hand until it was run twice in a row green.
  ['student-pass3-emulator-journeys.yml', 'pass3-test-cycle-lifecycle', 'self', ['testCycleLifecycleQa']],
  ['student-pass3-emulator-journeys.yml', 'pass3-live-challenge-shell', 'self', ['liveChallengeShellQa']],
  // CI06: whole Graph Feature Rush games, ran by hand until it was green twice in a row.
  ['student-pass3-emulator-journeys.yml', 'pass3-graph-feature-rush', 'self', ['graphFeatureRushGame']],
  // Whole Graph the Line games, with its phone pass (the bar and grid held still);
  // ran by hand until it passed three times in a row in two Chromiums.
  ['student-pass3-emulator-journeys.yml', 'pass3-graph-the-line', 'self', ['lineGraphGame']],
  // S5 (#547): Systems of Equations Rush's round screen on a phone and a laptop,
  // beside the whole Graph Feature Rush games; ran by hand until it passed
  // twice in a row in Playwright's headless Chromium.
  ['student-pass3-emulator-journeys.yml', 'pass3-systems-rush-screens', 'vite', ['systemsRushScreens']],
  // S14 (#548): radical equations solved through Step Algebra's controls and
  // graded and replayed by the server's code, in shards (below); ran by hand
  // until it passed twice in a row in Playwright's headless Chromium.
  ['student-runtime-browser-gates.yml', 'radical-step-algebra', 'plain', ['algebra2RadicalStepAlgebra']],
  // The Radical Workshop's example items, solved and missed through its slots.
  ['student-runtime-browser-gates.yml', 'radical-workshop', 'plain', ['radicalWorkshop']],
  // Answer Formats (STAAR's non-multiple-choice formats): the sample solved,
  // missed and graded through its controls, laptop and phone, both looks.
  ['student-runtime-browser-gates.yml', 'response-formats', 'plain', ['responseFormats']],
  // S14 (#548): a radical solve in the real App, graded by the harness's
  // server (the shared ingestion) as the browser graded it.
  ['student-teacher-journeys.yml', 'radical-server-grading', 'teacher', ['teacherWorkflow/radicalServerGradingJourneys']],
  // #386 R12: the operand typed on a fresh Step Algebra stage outlives the
  // server's copy of the drafts arriving, in the real App.
  ['student-teacher-journeys.yml', 'step-algebra-operand', 'teacher', ['teacherWorkflow/stepAlgebraOperandDraftJourneys']],
  // Every question of every lesson renders for a student (2026-11-28 audit):
  // the driver's self-test, then a stratified sample (its test is below).
  ['student-teacher-journeys.yml', 'every-question-renders', 'plain', ['everyQuestionRenders']],
];

for (const [workflow, job, server, drivers] of DRIVERS) {
  test(`${workflow} ${job} runs ${drivers.join(', ')} (${server})`, () => {
    const text = read(workflow);
    assert.match(text, /^permissions:\n {2}contents: read$/m, `${workflow} reads only`);
    assert.doesNotMatch(text, /contents:\s*write/, `${workflow} holds no write token`);
    const jobText = jobsOf(text)[job];
    assert.ok(jobText, `${workflow} has a ${job} job`);
    assert.match(jobText, /timeout-minutes: \d+/, `${job} has a time limit`);
    const steps = stepsOf(jobText);
    drivers.forEach((driver) => {
      const command = new RegExp(`run: node tests/browser/${driver}\\.mjs\\s*$`, 'm');
      const index = steps.findIndex((step) => command.test(step));
      assert.ok(index >= 0, `${job} runs tests/browser/${driver}.mjs`);
      const step = steps[index];
      // Every step after the first runs whatever the step before it did, and
      // stops when the run is cancelled (ciWorkflow.test.mjs says why).
      if (steps.slice(0, index).some((earlier) => /run: node tests\/browser\//.test(earlier))) {
        assert.match(step, /if: \$\{\{ !cancelled\(\) \}\}/, `${driver} runs even when an earlier driver fails`);
      }
      assert.doesNotMatch(step, /github\.event_name == 'schedule'/, `${driver} runs on pull requests, not only at night`);
      // The emulator drivers load the real callables, whose dependencies
      // (firebase-admin) live only in functions/. A driver that starts only
      // Vite loads no callable, and is given no server: it starts its own.
      if (workflow === 'student-pass3-emulator-journeys.yml' && server === 'self') {
        assert.ok(steps.slice(0, index).some((earlier) => /run: npm --prefix functions ci\s*$/m.test(earlier)), `${job} installs functions/ before ${driver}`);
      }
      if (server === 'vite') assert.doesNotMatch(step, /AUDIT_ORIGIN/, `${driver} starts its own dev server: no origin is handed to it`);
      const pattern = SERVERS[server];
      if (!pattern) return;
      const start = steps.slice(0, index).find((earlier) => pattern.test(earlier));
      assert.ok(start, `${job} starts the ${server} server before ${driver}`);
      const port = start.match(pattern)[1];
      if (server === 'plain') assert.match(step, /AUDIT_ORIGIN: "http:\/\/127\.0\.0\.1:5199"/, `${driver} is pointed at 5199`);
      if (server === 'stubbed') assert.match(step, new RegExp(`AUDIT_ORIGIN: "http://127\\.0\\.0\\.1:${port}"`), `${driver} is pointed at the stubbed server`);
      if (server === 'a11yApp') assert.match(step, new RegExp(`TEACHER_HARNESS_ORIGIN: "http://127\\.0\\.0\\.1:${port}"`), `${driver} is pointed at the accessibility App harness`);
    });
  });
}

// S14: one browser took 17 minutes for every radical journey, so
// radical-step-algebra splits them over shards, one `ONLY=` list each. Every
// journey the driver has runs in exactly one shard (a journey in none is
// coverage nobody sees go; one in two is time spent twice), and the driver
// refuses a name that is no journey before it starts a browser, so a list
// cannot quietly run less than it says.
test('every radical Step Algebra journey runs in exactly one shard of radical-step-algebra', () => {
  const job = jobsOf(read('student-runtime-browser-gates.yml'))['radical-step-algebra'];
  assert.ok(job, 'student-runtime-browser-gates.yml has a radical-step-algebra job');
  const step = stepsOf(job).find((entry) => /run: node tests\/browser\/algebra2RadicalStepAlgebra\.mjs\s*$/m.test(entry));
  assert.match(step, /^ +ONLY: \$\{\{ matrix\.shard\.only \}\}$/m, 'each shard runs its own list');
  const shards = [...job.matchAll(/^ {10}- \{ name: ([\w-]+), only: "([^"]*)" \}\s*$/gm)].map(([, name, only]) => ({ name, journeys: only.split(',') }));
  assert.ok(shards.length >= 2, `${shards.length} shard(s)`);
  // The driver's journeys, as it lists them when it refuses a name.
  const artifacts = mkdtempSync(path.join(os.tmpdir(), 'radical-journeys-'));
  try {
    const refusal = spawnSync(process.execPath, [path.join(repo, 'tests/browser/algebra2RadicalStepAlgebra.mjs')], {
      encoding: 'utf8',
      timeout: 60_000,
      // No browser is wanted, and none must be reached: a module that does not exist.
      env: { PATH: process.env.PATH, ONLY: 'examples,no-such-journey', PLAYWRIGHT_MODULE: '/nonexistent/playwright.mjs', ARTIFACTS_DIR: artifacts },
    });
    assert.equal(refusal.status, 2, `${refusal.stderr}`.slice(0, 400));
    assert.match(refusal.stderr, /No journey called no-such-journey\./);
    const journeys = (refusal.stderr.match(/The journeys are: ([^.]+)\./) || [])[1]?.split(', ') || [];
    assert.ok(journeys.length >= 5, `the driver lists its journeys (${journeys.join(', ')})`);
    const ran = {};
    shards.forEach(({ journeys: list }) => list.forEach((name) => { ran[name] = (ran[name] || 0) + 1; }));
    assert.deepEqual(Object.keys(ran).sort(), [...journeys].sort(), 'the shards run the driver\'s journeys and no others');
    journeys.forEach((name) => assert.equal(ran[name], 1, `${name} runs in exactly one shard`));
  } finally {
    rmSync(artifacts, { recursive: true, force: true });
  }
});

test('the lobby invite journey enters the game on the accessibility App harness', () => {
  const steps = stepsOf(jobsOf(read('student-teacher-journeys.yml'))['pass3-student-journeys']);
  const harness = steps.findIndex((step) => SERVERS.a11yApp.test(step));
  const chrome = steps.findIndex((step) => /run: node tests\/browser\/teacherWorkflow\/assignmentChromeJourneys\.mjs/.test(step));
  assert.ok(harness >= 0 && harness < chrome, 'the accessibility App harness starts before the assignment chrome journeys');
  const port = steps[harness].match(SERVERS.a11yApp)[1];
  assert.match(steps[chrome], new RegExp(`LIVE_CHALLENGE_HARNESS_ORIGIN: "http://127\\.0\\.0\\.1:${port}"`));
});

// A job that outgrew its time limit was divided in two, never given more time
// and never fewer steps: pass3-student-journeys (cancelled at 30 minutes with
// one step to go) and polish-screens (20 of its 30), 25 December 2026. The
// drivers each half runs are these, in this order: a driver in neither half is
// a check nobody sees go, and one in both is the time spent twice.
const HALVES = {
  'pass3-student-journeys': {
    servers: ['teacher', 'a11yApp'],
    first: ['assignmentChromeJourneys', 'closedUnansweredJourneys', 'studentNameJourneys', 'fullStudentRecordJourneys',
      'colleagueClassJourneys', 'proctorSubmitJourneys', 'draftSaveNoticeReloadJourneys', 'phoneSaveLineJourneys'],
    second: ['connectionLostLine', 'askMyTeacherJourneys', 'districtListsJourneys', 'practicePassSwitchJourneys', 'setupGuardJourneys',
      'leaveUnsavedLessonJourneys', 'setupTitleOnceJourneys', 'matrixLabPhoneJourneys', 'resizeLoopJourneys',
      'sectionDoorJourneys', 'staarModeJourneys', 'calculatorKeypadJourneys'],
  },
  'polish-screens': { servers: ['teacher'], first: 28, second: 31 },
};

const driversOf = (jobText) => stepsOf(jobText)
  .map((step) => (step.match(/^ +run: node tests\/browser\/((?:teacherWorkflow\/)?[\w.]+)\.mjs\s*$/m) || [])[1])
  .filter(Boolean);

for (const [job, { servers, first, second }] of Object.entries(HALVES)) {
  test(`${job} and ${job}-2 run each driver once between them, each within the limit the one job had`, () => {
    const jobs = jobsOf(read('student-teacher-journeys.yml'));
    const halves = [jobs[job], jobs[`${job}-2`]];
    halves.forEach((half, at) => assert.ok(half, `${job}${at ? '-2' : ''} is a job`));
    const ran = halves.map(driversOf);
    const both = ran[0].filter((driver) => ran[1].includes(driver));
    assert.deepEqual(both, [], 'no driver runs in both halves');
    assert.equal(new Set([...ran[0], ...ran[1]]).size, ran[0].length + ran[1].length, 'no driver runs twice in one half');
    [first, second].forEach((want, at) => {
      if (Array.isArray(want)) assert.deepEqual(ran[at], want.map((name) => `teacherWorkflow/${name}`), `half ${at + 1} runs these, in this order`);
      else assert.ok(ran[at].length >= want, `half ${at + 1} runs ${ran[at].length} drivers, and ran ${want} when the job was divided`);
    });
    halves.forEach((half, at) => {
      const name = `${job}${at ? '-2' : ''}`;
      // Thirty minutes is what the one job had. A half that needs more is divided again.
      const limit = Number((half.match(/^ {4}timeout-minutes: (\d+)$/m) || [])[1]);
      assert.ok(limit >= 1 && limit <= 30, `${name}: ${limit} minutes`);
      assert.match(half, /^ {4}runs-on: ubuntu-24\.04$/m, name);
      const steps = stepsOf(half);
      const firstDriver = steps.findIndex((step) => /run: node tests\/browser\//.test(step));
      // Its own checkout, setup with a browser, and harnesses: nothing is handed over from the other half.
      assert.match(steps[0], /uses: actions\/checkout@v6/, name);
      assert.match(steps[1], /uses: \.\/\.github\/actions\/setup\n\s+with: \{ browser: "true" \}/, name);
      servers.forEach((server) => {
        const starts = steps.filter((step) => SERVERS[server].test(step));
        assert.equal(starts.length, 1, `${name} starts the ${server} server once`);
        assert.ok(steps.indexOf(starts[0]) < firstDriver, `${name} starts the ${server} server before its first driver`);
        assert.doesNotMatch(starts[0], /if:/, `${name}: the ${server} server always starts`);
      });
      // No step of either half is left to run at night only, skipped, or allowed to fail.
      steps.slice(firstDriver).forEach((step) => {
        assert.match(step, /run: node tests\/browser\//, `${name}: every step after the harnesses is a driver`);
        assert.doesNotMatch(step, /continue-on-error|github\.event_name|timeout-minutes/, name);
        const condition = (step.match(/^ +if: (.*)$/m) || [])[1];
        assert.ok(condition === undefined || condition === '${{ !cancelled() }}', `${name}: if is ${condition}`);
      });
      steps.slice(firstDriver + 1).forEach((step) => assert.match(step, /^ +if: \$\{\{ !cancelled\(\) \}\}$/m, `${name}: a later driver runs whatever an earlier one did`));
      assert.doesNotMatch(half, /continue-on-error|^ {4}needs:/m, name);
    });
  });
}

test('a pull request that changes one of these drivers, or a page it opens, runs its workflow', () => {
  const gates = 'student-runtime-browser-gates.yml';
  ['submitNotQueued', 'toolDraftSyncSweep', 'toolOpenAudit', 'matrixLabFeedback', 'algebra2MatricesLesson',
    'afterLastMiss', 'day1Systems', 'day2Nonunique', 'assignmentMobile', 'studentHomeToday', 'studentGradesRaise',
    'studentResultUpNext', 'studentWhatChanged', 'gradeCenterMobile', 'secureResults', 'secureExamNavigation',
    'secureAccessParity', 'stepNotQueued', 'toolOutcomeReach', 'feedbackReasons2', 'toolChoiceGroups', 'mathBoxFocus',
    'stepAlgebraFirstOperand', 'workflowStepEnter', 'pathProgressTruth', 'pathSessionEnd', 'myMathPathProgress', 'ccmrPlanHub'].forEach((driver) => {
    for (const file of [`tests/browser/${driver}.mjs`, `tests/browser/${driver}.html`]) {
      assert.ok(runsOnPullRequest(gates, file), `a change to ${file} runs the gates`);
    }
  });
  // The My Math Path pages, and the shared rules that work out what they show:
  // the grade so far and its label, which sessions count toward a week, the
  // weeks hit, and the session's review.
  ['tests/browser/pathProgressTruthMain.jsx', 'tests/browser/pathSessionEndMain.jsx', 'tests/browser/myMathPathProgressMain.jsx',
    'tests/browser/ccmrPlanHubMain.jsx',
    'functions/shared/weeklyPathGrade.mjs', 'functions/shared/weeklyPathCompletion.mjs', 'functions/shared/weeklyPathHistory.mjs',
    'functions/shared/pathSessionRecap.mjs'].forEach((file) => {
    assert.ok(runsOnPullRequest(gates, file), `a change to ${file} runs the gates`);
  });
  // The new student view's screens, and what they load.
  ['newStudentViewScreens.mjs', 'accessibilityAudit.mjs', 'teacherWorkflow/recoveryFixture.js', 'teacherWorkflow/innerScreensFixture.js', 'teacherWorkflow/schoolClock.mjs', 'teacherWorkflow/newStudentView.vite.config.mjs'].forEach((file) => {
    assert.ok(runsOnPullRequest(gates, `tests/browser/${file}`), `a change to ${file} runs the gates`);
  });
  // toolChoiceGroups (W7-2) opens the keyboard sweep's page.
  assert.ok(runsOnPullRequest(gates, 'tests/browser/keyboardSweep.html'));
  // S14: the radical journeys' driver, page and student emulator, the scenarios
  // they append, the lesson they import, what they solve and grade with, and
  // the dev server's config.
  ['tests/browser/algebra2RadicalStepAlgebra.mjs', 'tests/browser/algebra2RadicalStepAlgebra.html', 'tests/browser/algebra2RadicalStepAlgebraMain.jsx',
    'tests/browser/radicalStepAlgebraDriver.mjs', 'tests/browser/relationWorkspaceDriver.mjs', 'tests/browser/fixtures/radicalStepAlgebraScenarios.json',
    'teacher-import-jsons/algebra2-polynomials-radicals-honors/5_Solving_Radical_Equations_Honors_Step_Algebra.json',
    'functions/shared/serverGrading/stepAlgebraRadicalGrading.mjs', 'functions/shared/submissionEnvelope.mjs', 'src/MultiRelationAlgebraCore.jsx',
    'src/platform/contract/radicalEquationIntent.js', 'vite.config.js'].forEach((file) => {
    assert.ok(runsOnPullRequest(gates, file), `a change to ${file} runs the gates`);
  });
  // secureExamToolFocus opens the app harness's practice test (no page of its own).
  ['tests/browser/secureExamToolFocus.mjs', 'tests/browser/accessibilityAppHarness.vite.config.mjs',
    'tests/browser/teacherWorkflow/innerScreensFixture.js', 'tests/browser/teacherWorkflow/fakeSecureExamService.js'].forEach((file) => {
    assert.ok(runsOnPullRequest(gates, file), `a change to ${file} runs the gates`);
  });
  const journeys = 'student-teacher-journeys.yml';
  // The matrices lesson on a phone, and the helper it reads the Work View opener's cover with.
  ['tests/browser/teacherWorkflow/askMyTeacherJourneys.mjs', 'tests/browser/teacherWorkflow/fixtures/school.js',
    'tests/browser/accessibilityAppHarness.vite.config.mjs', 'tests/browser/teacherWorkflow/fakeFirestore.js',
    'tests/browser/teacherWorkflow/matrixLabPhoneJourneys.mjs', 'tests/browser/support/openerCover.mjs',
    'src/components/common/MatrixGrid.jsx',
    // S14: the radical server-grading journeys, the harness server and lesson
    // they run on, the student emulator they solve with, the lesson itself, and
    // the ingestion and grader the server runs.
    'tests/browser/teacherWorkflow/radicalServerGradingJourneys.mjs', 'tests/browser/teacherWorkflow/fakeServer.js',
    'tests/browser/teacherWorkflow/lessonFixtures.js', 'tests/browser/radicalStepAlgebraDriver.mjs', 'tests/browser/relationWorkspaceDriver.mjs',
    'teacher-import-jsons/algebra2-polynomials-radicals-honors/5_Solving_Radical_Equations_Honors_Step_Algebra.json',
    'functions/shared/submissionIngestion.mjs', 'functions/shared/serverGrading/stepAlgebraRadicalGrading.mjs'].forEach((file) => {
    assert.ok(runsOnPullRequest(journeys, file), `a change to ${file} runs the journeys`);
  });
  const emulator = 'student-pass3-emulator-journeys.yml';
  ['functions/lib/anything.js', 'src/QuestionEngine.jsx', 'tests/browser/emulator/vite.bridge.config.mjs',
    'tests/browser/support/anything.mjs', 'tests/browser/testCycleRichToolQa.mjs', 'tests/browser/liveChallengeShellQa.mjs',
    'tests/browser/testCycleLifecycleQa.mjs', 'tests/browser/testCycleLifecycleQa.html', 'tests/fixtures/testCycleCertificationFixture.mjs',
    'tests/browser/graphFeatureRushGame.mjs', 'src/components/liveChallenge/GraphFeatureRushGraph.jsx',
    'tests/browser/lineGraphGame.mjs', 'src/components/liveChallenge/LineGraphRound.jsx', 'tests/browser/support/roundBarFit.mjs',
    'tests/fixtures/secureRichToolAnswers.mjs',
    // S5: the Systems Rush round screen's driver and page, what it draws and
    // grades with, and the plain dev server's config it is served by.
    'tests/browser/systemsRushScreens.mjs', 'tests/browser/systemsRushScreens.html', 'tests/browser/systemsRushScreensMain.jsx',
    'src/components/liveChallenge/GraphFeatureRushRound.jsx', 'src/platform/liveChallenge/rushGraphModel.js',
    'functions/shared/systemsGenerator.mjs', 'functions/shared/systemsRush.mjs', 'src/theme/forcedColors.css', 'vite.config.js'].forEach((file) => {
    assert.ok(runsOnPullRequest(emulator, file), `a change to ${file} runs the emulator journeys`);
  });
});

// The two long emulator drivers have a workflow of their own (wave 7 review,
// S3): only a change that can reach them runs them on a pull request, and they
// run nightly and on demand. The gates no longer run on every functions/
// change: only on the server files secureAccessParity grades with.
test('the emulator journeys run on their own area, nightly and on demand; the gates skip functions-only changes', () => {
  const emulator = read('student-pass3-emulator-journeys.yml');
  assert.match(emulator, /^ {2}schedule:\n {4}- cron: "[^"]+"$/m);
  assert.match(emulator, /^ {2}workflow_dispatch:$/m);
  assert.doesNotMatch(emulator, /\$\{\{\s*secrets\./, 'no secrets');
  const gates = 'student-runtime-browser-gates.yml';
  assert.equal(runsOnPullRequest(gates, 'functions/lib/classroomSync.js'), false, 'a functions-only change does not run the gates');
  ['mathPath', 'pathContentCompiler', 'pathFirestoreShape', 'secureItems', 'secureItemStorage'].forEach((name) => {
    assert.ok(runsOnPullRequest(gates, `functions/lib/${name}.js`), `${name}.js runs the gates (secureAccessParity)`);
  });
  assert.doesNotMatch(read(gates), /pass3-(test-cycle-rich-tools|test-cycle-lifecycle|live-challenge-shell|graph-feature-rush|graph-the-line):/, 'the long jobs left the gates');
});

// The emulator journeys' area (scripts/lib/ciAreas.mjs) is all of src/ minus the
// directories neither driver loads (wave 7 re-review, F1: a hand-made list
// missed 313 loaded files). scripts/check-emulator-journey-paths.mjs rebuilds
// the drivers' import graphs with Vite and checks every file is reached; it is
// slow, so it runs by hand. This pins the shape and the matching rule it
// relies on.
test('the emulator journeys watch src/** with exclusions after it, and what the drivers load in node', async () => {
  const { emulatorJourneyPaths, reachedBy } = await import('../../scripts/check-emulator-journey-paths.mjs');
  const paths = emulatorJourneyPaths();
  const all = paths.indexOf('src/**');
  assert.ok(all >= 0, 'src/** is watched');
  const exclusions = paths.filter((pattern) => pattern.startsWith('!'));
  assert.ok(exclusions.length >= 20, `${exclusions.length} exclusions`);
  exclusions.forEach((pattern) => {
    assert.ok(paths.indexOf(pattern) > all, `${pattern} comes after src/** (GitHub: the last match wins)`);
    assert.match(pattern, /^!src\/[A-Za-z]+\/[A-Za-z]+\/\*\*$/, `${pattern} excludes a whole directory`);
  });
  assert.equal(paths.filter((pattern) => pattern.startsWith('src/') && pattern !== 'src/**').length, 0, 'no hand-made src list beside src/**');
  // Loaded by both drivers (QuestionEngine, MultiRelationAlgebraCore): never excluded.
  ['src/platform/context/wordProblemLayer.js', 'src/platform/curriculum/inequalityRepresentationPolicy.js',
    'src/platform/rewards/challengeRewardPolicy.js', 'src/MathInput.jsx', 'src/QuestionEngine.jsx',
    'tests/fixtures/secureRichToolAnswers.mjs', 'functions/platformEntry.js', 'tests/browser/emulator/vite.bridge.config.mjs',
    // Loaded in node by the Live Challenge drivers, before the server.
    'tests/integration/support/emulatorTransactions.mjs',
    // Loaded in node by liveChallengeShellQa, to work a banked line's equation.
    'tests/browser/equationWorkspacePlanner.mjs']
    .forEach((file) => assert.ok(reachedBy(file, paths), `${file} runs the journeys`));
  assert.equal(reachedBy('src/platform/gradeTransfer/gradeTransferModel.js', paths), false, 'an excluded directory does not');
  // The matching rule itself: in order, the last match decides.
  assert.equal(reachedBy('src/a/b.js', ['src/**', '!src/a/**']), false);
  assert.equal(reachedBy('src/a/b.js', ['!src/a/**', 'src/**']), true);
  assert.equal(reachedBy('src/c.js', ['src/**', '!src/a/**']), true);
});

test('no workflow here runs on pull_request_target', () => {
  ['student-runtime-browser-gates.yml', 'student-teacher-journeys.yml', 'student-pass3-emulator-journeys.yml'].forEach((name) => {
    assert.doesNotMatch(read(name), /pull_request_target/, name);
  });
});

// The full run (about 1,500 questions on two screens in two themes) is local;
// CI runs the self-test and the stratified sample, inside its time limit.
// A page reloaded under the driver fails one question and says only "Execution
// context was destroyed" (#914). Whether the dev server sent the reload is in
// the server's log, which the job wrote to a file and never showed.
test('every-question-renders prints its dev server log when it fails, and only then', () => {
  const steps = stepsOf(jobsOf(read('student-teacher-journeys.yml'))['every-question-renders']);
  const start = steps.findIndex((entry) => /npx vite --host 127\.0\.0\.1 --port 5199 --strictPort >\/tmp\/student-harness\.log 2>&1 &/.test(entry));
  const drive = steps.findIndex((entry) => /run: node tests\/browser\/everyQuestionRenders\.mjs\s*$/m.test(entry));
  const show = steps.findIndex((entry) => /run: tail -n 400 \/tmp\/student-harness\.log\s*$/m.test(entry));
  assert.ok(start >= 0 && drive > start, 'the server is started, writing its log to the file, before the driver');
  assert.ok(show > drive, 'the log is shown after the driver has run');
  assert.match(steps[show], /^\s*if: failure\(\)$/m, 'only when a step before it failed');
  assert.doesNotMatch(steps[show], /continue-on-error|if: always\(\)|\|\| true/, 'and it cannot turn the job green or run on a pass');
  // The driver's own step is as it was: nothing lets its failure through.
  assert.doesNotMatch(steps[drive], /continue-on-error|\|\| true|if:/);
  assert.equal(steps.filter((entry) => /student-harness\.log/.test(entry)).length, 2, 'the step that writes the log and the step that shows it');
});

test('every-question-renders runs the self-test and the sample, and is its own short job', () => {
  const job = jobsOf(read('student-teacher-journeys.yml'))['every-question-renders'];
  const minutes = Number(job.match(/timeout-minutes: (\d+)/)[1]);
  assert.ok(minutes <= 15, `${minutes} minutes`);
  const step = stepsOf(job).find((entry) => /run: node tests\/browser\/everyQuestionRenders\.mjs\s*$/m.test(entry));
  assert.match(step, /EVERY_QUESTION_MODE: ci$/m, 'CI runs the self-test first, then the sample');
  for (const file of ['tests/browser/everyQuestionRenders.mjs', 'tests/browser/everyQuestionRenders.html', 'tests/browser/everyQuestionRendersMain.jsx', 'teacher-import-jsons/algebra1-dol1/District_DOL1_Technology_Graph_Analysis_Review.json']) {
    assert.ok(runsOnPullRequest('student-teacher-journeys.yml', file), file);
  }
});

// A step that may fail holds nothing. The new student view's screens check stood for months among the files
// that start this workflow while no job ran it; so that a step is never there in name only either, no step
// of the workflow may be let to fail, and the screens step runs whatever an earlier driver did.
test('the student gates let no step fail quietly, and the new view\'s screens step is a plain driver step', () => {
  const gates = read('student-runtime-browser-gates.yml');
  assert.doesNotMatch(gates, /continue-on-error/);
  const step = stepsOf(jobsOf(gates)['pass3-student-screens']).filter((text) => /run: node tests\/browser\/newStudentViewScreens\.mjs$/m.test(text));
  assert.equal(step.length, 1, 'one step runs it');
  assert.match(step[0], /^ +if: \$\{\{ !cancelled\(\) \}\}$/m);
  assert.match(step[0], /^ +PLAYWRIGHT_MODULE: playwright$/m);
  assert.doesNotMatch(step[0], /timeout-minutes|github\.event_name/);
});
