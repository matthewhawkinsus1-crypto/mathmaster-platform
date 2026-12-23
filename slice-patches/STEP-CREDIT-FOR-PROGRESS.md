# STEP-CREDIT-FOR-PROGRESS

In Step Algebra, a correct step earns step credit when it brings the work closer to a solution. One that does not
is accepted, is never called wrong and spends no try, and past a small allowance it earns nothing.

| | |
| --- | --- |
| Base | main `c9734b4b6` (tree `6df8b59b64b9f5ca36e2bfe4a34b0e4eccc0fd7f`) |
| Tree after it | `e192ce39cde8f722a6d3129e9d61701965cfaf28` |
| Patch | `STEP-CREDIT-FOR-PROGRESS.patch` |
| sha256 | `87446024a70fd5407fee87f155afbfc84983da4c650d123d304fbf9cad3fd61c` |
| Switch ledger | box (a); it waits for the owner's yes |

**It needs a Functions deploy.** Going forward only: no stored credit is worked out again.

This replaces the first cut (sha256 `e6dede75…`). An auditor found honest solves that ended lower under it.

**For the owner:** a student who solves a question in a usual way ends with the same step credit as today. A few see
less partway, so one who stops there can have less: in -3x + 6 = 3, dividing by 3 first shows 0 after that move where
it was 33, and 90 when solved, as before. A correct step that leads nowhere no longer adds credit. One honest habit still ends lower, by one step: writing
x + 2x as 1x + 2x before adding. In x + 2x = 9 it ends at 67% where it was 83%. In a longer question the later
steps make it up. Putting the terms in a new order twice shows one step less partway, and 90% when solved, as
before. The final answer is marked exactly as before.

## Before and after

The same steps, sent one at a time to the server's check before and after the patch.

**Real questions, solved in 80 styles each** (constants or letters first, small or large steps, typed or automatic
simplifying, the three support levels, dividing or multiplying by the reciprocal): 70 questions, 5,600 solves. Every
step of every solve was compared, without the 90% cap that could hide a difference. **None changed.** An auditor's
2,426 further solves all ended the same; 36 of them were behind partway.

| Questions | Step credit before | After |
| --- | --- | --- |
| The 16 Step Algebra equations in the lesson files | 67 to 90 | 67 to 90 |
| Question Family `linear.twoStepEquation`, 12 versions | 67 to 90 | 67 to 90 |
| Question Family `linear.multiStepEquation`, 12 versions | 83 to 90 | 83 to 90 |
| Question Family `inequalities.solveLinear`, 12 versions | 75 to 90 | 75 to 90 |
| 18 more: sums on both sides, fractions, decimals, compound inequalities | 33 to 90 | 33 to 90 |

**The honest solves the auditor found lower**, at the last step:

| Work | Before | First cut | Now |
| --- | --- | --- | --- |
| 2x^2 + 12x = 14: divide, then complete the square | 88 | 63 | 88 |
| x^2 + 3x = 4: a square with fractions | 63 | 38 | 63 |
| x^2 + 6x - 7 = 0: a square by way of two factors | 88 | lower | 88 |
| 4x = 16, halved twice | 83 | 50 | 83 |
| 8x + 8 = 40, halved three times | 90 | 83 | 90 |
| 2x = 10, doubled by mistake, then divided by 4 | 83 | 50 | 83 |
| x - 1/2 = 3, with the fractions added | 67 | 33 | 67 |
| 2x + 3x = 20, as (2 + 3)x first | 83 | 67 | 83 |
| -x + 3 = 5, multiplied by -1 first | 83 | lower | 83 |
| Taking 6 off in two goes, or 1 and then 5; a slip and the way back | 90 | 90, lower partway | 90, same partway |

32 more honest solves (letters on both sides in three orders, fractions, decimals, formulas, slope-intercept form)
were compared at every step, without the cap: none changed.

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

## What changed

- `functions/shared/serverGrading/stepProgress.mjs` is new. The balance board, the relation board and the server
  all ask it, so the credit on screen is the credit recorded.
- What it needs to remember travels in the record's own `algebraState.progress`.
- Steps already saved keep their credit. A solve that is open when this lands goes on from the line it is at.

Not changed: Live Challenge's points while a round is running come from the device, and are provisional. Its board
keeps no step record, so there the rule sees one step at a time. The locked answer is marked by the server.

## Checks

- Full platform suite with this lane's patches together: 22,272 tests, 22,270 pass, 2 skipped, none failed,
  on main `c9734b4b6`.
- Signed-in callable suite 108 of 108; the other emulator files that go through submission 136 of 136.
- Its own tests: `stepProgress.test.mjs`. 48 planted faults, each turns the tests red.
- The browser run of the first cut (five journeys on the real relation board, no difference between screen and
  server) was not repeated: the boards' own code is the same in both cuts.
- The slowest steps the server accepts take about twice as long: 80 ms against 37 ms, in a container busy with
  other tests.
- First load: the check passes with this patch and the late-answer patches together. Switch ledger 0.
- Older tests: three had used a step that goes nowhere as their example of a credited one. They now use one that
  makes progress, or say what the step earns. No test was removed.
