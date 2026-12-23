> **Superseded by `../restack-5083a3cd/`: 4 here no longer applies on the newest main. The other files are the same there.**

# The solver chain on main `c31cb695c453` (23 December 2026)

Main took #948 (a reopened Warm-Up) and #941 (content fixes) at 16:32 UTC. Ten of the thirteen, the alternative records and the letter pair are the same files as in `../restack-0d0883f2/`. **Three are cut again: 3A, 3B and 5E.** Audit three CONFIRMED the three new files on this main at 17:02 UTC. No product line of ours changed in any of them.

| Cut | sha256 | What is new |
|---|---|---|
| 3A | `a6f885a95177...` | The ledger record of `submissionIngestion.mjs` (both sides' rows kept, in key order); one paragraph in the note; one test, and its import |
| 3B | `6d943029fc16...` | Context only: main added a name to one import line beside ours in `gradingFunctions.js`, and rows to its ledger record. Every added and removed line is the same as before |
| 5E | `5337062bc454...` | Context only: the same import line in the tests' `fakeServer.js`. Every added and removed line is the same as before |

**The new test in 3A** (audit three's suggestion): work the server holds for a teacher (#939) is held the same when it carries a solver flag. Five kinds of held work, in Classwork and Practice, every shape of the flag, district switch on and off: the same reason, no record, no evidence, nothing of ours. A control with work the server can read is marked and carries the flag. When a planted fault lets the flag through the refusal, that test alone goes red.

**#948 beside our record:** main's change decides whether a late Warm-Up answer is kept. Our flag is never admitted on a Warm-Up, so the two do not meet. `teacherHadWarmupOpen` is in both files as main wrote it.

Trees and full hashes: `ROWS.txt`. Last trees: thirteen `31abebdf3ada`; with the alternative records `ab85c4ec4ed2`; the letter pair on the thirteen `1341e16d64ca`, on main alone `c5cdd030f375`. Switch ledger exit 0 at each step, and for the alternative form against main.

Order and landing forms: `../restack-c9734b4b/README.md`. The teacher's setting once students have work: `../restack-0d0883f2/README.md`. Existing checks the cuts edit: `../restack-2e9ff54b/EDITED-CHECKS.md`, unchanged.

## Results on this main

| Check | The thirteen (`31abebdf3ada`) | The letter pair on main (`c5cdd030f375`) |
|---|---|---|
| Near tests, with main's own changed ones | 807 pass, 0 fail | 582 pass, 0 fail |
| CI's tool-test job | 21 of 21 commands exit 0 | 21 of 21 commands exit 0 |
| First load by content, switch off | 0 files differ on all three pages | 0 files differ on all three pages |

Not finished: our own check in the new student view, CI's browser lists, the 38 emulator suites and the platform suite.

**Kept for 3A's next cut, not a condition** (audit three, 17:02): `../wip/3A-at-its-next-cut-two-more-kinds-of-held-work.diff`. The held-work test stops at one of the three places the server holds an answer; two more kinds (work that does not parse, a family pin that does not reproduce) reach the other two. With a fault planted at each of the three, the test goes red. Test only; 17 of 17 pass on 3A as it is.
