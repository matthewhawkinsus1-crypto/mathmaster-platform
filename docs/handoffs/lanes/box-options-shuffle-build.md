# Lane: a box's own options change places (PATH-BOX-OPTIONS-SHUFFLED)

- **Branch:** `claude/lane-box-options-shuffle-build`, from main `4d3a1e29f`.
- **Design:** `docs/plans/2026-12-22-box-options-shuffle-design.md`

## Latest, newest first

### 2026-12-22: built and tested in scratch; saved as work in progress, NOT a cut. Waiting for the integrator's go-ahead for `functions/lib/mathPath.js`

- **276 boxes shuffle and 708 stay.** The draft said 279 and 705: it missed three lists written 0 / 1 / 2, which the "counts" ruling covers.
- **Every order of every shuffled box:** the right option is accepted and each other one refused, through the server's own issue and grade functions.
- **Exempt boxes:** none moved in 40 draws each.
- **Beside main's own `mathPath.js`, all 7,314 versions:** identical private grading; 143 public copies differ, only in the order of options; an item stored by main is shown the same.
- **Emulator, `pathBoxOptionOrder.test.mjs`, exit 0, 3 of 3:** a My Math Path item stored before the change, one issued after it, and a Live Challenge round opened before it. All are graded right.
- **Mutations:** 19 of 19 caught. The first run hung on a loop in my test that had no limit; it has one now.
- **Lint exit 0. Switch ledger `--base 4d3a1e29f` exit 0.** Scratch tree `97a7756e5`.
- **Build, first load, `release:path:verify`, `test:path-release`:** exit 0 each. The release identity does not move. Browser files are main's by content, except the build stamp.
- **Saved, NOT a cut:** `slice-patches/wip/box-options-shuffle/`. On a clean main `4d3a1e29f` it rebuilds the scratch tree exactly.
- **Running, no result yet:** the full platform suite in four shards. **Then:** the emulator suites.
- **The two counts of "first":** 551 here and 577 on the answer-checker lane agree. 577 also counts 25 Honors boxes keyed by the label "Yes", which the grader refuses, and one box that is never shown.

### 2026-12-22: the design is written; WAITING for the lanes lead's word. Nothing is cut

- **Reproduced:** 984 boxes, the right option in the same place in all 984, first in 551 by what the grader accepts (552 by the stored key; the extra one is never shown).
- **Proposed:** 279 boxes shuffle and 705 are exempt. Only the order shown changes; ids and grading stay the same. Two source files: `functions/lib/mathPath.js` and a new `functions/shared/boxOptionOrder.mjs`.
- **Found, not repaired:** an Honors secure Test box refuses both of its options in all 96 versions (`a2h_pr_synthetic_quartic`, "Is x + 3 a factor of P(x)?"). A fully right answer scores 0.667.
- **Also found:** in District DOL 2 every box has the same answer in all 64 versions, so no shuffle can vary it.
- **Ran, on `4d3a1e29f`, all exit 0:** `count-boxes.mjs`, `grade-boxes.mjs` and `secure-factor-box.mjs` (scripts and outputs in the folder of this name), and `npm run release:path:verify`.
- **Not done:** the cut and its tests, ledger, lint, build, first load, `test:path-release`, the full platform suite, the emulator suites.
- The section "For the options-shuffle lane" was not on the answer-checker lane's branch at `c640e1784`. I worked from its status entry and patch notes.

## Polish notes

| Screen, and how to reach it | What a person sees | Why it reads unfinished | Who meets it |
| --- | --- | --- | --- |
| Student Experience, a teacher's simulated My Math Path, a question whose boxes have their own options | Once this lands, the right option is still usually first there, though students see it moved | The preview does not match what a student gets | Teachers and instructional coordinators |
| Honors polynomials and radicals Test, the synthetic division item that ends "Is x + 3 a factor of P(x)?" | Yes and No; either one is marked wrong | A right answer loses a third of the item | Honors Algebra II students, and a teacher checking the item in the Test preview |
| District DOL 2 retest, question 12 (and 1, 7 and 11) | The numbers change from one version to the next, but the boxes' answers never do | A repeat of the item can be answered from memory | Algebra I students who take a retest |
