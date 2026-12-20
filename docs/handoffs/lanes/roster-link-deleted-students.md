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

## The patches for main, cut on `870565b4ee1b5808dd33bb4ae625cc343aa15c2c` (after #846)

Main moved after step 2, so it was merged into this branch (`c1a41b3`; no rebase). Both patches are
cut against the new main and supersede the earlier cut on `fb879ab`. Each applies with `git apply`,
the first on main and the second on top of the first. The files each one gives are byte-identical
to the lane commit named in its row.

### Row 1: `slice-patches/ROSTER-LINK-EXISTS.patch`

| Base | Lane commit | Tree (base + patch) | sha256 | Size |
| --- | --- | --- | --- | --- |
| `870565b4ee1b5808dd33bb4ae625cc343aa15c2c` | `1ed4194` | `3bb7075f797cf583ae426189fa6e3639a5f71ac0` | `c18c930e26cb2de01237beae52229d36c015a3de951f4b841fe318f02b1e725d` | 8 files, +513 −125 |

**Function changed:** `linkClassroomRosterBatch`, and no other. No new function.
`functions-manifest --compare origin/main` shows identical definitions, because only the body changes.
- **For a teacher:** nothing changes, unless the student is being deleted, or has just been deleted,
  at that moment.
  - Linking that student is refused with the existing "MathMaster student <id> does not exist."
    (`not-found`).
  - A student a correction moves the link away from is skipped and listed in `skippedStudentIds`,
    and nothing is written about them.
- **For a student:** nothing changes.

**Its CI step.** It runs beside the student deletion in `firestore-certifications-classes`, with
`timeout-minutes: 10` and `if: ${{ !cancelled() }}`. `tests/platform/ciFirestoreSplit.test.mjs` pins
it in a new `ADDED_SINCE` list. The old job's 32 suites (`BEFORE`) are kept as the record, and the
same rules hold for both lists: each suite once, its limit, `!cancelled()`, its own emulator.

**Tests.** Routes 4a, 4b and 4c are red on the base and green with the patch; 4d is new.

**Mutations,** each seen red:
- the old-owner check removed: 4c;
- the target check put back to `.exists`: 4d;
- the reads taken out of the transaction: 4b.

**What ran at `1ed4194`:** see "Gates" below.

### Row 2: `slice-patches/LINK-GOOGLE-DELETED.patch` (on top of row 1)

| Base | Lane commit | Tree (base + both patches) | sha256 | Size |
| --- | --- | --- | --- | --- |
| row 1's tree, on `870565b4` | `7545586` | `39da2ace1c378a2390fc16d10ef2a6ca9a613e99` | `e7c63bc2b85c18e806891415520e9af169a2e388a2bbfd9136664346cf2c06ae` | 6 files, +235 −85 |

**Functions changed:** `linkGoogleAccount` and `linkStudentToClassroom`, both in
`functions/classroomFunctions.js`. No new function, and the manifest shows identical definitions.
Each now reads the roster row again inside one transaction with all its writes. A row that is gone,
or marked `permanentDeletionStartedAt`, gets nothing written in any collection, and the caller gets
the refusal the function already uses for a missing student.

- **`linkGoogleAccount`.** Its writes are the student's alias, the `studentDirectory` entry and
  `linkedEmail` on the row. No claim is issued after a refusal. The refusal is `failed-precondition`
  "That student ID is not on the MathMaster roster yet. Ask your teacher to add your district
  student ID before linking Google."
  - *For a student:* nothing changes, unless their record is being deleted at that moment; then their
    first Google sign-in is told they are not on the roster, as for a student with no record.
  - *For a teacher:* nothing changes.
  - An account already linked to another id is still refused, and still leaves the alias written,
    exactly as before (test 14).
- **`linkStudentToClassroom`.** Its writes are the stored `classroomRosterLinks` doc and the Google
  fields on the row. The refusal is `not-found` "MathMaster student <id> does not exist."
  - *For a teacher:* nothing changes, unless the student is being deleted at that moment; then the
    link is refused as for a missing student.
  - *For a student:* nothing changes.
  - **Reachability:** no screen calls it. Its only client caller, `src/ClassroomSync.jsx`, is imported
    by nothing in `src/`, so today only a direct request reaches it. It is fixed anyway because the
    change is small and identical in shape. **Proposed, not done:** remove the callable and
    `src/ClassroomSync.jsx`, after checking production logs show no calls.

**Tests.**
- **Red → green:** tests 9, 10, 12 and 13 are red at `1ed4194` (row 1 alone) and green with this patch.
- **Unchanged behaviour:** tests 11 and 14 (living students).
- **Mutations,** each seen red:
  - `linkStudentToClassroom`'s mark check put back to `.exists`: test 10;
  - `linkGoogleAccount`'s mark check put back to `.exists`: test 13;
  - `linkGoogleAccount`'s reads taken out of the transaction: test 12;
  - `linkStudentToClassroom`'s reads taken out of the transaction: test 9.
