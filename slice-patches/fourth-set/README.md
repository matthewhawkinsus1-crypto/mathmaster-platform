# The fourth set: set B, rows 21, 23 and 27, then set D

**The cut to land is in [`fourth-set-on-main`](../fourth-set-on-main/README.md). This one stays for whoever has read it.**

82 commits, one file each: `git am slice-patches/fourth-set/00*.patch` on the head of #1015, `1d0c8fcc1c88495a7b2b5031a8b34150ae78fa4a` (tree `8ef06aa10ad9`).

**End tree `1b5c06bf98b357fd32366fe046db5f6afef8f5aa`.** Ledger 0 over the whole in one step, lint 0. No test file is taken out and none has fewer tests. No rule and no index. Results of the runs are at the top of the lane's page, `docs/handoffs/lanes/polish-fixes-assignments-library.md`.

| Commits | What | Taken from |
| --- | --- | --- |
| 1 to 49 | set B (board row 41) | `../set-b-on-92c7fee/` 1 to 49, this lane; its README names each row |
| **50** | set B's last: CI runs the Learning Profile's phone check | this lane, **changed since audit one took set B**: the check now runs in the job `teacher-new-view`, not in `polish-screens`, which is near its 30 minutes. Agreed by the lead, 22:43 UTC. Three CI files, no product line |
| 51 to 58 | row 21, files 1 to 8 | `claude/lane-polish-fixes-teacher-data` at `125ce4401`, `slice-patches/fourth-set/` |
| **59** | row 21, file 9, NOT-ENOUGH-WORK-YET-WORDS | the same folder, `261b1811a9d3`, **new cut**: one more expectation moved, with its reason, in `assignmentAverageSecureAtMost.test.mjs`, and a line in its note. No source line changed. For audit three |
| 60, 61 | row 21, files 10 and 11 | the same folder. Its file 12, STUDENTS-INTRO-WORDS, is left out by the lead's word: row 21 does not name it |
| 62, 63 | row 23 | the same folder, 13 and 14 |
| 64, 65 | row 27, CASE-REVIEW-SUPPORT-LINE | `claude/lane-demo-evidence-screens`, `47bddc72e3cb` |
| 66 to 82 | row 44, set D: Gate Rider, its switch OFF | `claude/lane-build-gate-rider` at `77f8fe043ec3`, `slice-patches/set-d-third/`, its own cut for this place; land all 17 or none |

**What the joining changed:** ledger records only, in two commits: 25 (`workspaceAssignmentActions.js`) and 29 (`authoringFunctions.js`, `assignmentContentVersion.js`). Every other file is as its lane sent it.

**At release, functions before Hosting:**

| Functions | For | Order |
| --- | --- | --- |
| `loadStudentCaseEvidence` | 38 (row 18c) | before Hosting |
| `preflightTestCycleAssignment`, `preflightTestCycleCandidate`, `assignTestCycleSessions`, `attachTestCycleContract`, `runTestCycleBulkAction`, `publishAssignmentToClassrooms`, `publishAssignmentToClassroom` | 51 | before Hosting |
| `commitAssignmentContentUpgrade`, `commitTeacherQuestionRepair`, `createAssignmentContentVersion`, `previewAssignmentContentUpgrade`, `previewTeacherQuestionRepair` | 28, 29 | either order |
| `ingestStudentSubmissions` and the rest of `gradingFunctions.js` | 66 to 82 | none acts differently with the switch off |

**Before Gate Rider or Plane Space is switched on,** the case review needs the tool's name in `src/components/teacher/caseReview/questionKind.js`; its test goes red without it. Gate Rider's is in its held switch-on patch; Plane Space's is the first commit of `../assignments-library/AFTER-SET-B-THREE.patch`.

Some titles and notes say "HELD" or "for the owner's yes": they were written before the owner's answers of 25 December. **Still open with the owner:** N51 (3 bytes more on each Home's first load, from set B) and X6 (a pasted reply cannot mark an exit ticket; if no, commits 19 to 23 need a new cut).
