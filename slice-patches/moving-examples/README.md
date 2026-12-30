# Moving examples: the plan form (track 13)

Base: `225bf1b91d` (the tip of `claude/lane-after-release-set`) with its trial, 02 to 60, applied by `git apply --index` in file-name order: tree `0dfd339e0660`, the trial folder still in it.

| Patch | sha256 | Tree after | State |
| --- | --- | --- | --- |
| `01-PLAN-FORM-AND-CHECKER.patch` | `b5df0491a1d73fd15aab7b9fc40689cb79696cb81baa6a0e392a93bf24360c3d` | `09a6b1dbb8e8` | with the auditor |

- **No server function.** Switch: `MOVING_EXPLANATIONS`, off. Nothing in the app imports the new files.
- The guide, newer than the copy inside 01: `docs/plans/2026-12-30-moving-examples-writers-guide.md`. Its sections 8 and 9, and its line on `movingExamplesWritten.mjs` and `movingExampleUnits.mjs`, are about patch 02, which is not here yet.
- **Ran on this cut:** its own tests with `ciPlan` and `mathjsInstance`, 46 of 46; ledger 0.
- **Ran on the cut before it** (`628851e9a842`): the site built with it is the base's, byte for byte, 746 files; first load 0 / 0 / 0. The whole unit suite was stopped about half way, after 13,058 of its tests: 2 failed, both mended in this cut.
- **Not run:** the whole suite to its end. It runs on the tree with 02.

**Withdrawn:** `5e6276632736`, which allowed one example for a question. `628851e9a842`, which failed two tests of the repository: a shared helper named the lessons' folder (`ciPlan.test.mjs`), and `planForm.js` imported mathjs itself and not the app's one instance (`mathjsInstance.test.mjs`).
