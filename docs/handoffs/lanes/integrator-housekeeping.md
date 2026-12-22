# Lane: integrator housekeeping

Brief from the integrator lead. Branch `claude/lane-integrator-housekeeping`, cut at
origin/main `fb879ab`. No pull request, merge or deploy from this lane.

## Reporting (from 2026-12-20)

- The owner named `session_01CM3eFmViZa1oFVoRnsQaUK` the integrator ("lead taken" at 11:16 UTC, `docs/handoffs/district-platform-lead.md` on `claude/district-platform-phase2`). It alone merges and opens pull requests. It cannot message this lane and reads this branch.
- `session_01L3q7PSFDwqr47go616HEWT` is the lanes lead ("The hand-over of 20 December 2026", `docs/handoffs/two-leads.md`; its board is `docs/handoffs/lanes-lead.md` on `claude/lanes-lead`). It rules on day-to-day questions, and its audit reads this lane's work.
- Every delivery and question goes to both: to the lanes lead by message, and in full here, newest first, with the time read from `date -u`.

## Log (newest first, UTC)

### 2026-12-22 02:03 UTC: #881 (FINAL-STANDINGS-GUARD) and LEDGER-FILING-68A1347 are independent

- **#881:** head `f421a173f45f782e1dec8390dab5a66b69665689` on `68a1347a1`. It shares no file with the filing.
- **Its ledger rows:** 5, in three new records, none of which is on main: `src/components/liveChallenge/LiveChallengeStudent.jsx.json` (3), `src/platform/liveChallenge/challengeFinalRepair.js.json` (1), `src/platform/liveChallenge/challengeFinalStandingsRead.js.json` (1). The filing empties, deletes and modifies none of them.
- **Both orders apply** and give the same tree, `24f10056013c351e3d411b9140cd996fe70cafb9`. `--check` exits 0 either way, and `switchLedger.test.mjs` is 14/14 on the combined tree.
- **After #881 merges,** its 5 rows print as `ON THE BASE` notes (exit 0) until a later filing. They are not in this one.

### 2026-12-22 02:03 UTC: LEDGER-FILING-68A1347 delivered (one cut, #879 included)

- **Patch:** `slice-patches/LEDGER-FILING-68A1347.patch`, sha256 `0585c96e7fcdac30611d84c9004d1f6b9a693a7b48a85cbecb99d239fd57a969`.
- **Base:** main `68a1347a1684cb63ea0524acb934d4ac2c59e113`. Commit `5ec10f9dae008a8092398353bff9f6f38e7226d2`, tree `34a8fc62346e960e761a9140f9d408a1d51a48a0`.
- **Apply:** `git am` or `git apply --index`; both give that tree.
- **Built only:** no pull request and no merge from this lane. The `332df1095` fallback was not published.
- **Rows:** #862 44, #864 20, #866 55, #867 16, #875 17, #876 3, #878 10, #879 89. Total 254. #865, #868, #874 and #877 recorded none.
- **Proofs** (`slice-patches/tools/prove-ledger-filing.cjs`, merges in `slice-patches/tools/merges-68a1347.txt`): 254/254 byte-identical, 254/254 attributed.
- **Output of `node scripts/switch-ledger.mjs` on the result:** "0 files, 0 hunks", "No file has a recorded hunk", "Every hunk has a box, none is unexplained"; exit 0, 0 `ON THE BASE` notes. `--check` and `ledger:switches` the same.
- **Tests:** the 7 files that read the ledger, 88/88 (`answerFormRules.test.mjs` is new among them). One byte added to `pr879.json` turns `switchLedger.test.mjs` red. Lint exit 0.
- **Records shared with the waiting cuts** (every one is deleted by the filing). Changed since the dry run: SERVER-KEY-FORM-CHECK, from one record to three.

  | Cut | Shared records |
  | --- | --- |
  | SERVER-KEY-FORM-CHECK (all four variants) | `functions/authoringFunctions.js.json`, `functions/shared/answerFormGrading.mjs.json`, `src/platform/grading/gradingContract.js.json` |
  | S1 | `functions/shared/districtFeatureGate.mjs.json` |
  | S1b | `functions/accountsFunctions.js.json` |
  | S1c | none |
  | SIGNIN-AFTER-MARK (all variants) | `functions/accountsFunctions.js.json` |
  | SIMPLIFY-MEMO | none; applies after the filing, tree `0fbdb6646300c7259625c01aab0ae11603ead750` |

- **The 97 records it deletes** (it modifies none), under `docs/plans/switch-ledger/`:
  - `functions/accountsFunctions.js.json`
  - `functions/authoringFunctions.js.json`
  - `functions/entry.js.json`
  - `functions/gradingFunctions.js.json`
  - `functions/index.js.json`
  - `functions/lessonImportFunctions.js.json`
  - `functions/lib/aiSpend.js.json`
  - `functions/lib/assignmentAi.js.json`
  - `functions/lib/districtStamp.js.json`
  - `functions/lib/lessonDraftRun.js.json`
  - `functions/lib/lessonImportFiles.js.json`
  - `functions/lib/lessonImportStore.js.json`
  - `functions/lib/lessonModelClient.js.json`
  - `functions/lib/lessonPdfText.js.json`
  - `functions/lib/lessonPdfWorker.js.json`
  - `functions/lib/mathPath.js.json`
  - `functions/lib/studentDeletionBatch.js.json`
  - `functions/package-lock.json.json`
  - `functions/package.json.json`
  - `functions/seeds/pathQuestionBank/algebra2_pathQuestionBank_seed.json.json`
  - `functions/seeds/pathQuestionBank/grade6_pathQuestionBank_seed.json.json`
  - `functions/shared/aiLessonImportPolicy.mjs.json`
  - `functions/shared/answerFormGrading.mjs.json`
  - `functions/shared/answerFormRules.mjs.json`
  - `functions/shared/attemptPolicy.mjs.json`
  - `functions/shared/calculatorTechniques/catalog.mjs.json`
  - `functions/shared/calculatorTechniques/classStageCounts.mjs.json`
  - `functions/shared/calculatorTechniques/solveByGraphingEachSide.mjs.json`
  - `functions/shared/calculatorTechniques/techniqueRecord.mjs.json`
  - `functions/shared/calculatorTechniques/testTheAnswerChoices.mjs.json`
  - `functions/shared/districtFeatureGate.mjs.json`
  - `functions/shared/districtProfile.mjs.json`
  - `functions/shared/districtRecord.mjs.json`
  - `functions/shared/districtServerFeatures.mjs.json`
  - `functions/shared/districtTenancy.mjs.json`
  - `functions/shared/learningDesignSwitches.mjs.json`
  - `functions/shared/lessonDraft.mjs.json`
  - `functions/shared/lessonKeyChecks.mjs.json`
  - `functions/shared/lessonRedaction.mjs.json`
  - `functions/shared/responseInspectorReasons.mjs.json`
  - `functions/shared/rosterMembership.mjs.json`
  - `functions/shared/serverGrading/declarations/calculatorTechnique.mjs.json`
  - `functions/shared/serverGrading/gradingManifest.mjs.json`
  - `functions/shared/serverGrading/questionResponseGrading.mjs.json`
  - `functions/shared/serverGrading/toolGraders.mjs.json`
  - `functions/shared/serverGrading/tools/calculatorTechnique.mjs.json`
  - `functions/shared/solverRace.mjs.json`
  - `functions/shared/solverRaceCourse.mjs.json`
  - `functions/shared/solverRaceSolutions.mjs.json`
  - `functions/shared/submissionIngestion.mjs.json`
  - `functions/testCycleFunctions.js.json`
  - `src/App.jsx.json`
  - `src/MultiAnswerGrader.jsx.json`
  - `src/QuestionEngine.jsx.json`
  - `src/app/student/next/StudentFrameChrome.js.json`
  - `src/app/student/next/StudentFrameParts.jsx.json`
  - `src/app/student/next/studentFrameSlot.js.json`
  - `src/app/student/studentShellViews.jsx.json`
  - `src/app/teacher/gradebookTabView.jsx.json`
  - `src/app/teacher/teacherAuthoringKit.js.json`
  - `src/app/teacher/workspaceAssignmentActions.js.json`
  - `src/components/assessment/GraphingCalculatorPanel.jsx.json`
  - `src/components/liveChallenge/ChallengeDryRun.jsx.json`
  - `src/components/liveChallenge/ClassMemoryCard.jsx.json`
  - `src/components/liveChallenge/LiveChallengeArenaProjector.jsx.json`
  - `src/components/liveChallenge/LiveChallengeFieldQuestion.jsx.json`
  - `src/components/liveChallenge/LiveChallengeTeacher.jsx.json`
  - `src/components/question/RichQuestionRuntime.jsx.json`
  - `src/components/student/PathResponseFields.jsx.json`
  - `src/components/student/PathSessionPlayer.jsx.json`
  - `src/components/student/next/studentNext.css.json`
  - `src/components/teacher/ClassTechniqueStages.jsx.json`
  - `src/components/teacher/FullAssignmentAudit.jsx.json`
  - `src/components/teacher/LessonPreflightModal.jsx.json`
  - `src/components/teacher/TeacherQuestionReviewPanel.jsx.json`
  - `src/platform/calculatorTechnique/techniqueObserverBus.js.json`
  - `src/platform/contract/authoringIntentV5Core.js.json`
  - `src/platform/grading/gradingContract.js.json`
  - `src/platform/interaction/answerShapeGuard.js.json`
  - `src/platform/interaction/useAnswerFormRules.js.json`
  - `src/platform/liveChallenge/liveChallengeEntry.js.json`
  - `src/platform/path/pathReleaseManifest.generated.js.json`
  - `src/platform/path/pathResponseEntry.js.json`
  - `src/platform/preflight/assignmentV5PreflightModel.js.json`
  - `src/platform/preflight/calculatorTechniquePreflight.js.json`
  - `src/platform/preflight/questionRepairImport.js.json`
  - `src/platform/student/nextView/studentFrameLayout.js.json`
  - `src/platform/student/nextView/studentFrameLevel.js.json`
  - `src/platform/student/nextView/studentFramePlaces.js.json`
  - `src/platform/student/nextView/studentFrameSupport.js.json`
  - `src/tools/calculatorTechnique/CalculatorTechnique.jsx.json`
  - `src/tools/calculatorTechnique/techniqueToolLoader.js.json`
  - `src/tools/toolCapabilities.js.json`
  - `src/tools/toolCatalog.js.json`
  - `src/tools/toolRegistry.js.json`
  - `src/tools/toolSchemas.js.json`
  - `src/tools/toolStatePersistence.js.json`

### 2026-12-22 00:39 UTC: next ledger filing, dry run on main fadc4f06e (waiting for #878 and #879)

- **Asked by the lanes lead at 00:36 UTC.** The integrator has given the word. The patch is built only: no pull request, no merge by us. The base is the main that holds #878 and #879. If either is still open at 02:00 UTC, the cut is delivered on `fadc4f06e`.
- **Merges since `32db78572`,** in first-parent order: #865, #864, #868 (LEDGER-FILING-32DB785, merged), #867, #866, #862, #874, #875, #876, #877. The list is `slice-patches/tools/merges-fadc4f0.txt`.
- **Dry run** (`slice-patches/tools/file-ledger-to-on-main.mjs` in merge order):
  - 155 entries in 68 live records move:

    | Pull request | Entries |
    | --- | --- |
    | #864 | 20 |
    | #867 | 16 |
    | #866 | 55 |
    | #862 | 44 |
    | #875 | 17 |
    | #876 | 3 |

  - #865, #868, #874 and #877 recorded none, so they get no file.
  - All 68 records are emptied and deleted; none is modified.
- **Proof script** (`slice-patches/tools/prove-ledger-filing.cjs`): 155/155 byte-identical, 155/155 attributed, 0 problems.
- **Checks:**
  - `--check` and `ledger:switches` exit 0 with 0 notes;
  - 76/76;
  - a one-byte mutation in `pr866.json` turns it red;
  - lint 0;
  - 75 files, only the ledger directory plus 6 hash lines in the test.
