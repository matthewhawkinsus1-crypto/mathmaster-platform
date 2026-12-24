# #955, #960, #962 (and #961) joined with main `df50a21a8`

Main: `df50a21a8c9c63e1d60e53d56339f216e6e459f3`, tree `1219022437d207805610eaa78e33c4acf79bf1bd`.

| Pull request | Head | Diff | sha256 | Tree after the join |
| --- | --- | --- | --- | --- |
| #955 | `d432ab6b99cd` | `JOIN-PR955.diff` | `a303b4b4bc95bc06146cd65596629cab5ced73c68494e0530a51985a3ca70900` | `50e2f0d5c218581c123b87ade4d707f1de723c8d` |
| #960 | `919f2fc9c4a0` | `JOIN-PR960.diff` | `ff52946792c4587b89f25fe63a51dd9ea7b64f900e766216cfe4519512f87a28` | `81ea12d66ba41abddadd2b49312bc84cb2f39509` |
| #962 | `d4cfb8e93233` | `JOIN-PR962.diff` | `1ecda13d83baefe3309081c05e1a607c6e6860c52b5b01eefd77d56ca71c397c` | `182d72a36743ae04e35483fa012f366c3370d46a` |
| #961 | `4c11fdb5d137` | `JOIN-PR961.diff` | `793a3733613039842cc5a5356caf7e5780d815e387f5ecff350bce79ec9d9119` | `94f17f0fb2f94068c271d28b2a83b718ecfac1be` |

## Steps, for each

1. On the head: `git merge --no-commit --no-ff df50a21a8`.
2. For each file git names as a conflict: `git checkout --theirs <file>`, then `git add <file>`.
3. `git apply --index` the diff. `git write-tree` must give the tree above.

## What conflicts

Only places where both sides added lines. Both sides are kept, every time.

- **#955:** one ledger record, `app/student/assignmentWorkspaceView.jsx.json`.
- **#960:** two, `app/teacher/workspaceAssignmentActions.js.json` and `components/teacher/LessonPreflightModal.jsx.json`.
- **#962:** three, `QuestionEngine.jsx.json`, `app/teacher/TeacherWorkspace.jsx.json` and `app/teacher/workspaceAssignmentActions.js.json`; and the list in `tests/platform/pass3BrowserDriversInCi.test.mjs`.
- **#961:** one, `components/question/RichQuestionRuntime.jsx.json`. This pull request is the Grab the Graph lane's, not this one's. The join is offered.

## Order

Any. Once each is joined to this main, they merge one after another with no further conflict. Tried in two orders for #955, #960 and #962 (tree `9383d3fe02d7bdd01a8165237dfa9fd1cb2d3117` both times) and in three orders with #961 (`f5d57baeaadf8eaf52680a224f8ced8fd84b2de0` each time).

## Checks

- Ledger 0 on each join, and on the three together.
- Outside the ledger, each pull request adds and removes the same lines as before its join.
- First load with the three, downloaded: student Home 707,184 (2,443 left), teacher Home 822,202 (6,474 left).
- Audit eleven: all four joins and the seven recuts below them confirmed, trees rebuilt, no ledger record of either side lost. Each still waits on its full suite. Row 459 has been sent to it.
- Full platform suite on the three together, `9383d3fe02d7`: clean. Numbers at the end.

## This lane's other patches, on top of the three

In this order. Each applies on the one above it.

| Patch | sha256 | Tree |
| --- | --- | --- |
| `ROW-405-timing-off-stays-open.patch` | `ecfbc0f61a60` | `f8966028a450` |
| `STANDARDS-TEXT-AFTER-FIRST-PAINT.patch` | `1108b6243836` | `a043e69c6f3a` |
| `ROW-236-233-connection-words.patch` | `641d3732f7ed` | `d3620397c7cd` |
| `ROW-480-college-and-career-search.patch` | `423a90628d06` | `475cbe368ab9` |
| `QUESTION-BENCH-LESSONS.patch` | `1f6d5ddff440` | `b388bb251ddf` |
| `EXAM-SKILL-CARDS-FIT.patch` | `3bcfaccea165` | `8c389b0c27b5` |
| `YOUR-SCHOOL-FIRST-SLICE.patch` | `e98172c08aa8` | `8acaf4d3a547` |
| `ROW-459-morning-after-a-lesson.patch` (waits for the owner's yes) | `c11f62e07a88` | `74b56d01578f` |

On the "Your school" tree: every ledger 0, lint 0, 507 related tests pass. The Question bench walk, the "Your school" walk, the College and Career check and row 494's scratchpad check pass. With "Your school" off, the build is byte for byte the one before it.

## Result, 24 December 07:58 UTC

- **Full platform suite on `9383d3fe02d7` (#955, #960 and #962 together):** 22,914 tests, 22,912 pass, 0 fail, 2 skipped. This replaces any line above that says it : done, see the result at the end.
- **Drivers:** all seven pass. secureResults (386), secureExamNavigation (661) and honorsCcmrJourneys were rerun in a copy with its own `node_modules`.
- **The joins are on the pull requests.** The heads in the table are the ones before the join. The heads now are #955 `8909d185fdb6`, #960 `a62ff0553c1a`, #962 `82f8ed19f3b1` and #961 `ec3dded0d59d`. Each has main `df50a21a8` in it and the tree expected above, and the first three together still make `9383d3fe02d7`. #961 was not in the suite.
