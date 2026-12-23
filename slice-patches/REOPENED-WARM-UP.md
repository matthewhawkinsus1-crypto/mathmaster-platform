# REOPENED-WARM-UP

A fix. When a teacher opens a Warm-Up again after the assignment closed, the server reads that from the assignment,
where the teacher's own control writes it.

| | |
| --- | --- |
| Base | main `c9734b4b6` (tree `6df8b59b64b9f5ca36e2bfe4a34b0e4eccc0fd7f`). First, on its own |
| Tree after it | `b1cecbe7e6457cfa03feaf1c373f08daae4661ab` |
| Patch | `REOPENED-WARM-UP.patch` |
| sha256 | `2af53d5195f3cab5e103d553459553ee4e856e80280630f47d7680c911b85c5e` |
| Switch ledger | box (d) |

**It needs a Functions deploy.** `ingestStudentSubmissions` and `applyWorkspaceDraftRecovery` are the ones that ask
the new question. Others share a file it adds to, and do the same as before.

**What a student or teacher sees:** nothing new. Work done in a Warm-Up the teacher opened again counts as before, and
so does work done before the teacher closed it again and sent after.

**One case is new.** The assignment keeps only the teacher's latest use of the control. Work from an earlier day than
that, sent after it, is not marked and not dropped: it stays on the student's device as work a teacher has to look at.

## Checks

- Its own tests: `tests/platform/reopenedWarmupWindow.test.mjs`, and four through the signed-in callables on the
  emulator (`tests/integration/callableBoundaries/reopenedWarmup.test.mjs`). 9 planted faults, each red.
- Signed-in callable suite 112 of 112. Other emulator files that go through submission 136 of 136.
- Full platform suite with this lane's patches together: being run on main `c9734b4b6`; the result goes here.
