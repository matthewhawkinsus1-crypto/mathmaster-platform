# The fourth set: set B, rows 21, 23 and 27, then set D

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

## What ran on the end tree `a03ea60b50c3` (26 December)

| What | Asked | Passed | Red |
| --- | --- | --- | --- |
| Browser jobs as CI writes them, in the sealed rig | 27 jobs, 204 commands | 27 | 0 |
| Three browser suites, by hand in the same rig: `newStudentViewScreens.mjs` (no CI job runs it), `test:real-rules-browser:emulator`, `test:stored-copy-browser:emulator` | 3 | 3 (84, 25 and 25 checks) | 0 |
| The whole platform suite, on `25d7b23ae8eb` (one browser file different) | 24,924, 2 skipped | 24,921 | 1: `testsAffected.test.mjs`, "over past pull requests", red the same on bare main in this shortened clone |
| `tests/tools` | 2,201 | 2,201 | 0 |
| Emulator suites, on `25d7b23ae8eb` (the teacher data lane) | 43 suites, 2,108 tests | all | 0 |

**The 27 jobs:** `pass3-student-journeys` and `-2`, `polish-screens` and `-2`, `browser-teacher-a11y-sweep` 1 to 3, `pass3-live-challenge-shell`, `teacher-case-review`, `question-editor`, `app-urls`, `teacher-new-view`, `browser-accessibility-keyboard-and-names`, `browser-accessibility-math-tools-lab`, `-contrast`, `-contrast-dark`, `pass3-student-screens` and `-2`, `pass3-secure-screens`, `radical-workshop`, `response-formats`, `teacher`, `district-id`, `honors-ccmr`, `submit-and-finish`, `private-controls`, `restored-draft-focus`. A container restart cut `pass3-student-screens-2` off once, with no result; it was run again from the start and passed.

**Not run by this lane: 60 of the 87 browser jobs CI would run for this change.** They are: `accessibility-certification/browser-accessibility-contrast-and-targets`, `accessibility-certification/browser-accessibility-contrast-dark`, `accessibility-certification/browser-accessibility-new-teacher-view`, `accessibility-certification/browser-accessibility-ratchet`, `accessibility-certification/browser-focus-not-obscured`, `accessibility-certification/browser-keyboard-sweep/chromebook-1`, `accessibility-certification/browser-keyboard-sweep/chromebook-2`, `accessibility-certification/browser-keyboard-sweep/chromebook-3`, `accessibility-certification/browser-keyboard-sweep/phone-1`, `accessibility-certification/browser-keyboard-sweep/phone-2`, `accessibility-certification/browser-keyboard-sweep/phone-3`, `accessibility-certification/browser-large-text/1`, `accessibility-certification/browser-large-text/2`, `accessibility-certification/browser-large-text/3`, `accessibility-certification/browser-teacher-large-text/1`, `accessibility-certification/browser-teacher-large-text/2`, `accessibility-certification/browser-teacher-large-text/3`, `interactive-capability-certification/certify/capabilities`, `live-challenge-option-b/browser`, `path-tool-browser-contract/secured-tool-browser-contract`, `question-family-cases-browser/journeys`, `student-pass3-emulator-journeys/pass3-graph-feature-rush`, `student-pass3-emulator-journeys/pass3-graph-the-line`, `student-pass3-emulator-journeys/pass3-systems-rush-screens`, `student-pass3-emulator-journeys/pass3-test-cycle-lifecycle`, `student-pass3-emulator-journeys/pass3-test-cycle-rich-tools`, `student-runtime-browser-gates/radical-step-algebra/misses`, `student-runtime-browser-gates/radical-step-algebra/solves`, `student-runtime-browser-gates/radical-step-algebra/versions`, `student-runtime-browser-gates/student-runtime`, `student-runtime-browser-gates/student-runtime-2`, `student-runtime-browser-gates/student-runtime-3`, `student-runtime-browser-gates/student-runtime-4`, `student-teacher-journeys/accommodation-review`, `student-teacher-journeys/every-question-renders`, `student-teacher-journeys/radical-server-grading`, `student-teacher-journeys/step-algebra-operand`, `student-teacher-journeys/student`, `student-teacher-journeys/student-grade-journeys`, `student-teacher-journeys/student-replays`, `student-teacher-journeys/student-representations`, `student-teacher-journeys/student-teaching`, `student-teacher-journeys/teacher-drafts`, `student-teacher-journeys/teams-family-emails`, `systems-substitution-browser/substitution-browser`, `theme-certification/browser-readability`, `theme-certification/forced-colours-lab/desktop`, `theme-certification/forced-colours-lab/phone`, `theme-certification/forced-colours/desktop`, `theme-certification/forced-colours/phone`, `work-view-browser-matrix/work-view-matrix`, `work-view-browser-matrix/work-view-opener-cover`, `work-view-stage-4-certification/certify/android-landscape`, `work-view-stage-4-certification/certify/android-narrow`, `work-view-stage-4-certification/certify/chromebook`, `work-view-stage-4-certification/certify/iphone-landscape`, `work-view-stage-4-certification/certify/iphone-portrait`, `work-view-stage-4-certification/certify/laptop`, `work-view-stage-4-certification/certify/tablet-landscape`, `work-view-stage-4-certification/certify/tablet-portrait`.

**Audits:** each piece has its own (42: TAKE, 14:52 UTC; 59: CONFIRMED, 14:12 UTC). **The whole:** audit one, TAKE AS A WHOLE, 15:08 UTC: tree rebuilt, every file compared with its source, unit suite clean in a clone with full history, so the one red above is this clone's shortened history.
