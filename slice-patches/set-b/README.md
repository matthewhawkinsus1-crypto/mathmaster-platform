# Set B: screens and words (Q541)

One file per commit, in order. Apply all with `git am slice-patches/set-b/*.patch` on the head of #1013, `3ddc815015ae15e78e2d525cc786ba8148faa0cb` (tree `5093e2820604`). End tree `25a2b014ac67ef4a4a60b93b9a92328be65e5e71`, 49 commits.

| Commits | Row | Patch file it comes from | sha256 begins |
| --- | --- | --- | --- |
| 1 to 29 | 19 | `APPROVED-FOURTEEN-TOGETHER` | `1407cd49327b` |
| 30 | 20 | `walk-new-teacher-view/set-1/WHOLE-SET` | `f37751bd4462` |
| 31 to 34 | 18a | `SET-1-ROW-37-AND-EXPORT-BUTTON`, its lane's new cut for this base | `ff2571ef8708` |
| 35, 36 | 18b | `SET-1B-ACTION-CENTER-SENTENCE` | `f72d06e5f022` |
| 37, 38 | 18c | `CASE-REVIEW-WAITING-WORDS` | `1cc54879a805` |
| 39 | 7a | `LEARNING-PROFILE-FITS-A-PHONE` | `361d9b948e39` |
| 40 | 7b | `DOK-NUMBER-ON-ONE-LINE` | `33c8543595dd` |
| 41 to 48 | 8 | `ready-ec2d0ec5/` 01, 02, 03, 04, 05, 07, 08, 09 | `8f0e85e6a60a`, `ba2384362427`, `b56985893d5c`, `81375b6e1672`, `74e09b6e5537`, `48d8d8abd227`, `b198799a048a`, `714d5f27a9a7` |
| 49 | 7 | this lane: the workflow line for `tests/browser/learningProfileFitsPhone.mjs`, its line in `scripts/lib/ciAreas.mjs` and its row in `pass3BrowserDriversInCi.test.mjs`, on the integrator's go-ahead of 18:35 | |

**What the joining changed:** nothing in code, tests or notes. Three ledger record files hold both sides' records: `functions/authoringFunctions.js` (commit 28 or 29), `src/AssignmentLibraryBase.jsx` (30), `src/components/teacher/StudentLearningProfileView.jsx` (39).

**At release:** no rule, no index. Server functions before Hosting: `loadStudentCaseEvidence` (18c). Also `commitAssignmentContentUpgrade`, `commitTeacherQuestionRepair`, `createAssignmentContentVersion`, `previewAssignmentContentUpgrade`, `previewTeacherQuestionRepair` (commits 28 and 29; either order with Hosting).

Some titles and notes say "HELD" or "for the owner's yes". They were written before his answers of 25 December. The results are at the top of the lane's page, `docs/handoffs/lanes/polish-fixes-assignments-library.md`.
