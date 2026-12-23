# Delete: a lesson a moved student has worked in cannot be deleted

- **Base:** `main` `c9734b4b6bbe` with `setup-edit-guard.patch` on it (tree `e024e3a77cf9`). It does not need `setup-review-own-changes`; all six teacher patches merge cleanly together.
- **Patch:** `delete-sees-moved-students.patch`, sha256 `864d3cd1c607436cac8b49ea62e46cb3bcf1721d9e62107b0fb1f5f38a49e57d`, resulting tree `84565311821c`
- **Owner's yes needed:** none. No new words, no switch.
- **What it does and its reads:** `docs/plans/switch-ledger/notes/delete-sees-moved-students.md`, inside the patch

**Before.** Delete looked for work in the lesson's own classes. If the only student who had worked in an ordinary lesson had moved to another class, Delete said nobody had worked on it and removed the lesson.

**After.** The server looks at every student. Delete is refused with the sentence it already had, which offers Archive.

**Deploy.** Functions only. First load: 0 bytes; the built page is identical.

**Checks.** Faults planted: 4 of 4 make a unit test fail. The tests run the real `getAssignmentEvidenceSummary` and `manageAssignmentLifecycle` on a database in memory. One line of `testCycleSecureWorkflowWiring.test.mjs` quoted the old read by class; it now holds the new read to the same rule and allows no other. **Not run:** the Firestore emulator, which this container does not have, and no browser walk, because the page does not change. Lint and build pass; the switch ledger exits 0.

**Full test run:** running.
