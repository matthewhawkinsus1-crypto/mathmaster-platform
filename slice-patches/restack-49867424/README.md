# The solver chain on main `498674247c56` (24 December 2026): THE CHAIN TO USE

**Superseded by `../restack-df50a21a/` (3B is cut again there). Kept for its results.**

Main took #964, #925 and #926 since `5083a3cd6aac`. Nine of the thirteen, the alternative records and both letter files are the same files. **Three no longer applied and are cut again, and 5E, which applied, no longer worked:**

| Cut | sha256 | What stood in the way | What changed in ours |
|---|---|---|---|
| 4, the teacher's setting | `145b720223d9e4966d07f6bd3299770c6a7b80016a3dbf1d4ee2cd05241ab9fb` | #926 added an import beside ours in `LessonPreflightModal.jsx` | nothing: every added and removed line is the same |
| 5C, the button | `1917594013c6512d7b6b0eca015997d300ea68a799b8a0a855a429e9a7ddbb96` | #925 added rows to the ledger record of `QuestionEngine.jsx` | one record row is written a few places lower, in key order; no line of code |
| 5D, the student's lesson | `88fc633ec70884b5dd3b6ccae1325689c1ffa5c7d3bf58096252e153256c6ac6` | #925 added rows to the ledger record of `assignmentWorkspaceView.jsx` | nothing: every added and removed line is the same |
| 5E, the owner's preview and its check (test files only) | `d5b665f1393cf3fe58726da3b479de10d55e12284ed8b5ab376d4dfa8e7f8ab5` | #926 gave the harness a stand-in of its own for `districtLaterScreens.js`. The preview swapped the real file, was never asked, and the switch stayed off | it now swaps the harness's stand-in, so both work; `&district=plain` turns the solver off too. New: `tests/platform/solverSupportPreviewSwitch.test.mjs` asks Vite itself; it is red with the old swap |

**The 5E pushed at `52d5dd8fe` (`5337062bc454`) is dead on this main.** **Audit three CONFIRMED all four on this main, 24 December 02:06 UTC** (held off). It also ran 5E's page check on the thirteen with the alternative records: exit 0, all 16 lines. Each cut's ledger exits 0 on its parent; the whole stack exits 0 with the alternative records, with and without the letter pair.

Trees and full hashes: `ROWS.txt`. Last trees: thirteen `72397f44fd90`; with the alternative records `44d8dbb27299`. Letter pair (files in `../letter-alone/`): on main `c2b9f034c277`, `730f290e9853`; on the thirteen `74219741aee1`, `cbb352b3b558`; all with the alternative records `ab72df0e58c2`.

Order and landing forms: `../restack-c9734b4b/README.md`. The setting once students have work: `../restack-0d0883f2/README.md`. Existing checks the cuts edit: `../restack-2e9ff54b/EDITED-CHECKS.md`.

## Newer main `60a4f37aa616` (#966, #965; 24 December, checked 02:39 UTC): the same files

All thirteen, the alternative records and both letter files apply as they are, ledger exit 0 at each step and for the whole. No file of ours was changed there. Trees: thirteen `413c16435e7e`, with the alternative records `c15a0288808b`; letter pair on main `96105ad4b634`, `fd8f0ee429db`, on the thirteen `990458b48ac0`, `181ebd8038d2`. **The runs below had not started, so they run on this main,** with our page check and the two-view check again.

`tests/platform/switchLedger.test.mjs`, 14 of 14 on the tree after each re-cut (4, 5C, 5D, 5E), after 1B and 5F, after each letter patch on main and on the thirteen, and on the alternative form; 4, 5C, 5D and the thirteen on `498674247c56` too. Main `498674247c56` has its own CI green (lead, 02:38 UTC).

## THE THIRTEEN ARE DONE on `60a4f37aa616`, 24 December 05:23 UTC: nothing red

Tree `413c16435e7e`, the exact cut.

| Run | Result |
|---|---|
| Platform suite | 22,695 tests: 22,693 pass, 0 fail, 2 skipped, exit 0. The two are main's own `real callable` tests, skipped in every earlier run of this lane; no patch of ours skips a test |
| Emulator suites | 38 of 38 exit 0 |
| Browser jobs of the list below | 5 of 5 pass |
| CI's tool-test job with the plain checks | 21 of 21 commands exit 0 |
| First load against `60a4f37aa616` | 0 files differ in content |
| Our own page check; both teacher views | exit 0 |

The whole list of 76 browser jobs ran on `5083a3cd6aac` only: 72 pass, 4 are the known local forced-colours row. The letter pair on this main: tool job 21 of 21, first load 0 files differ; its browser jobs, emulators, platform suite and click-through are still to finish.

## What runs (the lead's rule, 00:55 UTC: only what had not started, once)

Near tests, CI's tool-test job, first load, our own check, all 38 emulator suites and the platform suite, for the thirteen and for the letter pair. Browser jobs:

- **The thirteen, 5 jobs:** those that open Pre-Flight, and the new files that draw Pre-Flight, the lesson-making screens or a question's calculator: `teacher-case-review`, `question-editor`, `honors-ccmr`, `pass3-student-journeys`, `teacher-new-view`. Their whole list of 76 runs on `5083a3cd6aac`.
- **The letter pair, 38 of 75 jobs:** those whose drivers, read, draw a step-algebra board, and the keypad's.

**The risk, in one line:** the thirteen's other jobs are seen on `5083a3cd6aac` only, and the letter pair's other 37 jobs are not run here at all; CI on the pull request is the last word for both. Neither main's own CI on `498674247c56` nor these runs had finished at the push.

## Which teacher view: both, 24 December 02:25 and 02:37 UTC, no difference

The real app on `498674247c56` with made-up data, CI's fonts, a sealed network. Classic and new, 1366x768 and 390x844, light and dark (`views/views.mjs`).

| Patch | What a teacher sees | Classic | New |
|---|---|---|---|
| 4, the setting | District switch off, as every district is: nothing. On: one more box in Pre-Flight, "Solve it step by step on solving questions" | off by default, one press turns it on, nothing covers it, no accessibility finding, no sideways scroll; off: nothing drawn | the same, and every size and colour measured is the same |
| `LETTER-ALONE-FINISHES` with `SOLVED-BOARD-WORDS` | in Pre-Flight's student preview: "w is not alone yet: the left side is −2w + 3w. Use Simplify to finish that side." | shown | the same words, size and colours |

The first run of the second row was red in both views alike: my test lesson was not a valid step question, so no board was drawn. Corrected and run again. The other cuts draw nothing on a teacher's screen while the switch is off. Not looked at: the Response Inspector.

Near tests here, exit 0 both: the thirteen 5,190 in 455 files (01:44 UTC), the letter pair 1,507 in 145 files (01:14 UTC). They are every platform and tool test that names a changed file, and those main changed.

Our own page check (5E) on the thirteen: exit 0 (02:24 UTC). **The thirteen's browser list on `5083a3cd6aac` is finished (02:20 UTC): 72 of 76 pass; the other four are the `forced-colours` jobs, each red by the known local row and nothing else.**
