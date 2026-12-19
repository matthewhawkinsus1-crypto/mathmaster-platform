# Lane: Classroom roster link and deleted students

**Branch:** `claude/lane-roster-link-deleted-students`. **Base:** `origin/main` `fb879ab`.
**Session:** https://claude.ai/code/session_01L3q7PQLLiF2aWFqpuJZnZm

## The report

`linkClassroomRosterBatch` (`functions/classroomFunctions.js`, about line 1030) writes
`grades/{oldStudentId}` with set-with-merge for each *old* student whose Classroom link is
replaced, with no check that the record still exists. If a deleted student's id can reach it,
a stub roster record is written back. (Trace: `docs/plans/2026-12-19-roster-create-trace.md` on
`claude/lane-integrator-housekeeping`.)

## Plan

1. **Step 1, prove or refute (no product change).**
   - Read how a student is deleted (deletion and purge functions/tools,
     `tests/integration/studentDeletion`, real record shapes in
     `tests/integration/breakRehearsal/realShapes.mjs`). Does deletion remove the student's
     `classroomRosterLinks`?
   - Read what the Classroom roster screen sends (`src/ClassroomManagerV2.jsx`): where each
     `studentId` / `googleUserId` comes from.
   - Emulator integration test, records from the real writers: create a student, link, delete
     the real way, call `linkClassroomRosterBatch` as the app would, assert what exists.
   - Each route: stale client list, Classroom course still listing the person, stored link the
     deletion left, retry of an old request. Reachable from today's app, or only by a crafted request.
   - Sibling writers (set-with-merge on `grades/{id}` with no existence check) in
     `classroomFunctions.js` and `functionsCommon.js`: each proven or cleared.
   - Message @parent: REAL / REAL ONLY BY CRAFTED REQUEST / NOT REAL. Stop if not real.
2. **Step 2, only if real.** Smallest fix as `slice-patches/ROSTER-LINK-EXISTS.patch`: a missing
   record is skipped and reported in the result, never written. Mutation check, gates, ledger.

## Status

- Plan pushed. Step 1 under way.
