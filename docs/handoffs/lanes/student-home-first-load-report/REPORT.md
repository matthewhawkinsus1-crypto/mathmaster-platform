# What a student downloads before Home that no Home screen uses

Measured on `main` `df50a21a8c9c63e1d60e53d56339f216e6e459f3`, 24 December 2026. Report only: no file of the app, no test, no setting and no limit was changed.

## The answer

| | Bytes as written | Downloaded (gzip) | Downloaded (brotli) |
|---|---|---|---|
| Student Home first load today | 2,170,790 | 707,027 (690.5 KB) | 613,178 |
| Could leave, all sure items | 278,229 | **85,491 (83.5 KB)** | 74,353 |
| Of that, the three best for least risk | 139,247 | **42,700 (41.7 KB)** | 36,180 |

- **The three best:** the Test Cycle rules and lesson-writing checks (item 1), the assignment page (item 2), and the weekly Path builder (item 4). Together they would bring Home to about 648.8 KB.
- **Turning the new student view on in `main` as it stands leaves 153 bytes** before the check fails: 709,474 against 709,627. On the preview branch (`864161d86`) the same switch gives 677,622, because that branch already loads today's Home and the assignment page later.
- **The code that saves an answer stays.** It is 176,652 bytes as written. None of it is in the list.
- **Left out, as asked:** the marking code that `responseCheckpoint.js` pulls in (89 files, 167,482 bytes as written). Another lane builds that split.

## The list, largest first

Every saving is measured, not estimated: a scratch build was made without the part, and the budget's own sum was taken again. Item 3 is the exception (see its line). Each chain starts at `src/App.jsx`, which the entry file fetches: `src/main.jsx` > `src/app/shell/AppShell.jsx` > `import()` > `src/App.jsx`. Chains for every file are in `modules.tsv`.

| # | What | Written | gzip | brotli | First needed when | How hard to move |
|---|---|---|---|---|---|---|
| 1 | Test Cycle rules and lesson-writing checks | 56,956 | 18,220 | 16,175 | A student opens Tests, or a teacher edits a lesson | **Easy to medium.** Home uses a few names from these files. Import those from small files of their own |
| 2 | The assignment page | 57,743 | 15,903 | 12,454 | A student opens an assignment | **Medium.** The preview branch already does it while its switch is on, and is the pattern to copy |
| 3 | Stylesheet rules for other screens | 66,537 | 10,757 | 9,421 | An assignment, a tool or a teacher's screen | **Hard.** The order of the rules decides which one wins, so every screen needs looking at again |
| 4 | Weekly Path builder | 24,541 | 8,366 | 7,377 | A student opens My Math Path, or a teacher opens a student | **Easy to medium.** Split one file; one small constant stays, because saving an answer reads it |
| 5 | Support records (which supports a student was given) | 18,007 | 7,272 | 6,331 | A student opens an assignment | **Medium.** The first record is written as the assignment opens, so it must wait for the code and not be lost |
| 6 | Nine half-used files | 10,225 | 4,850 | 4,230 | My Math Path and teacher screens | **Easy, but nine small jobs** |
| 7 | Four grade files, the half Home does not use | 8,808 | 4,213 | 3,901 | Grades, a result page, teacher gradebook | **Easy.** Split each file in two; the grade sums must not change |
| 8 | The list of teacher screens | 8,537 | 3,138 | 3,455 | A teacher signs in | **Easy.** Move the teacher half of one file |
| 9 | Recovery rules | 7,099 | 2,824 | 2,556 | Just after Home, when Recovery is worked out | **Easy**, but the student still downloads them moments later |
| 10 | Live class view, the student's side | 6,198 | 2,766 | 2,505 | A student opens an assignment | **Medium.** The teacher's live tile must not appear late |
| 11 | Reward words and history | 3,716 | 1,810 | 1,666 | A student opens My Rewards | **Easy** |
| 12 | Live Challenge calls | 4,685 | 1,743 | 1,489 | A student joins a game. The invitation itself stays | **Easy** |
| 13 | Class points, all but the balance | 3,711 | 1,367 | 1,283 | My Rewards, and teacher screens | **Easy** |
| 14 | School-day rules for attendance | 3,503 | 1,153 | 1,088 | A teacher's Action Center | **Easy** |
| 15 | MathLive helpers | 1,864 | 1,005 | 907 | A math answer box opens | **Easy.** One short text is used; give it its own file |

