# #960 and #962 joined with main, after #964, #925, #926, #958 and #954

Both are cut on the main those five leave: tree `5484d6cba793`. #954's join was cut again (`JOIN-954-ON-958.patch`, `cddf6727bb34`) to repair one test; before that the tree was `29a1c4f6fc05`, which this folder is named after. The three diffs here are the same files and apply unchanged. **Wait for all five.** If main holds anything else by then, except #934, #960 or #962, the trees below no longer apply.

| Pull request | Head | Diff | sha256 | Tree |
| --- | --- | --- | --- | --- |
| #960 | `919f2fc9c4a0` | `JOIN-PR960.diff` | `a32f4e38b125725f8be0d6ada525cf74166b4c58149055870326c4445fa11bca` | `4696e40c73dbacaa6cf2bd8f2a10644723a5b0ef` |
| #962 | `d4cfb8e93233` | `JOIN-PR962.diff` | `83e9206ef19fafd49c9bb0f6f523812354e61b0e16fbdfd281166619038ef2f0` | `f4dd31598d3238ea2edaaf6d38ece7875ae946a3` |

For each: on the head, `git merge --no-commit --no-ff <main>`; `git checkout --theirs` the files below and `git add` them; `git apply --index` the diff; the tree must match.

**#960**, three ledger records under `docs/plans/switch-ledger/src/`: `app/teacher/workspaceAssignmentActions.js.json`, `components/teacher/LessonPreflightModal.jsx.json`, `platform/assessment/secureExamNavigationModel.js.json`.

**#962**, four ledger records under the same folder: `QuestionEngine.jsx.json`, `app/teacher/TeacherWorkspace.jsx.json`, `app/teacher/workspaceAssignmentActions.js.json`, `components/student/SectionRecoveryRunner.jsx.json`. And two files where the two sides added lines at the same place, and both are kept:

- `src/components/student/SectionRecoveryRunner.jsx`: #962's `scratchpads` and #954's `submitLabel`, two settings of the same question.
- `tests/platform/pass3BrowserDriversInCi.test.mjs`: #962's scratchpad check and main's calculator keypad check.

## Order

#934, #960 and #962 each need one join, whatever the order. Joined on this same main, the three merge with each other without a conflict in any pair, and all three together, with the ledger at 0. So they can land in any order with no second join, as merge commits. Merging the second and third changes only the tree. #934's patch is the polish fixes lane's; its join was made here to test the order, and is in this folder so that it can be checked: head `c5638be74da1`, `JOIN-PR934.diff`, sha256 `643b880fec7b492ce6c1e5e4539f1306f29c37e357c037aca33415fbff6cde90`, tree `022434f4d97e02b6d910fe2f91c57af38b2d3a43`. Same recipe; the files are `.github/workflows/student-teacher-journeys.yml` and `tests/platform/pass3BrowserDriversInCi.test.mjs` (both sides' steps and lines kept) and the ledger's `src/app/student/assignmentWorkspaceView.jsx.json`. The tree with all three is `43c7d5b23dbb`, and with row 405 on top `94cf1346fc16`.

## Checks

Made on the trees over `29a1c4f6fc05`, unless they say otherwise. The new trees differ from those in the one test file #954's join repairs. On the new trees: ledger 0 on each, on all three, and with row 405; that test file, the CI list test and row 405's tests pass, 44 of 44.

- Audit eleven: all three joins confirmed, trees rebuilt. Merged together in three orders: no conflict, `6ef1fced69ab` each time. #934's still needs the polish fixes lane's agreement before it is used (the integrator).
- Related tests on all three together (332 files): 3653 pass, 0 fail.
- Ledger 0 on each, and on all three together. Lint 0.
- Outside the ledger, every line each pull request adds or removes is the same as before the join. Its ledger entries are the same too.
- The workflow file, parsed: no job and no step of either side is lost.
- First load with all three: student Home 707,535 (2,092 left), teacher Home 822,563 (6,113 left).
- On all three together: row 494's browser check and the exit ticket timing check pass, Recovery included.

## #963

#963 (head `1a341c68e7ba`, tests only, which holds the phone-round fix) shares no file with these three or with row 405. Best after row 405: no tree above changes, and the end tree is `ae9a56032f30`. Before any of them, the diffs still apply but every tree changes.
