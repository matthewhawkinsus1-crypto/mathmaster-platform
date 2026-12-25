# The fourth set: set B, rows 21, 23 and 27, then set D

**NOT FINISHED: set D is not in yet.** One file per commit, in order: `git am slice-patches/fourth-set/*.patch` on the head of #1015, `1d0c8fcc1c88495a7b2b5031a8b34150ae78fa4a` (tree `8ef06aa10ad9`).

| Commits | What | Taken from |
| --- | --- | --- |
| 1 to 49 | set B | `slice-patches/set-b-on-92c7fee/` 1 to 49, this lane; its README names each row |
| 50 | set B's last: CI runs the Learning Profile's phone check | this lane, new here: the check runs in the job `teacher-new-view`, not in `polish-screens`, which is near its 30 minutes |
| 51 to 61 | row 21, teacher data, its eleven patches | `claude/lane-polish-fixes-teacher-data`, `slice-patches/set-f-after-set-b/` 1 to 11; its file 12, STUDENTS-INTRO-WORDS, is left out by the lead's word: row 21 does not name it |
| 62, 63 | row 23, two from the student screens lane | the same folder, 13 and 14 |
| 64, 65 | row 27, CASE-REVIEW-SUPPORT-LINE | `claude/lane-demo-evidence-screens`, `47bddc72e3cb` |
| to come | row 44, set D, Gate Rider with its switch off | `claude/lane-build-gate-rider`, its own new cut |

**Tree after commit 65: `4c94f3fe4252ce338c3aac5a908c4a194c0b1060`,** ledger 0 in one step, lint 0. Only ledger records were joined, in two commits: 25 (`workspaceAssignmentActions.js`) and 29 (`authoringFunctions.js`, `assignmentContentVersion.js`). No line of code, tests or notes of another lane is changed.
