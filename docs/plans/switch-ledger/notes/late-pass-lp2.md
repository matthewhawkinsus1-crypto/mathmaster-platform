# LP2: "I'm done with this Late Pass" (`finishLatePass`)

Slice LP2, built on `main` `3a99478de` (LP1, #821, merged) as
`slice-patches/LP2.patch`, carried on `claude/lane-restroom-pass`. The design
is section 2 of `docs/plans/2026-12-18-five-classroom-faults.md`. The lane
named the item to the lead on 2026-12-18, and the owner answered "Build
finishLatePass" (about 19:15 UTC). One ruling is the lead's, told to the
owner: a finished use stands and counts as one of the two uses on an
assignment, so with LP1's `perAssignment` at 2, the second pass may be used
later.

**Every hunk is box (b): behind a switch that is off as shipped.** The switch
is `LATE_PASS_FINISH` in `functions/shared/latePass.mjs`, `false`. With it
off:

- the callable refuses every caller, before it reads anything, with
  `failed-precondition` (`reason: 'switched-off'`);
- the store refuses the same way;
- My Rewards draws no button;
- nothing is written.

`tests/platform/latePassFinish.test.mjs` tests all four: the switch, no read,
every caller refused, and no button.

Hunks that run with the switch off and change nothing today:

- **Three tests updated.** The new callable is added to the request-wrapper
  list, 242 → 243 (`districtRequestCoverage.test.mjs`). It is added to the
  stamped-set list as one more history line under the grade record
  (`districtStampStoredUnmerged.test.mjs`). It is added to the callable
  isolation baseline as `notYetDriven`: off, even district A's own student is
  refused, so no caller can be the control.
- **The teacher's read** gains `finishedEarlyAt` only on a use that was ended
  early. A use's earlier summary keeps `finishedEarlyAt` and
  `originalWindowEndsAt` only when they exist. No use has them while the
  switch is off.
- **App.jsx** passes `onFinish` to My Rewards. It is called only from the
  button, which is not drawn.

## The new function, as named and built

- **Callable:** `finishLatePass({ assignmentId })`, in
  `functions/rewardsFunctions.js`, under `withCallerDistrict`. Its body is
  `runFinishLatePass` in `functions/lib/latePassFinishReturn.js`, so a test
  can drive it with the switch on. The test sends a request that names
  another `studentId`, and the store is still handed the token's student.
  - The order is: the switch; then `requireStudent` (the student comes from
    the verified token); then the store; then the Classroom return.
  - A teacher, an administrator, a student claim with no student id, and a
    caller who isn't signed in are refused by `requireStudent`.
  - Another student is refused by the store with `not-found`, because they
    have no use of their own there.
- **Answer:**
  `{ outcome: 'finished', replay: false, useId, finishedAt, windowEndsAt, lateDueAt, classroomReturnQueued }`.
  A second press answers `{ outcome: 'alreadyFinished', replay: true, useId, finishedAt }`
  and writes nothing.
- **Refusals:**
  - `not-found` "You have no Late Pass on this assignment." (`no-use`);
  - `failed-precondition` "This Late Pass has already ended." (`not-open`:
    the window ended, or the teacher undid the use);
  - `failed-precondition` while the switch is off.
- **One transaction** (`latePassStore.mjs finishLatePass`):
  - the use: `windowEndsAt` and `finishedEarlyAt` are set to now, and
    `originalWindowEndsAt` keeps the old end. The use stays `redeemed`.
  - the override: the new change kind `latePassFinished`
    (`LATE_PASS_FINISHED_CHANGE`). It writes `lateDueAt` as given: the cutoff
    before the pass when that is later than now, else now. It is kept out of
    `OVERRIDE_CHANGE` so the teacher's first load is unchanged. The Late Pass
    marker drops, and the attendance stub is not touched.
  - the shared copy, mirrored while `sharedRetired` is false, or deleted
    while it is true;
  - the staff history line.
- **After the commit** (`functions/lib/latePassFinishReturn.js`):
  - one `classroomPushQueue` entry for the student and assignment, with
    reason `final-deadline` and source `latePassFinished`;
  - the student's `pendingStudentFinalAt` entry is removed from
    `classroomGradeCheckpointState` and `classroomSectionGradeCheckpointState`.
    Other students' entries are kept.

  If this step fails, the finish still stands. The answer says
  `classroomReturnQueued: false`, and the old pending entry returns the grade
  at the old time, as it would today.
- **The browser:** an "End my Late Pass" button on each open window's line
  on My Rewards. The confirm step uses the owner's words. Its buttons are
  "End my Late Pass" and "Keep working". After it, My Rewards reads the uses
  again. The teacher's list says "The student ended it early, ⟨time⟩."

## What it does to each place

- **Score:** nothing. Tested: the grade record is byte for byte the same
  after a finish, at 40 and at 100.
- **The pass:** spent, and nothing comes back. A teacher's undo still gives
  it back.
- **The weekly limit:** unchanged, because a use counts by when it started.
  "One open at a time" frees at once. Both are tested.
- **TEAMS, traced line by line and pinned by a test:**
  1. `teamsSyncScheduledTargets.js` `readTeamsSyncRecords` reads every
     `studentAssignmentOverrides` record of the class.
  2. `teamsSync.js` `buildTeamsSyncTargetsFromRecords` merges them into each
     assignment with `teacherAssignmentView`.
  3. `studentDeadlineResolver.js` `resolveStudentFinalDeadlineFromAssignment`
     gives the student's own cutoff.
  4. `gradeTransferModel.js` `buildTransferUnit` withholds "Active individual
     extension" only while `now < effectiveDeadline`.

  After a finish that cutoff is now, so the next 30-minute sync sends the
  grade. The test runs steps 2 and 3 for real, and holds steps 1 and 4 to
  their source lines.
- **Google Classroom, returned at once:**
  - Proven in the emulator (`tests/integration/classroomPushDrain/latePassFinishReturn.test.mjs`,
    with the real store, queue writer and drain): the push is queued, the old
    pending final is retired on both state documents, and the next drain
    writes the `final-deadline` release signal on the student's grade
    record.
  - Proven by the grade trigger's own pure rules
    (`classroomGradeRuntime.js`): before a finish, a final wake-up is set
    aside to the old end; after it, it is not set aside, and the grade is
    student-visible and returned.
  - **Not proven:** the trigger running on that signal, and the call to
    Google. The emulator runs no Cloud Functions triggers and no Classroom.
- **Recovery:** Warm-Up and exit-ticket Recovery for the lesson end with the
  cutoff, and the confirm step says what closes.

## The old-tab case, bounded

While the shared copy is mirrored, a teacher's tab from before this release
can save the assignment's per-student settings and write the old cutoff back.
The work then reopens, but never past `originalWindowEndsAt`, and the score is
unchanged. A test drives the merge every reader uses and the absorber against
exactly that stale write.

A student's tab cannot write an assignment. Once `sharedRetired` is true,
there is no shared copy left to write back.

## After audit two's read (TAKE WITH CHANGES, row `bf5ff48e1`)

1. The ledger is re-recorded on `main` `3a99478de`. The first cut's records
   were keyed against a base without LP1. All 22 hunks are now (b).
2. The student comes only from the verified token. This is now pinned by
   driving the callable's body with the switch on, not by reading its
   source. Audit two's P4 (`request.data?.studentId`) goes red.
3. When the cutoff before the pass is still ahead, the finish keeps it.
   There is a test, and audit two's P8 (always now) goes red.

Audit two's note: if the push is queued but removing the old pending entry
fails, the grade can be returned twice, the second time at the old window's
end. That second return sends the same grade again, and both are final. The
order (queue first, then remove) is kept on purpose. The other order could
lose the return altogether, if the queueing failed after the pending entry
was gone.

## Mutations

16 were run on the first cut, and 15 went red. On the re-cut, 6 more were run on the callable's body and the kept cutoff, and 5 went red. The green one only moves `db()` one line, which is equivalent. The green one: dropping the "names this
student" check before removing a pending entry. A test now holds a state
document that names another student only, and that mutation goes red.
