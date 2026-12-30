# Moving examples (track 13): the form, the player, the first lesson

Base: `225bf1b91d` (the tip of `claude/lane-after-release-set`) with its trial, 02 to 60, applied by `git apply --index` in file-name order: tree `0dfd339e0660`, the trial folder still in it.

Each file is one plain change. `git apply --index` and `git am` give the same trees. In this order:

| Patch | sha256 | Tree after | What it is |
| --- | --- | --- | --- |
| `01-PLAN-FORM-AND-CHECKER.patch` | `10461c354bd9f1075362719f15c716b0a433024e45e9418591933354f768050f` | `6dfb800e415c` | the form a writer fills in, and the program that checks it |
| `02-THE-PLAYER-SHOWS-ONE.patch` | `e5430a2d6e25bdb30c90a35911862bdaaee9e4506e409e542c4a3cb03cbe86ee` | `2ece1a6c0cf8` | a question shows the example written for it |
| `03-ALGEBRA-1-M3-T1-L1.patch` | `023cc5802dbf82c85cbfad44b6e4274d3bfeb16461b7b5acd1372fbd3132f981` | `40b4b467884b` | 34 examples for 66 questions of Algebra 1, Module 3, Topic 1, Lesson 1 and its Honors copy |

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
5. to 9. **03:** the words the audit named are gone or changed, in English and Spanish; `find-the-first-error` has other numbers; `find-the-missing-number` shows both sides at x = 1.

Its "not conditions": decimals are checked in decimals (01); `h:m3l1h-pr-3` and `h:m3l1h-pr-6` get an example with a fraction in front of a group; the minus sign in `fraction-in-front`; "the equation you started with". The CI line is with the lanes lead.

## Ran on these cuts

- Near tests on 03's tree: 103 of 103, `switchLedger`, `ciPlan` and `workedExamplePlayer` among them. Ledger 0, from both bases, after each.
- Five more breaks of the checker, each red (11 of 01 and 12 of 02 before).
- **Running on 03's tree since 19:27 UTC:** the switch-off build against the base's, first load, the browser walk on a laptop and a phone, the whole unit suite with `tests/tools`, lint.
- **Minutes for CI:** the new check as CI would run it took 61 seconds on the cut before; its late-file check now waits about 6 seconds longer.

**Withdrawn:** 01 `5e6276632736`, `628851e9a842`, `b5df0491a1d7`; 02 `a2c52ad39e01`; 03 `62306a5b5cd4`, `09e49fd22aad`.
