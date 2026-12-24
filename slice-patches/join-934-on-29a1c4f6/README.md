# #934 joined with main after #964, #925, #926, #958 and #954

**The base has changed twice.** On 23 December the tool-sample lane cut #954's join again (21:30 UTC), and then gave #954 a new head, `d7198e8d83ab` (22:33 UTC). So that main is now tree `6d49b3ce52b6`, not `29a1c4f6fc05` as this folder's name says. Only tests differ, three files. The diff here is the same file throughout, and only the tree it gives is new.

Head `c5638be74da1`, merged with the main those leave: tree `015254d46c122d924c73c995181caf862b8abde9` (it was `6d49b3ce52b6` until the Honors checks repair went onto #954). **Wait for all of them.** If main holds anything else by then, except #960 or #962, the tree below no longer applies.

`JOIN-PR934.diff`, sha256 `2137e6bf7a98b3d163948650d0ad3458bb0ae5d82d1f98f8f05a60d8af7ca21f`.

1. On #934's head, `git merge --no-commit --no-ff <main>`. Git stops at three files:
   - `.github/workflows/student-teacher-journeys.yml`
   - `tests/platform/pass3BrowserDriversInCi.test.mjs`
   - `docs/plans/switch-ledger/src/app/student/assignmentWorkspaceView.jsx.json`
2. Take main's side of the three (`git checkout --theirs`), and `git add` them.
3. `git apply --index JOIN-PR934.diff`. It adds back #934's own step, test entry and ledger record. It removes nothing.
4. The tree must be `51b653a7bdd7f6767158ec2b651b1c94a3a0a546`. (Before, on base `5484d6cba793`, it was `022434f4d97e`; on base `29a1c4f6fc05` it was `e1af7acde8bd`, and the student view screens lane got that same tree on its own.)

Commit it as a merge, not a squash.

## Checks

| Check | Result |
| --- | --- |
| The base, rebuilt here from the other lanes' recipes | `74a92766b67d`, `272a602a8726`, `6d49b3ce52b6`, as they say |
| The steps above, tried from the start | Same tree |
| Lines #934 adds and removes | All the same as before the join, ledger records included |
| Workflows | All 20 parse. `student-teacher-journeys.yml`: 25 jobs, none lost; 167 steps on main, 168 after, the new one is #934's |
| Switch ledger against that main, lint | Exit 0, exit 0 |
| Platform tests: the ledger, the browser check list, and every test that names the two changed program files | 713 of 713, with the two tests that changed |
| `questionOpensInPlace` in GitHub's fonts | Exit 0. With that main's program files it fails, as it should |
| `classroomStepsJourneys`, the step beside it | Exit 0 |
| First load against that main, as written and as downloaded | Sign-in 0 / 0, student Home +187 / +54, teacher Home +187 / +46 |

The browser checks and first-load numbers were taken on the first base, which has the same program files. The full platform suite on the tree before this one, `022434f4d97e`: see the last line here. Not run here: the emulator suites.

Audit eleven: **confirmed** on all three bases, by these steps, same trees. It did not run the related tests, the browser check or a full suite.

**Full platform suite** on `022434f4d97e`: 22,679 run, 22,677 pass, 0 fail, 2 skipped. The tree to land, `8f3e76bedf2d`, differs from it only in two test files of #954; the platform test among them passes there.
