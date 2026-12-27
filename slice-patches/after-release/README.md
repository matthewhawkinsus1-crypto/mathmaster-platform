# On the next main, `54ecf00dcb` (`claude/lane-after-release-set`)

| File | sha256 | Tree after it | First load, gzip: sign-in / student Home / teacher Home |
| --- | --- | --- | --- |
| `STEP-KEPT-AS-THE-STUDENT-LEAVES.patch` | `c674d882aba759d8173454621da3a00363349e00b4437c910bf8062f06adfa2e` | `2d7a5e851132181b37fd8f8c06a728223ce3d464` | -5 / +26 / +49 (80 bytes before compression) |

It also applies on main `7205e19b49f0` (tree `148fd53db407`).

A step taken in step-by-step algebra as the student leaves the question is saved once, for that question, and is on the board and in the work history when they come back. No words and no controls change; no server file.

- **Two parts:** the board settles the step as it closes and writes it to its draft (`StepByStepAlgebraCore.jsx`, `algebraDraftState.js`); the saved step reaches the handler of the question it was taken on (`renderStability.js`, `gradingControls.js`).
- **Ledger** 0, box d. **Lint** 0. **First-load budget** passes. The first-load growth needs the owner's yes by number.
- **Browser, the whole App:** `leftsaving` in `stepAlgebraOperandDraftJourneys.mjs`, 18 checks: left 0, 150, 400 and 600 ms after "Keep as written" by Next, 150 ms by Back, and back at once. All pass; without the mend it fails. No workflow change: that driver is in CI already.
- **Near tests:** 1,788, 0 fail. One existing test's name for the timer line follows the code, as strict as before.
- **Whole unit suite** on this tree: 24,931 platform tests (0 fail, 2 skipped) and 2,165 tools tests (0 fail).
- **Browser jobs near it** on this tree: every operand journey (93 checks), student-replays, student, student-runtime and radical-step-algebra. All pass. radical-step-algebra was first red here because this machine's test server refused MathLive's font files (403, linked `node_modules`); run again whole with those files allowed, all nine parts pass with no findings.
- **Audit seven: TAKE**, 27 December. It also ran the case where the next question is step-by-step algebra too: passes.
- **Join note, from audit seven:** patch 12 of the CI set (`work-view-matrix-waits-for-the-step`) pins the old timer by name in `tests/platform/workViewMatrixFindings.test.mjs`, line 109. Whichever lands second changes `window\.setTimeout(` there to `settleStep(`. With that, audit seven saw the file pass 5 of 5 and the whole Work View matrix pass.
- **Required with this patch once the CI set is in:** `slice-patches/ci-set/16-after-step-kept-the-timer-by-its-new-name.patch` on `claude/lane-ci-repair` (`13f5e1c25`), sha256 `663371e6521ed5088975be3b9883e1e72bdeb57f2f5548d869355a670f107ab4`. It is that one line. The CI set lands first, then this patch, then 16. The CI repair lane's result: main `7205e19b49f0` + 12 to 15 + this gives tree `7eb6510f09dd`, and with 16 `d862c7c66242`; the file passes 5 of 5.
- **Not run:** CI itself; the new student view.
