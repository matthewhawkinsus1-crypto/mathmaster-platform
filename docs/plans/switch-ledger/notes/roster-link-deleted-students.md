# Lane roster-link-deleted-students: why its boxes

Eight hunks of `functions/classroomFunctions.js`, all **(d) a fix**. Not one of them is behind a switch.

**The fix.** `linkClassroomRosterBatch` reads each roster row in one transaction with its writes.
- A target whose row is gone, or is marked for deletion (`permanentDeletionStartedAt`, `functions/shared/studentDeletionMark.mjs`), is refused `not-found`. A missing row was already refused that way; only the marked row is new.
- An old owner whose row is gone or marked is skipped. It is listed in the result as `skippedStudentIds`, and nothing is written to it.

One hunk is the import of `studentDeletionMark` from `functionsCommon.js`.

**Why (d) and not (b) or (c).** No switch turns this off, and it is a behaviour change, so the box is (d) with its test. The document's rule is "(d) a fix: with the decision or the test". There is no owner decision number yet; the integrator puts this to the owner with the patch.

**The test.** `tests/integration/rosterLinkDeletedStudent/rosterLinkDeletedStudent.test.mjs`, run with `npm run test:roster-link-deleted-student:emulator`:
- Routes 4a, 4b, 4c and 4d are red on `main` (`fb879ab`, and the same code at `0d98233`) and green with the fix.
- Mutation checks (each one red, then restored):
  - the old-owner check removed: 4c is red;
  - the target check put back to a bare `.exists`: 4d is red;
  - the reads taken out of the transaction: 4b is red.
  - the stamp dropped from the stored link, or from the target row, inside the transaction: the
    `stampNewWrites` case is red.
- **One read for all the target rows** (the audit's change 2): the not-found and mapped-class checks
  run in the links' order, with the same refusals as before.
- **The old owner is guarded twice:** by its row read, and by the transaction's query of the stored
  link that the deletion deletes. Removing either guard alone leaves the tests green, and a comment
  in the code says so.

**What changes for a teacher.** Nothing, unless a student is being deleted, or has just been deleted, at the moment of linking. A correction between two living students returns `{ linked, replaced }` exactly as before (the test "a correction between two living students is unchanged").

## The second patch, LINK-GOOGLE-DELETED (five hunks, all (d))

`linkGoogleAccount` (three hunks) and `linkStudentToClassroom` (two hunks), in `functions/classroomFunctions.js`.
Each reads the roster row again in one transaction with its writes:
- `linkGoogleAccount` writes the alias, the directory entry and `linkedEmail`;
- `linkStudentToClassroom` writes the stored link and the Google fields.

A row that is gone, or marked for deletion, gets nothing written in any collection, and the caller is
refused the way a missing student already is:
- `linkGoogleAccount`: `failed-precondition` "That student ID is not on the MathMaster roster yet…", with no claim issued;
- `linkStudentToClassroom`: `not-found` "MathMaster student <id> does not exist.".

**Why (d).** No switch turns this off, and it is a behaviour change. Its test is the same suite.

**Red, then green.** Tests 9, 10, 12 and 13 are red at the first patch and green with this one.

**Mutation checks**, each red, then restored:
- `linkStudentToClassroom`'s mark check put back to `.exists`: test 10 red;
- `linkGoogleAccount`'s mark check put back to `.exists`: test 13 red;
- `linkGoogleAccount`'s reads moved out of the transaction: test 12 red;
- `linkStudentToClassroom`'s reads moved out of the transaction: test 9 red.

**Nothing else changes.** Unchanged behaviour is held by tests 11 and 14. In particular, an account
already linked elsewhere is still refused after the alias is written, as before.

## The third patch, SIGNIN-AFTER-MARK (all (d))

This patch is in `functions/accountsFunctions.js`, at `permanentlyDeleteStudent`'s `signInAccounts`
stage. It has two commits.

**Commit A.** After the mark, the stage runs its first snapshot's own query again,
`studentDirectory where studentId == id`. It adds those entries to the first snapshot's, and their
accounts are revoked, then deleted, like the others.
- The row's `linkedEmail` is *not* read again (the integrator's ruling). `linkGoogleAccount` writes
  the directory entry and `linkedEmail` in one transaction, so no reachable state has only one of
  them. The directory gives the exact uid, and it feeds the protected-email filter.
- Tests 16 and 17 are red without the patch and green with it.
- Mutations: without the directory re-read, tests 16 and 17 are both red; without the revoke, test
  16 is red.

**Why (d).** No switch turns this off, and it is a behaviour change. Nothing changes unless a first
Google sign-in lands while that student is being deleted. The deletion suites pass whole.

**Commit B: an older hole, found by the audit on main.**
- **The hole.** `unlinkStudentAccount` deletes the directory entry, then clears the row's
  `linkedEmail`. If it stops between the two, the row keeps the email. If that Google account then
  links to student B, deleting A looked the email up from A's first snapshot (`getUserByEmail`) and
  deleted B's Auth account.
- **The guard.** On the email path, an email whose `studentDirectory` entry names another student is
  skipped. An email with no directory entry is looked up and deleted, as before (test 19).
- **Tests.** Test 18 builds that state with the real unlink, made to stop before its row update, and
  the real link of the same account to B.
  - It is red on main's deletion code, which is also row 2's, and red at commit A: B's account was
    deleted.
  - With the guard it is green: B's account survives with its claim, and A's own ID-and-PIN account is
    still deleted.
  - Mutation: without the guard, test 18 is red.
- **Unchanged.** The deletion suites pass whole: student-deletion 46, student-purge 29.

**Commit C: the guard tightened (the audit's addition).**
- The guard now skips an email only when its directory entry names a *non-empty* student id that is
  not the deleted one.
- An entry with no `studentId` is legacy or broken data, since every writer sets it. It is looked up
  and its account deleted, as before. Test 20 covers it: red at commit B, green with C, and red again
  under the mutation that brings back commit B's comparison.
