# Audit six: verdicts

Independent audit lane for the integrator, beside audit four. Newest first. Every number below is this lane's own unless it says otherwise.
Product code and tests are never changed here; what is owed is listed for the lane that made the patch.

Queue: 1. teacher-boundary fixes (1c, 1a, 1b, 2), not delivered yet; 2. the twelve fixes of `claude/lane-review-rules-reads`, not delivered yet;
3. the operations fix wave, below; 4. LIVE-CHALLENGE-SOUND, not delivered yet; 5. the moving-explanations and guided-notes slices, not delivered yet.

## Operations fix wave (`claude/lane-review-operations` at `4d3bab2ed`)

**IN PROGRESS: the verdicts below are provisional.** The platform suite and most emulator suites are still running.

All six sha256 values match the lane's README, and all six trees match when applied in order on `dc3ce3280282`.
**On main `30508f5c2ae3` the wave does not apply with `git am`:** patch 2 stops at its second commit, because main now has its own switch-ledger
records for `accountsFunctions.js`, `authoringFunctions.js` and `mathPathFunctions.js` (pull requests 888 to 890). No product file conflicts.
I rebuilt it on main by keeping both sides' ledger entries: tree `14ed91a67e29`, and the ledger passes there. Runs marked "on main" are of that tree.

| # | Patch | sha256 | Tree on the lane's base | Verdict | Owed |
| --- | --- | --- | --- | --- | --- |
| 1 | SIGN-IN-GUIDE | `0d4b61818f6e` | `17aa1e21ae93` | **TAKE** | Nothing. Applies on main as it is (tree `397d8e5c5b0c`) |
| 2 | LOGGER-MESSAGE-KEY | `b3a2fc33ef4c` | `e62c26ef9d96` | **TAKE WITH CHANGES** | Re-cut on current main, both sides' ledger entries kept; update the district jobs suite (below) |
| 3 | WEEKLY-PATH-FAILS-LOUD | `e98b04f40dac` | `6dd97ad61e5c` | **TAKE WITH CHANGES** | Re-cut; update the district jobs suite; two test gaps (below) |
| 4 | CLASSROOM-TOKEN-REVOKED | `de8610e9a28e` | `6aa9087df254` | **TAKE WITH CHANGES** | Re-cut; the two Classroom stubs (below) |
| 5 | RUNBOOKS | `457e0cb22b3d` | `60219e76dd4f` | **TAKE WITH CHANGES** | Four changes to `restore-one-student.md` (below) |
| 6 | DESIGNS | `9d8b134ef916` | `3ef5887497c3` | **TAKE** | Nothing. Options only; its three questions are the owner's |

### What I read and found

- **1.** Documents and one test. The address is now a placeholder; the guide points at the release tool.
- **2.** Compared both versions of all 16 files as syntax trees: 81 `message` keys renamed to `error`, each inside a logger call, and nothing else changed. No call now has two `error` keys.
  The new test also passes on main, so pull requests 888 to 890 added no new case. No teacher or student sees a change.
- **3.** Every class still gets its turn, then the run fails with one line. With several districts the wrapper also ends as a failure, so the failure is not swallowed there. No retry is turned on.
  **Owed:** the tests prove the job fails only when a class throws. Two planted faults stayed green: deleting the line in `publishWeeklyPathGrades` that counts a returned failure
  (a cut-short week, or grades Classroom refused), and dropping `RETURN_PENDING` from `classRunFailure`. The code is right today; one job-level case with a refused grade, and one `RETURN_PENDING` case, would hold it.
- **4.** Only `invalid_grant` marks the connection, and a failure to write the mark does not stop the grade's own record. No screen reads the stored value.
  For whoever builds the home notice: a push that started before a teacher reconnected can mark the new connection `reconnect_required`. Nothing shows it today.
- **5.** I ran the restore script as printed, on the emulator with two databases and ids containing dots: the compare writes nothing, and the restore replaces only that assignment. **Owed:**
  1. The script saves the student's record into `functions/`, inside a clone of a public repository. `.gitignore` does not cover it, and `firebase.json` would package it with a functions deploy. Save it outside the clone.
  2. The page should say what is not restored: the assignment's entries in `sectionRecoveryByAssignment`, `dolGradesByAssignment`, `classworkGradesByAssignment` and `teacherGradeOverridesByAssignment`, and the separate Recovery draft (`…-recovery`). In my run none of these came back.
  3. Say that the student should close the assignment on every device first. Not run: whether an open device writes over the restore.
  4. Write the grade record and its `responseDetail` in one batch, as the app does. The script writes them one after the other, so a stop between them leaves a grade without its answers. (Raised by audit four; I confirmed it by reading both.)
  - `rollback.md` gives the same raw rules command the release tool prints. AGENTS.md says never to use it alone, and the page does say "only together with the website". It should also say this is the one exception to that rule (audit four's point).
- **6.** Documents only.

### The district jobs suite goes red

`test:district-jobs:emulator`, with the whole wave on main: 10 pass, 5 fail. The lane's page does not list this suite.
Four failures are the weekly job now ending as failed, because the suite's Classroom stub returns no coursework id. One pins the log field `message`, now `error`.
The product behaviour looks right; the suite has to be updated with the patches. Plain main passes it, 15 of 15, so the wave causes them. With LOGGER-MESSAGE-KEY alone (on the lane's base) 14 pass and 1 fails: test 8, the log field. The other four (tests 1, 2, 7 and 9) are the weekly job's, so patch 3 owes them.

### The Live Challenge finish suite goes red (patch 4)

`npm run test:challenge-finish`, with the whole wave on main: 669 pass, 5 fail, all in `tests/integration/classroomPushPacing.test.mjs`. Plain main passes that file, 7 of 7.
The suite's Classroom stubs have no `noteRevokedAuthorization`, so both grade triggers throw. The deployed module has it, so this is a test gap, not a product fault.
With that function added to the stubs in `canonicalPersistenceHarness.mjs` and `testCycleCertificationHarness.mjs`, in a scratch copy, the file passes 7 of 7. **Owed with patch 4.**

### Planted faults

Red, as they should be: the job no longer fails; the mark removed from the whole-lesson trigger, the section trigger and the weekly sync (one each); any refusal marks the connection; one logger field put back; an address put back in the guide.
Green, so not held: the two named under 3.

### What I ran

- Done: the switch ledger for each patch against its parent, with the worktree at the patch's head, and for the stack on main: all pass. Lint on main: no errors seen in the output I kept, warnings only.
  `tests/tools` on main: 2,029 pass, 0 fail. The four test files the patches add or change, on the lane's base: 20 pass, 0 fail.
  Emulator suites on main: teacher tokens 4 pass; lesson import 6 pass; district jobs as above.
- Running: `npm run test:platform` on main, and about 20 other emulator suites.
  Classroom push drain and callable boundaries exited 2 when two emulators started together; they are being run again alone and count as not run until then.
- Not run: the browser drivers these patches can reach (the workflows `live-challenge-option-b` and `student-pass3-emulator-journeys`); any Google or production call.
