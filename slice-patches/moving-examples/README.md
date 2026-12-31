# Moving examples (track 13): the form, the player, the first lesson

Base: `225bf1b91d` (the tip of `claude/lane-after-release-set`) with its trial, 02 to 60, applied by `git apply --index` in file-name order: tree `0dfd339e0660`, the trial folder still in it.

**NOT READY.** The audit said TAKE on all three at 19:39 UTC on 30 December, on 02 `e5430a2d6e25` and 03 `023cc5802dbf`. The whole suite then found one red on that tree, so 02, 03 and the workflow file were cut again. The whole suite has not run on the new cuts yet.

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
| `03-ALGEBRA-1-M3-T1-L1.patch` | `d43525c2b66ff466c108a6a2c6564626889d3eb8bfeb756a70bfa88ffb5c7d05` | `f68825d3461e` | 34 examples for 66 questions of Algebra 1, Module 3, Topic 1, Lesson 1 and its Honors copy |

**The audit: TAKE on 01, 02, 04 and the workflow file, on the sums here.** 03 has the two small changes it asked for later and waits for its word, with 05 to 10.

| File | sha256 | Tree after | What it is |
| --- | --- | --- | --- |
| `04-TEST-BELOW-MINUS-60.patch` | `0008e4ca0e0f4d6ada05991377f9325f8abba5c436a30037e027b67460b6a97e` | `b207024dc7dc` | tests only: the gap the audit named |
| `05-FORM-READS-A-LETTER-BEFORE-A-BRACKET.patch` | `a0472bec8afb4901152bccd8d959d24b0aa6021591c191c72e44d22040188b09` | `24137b721f5d` | `4x(x - 1)` multiplies. `f`, `g` or `h` before a bracket with no rule is a fault (the audit's change). The checker is no longer slow on roots |
| `06-A-NUMBER-ONLY-WHERE-IT-IS-ONE.patch` | `0a6734fbafc4488333e8c0830fcf9bf8397b9316da735c78f568eab4d3732b11` | `b87919b2495d` | **the guard: please read closely.** A number answer is not found in a power, unless the question asks for powers, or in "one over". A lesson's own card is asked what the card in words is asked. An answer is found however it is written: a root, a built fraction, a decimal |
| `07-WHAT-IS-DRAWN-RIGHT.patch` | `c62e72c5aef7ef1f81730081340b0981b4d002587c0c14024eb3c84a5ca7f2dc` | `ffd132339d38` | matrices stay on one line, fractions do not touch, a half-open interval must be written so that the app draws it right |
| `08-THE-WALK-SEES-MORE.patch` | `a04a4a662099d5c4aedc23a56f5ef0492f889af4d5c8ccb2031840f667e86677` | `b1100744d380` | the browser walk watches examples with powers and fractions, and sees a bracket with no other half. **Not run yet** |
| `09-SECOND-EXAMPLES-FOR-WARM-UPS.patch` | `be3ffebd334204709a162004c12576e82cdc6c94b6ecfdefbaed450a58429e8d` | `e3afe35454fc` | three more examples: one was not enough for four Warm-Up questions |
| `10-THE-PARTS-OF-A-PLAN-AGREE.patch` | `c2d3c1fcef3cf4b59371779a919763eeca3bbfc7a7be0ce483f0a88202173edf` | `bbfc6333b9b3` | the checker ties the problem, its working and the spoken answer; tries 60 assignments where a class shares its numbers; follows a borrowed card; keeps an example away from the lines of its own lesson |
| `workflow/WORKFLOW-WRITTEN-MOVING-EXAMPLES.patch` | `cf807cce5201b0b647220e6ba39ededed65127170d2eeeda4991e1cf83eacf17` | `407be586f7b1` on 10 | **for the integrator to place, not before 02; needs the owner's yes.** One step more in job `student-replays`, about a minute, its row in `pass3BrowserDriversInCi.test.mjs`, and its driver in `scripts/lib/ciAreas.mjs` |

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

## Ran on the cuts of 23:50 UTC

- The 30 tests of the plans and the player. Ledger 0 after 10 and after the workflow file, from both bases. `git apply --index` and `git am` give the same trees. Each new part was broken once and its test was red.
- **Every lane's plans on this checker, 537 in 21 files:** eight faults left; each lane is told its own.
- **On the launch line's posted end** (`d2941fbe7e47`): all apply as they are, `c0718f0f1028` after 10, `65284de127fa` after the workflow file, ledger 0 from main.
- **Every test that names a file these patches change:** 224 files, 2,634 of 2,634.
- **Queued on `407be586f7b1`:** the new walk, `student-replays`, the whole suite with `tests/tools`, the switch-off build.

## Ran on the cuts of 23:20 UTC (before the last changes in 03, 06 and 10)

- **Every test that names a file these patches change:** 224 files, 2,632 of 2,632, before the last line of 10 was mended (the checker looked at an answer that is never drawn). After it: the 28 tests of the plans and the player. Ledger 0 after each file.
- Each part of 05, 06, 07 and 10 was broken once, and its test was red each time.
- **Every lane's plans on this checker, 537 in 21 files:** four faults, each real or answered by one word (`notUsed`).
- **On the launch line's posted end** (`d2941fbe7e47`, `0efb9ca4b`): all apply as they are, `9b8b91820307` after 10, `0cac1333083b` after the workflow file; ledger 0 from `23f5bdcca`, which is main.
- The switch-off build was the base's, 746 files, on the tree before 05.

## Ran on the cuts before (03's tree `40b4b467884b`)

- Near tests on 03's tree: 103 of 103, `switchLedger`, `ciPlan` and `workedExamplePlayer` among them. Ledger 0, from both bases, after each.
- Five more breaks of the checker, each red (11 of 01 and 12 of 02 before).
- **Switch off: the built site is the base's, byte for byte,** 746 files; first load 0 / 0 / 0.
- **Browser, on exactly these cuts** (sealed rig `8590bdb9345e`, nothing outside reached): all 34 examples played to the end at 1366 by 768 and at 360 by 740, 68 watches; every edge case passed; today's two moving checks passed with them.
- **Minutes for CI:** the new check as CI would run it took 57 seconds.
- The whole unit suite, 3,006 files, 164 of them `tests/tools`: **one red**, told at the top.
- **Rehearsed on the launch line's posted end** (`ae1bfe9d3e2f`, `eb49e40c0`): all three apply as they are, end tree `5af9fc001816`, ledger 0 from `23f5bdcca`, 58 of 58 near tests. No browser and no whole suite there.
- **Not run:** emulator suites, Safari, Firefox, the other browser jobs, a signed-in student in the whole app. No Spanish-speaking teacher has read the Spanish.

**Withdrawn:** 01 `5e6276632736`, `628851e9a842`, `b5df0491a1d7`; 02 `a2c52ad39e01`, `e5430a2d6e25`; 03 `62306a5b5cd4`, `09e49fd22aad`, `023cc5802dbf`; workflow `a75c4c924bd2`; 03 `7dc9e1be421b`.
