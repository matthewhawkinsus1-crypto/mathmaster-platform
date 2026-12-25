# The solver as a support on main `bbd2fce5a9fd` (25 December), fourteen patches: SUPERSEDED by `../restack-3ddc8150/`

Main tree `6af0a9685736`. **The owner's yes** (lanes lead's chat, 25 December): O38, the thirteen may go in with every switch off (15:59 UTC); O9, second half, the setting locked once students have work (16:02 UTC). The yes to merge is asked by number. **Audit three: TAKE on all fourteen, 25 December, 16:47 UTC** (3B and 1B CONFIRMED, 6 TAKE, every tree the same, first load 0). Hashes and trees: `ROWS.txt`, in landing order. Ledger exit 0 at every step; with the alternative records, exit 0 over the whole set in one step from main. Order test 14 of 14 on every new cut.

## 3B, on its own, because it is in the grading code

`SOLVER-SUPPORT-3B-CALLER` `c75de707fe19` (was `4aad1eedc309`). In `functions/gradingFunctions.js` main (#991) gave `ingestOneSubmission` one more argument, `reviewedOnRow`, in the same two lines where 3B adds `solverSupportDistrictOn`: the function's first line, and its call in `reviewLateAnswers`. Both lines now carry both arguments. **Every other line 3B adds or removes in that file is as audited.** What 3B does: it reads the district's solver switch once per request (off for every district; a refused read is off) and hands it to the marking, which then keeps or ignores the "solved with the solver" flag. It changes no mark. One expectation of its own test follows: `solverSupportCaller.test.mjs`, the late-answer call, `teacherReview, solverSupportDistrictOn` to `teacherReview, reviewedOnRow, solverSupportDistrictOn`.

## The other new cuts

- **4 `0e734c5756d1`, 5B `b067c91c785a`, 5D `aceeb6b565af`:** a join in the ledger records only.
- **5C `34319b660424`:** a join in one ledger record, and in `vite.config.js` its lines stand after main's new "Your school" line. No line of ours changed.
- **1B `454fc6742d81`:** its test only. Main moved part of `ordinaryResponseGrading.mjs` to `ordinaryResponse.mjs`; the test that lists every question property the screen can read now reads that file too. Without it the test is red: five properties are listed and not found. Nothing in the list changed.
- **6 `552c7b67ef5f`, new: the setting is locked once students have work.** The sentence: "(locked: students have work in this lesson. To change it, duplicate the lesson and change the copy.)" The switch stands as stored and cannot be pressed; moved before the answer came, it goes back to what is stored. One expectation of `solverSupportPreflight.test.mjs` follows the line the review draws. Four deliberate breakages each turn its tests red.
- **Alternative records `94a4a77971fd`:** for all fourteen as one pull request.

The other seven (0, 1, 2, 3A, 5A, 5E, 5F) are the same files as in `../restack-8397800f/`.

## With the lane's other patches

The letter pair, `../QUESTION-DIALOG-AFTER-LEAVING.patch` and `../START-OVER-ASKS-IN-OUR-DIALOG.patch` apply on top, in that order: tree `8ab7225b5d20`, ledger 0 at each step, with a join in `QuestionEngine.jsx.json` and one in `StepByStepAlgebraCore.jsx.json`.

## What runs

Queue `$S/ci/chain21.sh`, log `chain21.progress` (run it again to resume), after the letter pair's: 453 near test files, tool job, first load, the button's own page check, the two-view check of Pre-Flight, three browser jobs on the end tree (`polish-screens`, `step-algebra-operand`, `pass3-student-journeys`), nine emulator suites that load or run the marking. Done: own tests 290 of 290 in 20 files, before patch 6; patch 6's own test 12 of 12.
