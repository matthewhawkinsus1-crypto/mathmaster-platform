# Set B: screens and words (Q541)

One file per commit, in order. Apply all with `git am slice-patches/set-b-on-92c7fee/*.patch` on `92c7fee40ce24baabbc5dcf44386c213a37c425c` (tree `4332f4695177`), the integrator's second joined set, which holds main with #1013 and sets A, C and E. End tree `e52967820af13583e02e33bc00e4b135f94bfce6`, 50 commits.

| Commits | Row | Patch file it comes from | sha256 begins |
| --- | --- | --- | --- |
| 1 to 29 | 19 | `APPROVED-FOURTEEN-TOGETHER` | `1407cd49327b` |
| 30 | the lead, 19:01 | `new-view-keeps-shared-button-look-over-1013`, first-hour lane | `4ac2274ce442` |
| 31 | 20 | `walk-new-teacher-view/set-1/WHOLE-SET` | `f37751bd4462` |
| 32 to 35 | 18a | `SET-1-ROW-37-AND-EXPORT-BUTTON`, its lane's new cut for this base | `ff2571ef8708` |
| 36, 37 | 18b | `SET-1B-ACTION-CENTER-SENTENCE` | `f72d06e5f022` |
| 38, 39 | 18c | `CASE-REVIEW-WAITING-WORDS` | `1cc54879a805` |
| 40 | 7a | `LEARNING-PROFILE-FITS-A-PHONE` | `361d9b948e39` |
| 41 | 7b | `DOK-NUMBER-ON-ONE-LINE` | `33c8543595dd` |
| 42 to 49 | 8 | `ready-ec2d0ec5/` 01, 02, 03, 04, 05, 07, 08, 09 | `8f0e85e6a60a`, `ba2384362427`, `b56985893d5c`, `81375b6e1672`, `74e09b6e5537`, `48d8d8abd227`, `b198799a048a`, `714d5f27a9a7` |
| 50 | 7 | this lane: the workflow line for `tests/browser/learningProfileFitsPhone.mjs`, its line in `scripts/lib/ciAreas.mjs` and its row in `pass3BrowserDriversInCi.test.mjs`, on the integrator's go-ahead of 18:35 | |

**Against `slice-patches/set-b/` (the same 50 on the head of #1013): 47 commits apply unchanged.** Three needed one ledger record file joined, where sets A, C or E had recorded lines of the same file: 30 and 31 (`teacherNext.css`) and 43 (`RadicalWorkshop.jsx`). Every line of code, tests and notes is the same. Files both sides change: those two, `student-teacher-journeys.yml` and `scripts/lib/ciAreas.mjs`; git joined the last two by itself.

**What the joining changed:** nothing in code, tests or notes. Three ledger record files hold both sides' records: `functions/authoringFunctions.js` (commit 28 or 29), `src/AssignmentLibraryBase.jsx` (31), `src/components/teacher/StudentLearningProfileView.jsx` (40).

**At release:** no rule, no index. Server functions before Hosting: `loadStudentCaseEvidence` (18c). Also `commitAssignmentContentUpgrade`, `commitTeacherQuestionRepair`, `createAssignmentContentVersion`, `previewAssignmentContentUpgrade`, `previewTeacherQuestionRepair` (commits 28 and 29; either order with Hosting).

Some titles and notes say "HELD" or "for the owner's yes". They were written before the owner's answers of 25 December. The results are at the top of the lane's page, `docs/handoffs/lanes/polish-fixes-assignments-library.md`.
