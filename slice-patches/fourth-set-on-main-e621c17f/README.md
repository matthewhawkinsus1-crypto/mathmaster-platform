# The fourth set on main after pull request 1024 (`e621c17f0d0d`)

**Use this folder.** `../fourth-set-on-main-7205e19b/` and `../fourth-set-on-main/` are the same 82 on the two mains before it.

- **Base:** main `e621c17f0d0d38ef8997d5f501265dc174d9cd1d`, tree `ed3346ee1ea371a98f559f33bb116258a371afc4`.
- **End tree: `d7fe73f8391b5aa703cdc5b67e9bf726af3d6b74`** (01:20 UTC, 28 December; it was `f8036751259852319ee5890adbb3f68c416dd892` for ten minutes, before `0060` was mended). Ledger 0 in one step. 82 files, plain `git am` in file order.
- **`0060` (Set F, 10) differs in one test, `gradeExportReasonWords.test.mjs`.** Main's `b1f0f3d2eb` now gives a more exact reason first for a unit left blank after a Recovery, so the line the test looks for reads `reason: noGradeReasonFor({ student }) || 'No finalized canonical grade'`. The test holds that whole line. Checked red three ways: the stored words changed, main's reason taken out, the plain words taken out.
- **No code clash, and no other code, test or note line differs from the older folder.** The lines of three ledger records differ, because main has a record there now too; every record of both sides is kept:

| File | Record |
| --- | --- |
| `0039` | `src/components/teacher/caseReview/CaseGradesTab.jsx.json`, `src/platform/caseReview/completionAnalysis.js.json` |
| `0052` | `src/app/teacher/teacherKit.js.json` |

- **Joined, with the same lines at a new place:** `studentCaseReview.js.json` in `0039`, `narrativeFacts.js.json` in `0057`.
- **Files both main and the set changed (15), read side by side, no two changes at one place:** five more of the case review and the teacher kit (`teacherKit.js`, `CaseGradesTab.jsx`, `completionAnalysis.js`, `narrativeFacts.js`, `studentCaseReview.js`), `functions/authoringFunctions.js`, the six ledger records of those files, `tests/integration/testCycleRichToolCertification.test.mjs`, `tests/platform/helpers/wrappedFunctionsHarness.mjs` and `docs/plans/2026-12-11-what-changes-with-every-switch-off.md`.
- **Not touched by the set:** `functions/shared/districtTenancy.mjs`, `functions/accountsFunctions.js`, `firestore.rules`, the indexes, `src/platform/district/`.
- **New callables, triggers, server writes, browser writes, role-wide browser lists: none,** as in the older folder. Commit 28 still adds `dol.enabled`, `dol.questionIndex` and `exitTicketTimingTurnedOff` to the update `commitAssignmentContentUpgrade` already makes.

## What ran on this tree

Unit suite 25,152 tests, 1 red that bare main also shows in a shortened clone (`testsAffected`); `tests/tools` 2,201 of 2,201; lint 0; first load against main: sign-in 0, student Home 4 bytes smaller, teacher Home 1,878 smaller. Browser jobs: 8 of 8, 120 steps, no red; `pass3-student-screens-2` took 41 min 23 s in this lane's rig, over CI's 35. Emulator suites, run by the teacher data lane: 43 of 43. Full results are at the top of `docs/handoffs/lanes/polish-fixes-assignments-library.md`.

## From the older folder's README: sources, release order, what changed

The base, end tree and dates in this part are the older folder's.

82 commits, one file each: `git am slice-patches/fourth-set-on-main/00*.patch` on **main** `f92c3c2183ee5547309746815f2a1fe81f87eb3c` (tree `ad62c9cc72ec`), which holds #1015, #1016 and #1017.

**End tree `a03ea60b50c375b462d625d2dcf92d77ac0adfd1`.** Ledger 0 over the whole in one step, lint 0. No test file is taken out and none has fewer tests. No rule and no index. Results of the runs are at the top of the lane's page, `docs/handoffs/lanes/polish-fixes-assignments-library.md`.

