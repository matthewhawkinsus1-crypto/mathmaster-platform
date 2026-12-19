# Lane: integrator housekeeping

Brief from the integrator lead. Branch `claude/lane-integrator-housekeeping`, cut at
origin/main `fb879ab`. No pull request, merge or deploy from this lane.

## Plan

1. LEDGER-HISTORY: move the ON THE BASE switch-ledger entries of merged pull requests
   into `docs/plans/switch-ledger/on-main/pr<N>.json` with hashes; patch for main.
2. ROSTER-CREATE-TRACE: read-only report on browser writers of `grades/{studentId}`
   (`docs/plans/2026-12-19-roster-create-trace.md`); nothing for main.
3. PERF-DRIVER: diagnose `tests/browser/studentRuntimePerformance.mjs` at its hint step;
   a test-only patch only if the driver is stale.

## Status

| Job | State | Deliverable |
| --- | --- | --- |
| 1 LEDGER-HISTORY | done, patch for main | `slice-patches/LEDGER-HISTORY.patch` |
| 2 ROSTER-CREATE-TRACE | done, report only | `docs/plans/2026-12-19-roster-create-trace.md` |
| 3 PERF-DRIVER | started | — |

## Patches

| Patch | Base (origin/main) | Commit | Tree | sha256 of the patch | What ran |
| --- | --- | --- | --- | --- | --- |
| `slice-patches/LEDGER-HISTORY.patch` | `fb879ab893bfe871c5006405d9b5b05aeb579481` | `a0aa66af6d63d8c39193a247787f6a20966587ff` | `a59b5ca888bf3ac1ad1796b0497957acd32d943c` | `820d7f8a249ce6c9bbf82005d1e08b0c02914271315d0f0ede85bb70ddd0583d` | `npm run ledger:switches` exit 0, 0 ON THE BASE (578 before); `switchLedger.test.mjs` 14/14, red (1 fail, "pr843.json was changed") with one moved entry's box changed c→e; `npm run test:platform` 21556 pass, 0 fail, 3 skipped; `git apply --check` + `git am` on origin/main gives the same tree |

## Job 1, LEDGER-HISTORY

Main's ledger at `fb879ab` listed **578** entries ON THE BASE, not only #835, #842 and #843:
the records of **36** merged pull requests (#786 to #843) had never been moved. All 578 are moved,
one file per pull request, `docs/plans/switch-ledger/on-main/pr<N>.json`, with 36 hashes added to
`ON_MAIN_SHA256`. Every live record file is then empty and is removed (as `be139de` did on 2026-12-15).
The patch touches only `docs/plans/switch-ledger/**` and that test's hash list. pr777, pr778, pr784
and pr785 are unchanged.

How each entry was assigned, without guessing. For each live record file, the script walks main's
first-parent history from newest to oldest. Each entry is filed under the merge that last introduced
its exact line: the line is in the merge, not in the merge's first parent, with trailing commas removed
as `splitAtBase` removes them. A second check found every one of the 578 lines in that pull request's
head (the merge's second parent). None came from a commit that was not a pull request merge. Counts:
#786 7, #787 2, #788 30, #789 82, #791 23, #792 44, #795 5, #798 4, #799 3, #805 45, #806 9, #807 11,
#808 13, #810 4, #812 6, #814 1, #816 6, #818 1, #819 32, #821 54, #822 7, #823 18, #824 13, #825 3,
#826 8, #827 5, #828 14, #829 15, #831 2, #832 22, #833 3, #835 16, #837 4, #839 7, #842 17, #843 42.
(#790 and #815 have no live entries. #815's entries were pruned by #825, and five of #821's by #832.
Entries pruned on main are not kept, and each file's `about` says so.)

Owed / for the integrator:
- The ledger document (`docs/plans/2026-12-11-what-changes-with-every-switch-off.md`) has a short
  history paragraph per merged pull request (as `be139de` added for #784 and #785). This patch adds
  none, because the brief limits the diff to `docs/plans/switch-ledger/**`. Say if you want that
  paragraph written as a separate documents-only patch.

## Job 2, ROSTER-CREATE-TRACE

Conclusion **(a)**: no browser path creates `grades/{studentId}`. The six browser writers of the row
(one by a student, five by teachers) are all `update`s, and an update fails when the row is missing.
At sign-in, a student whose row is missing is refused, and nothing is written. The Chrome extensions
have no Firebase SDK; they go through bridges in `src/` to callables. Only the server creates the row
(`createStudentAccount`). So `allow create: if false` would break nothing in the app or the extensions.
Rules tests that assert a client create succeeds would have to change; they are not checked case by case.

Corrections and side findings, all in the report:
- `rosterCreateNamesOnlyItsCreator` is only in `firestore.rules.district-draft`. Deployed rules allow
  any `teacher()` to create a row.
- The server's `linkClassroomRosterBatch` (`functions/classroomFunctions.js:1030`) uses `set` with merge on
  old students and does not check they still exist. It can write a stub row for a deleted student.
  This is a server path, outside Q17.

Nothing changed in the rules or the code.
