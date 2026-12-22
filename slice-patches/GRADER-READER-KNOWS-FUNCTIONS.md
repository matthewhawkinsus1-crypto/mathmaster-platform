# GRADER-READER-KNOWS-FUNCTIONS: delivery note

A wrong answer was marked right: the polynomial reader took `sin(2x)` as s·i·n·2x, so `2sin(x)` was right for it. So were `2log(x)` for `log(2x)`, `yln(x)` for `ln(xy)` and `six n` for `sin(x)`. They are now wrong. Grading only, no switch, by the integrator's ruling of 2026-12-22. No stored work is regraded. **Marks go from right to wrong, so the owner's yes is needed at the merge.** For audit ten.

- **Base:** it goes on top of GRADER-FUNCTION-NAME-FORMS, whose head is `7cba757aec394be880e5bd9e329a0f70317fb884` (tree `0c6699c2f19a556d04273cf8310ebe219258c6d1`), itself on main `d542afea7b2f`. Apply that patch first.
- **Patch:** `slice-patches/GRADER-READER-KNOWS-FUNCTIONS.patch` (2 commits). `git am` on that tree gives the same tree.
- **Head commit:** `e7e0a42fb5ae736217ee849f01a9aae8d65fe02c`; **tree:** `efc66e20ff4f2d9b5eb300e4a72f58c1a3c26688`.
- **sha256:** `6fa10146b6f12bb2f06bf508fc76263ba629ef8b51825a82c366003e947834ef`.

## What it does

In `functions/shared/algebraicForm.mjs`, a function and its argument are one variable of the polynomial. The factored-form reader, which had its own letter reading, uses the same code.

**Names it knows:** sin, cos, tan, csc, sec, cot; the arc form of each (also `sin^-1`); log, ln, sqrt, cbrt, abs, exp. A test for each name.

**Everything else:**

| Written | Read as |
|---|---|
| `xy`, `2ab`, `f(x)` | A product of letters, exactly as before |
| `xsin(x)` | x · sin(x) |
| `sin2x`, `sinxy`, `sinx^2`, `lnx/2` | sin(2x), sin(xy), sin(x²), ln(x)/2, as in a textbook |
| `asin(x)` | a · sin(x), as before |
| `sinh(x)`, or any name not on the list | Letters, as before |
| `fee cost`, `second`: a name inside a word | Letters, as before |
| `2ln`, `tan` with nothing after it | Letters, as before |

**What a function lets out:** a minus sign for sin, tan, csc, cot, arcsin, arctan, arccsc and cbrt (`sin(-x)` is `-sin(x)`), and a positive number for abs (|2x| is 2|x|). Both were right before and are true.

**New matches.** `sin^2(x)` and `sin(x)^2`, in the two readers a question opts into. Audit ten also found about 1 random pair in 100 newly right, all truly equal, such as `csc(e^t arctan t)` with its factors swapped.

## Which questions can change, and which way

**One committed question: A2.5C `common-natural-log-pair`, from right to wrong only.** Its keys are `ln(q)=t` and `ln(q)=2t-1`. Today it takes `4ln(1)=t`, `4ln=t` and `nl(4)=t` for `ln(4)=t`. All three become wrong.

How I know:
- I read every key in `functions/seeds` both ways. The other keys that read differently are roots and absolute values in Algebra II (2.2C, 2.4F, 2.6D, 2.6E, 2.6F), and number recipes such as `abs(a-b)` that become a number before a student sees them.
- For those Algebra II keys I compared 15,552 answers, right and wrong, with both readers. Only A2.5C changed.
- I compared every committed key that holds a function with every other answer in its question: 7,480 pairs. No field verdict changed.
- Lessons that teachers wrote cannot be counted from here. One with a sin, cos or tan key is where this matters most.

## What ran, on the final commits

| Check | Result |
|---|---|
| Full platform suite | 22,110 tests: 22,108 pass, 0 fail, 2 skipped |
| Its own tests, through `gradeQuestionResponse`, the server's grader and My Math Path | 22 pass |
| Planted faults | 29, all red; unplanted control green |
| Random answers against the patch below it | 41,486 pairs in two runs: no right answer lost, no wrong answer newly accepted, about 29,100 wrong answers no longer accepted |
| Random letter texts with no function name | 637,000 texts, none read differently |
| Switch ledger, lint | exit 0, lint 0 |
| First load | within its limit: a student's first load 692.7 KB against 692.0 below it, a teacher's 803.8 against 803.1 (exact measure) |

## Known limits

- A short word that starts with a name is read as one: `cost` is cos(t). `5cost` and `cost*5` still match, and so do `xcost` and `x*cost`. `costx` is cos(tx), so it no longer matches `x*cost`.
- `lnw` is ln(w), so it no longer matches `wln` when l, n and w are three letters.
- `asin(x)` is not read as arcsin(x).
- No browser was opened: nothing on a screen changed.
