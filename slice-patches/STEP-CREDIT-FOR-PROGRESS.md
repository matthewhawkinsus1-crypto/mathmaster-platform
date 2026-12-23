# STEP-CREDIT-FOR-PROGRESS

In Step Algebra, a correct step earns step credit when it brings the work closer to a solution. One that does not
is accepted, is never called wrong and spends no try, and past a small allowance it earns nothing.

| | |
| --- | --- |
| Base | main `e9327740c` + #929's commit + SERVER-DECIDES-EVERY-MARK (tree `bcaaf6b3f75be1ab08bf24aec5f8c8c6527fab20`); lands after it |
| Tree after it | `573e6279ef52448758c4f2d60f0a9f98018fe208` |
| Patch | `STEP-CREDIT-FOR-PROGRESS.patch` |
| sha256 | `e6dede758ba47fd45d55cfee40bd24989168add21c79a17cd5e970b87904d67b` |
| Switch ledger | box (a); it waits for the owner's yes |

**It needs a Functions deploy.** Going forward only: no stored credit is worked out again.

**For the owner:** a student who solves a question in the usual way sees the same step credit as today. A student who
takes a roundabout way sees less credit partway, and it grows again as the work gets closer to a solution. Example:
3x + 6 = 21, taking the 6 off in two goes, shows 33% where it showed 67% after the second go. Solved to the end,
it shows 90% as before. The final answer is marked exactly as before.

## Before and after

The same steps, sent one at a time to the server's check before and after the patch.

**Real questions, solved in 80 styles each** (constants or letters first, small or large steps, typed or automatic
simplifying, the three support levels, dividing or multiplying by the reciprocal): 76 questions, 6,080 solves. Every
step of every solve was compared, without the 90% cap that could hide a difference. **None changed.**

| Questions | Step credit before | After |
| --- | --- | --- |
| The 16 Step Algebra equations in the lesson files | 67 to 90 | 67 to 90 |
| Question Family `linear.twoStepEquation`, 14 versions | 67 to 90 | 67 to 90 |
| Question Family `linear.multiStepEquation`, 14 versions | 83 to 90 | 83 to 90 |
| Question Family `inequalities.solveLinear`, 14 versions | 75 to 90 | 75 to 90 |
| 18 more: sums on both sides, fractions, decimals, compound inequalities | 33 to 90 | 33 to 90 |

**Other work students do**, each path played once:

| Work | Before | After |
| --- | --- | --- |
| Absolute value, two branches | 90 | 90 |
| Completing the square | 50 | 50 |
| Factoring, by grouping or directly, and zero product | 90 | 90 |
| Common denominators; clearing fractions or decimals | 83 to 90 | 83 to 90 |
| Formulas for a letter | 67 | 67 |
| Slope-intercept form | 67 to 90 | 67 to 90 |
| Radical equations, eight, to the last line | 25 to 75 | 25 to 75 |

**Every honest path found whose credit falls partway.** All three still finish at 90:

| 3x + 6 = 21 | Partway, before | Partway, after | Solved, before and after |
| --- | --- | --- | --- |
| Take 6 off in two goes | 67 | 33 | 90 |
| Take 1 off, then 5 | 67 | 33 | 90 |
| Add 6 by mistake, then take off 12 | 50 | 33 | 90 |

## What changed

- `functions/shared/serverGrading/stepProgress.mjs` is new. The balance board, the relation board and the server
  all ask it, so the credit on screen is the credit recorded.
- What it needs to remember travels in the record's own `algebraState.progress`.
- Steps already saved keep their credit. A solve that is open when this lands goes on from the line it is at.

Not changed: Live Challenge's points while a round is running come from the device, and are provisional. Its board
keeps no step record, so there the rule sees one step at a time. The locked answer is marked by the server.

## Checks

- Full platform suite: 22,126 tests, 22,123 pass, 2 skipped, 1 failed, on the same change over the older base. The
  failure was a check of a source line this patch rewrites; it now checks the new line and what it keeps, and its
  file passes (15 of 15).
- Signed-in callable suite 108 of 108; the other emulator files that go through submission 131 of 131.
- Its own tests: `stepProgress.test.mjs`. 28 planted faults, each turns the tests red.
- In the browser, on the real relation board: five journeys, each step on screen replayed through the server, no difference. The run
  reports missing fonts in this container and nothing else. The balance board's own journeys: no findings.
- The slowest steps the server accepts take up to about twice as long, still well under a tenth of a second.
- First load, raw / gzip: student home 2,173,819 / 709,071 to 2,173,843 / 709,106. Switch ledger 0.
- Older tests: three had used a step that goes nowhere as their example of a credited one. They now use one that
  makes progress, or say what the step earns. No test was removed.