All of 1, 2 and 4 to 15 in one build, with five small teacher files (400 bytes, not worth a patch alone): 211,692 written, 74,734 gzip, 64,932 brotli. The lines add up to a little more, because files compress better together. Item 3 was measured apart and added.

### The chain for each

| # | From `src/App.jsx` |
|---|---|
| 1 | > `platform/assessment/testCycle.js` (a list of re-exports) > `functions/shared/testCycleStages.mjs`, `testCycleRecord.mjs`, `testCycleAvailability.mjs`, `testCycleReducedItems.mjs`, `testCycleBlueprint.mjs` > `secureToolCertification.mjs` |
| | > `platform/contract/storedAssignmentV5.js` > `assignmentSchemaV5.js`, `platform/persistence/firestoreAssignmentSafety.js` |
| | > `platform/student/testCycleDiscovery.js` > `functions/shared/misconceptionStudentMessages.mjs` |
| 2 | > `app/student/assignmentWorkspaceView.jsx` > `StudentSupportTools.jsx`, `SectionTimeLeft.jsx`, `AssignmentNotice.jsx`, `QuestionAnnouncer.jsx`, `dolCloseCopy.js`, `warmupChallengeLink.js` and six small ones |
| 3 | > `App.css` (7,019 of the gzip saving). > `app/shell/leadingStyles.js` > `MobileInteractionFoundation.css` (472) and the print sheet (301). > `StudentDashboardView.jsx` > `RewardsSummaryCard.jsx` > `rewards.css` (937). From `src/main.jsx`: `index.css` (1,723), and `ui/Toast.jsx` > `uiKit.css` (305) |
| 4 | > `platform/path/pathStore.js` > `weeklyPathGoal.js` > `weeklyPathChoice.js`, and `recommendationV2.js` > `weeklyTransferFramework.js` > `functions/shared/ccmrPlan.mjs` |
| | > `app/teacher/useTeacherAnalytics.js` and `useTeacherLearningPaths.js` > `weeklyPathPlan.js` > `retentionScheduler.js` |
| | > `platform/assignments/assignmentAdaptation.js` > `recommendationV2.js` (the one constant) |
| 5 | > `platform/supportEvidence/supportEvidenceStore.js` and `studentSupportTelemetry.js`, and > `useEngagementLedger.js`, each > `functions/shared/supportEvidenceModel.mjs` |
| 6 | > `pathCoverageService.js`; `assignmentAvailability.js`; `pathStore.js`; `studentName.js`; `assignmentFolders.js`. > `studentPathOptions.js` > `recommendationEngine.js` > `masteryRule.mjs`. > `StudentDashboardView.jsx` > `RecommendedSkills.jsx` > `themeColorRoles.js`. > `useStudentSpotlight.js` > `liveSpotlightQueries.js`. From `src/main.jsx` > `buildInfo.js` |
| 7 | > `studentGradeCenterModel.js`; `gradeEvidence.js`; `masteryEngine.js`; `canonicalGradeProjection.js` |
| 8 | > `app/lazyScreens.js` |
| 9 | > `studentRecoveryNotices.js` > `sectionRecoveryEligibility.mjs`. > `canonicalGradeProjection.js` > `sectionRecoveryProjection.mjs` > `sectionRecoveryRecord.mjs` > `practiceMastery.mjs`, `sectionRecoveryEvidence.mjs` |
| 10 | > `livePresence.js` and `platform/teacher/rapidCorrectness.js` |
| 11 | > `platform/rewards/rewardWallet.js` |
| 12 | > `app/student/useLiveChallengeInvite.js` > `liveChallengeService.js` |
| 13 | > `app/student/useStudentClassPoints.js` > `classPointsClient.js` |
| 14 | > `app/teacher/useTeacherActionCenterData.js` > `classMeetings.js` |
| 15 | From `src/main.jsx` > `ui/Toast.jsx` > `ui/Dialog.jsx` > `platform/math/mathLiveCompat.js` |

## Why these are called sure

