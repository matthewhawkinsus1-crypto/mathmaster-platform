# The solver chain on main `c31cb695c453` (23 December 2026): THE CHAIN TO USE

Main took #948 (a reopened Warm-Up) and #941 (content fixes) at 16:32 UTC. Ten of the thirteen, the alternative records and the letter pair are the same files as in `../restack-0d0883f2/`. **Three are cut again: 3A, 3B and 5E.** No audit has read the three new files yet. No product line of ours changed in any of them.

| Cut | sha256 | What is new |
|---|---|---|
| 3A | `a6f885a95177...` | The ledger record of `submissionIngestion.mjs` (both sides' rows kept, in key order); one paragraph in the note; one test, and its import |
| 3B | `6d943029fc16...` | Context only: main added a name to one import line beside ours in `gradingFunctions.js`, and rows to its ledger record. Every added and removed line is the same as before |
| 5E | `5337062bc454...` | Context only: the same import line in the tests' `fakeServer.js`. Every added and removed line is the same as before |

**The new test in 3A** (audit three's suggestion): work the server holds for a teacher (#939) is held the same when it carries a solver flag. Five kinds of held work, in Classwork and Practice, every shape of the flag, district switch on and off: the same reason, no record, no evidence, nothing of ours. A control with work the server can read is marked and carries the flag. When a planted fault lets the flag through the refusal, that test alone goes red.

**#948 beside our record:** main's change decides whether a late Warm-Up answer is kept. Our flag is never admitted on a Warm-Up, so the two do not meet. `teacherHadWarmupOpen` is in both files as main wrote it.

Trees and full hashes: `ROWS.txt`. Last trees: thirteen `31abebdf3ada`; with the alternative records `ab85c4ec4ed2`; the letter pair on the thirteen `1341e16d64ca`, on main alone `c5cdd030f375`. Switch ledger exit 0 at each step, and for the alternative form against main.

Order and landing forms: `../restack-c9734b4b/README.md`. The teacher's setting once students have work: `../restack-0d0883f2/README.md`. Existing checks the cuts edit: `../restack-2e9ff54b/EDITED-CHECKS.md`, unchanged.

Finished on this main so far: the solver's own platform tests, the switch-ledger test and main's `serverDecidesEveryMark`, 157 pass, 0 fail.
