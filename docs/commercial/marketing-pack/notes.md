# Notes: what stands behind each line

> **For our own review. Do not quote from this page, and do not send it to a client.**

**Read at:** live website `f151716d8ab1`, live functions `9c66336b559e`, launch `d2f9ed119` (on `claude/lane-after-release-set`; it holds `c7d76ab21`). The live commits are as the integrator gave them. The code shows what a version does, not how the live system is set.

**Marks.** **T:** an automated test, run here on the launch version. **C:** read in the code. **W:** seen on the made-up school on the launch version, 29 December 2026. **R:** only a written record says so.

Tests are in `tests/platform/` unless a folder is given.

## Live now

| Line | Behind it | Mark |
| --- | --- | --- |
| Four-part lesson | `functions/shared/activityPolicies.mjs` | W |
| Warm-Up and exit ticket by the bell | `exitTicketTimingNeverSet.test.mjs`, `exitTicketTimingAfterEdit.test.mjs` | T, W |
| Who is working and who needs help | `livePresence.test.mjs`, `newTeacherView.test.mjs` | T, W |
| The steps a student took | `src/components/teacher/StudentResponseInspector.jsx` | W |
| Results by standard and by question | `src/TexasStandardsDashboard.jsx`; `teksItemAnalysisNoFalseZero.test.mjs` | T, W |
| Secure tests, corrections, retest | `testCycleGradePolicy.test.mjs`, `testCycleCorrectionsPlan.test.mjs` | T, W |
| Class games, code names by default | `src/components/liveChallenge/LiveChallengeTeacher.jsx`; `solverRace.test.mjs` | T, W |
| Supports | `functions/shared/supportCatalog.mjs`; `supportCatalog.test.mjs` | T |
| Grade file export | `gradeTransfer.test.mjs`, `gradeExportDistrict.test.mjs` | T, W |
| Optional features off for a new district | `functions/shared/districtFeatures.mjs`, `districtProfile.mjs`; `districtFeatureGate.test.mjs` | T |
| Class Points, Late Passes | `classPoints.test.mjs`, `latePassConcurrency.test.mjs` | T |
| Checks before assigning | `assignmentV5Preflight.test.mjs` | T |
| 1,178 patterns; 49, 48, 45, 40, 43 standards | Counted here from `functions/seeds/pathQuestionBank/`. **The same at all three commits** | C |
| How many standards each course has; what is missing | `docs/commercial/teks-staar-alignment-summary.md`; `siteClaimsStandards.test.mjs` | T |
| 32 of 49 finished | "Path content coverage" on the made-up school, counted by the server's own code | W |
| Teachers must be on a list | `functions/accountsFunctions.js`, `src/LoginScreen.jsx` | C |
| New records and sign-ins carry their district | `functions/shared/districtTenancy.mjs`; `districtSignInClaims.test.mjs` | T |
| The database refuses another district | `firestore.rules`, `districtEnforced()`; `districtRulesFlag.test.mjs`; `tests/rules/districtIsolationMatrix.test.mjs` (read, not run here) | T, C |
| **The last check is on** | **The integrator's message of 29 December. A setting in the live system. Not checked here** | R |
| Overnight work by district | `functions/lib/jobWalkScope.js`; `scopeJobWalks: true` in the live functions | C |
| The balance, the planes, elimination | `src/tools/stepAlgebra2/`, `src/tools/systemsWorkspace/` | W |
| Hints, worked example, ask the teacher | `src/platform/student/studentWords.js` (`HINT_COST`); `workedExamplePlayer.test.mjs`, `askTeacherLifecycle.test.mjs` | T, W |
| My Math Path | `recommendationV2.test.mjs`, `studentWeeklyPath.test.mjs`. It calls no AI: set rules | T, W |
| Grade page, ways to raise it | `studentGradeCenterModel.test.mjs`, `studentGradeCenterActions.test.mjs` | T, W |
| SAT, ACT, TSIA2, ASVAB style | The four banks beside the course banks. Original questions: the alignment summary | C, R |
| Spanish | `src/platform/language/packs/`; `languageSupports.test.mjs`. **Not every lesson has it** | T |
| Calculators in Grades 6 and 7 | `functions/shared/courseCalculatorRule.mjs`; `src/platform/policies/courseCalculatorSwitch.js` (on); `courseCalculatorRule.test.mjs` | T |
| STAAR's own rule for Grades 6 and 7 | The owner's rule, repeated in that file. **The state's page was not read here** | R |
| STAAR-style screen | `src/platform/staar/staarPresentation.js`; `staarPresentation.test.mjs` | T, W |
| No screen to load lessons for Grades 6 to 8 | `docs/commercial/teks-staar-alignment-summary.md`; the marketing judgement on `claude/lane-marketing-judgement`, section 3 | R |

