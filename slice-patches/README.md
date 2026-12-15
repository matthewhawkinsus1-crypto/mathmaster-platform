# Slice patches

## TC.patch: the Test Cycle journey's "Try a fresh question" race (driver only)

**What it is.** One commit, cut on main `7309f4dc9` (`449a24d09` there). It changes only `tests/browser/testCycleLifecycleQa.mjs`. Apply it with `git am slice-patches/TC.patch`. The same change for the spine is `1c86ad5e9`, on `fbe56ae4d`.

**Why.** On #785, the CI job "Student Pass 3 Emulator Journeys / pass3-test-cycle-lifecycle" failed once and then passed on its re-run. In the corrections loop, the driver checked that "Try a fresh question" was visible and then clicked it. The button detached in between, and the click waited 30 s. That is a check-then-act race in the driver, but a product defect is behind it:

- A correct answer always closes the question (`functions/testCycleFunctions.js`, `questionClosed`). So `TestCycleCorrections` offers "Try a fresh question" after every correct answer.
- When that answer finishes the skill, the card reloads (`onProgress`). The next skill (its reflection or its question) then replaces the button without the student acting.
- A click in that window asks for a question on the finished skill. The server answers "That correction is already complete."

**What the driver does now.** It clicks with a 5 s timeout. If the click fails and the button is gone, that counts as the advance only when the skill's heading is no longer the one answered (read before the answer was sent), or the card has left corrections. Anything else is rethrown, and so is a button still on screen that cannot be clicked. The comment names the product defect, so this does not read as the end of it. The product fix is separate and waits for the owner's decision.

**Checked against the emulators, on main with the patch:**

| Run | What was changed for the run only | Result |
|---|---|---|
| plain, 3 times | nothing | green, 81 checks, 0 findings |
| forced | the card's reload slowed 3 s; the driver waits for the button to detach before its click | green; the advance was taken 3 times, at each skill hand-off |
| disabled | the button rendered `disabled` | **red**: click timeout, the button still on screen |
| covered | a full-screen layer over the button | **red**: click timeout, the button still on screen |
| gone | the button removed after 1 s with the skill unchanged | **red**: the button is gone but the skill did not change |

On the spine with `1c86ad5e9`: green twice, plain. Lint passes; `ciWorkflow` and `ciPlan` pass 43/43.
