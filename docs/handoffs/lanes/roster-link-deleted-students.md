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

## The patches for main, cut on `0d98233056b03db7fdeea55a601d1b518bde6fb8` (after #847)

These supersede the cuts on `fb879ab` and on `870565b4`. The audit's changes to ROSTER-LINK-EXISTS
(its verdict on `fadd64c`: take with changes) are all in:
1. **The CI step** runs in `firestore-certifications-classes`, right after `test:student-deletion`,
   with `timeout-minutes: 10` and `if: ${{ !cancelled() }}`.
   - `ciFirestoreSplit.test.mjs` keeps `BEFORE` at 32 as history, and adds a one-entry list of suites
     "added after the split". The union of the four jobs must equal the two lists together.
   - Mutation: with the step dropped, `ciFirestoreSplit` and `integrationSuiteCoverage` both go red.
2. **One read for every target row:** one `transaction.getAll`. The not-found and mapped-class checks
   run in the links' order, with the same refusals.
3. **A comment on the old owner's two guards:** its row read, and the transaction's query of the
   stored link that the deletion deletes. Removing either alone leaves the tests green.
4. **Corrected:** 4a, 4b, 4c *and 4d* are red on main. This was re-run with main's code, and the four
   sibling tests are red there too.
5. **A `stampNewWrites` case:** the world is built before stamping; the case then links and corrects
   with stamping on, and reads back the district on both rows and on the stored link. Dropping
   `stamp()` from the stored link's set, or from the target row's set, turns it red.

**The ledger after #847.** #847 moved `docs/plans/switch-ledger/functions/classroomFunctions.js.json`
to history. Each patch therefore *creates* that file, holding only this lane's records, regenerated
with `npm run ledger:switches -- --write-pending` and then boxed (d): 8 records after row 1, 13 after
row 2. Main was merged into the lane, not rebased (`933cb35`).

### Row 1: `slice-patches/ROSTER-LINK-EXISTS.patch`

| Base | Built in | Tree (base + patch) | sha256 | Size |
| --- | --- | --- | --- | --- |
| `0d98233056b03db7fdeea55a601d1b518bde6fb8` | a worktree of main plus row 1 (local commit `737d622e`, never pushed; its tree is the tree named here) | `8d43a489636880f95a0c034565e84d0559ecf54c` | `bf761fcb78d8a1ac457dbaafc2b754707b3d985a43b1d20a99fd21b337646c1a` | 8 files, +557 −126 |

**Function changed:** `linkClassroomRosterBatch`, and no other. No new function; the manifest shows
identical definitions.
- **For a teacher:** nothing changes, unless the student is being deleted, or has just been deleted,
  at that moment.
  - Linking that student is refused with the existing `not-found` "MathMaster student <id> does not
    exist.".
  - A student the link is moved away from is skipped, listed in `skippedStudentIds`, and nothing is
    written about them.
- **For a student:** nothing changes.

**Tests.**
- Red at main, green with the patch: 4a, 4b, 4c and 4d.
- Unchanged behaviour: test 8 (a correction between living students) and the `stampNewWrites` case.

**Mutations,** each red:
- the old-owner check removed: 4c;
- the target check put back to `.exists`: 4d;
- the target reads taken out of the transaction: 4b;
- the stamp dropped from the stored link or from the target row: the `stampNewWrites` case;
- the CI step dropped: the two CI tests.

### Row 2: `slice-patches/LINK-GOOGLE-DELETED.patch` (on top of row 1)

| Base | Lane commit | Tree (base + both patches) | sha256 | Size |
| --- | --- | --- | --- | --- |
| row 1's tree | `bbaa316` (the patched files are identical) | `6e5e3d4de388a2ecff0fe282682ce4dd60c1bf4a` | `7910da37d6b6601eb56dc2ce717e66116d522d56b4361014facb0320aa0e65a9` | 6 files, +242 −92 |

