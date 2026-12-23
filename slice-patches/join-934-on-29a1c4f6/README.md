# #934 joined with main after #964, #925, #926, #958 and #954

Head `c5638be74da1`, merged with the main those leave: tree `29a1c4f6fc05`. **Wait for all of them.** If main holds anything else by then, except #960 or #962, the tree below no longer applies.

`JOIN-PR934.diff`, sha256 `2137e6bf7a98b3d163948650d0ad3458bb0ae5d82d1f98f8f05a60d8af7ca21f`.

1. On #934's head, `git merge --no-commit --no-ff <main>`. Git stops at three files:
   - `.github/workflows/student-teacher-journeys.yml`
   - `tests/platform/pass3BrowserDriversInCi.test.mjs`
   - `docs/plans/switch-ledger/src/app/student/assignmentWorkspaceView.jsx.json`
2. Take main's side of the three (`git checkout --theirs`), and `git add` them.
3. `git apply --index JOIN-PR934.diff`. It adds back #934's own step, test entry and ledger record. It removes nothing.
4. The tree must be `e1af7acde8bda66bc53c3d0d9b94d44d1750d71f`. The student view screens lane got the same tree on its own.

Commit it as a merge, not a squash.

## Checks

| Check | Result |
| --- | --- |
| The base, rebuilt here from the other lanes' recipes | `74a92766b67d`, `272a602a8726`, `29a1c4f6fc05`, as they say |
| The steps above, tried from the start | Same tree |
| Lines #934 adds and removes | All the same as before the join, ledger records included |
| Workflows | All 20 parse. `student-teacher-journeys.yml`: 25 jobs, none lost; 167 steps on main, 168 after, the new one is #934's |
| Switch ledger against that main, lint | Exit 0, exit 0 |
| Platform tests: the ledger, the browser check list, and every test that names the two changed program files | 686 of 686 |
| `questionOpensInPlace` in GitHub's fonts | Exit 0. With that main's program files it fails, as it should |
| `classroomStepsJourneys`, the step beside it | Exit 0 |
| First load against that main, as written and as downloaded | Sign-in 0 / 0, student Home +187 / +54, teacher Home +187 / +46 |

Not run here: the full platform suite on this tree, and the emulator suites.

Audit eleven: **confirmed**, by these steps, same tree. It did not run the related tests, the browser check or a full suite.
