# Unworked answers (track 16): one rule per patch, no switch

A fix for boxes that mark an answer right when the work asked for is not done. Each rule refuses only an entry that was never the asked form, so
neither has a switch. **Not applied anywhere.** Counts only here: which questions, and how, is with the owner.

**Base:** commit `6899d1248` on `claude/lane-after-release-set`, with `slice-patches/launch-trial-other-side/` 34 to 61 as they stand at `eb49e40c0`,
in `LC_ALL=C ls` order: tree `ae1bfe9d3e2f294e4fde0387dac05e70faf25ea0`. Apply with `git apply --index`, in order.

| # | sha256 | Tree after | Rule |
| --- | --- | --- | --- |
| `01-THE-QUESTION-TYPED-BACK` | `ad08226f7e0ecfb97fb21eedc108c1e714063dbb198b583562a7b55d7657a257` | `57c49802c87c6fa147d5b34290aa2932a1efd3d7` | the question's own given is not its answer |
| `02-AN-INEQUALITY-IS-SOLVED` | `f36b17a14d80ca25ef2614c340fe96a94a7308ceab18a189fadb299116fcbbef` | `488c0fd1d66d8a25706b39e15fce996f26abe417` | where the key is a solved inequality, the letter must stand alone |

**Where they act:** a lesson's answer box, My Math Path, a test, Live Challenge, a one-box question and the teacher's simulation, all from one copy.
**What is not touched:** no mark already given is read again, and an item issued before keeps the marking it was issued with.

## Proof, in counts

| | 01 | 02 |
| --- | ---: | ---: |
| Answers of the survey marked before and after (every bank and lesson, in many written forms) | 100,643 | 100,643 |
| of those that change | 6 | 0 |
| each change is the refused form, marked right before | 6 of 6 | |
| Answers made to look for the fault | 38,127 | 2,674 |
| of those, now refused | 45 | 840 |
| of those, now marked right that were not | 0 | 0 |
| right answers in the second set that change | | 0 of 1,146 |
| Questions whose marking changes | 9 | 45 |
| of them My Math Path, lessons, tests | 9, 0, 0 | 18, 27, 0 |
| Boxes whose marking changes | 15 | 70 |
| **Bank and lesson questions the rule reads a given in** | 629 of 1,836 | |

- **Lessons under 01:** no question we ship changes, because each names its form. A new question that does not name one is where the fault was.
- **Failing first:** 01, 4 of 9 tests failed on the base; 02, 4 of 8. **Broken on purpose:** 01, 31 of 31 seen; 02, 22 of 23. The one not
  seen does not change any verdict we could find.
- **Ledger** from main (`--base 23f5bdcca`): 0 on both trees. **Lint** 0 on both.

**Left as they are on purpose:** a half-worked expression under 01; the branches of an absolute value under 02.

**Not run yet:** the tests near the graders on 01's tree (running), the whole unit suite and the tools tests, the emulator suites, the browser jobs, the
first-load measure, and an audit.

Scripts: `TREE=<checkout> node typed-back.mjs rows.jsonl` and `half-solved.mjs`, run on the tree before and the tree after. They read the lane's survey library
(`scripts/lib/answerCheckerSurvey/` on this branch), copied into the checkout first.
