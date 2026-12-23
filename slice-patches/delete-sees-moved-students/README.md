# Delete: a lesson a moved student has worked in cannot be deleted

- **Base:** `main` `c9734b4b6bbe` with `setup-edit-guard.patch` on it (tree `490ac156e5aa`). It does not need `setup-review-own-changes`; all six teacher patches merge cleanly together.
- **Patch:** `delete-sees-moved-students.patch`, sha256 `bc3096236256b45aec7997b6b982ea8719f45ed2c73e3461bce92ba92e445557`, resulting tree `ebc01b60a448`
- **Owner's yes needed:** none. No new words, no switch.
- **What it does and its reads:** `docs/plans/switch-ledger/notes/delete-sees-moved-students.md`, inside the patch

**Before.** Delete looked for work in the lesson's own classes. If the only student who had worked in an ordinary lesson had moved to another class, Delete said nobody had worked on it and removed the lesson.

**After.** The server looks at every student. Delete is refused with the sentence it already had, which offers Archive.

**Deploy.** Functions only. First load: 0 bytes; the built page is identical.

**Checks.** Faults planted: 5 of 5 make a unit test fail. The tests run the real `getAssignmentEvidenceSummary` and `manageAssignmentLifecycle` on a database in memory. One line of `testCycleSecureWorkflowWiring.test.mjs` quoted the old read by class; it now holds the new read to the same rule and allows no other. No browser walk, because the page does not change. Lint and build pass; the switch ledger exits 0.

**Audit eight: TAKE**, once the full run is clean. On the Firestore emulator, without this patch a moved student's lesson was deleted for all six kinds of work; with it, every one was refused. The test for each kind was added after that audit, as it asked.

**Landing.** Merge the guard first. If both go in one branch, the ledger stops against `main`: run it with `--write-pending --prune` and box the three hunks it lists.

**Full test run:** running.