## At launch

Not in the live website or functions. Each has a page in `docs/plans/switch-ledger/notes/` at the launch commit.

| Line | Page or test |
| --- | --- |
| A lesson saved for many classes; plain reasons | `lesson-classes-saved-in-steps.md`, `lesson-saves-without-empty-fields.md`, `review-says-it-plainly.md` |
| A colleague's lesson | `a-colleagues-lesson-is-assigned.md` |
| When a PIN and Google were set; the log lines | `student-first-sign-in.md` |
| Student ID kept as typed | `student-id-keeps-what-was-typed.md` |
| Lesson notes that can be read aloud | `accessibility-lesson-notes-pdf.md`; `taggedPdf.test.mjs`. Notes made earlier stay pictures until made again |
| Coverage in plain words | `path-coverage-table-plain-words.md` |
| Every sign-in must carry its district | `r5-claim-required.md`: `claimRequired: true`. **While only one district is known, a sign-in without one still works** |
| Each district's own settings | `own-settings.md`: `OWN_SETTINGS = 'readOwn'` |
| Shorter hints | `platform-words.md` |
| Sets and absolute values with spaces | `set-typed-as-shown.md`, `bars-typed-with-spaces.md` |
| Practice at course level | `above-level-in-my-math-path.md`, `review-at-course-level.md`, `new-skills-at-course-level.md`; `aboveLevelRuleInPath.test.mjs` |
| Shared computer | `shared-device-sign-out.md`; `sharedDeviceSignOut.test.mjs` |

## Built and switched off, at launch

