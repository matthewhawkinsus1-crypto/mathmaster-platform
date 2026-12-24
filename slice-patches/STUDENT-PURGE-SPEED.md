# The student purge in less time

A patch for `main`, on top of the merged deletion fix (#966). Second cut. Not merged.

- Base: `main` at `df50a21a8` (tree `1219022437d2`)
- Apply: `git apply --index slice-patches/STUDENT-PURGE-SPEED.patch`
- Patch sha256: `faf206cc9aef89b728308598b4bc0f77d2d2fe7198e8d17ddb353a90adaa5630`
- Tree after: `13100cd305550f0d755586c9b47ea81adb29e97f`

It deletes and rewrites the same records, several at a time. Why each change, and what was measured: `docs/plans/switch-ledger/notes/student-purge-speed.md` (in the patch).

**The times are an estimate for a real database, not a measurement of one**: made-up students in the emulator, 75 ms added to each call (`slice-patches/purge-timing`). The rehearsal on a scratch copy is the measurement.

| 200 made-up students, 284,619 records | Time | Calls | Memory at most |
| --- | --- | --- | --- |
| The plan | 68 minutes | 848,433 | 737 MB |
| The run | being measured | | |

What is new since the first cut (tree `41de47d0f2b9`): the base, tests, and words in the note. No server code.
