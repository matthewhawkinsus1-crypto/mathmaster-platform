# REOPENED-WARM-UP

A fix. When a teacher opens a Warm-Up again after the assignment closed, the server reads that from the assignment,
where the teacher's own control writes it.

| | |
| --- | --- |
| Base | main `c9734b4b6` (tree `6df8b59b64b9f5ca36e2bfe4a34b0e4eccc0fd7f`). First, on its own |
| Tree after it | `c7e30f6340f066419d7bb3394a16d62c010c09e1` |
| Patch | `REOPENED-WARM-UP.patch` |
| sha256 | `f7b5cfe59056cb6f25a3c99115b888c5ff458416dc7f90446fd8317fba47d905` |
| Switch ledger | box (d) |

**It needs a Functions deploy.** `ingestStudentSubmissions` and `applyWorkspaceDraftRecovery` are the ones that ask
the new question. Others share a file it adds to, and do the same as before.

**What a student or teacher sees:** nothing new. Work done in a Warm-Up the teacher opened again counts as before, and
so does work done before the teacher closed it again and sent after.

**Two cases are new.** Work done just after the teacher closes the Warm-Up again, or shortens its timer, on a device
that has not heard yet. And work from an earlier day than the teacher's latest use of the control, sent after it: the
assignment keeps only the latest use. Either way the work is not marked and not dropped: it stays on the
student's device as work a teacher has to look at.

## Checks

- Its own tests: `tests/platform/reopenedWarmupWindow.test.mjs`, and five through the signed-in callables on the
  emulator (`tests/integration/callableBoundaries/reopenedWarmup.test.mjs`). 11 planted faults, each red.
- Signed-in callable suite 113 of 113. Other emulator files that go through submission 136 of 136.
- Full platform suite with this lane's patches together: 22,272 tests, 22,270 pass, 2 skipped, none failed,
  on main `c9734b4b6`.
