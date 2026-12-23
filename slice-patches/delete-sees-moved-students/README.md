# Delete: a lesson a moved student has worked in cannot be deleted

- **Base:** `main` `0d0883f236ff`, which has the setup guard (#944).
- **Patch:** `delete-sees-moved-students.patch`, sha256 `456228c17384938819e9d264b96798ba8aea064e9411a2c3891eca7dc795999c`, resulting tree `23d843de185c`
- **Owner's yes needed:** none. No new words, no switch.
- **What it does and its reads:** `docs/plans/switch-ledger/notes/delete-sees-moved-students.md`, inside the patch

**Before.** Delete looked for work in the lesson's own classes. If the only student who had worked in an ordinary lesson had moved to another class, Delete said nobody had worked on it and removed the lesson.

**After.** The server looks at every student. Delete is refused with the sentence it already had, which offers Archive.

**Deploy.** Functions only. First load: 0 bytes; the built page is identical.

**Checks.** Faults planted: 5 of 5 make a unit test fail. The tests run the real `getAssignmentEvidenceSummary` and `manageAssignmentLifecycle` on a database in memory. One line of `testCycleSecureWorkflowWiring.test.mjs` quoted the old read by class; it now holds the new read to the same rule and allows no other. No browser walk, because the page does not change. Lint and build pass; the switch ledger exits 0.

**Audit eight: TAKE.** On the Firestore emulator, without this patch a moved student's lesson was deleted for all six kinds of work; with it, every one was refused. The test for each kind was added after that audit, as it asked.

**Full test run:** the first, on the earlier base, had one failure in 22,231 tests. `singleClassGuard.test.mjs` pins how many queries of the students go by a single class, and that count may only go down. This patch removes one, so the test asked for its number to be lowered: 5 to 4 for `authoringFunctions.js`, 30 to 29 in all. That is done. On this base: 22,289 tests, 22,287 passed, 0 failed, 2 skipped.