| Commits | What | Taken from |
| --- | --- | --- |
| 1 to 49 | set B (board row 41) | `../set-b-on-92c7fee/` 1 to 49, this lane; its README names each row |
| **42**, inside set B | row 24, 01-ROW-24-YOUR-ANSWER | `claude/lane-polish-student-screens` at `ef41fd2af8c5`, `92c28f7d57e4`, **new cut**: one line of a browser check, `assignmentChromeJourneys.mjs`, now looks for the heading the patch writes, with its reason. No source line changed. With that line put back the end tree is `25d7b23ae8eb`. For its audit |
| **50** | set B's last: CI runs the Learning Profile's phone check | this lane, **changed since audit one took set B**: the check now runs in the job `teacher-new-view`, not in `polish-screens`, which is near its 30 minutes. Agreed by the lead, 22:43 UTC. Three CI files, no product line |
| 51 to 58 | row 21, files 1 to 8 | `claude/lane-polish-fixes-teacher-data` at `125ce4401`, `slice-patches/fourth-set/` |
| **59** | row 21, file 9, NOT-ENOUGH-WORK-YET-WORDS | the same folder, `261b1811a9d3`, **new cut**: one more expectation moved, with its reason, in `assignmentAverageSecureAtMost.test.mjs`, and a line in its note. No source line changed. For audit three |
| 60, 61 | row 21, files 10 and 11 | the same folder. Its file 12, STUDENTS-INTRO-WORDS, is left out by the lead's word: row 21 does not name it |
| 62, 63 | row 23 | the same folder, 13 and 14 |
| 64, 65 | row 27, CASE-REVIEW-SUPPORT-LINE | `claude/lane-demo-evidence-screens`, `47bddc72e3cb` |
| 66 to 82 | row 44, set D: Gate Rider, its switch OFF | `claude/lane-build-gate-rider` at `77f8fe043ec3`, `slice-patches/set-d-third/`, its own cut for this place; land all 17 or none |

**Against `../fourth-set/` (the same 82 on #1015's first head): 78 files are the same but for line positions. Three differ, none in a line of code, tests or notes (and 42, below):** 25, one ledger record joined (`workspaceAssignmentActions.js`); 63 (`newStudentViewScreens.mjs`) and 69 (`ciAreas.mjs`, `student-runtime-browser-gates.yml`), which git joined by itself. Nothing in the 82 is on main already.

**`workspaceAssignmentActions.js`, for the integrator:** no clash. Main's new lines there are the Warm-Up's minutes and the teaching settings switch; commit 24 adds a notice of its own when an exit ticket comes back with its timing off. No line meets.

**What the joining changed in all:** ledger records, in commits 25 and 29 (`authoringFunctions.js`, `assignmentContentVersion.js`). Every other file is as its lane sent it.

**At release, functions before Hosting:**

| Functions | For | Order |
| --- | --- | --- |
| `loadStudentCaseEvidence` | 38 (row 18c) | before Hosting |
| `preflightTestCycleAssignment`, `preflightTestCycleCandidate`, `assignTestCycleSessions`, `attachTestCycleContract`, `runTestCycleBulkAction`, `publishAssignmentToClassrooms`, `publishAssignmentToClassroom` | 51 | before Hosting |
| `commitAssignmentContentUpgrade`, `commitTeacherQuestionRepair`, `createAssignmentContentVersion`, `previewAssignmentContentUpgrade`, `previewTeacherQuestionRepair` | 28, 29 | either order |
| `ingestStudentSubmissions` and the rest of `gradingFunctions.js` | 66 to 82 | none acts differently with the switch off |

**Before Gate Rider or Plane Space is switched on,** the case review needs the tool's name in `src/components/teacher/caseReview/questionKind.js`; its test goes red without it. Gate Rider's is in its held switch-on patch; Plane Space's is the first commit of `../assignments-library/AFTER-THE-FOURTH-SET-THREE.patch`.

Some titles and notes say "HELD" or "for the owner's yes": they were written before the owner's answers of 25 December. **First load against main:** sign-in 0, student Home 5 bytes smaller, teacher Home 1,884 bytes smaller, so N51 (3 bytes more from set B alone) falls away. **Still open with the owner:** X6 (a pasted reply cannot mark an exit ticket; if no, commits 19 to 23 need a new cut).
