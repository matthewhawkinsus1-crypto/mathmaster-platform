# Unworked answers (track 16): one rule per patch, no switch

A fix for boxes that mark an answer right when the work asked for is not done. Each rule refuses only an entry that was never the asked form, so
neither has a switch. **Not applied anywhere.** Counts only here: which questions, and how, is with the owner.

**First base:** commit `6899d1248` on `claude/lane-after-release-set`, with `slice-patches/launch-trial-other-side/` 34 to 61 as they stand at `eb49e40c0`,
in `LC_ALL=C ls` order: tree `ae1bfe9d3e2f294e4fde0387dac05e70faf25ea0`. Apply with `git apply --index`, in order.

| # | sha256 | Tree after, on `ae1bfe9d3e2f` | Tree after, on `d2941fbe7e47` | Rule |
| --- | --- | --- | --- | --- |
| `00-THE-GRADERS-READ-THE-QUESTION-AS-WRITTEN` | `8608b64420d6a8515383f784d9a57dd34e2657f8bfb6da618a8c8f90a04ea229` | `c2ded8301b09` | `a5dc10237255` | the marking rules that read a question's words read them as authored |
| `01-THE-QUESTION-TYPED-BACK` | `f70a903b6aae4b781e2945bfe6eab892eb59a902a5838f9747ddb72aa7333e89` | `a1613643ee6b` | `bcf2d00b2642` | the question's own given is not its answer |
| `02-AN-INEQUALITY-IS-SOLVED` | `21f318d13ee6318b685b3fed80f8b850aae46cff37e42b3fb83e0182f8e2e398` | `a3f575b8ed78` | `d5f6dde7d993` | where the key is a solved inequality, the letter must stand alone |
| `03-THE-FRACTION-SETTING-WHERE-IT-WAS-MISSED` | `320dba8892c52486fb997e818b9507e1a3d778252e7f6fb6b729c1fadf398655` | `14a9ad2aac5a` | `99de78a78901` | content: a box that asks for a fraction gets the owner's fraction setting (Q52) |

The second base is the integrator's end of 30 December, 21:00 UTC (the list at `0efb9ca4b`): one test line more. The files apply to both unchanged.

**WITHDRAWN, in this order:** `ad08226f7e0e`, `f36b17a14d80`, `cb8cdde206c0`, `ca1010843625`, `c398f7ec3609`, `360eba655012`. Track 17 found that the screen and
the server disagreed for a student whose prompt is shown in a translation; two older rules do the same on `main` today, and 00 cures them all in the one place
where they read the words. Audit two then found right answers that 01 and 02 refused, and a gap in 00. Each is cured, with a test.

**Where they act:** a lesson's answer box, My Math Path, a test, Live Challenge, a one-box question and the teacher's simulation, all from one copy.
**What is not touched:** no mark already given is read again, and an item issued before keeps the marking it was issued with.

## Proof, in counts

| | 01 | 02 |
| --- | ---: | ---: |
| Answers of the survey marked before and after (every bank and lesson, in many written forms) | 100,643 | 100,643 |
| of those that change | 0 | 0 |
| Answers made to look for the fault | 38,127 | 2,674 |
| of those, now refused | 42 | 822 |
| of those, now marked right that were not | 0 | 0 |
| right answers in the second set that change | | 0 of 1,146 |
| Questions whose marking changes | 8 | 44 |
| of them My Math Path, lessons, tests | 8, 0, 0 | 17, 27, 0 |
| Boxes whose marking changes | 14 | 69 |
| **Bank and lesson questions the rule reads a given in** | 654 of 1,836 | |

- **Lessons under 01:** no question we ship changes, because each names its form. A new question that does not name one is where the fault was.
- **Failing first:** 00, 1 of 5 tests failed on the base; 01 and 02, their first cuts failed 4 of 9 and 4 of 8 tests on the base; the tests now also load the new modules, so the whole files fail there. **Broken on purpose:** 01, 40 of 40 seen; 02, 26 of 27. The one not
  seen does not change any verdict we could find.
- **Ledger** from main (`--base 23f5bdcca`): 0 on all three trees. **Lint** 0.

**Why 01 was cut a second time again:** it turned `lessonAnswerCheck.test.mjs` red. That test pinned the fault itself: the teacher's answer check warned that a
box takes its own problem back as the answer. The box no longer does, so there is nothing to warn of, and two lines of the test now expect "checked". Looking
at it showed two gaps, both closed: a label that states its own problem, and a power typed with the power keys.

## 03, content: not applied, and what it needs

Ten My Math Path boxes ask for a fraction in words and lack the setting that sends a decimal back with a sentence, without using a try. They get it, and
each family's version moves. **It needs the owner's yes, and then a publish of the question bank, which is a yes of its own.** Until the publish nothing
changes for a student. Tested: in every one of them the key and an equal fraction stay right. A new test finds any My Math Path box that asks for a fraction in
words and lacks the setting; it found four that the survey had missed.

**Left as they are on purpose.** Under 01: a half-worked expression; one fraction in lowest terms (whether it may stand for a decimal is a question of its own for
the owner); a question about a reflection, a rotation, a translation or an inverse. Under 02: the branches of an absolute value, and a restriction or a condition.

**00 and a translated scenario.** The screen keeps no authored copy of a scenario, and keeping one would add to every page's first load. So a scenario that has a
translation is read on neither side, and such a question is taken to name no form. No question in the repository has one.

**Not run yet:** the whole unit suite (running, on 00 to 02 over the second base) and the tools tests, the emulator suites, the browser jobs, the
first-load measure, and an audit.

Scripts: `TREE=<checkout> node typed-back.mjs rows.jsonl` and `half-solved.mjs`, run on the tree before and the tree after. They read the lane's survey library
(`scripts/lib/answerCheckerSurvey/` on this branch), copied into the checkout first.