| Feature | Switch |
| --- | --- |
| **Goal setting** (planned on: the owner's yes to Q693, 29 December) | `studentGoals`, off for every district in `functions/shared/districtFeatures.mjs`. On `d2f9ed119` only the student's three server functions are there, and no file under `src/` calls them. The student's panel, the teacher's page and its server function are patches on `claude/lane-goal-setting-build` (`slice-patches/evidence/`: E1, E2, E3), **not merged**. An earlier copy of this page said no screen existed on any branch: that was wrong |
| New student view | `src/platform/student/newStudentViewSwitch.js` |
| Built-in help | `src/platform/teacher/guides/teacherGuidesSwitch.js` |
| Paste a class list | `src/platform/admin/pastedRosterSwitch.js` |
| "Your school" tab | `src/platform/admin/yourSchoolSwitch.js` |
| Set-up codes | A setting in the live system, off as shipped (`student-set-up-codes.md`) |
| A calendar for each district | `functions/shared/pacingCalendars.mjs` (in `d2f9ed119`, not in `c7d76ab21`) |
| Class rules for new lessons | `functions/shared/teachingSettingsSwitch.mjs`, both switches |
| Report on a secure test | `recommendations` in `districtFeatures.mjs` |
| Moving explanations, calculator techniques, notes to fill in | `functions/shared/learningDesignSwitches.mjs` |
| New game pace and fairness rules | `functions/shared/liveChallengeSwitches.mjs` |
| Administrator role for each district | `issueRoleClaims: false` in `districtTenancy.mjs`; `functions/shared/platformRoles.mjs` |

## Goal setting: what was walked

E1, E2, E3 and the two small-number patches were joined on `d2f9ed119` in a scratch copy, with a few lines settled by hand and the switch on there only.

| Line | What was seen |
| --- | --- |
| A student sets a goal and sees it move; the teacher sees the same goal and prints it | `tests/browser/goalJourney.mjs` on the database emulator, against the real functions: every check passed |
| Student's and teacher's screens, phone and laptop | `studentGoalPanel`, `studentGoalNewView`, `goalEvidencePage`, `goalEvidenceNewTeacherView`: every check passed |
| Names off the printed page unless chosen | The same runs, reading the printed PDF |
| No page for administration | The made-up administrator has no Goals button, and the server refuses anyone but the class's own teacher, MathMaster's administrator included. People who run the database can still read records, so never write "no one else can ever see them" |
| A weekly look-back | Not built. Only its empty record type is there |
| The teacher's page in the pictures | A made-up class built into the test page, not the students of the made-up school |

## Planned

Coordinator's role, on-screen district setup, the company's sign-in, reports by school and district, and parent access: **as the integrator listed them.** No finished screen was looked for beyond the switches above.

## Approved wording

Most lines are from `docs/commercial/district-papers/` and its own notes, and from `what-we-can-truthfully-say.md` on `claude/lane-legal-research`. The T-TESS sentence is that branch's page 6 (`06-t-tess-wording.md`), word for word. That older page says a former teacher keeps some access; the rule has changed since, and the wording here follows the new one (`currentTeacherOnly.test.mjs`).

## Pictures

- The made-up school is not part of the launch version. Its seven test-only patches (`slice-patches/demo-school-filled/`, 01 to 07, on `claude/lane-demo-school-filled`) went onto `d2f9ed119` in a scratch copy, without a clash. The copy was not kept.
- The school's own walk was run there first: **36 of 36 steps passed**, for the administrator, a teacher and a student.
- Each full screen was read by a program for the real district's name, email addresses and test words before it was cut. Every picture kept was looked at. The clips were looked at every three seconds.
- The blue dot in the clips is the pointer, added so a viewer can follow it. Nothing else was changed. The red bar on the switched-off picture was added.
- The switched-off student view was turned on only in that copy.

## The five clips for the second website video

- **The copy:** `d2f9ed119`, the same seven made-up school patches, and `slice-patches/practice-spelling/PRACTICE-SPELLING.patch`. It was a production build, in the harness's district with none of the optional features (`district=plain`).
- **The recording:** the real screens at 1920 x 1080. The side menu was cut off the edge of the picture, not hidden in the page. The arrow and its click ring were drawn on, because a recorded browser shows no pointer.
- **Clip 1:** nobody was working in the made-up class. One student's live record was changed by hand during the clip to three wrong tries, the record a student's page sends. The screen did the rest. The student's gradebook line reads "No Gradebook average yet", the server's answer for a class linked to no gradebook. The made-up school's own stand-in gave a different answer, so it was corrected in the copy.
- **Clip 3:** the student's card shows three of the five standards in full. All five are in the table when it slides.
- **Clip 4:** the made-up school cannot start a practice session. So the real server functions ran on this machine, with a local test database and the repository's own Algebra I question bank, and answered the page. The question is a real one.
- **Clip 5:** seven right answers were given before the recording. The eighth, on camera, unlocks it. The harness runs the server's own Recovery rules.
- **Checked:** a program read the words on screen during each recording for test words, email addresses, named outside systems, "Insufficient Evidence" and the old spelling, and found none. Frames of each clip were looked at every two seconds, and every second for clip 2.
- **Two pictures taken again:** `student-math-path` and `student-test-results`, in the same copy with both spelling patches, at the size and framing they had. Their words were checked by looking and by a search, on the test results page, for the old spelling.

## Not tried

- The live website, its settings and its data.
- Whether launch will ship exactly this version. **If it changes, check the "at launch" column again.**
- A real phone, tablet or Chromebook.
- The state's current calculator and T-TESS pages.
- Every question in the practice banks. An earlier review (22 December) found wrong keys in some Grade 6 to 8 questions. **I did not check whether all are repaired. Do not lead with Grades 6 to 8 until someone has.**
- The rules and integration tests, and the full test suite.