1. **The built app cannot reach them, or reaches them only from an open assignment or a teacher's screen.** I read each caller. For the half-used files, a build of the first load alone drops the unused half by itself.
2. **They were taken out and Home was opened.** Both views were built with every part of items 1, 2 and 4 to 15 replaced by a stand-in that fails when touched. Home showed the same words as the untouched build in 12 of 12 openings (six cases in each view, one of them on a phone), with no error and no stand-in touched. Pressing the first work button then hit the assignment page's stand-in, so the alarm works.
3. **Real sign-in on the emulators was the same:** first time with a class code, again with ID and PIN, and after a reload. The only difference in words was the build number.
4. **For item 3**, the 528 rules matched nothing on 11 openings of Home. The rules were not taken out and Home redrawn without them.

## Must stay

- **Saving an answer or a draft:** 43 files, marked in `modules.tsv`. They include the outbox, the submission, the checkpoint, the drafts, the attempt rules, and the record written with each answer. That record needs `misconceptionCodes.mjs` (20,441 written), the student's learning profile, and the check on translated questions. Those look unused on Home, but sit on the saving path.
- **Sign-in and the frame:** React, Firebase sign-in, Firestore and the sign-in screen. Firebase and React alone are 684,483 bytes as written. I did not look for savings inside them.

## Not sure, and not in the total

| What | gzip | What would settle it |
|---|---|---|
| Teacher code that `App.jsx` calls on every draw, for students too, where it does nothing | 7,799 (overlaps items 4 and 14) | Try moving it to a part only a teacher's page draws. React needs these calls in a fixed order |
| Teacher code inside `App.jsx` itself. 53% of the file's code did not run on Home, students' press code included | not measured | Sort its functions by who can press them |
| The wording of the grade 6 to 8 standards, in `texasMiddleSchoolStandards.mjs` | 5,836 | Home's skill map needs the codes. Check whether it ever needs the wording before a press |
| 44 small files that did not run. Many are for errors, offline or a live request from a teacher | 17,402 | Read each one. They are marked "NOT proved unused" in `modules.tsv` |
| "Recommended for you", at the foot of today's Home. Counted as used | 3,522 | It never appeared in my runs, because the made-up school has no coverage index. The preview's new Home did not show it either |

## How the budget counts, and whether my numbers agree

- **It counts** every script and stylesheet that the entry page and `App.jsx` import directly or through other files, gzip level 9, each file on its own: **193 files**. The limit is the baseline 701,435 plus 8,192, so 709,627 bytes (693.0 KB).
- **They agree.** The plain build gives 707,092 bytes. Mine gives 707,027, because I held the build's date and commit fixed: 65 bytes less. My table by source file adds up to the 2,170,790 bytes as written exactly.
- **A real browser fetched all 193, and two more** before Home was drawn: `WorkAtAGlance` and `assignmentStanding`, 1,879 bytes gzip. The budget does not count these, nor the page itself (2,208).
- **Fifteen more files, 111,211 bytes gzip, come straight after Home** without a press, mostly to work out Recovery.
- **The live site was not asked** whether it sends gzip or brotli, or at what level.

## What ran

- `npm ci`, `npm run build` (exit 0) and `node scripts/check-first-load-budget.mjs --report` (exit 0, "within baseline"). The whole output is in `budget-output.txt`.
- Browser runs behind the shared rig, sealed and proved first; no address outside the machine answered. My copy of the rig had one line changed, to keep source maps.
- Views: today's view and the new view, both on `main`, and the preview branch's own new view with its made-up school.

## What did not run

- No patch was written, so no lint, no platform tests and no browser jobs.
- Google sign-in, any browser but Chromium, and any real tablet or phone.
- Home in every state: a live request from a teacher, being offline, and errors were not seen.
- The preview was built from its own settings by my script, not started with its own command. Its view was not run with the parts taken out.
- The made-up school calls some shared rules itself, so the "ran" column in `modules.tsv` can be too high. It is never the reason an item is called sure.

## Files beside this one

| File | What is in it |
|---|---|
| `chunks.tsv` | All 193 files, written, gzip and brotli |
| `modules.tsv` | Every source file: bytes, verdict, import chain |
| `trials.tsv` | Every trial build and what it saved |
| `trials-definition.txt` | Which imports each trial took out |
| `css.tsv`, `css-rules-no-home-uses.txt` | The stylesheets, and the rules no Home uses |
| `network.tsv` | What the browser fetched, before and just after Home |
| `budget-output.txt` | The budget check's whole output |
