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

## Step 1 result: REAL, by a race only (no sequence, no crafted request)

Proof: `tests/integration/rosterLinkDeletedStudent/rosterLinkDeletedStudent.test.mjs`
(`npm run test:roster-link-deleted-student:emulator`, 7/7 pass, pinning today's behaviour).
Every record comes from the platform's writers: `setTeacherAccess`, `saveClass`,
`createStudentAccount`, `saveClassroomCourseMapping`, `issueClassJoinCode`,
`linkClassroomRosterBatch`; the deletion is the real `permanentlyDeleteStudent` as root.
(`tests/integration/breakRehearsal/realShapes.mjs` is not on main or any fetched branch; the
real writers were used instead.)

**Where the ids come from.** The roster screen (`src/ClassroomManagerV2.jsx`, `handleLinkOne`,
`handleAutoLink`, `handleLinkSuggested`) sends only *target* ids, taken from its `classStudents`
list (the class roster it loaded). The *old* student id at ~1030 never comes from the request:
it is read from the stored `classroomRosterLinks` of the teacher. `permanentlyDeleteStudent`
deletes `classroomRosterLinks where studentId == id` (`STUDENT_QUERY_COLLECTIONS`,
`functions/lib/admin.js`) before it deletes the roster row (last).

| Route | Result | How |
| --- | --- | --- |
| Stored link the deletion left | **Not reachable** | the deletion removes it (test 1); a later correction finds nothing to replace (test 2) |
| Classroom course still lists the person | **Not reachable** | the same Google student linked to a classmate after the deletion writes nothing for the deleted id (test 2) |
| Stale client list / retry of an old request | **Not reachable** | target ids are checked at ~956; refused `not-found`, whole batch unwritten (test 3) |
| Crafted request by a signed-in teacher | **Not reachable** | a request can only name targets (checked); old ids come from server-held links |
| **A link committed while the deletion runs** | **REAL** | test 4a (old student: stub `{classroomCourseIds: []}`) and test 4b (target: stub with `googleUserId`, `googleName`, `googleEmail`, and a stored `classroomRosterLinks` naming the deleted student) |

**The race.** The batch reads, then commits without a transaction. 4b (target) needs only the
row's deletion to fall between the check at ~956 and the commit: a teacher pressing "Link" on
the roster screen while an administrator's deletion (Student Access or the purge tool) of the
same student is finishing. 4a (old student) needs the batch's window to contain the deletion's
whole span from its link stage to its row stage, so it is far less likely. Both are reachable
from today's app by two people acting at once; neither needs a crafted request. The test places
the interleaving exactly by holding the link's commit until the real deletion has finished.
Note: a row already *marked* for deletion (`permanentDeletionStartedAt`, the deletion's first
write, `functions/shared/studentDeletionMark.mjs`) passes the ~956 check today.

**Sibling writers** (set-with-merge on `grades/{id}`), `classroomFunctions.js`; `functionsCommon.js` has none:

| Line | Function | Check | Verdict |
| --- | --- | --- | --- |
| ~1030 | `linkClassroomRosterBatch`, old student | none | race only (4a); the id cannot arrive otherwise |
| ~1068 | `linkClassroomRosterBatch`, target | plain read ~956 | race only (4b), also re-creates the stored link with the Google identity |
| ~900 | `linkStudentToClassroom` | plain read in `assertMappedStudent` ~680 | race only (test 6); **no screen calls it** (`src/ClassroomSync.jsx` is imported nowhere), so a direct request is needed too |
| ~436 | `linkGoogleAccount` | plain read ~391 | race only (test 7): a student's first Google sign-in while their deletion runs writes back a stub `{linkedEmail}`, the `studentAliases` entry and a `studentDirectory` entry that signs that Google account in as the deleted id. Live in the app (`src/auth/authService.js`). Outside this lane's fix; reported. |

## Status

- Step 1 done; verdict sent to @parent. Step 2 (fix of `linkClassroomRosterBatch`) next.
