# GRADER-FUNCTION-NAME-FORMS: delivery note

A right answer was marked wrong because its function name was written another way. The answer box writes `\sin x` and `\frac{\ln3}{\ln2}`; keys are typed `sin(x)` and `ln(3)/ln(2)`. They now match. Grading only; no switch, by the integrator's instruction. For audit ten.

- **Base:** main `d542afea7b2f`.
- **Patch:** `slice-patches/GRADER-FUNCTION-NAME-FORMS.patch` (`git format-patch --base`, 2 commits). `git am` on the base gives the same tree.
- **Head commit:** `7cba757aec394be880e5bd9e329a0f70317fb884`; **tree:** `0c6699c2f19a556d04273cf8310ebe219258c6d1`.
- **sha256:** `42347b479f0dfb1d0f99ac761d68d9fc9c2afc16e66959fd3004b0d591ffbeae`.

## What it does

`functions/shared/functionNameForms.mjs` replaces each function and its argument with one letter found in neither answer, the same letter only for the same name, base and argument. The usual form comparison then runs. `s`, `i` and `n` are never seen as letters.

- **Names:** sin, cos, tan, csc, sec, cot, their arc forms, log, ln. `\sin^{-1}x` is arcsin(x); `\sin^{2}x` is (sin x)². sqrt already worked.
- **It runs last**, after every other comparison has refused, and only for a typed field. An option in a list is never read this way. So it can only turn a refusal into a right.
- **An argument in doubt is not read,** and the mark stays as it was: `\sin x^2`, `\sin xy`, `\ln x/2`.

## Pairs whose verdict changes (all wrong to right)

`\sin x`, `\sin(x)`, `\operatorname{sin}(x)` for `sin(x)`; `1+2\sin 3x` for `2sin(3x)+1`; `\sin^{-1}x` for `arcsin(x)`; `(\sin x)^2` for `sin^2(x)`; `\log_{2}x` for `log_2(x)`; `\log 100` for `log_{10}(100)`; `\frac{\ln3}{\ln2}` for `ln(3)/ln(2)`; `10\log_{10}\frac{I}{25}` for `10log_10(I/25)`; and the same for every name above.

## Questions on main that can hit it

8 of the 240 active Algebra II bank questions have a log or ln key. In 4 a right answer can be marked wrong today: the three A2.5D ones with `\frac{\ln3}{\ln2}` (nonpower-exponential-log-solve, context-noninteger-time, exponential-error-complete-repair) and the A2.5B decibel model. No committed key uses sin, cos or tan. Lessons that teachers wrote cannot be counted from here.

## What ran, on the final commits

| Check | Result |
|---|---|
| Full platform suite | 22,088 tests, 22,086 pass, 0 fail, 2 skipped |
| Its own tests, through `gradeQuestionResponse`, the server's grader and My Math Path | 7 pass |
| Planted faults | 11, all red; unplanted control green |
| Against main: about 158,000 random pairs and 123,000 same-function pairs | 702 newly right; no right answer lost; no wrong answer newly right |
| Switch ledger, lint | exit 0, exit 0 |
| First load | student home 691.0 to 692.0 KB, teacher home 802.0 to 803.1 KB, sign-in unchanged; within the budget |

The pairs flagged by the independent calculation were checked by hand: they were values outside a function's domain, or `\sin x+1`, which is sin(x) + 1.

## Known gaps, not fixed here

- `2sin(x)` was already right for `sin(2x)` on main. That is the next patch, GRADER-READER-KNOWS-FUNCTIONS.
- `θ` against `\theta`, and `30°` against `30\degree`, are still refused.
- `\cos x\sin x` is refused for `sin(x)cos(x)` (letters alone are not reordered), and `\sqrt{y+x}` for `sqrt(x+y)`.
- No browser was opened: nothing on a screen changed.
