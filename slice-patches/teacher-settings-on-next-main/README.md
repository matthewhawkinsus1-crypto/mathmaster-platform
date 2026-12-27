# Teacher settings steps 4, 5, a class's own choices and step 3, on the joined next main

**Use this series for the pull request.** It is the same code as the four folders beside it, cut again on `claude/lane-after-release-set` at `26c1c1a7f`, which has R2 inside. Apply 01 to 06 in order. Every switch stays off.

| Patch | sha256 | Tree |
|---|---|---|
| (the base: `26c1c1a7f`) | | `9b2c49740650d4c5261389f4f5eb29d5dfbad016` |
| `01-step-4-late-points.patch` | `5fbaa34c2a742b6cc57cad24299640018ebbfcbd65f55497b03cceca45ee5379` | `e4dc25371bb3f5869e22a793eb6b25f12c65e297` |
| `02-step-5-late-pass-choices.patch` | `eeeb625d1af719e4d88abaa67be44d2d8ccac772fd33be4508ce63edd5fbdbc8` | `98865dd4a57ca972bd4031153c692c015a5cdb9f` |
| `03-own-class-choices.patch` | `275f6d24e202e354f5b43db20a9b929b4c6b8332ce59ab5badefcce490e6e0b9` | `ad6e49f5c6afb741c8c943a4cdcebff19abfac3b` |
| `04-step-3-class-rules.patch` | `fbf1a92c7ce5b0515712414befc1975419ad2c4cd05b54b2ae6a8cdefe784f92` | `e34af91cb3b2a2cede0076331b9f7ccd8d710c2a` |
| `05-walk-in-the-workflow.patch` | `1fe55f2863fc5ca9a3393284b0c4a5f3c73b681e1852ded4e7d95b58d6f0e1ae` | `335c6e6dbe78cfec410d8965965ae2020fa19835` |
| `06-first-load-and-no-label.patch` | `addb10a40a6068856705f1531c62417ba15189ba807e777259f244dae2e98dd8` | `a0937ba799507acf82f9dfd21f10bcee330460b2` |

**05 changes a workflow** and waits for the owner's answer. It is one step in one file, so it can be left out and 06 still applies.

## What the join needed

- One test, `teachingSettingsStore.test.mjs`: R2 and step 4 changed lines side by side. Both are kept.
- Ledger records that clashed were made again. No product code clashed.

## A class with no district

It is served. `tests/integration/teachingSettingsNoLabel.test.mjs`, with the district switches as shipped: its teacher saves a starting value and a weekly goal, a lesson given to it carries the value, and another teacher is refused. The late points and class rules server tests use classes with no district too.

## What 06 changes

`startingValues.js` needed one small constant from `assignmentCreatorPlan.js`, which works with the whole authoring contract, so the build split the tools' files differently for everyone. The constant now has a file of its own, word for word.

First load over today, every switch on, gzip bytes:

| | Before 06 | With 06 |
|---|---|---|
| Sign-in | 33 | 17 |
| Student Home | 2,422 | 1,582 |
| Teacher Home | 2,874 | 1,759 |

Off: byte for byte the joined main's first load with 01 to 05, 137,676 / 667,153 / 785,647.

What is left is what the first screen itself needs to be right: the class's rules on each lesson, late points in a record, and which sections a Late Pass opens. Loading it later would make a student's sign-in wait for it.

## Results on the last tree

| Check | Result |
|---|---|
| Every test that reads the whole code, and every related one | 4,105 pass, 0 fail |
| Emulator groups | record-district 16, callable-isolation 5, callable-boundaries 154, grade-authority 14, canonical-persistence 35, challenge-finish 878, push-drain 6: all pass |
| Browser walks | starting values 102, late points 28, Late Pass 22, class rules 24, own choices 8: all pass |
| Switch ledger; lint | 0; no error |
| Full platform suite | not run on this join |

The first challenge-finish run had one failure, and it was this series' own fault: step 3's server test used the prefix `crl-`, which `classRewardsLifecycle.test.mjs` uses too, so its clean-up could delete that test's class. It now has a prefix of its own, here and in `teacher-settings-step-3/01`.
