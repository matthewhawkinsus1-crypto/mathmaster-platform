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

**The check after a run (`--verify`)**, in a process of its own: 16 minutes, 296,519 calls, 530 MB at most (322 MB of it was there before the check began, mostly the harness's own list of names). 200 made-up students had been deleted by the tool's own plan and run, and 200 who stay had 269,408 records. All five lines passed. It is an estimate too. The harness gave the names in each collection from a list, because the emulator reads all it holds to answer that; with 8 and 8 students both ways gave the same five lines, but the emulator's own answers took more memory (267 MB against 172 MB), so a real check may need somewhat more than 530 MB.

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
- On the real `main` after #988 (`8397800f1`, tree `e27e20318380`, one line more in a browser test's stand-in): tree `adf6ade0f36003cf07b175d4de82b139a516a13b`. That is #990's head.

Every changed line of code and test is the same. Only the ledger's files for `accountsFunctions.js` and `liveChallengeClassPoints.mjs` differ, because #988 records its own changes there too.