- **Platform harness:** `tests/platform/helpers/serverCallableHarness.mjs` now supplies
  `studentDeletionMark`. In `signInUnderClaimRequired.test.mjs`, KG14's "reads the roster row once"
  now counts the one plain read (as before) and the one read in the transaction separately. The
  behaviour it protects, that the switch adds no read, still holds, and an extra plain read turns it
  red (mutation-checked).

### The other direction: what the deletion can leave behind (described, not built)

**Question:** can a link that commits just before the deletion's own sweeps leave something behind?
**Answer:** with both patches, it can leave exactly one thing, the student's Google account in Auth.
Test 15 pins it as today's behaviour.

**What is swept, and why.**
- Stored links, aliases, directory entries and the row are each read *at their own stage*, after the
  mark:
  - stored links by a query at `perStudentQueries`;
  - aliases and directory entries at `identityRecords`;
  - the row at `rosterRow`.
- The mark serializes against the linking transactions. So any link those transactions commit lands
  before the mark, and those later reads sweep it.

**What is missed, and why.**
- The `signInAccounts` stage deletes Auth users from the directory snapshot and the row's
  `linkedEmail` that `findStudentForDeletion` read at the very start, *before* the mark.
- A first Google sign-in that commits between that read and the mark keeps its Auth user. That user
  carries the claim `{role: "student", studentId: <deleted id>}`.
- That account can no longer reach a record: the sign-in screen finds no row. But the rules let a
  student create their own row (`ownsStudent`), so a hand-built client holding that token could
  create `grades/{deleted id}`.

**The re-check (not built).** At the `signInAccounts` stage, which runs after the mark, re-read
`studentDirectory where studentId == id` and the row's `linkedEmail`, and add those uids and emails
to the ones taken from the first snapshot. Nothing else in the deletion needs it.

### Gates

Everything below passed. Emulator suites ran one at a time.

**At `7545586` (both patches).**
- Lint, `build`, `build:firebase`, and the first-load budget ("within baseline"). These ran at
  `166cf49`; `7545586` changes only two platform test files after it.
- The four platform shards, two at a time: 5319, 5435, 5467 and 5338.
  - At `166cf49`, shard 2 had three failures in `signInUnderClaimRequired.test.mjs` (the harness
    lacked `studentDeletionMark`). They are fixed at `7545586`, as row 2 says.
- Emulator suites, at `166cf49` (the function code is the same at `7545586`):
  - `test:roster-link-deleted-student:emulator` 15;
  - `test:student-deletion:emulator` 46;
  - `test:student-purge:emulator` 29;
  - `test:record-district:emulator` 13;
  - `test:callable-isolation:emulator` 5;
  - `test:callable-boundaries:emulator` 80;
  - **`test:two-district-rehearsal:emulator` 28**;
  - `test:classroom-push-drain:emulator` 6;
  - `test:classroom-regrade-report:emulator` 7;
  - `test:challenge-finish` 664.
- `npm run ledger:switches`: 13 hunks, all **(d) a fix**, none unexplained. Why (d) is in
  `docs/plans/switch-ledger/notes/roster-link-deleted-students.md`.

**At `1ed4194` (row 1 alone, in a worktree).**
- The four platform shards: 5319, 5435, 5467 and 5338.
- Emulator suites:
  - `test:roster-link-deleted-student:emulator` 10;
  - `test:student-deletion:emulator` 46;
  - `test:callable-isolation:emulator` 5;
  - `test:callable-boundaries:emulator` 80.
- The ledger: 8 hunks, all (d).

**Not run.**
- `npm run test:rules`: no rules file changed.
- **`test:break-rehearsal:emulator`:** neither the script nor `tests/integration/breakRehearsal/`
  is on main `870565b4`.
- The browser workflows: row 1 touches `.github`, so CI runs every workflow on the integrator's
  branch; they were not run here.

## Step 2 as first cut on `fb879ab` (superseded by the rows above; kept as the record)

**The row.**

| Patch | Base | Commit (gates ran here) | Tree (base + patch) | sha256 |
| --- | --- | --- | --- | --- |
| `slice-patches/ROSTER-LINK-EXISTS.patch` | `origin/main` `fb879ab893bfe871c5006405d9b5b05aeb579481` | `1181ea46495a22d7c365038360834ebaa717b191` | `bd5b97b48dd1a2f4cc9258db055fe60d322a3490` | `3d0eee8e2696a5d2db90d609f57321caad0b024e3d75aef5f2e22f7adf2f7cda` |

`git apply` on `fb879ab` applies cleanly. The resulting files are byte-identical to the lane commit
above. Seven files, +501 −122:
- `functions/classroomFunctions.js`: read it with `git diff -w`, because most lines only move
  into the transaction.
