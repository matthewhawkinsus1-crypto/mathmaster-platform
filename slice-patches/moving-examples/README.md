# Moving examples (track 13): the form, the player, the first lesson

Base: `225bf1b91d` (the tip of `claude/lane-after-release-set`) with its trial, 02 to 60, applied by `git apply --index` in file-name order: tree `0dfd339e0660`, the trial folder still in it.

**NOT READY.** The audit said TAKE on all three at 19:39 UTC on 30 December, on 02 `e5430a2d6e25` and 03 `023cc5802dbf`. The whole suite then found one red on that tree, so **02, 03 and the workflow file are cut again and wait for the audit.** 01 and 04 are the same files.

**The red, and what changed (21:10 UTC).** Whole suite on `40b4b467884b`: 28,326 tests, 28,323 pass, 1 fail, 2 skipped; lint 0. The red was `workedExamplePlayedWhenWanted.test.mjs`: it reads the rebuild list in `QuestionEngine.jsx` as a plain list, and 02 had a second list inside it.

- 02, `QuestionEngine.jsx`: two whole lists, one for on and one for off. That test is not changed.
- 02, its own test: it spelled out the old line. It now holds that the two lists differ by the written example alone, and is red with it left out.
- The workflow file: `ciAreas.mjs` names the new driver and its page, so a change to them alone runs the job. `ciDriversInTheirArea.test.mjs` was red without it.
- 03: the same examples; only the tree under it moved.

Each file is one plain change. `git apply --index` and `git am` give the same trees. In this order:

| Patch | sha256 | Tree after | What it is |
| --- | --- | --- | --- |
| `01-PLAN-FORM-AND-CHECKER.patch` | `10461c354bd9f1075362719f15c716b0a433024e45e9418591933354f768050f` | `6dfb800e415c` | the form a writer fills in, and the program that checks it |
| `02-THE-PLAYER-SHOWS-ONE.patch` | `a8f3c856fcae40730504e3db102f4aecf9e0c0c2eda227ad71d33fc4485f36d4` | `d6b829a83459` | a question shows the example written for it |
| `03-ALGEBRA-1-M3-T1-L1.patch` | `7dc9e1be421b586a7c5abf895b32ad3721723d5031dc8a65f3d8c8fa14690c97` | `fcb58bcf5d27` | 34 examples for 66 questions of Algebra 1, Module 3, Topic 1, Lesson 1 and its Honors copy |

**After them, each a file of its own, neither audited yet:**

| File | sha256 | Tree after | What it is |
| --- | --- | --- | --- |
| `04-TEST-BELOW-MINUS-60.patch` | `0008e4ca0e0f4d6ada05991377f9325f8abba5c436a30037e027b67460b6a97e` | `fd9d02ac502c` on 03 | tests only: the gap the audit named. Red with that half of the walk taken out |
| `workflow/WORKFLOW-WRITTEN-MOVING-EXAMPLES.patch` | `cf807cce5201b0b647220e6ba39ededed65127170d2eeeda4991e1cf83eacf17` | `5ac6a60f652e` on 04 | **for the integrator to place, not before 02; needs the owner's yes.** One step more in job `student-replays`, about a minute, its row in `pass3BrowserDriversInCi.test.mjs`, and its driver in `scripts/lib/ciAreas.mjs`. With the step gone, or sent to the wrong server, that test is red. The whole job has not run with it yet: queued |

- **Switch:** `MOVING_EXPLANATIONS`, off. **No server function.**
- **Changed in the app, by 02:** `QuestionEngine.jsx`, `examplePlayer.js`, `WorkedExamplePlayer.jsx`. `MovingBoard.jsx` and `movingStage.js` are not touched. No existing test was changed.
- **The guide for writers:** `docs/plans/2026-12-30-moving-examples-writers-guide.md`.
- **One question has none:** `m3l1h-cw-2` (Honors) asks why both sides may not be multiplied by 0, and any example would answer it.

## What the audit asked, and what was done

Audit of track 13, 30 December, 19:17 UTC: TAKE WITH CHANGES on the cuts before these. It had solved all 34 problems by hand first; all 34 answers agreed. Its nine changes, all made:

1. **01:** `sameSolutions` looks out to a million on both sides, and finds a square that touches zero without crossing it. The audit's four cases are tests, with six more.
2. **All:** one plain change each.
3. **02:** the ledger is 0 in one step from `9c9f13f819e7`, and from the trial base. No joined record was needed: my line stood beside an older change, and now stands elsewhere.
4. **02:** the "file that comes late" check waits until the question has stopped waiting, and is red if nothing is offered.
5. to 9. **03:** six rewordings, in English and Spanish. Which examples and how stays in messages.

Its "not conditions" are made too, but for the CI line, which is with the lanes lead.

## Ran on the cuts of 21:10 UTC

- Ledger 0 after each file, from both bases. The three tests named above: 14 of 14.
- **On the launch line's posted end** (`ae1bfe9d3e2f`, `eb49e40c0`): all five apply as they are, `731d6a34c207` after 03 and `9b91ad3bead0` after the workflow file, ledger 0 from `23f5bdcca`.
- **Running:** the switch-off build against the base's, 217 near test files, lint.
- **Queued, on the end tree `5ac6a60f652e`:** the whole job `student-replays` with the new step, then the whole suite with `tests/tools`.

## Ran on the cuts before (03's tree `40b4b467884b`)

- Near tests on 03's tree: 103 of 103, `switchLedger`, `ciPlan` and `workedExamplePlayer` among them. Ledger 0, from both bases, after each.
- Five more breaks of the checker, each red (11 of 01 and 12 of 02 before).
- **Switch off: the built site is the base's, byte for byte,** 746 files; first load 0 / 0 / 0.
- **Browser, on exactly these cuts** (sealed rig `8590bdb9345e`, nothing outside reached): all 34 examples played to the end at 1366 by 768 and at 360 by 740, 68 watches; every edge case passed; today's two moving checks passed with them.
- **Minutes for CI:** the new check as CI would run it took 57 seconds.
- The whole unit suite, 3,006 files, 164 of them `tests/tools`: **one red**, told at the top.
- **Rehearsed on the launch line's posted end** (`ae1bfe9d3e2f`, `eb49e40c0`): all three apply as they are, end tree `5af9fc001816`, ledger 0 from `23f5bdcca`, 58 of 58 near tests. No browser and no whole suite there.
- **Not run:** emulator suites, Safari, Firefox, the other browser jobs, a signed-in student in the whole app. No Spanish-speaking teacher has read the Spanish.

**Withdrawn:** 01 `5e6276632736`, `628851e9a842`, `b5df0491a1d7`; 02 `a2c52ad39e01`, `e5430a2d6e25`; 03 `62306a5b5cd4`, `09e49fd22aad`, `023cc5802dbf`; workflow `a75c4c924bd2`.