**Functions changed:** `linkGoogleAccount` and `linkStudentToClassroom`. No new function.
- **`linkGoogleAccount`.**
  - *Student:* nothing changes, unless their record is being deleted at that moment. Then their
    first Google sign-in is refused with the existing `failed-precondition` "That student ID is not
    on the MathMaster roster yet…". No alias, directory entry or row write is made, and no claim
    is issued.
  - *Teacher:* nothing changes.
  - A living student's first Google sign-in writes what it writes today (test 15). That includes the
    alias left behind when the account is already linked elsewhere.
- **`linkStudentToClassroom`.**
  - *Teacher:* nothing changes, unless a deletion is in flight. Then the link is refused with the
    existing `not-found` "MathMaster student <id> does not exist.", and nothing is written.
  - *Student:* nothing changes.
  - No screen calls it (`src/ClassroomSync.jsx` is imported nowhere). **Proposed, not done:** retire
    it.

**Tests and mutations.** Tests 10, 11, 13 and 14 are red at row 1 and green here. Tests 12 and 15 (living students) are unchanged.
Four mutations, each red:
- the two mark checks put back to `.exists`;
- the two sets of reads taken out of the transaction.

The platform harness supplies `studentDeletionMark`, and KG14 counts the plain read and the
transaction read separately (mutation-checked: an extra plain read turns it red).

### Row 3: `slice-patches/SIGNIN-AFTER-MARK.patch` (commits A, B and C), on rows 1 and 2

The audit took commits A and B. Commit C is its one addition, a tightened guard.

| Patch | Lane commits | sha256 | Size |
| --- | --- | --- | --- |
| `SIGNIN-AFTER-MARK.patch` (A, B and C together) | `246f68a`, `b735563`, `7c82f95`, `f96d204`, `9b95f4b`, `f9e4587` | `402ccd6bd5c643f903fafde50fc21359a6203f26126c4f4b7445b1bf86be0947` | 4 files, +205 −21 |
| `SIGNIN-AFTER-MARK.1-directory-reread.patch` (A) | `246f68a`, ledger `b735563` | `910d53a28a284c992e28336d44f4507f3e5ad4f8336596bfdf980c7535a2075f` | 4 files, +106 −21 |
| `SIGNIN-AFTER-MARK.2-other-students-email.patch` (B, on A) | `7c82f95`, ledger `f96d204` | `e4d16882f4d46628b5096872dd74afab02eb4a2b16769e3c310191c1524b958b` | 4 files, +79 −0 |
| `SIGNIN-AFTER-MARK.3-entry-naming-no-student.patch` (C, on B) | `9b95f4b`, ledger `f9e4587` | `de403db9965a1b043ddc0abd848b2c210a9a77f9aeb24c7e94059c7b6f1c1fdd` | 4 files, +23 −3 |

**The combined patch applies cleanly on both bases.**

| Base | Base tree | Tree with row 3 |
| --- | --- | --- |
| #851's head `fcaa8301af91f9a25164b490b0c20f97f8f5d8b5` (rows 1 and 2 as the integrator committed them) | `5eec7e5a11819143746df69fc95c510375c74427` | `fb7d6d208d293d8d9fa22e9313d767b7cd663225` |
| main `e281c2f33c483529aae51ee86dcca6b5aaa9e33f` plus rows 1 and 2 (`git apply`) | `0974b61c6b423a396c100526830fbd10a21c038c` | `b3ffda2de5fc8424cef1bc4ebf026c36fbadc001`, file-identical to lane commit `f9e4587` |

**Commit C.**
- The guard skips an email only when its directory entry names a *non-empty* student id other than
  the deleted one.
- An entry with no `studentId` is legacy or broken data, since every writer sets one. It is looked up
  and its account deleted, as before.
- Test 20 is red at commit B, green with C, and red again under the mutation that brings back B's
  comparison.

**Checks for commit C.** All passed.
- At `f9e4587`: the suite (20), student-deletion 46 and student-purge 29; lint; the 31 platform files
  that read the deletion (313 tests).
