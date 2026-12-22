# Lane: a box's own options change places (PATH-BOX-OPTIONS-SHUFFLED)

- **Branch:** `claude/lane-box-options-shuffle-build`, from main `4d3a1e29f`.
- **Design:** `docs/plans/2026-12-22-box-options-shuffle-design.md`

## Latest, newest first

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
| Honors polynomials and radicals Test, the synthetic division item that ends "Is x + 3 a factor of P(x)?" | Yes and No; either one is marked wrong | A right answer loses a third of the item | Honors Algebra II students, and a teacher checking the item in the Test preview |
| District DOL 2 retest, question 12 (and 1, 7 and 11) | The numbers change from one version to the next, but the boxes' answers never do | A repeat of the item can be answered from memory | Algebra I students who take a retest |
