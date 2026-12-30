# Moving examples: the plan form (track 13)

Base: `225bf1b91d` (the tip of `claude/lane-after-release-set`) with its trial, 02 to 60, applied by `git apply --index` in file-name order: tree `0dfd339e0660`, the trial folder still in it.

| Patch | sha256 | Tree after | State |
| --- | --- | --- | --- |
| `01-PLAN-FORM-AND-CHECKER.patch` | `b5df0491a1d73fd15aab7b9fc40689cb79696cb81baa6a0e392a93bf24360c3d` | `09a6b1dbb8e8` | with the auditor |
| `02-THE-PLAYER-SHOWS-ONE.patch` | `a2c52ad39e01bc296c3062e925da0c3e5b20e73844d2851b3109b75fd7e430bd` | `3a29b7327a52` | cut 17:07 UTC; its browser run on this exact cut is still to come |
| `03-ALGEBRA-1-M3-T1-L1.patch` | `62306a5b5cd443287342e7911c81a09d11cf01c4d09ae592114875a05f1a745d` | `d88d0b27b7d4` | the same; 34 examples for 66 questions |

- **No server function.** Switch: `MOVING_EXPLANATIONS`, off. Nothing in the app imports the new files.
- The guide, newer than the copy inside 01: `docs/plans/2026-12-30-moving-examples-writers-guide.md`. Its sections 8 and 9, and its line on `movingExamplesWritten.mjs` and `movingExampleUnits.mjs`, are about patch 02.
- **Ran on this cut:** its own tests with `ciPlan` and `mathjsInstance`, 46 of 46; ledger 0.
- **Ran on the cut before it** (`628851e9a842`): the site built with it is the base's, byte for byte, 746 files; first load 0 / 0 / 0. The whole unit suite was stopped about half way, after 13,058 of its tests: 2 failed, both mended in this cut.
- **Not run:** the whole suite to its end. It runs on the tree with 02.

**Withdrawn:** `5e6276632736`, which allowed one example for a question. `628851e9a842`, which failed two tests of the repository: a shared helper named the lessons' folder (`ciPlan.test.mjs`), and `planForm.js` imported mathjs itself and not the app's one instance (`mathjsInstance.test.mjs`).

## 02 and 03

- **02 makes a question show the example written for it.** Changed in the app: `QuestionEngine.jsx` (four places), `examplePlayer.js` (one), `WorkedExamplePlayer.jsx` (one line). `MovingBoard.jsx` and `movingStage.js` are not touched. No existing test was changed.
- **Switch off: the built site is the base's, byte for byte,** 746 files; first load 0 / 0 / 0.
- Near tests on 03's tree: 129 of 129, `switchLedger.test.mjs` among them; ledger 0 after each; 12 breaks of 02, each red.
- **Browser, on the design before this last cut** (sealed rig, nothing outside reached): all 34 examples played to the end at 1366 by 768 and at 360 by 740, and the six edge cases passed. One line was 7 px too wide on the phone and is mended here. **Not yet run on this exact cut.**
- 03 leaves out one question, `h:m3l1h-cw-2`: it asks why both sides may not be multiplied by 0, and any example would answer it.