- On #851's head plus row 3: the suite 20, student-deletion 46 and student-purge 29.
- The full gates below ran at `f96d204` (A and B). C changes two lines of the guard, its test, the
  notes and one ledger record.

**Known residual 2 (the audit's; not built).** The uid route is not re-checked.
- **The case:** A's first snapshot holds the directory entry E → A with uid U. Inside the deletion's
  own window of a few seconds, A is unlinked and E is linked to student B. U, now B's account, is
  still deleted, because the uids from the first snapshot are used as read.
- **The audit's proposed fix:** before deleting a uid taken from the first snapshot, re-read that
  directory entry (`studentDirectory/{email}`). Skip the uid when the entry now names a non-empty
  other student id, as the email guard does.
- It needs an unlink and a link to land inside the deletion's own run, so it is left as a known
  residual.

**Function changed:** `permanentlyDeleteStudent`, at its `signInAccounts` stage. No new function.

**Commit A: the directory, read again after the mark.**
- After the mark, the stage runs the first snapshot's own query again,
  `studentDirectory where studentId == id`. Those accounts are revoked, then deleted, like the others
  (the same loop; test 16 checks the revoke comes before the delete).
- The row's `linkedEmail` is not re-read. `linkGoogleAccount` writes it in the same transaction as the
  directory entry, so no reachable state has one without the other.
- Tests 16 and 17 are red without the patch and green with it.
- Mutations: without the directory re-read, tests 16 and 17 are red; without the revoke, test 16 is red.
- Test 17 is the audit's condition 2: the deletion runs between `linkGoogleAccount`'s commit and its
  `assignClaims`. The late claim fails, and no Auth account holds the deleted id.

**Commit B: an email that now signs in another student is never deleted.**
- **The hole.** `unlinkStudentAccount` (`functions/accountsFunctions.js:654-688` on `e281c2f`)
  deletes the directory entry, then clears the row's `linkedEmail`. If it stops between the two, the
  row keeps the email. If that Google account then links to student B, deleting A runs
  `getUserByEmail(email)` from A's first snapshot and deletes B's Auth account.
- **The guard.** On the email path, an email whose `studentDirectory` entry names another student is
  skipped.
- **An email with no directory entry** is looked up and its account deleted, as today (test 19). I
  found no case where that is wrong: such an account signs in no one, so it is A's leftover.
- **The first-snapshot email path is kept,** as ruled.
- **Test 18** builds the state with the real `unlinkStudentAccount` (made to stop before its row
  update) and the real `linkGoogleAccount` of the same account to B.
  - Red on main's deletion code (which row 2 does not change) and at commit A: B's account was deleted.
  - Green with the guard: B's account survives, still claiming B, with its directory entry untouched,
    and A's own ID-and-PIN account is still deleted.
  - Mutation: without the guard, test 18 is red.
- **With no such stale email,** nothing changes. The deletion suites pass whole (student-deletion 46,
  student-purge 29), and the 31 platform files that read the deletion pass (313 tests).

**Who notices.**
- *Administrator:* nothing changes, unless a first Google sign-in lands while that student is being
  deleted (that account is now deleted too), or a stale email on the deleted row signs in another
  student (that student's account is now kept).
- *Teacher:* nothing changes.
- *Student:* nothing changes, except that student B in the second case keeps their sign-in.

**What the window allows today, without this patch.**
- The Auth account keeps the claim `{role: "student", studentId: <deleted id>}`.
- Under the deployed `firestore.rules` (main `0d98233`):
  - `ownsStudent` (`:143-147`) is true for that token.
  - The roster row's create rule (`:1006-1014`, the student's branch at `:1007`) lets it create
    `grades/{deletedId}`.
  - That row then opens the writes gated by `studentRowExists` (`:161-163`): `engagementMinutes`
    (`:1106`, `:1107`), `attemptSignals` (`:1125`), `scratchpads` (`:1148`), and also presence
    (`:1423`) and `pathHistory` (`:1924`).
- **The district draft does not close it.** `firestore.rules.district-draft` `:1141-1149` keeps the
  same student branch (`:1142`). It adds only `recordInCallerDistrict()` (`:144-151`), which a token
  in the right district passes. `rosterCreateNamesOnlyItsCreator` (`:674`) applies to the teacher
  branch only.
- **The ordinary app writes nothing with such a token.**
  - Sign-in calls `resolveSignedInRole`. For a student claim whose row is missing, it refuses with
    `failed-precondition` `STUDENT_NOT_ON_ROSTER_MESSAGE` (`functions/accountsFunctions.js:342-344`)
    and writes nothing.
  - The app's own read (`src/App.jsx:2305-2307`) throws "Your student record is not available" before
    any write.
  - Presence and the subcollections need the row (`studentRowExists`).
  - So only a hand-built client holding the token could create the row.

**The audit's condition 2: a claim issued after the stage.** `linkGoogleAccount` calls `assignClaims`
after its commit. Test 17 runs the whole deletion between that commit and `assignClaims`.
`setCustomUserClaims` then meets a deleted user, the sign-in fails, and at the end no Auth account
holds the deleted id.

**Tests.**
- Tests 16 and 17 are red at row 2 and green here.
- Mutations:
  - without the revoke: test 16 is red;
  - without both re-reads: tests 16 and 17 are red;
  - without either re-read alone: green. The directory's uids and the row's `linkedEmail` each find
    the account, and a comment in the code says so.
- The deletion suites pass whole: student-deletion 46 and student-purge 29. The 31 platform test
  files that read the deletion pass (313 tests).

**Gates at `f96d204` (rows 1 and 2, plus commits A and B, on `e281c2f`). Everything passed; commit C's own checks are above.**
- Lint, `build`, `build:firebase`, and the first-load budget.
- The four shards, two at a time: 5319, 5435, 5468 and 5338.
- Emulator suites, one at a time:
  - `test:roster-link-deleted-student:emulator` 19;
  - `test:student-deletion:emulator` 46;
  - `test:student-purge:emulator` 29;
  - `test:record-district:emulator` 13;
  - `test:callable-isolation:emulator` 5;
  - `test:callable-boundaries:emulator` 80;
  - **`test:two-district-rehearsal:emulator` 28**;
  - `test:classroom-push-drain:emulator` 6;
  - `test:classroom-regrade-report:emulator` 7;
  - `test:challenge-finish` 664.
- `npm run ledger:switches`: 18 hunks, all (d).
- **Not run:** the break rehearsal (not on main), `test:rules` (no rules change), and the browser
  workflows.

### For the owner: `src/ClassroomSync.jsx` and `linkStudentToClassroom` (a question; nothing removed)

**Finding.**
- `src/ClassroomSync.jsx` is imported by nothing in `src/`. `grep -rn "ClassroomSync'" src` finds no
  import; the only references are two tests that read its source as text.
- It is the only client caller of the callable `linkStudentToClassroom` (`src/classroomApi.js:42`
  exports it; `src/ClassroomSync.jsx:158` calls it). So no screen of today's app can reach the
  callable.
- The callable is still deployed, and row 2 fixes it anyway.

**Question for the owner.** May `linkStudentToClassroom` and `src/ClassroomSync.jsx` be retired, if
production shows no calls?

**The check an operator would run.** It is read-only and needs the production project's id; I did
not run it. Firebase functions v2 run as Cloud Run services, named after the function in lower case:

```
gcloud logging read 'resource.type="cloud_run_revision" AND resource.labels.service_name="linkstudenttoclassroom" AND httpRequest.requestMethod="POST"' --project=<production project id> --freshness=30d --limit=20 --format='value(timestamp,httpRequest.status)'
```

- No lines means no calls in the request logs it holds. The `_Default` log bucket keeps 30 days
  unless the project sets more.
- For a longer window, Cloud Monitoring keeps request counts for six weeks: Metrics Explorer, metric
  `run.googleapis.com/request_count`, filtered to `service_name = linkstudenttoclassroom`.

### Gates (the cut on `0d98233`)

Everything below passed. Emulator suites ran one at a time.

**At lane commit `bbaa316` (both patches; its patched files are row 2's tree).**
- Lint, `build`, `build:firebase`, and the first-load budget ("within baseline").
- The four platform shards, two at a time: 5319, 5435, 5467 and 5338.
- Emulator suites:
  - `test:roster-link-deleted-student:emulator` 16;
  - `test:student-deletion:emulator` 46;
  - `test:student-purge:emulator` 29;
  - `test:record-district:emulator` 13;
  - `test:callable-isolation:emulator` 5;
  - `test:callable-boundaries:emulator` 80;
  - **`test:two-district-rehearsal:emulator` 28**;
  - `test:classroom-push-drain:emulator` 6;
  - `test:classroom-regrade-report:emulator` 7;
  - `test:challenge-finish` 664.
- `npm run ledger:switches`: 13 hunks, all (d).

**At row 1 alone (tree `8d43a489`, in its worktree).**
- The four platform shards: 5319, 5435, 5467 and 5338.
- Emulator suites:
  - `test:roster-link-deleted-student:emulator` 11;
  - `test:student-deletion:emulator` 46;
  - `test:callable-isolation:emulator` 5;
  - `test:callable-boundaries:emulator` 80.
- The ledger: 8 hunks, all (d).

**Not run.**
- `npm run test:rules`: no rules file changed.
- **`test:break-rehearsal:emulator`:** neither the script nor `tests/integration/breakRehearsal/` is on
  main `0d98233`.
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
  4b: stub with the Google id, name and email) and green with the fix. [Corrected later: 4d is red on main too; it was written after this run.]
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

## Row 3 recut on main `f3156b0b3927023562dc2a7988ade0728235befc` (#851 merged; 21 Dec)

**This is the current row 3.** Rows 1 and 2 are on main through #851. Main was merged into this branch
at `d8766b6`. Its two conflicts, in the suite and the notes, were resolved as main's version plus
SIGNIN-AFTER-MARK's own hunks. After the merge, this branch differs from main only in row 3's four
files.

| Patch | Base | Head (lane) | Tree (base + patch) | sha256 | Size |
| --- | --- | --- | --- | --- | --- |
| `slice-patches/SIGNIN-AFTER-MARK.patch` (commits A, B and C) | `f3156b0b3927023562dc2a7988ade0728235befc` (tree `ec1bd18a0933896b65bb5e1d8304ce6a936a8dc6`) | `d8766b6` | `a5aa8d2f852c97c44808a7fff9bc685f21a459d3` | `402ccd6bd5c643f903fafde50fc21359a6203f26126c4f4b7445b1bf86be0947` | 4 files, +205 −21 |

**Against the old patch:** it applies unchanged. The patch cut on `f3156b0` is byte-identical to the
one on #851's head (sha256 `402ccd6b…0947`), down to its `index` lines, because main's versions of the
four files are #851's. The tree differs from `fb7d6d208d29` only by the other merges on main. The
per-commit patches `.1` (A), `.2` (B) and `.3` (C) are unchanged.

**Gates at `d8766b6`. Everything passed.**
- Lint and `npm run ledger:switches` (5 hunks in `functions/accountsFunctions.js`, all (d), none unexplained).
- `build`, the first-load budget, and `build:firebase`.
- The platform suite in four shards, two at a time: 5403, 5461, 5330 and 5465. No test failed in any
  shard, the answer-history tests (`studentAnswerHistory.test.mjs`) included.
- Emulator suites, one at a time:
  - `test:roster-link-deleted-student:emulator` 20;
  - `test:student-deletion:emulator` 46;
  - `test:student-purge:emulator` 29;
  - `test:challenge-finish` 664.
- No test was touched in this recut, so there was nothing new to mutation-check. The mutations for A,
  B and C were done when each was written (see row 3 above).

## Row 3: its base is now main `ac74496531210f8be47bc076e6a3bfba617af900` (#868 merged 16:49 UTC, 21 Dec)

#868 merged without changes. Main `ac74496` has tree `616132513d75c6eca0c03f102e434268c0ba4302`, the same
as #868's head `9899965`. So the row below stands, with its base named **main `ac74496`**:
- `SIGNIN-AFTER-MARK.patch`, sha256 `6e76ac1150576c913183ac8da6a62d799f4fb5fda171928f2b685b7055afcd05`,
  applies on main `ac74496` and gives tree `c09fbf950d17db1172564fdd212931c1c4b345aa` (re-checked by
  `git apply` on `ac74496`).
- The gates below ran on exactly that tree.

Main was merged into this branch; the merge needed no changes.

**Note from the lead:** the goal-setting lane will add four rows to the same ledger record
(`accountsFunctions.js.json`) with S1b. Whichever lands second re-joins its rows.

## Row 3 recut on #868's head `9899965b3f63e39105e57310b94f172ce4555433` (21 Dec, after #857, #864, #865)

**This is the current row 3.** The cut on `f3156b0` no longer applied: #864 added
`docs/plans/switch-ledger/functions/accountsFunctions.js.json`, a file the patch also added. Main
`c451f27` was merged into this branch at `544da0f`. That file's conflict was taken as main's version,
and this lane's records were joined into it with the ledger tool (`9791b28`).

| Patch | Base | Head | Tree (base + patch) | sha256 | Size |
| --- | --- | --- | --- | --- | --- |
| `slice-patches/SIGNIN-AFTER-MARK.patch` (commits A, B and C) | #868's head `9899965b3f63e39105e57310b94f172ce4555433` (tree `616132513d75c6eca0c03f102e434268c0ba4302`) | lane `9791b28` (= `c451f27` + patch) | `c09fbf950d17db1172564fdd212931c1c4b345aa` | `6e76ac1150576c913183ac8da6a62d799f4fb5fda171928f2b685b7055afcd05` | 4 files, +204 −22 |

**If #868 does not land first:** the same patch applies on bare main
`c451f27ec1bf1a0a81fcde3cc6d143cdc4362b54` (tree `d1018af76e66bb830d5e82b211317b55bd505693`), giving tree
`654a182b5c954933017eda8ed217269d5ad69b76`, file-identical to lane `9791b28`. #868 changes none of this
patch's four files.

**The per-commit patches** `.1`, `.2` and `.3` are not recut. They were cut on `f3156b0`, and `.1` would
meet the same "already exists" on the ledger record. The combined patch replaces them for this base.

**(1) What #864 changed in `functions/accountsFunctions.js`, against these hunks.**
- **Text:** no hunk meets mine. #864 changes three things in that file:
  - `studentSignIn`: its stamp is asked `{ beforeSignIn: true }`;
  - six callables: `refuseUnissuedDistrict(request.auth, { onlyWhenClaimRequired: true })` before
    their first write;
  - `permanentlyDeleteStudent` (`:3197` on `c451f27`): that check at the callable's entry, before
    `runPermanentDeletions`.
  Nothing is in `beginPermanentDeletion` or its `signInAccounts` stage, where my hunks are.
- **Behaviour:** the new refusals all come *before* any write.
  - The deletion's comes before its mark, so a refused deletion marks nothing, reads nothing again,
    and deletes nothing.
  - On the sign-in side, `linkGoogleAccount` (`functions/classroomFunctions.js`, unchanged by #864)
    gives its district refusals (`settleFirstSignInFromRecord`, `recordOfAnotherDistrict`) before its
    transaction. A Google sign-in whose district claim is refused therefore writes no directory entry
    and has no claim: there is nothing for the directory re-read to miss, and nothing it should find.
  - `beforeSignIn` concerns only the ID-and-PIN sign-in (`studentSignIn`), which writes no
    `studentDirectory` entry, so the re-read is unaffected.
  - A refused `assignClaims` after a committed link (the path of test 17) leaves the directory entry
    in place, and the re-read finds it as before.

**(2) The ledger record.** This lane's five rows are joined into main's
`accountsFunctions.js.json` in key order, re-anchored by the tool to the new line numbers.
- Their keys are unchanged, because the hunks are.
- Main's seven rows are untouched; the only change to one is the trailing comma on `d076e57f7181e5f4`,
  which is no longer the last line.
- `npm run ledger:switches -- --base 9899965b3f63…` exits 0.

**(3) The code, test and notes hunks are byte-identical to the audited patch** (the `f3156b0` cut,
sha256 `402ccd6b…0947`). Compared with `@@` line numbers and `index` lines removed, the hunks of
`functions/accountsFunctions.js`, the suite and the notes are the same; only their line numbers
moved. The size changes (+205 −21 to +204 −22) by exactly the ledger file, which is now an edit to an
existing file instead of a new one.

**(4) Gates on #868's head plus the patch.** This ran in a worktree of `9899965` with the patch
applied (tree `c09fbf95`) and a local commit (`838d6c3`, not pushed) so the ledger tool could read it.
Everything passed.
- Lint, and `npm run ledger:switches -- --base 9899965b3f63e39105e57310b94f172ce4555433` (exit 0;
  5 hunks, all (d), none unexplained).
- `build`, the first-load budget, and `build:firebase`.
- The platform suite in four shards, two at a time: 5380, 5413, 5546 and 5406. No test failed in any
  shard, the answer-history tests included.
- Emulator suites, one at a time:
  - `test:roster-link-deleted-student:emulator` 20;
  - `test:student-deletion:emulator` 46;
  - `test:student-purge:emulator` 29;
  - `test:challenge-finish` 665.
- No test changed in this recut, so there was nothing new to mutation-check.

## Row 3 recut on the ledger filing's head `5ec10f9da` (22 Dec)

The integrator ruled that the next ledger filing merges before every waiting cut. That filing is
`slice-patches/LEDGER-FILING-68A1347.patch` on `claude/lane-integrator-housekeeping` (sha256 `0585c96e…a57a969`):
- `git am` of it on main `68a1347a1684cb63ea0524acb934d4ac2c59e113` gives `5ec10f9da`, tree
  `34a8fc62346e960e761a9140f9d408a1d51a48a0`. My own `git am` gives the same tree; its commit hash
  differs only by committer and date.
- It deletes `docs/plans/switch-ledger/functions/accountsFunctions.js.json`, which the taken cut adds
  rows to.

| Patch | Base | Tree (base + patch) | sha256 | Size |
| --- | --- | --- | --- | --- |
| `slice-patches/SIGNIN-AFTER-MARK-ON-5EC10F9.patch` | `5ec10f9da` (tree `34a8fc62346e`) | `447ff3819fc715cef8d54a3c2fe1dd96ebc749e0` | `fc04058c991e227e9aad1dbb0a2f478ca36de184027383da4f0d57e1be7f4292` | 4 files, +205 −21 |

**Against the taken cut** (`SIGNIN-AFTER-MARK.patch`, sha256 `6e76ac11…cd05`), only one file differs.
- **Differs:** `docs/plans/switch-ledger/functions/accountsFunctions.js.json`. It is made again as a new
  file holding only this lane's five rows, in key order. They were regenerated with the ledger tool;
  their keys and boxes are unchanged.
- **Byte-identical, `index` lines included:** `functions/accountsFunctions.js`, the suite
  `tests/integration/rosterLinkDeletedStudent/rosterLinkDeletedStudent.test.mjs`, and the notes
  `docs/plans/switch-ledger/notes/roster-link-deleted-students.md`.
- The taken cut stays in `slice-patches/SIGNIN-AFTER-MARK.patch` for main as it is today.

**Checks on `5ec10f9da` plus this patch** (a worktree). All passed.
- `node scripts/switch-ledger.mjs --base <5ec10f9da>` exits 0: 5 hunks, all (d), none unexplained.
- Lint.
- Emulator suites, one at a time:
  - `test:roster-link-deleted-student:emulator` 20;
  - `test:student-deletion:emulator` 47;
  - `test:student-purge:emulator` 29.
- The 32 platform test files that read the deletion or the switch ledger: 373 passed, 0 failed.

**Next.** Goal setting's S1b re-makes the same record file and lands before this cut in the
integrator's order. Once S1b's re-cut is published, the lead will ask for a second variant joining the
two records. It is not made yet, as instructed.

## Row 3 joined with goal setting's records, on tree `41666d84052c` (22 Dec)

This is the variant for the integrator's order: the ledger filing, then goal setting (S1, S1b, S1c),
then this patch.

| Patch | Base tree | Tree (base + patch) | sha256 | Size |
| --- | --- | --- | --- | --- |
| `slice-patches/SIGNIN-AFTER-MARK-ON-GOALS-41666D8.patch` | `41666d84052c2c3fa962d1711f3d8ec95568c663` | `b19c418a5981523cbf91da745df6911d7a271334` | `83e898b9d515cfb86cd5a4057b067ad50bdf73c4c6fce082fe4803082ec74e7e` | 4 files, +203 −21 |

**The base.** Main `68a1347a1`, then `LEDGER-FILING-68A1347.patch` by `git am` (tree `34a8fc62346e`), then
`S1.patch` (`29ced357ef7e`), `S1b.patch` (`efa310853e4f`) and `S1c.patch` (`41666d84052c`) from
`claude/lane-goal-setting-build` `6acc66f8`, `slice-patches/after-filing-68a1347/`. Their sha256 match the
lead's. Those three are plain diffs with no mail header: `git am` refuses them ("Patch format
detection failed"), so they went in by `git apply --index`, one commit each.

**Files that differ from `fc04058c…` (the cut on the filing alone).**
- `functions/accountsFunctions.js.json` (the ledger record) differs in content. S1b's ten rows are kept
  as they are, and this lane's five are added: 15 rows, in key order. The five keep their keys, boxes
  and words; their line numbers are one higher.
- `functions/accountsFunctions.js` has the same two hunks with the same content and context. Only their
  line numbers moved, by one (`@@ -2933` to `-2934`, `@@ -2950` to `-2951`), because S1b adds one import
  line at line 54. S1b's other edits to the file are in the account merge, from line 3759 on.
- The suite and the notes have identical hunks. Their `index` lines only print one more digit.

**Checks on this tree. All passed.**
- `node scripts/switch-ledger.mjs --base <the S1c commit>` exits 0: 5 hunks, all (d), none without a box.
  It prints 24 "ON THE BASE" notes. They are S1's, S1b's and S1c's own rows, which are the base's here
  and not this patch's. The tool only reminds that they are to be filed under `on-main/` once those
  patches are on main. They fail nothing.
- Lint.
- Emulator suites, one at a time: roster-link 20, student-deletion 48, student-purge 29,
  account-merge 14.
- The platform files that read the deletion or the ledger: 377 passed, 0 failed.
- The full platform suite, the builds and the first-load budget were not run on this tree.

## Status

- Rows 1 and 2 are on main (#851).
- Row 3 (SIGNIN-AFTER-MARK) is ready on today's main (the taken cut), and recut on the ledger filing's
  head `5ec10f9da` (`SIGNIN-AFTER-MARK-ON-5EC10F9.patch`). The variant joined with goal
  setting's records, for the integrator's order, is `SIGNIN-AFTER-MARK-ON-GOALS-41666D8.patch`.
- One question for the owner: retiring `linkStudentToClassroom`.
- Known residual 2 is described and not built.