- `package.json`: one script.
- `.github/workflows/full-platform-suite.yml`: one step.
- the suite and its `firebase.json`;
- the ledger record and notes.

**Function changed:** `linkClassroomRosterBatch`, and no other. No new server function.
`node scripts/functions-manifest.mjs --compare origin/main` says "every function's definition is
identical": it compares deploy definitions, and the change is in the body only. **For a teacher:**
nothing changes, unless the student is deleted, or is being deleted, when the teacher links. In
that case the link of that student is refused as "does not exist" (already the message for a
missing student), or, for the student a correction moves the link away from, the student is skipped
and listed in the result as `skippedStudentIds`. The screen does not show that list (it shows
`replaced` as before).

**What changed in the code.** The roster rows and the teacher's stored links are read in one
transaction with the writes, so the deletion's first write (the mark) or its last (the row) is
serialized against the link.
- A row that is gone, or marked `permanentDeletionStartedAt`, is never written
  (`rosterRowAcceptsEffects`, the deletion mark's own rule, already used by Live Challenge and the
  presence archive).
- Nor is a new stored link written for it.

**Tests.**
- **Red → green:** routes 4a, 4b and 4c are red at `fb879ab` (4a: stub `{"classroomCourseIds":[]}`;
  4b: stub with the Google id, name and email) and green with the fix. 4d is new with the fix.
- **Mutations, each run and seen red, then restored:**
  - the old-owner check removed: 4c red;
  - the target check put back to `.exists`: 4d red;
  - the reads taken out of the transaction: 4b red.
- **Unchanged behaviour:** a correction between two living students returns `{linked: 1, replaced: 1}`
  and clears the old owner as before (test 8).
- **Every existing test of the function:** the 21 `tests/platform` files that read
  `linkClassroomRosterBatch` or `classroomFunctions` (242 tests pass), plus `callable-isolation` and
  `callable-boundaries`.

**What ran, at `1181ea4`. All passed.**
- `npm run lint`, `npm run build`, `npm run build:firebase`, `npm run check:first-load` ("within baseline").
- The four platform shards, two at a time: 5484, 5481, 5438 (+1 skipped, on main too) and
  5153 (+2 skipped, on main too).
  - Shard 2 first failed on `integrationSuiteCoverage` ("every integration suite file is run by an
    npm script that CI runs").
  - Fixed by the CI step in `live-challenge-finish`. That job is not one of the four pinned
    Firestore jobs, and it already carries another suite; the CI tests pass (51 + 41).
- Emulator suites, one at a time:
  - `test:roster-link-deleted-student:emulator` 10;
  - `test:student-deletion:emulator` 46;
  - `test:student-purge:emulator` 29;
  - `test:record-district:emulator` 13;
  - `test:callable-isolation:emulator` 5;
  - `test:callable-boundaries:emulator` 80;
  - `test:two-district-rehearsal:emulator` 28;
  - `test:classroom-push-drain:emulator` 6;
  - `test:classroom-regrade-report:emulator` 7;
  - `test:challenge-finish` 664.
- `npm run ledger:switches`: 8 hunks, all **(d) a fix**, none unexplained. Why (d) is in
  `docs/plans/switch-ledger/notes/roster-link-deleted-students.md`: the fix is behind no switch, it
  is a behaviour change, and the document's rule is "(d) a fix: with the decision or the test".

**Not run.**
- `npm run test:rules`: no rules file changed.
- `test:break-rehearsal:emulator`: neither the script nor `tests/integration/breakRehearsal/` is on
  main.
- The browser workflows: the `.github` change makes CI run every workflow on the integrator's
  branch, and they were not run here.

**Should the deletion also remove what let the id arrive?** It already does. The only stored thing
that carries a deleted id into this function is a `classroomRosterLinks` doc, and
`permanentlyDeleteStudent` deletes those by `studentId` (test 1). No second change for this function.

**Follow-ups, not built (same shape, other functions).**
- **`linkGoogleAccount`** (`classroomFunctions.js` ~436, live: a student's first Google sign-in).
  - **The race:** it checks the row with a plain read (~391), then writes three set-merges in
    turn: `studentAliases`, `studentDirectory` and `grades/{id}` (`linkedEmail`). Then it issues
    student claims. If a deletion finishes in between, it writes back a stub row, an alias, and a
    directory entry that signs that Google account in as the deleted id (test 10 pins it).
  - **Fix:** the same shape as this one. Re-read `grades/{id}` in a transaction with the three
    writes, write nothing if `!rosterRowAcceptsEffects`, and issue claims only after the commit.
- **`linkStudentToClassroom`** (~900).
  - **The race:** the same race (test 9). No screen calls it, because `src/ClassroomSync.jsx` is
    imported nowhere, so reaching it needs a direct request.
  - **Fix:** the same transactional check, or retire the callable.

## Status

- Both patches are cut on `870565b4`, with their rows and the gates above. Nothing is merged; no pull request.
