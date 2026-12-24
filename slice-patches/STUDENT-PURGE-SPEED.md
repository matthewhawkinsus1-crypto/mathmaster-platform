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
| The run | 64 minutes | 916,651 | 686 MB |

On the scratch copy of the real database, without this patch, the plan took 13 h 40 and the run 22 h 31. Those were a real database and these are not, so the two cannot be compared exactly. The calls to the sign-in service, a handful a student, had no time added.

**The same result as `main`, record for record.** 15 made-up students (8,889 records), 75 ms added to each call, the merged code without the patch and then with it, alone on the machine. The plans, the runs and everything left in the database afterwards are identical.

| 15 made-up students | Without the patch | With it |
| --- | --- | --- |
| The plan | 40 min 51 s, 33,875 calls | 2 min 29 s, 27,247 calls |
| The run | 47 min 13 s, 36,775 calls | 2 min 54 s, 29,125 calls |
| Memory at most, both together | 173 MB | 316 MB |

What is new since the first cut (tree `41de47d0f2b9`): the base, tests, and words in the note. No server code.

## The same patch for `main` after #928, #954 and #988

- Base tree: `1429c922c794c39a8c3726fc8ee51272476b7469`
- Apply: `git apply --index slice-patches/STUDENT-PURGE-SPEED-after-988.patch`
- Patch sha256: `60d19b1ca49cc90f079aa98d5929b0600c33b7d95a033368f94a8a538261790d`
- Tree after: `e22434cfb1c2b6833240c1d618bc70c6b1fbc5e8`

Every changed line of code and test is the same. Only the ledger's files for `accountsFunctions.js` and `liveChallengeClassPoints.mjs` differ, because #988 records its own changes there too.