- **Records shared with the waiting cuts** (the filing deletes each of these, so the cut's hunk on it will not apply):

  | Cut | Shared record |
  | --- | --- |
  | SERVER-KEY-FORM-CHECK (answer-checker lane; all four variants) | `functions/authoringFunctions.js.json` |
  | goal setting S1 | `functions/shared/districtFeatureGate.mjs.json` |
  | goal setting S1b | `functions/accountsFunctions.js.json` |
  | goal setting S1c | none |
  | SIGNIN-AFTER-MARK (roster-link-deleted-students lane; all variants) | `functions/accountsFunctions.js.json` |
  | SIMPLIFY-MEMO | none; it applies after the filing |

- The final cut follows when #878 and #879 are on main.

### 2026-12-21 12:34 UTC: LEDGER-FILING-32DB785, recut once on main 32db78572 (#857 merged)

- **The patch.** `slice-patches/LEDGER-FILING-32DB785.patch`:
  - base `32db78572d2947bcaffb4c42465f97160b7b6a2f`;
  - commit `e24d981f74585d405747b32b6575d3fd957ad9b6`, tree `9dd043fc8df9d8596536b9f9dfad452dc50bfc8f`;
  - sha256 `9ca4671fd8ca452c9d81100618a856b1fa944c2f4e72925d1d2d17927a46f592`.
- **What it does:** 164 entries into 12 files, 164/164 byte-identical and 164/164 attributed. `pathToolContracts` splits 3 to #852 and 1 to #857. All 39 live records are deleted.
- **Checks:** 0 `ON THE BASE` notes; 76/76; one byte in `pr852.json` and in `pr857.json` each turns the test red; lint 0.
- **SIMPLIFY-MEMO** applies unchanged on `32db78572`: tree `d110e80d…`.
- **Open branches:**
  - #864 and #865 merge clean.
  - #862: the filing removes 2 of its 7 conflicts with main and adds none.
  - #863 conflicts: to close.
- **Superseded:** LEDGER-FILING-F3156B0. Full row in Patches.

### 2026-12-21 11:49 UTC: LEDGER-FILING-F3156B0 held; recut once #857 is on main

- **The ruling.** The lanes lead pushed the merge of main into #857 at 11:48 UTC: head `6273d5380ccc`, tree `02902076f2b4`, `pathToolContracts.mjs.json` as the union of four rows. The integrator merges #857 once its checks are green. This cut, on `f3156b0b3`, would then meet a modify/delete on that record, and #857's 33 rows would need a second filing. So it is not sent to the audit.
- **What comes next.** When #857 is on main, recut once on that main as LEDGER-FILING-<short sha>:
  - the same 11 files, plus `pr857.json` with #857's 33 rows;
  - the same script and proofs: byte for byte, 100% attribution, every live record empty and deleted, 0 notes, the test's hash lines, two one-byte mutations;
  - the same note on open branches (#864, #865, SIMPLIFY-MEMO).
- **The script is kept** as `slice-patches/tools/file-ledger-to-on-main.mjs`. It takes `<pr> <merge> <head> <base> <main sha> <since> <filed on>` and is run in merge order. The merge list for `f3156b0b3` is `slice-patches/tools/merges-f3156b0.txt`.
- Idle until the new main.

### 2026-12-21 11:48 UTC: LEDGER-FILING-F3156B0, one filing patch for the 131 entries on main

- **CALLABLE-ISOLATION-ID** is open as #865 (head `0d107ec22b68`, tree `acdad1e2773c`). The audit took all four recuts.
- **New patch** `slice-patches/LEDGER-FILING-F3156B0.patch` on `f3156b0b3927023562dc2a7988ade0728235befc`:
  - commit `9893e6cc73c5771666dd14ce6c01245e36a297df`, tree `06e680d13060aa5e990cf7c21d115e59280d7578`;
  - sha256 `8f3df12f4631efaf2f236174707c1755fdf7463b75e49cdb155b017e7a4fd80c`.
- **What it does:** it moves all 131 entries into 11 `on-main/` files, every row byte-identical and attributed by `git log`. All 33 live records are deleted.
- **Checks:** `ledger:switches` and `--check` exit 0 with 0 `ON THE BASE` notes; 76/76; one changed byte in `pr852.json` or in `pr861.json` turns the test red.
- **It replaces** LEDGER-848, LEDGER-849 and #863.
- **Open branches:**
  - #865 and #864 merge clean.
  - #863 conflicts and should be closed.
  - #857 and the `pathToolContracts` record: see the row for which order resolves how.
- **#857's own filing**, once it merges: its 33 rows into `pr857.json`.
- Full row in Patches.

### 2026-12-21 11:27 UTC: SIMPLIFY-MEMO verdicts re-run on f3156b0b3 (main against this patch)

Asked by the lanes lead at 10:57 UTC.

| Check | Result |
| --- | --- |
| Survey, 22,813 answers | rows, findings, questions, counts byte-identical |
| Grading parity | identical except ms |
| Fuzz, seed 2026-12-20 | identical, timings aside; 145,383 cases, 0 failures both |
| Fuzz, seed 2026-11-16 | identical, timings aside; 145,333 cases, 0 failures both |
| Driver counts, both devices | Next simplify 48 → 19, parse 282 → 253; Practice 4 → 1, 85 → 82 |
| Timing, one run each | Next 450 → 398 ms (Chromebook), 370 → 392 ms (phone); Practice 97 → 150, 103 → 106 |

- **Why the fuzz was re-run:** a short run of it loads 9 files that changed between `e281c2f` and `f3156b0b3`. The list is in the row.
- **Timing is not evidence either way:** one run, and the spread is wider than the change.
- **Not re-run:** the `isSolvedEquation` proof. It loads 7 repository files, all in `functions/shared/algebra/`, and none of them changed. The list is in the row.

### 2026-12-21 10:55 UTC: SIMPLIFY-MEMO recut on f3156b0b3

- **The patch.** `slice-patches/SIMPLIFY-MEMO.patch` on `f3156b0b3927023562dc2a7988ade0728235befc`. #854 (WORKED-EXAMPLE-LAZY) is on main, so the patch is the last 3 commits:
  - `7b22467d41b075e28fdc16646ecaaf04fdf0ca2a`
  - `c4d0cc22b1238f6611a6f139a06fd24d94163d93`
  - `f920ec72199a938e65f0ee7ea20318de4e4307c6`
  - tree `4aa1f4724deadbaf4bc4e2740aef4a9331ae8b6e`, sha256 `c2f7a5282e6542c3044a4a29fd964ad6c9e98930c8aa221064fc55cab9d15611`.
- **Against the first cut:** it applies unchanged. Every diff is identical, index lines aside.
- **Gates, all green:**
  - ledger;
  - lint;
  - the key tests 30/30;
  - `test:platform` 5320 + 5543 + 5437 + 5364 pass, 0 fail;
  - build, first-load and `build:firebase`;
  - `git am` gives the same tree.
- **First load, byte for byte, against `f3156b0b3`'s own build:**
  - raw +0 on all three pages;
  - no file's normalised content differs;
  - gzip +0 / +20 / +10, which is the hash characters in names.
- **Not re-run on `f3156b0b3`:** the survey, fuzz, parity and the driver measurements. Main's graders changed in #850–#861, so those results are the first cut's. Say if they should be re-run on this base.

### 2026-12-21 10:26 UTC: main moved to f3156b0b3; LEDGER-848 and LEDGER-849 recut; CALLABLE-ISOLATION-ID applies; the ON THE BASE notes

- **Main.** Between 10:14 and 10:20 UTC these were merged: #853, #850, #851, #852, #855, #854, #856, #858, #859, #860, #861. Main is `f3156b0b3927023562dc2a7988ade0728235befc`.
- **CALLABLE-ISOLATION-ID** applies unchanged with plain `git am`: tree `acdad1e2773c3b53a32fe723b91b0f4b9085c8ee`.
- **LEDGER-848, recut.**
  - Commit `c971ba5476648a1ae72b3bc23e6eb3a27e40ed17`, tree `b4d5b5b87cea6b86e737be713d03f37e484bd50e`, sha256 `49e994b83ad6f5fe463e880179a12dc26ffa713dfd12a1cb54730371a342a064`.
  - The same one entry moves.
  - The live record now keeps #852's two later entries instead of being deleted.
- **LEDGER-849, recut**, still stacked on LEDGER-848.
  - Commit `28a0cacd736b1e59e110f8330f317aac5b32cb7e`, tree `7387a1dd77e51a35f69dafc5ce31960054ad2276`, sha256 `01d4db38f1c3fd25cdd1bc6b005612a2c48a1beaee922c79c7627483e3437119`.
  - The same 10 entries move.
  - The grade 7 and manifest records keep #860's later entries.
- **Did the eleven merges change what the two cuts must record?** No: #848's and #849's entries are byte-identical on `f3156b0b3`. They changed only what stays behind in the live records.
- **The ON THE BASE notes (facts only, for the integrator).**
  - On `f3156b0b3` itself, `node scripts/switch-ledger.mjs --check` exits 0 and prints 131 `ON THE BASE` notes.
  - Each note is an entry still in a live record whose hunk is already on main. The tool counts it as the merge base's, not the branch's: it boxes nothing, it is never "gone", and it does not make the check fail.
  - `tests/platform/switchLedger.test.mjs` hashes only the files in `on-main/`. No test on main fails because of these notes.
  - What is owed is filing, not a fix. The 131 entries belong to merged pull requests:

    | Pull request | Entries |
    | --- | --- |
    | #848 | 1 |
    | #849 | 10 |
    | #850 | 11 |
    | #851 | 13 |
    | #852 | 35 |
    | #854 | 19 |
    | #856 | 6 |
    | #858 | 7 |
    | #859 | 1 |
    | #860 | 21 |
    | #861 | 7 |

  - LEDGER-848 and LEDGER-849 file 11 of them. The other 120 are owed as `on-main/pr850.json` … `pr861.json`, in the integrator's territory. I have not added them.
  - Until they move, every branch cut from main prints those notes.

### 2026-12-21 10:16 UTC: every ready patch still applies on the new main 7e25ff96a (after #853)

- **New main.** The second release is done: production serves `e281c2f33c48`. #853 merged at 10:14:59 UTC, so main is `7e25ff96ac8151f101d4943f27150500f0d4085a` (tests only).
- **What #853 changes against `e281c2f`:** two test files only, `tests/integration/myPathJourney/pathAnswerHistory.test.mjs` and `tests/integration/studentAnswerHistoryReduction.test.mjs`.
- **Each patch.** Plain `git am`, no 3-way, in a scratch worktree on `7e25ff96a`. For each, the resulting tree differs from the tree on `e281c2f` in exactly those two files, and those two files equal new main's.

| Patch | Tree on `e281c2f` | Tree on `7e25ff96a` |
| --- | --- | --- |
| CALLABLE-ISOLATION-ID | `67ab6277…` | `46389f2bb33f922b4a3e17e36f748a161f055f2e` |
| SIMPLIFY-MEMO | `4248ab1c…` | `a9977f6df508dd92211542c3b1c723f0e5554221` |
| LEDGER-848 | `a27ad2f7…` | `5cb1d289f76c08ea213283c6c7afae0f9ec910fa` |
| LEDGER-848 then LEDGER-849 (stacked) | `0c55b5ed…` | `fe09a8a3d737f821512bb9ca6faf1613e329e10d` |

- **No patch was recut**, and their rows still give the `e281c2f` trees.
- SIMPLIFY-MEMO still waits for #854. LEDGER-848, LEDGER-849 and CALLABLE-ISOLATION-ID are the integrator's to open.
- **Not run:** any test on `7e25ff96a`. This check is only that each patch applies and what its tree is.

### 2026-12-21 02:34 UTC: #853 already closes the reduction/capture interference; nothing built

The lanes lead asked whether #853 (ANSWER-HISTORY-TEST-ISOLATION, `claude/pr-answer-history-test-isolation` at `9cdef842e`) closes the chance failure its audit saw on main `e281c2f33`. In that failure, `studentAnswerHistoryReduction.test.mjs` cuts the record that `studentAnswerHistoryCapture.test.mjs` writes when the two run in parallel on one emulator.

**Answer: yes, #853 closes it. Nothing was built.**

**(1) Why, from the code on #853's head.** #853's tree is `021dac0e…`, the same as my final cut's (checked).
- **Every store call in the reduction file walks this file's own district only.** The five `reduceEndedAnswerHistory` calls all pass `...own` = `{ walkDistrict: 'answer-history-reduction-test' }`. In `functions/lib/studentAnswerHistoryStore.js`, `walkDistrict` adds `where('district', '==', …)` to both the per-year query and the no-year query. The capture test's record carries another district (it stamps with `standInDistrictTenancyForTest({ stampNewWrites: true })`).
- **The one unscoped call cannot reach a 2026-27 record either.** That is test 1's `fns.reduceStudentAnswerHistory.run({})`, the real job on the real clock. It runs under `standInSchoolYearEndsForTest({ '2001-02': '2002-05-24' })`, which is process-local (each file is its own process under `node --test`).
  - Its ended years are `['2001-02']` only, so it never queries `schoolYear == '2026-27'`.
  - On its no-year path, a 2026 record lies past the table's last end, so `schoolYearForRecord` gives none and the record is left whole. The file's own test "a record made after the last known year end: left whole while no year covers it" holds exactly that.
- **No other caller.** No other integration file calls the reduction (grep for `reduceEndedAnswerHistory` and `reduceStudentAnswerHistory`), and the capture file never changes the year table.

**(2) Runs.** The two files together, `--test-concurrency=2`, on one emulator (`tests/browser/emulator/firebase.json`):
- **Natural race, 30 runs each:**
  - main `e281c2f`: 0 failures of 30;
  - #853's tree: 0 failures of 30;
  - every run ran all 8 tests.
  - The natural window is too narrow to show in 30 runs, so the race was made deterministic below.
- **Deterministic (scratch copies, never committed, deleted after):**
  - The capture copy writes a marker after its two attempts and waits for a second marker before reading.
  - The reduction copy waits for the first marker before its 2027-05-22 call and sets the second after its 2027-05-23 call.
  - Each trial ran on a fresh emulator.
  - **main: red 5 of 5.** Both of the audit's tests fail together each time:
    - the capture test: `[2, true, '9', 'submission']` missing, only the first attempt left;
    - the reduction test's "with a clock" test: the first night counts 2 where it expects 1. Here the capture record lands before the first night, not between the nights.
  - **#853: green 5 of 5** (8/8 each).
- **`npm run test:challenge-finish` on #853's tree, 5 runs:** 664/664 each time.

**(3)** No other path can cut the capture test's record, so ANSWER-HISTORY-CAPTURE-ISOLATION is not needed. (The integrator's ruling, its lead page 01:38 UTC, relayed at 02:33 UTC: such a patch would have been cut as its own patch on #853's head `9cdef842e`, not onto #853's branch. It does not arise.) **Not run:** the whole platform suite (nothing changed).

### 2026-12-20 15:21 UTC: LEDGER-849 delivered (stacked on LEDGER-848); LEDGER-848 TAKE; SIMPLIFY-MEMO first load byte for byte

- **LEDGER-848.** Audit TAKE: every field equal, and one changed byte turns the test red. The integrator gave its written go-ahead on its lead page (15:09 UTC section), since `on-main/` is its territory.
- **LEDGER-849.**
  - Patch `slice-patches/LEDGER-849.patch`: commit `7691d9d81dda44424e6f6c5a9ecaf846c01f0939`, tree `0c55b5ed08cdd0fb759a50d08ef4e3fa496d44d3`, sha256 `cb61f2716cbd8b0fbfc0820ed3fe1c4da27091e294c29a189bd1732c79771702`.
  - #849 merged as `e281c2f33`, head `018a6c4e6`, base `48dc73cc1`. Its 10 entries in 4 live records move to `on-main/pr849.json`.
  - **Stacked on LEDGER-848's commit `5a6bc64d7`.** Both patches insert a line at the same place in `ON_MAIN_SHA256`, so it does not apply alone on `e281c2f` (checked). 848 then 849 apply cleanly.
  - ledger:switches clean; 76/76; one changed byte turns it red. Full row in Patches.
- **SIMPLIFY-MEMO, first load byte for byte**, against the lazy base:
  - Raw bytes are identical on all three first-load pages.
  - Gzip differs by −6 / −18 / −2 bytes, from the hash characters in names.
  - No file's content differs once names are normalised. The engine is not on the first-load path.
  - A control change in `src/main.jsx` is caught.
  - The method is saved as `slice-patches/tools/first-load-exact-compare.mjs`, to rerun at the recut after #854.

### 2026-12-20 14:14 UTC: SIMPLIFY-MEMO row, two notes asked by the lanes lead; LEDGER-848's owner noted

- **SIMPLIFY-MEMO** is with the lanes lead's audit.
  - Its row now says it is recut when #854 merges: #854 holds WORKED-EXAMPLE-LAZY's change on an older base, so the patch would then be its last three commits on the new main.
  - **The browser timing cannot show the gain reliably.** The browser medians in the row are not to be quoted as the result: the spread is wider than the change. The node replay measure (71.2 → 47.8 ms on the first call) is the result.
  - **First load**, gzip, `npm run check:first-load`, all three within baseline:

    | Page | Lazy base | This patch |
    | --- | --- | --- |
    | signIn | 133.7 KB | 133.8 KB |
    | studentHome | 690.6 KB | 690.7 KB |
    | teacherHome | 801.6 KB | 801.8 KB |

- **LEDGER-848** (delivered at 14:13 UTC, unchanged): `docs/plans/switch-ledger/on-main/` is the integrator's territory. The patch is a ready row for the integrator to take, with its written go-ahead.

### 2026-12-20 14:13 UTC: LEDGER-848 delivered; SIMPLIFY-MEMO built ready; CALLABLE-ISOLATION-ID row corrected

- **LEDGER-848.**
  - Patch `slice-patches/LEDGER-848.patch`, on main `e281c2f33c483529aae51ee86dcca6b5aaa9e33f`.
  - Commit `5a6bc64d7152d899a7f580e21b746a52de2caa2c`, tree `a27ad2f78b8eecae5d2e12303458a7de3f909575`, sha256 `b9afe5203a03154066b4b20ecde05b3714b8bb5d1c21a78900473d3b1fd77c08`.
  - #848 (merged as `48dc73cc1`, head `3cfb33fb3`, base `0d9823305`) left one entry in the live record `docs/plans/switch-ledger/functions/shared/typedEntryGuard.mjs.json`. That entry moves byte for byte to `on-main/pr848.json` (the same entry as #848 merged it, checked by diff), with the format and wording of #847's files. Its sha256 (`4f13350a…`) joins `ON_MAIN_SHA256` in `tests/platform/switchLedger.test.mjs`. The live record is deleted.
  - **Ran:**
    - `npm run ledger:switches`: clean.
    - The six test files that read the ledger (`switchLedger`, `createStudentAccountLock`, `duplicateAssignmentDistrict`, `operatorLoadGuard`, `operatorToolsOneOpener`, `tests/tools/runCiPlanLocally`): 76/76.
    - Mutation: one byte of `pr848.json` changed turns `switchLedger.test.mjs` red ("was changed: history is not edited"). Restored, it is green.
    - Lint of the changed test: 0.
    - `git am` on `e281c2f` gives the same tree.
  - **Not run:** the whole suite. The patch changes only a docs record and the test's hash list.
  - **Seen, not done:** #849 (merged as `e281c2f`) left four live records too: `src/platform/path/pathReleaseManifest.generated.js.json` and the grade 7, grade 8 and Algebra 1 path seed banks' `.json.json`. My recommendation: move them the same way when asked, as `pr849.json`. They are not part of this job.
- **SIMPLIFY-MEMO.** Built ready, not opened: the owner has not answered Q68a. Its row is in the Patches table below; it was sent by message at the time it was built.
- **CALLABLE-ISOLATION-ID.**
  - Audit verdict: TAKE (lanes lead, 12:49 UTC). Do not touch the patch.
  - The mutation claim in its row is replaced, as the audit asked: see the row.

## Plan

1. LEDGER-HISTORY: move the ON THE BASE switch-ledger entries of merged pull requests
   into `docs/plans/switch-ledger/on-main/pr<N>.json` with hashes; patch for main.
2. ROSTER-CREATE-TRACE: read-only report on browser writers of `grades/{studentId}`
   (`docs/plans/2026-12-19-roster-create-trace.md`); nothing for main.
3. PERF-DRIVER: diagnose `tests/browser/studentRuntimePerformance.mjs` at its hint step;
   a test-only patch only if the driver is stale.

## Status

| Job | State | Deliverable |
| --- | --- | --- |
| 1 LEDGER-HISTORY | merged as #847 | `slice-patches/LEDGER-HISTORY.patch` |
| 2 ROSTER-CREATE-TRACE | done, report only | `docs/plans/2026-12-19-roster-create-trace.md` |
| 3 PERF-DRIVER | done; its commit leads the two patch series below | `slice-patches/PERF-DRIVER.patch` |
| 4 ANSWER-HISTORY-TEST-ISOLATION | done, final cut on e281c2f, 4 commits, tests only | `slice-patches/ANSWER-HISTORY-TEST-ISOLATION.patch` |
| 5 WORKED-EXAMPLE-LAZY | done, recut on 0d98233 | `slice-patches/WORKED-EXAMPLE-LAZY.patch` |
| 6 SOLVER-PARSE-MEMO | HELD by the integrator (changes a counter, no time); wider proof (a)–(f) and a sixth commit, a length cap, on the branch | `slice-patches/SOLVER-PARSE-MEMO.patch` |
| 7 WHERE-THE-TIME-GOES (read-only) | done: `docs/plans/2026-12-20-step-algebra-next-where-the-time-goes.md`; fuzz on main e281c2f: 0 new findings | — |
| 8 CALLABLE-ISOLATION-ID | audit TAKE (lanes lead, 12:49 UTC); do not touch the patch; 1 commit, tests only | `slice-patches/CALLABLE-ISOLATION-ID.patch` |
| 9 SIMPLIFY-MEMO | built ready, NOT opened (the owner has not answered Q68a); 9 commits (WORKED-EXAMPLE-LAZY's 6, then 3) |
| 10 LEDGER-848 | SUPERSEDED by LEDGER-FILING-F3156B0 (2026-12-21); audit TAKE (lanes lead); the integrator's written go-ahead (its lead page, 15:09 UTC); a ready row for it to take | `slice-patches/LEDGER-848.patch` | `slice-patches/SIMPLIFY-MEMO.patch` |
| 11 LEDGER-849 | SUPERSEDED by LEDGER-FILING-F3156B0 (2026-12-21); done, 1 commit, STACKED on LEDGER-848's commit 5a6bc64d7 | `slice-patches/LEDGER-849.patch` |
| 12 CAPTURE-INTERFERENCE (read-only check) | done: #853 already closes it; nothing built (ANSWER-HISTORY-CAPTURE-ISOLATION not needed) | log entry below |
| 13 LEDGER-FILING-F3156B0 | SUPERSEDED by LEDGER-FILING-32DB785 (never sent to the audit) | `slice-patches/LEDGER-FILING-F3156B0.patch` |
| 14 LEDGER-FILING-32DB785 | MERGED as #868 | `slice-patches/LEDGER-FILING-32DB785.patch` |
| 15 LEDGER-FILING-68A1347 | done, 1 commit on main 68a1347a1; built only, the integrator opens it | `slice-patches/LEDGER-FILING-68A1347.patch` |

## Patches

| Patch | Base (origin/main) | Commit | Tree | sha256 of the patch | What ran |
| --- | --- | --- | --- | --- | --- |
| `slice-patches/LEDGER-HISTORY.patch` (MERGED as #847; cut on main 870565b, after #846; the spine's bytes for 16 files) | `870565b4ee1b5808dd33bb4ae625cc343aa15c2c` | `5b7d7c5b7a485f08b7847ec5934f66c26c117f4f` | `98455f2349fdaf3106c70a32c299f51695cabf7a` | `b271704afb04abe8a90c3fb458461efcc92c00d07c3a0e9a6c568ddad9d1c5c4` | ledger re-run on 870565b before moving: the same 578 entries ON THE BASE as at fb879ab (#846 added none); after: exit 0, 0 ON THE BASE; the 16 files pr786–pr814 are the spine's (`b2c80c319`) bytes and hashes, entry for entry the entries moved; the other 20 as first cut; `switchLedger.test.mjs` 14/14, red with one box changed in pr805 (spine bytes), pr789 and pr843; `test:platform` in four shards, two at a time: 5319 + 5435 + 5467 + 5339 pass, 0 fail; `git am` on 870565b gives the same tree. Replaces the cuts on fb879ab (`a0aa66af`, `aac98290`). |
| `slice-patches/PERF-DRIVER.patch` | `fb879ab893bfe871c5006405d9b5b05aeb579481` | `c10f6a9ff5e36c877ed44b642c13e31757d32662` | `c06cfe9dbabf7631274884ea69ddfcfcebe89917` | `6c4d21051d2579efa73c94ad4a9d0847013add602722baf30d6cb40a4dc83892` | driver on a production harness build of main, both devices, timing+counts: flow finishes (hint, hint-reveal, read-aloud, offline, online, clock-tick, clock-tick-class-ends all measured); mutant build with HintPanel's "Show a hint" a no-op: flow stops at hint-reveal (red); the 6 platform tests that read the driver 80/80; oxlint on the file exit 0; `git am` on origin/main gives the same tree |
| `slice-patches/ANSWER-HISTORY-TEST-ISOLATION.patch` (4 commits, tests only; final cut on main e281c2f) | `e281c2f33c483529aae51ee86dcca6b5aaa9e33f` | `891e7b8c20b6114fd8490bff34f66260a3cf6e72`, `b5401de9a2b506204933d0da6d2a74faf858e882`, `6c7ac1950fd2706b9cb31c9b74d7d65b0e64d9c0`, `2aeea99cee875c8994d060b75a4370ee6adce640` | `021dac0ee2f9ec9283e03750647a3c681df83a83` | `80d0b2ac2b3a5c3bef89b1bed7d8b5d732ef23d0bb7f21df08a15351cce64aef` | (1) reduction test, its own records: reproduced on main, red before / green after; capture + reduction 20 runs in a row green; mutations red (another year: 3 red; an already reduced record: 1 red). (2) My Path mask: 2.959% of 1,000,000 auto-ids escaped the digit rule (a run fails 5.8%); letters-only ids red before / green after; a different ordinary string still red; 30 runs in a row green. (3) the scheduled-job test under a year table of its own process (one year, 2001-02, no other file writes): with the clock at 2027-06-01, another file's 2026-27 record cut before (red), whole after (green); the capture file on the real clock beside the reduction file at 2027-06-01, 5 runs green; a job that reduces no ended year turns test 1 red (new assertion: the job's own year record keeps its first attempt); every earlier assertion unchanged. `npm run test:challenge-finish` 664/664; `npm run test:my-path-journey:emulator` 12/12; lint exit 0. (4) final cut on e281c2f with the audit's two notes: the unreachable `if (ended)` branch removed and the assertion that runs (2026-27's record untouched) kept, now unconditional, so no reachable assertion is lost; test 1's title and the header now say it reduces only a year that has ended by today, its own 2001-02, nothing of another file's. Main changed neither test file nor the answer-history code between 0d98233 and e281c2f. On e281c2f: `test:challenge-finish` 664/664; `test:my-path-journey:emulator` 12/12; capture file (real clock) beside the reduction file at 2027-06-01, 5 of 5 green; marking 2026-27 as ended in the stand-in table turns the now-unconditional assertion red; lint 0; `git am` on e281c2f gives the same tree. |
| `slice-patches/WORKED-EXAMPLE-LAZY.patch` (6 commits, PERF-DRIVER's first; RECUT on main 0d98233, after #847) | `0d98233056b03db7fdeea55a601d1b518bde6fb8` | `dc742ee0d511bfb652c0a55841197b3202d53f4b` | `a32d308c9c82c2816cef5581bd1bea876909f0cd` | `d894f699f3d448332ed39b0b163d7d3c43a8ee0099fd94e67d5e11dc488ef8ca` | commits 1–4 and 6 applied unchanged; commit 5's `docs/plans/switch-ledger/src/QuestionEngine.jsx.json` (deleted by #847) regenerated by `npm run ledger:switches -- --write-pending` to this patch's 7 entries alone, boxed as before (same keys, same `at`); ledger exit 0, 19 hunks, all (d); lint exit 0; `npm run build` + first-load within baseline (signIn 133.7, studentHome 690.6, teacherHome 801.6 KB gzip); `build:firebase` exit 0; `test:platform` four shards two at a time: 5491 + 5228 + 5712 + 5136 pass, 0 fail; driver counts, both devices: next-to-tool 282 parses / 48 simplifies (stays red, as agreed), arrive-practice-tool 85 / 4; `git am` on 0d98233 gives the same tree. **"Try a similar one" is slower on an example not played yet: the pop-up opens in 196–228 ms (first cut), 184–291 ms (recut, timing runs), instead of 62–104 ms on main**, with nothing shown meanwhile. **Two existing driver measurements change with this patch, so they do not compare with older runs:** (1) `hint` is now two presses, Hint and then "Show a hint" (the hint panel, FB10), where older runs timed one press and then stalled for 30 s; (2) the simplify counter counts again, now including `simplifyExpression` in `simplifyFirstMatch.mjs`, where older runs counted 0. |
| `slice-patches/SOLVER-PARSE-MEMO.patch` (6 commits: PERF-DRIVER's, the driver's simplify count and Practice step, the idle wait, the memo, its ledger records, then the length cap; cut on main 0d98233; (A)+(B) not included) | `0d98233056b03db7fdeea55a601d1b518bde6fb8` | `3690d4670901662e90d8c87ce4b9c55233ece034`, `eddd2c15e00d9d458dd74fbf94c2c6e3fc365d27`, `0fa5e74f926e5e1baed06d33fd4228e93999e43f`, `980591bf5de536eb098cf70d259f1db79f329228`, `9db0a1f56ae509bc3e01d1057227a86d2dd704ee`, `0ee970a8cf0839316c43f0d9226e3a879b5e5d90` | `bd4a0a575b5a6d3487ff681bcd9bf7323531c25d` | `c644af00be1103a66a74e1d4661b4b4a3714c0420902897fe6d5b244fb3e7ac7` | At the sixth commit: survey byte-identical (sha256 f52109e1… / 6ad9fb07… / 3e5db444… / 1f7d95d1…, 980 questions, 22,853 answers), also with every kept tree deep-frozen; grader fuzz at nightly settings (30000, max length 1000), seeds 2026-12-20 and 2026-11-16, identical to main timings aside (145,383 and 145,333 cases; the one failure on seed 2026-12-20 is main's too); grading parity identical but for `summary.ms`; Solver Race + 46 relation-verdict files 588/588 both ways; 935 grader-related test files 10199 (10197 pass, 2 skipped) both ways, and with deep-frozen kept trees; `algebraParseMemo.test.mjs` 6/6, red under 7 mutations (the six before, and no length cap); `test:platform` four shards 5481 + 5297 + 5465 + 5323 pass, 0 fail; lint exit 0 (no new warning); ledger exit 0, 3 hunks (c); `git am` on 0d98233 gives the same tree. Section "SOLVER-PARSE-MEMO: the wider proof" below. |
| `slice-patches/CALLABLE-ISOLATION-ID.patch` (1 commit, tests only; cut on main e281c2f) | `e281c2f33c483529aae51ee86dcca6b5aaa9e33f` | `9542f9d2737b522e1507f8f50d6f6270f95f2f3f` | `67ab6277a3f421e22ec2b08485ad7f3a7c088ad4` | `226c7af6bc1e7953d3a744f57f30205d0d502cb6e00047b38f8b26cb54708960` | Cause: touchCounter.mjs kept a segment by name when camelCase-shaped; 212 of 1,000,000 SDK auto-ids have that shape (0.0212%), and a run names 22 made-up ids in refused calls' touches (about 196 made up in all), so about 1 run in 215 (0.47%) failed by chance. Fix: every id the functions' Firestore makes up (CollectionReference.prototype.doc() with no path, which add() also uses) is noted for the process and named {id} whatever its letters; the camelCase rule is unchanged for every other id. The fixed ids the table names today (platformFlags/assignmentOverrideStorage, settings/classSchedule, settings/gradingPeriods) are never made up and stay by name. Proof: every SDK auto-id forced camelCase-shaped (a preload, scratch): main red (44 regressions, e.g. liveChallengeRooms/forcedCamelx…), the fix green 5/5; touchedBeforeRefusing.expected.json regenerated with the fix, with and without forced ids, byte-identical (sha256 f4fecc04…); mutations: dropping the `args[0] === undefined` condition in the hook (every doc() noted as made up) shows settings/{id} and platformFlags/{id} and turns test 3 red (the audit's check, run again here, finished 14:13 UTC: 4 pass, 1 fail); one more made-up document read in a refused call turns it red (new name, and 3 reads where the table says 2). [Replaced, at the audit's request: a rename of gradingPeriods. Here, renaming the id in SHARED_SETTINGS_DOCS to 'gradingTerms' did turn test 3 red, naming settings/gradingTerms in three refused calls. The audit found its rename stays green, because sharedSettingsPath throws before any read. That rename only shows the fixed id is kept by name, not that a made-up id is masked, so it is no longer the claim.] Audit: TAKE (lanes lead, 12:49 UTC); the suite 30 runs green (3 parallel streams on their own emulator ports); test:callable-boundaries:emulator (which also loads the counter) 80/80, as on main; tests/platform/touchedBeforeRefusing.test.mjs 6/6; lint 0; `git am` on e281c2f gives the same tree. Search for the same rule elsewhere: tests: tests/integration/myPathJourney/pathAnswerHistory.test.mjs (a digit rule; fixed in ANSWER-HISTORY-TEST-ISOLATION, #853); nothing else in tests/integration, tests/rules (the isolation matrix), tests/platform (rules permissions, district check coverage) decides made-up from fixed by letters or digits (recordDistrict and studentDeletion mask hex hashes, deterministic). Tools under scripts/ (rules permissions, district data map, isolation matrix, export/verify/purge, readiness, same-district rows): none has such a rule. 2026-12-21: plain git am on f3156b0b3 applies unchanged, tree acdad1e2773c3b53a32fe723b91b0f4b9085c8ee (on 7e25ff96a: 46389f2b…). |
| `slice-patches/SIMPLIFY-MEMO.patch` (RECUT 2026-12-21 on main f3156b0b3, after #854 merged: the last 3 commits only) | `f3156b0b3927023562dc2a7988ade0728235befc` | `7b22467d41b075e28fdc16646ecaaf04fdf0ca2a`, `c4d0cc22b1238f6611a6f139a06fd24d94163d93`, `f920ec72199a938e65f0ee7ea20318de4e4307c6` | `4aa1f4724deadbaf4bc4e2740aef4a9331ae8b6e` | `c2f7a5282e6542c3044a4a29fd964ad6c9e98930c8aa221064fc55cab9d15611` | APPLIES UNCHANGED: each of the 3 commits' diffs is identical to the first cut's (ea2d368f8, f867ce3f7, 8a5b6b314), index lines aside; algebraAstEngine.mjs is the same on f3156b0b3 as on the first cut's base, so the memo, the short path, the test, the fixture, the ledger records and notes are hunk for hunk as before. Gates on f3156b0b3: ledger:switches exit 0 (its own 4 hunks boxed; 131 ON THE BASE notes, main's); lint exit 0; algebraSimplifyMemo + stepAlgebraReplayOnce (the 922-example snapshot) + ciPlan 30/30; test:platform 5320 + 5543 + 5437 + 5364 pass, 0 fail (2 skipped); build exit 0; check:first-load within baseline (signIn 133.7 KB, studentHome 691.0 KB, teacherHome 802.1 KB gzip); build:firebase exit 0; plain git am on f3156b0b3 gives this tree. FIRST LOAD BYTE FOR BYTE against f3156b0b3's own build (slice-patches/tools/first-load-exact-compare.mjs, fixed stamp, names normalised): signIn 19 files raw 431,525 → 431,525 (+0), gzip 136,886 → 136,886 (+0); studentHome 193 files raw 2,173,769 → 2,173,769 (+0), gzip 707,546 → 707,566 (+20); teacherHome 232 files raw 2,520,361 → 2,520,361 (+0), gzip 821,250 → 821,260 (+10); files whose normalised content differs: 0 on every page (gzip deltas are hash characters in names). The engine's own chunk (loaded with Step Algebra, not first load): raw 28,223 → 28,523, gzip 8,916 → 9,058, as in the first cut. RE-RUN ON f3156b0b3 (2026-12-21, the lanes lead's request), main f3156b0b3 against this patch: survey (22,813 answers on today's tree) rows/findings/questions/counts byte-identical (sha256 f6214c86… / 5979ce7c… / 19bd0590… / bfe2835b…); grading parity identical but ms; grader fuzz at nightly settings seeds 2026-12-20 and 2026-11-16 identical, timings aside (145,383 / 145,333 cases, 0 failures both) — re-run because the fuzz loads 9 files changed between e281c2f and f3156b0b3 (answerEquivalence, answerUtils, ordinaryResponseGrading, typedEntryGuard, numericSetCredit, algebraRelationFoundation, serverGrading/stepAlgebraEquivalence, pathToolContracts, pathGraphingGrading; found by recording every module a short run loads); driver counts both devices: Next simplify 48 → 19, parse 282 → 253; Practice simplify 4 → 1, parse 85 → 82 (the same as the first cut); timing, one run each (not evidence: the spread is wider than the change): longest task Next 450 → 398 (Chromebook), 370 → 392 (phone); Practice 97 → 150, 103 → 106. NOT re-run, because nothing it loads changed: the isSolvedEquation 604,500-case scratch proof (it loads 7 repository files, none changed between e281c2f and f3156b0b3: functions/shared/algebra/ algebraAstEngine, safeMath, algebraExactRational, latexToExpression, simplifyCoreOnce, simplifyFirstMatch, simplifyRulesParsedOnce). The first cut's results follow. FIRST CUT (2026-12-20, on e281c2f + the six lazy commits; head 8a5b6b314, tree 4248ab1c…, sha256 21b801e8…0606), its row as it was: RECUT WHEN #854 MERGES: #854 holds WORKED-EXAMPLE-LAZY's change on an older base; once it is on main, this patch is recut as its last three commits only (the memo, its ledger records, the fixture-note fix) on that main, and its tree, sha256 and row change. ON TOP OF WORKED-EXAMPLE-LAZY: its 6 commits (cherry-picked onto e281c2f unchanged; audited, waiting for the owner) come first, then the memo, its ledger records, and a wording fix to the test fixture's note. (a) simplifyExpression is a function of its text: 15 call sites (engine 7; serverGrading/stepAlgebraEquivalence 1; rewriteLinearFormMath 2; src/algebraDistributionModel 2; stepAlgebraReplay 3), every one passes exactly one argument (acorn, aliases followed), none passes the function as a value; safeMath simplify gets no options; config and simplify.rules fixed at creation, nothing mutates them. The key is String() of the argument; what is kept and handed out is a string. (b) short path only for a one-letter variable (simplify gives each of the 52 letters back as it is; `config` throws and `true` becomes 1, so longer variables go the full way): the text exactly the letter → true; a lone -?digits(.digits) → false; no trimming (a no-break space is not a space to mathjs). algebraSimplifyMemo.test.mjs: every side the engine asks about while the 922 snapshot examples and the lessons' equations play (543, captured, fixture), each with all 52 letters, plus 72 hand-made sides (1x, x^1, +x, (x), -x, signed/decimal numbers, numbers with units, e, i, pi, Infinity, true, no-break space, long digits) against 58 variables: over 30,000 pairs, short = full on every one; red under 7 mutations (2 a variable, -x a variable, no one-letter guard, trimmed, key case-folded, no count bound, no length cap). Scratch: the survey's typed answers split into 20,150 sides × 10 variables: short = full on all; isSolvedEquation on 604,500 cases byte-identical to the baseline (sha 3626e273…). (c) 512 texts, LRU, none over 256 characters (strings: well under 1 MB). (d) baseline = e281c2f + WORKED-EXAMPLE-LAZY: survey on today's tree (22,825 answers; #849 changed lessons) rows/findings/questions/counts byte-identical; fuzz nightly settings seeds 2026-12-20 and 2026-11-16 identical, timings aside (145,383 / 145,333 cases, 0 failures both); parity identical but ms; the 922-example replay snapshot test green; Solver Race + relation files 588/588 both; 938 grader-related files 10,207 both (2 skipped), the new test aside; test:platform 5286 + 5462 + 5260 + 5564 pass, 0 fail; lint 0; build and build:firebase exit 0; ledger exit 0, 4 hunks (c). (e) node, the rt-tool replay first call, 15 processes interleaved: 71.2 → 47.8 ms (−33%), replayed again 7.7 → 2.4 ms; driver counts both devices: Next simplify 48 → 19, parse 282 → 253; Practice simplify 4 → 1, parse 85 → 82; driver timing, 5 interleaved rounds, median longest task Next 614 → 550 (Chromebook), 667 → 475 (phone); Practice 179 → 109, 156 → 137: lower in every cell but the spread (Next base 534–1581) is wider than the change, so the browser cannot show it reliably. DO NOT QUOTE THE BROWSER MEDIANS AS THE RESULT: they are not evidence of a gain; the node measure is; server grading call (gradePathResponse, 93 Solver Race answers, 5 runs): same verdicts, cold 30.6 vs 31.6 ms, warm 5.8 vs 6.6 ms for all 93, no measurable change. (f) V3 measured only, NOT added: the default rule set built once on top of this: node first call 47.8 → 44.4 ms (a further −3.4); browser no consistent gain; it changes simplifyFirstMatch.mjs, which every grader's simplify runs through, and would need its own proof. First load (npm run check:first-load, gzip; the engine ships to the screen): main e281c2f signIn 133.7 KB / studentHome 690.6 KB / teacherHome 801.7 KB; e281c2f + WORKED-EXAMPLE-LAZY 133.7 / 690.6 / 801.6; this patch 133.8 / 690.7 / 801.8 (+0.1 KB each over the lazy base); within baseline on all three. FIRST LOAD BYTE FOR BYTE (method: slice-patches/tools/first-load-exact-compare.mjs; each tree built with the fixed stamp of budget:exact, each first-load page measured raw and gzip level 9, every file compared with content-hash names normalised in names and in references), this patch against e281c2f + the six lazy commits: signIn 19 → 19 files, raw 431,525 → 431,525 (+0), gzip 136,890 → 136,884 (−6); studentHome 193 → 193, raw 2,172,516 → 2,172,516 (+0), gzip 707,128 → 707,110 (−18); teacherHome 232 → 232, raw 2,519,070 → 2,519,070 (+0), gzip 820,812 → 820,810 (−2); files whose normalised content differs: 0 on every page. The gzip deltas are the hash characters in names, not code. The engine is not on any first-load path: its own chunk (loaded with Step Algebra) is 28,223 → 28,523 bytes raw, 8,916 → 9,058 gzip. Control: one line added to src/main.jsx in a scratch tree shows +52 raw and exactly that one file on all three pages, so the method sees a change. (Also: e281c2f against the lazy base, no first-load file differs either.) |
| `slice-patches/LEDGER-FILING-68A1347.patch` (1 commit; docs/plans/switch-ledger/ and the switchLedger test's hash lines only) | `68a1347a1684cb63ea0524acb934d4ac2c59e113` (tree 727621995971cb72d21552a4cc3654c0322472d5) | `5ec10f9dae008a8092398353bff9f6f38e7226d2` | `34a8fc62346e960e761a9140f9d408a1d51a48a0` | `0585c96e7fcdac30611d84c9004d1f6b9a693a7b48a85cbecb99d239fd57a969` | 254 rows in 97 live records into 8 on-main files: #862 44, #864 20, #866 55, #867 16, #875 17, #876 3, #878 10, #879 89 (#865, #868, #874, #877 recorded none). 254/254 byte-identical, 254/254 attributed by first-parent history. All 97 records emptied and deleted, none modified. switch-ledger.mjs, --check and ledger:switches exit 0, 0 notes, 0 hunks; the 7 test files that read the ledger 88/88; one byte added to pr879.json turns switchLedger.test.mjs red; npm run lint exit 0; 106 files, outside the ledger directory only tests/platform/switchLedger.test.mjs (+8 -0). git am and git apply --index give the same tree. Not run: the whole platform suite. |
| `slice-patches/LEDGER-FILING-32DB785.patch` (1 commit; docs/plans/switch-ledger/ and the switchLedger test's hash lines only; the integrator's written leave, its lead page 11:36 UTC, and the lanes lead's GO 12:32 UTC 2026-12-21) | `32db78572d2947bcaffb4c42465f97160b7b6a2f` (tree 02902076f2b46a46725c0f98a93ce3411aeca44f) | `e24d981f74585d405747b32b6575d3fd957ad9b6` | `9dd043fc8df9d8596536b9f9dfad452dc50bfc8f` | `9ca4671fd8ca452c9d81100618a856b1fa944c2f4e72925d1d2d17927a46f592` | All 164 entries in the 39 live records on main 32db78572 move into on-main/pr<N>.json, one file per merged pull request: #848 1, #849 10, #850 11, #851 13, #852 35, #854 19, #856 6, #857 33, #858 7, #859 1, #860 21, #861 7 (#853 and #855 recorded none). The script: slice-patches/tools/file-ledger-to-on-main.mjs, run in merge order over slice-patches/tools/merges-32db785.txt (merge, head, base of each; #857 merged as 32db78572, head 6273d5380, base f3156b0b3). BYTE FOR BYTE AND ATTRIBUTION: 164 of 164 rows are lines of their live record on 32db78572; 164 of 164 are first added on main (first-parent history of their record) by the merge of the pull request whose file they are in; no row failed to attribute. The pathToolContracts.mjs.json record (#852's 3 rows and #857's 1, the union from the merge of main into #857) splits cleanly: 3 into pr852.json, 1 into pr857.json. The eleven files other than pr857.json hold exactly the entries of the f3156b0b3 cut (their files sections identical; only the about's main sha differs). All 39 live records end empty and are deleted; nothing else in any record changes. On 32db78572 + the patch: npm run ledger:switches exit 0, 0 ON THE BASE notes, 'No file has a recorded hunk'; --check exit 0, 0 notes; switchLedger.test.mjs and the 5 other ledger-reading files 76/76; one byte added in on-main/pr852.json and, separately, in on-main/pr857.json turns switchLedger.test.mjs red; lint 0; 52 files, all under docs/plans/switch-ledger/ except tests/platform/switchLedger.test.mjs (+12 hash lines, nothing removed); git am on 32db78572 gives this tree. SIMPLIFY-MEMO (sha256 c2f7a528…5611) applies UNCHANGED on 32db78572 (plain git am, tree d110e80d1bc2df4f51b37867746dc91e8b8d174e) and after this patch (tree bf10b5997e4c939ba683a6492592a4776f9c86e2, its --check 0 notes). OPEN BRANCHES (git merge-tree of each head with 32db78572 and with this commit): #865 (CALLABLE-ISOLATION-ID, head 0d107ec22, no ledger files): clean both. #864 (head 5b1e37e5e, base f3156b0b3; its 5 records are absent on main): clean both; until it takes the new main its --check prints main's notes (exit 0), after, none. #862 (lesson import slice 1, head 8cc0d52d2, base e281c2f33; 21 records, notes, and the test): 7 conflicts with main today; with this filing 5: the two ledger records districtFeatureGate.mjs.json and districtProfile.mjs.json stop conflicting (main's rows are filed, so #862's own rows stand alone); the 5 left (docs/commercial/data-map.md, docs/plans/2026-12-10-rules-permissions-sorted.md, docs/plans/2026-12-11-what-changes-with-every-switch-off.md, functions/shared/districtFeatureGate.mjs, tests/platform/ciFirestoreSplit.test.mjs) are #862's with main, not this patch's; its own hash lines in the test merge without conflict. #863 (LEDGER-848/849, head 7691d9d81): conflicts with main today (modify/delete on three records) and with this (add/add pr848.json, pr849.json, the test's hash lines): replaced by this, to close. Not run: the whole platform suite (docs records and hash lines only). |
| `slice-patches/LEDGER-FILING-F3156B0.patch` (1 commit; docs/plans/switch-ledger/ and the switchLedger test's hash lines only; the integrator's written leave, its lead page 11:36 UTC 2026-12-21, for this cut only) | `f3156b0b3927023562dc2a7988ade0728235befc` | `9893e6cc73c5771666dd14ce6c01245e36a297df` | `06e680d13060aa5e990cf7c21d115e59280d7578` | `8f3df12f4631efaf2f236174707c1755fdf7463b75e49cdb155b017e7a4fd80c` | All 131 entries whose hunks are on main f3156b0b3 move out of the live records into on-main/pr<N>.json, one file per merged pull request: #848 1, #849 10, #850 11, #851 13, #852 35, #854 19, #856 6, #858 7, #859 1, #860 21, #861 7 (#853 and #855 recorded none). Layout of pr843.json; ON MAIN SINCE the merge's UTC date (#848, #849 2026-12-20; the rest 2026-12-21); head and base of each merge in its file. (1) BYTE FOR BYTE AND ATTRIBUTION, proved by a script: each of the 131 rows, serialised, is a line of its live record on f3156b0b3 (131/131); for each row, walking main's first-parent history of that record (git log --first-parent -- <record>), the first merge whose diff adds that exact line is the merge of the pull request whose file it is in (131/131; merges: #848 48dc73cc1, #849 e281c2f33, #850 52c577b2e, #851 619868a54, #852 7bde4415f, #854 fde9f025d, #856 8e3fc52d1, #858 8696fe538, #859 579ec1765, #860 f53dc01f6, #861 f3156b0b3). pr848.json and pr849.json are byte-identical to those of the LEDGER-848/849 recut (sha256 c0490cd7…, 2bd7123f…). (2) every live record became empty and is deleted (33 records; 0 live records left); nothing else in any record changes. (3) on f3156b0b3 + the patch: npm run ledger:switches exit 0, 0 ON THE BASE notes, 'No file has a recorded hunk'; node scripts/switch-ledger.mjs --check exit 0, 0 notes; switchLedger.test.mjs (with the 5 other ledger-reading files) 76/76; one byte added in on-main/pr852.json and, separately, in on-main/pr861.json turns switchLedger.test.mjs red ('was changed: history is not edited'). (4) lint of the test 0; the diff is 45 files, all under docs/plans/switch-ledger/ except tests/platform/switchLedger.test.mjs, where only 11 lines are added (the hashes of pr848…pr861). git am on f3156b0b3 gives this tree; SIMPLIFY-MEMO then applies (tree c9ac1616…, its --check 0 notes) and so does CALLABLE-ISOLATION-ID (tree 4a3eaac3…). (5) OPEN BRANCHES (git merge-tree of this commit with each head): #865 (CALLABLE-ISOLATION-ID, no ledger files) merges clean; #864 (base f3156b0b3; adds records for accountsFunctions, gradingFunctions, districtStamp, districtTenancy, testCycleFunctions, none on main) merges clean, and once it takes the new main its check prints no ON THE BASE note (until then it prints main's 131, exit 0); #863 (LEDGER-848/849 on e281c2f) CONFLICTS (add/add pr848.json, pr849.json, the test's hash lines): it is replaced by this and should be closed, as should the LEDGER-848/849 patches; SIMPLIFY-MEMO applies after it unchanged; #857 (base e281c2f, head 9c0d950c4): against this commit it merges clean, but against main f3156b0b3 today it already CONFLICTS (add/add) on docs/plans/switch-ledger/functions/shared/pathToolContracts.mjs.json: main holds #852's 3 rows there, #857 adds 1. If this filing lands FIRST, merging the new main into #857 has no conflict there (the record is absent on both sides of the merge base; #857's file, with only its own row, stays). If #857's merge commit is made against f3156b0b3 first (the add/add resolved as the union of both files), then merging this filing reports a modify/delete conflict on that record: resolve it to #857's own row only (#852's 3 are in on-main/pr852.json), nothing else changes. (6) #857 is not in this cut: its 33 rows (in 8 records: pathToolContracts, serverGrading/stepAlgebraWorkspaceGrading, solverRace, solverRaceEquivalence, solverRaceSolutions, toolMath/algebra-relations/inequalityRepresentationPolicy .mjs.json, src/MultiRelationAlgebraCore.jsx.json) stay live. Follow-up once #857 merges: LEDGER-FILING for #857 alone, the same script and proofs: its 33 rows (as merged) into on-main/pr857.json with head 9c0d950c4 (or the head it merges with) and base the main it merges into, its sha256 added to ON_MAIN_SHA256, its 8 records deleted (or pathToolContracts trimmed if another branch has added to it by then), and --check 0 notes again. Not run: the whole platform suite (docs records and hash lines only). |
| `slice-patches/LEDGER-848.patch` (RECUT 2026-12-21 on main f3156b0b3; 1 commit) | `f3156b0b3927023562dc2a7988ade0728235befc` | `c971ba5476648a1ae72b3bc23e6eb3a27e40ed17` | `b4d5b5b87cea6b86e737be713d03f37e484bd50e` | `49e994b83ad6f5fe463e880179a12dc26ffa713dfd12a1cb54730371a342a064` | #848 (merged as 48dc73cc1, head 3cfb33fb3, base 0d9823305): its 1 entry (fbdede6fca3b0aaa) in functions/shared/typedEntryGuard.mjs.json, still byte-identical on f3156b0b3, moves to on-main/pr848.json (the same entry as the first cut; the about now names main f3156b0b3 and 2026-12-21); sha256 c0490cd78c8abfe989c4eed87c96314a78aa17f39653211084631d01441c609e added to ON_MAIN_SHA256. CHANGED against the first cut: #852 added two entries to that live record since (2309a0fd3780885b, eb0a6c7b57c4789f), so the record is trimmed to them, not deleted; they are #852's to file. Ran: ledger:switches exit 0; the 6 ledger-reading test files 76/76; one changed byte in pr848.json red; lint 0; plain git am on f3156b0b3 gives this tree. Audit (first cut): TAKE; the integrator's go-ahead (15:09 UTC 2026-12-20). |
| `slice-patches/LEDGER-849.patch` (RECUT 2026-12-21; 1 commit; STACKED on LEDGER-848's commit c971ba5476648a1ae72b3bc23e6eb3a27e40ed17) | `f3156b0b3` + LEDGER-848 | `28a0cacd736b1e59e110f8330f317aac5b32cb7e` | `7387a1dd77e51a35f69dafc5ce31960054ad2276` | `01d4db38f1c3fd25cdd1bc6b005612a2c48a1beaee922c79c7627483e3437119` | #849 (merged as e281c2f33, head 018a6c4e6, base 48dc73cc1): all 10 of its entries still byte-identical on f3156b0b3 (the manifest's 4cd12cd6794f85f3 only lost its trailing comma as a line, the entry is the same), so the same 10 move to on-main/pr849.json, files as before; sha256 2bd7123fe5bfa625daff5390a72c5a172dd26e0cbaec86e97d5b0d2d145cefc4 joins ON_MAIN_SHA256 after pr848. CHANGED against the first cut: #860 added 19 entries to the grade 7 bank's record and 2 to the manifest's, so those two records are trimmed, not deleted (they are #860's to file); the Algebra 1 and grade 8 records are deleted as before. Ran: ledger:switches exit 0; 76/76; one changed byte in pr849.json red; lint 0; 848 then 849 apply on f3156b0b3 with these trees. |

## Job 1, LEDGER-HISTORY

Main's ledger at `fb879ab` listed **578** entries ON THE BASE, not only #835, #842 and #843:
the records of **36** merged pull requests (#786 to #843) had never been moved. All 578 are moved,
one file per pull request, `docs/plans/switch-ledger/on-main/pr<N>.json`, with 36 hashes added to
`ON_MAIN_SHA256`. Every live record file is then empty and is removed (as `be139de` did on 2026-12-15).
The patch touches only `docs/plans/switch-ledger/**` and that test's hash list. pr777, pr778, pr784
and pr785 are unchanged.

How each entry was assigned, without guessing. For each live record file, the script walks main's
first-parent history from newest to oldest. Each entry is filed under the merge that last introduced
its exact line: the line is in the merge, not in the merge's first parent, with trailing commas removed
as `splitAtBase` removes them. A second check found every one of the 578 lines in that pull request's
head (the merge's second parent). None came from a commit that was not a pull request merge. Counts:
#786 7, #787 2, #788 30, #789 82, #791 23, #792 44, #795 5, #798 4, #799 3, #805 45, #806 9, #807 11,
#808 13, #810 4, #812 6, #814 1, #816 6, #818 1, #819 32, #821 54, #822 7, #823 18, #824 13, #825 3,
#826 8, #827 5, #828 14, #829 15, #831 2, #832 22, #833 3, #835 16, #837 4, #839 7, #842 17, #843 42.
(#790 and #815 have no live entries. #815's entries were pruned by #825, and five of #821's by #832.
Entries pruned on main are not kept, and each file's `about` says so.)

Owed / for the integrator:
- The ledger document (`docs/plans/2026-12-11-what-changes-with-every-switch-off.md`) has a short
  history paragraph per merged pull request (as `be139de` added for #784 and #785). This patch adds
  none, because the brief limits the diff to `docs/plans/switch-ledger/**`. Say if you want that
  paragraph written as a separate documents-only patch.

## Job 2, ROSTER-CREATE-TRACE

Conclusion **(a)**: no browser path creates `grades/{studentId}`. The six browser writers of the row
(one by a student, five by teachers) are all `update`s, and an update fails when the row is missing.
At sign-in, a student whose row is missing is refused, and nothing is written. The Chrome extensions
have no Firebase SDK; they go through bridges in `src/` to callables. Only the server creates the row
(`createStudentAccount`). So `allow create: if false` would break nothing in the app or the extensions.
Rules tests that assert a client create succeeds would have to change; they are not checked case by case.

Corrections and side findings, all in the report:
- `rosterCreateNamesOnlyItsCreator` is only in `firestore.rules.district-draft`. Deployed rules allow
  any `teacher()` to create a row.
- The server's `linkClassroomRosterBatch` (`functions/classroomFunctions.js:1030`) uses `set` with merge on
  old students and does not check they still exist. It can write a stub row for a deleted student.
  This is a server path, outside Q17.

Nothing changed in the rules or the code.

## Job 3, PERF-DRIVER

**Where it stopped, and why.** On main (`fb879ab`) the driver was run as its header says: a
production harness build, `serve-static-spa` on 5303, chromebook, timing. Its first 21 steps pass,
through `workview-close-again`. At `hint` it presses the work bar's Hint and waits up to 30 s for
"Which operation is applied to x last" in `.mathmaster-question-engine`. That ends in
`page.waitForFunction: Timeout 30000ms exceeded`, the flow stops, and the driver exits 1.

A probe of the page shows why, on both devices:
- After the bar's Hint, the hint panel is open at the top of the work (`.mathmaster-top-panel-row`)
  and reads "A hint points you at the next move without giving the answer … Show a hint". No hint
  text is shown yet.
- After the panel's "Show a hint", the text is in the question engine.

So the product changed on purpose: Hint opens the panel ("Opened from the bar, the panel opens at
the top", FB10, `src/QuestionEngine.jsx`), and `HintPanel.jsx` reveals the hint. A student can reach
the hint in two presses. The driver was out of date, not the product.

**The fix (test file only).** `hint` is now the bar's press, ready when the top panel is open (or the
hint text is shown, for an older build). A new `hint-reveal` is the panel's "Show a hint", ready when
the hint is on screen. It is skipped when a build shows the hint on the first press. No earlier
measurement is removed, and the steps after the hint, never reached before, now run too.

**Found once the flow finishes (not the driver's, not fixed).** In a counts run with `PERF_DIST`, both
devices report "Next to Step Algebra ran mathjs parse 302 times (budget 100)", so the driver still
exits 1 on main. This is a product-performance budget, unrelated to the hint. Whoever owns Step
Algebra performance should decide whether it is a regression or a stale budget. A timing run (no
counts) exits 0.

**Does any workflow run it? No.**
- No file in `.github/workflows` names `studentRuntimePerformance`, `vite.production.config` or a
  production harness serve. `work-view-browser-matrix.yml` runs only `npm run certify:performance:load`,
  another script.
- `ciDriversInTheirArea.test.mjs` holds only drivers a workflow already runs.
- `pass3BrowserDriversInCi.test.mjs` pins its own list, and this driver is not on it.

So it ran by hand only, which is how the stop went unseen (the same story as the twenty pass-3
drivers that file was written for).

**Proposal for the integrator (not wired; .github is yours).** The smallest way this would have been
noticed is one job that checks the flow finishes:
- Build the production harness, serve it, and run
  `DEVICES=chromebook MODES=timing node tests/browser/teacherWorkflow/studentRuntimePerformance.mjs`
  without `PERF_DIST`.
- A timing run fails only when the flow cannot finish. It applies no machine-dependent budget, so it
  is not flaky on runner speed.
- Put it in the workflow that already runs `certify:performance:load` (`work-view-browser-matrix.yml`).
  Add `tests/browser/teacherWorkflow/studentRuntimePerformance.mjs`,
  `tests/browser/teacherWorkflow/studentRuntimeLesson.js` and
  `tests/browser/teacherWorkflow/vite.production.config.mjs` to that workflow's area in
  `scripts/lib/ciAreas.mjs`, so `ciDriversInTheirArea.test.mjs` holds it.
- The counts budgets (including the mathjs one above) should stay a by-hand certification until
  someone settles them.

## Owed

- The ledger document's per-pull-request history paragraph, if wanted (job 1).
- The CI job above, if wanted (integrator's to wire).
- The mathjs parse budget on Next to Step Algebra, to its owner (job 3 finding).

## Follow-ups from the integrator (2026-12-19)

- LEDGER-HISTORY re-issued with the spine's exact bytes for #786–#814 (row above). The per-pull-request
  history paragraph is not wanted. The CI job for the driver is not to be wired by this lane.
- The mathjs finding: `docs/plans/2026-12-19-step-algebra-parse-count.md` (read-only). About 200 of the
  302 parses come from QuestionEngine building the worked example's Step Algebra replay during render
  (`similarExample` → `workedExampleFor` → `familyReplay`). That takes 260–315 ms of a 570–640 ms long
  task on Next at 4× CPU, on both devices. The count went over the budget at #600 (`a1b4b97d9`,
  2026-11-22): 92 parses just before, 302 at the merge. Smallest fix, not made: build only the cheap
  form (`asReplay: false`) in render and the replay in idle time. A flag that builds the replay only
  when the example can open by itself was tried in a scratch build and did not help here (302, and 432
  with one variant). Also: the budget's simplify counter has been blind since #624.

## WORKED-EXAMPLE-LAZY: stopped, no patch (2026-12-20)

The brief asked for this: build the Step Algebra example's replay only when the student opens it, so
that Next onto the driver's Step Algebra question is back under its parse budget of 100. It also said
that nothing a student sees may change. **On the driver's question both cannot hold without touching
the solver, which is a grading file, so I stopped as the brief says.**

What I measured on main 870565b, with PERF-DRIVER applied:
- **The question is the first one on its skill, on Classwork, so its example opens by itself on
  arrival.** A scratch logging build shows `newSkill: true`, `exampleOpensNow: true`, then
  `workedExampleShown: true`. A MutationObserver shows the pop-up (`[data-example-dialog]`) in the same
  commit as the question: 554–570 ms after Next on the Chromebook profile, 474–797 ms on the phone. The
  student is shown the example on arrival, so its replay is needed on arrival.
- **Playing the replay once costs 210 parses** (176 ms in node, cold; 65 parses warm). The unplayed
  form (the sibling's text steps) costs 0. The board's own parses (about 84) come on top. So whenever
  the replay is built before the question and pop-up are on screen, the budget of 100 cannot be met.
- **The draft fix, `playStepAlgebra`** (saved as
  `docs/handoffs/lanes/integrator-housekeeping-worked-example-lazy.draft.diff`, not for main), plays
  the example only when it is opened, opens by itself, may open on a fade turn, or once the question is
  closed. It keeps availability, content and timing identical. On this question it changes nothing: 302
  parses, and question and pop-up arrive together at 586–655 ms (Chromebook), the same as today. It
  would help every Step Algebra question whose example does not open by itself (Practice, later
  Classwork questions). I did not measure that, because the driver has no such question.
- Moving the replay build to after the question paints would pass the driver's window. But the pop-up
  would then come about 0.2–0.3 s after the question instead of with it, and the main thread would stay
  busy meanwhile. That changes when the example appears, so I did not do it.

Ways forward (the owner's or the integrator's call):
1. **Make the replay cheaper.** Most of the 210 parses are inside the solver,
   `functions/shared/serverGrading/stepAlgebraEquationVerdict.mjs` (`applyBalancedOperation`,
   `getEquationAnalysis`, `isSolvedEquation`), which is a grading file. One non-grading saving:
   `stepAlgebraReplay.js` plays the moves twice, once in `stepAlgebraMovesFor` and again in
   `replayStepAlgebra`. Sharing the first play would cut part of the cost. Even so, the board plus one
   play stays over 100.
2. **Let the example arrive just after the question.** This is a visible timing change, about
   0.2–0.3 s at 4× CPU; the content is unchanged.
3. **Take the draft as it is.** It is a real saving wherever the example is offered on request, and
   the driver stays red on its auto-open question.

**CI proposal (not wired; .github and ciAreas are yours).** It only makes sense once the budget can
pass, so it waits on the choice above:
- a job beside `certify:performance:load` in `work-view-browser-matrix.yml` that runs
  `OUT_DIR=dist-harness/runtime npx vite build --config tests/browser/teacherWorkflow/vite.production.config.mjs`,
  then `node scripts/serve-static-spa.mjs dist-harness/runtime 5303 &`, then
  `PERF_ORIGIN=http://127.0.0.1:5303 PERF_DIST=dist-harness/runtime MODES=counts node tests/browser/teacherWorkflow/studentRuntimePerformance.mjs`
  (both devices);
- area lines in `scripts/lib/ciAreas.mjs` for that workflow:
  `tests/browser/teacherWorkflow/studentRuntimePerformance.mjs`,
  `tests/browser/teacherWorkflow/studentRuntimeLesson.js`,
  `tests/browser/teacherWorkflow/vite.production.config.mjs`,
  `tests/browser/support/{functionCallCounts,appRenderMeasures,sharedCodeCalls,cpuProfileNames}.mjs`,
  `src/platform/supports/workedExample/**`, `src/QuestionEngine.jsx`, `src/StepByStepAlgebraCore.jsx`,
  `functions/shared/algebra/**`.

A side note from the counts run with the draft: on the phone, "the middle Submit rendered App 5 times
(budget 4)" appeared once. I have not seen it on main's runs, and it was not reproduced or explained;
the draft does not touch App.

## WORKED-EXAMPLE-LAZY, the build (2026-12-20): stopped again, with measurements

I built the design the integrator specified on main 870565b, with PERF-DRIVER first. The render
builds only the unplayed form (`playStepAlgebra: false`). The played example is built when the student
opens it, or at idle when it is wanted soon. An example that opens by itself waits for it. Practise
one like this waits for it. The whole diff, including the driver's simplify counter, is in
`integrator-housekeeping-worked-example-lazy.draft.diff`; it is not a patch for main.

**The driver's simplify counter, corrected.** It now also counts `simplifyExpression` in
`functions/shared/algebra/simplifyFirstMatch.mjs`, the single simplify run since #624. **On main the
true count is 62 simplifies on Next to Step Algebra (budget 5)**, the same as the #600 bisect.
Unchanged budget: main goes red on it as well as on parse.

Next to the Step Algebra question, counts runs. "On screen" means until the driver sees the question.

| Build | parse on screen (budget 100) | simplify on screen (5) | QuestionEngine drawn (5) | components (320) | Question first on screen (Chromebook) | Pop-up opens by itself |
| --- | --- | --- | --- | --- | --- | --- |
| main 870565b | 302 | 62 | 4 | 214 | ≈347 ms | ≈513 ms |
| played at idle (draft) | **92** | **5** | **6** | 307 (phone 295) | ≈101–133 ms | **≈720–860 ms** |
| played right after first paint | 302 | 62 | 5 | 256 (phone 246) | ≈100 ms | not timed |

Why no variant passes everything:
- **This question's example opens by itself on arrival** (Classwork, first question on its skill). Its
  replay is needed then.
- Main opens it in the same flush as the Step Algebra tool's own setup updates (`answerState`, the two
  undo controllers, `toolHints`, `toolDirections`): one render.
- Played at idle, those updates render first, on their own (3 renders), and the opening comes after.
  QuestionEngine is then drawn 6 times. **The pop-up appears about 200–350 ms later than today**, so
  "nothing else visible changes" does not hold.
- Played right after the first paint, the render count is back to 5. But the replay runs before the
  driver's readiness poll can (the main thread is busy), so the driver counts it on screen: 302 / 62.
- In this harness the auto-opened pop-up is closed about 35 ms after it opens by
  `tests/browser/teacherWorkflow/skipOpenedExample.mjs`, the journeys' stand-in student pressing
  "Skip to my question". That is the render after the opening, on main as well. It is not a product bug.

Measured but not delivered: on questions whose example does **not** open by itself, the draft builds
nothing extra on arrival. Opening "Try a similar one" then plays it in the press, so the pop-up opens
about one replay later (≈176 ms in node, more at 4× CPU), with no loading text. The driver has no such
question, so that was not measured in the browser.

What would let a fix pass without changing a budget number:
- a cheaper replay, which is inside the solver (`functions/shared/serverGrading`: a grading file); or
- accepting that the pop-up comes about 0.2–0.35 s later on Classwork first-on-skill Step Algebra
  questions, plus one exception for the extra render; or
- a different question in the driver, which changes what is measured.

All three are the owner's or the integrator's choice, not mine. No patch is cut.

## WORKED-EXAMPLE-LAZY: delivered (2026-12-20), as the integrator chose: (A) and (B)

**(A): a Step Algebra example is played when it is wanted.** QuestionEngine renders the example
unplayed (`examplePlayer.js` `playStepAlgebra: false`), which is there exactly where the played one is.
It is played in the render that needs it:
- **where it may open by itself:** on arrival, exactly as before, so the pop-up and the question still
  arrive together;
- **when the student opens it;**
- **once the question is closed;**
- **and from then on for that question.**

**(B): the replay works each answer out once.** The moves themselves were already played once:
`playedMoves`, a correction to my report of 2026-12-19, which said they were played twice. What
repeated was `isSolvedEquation` on the same equations and reading the sibling's equation twice. Both
are now kept, which takes one example from 210 parses to 190. The output is byte for byte the same over
922 examples.

**The driver.**
- The dead simplify counter now also counts `simplifyFirstMatch.mjs`'s run.
- A new step, `arrive-practice-tool`, comes after every existing step and is held to no budget. It is
  Next to a Step Algebra question in the Practice section (`rt-practice-tool`, "Solve 4x + 7 = 23.").
  On Practice the example is offered on request, as on every Step Algebra question a student meets
  except the first two on a skill in Classwork.
- Before it the student answers "Yes, I'm Back!" (the bell step had moved the clock on 55 minutes).
- No budget number and no existing step changed.

**Measured, main 870565b against the patch.** Counts are from counts runs, which slow the window, on
both devices with the same numbers. The long-task ranges below are from timing runs, 2–4 each.

| Step | main: parse / simplify on screen | fix: parse / simplify on screen | main: long task on Next (Chromebook / phone) | fix: long task on Next (Chromebook / phone) |
| --- | --- | --- | --- | --- |
| (i) arrive-practice-tool: example on request | 298 / 61 | **85 / 4** (within 100 / 5) | 227–227 ms / 200–275 ms | **107–153 ms / 95–157 ms** |
| (ii) next-to-tool: auto-open, Classwork, first on its skill | 302 / 62 | **282 / 48** (over 100 / 5: stays red) | 432–539 ms / 432–512 ms | 393–492 ms / 379–487 ms |

- What the long task on Next measures after the fix:
  - On (i) it is the question's own first render and its board: the board's own ~84 parses and the
    tool's setup.
  - On (ii) it is that plus the example's replay, which is still needed on arrival because the example
    opens over the question at once.
  - (B) takes about 20 parses and 14 simplifies off (ii). The rest of the replay is the engine's own
    moves (`applyBalancedOperation`, `getEquationAnalysis`), inside
    `functions/shared/algebra/algebraAstEngine.mjs`, which I did not touch.
- The one timing a student can feel go the other way: pressing "Try a similar one" on a question whose
  example was not played yet plays it in that press.
  - The pop-up with the example opens in **196–228 ms instead of 62–104 ms** (Chromebook and phone,
    timing runs).
  - Nothing else is shown meanwhile; there is no loading text.
  - Its content is identical: the same "Solve $5 x+3 = -32$ …" example, 5 slides, in both builds.

**CI job I propose (not wired; `.github` and `ciAreas` are yours).** A job in
`work-view-browser-matrix.yml`, beside `certify:performance:load`, with `browser: "true"` setup:

```
OUT_DIR=dist-harness/runtime npx vite build --config tests/browser/teacherWorkflow/vite.production.config.mjs
node scripts/serve-static-spa.mjs dist-harness/runtime 5303 &
for i in {1..60}; do curl -fsS http://127.0.0.1:5303/tests/browser/teacherWorkflow/index.html >/dev/null && break; sleep 1; done
PERF_ORIGIN=http://127.0.0.1:5303 PERF_DIST=dist-harness/runtime MODES=counts node tests/browser/teacherWorkflow/studentRuntimePerformance.mjs
```

It runs both devices, about 6 minutes here. Its deterministic budgets are QuestionEngine and component
renders per key, Submit and Next, the clock ticks, App's own renders, and the mathjs counts on Next to
Step Algebra. It is red today only on that last one, the auto-open step, until the owner decides what
that step should hold. Until then it could run as a non-required job, or with that one finding
reported, not failed. Either way, not by lowering the number.

Area lines for that workflow in `scripts/lib/ciAreas.mjs`:
- `tests/browser/teacherWorkflow/studentRuntimePerformance.mjs`
- `tests/browser/teacherWorkflow/studentRuntimeLesson.js`
- `tests/browser/teacherWorkflow/vite.production.config.mjs`
- `tests/browser/support/functionCallCounts.mjs`, `appRenderMeasures.mjs`, `sharedCodeCalls.mjs`,
  `cpuProfileNames.mjs`
- `src/QuestionEngine.jsx`, `src/StepByStepAlgebraCore.jsx`, `src/platform/supports/workedExample/**`
- `functions/shared/algebra/**`

**When #847 (LEDGER-HISTORY) and this patch meet.**
- If #847 lands first, this patch's change to `docs/plans/switch-ledger/src/QuestionEngine.jsx.json`
  conflicts: #847 deletes that file (its entries move to `on-main/`). The resolution is the file holding
  this patch's 7 entries alone.
- The other two record files are new.

## ANSWER-HISTORY-TEST-ISOLATION (2026-12-20)

**1. `tests/integration/studentAnswerHistoryReduction.test.mjs`.**
- **The problem.** `reduceEndedAnswerHistory` reaches every unreduced record of an ended school year
  in the collection. `test:challenge-finish` runs every file at once on one emulator.
- **Reproduced on plain main.** A throwaway file left one record as the capture file writes it
  (2026-27, two attempts, not reduced):
  - The clock test failed: `reduced` was 2, expected 1.
  - That other record was cut to its first attempt. The capture file asserts two attempts on its own
    record, so **it can fail from the other side too**.
- **The fix, tests only.** Every record this file writes carries a district no other file uses
  (`answer-history-reduction-test`). The clock test and the two no-school-year tests pass it as
  `walkDistrict`, the scoped job walk's own filter. The scheduled-job test runs as shipped, unscoped.
  On the real clock nothing has ended before 2027-05-22, so it reads and writes nothing.
- **The scheduled-job test (third commit).** It runs the real job, unscoped, on the real clock, so
  from 2027-05-22 it would have reduced every other file's 2026-27 records. It now runs under a year
  table of its own process whose one year, `2001-02`, no other file writes. The job reduces that
  year's record, which the test owns and now asserts on, and nothing else. Its assertions are
  unchanged. With the clock at 2027-06-01 it was red before and is green after, beside the capture
  file.
- **Assertions.** Every one is as it was; the counts are exact (`=== 1`, `unknown === 1`,
  `unknown === 2`).

**2. `tests/integration/myPathJourney/pathAnswerHistory.test.mjs`.**
- **The cause.** `MADE_UP` needs a digit, and a Firestore auto-id has none 2.96% of the time
  (measured). There are two session ids per run, so a run fails about 5.8% of the time.
- **Which ids the pattern masks.** In a real run it masks the code's own prefixed ids (`ev_…`, `qi_…`,
  `submission_…`, `pathlock_…`), and the run's Firestore auto-ids, which are its 2 session ids. Only
  the auto-ids can be digit-free.
- **The fix.** Each run collects the ids Firestore made up in it: the document ids of that shape that
  were not there after the seed, so a fixed id is never masked. It masks those exactly; the pattern
  stays for the prefixed ones.
- **No other test uses a digit rule.** `studentAnswerHistoryCapture.test.mjs` masks document ids by
  `AUTO_ID = /^[A-Za-z0-9]{20}$/`, without a digit, and masks no ids in values.

### "Try a similar one": playing at idle instead (measured, not added)

The question: would playing the example at idle, once the question has settled, give back the fast
pop-up without bringing back the parse count on arrival? I measured it as a scratch variant on the
recut, not kept: about 8 lines, `requestIdleCallback` one second after the question has rendered.
Two timing runs per device:

| | Recut | Idle variant |
| --- | --- | --- |
| "Try a similar one" until the example shows | 184–291 ms | **76–137 ms**, as fast as main |
| Parses on screen when arriving on the Practice question | 85 | 85, unchanged: the count is taken when the question is on screen |
| A long task after the question is on screen | none | **137–192 ms, starting 0.16–0.24 s after it is ready**, on every arrival on a Step Algebra question whose example is on request |

**Not added.** It does not "delay nothing". It puts back about two thirds of the work this patch took
off arrival, a fifth of a second after the question appears, which is when a student starts typing or
pressing a move. And it does so on every such question, while "Try a similar one" is pressed on few.
The driver would not see it in its window: the work lands just after the readiness check. That is why
I measured long tasks for 4 s after arrival here.

If the owner prefers the fast pop-up, the variant is ready to add. It would cost that block on every
arrival, and `arrive-practice-tool` should then report long tasks in the 4 s after arrival, not only
in its window.

## SOLVER-PARSE-MEMO (2026-12-20)

**Where the memo sits, and why there.** Playing one Step Algebra worked example made 190 parse calls
over 17 distinct texts, none with options. Every call came from
`functions/shared/algebra/algebraAstEngine.mjs`:

| Engine function | Parse calls |
| --- | --- |
| `presentationNode` | 47 |
| `simplifyExpression` | 43 |
| `evaluateAt` | 42 |
| `symbolsIn` | 13 |
| … | … |

`stepAlgebraEquationVerdict.mjs` only calls these engine functions, and the board's own parses go
through the same functions. So the memo sits at the engine's parse: one place that reaches the replay
and the board alike.

**Why not inside `safeMath.parse`.**
- It would reach every grader at once.
- The driver counts calls of `safeMath.parse`, so a memo inside it would save the work without
  changing what the driver counts. The engine's memo avoids the call itself.

**The purity proof (a).**
- **Same text, same tree.** `safeMath.parse(text)`, as the engine calls it, depends on the text alone:
  - no options;
  - the instance is made once with fixed configuration;
  - in `functions/` and `src/`, nothing calls `config()` or `createUnit()`, or replaces `parse.*`
    helpers;
  - an expression cannot name them (`REFUSED_EXPRESSION_SYMBOLS` includes `config` and `createUnit`);
  - mathjs's parser reads no clock or locale.
  - `safeMathInstance` is used by tests only, read-only.
- **No caller can change a kept tree.** The engine never hands one out: every caller gets
  `cloneDeep()`. A clone is identical to a fresh parse in every own property of every node
  (`algebraParseMemo.test.mjs`, over 15 lesson equations, 339 family equations and 400 fuzz
  equations, all their sides). A caller changing its copy, on a first read or a read again, changes
  nothing later.
- **The check still runs.** A copy handed out again goes through safeMath's refusals as a fresh read
  does (`checkParsedTree`), so every check runs as before. `stepAlgebraLongSide.test.mjs` caught the
  difference when it was skipped: the memo without it lowered walk counts unevenly and tipped that
  test's ratio past 2. With it, the counts equal main's exactly.
- **Bounded.** 512 texts at most; the least recently read goes first; none longer than 256
  characters (the sixth commit, below). Text and its parse, nothing of a student or district.

**(b) No verdict changes.**
- The survey: byte-identical, as in the row.
- The grader tests: 1166/1166 both ways.
- The differential test is in the patch and mutation-checked.

**(c) The driver, both devices, counts mode**

| | main (0d98233 + driver commits) | with the memo |
| --- | --- | --- |
| Next to the auto-open Step Algebra question: parse / simplify on screen | 302 / 62 | **32** / 62 |
| Next to the Practice Step Algebra question (example on request) | 298 / 61 | **30** / 61 |
| "after it" | parse 18 | parse 8 |

- **Parse is now within its budget of 100.** Simplify stays at 62 against 5, so the driver stays red
  on that one line only.
- **Time: no measurable change.** One parse costs about 3 µs in node, so the 270 parses saved on Next
  are a few milliseconds even at 4× CPU. Timing runs, 3 per device, median time from Next until the
  question is on screen:

  | Step | Device | main | memo |
  | --- | --- | --- | --- |
  | Auto-open | Chromebook | 743 ms | 559 ms |
  | Auto-open | phone | 625 ms | 847 ms |
  | Practice | Chromebook | 446 ms | 488 ms |
  | Practice | phone | 402 ms | 451 ms |

  The run-to-run spread is wider than any difference. The pop-up arrives in the same commit as the
  question in every run, main and memo alike. The wait on Next is in the simplifies and the rest of
  the replay, not the parsing.
- **What simplify would take.** Simplify stays at 62 because the engine simplifies the same texts
  again. One example: 57 calls to `simplifyExpression`, 17 distinct texts, mostly trivial (`6` 9
  times, `x` 8, `2 x` 7, `12` 7). Getting to 5 would take:
  1. a memo of `simplifyExpression`'s result by text, the same proof as here: 57 → 17;
  2. a short path that returns a lone number or variable unsimplified, which needs proof it
     simplifies to itself.

  Neither is done: the job was the parse.

**When the patches meet.** This patch and WORKED-EXAMPLE-LAZY both carry the three driver commits,
with the same changes and different commit ids. Whichever lands second should drop those three
(`git am --3way` sees them as already applied, or skip them).

## SOLVER-PARSE-MEMO: the wider proof (2026-12-20)

The integrator asked for (a)–(f) before the memo goes further. Everything below ran on the patch's
sixth commit, against main `0d98233` in a separate checkout.

**The sixth commit: a length cap, found while proving (c).** The bound of 512 counted trees, not
their size. safeMath reads texts of up to 4,000 characters. 512 kept trees of that length held
**70.4 MB** of heap, and a function instance has 512 MiB.
- Now a text longer than 256 characters is read afresh each time and never kept.
- The worst case kept is now **9.7 MB**: 512 texts of up to 256 characters.
- A new test holds the cap. It goes red when the cap is removed.
- The texts the engine sees in lessons, families and the driver are all far shorter, so those
  results do not change.

**(a) Every caller, and whether any can write to a kept tree.**
- **Inside the engine.** acorn finds 27 calls of `parse` in `algebraAstEngine.mjs`, in 20
  functions, plus the test-only `parseThroughEngine`. `parse` is never passed as a value or stored.
- **Outside the engine.** 46 modules import it (git-tracked `src/`, `functions/`, `scripts/`), client
  and server. One is the client's `export *` re-export, `src/algebraAstEngine.js`. None imports
  `parseThroughEngine`, `parsedTextsKept` or `forgetParsedTexts`; only the memo test does. The full
  list is in the scratch file `importers.tsv`, and will be pasted on request.
- **Why no caller can write to a kept tree.** A kept tree never leaves the memo: a first read and a
  read again both hand back `cloneDeep()`. Any caller may change or hold its own copy; nothing else
  shares it. Test 3 holds this, and is red when the kept tree is handed out on either path.
- **The freeze run.** A scratch copy deep-froze every kept tree (`Object.freeze` throughout, strict
  mode, so any write throws). With it:
  - the 936 grader-related test files ran 10,205 tests, 0 fail (2 skipped, as on main);
  - the survey's four files are byte-identical.
- **The clone's cost.** A parse costs 2.7–4.5 µs, a `cloneDeep` 0.6–1.3 µs, and a read-again hit
  (clone plus the safety check) 0.9–1.8 µs, on five sides from 6 to 19 characters. The gain is about
  2–3× per call and does not vanish.

**(b) The key.** The key is the exact text. Nothing else changes the result:
- Every one of the 28 calls passes exactly one argument (acorn, no spread). mathjs's parse takes
  options only as a second argument, and the wrapper takes one.
- The parse reads the instance's `config`, fixed when the instance is made. Nothing in `functions/`
  or `src/` calls `config(…)`; the tests read it only (`safeMath.test.mjs:79`). `config`,
  `createUnit` and `import` are refused names inside an expression.
- mathjs's parse reads no unit table, clock or locale: its dependencies are `numeric`, `config` and
  the node classes.
- Test 1 compares every property of the tree against a fresh parse over 754 equations. Keys coarser
  than the text (case-folded, spaces dropped, by length) each turn it red.

**(c) Bounded.**
- At most 512 texts, least recently read first out, none longer than 256 characters.
- Worst case 9.7 MB. After 19,488 more texts the heap was 0.5 MB lower, not higher. Typical
  45-character sides: 0.6 MB for all 512.
- A server instance cannot grow past this, however long it lives.

**(d) Verdicts.** Main against the sixth commit:

| Check | Result |
| --- | --- |
| Answer-checker survey: 980 questions, 22,853 answers | rows, findings, questions, counts byte-identical |
| Grader fuzz, nightly settings, seed 2026-12-20 | 145,383 cases, identical (timings aside) |
| Grader fuzz, nightly settings, seed 2026-11-16 | 145,333 cases, identical (timings aside) |
| Grading parity on real items | identical except `summary.ms` |
| Solver Race and the 46 other relation-verdict files | 588/588 both ways |
| 935 grader-related test files | 10,199 tests, 0 fail, both ways |
| `test:platform`, four shards | 5481 + 5297 + 5465 + 5323 pass, 0 fail |

**Found on main, not caused by the memo.** Seed 2026-12-20 finds one failure on main and the memo
alike: `typedFields`, Algebra 2 `mm_A2_7D_v2_synthetic-sign-error-full-repair`, field "Root 3 (second
greatest)", input `-0+\`. It is not looked into here.

**(e) Time.**
- **Client.** From the delivery: parse 302 → 32 on the auto-open step and 298 → 30 on Practice;
  time unchanged within the spread. The cap changes nothing there: every text is under 256
  characters.
- **Server.** One grading call is `gradePathResponse` on the 93 Solver Race answers (right and
  wrong). Same verdicts both ways. Three runs each, ms for all 93:

  | | main | memo | memo emptied before each call |
  | --- | --- | --- | --- |
  | First grading in a new process | 25.0 / 22.9 / 23.6 | 29.5 / 22.9 / 23.2 | — |
  | Warm, median of 30 rounds | 8.9 / 5.2 / 6.1 | 8.4 / 5.1 / 4.9 | 7.5 / 4.4 / 4.3 |

  About 55 µs a call either way. A server grading call is neither faster nor slower beyond the noise:
  it parses a few short texts, and a parse is 3 µs.

**(f) Nothing else changes.** The patch touches:
- `algebraAstEngine.mjs` (the memo and the cap) and `safeMath.mjs` (`checkParsedTree`, the existing
  refusals by a new name);
- the memo's test;
- the driver commits already delivered;
- the ledger records and notes.

No grader, `functions/shared/serverGrading` or `src/platform/grading` file is touched. The checks
above show no change in answers, verdicts or tests.
