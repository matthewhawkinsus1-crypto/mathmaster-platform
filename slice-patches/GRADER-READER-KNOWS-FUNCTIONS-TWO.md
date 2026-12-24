# GRADER-READER-KNOWS-FUNCTIONS-TWO: delivery note

Row 40, cut again for today's main. `2sin(x)` is wrong for `sin(2x)`. It replaces GRADER-READER-KNOWS-FUNCTIONS and its TESTS patch, which no longer apply. Grading only, no switch. No stored work is regraded.

- **Base:** `46516407da48f0c3459e55d7e631d3d6c32bb38b`, tree `f76dc457bec921e440e02e32854ef63cc532bf4e`: main `498674247` with GRADER-LOG-AFTER-A-LETTER on it. The two land together.
- **Patch:** `slice-patches/GRADER-READER-KNOWS-FUNCTIONS-TWO.patch` (4 commits). `git am` on the base gives the same tree.
- **Head commit:** `b3176346f753d19af70edc9909564b48d076bd12`; **tree:** `7b7ccf49490ba0d9b871a7deee8e0cdc971377aa`.
- **sha256:** `f6670ba30c2ef654b5bb44fdb9849dc0f908474964d5fa7bd2e626e5bfce086a`.

**What was joined by hand:** one import line in `factoredPolynomialExpressionEquivalence.mjs`, and that file's ledger record. The rest of the audited code is unchanged. The audit's own tests are the last commit.

## Against the audited cut

80,000 random answers, through the server's grader, on the audited cut, on main, and on this one:

| Audited | Main | This | Answers | |
|---|---|---|---|---|
| wrong | right | wrong | 847 | what the patch is for |
| right | wrong | wrong | 725 | main already refuses them: its rules on function values and capitals |
| right | right | wrong | 1 | `log 33txX` for `log(33tx)X`. Without brackets it is read as log(33txX), the textbook reading in the audited note, so it is truly wrong |
| wrong | any | right | 0 | |
| right | wrong | right | 577 | wrong on main today, right after: see below |

Four right answers were in the third row at first, all with odd capitals such as `ylOg(3t)` in a question that also has a function g. They are mended in the patch below, with tests.

**The 577 that go from wrong to right.** They are `sin^2(x)` for `sin(x)^2`, equal answers the old reader missed, and the logarithms of the patch below. Worked out with numbers, all 577:

- **568 are the same value,** 121 of them but for the capitals of a letter, which main's rule lets pass.
- **1 is right by main's rule** that h of a letter other than x or t is a quantity: `sin(3h yt3)` for `sin(3h(yt3))`.
- **8 I cannot call the same value.** All are typed without brackets, after a letter, and main already takes the same shape without the letter:

| Typed | Key | Main today |
|---|---|---|
| `ylog 44y`, `slog 5nX^2`, `Xlog 62` | `ylog(44)y`, `slog(5n)X^2`, `Xlog(6)2` | takes `log 44y` for `log(44)y` |
| `clog -11x`, `clog -6x` | `clog(-11)x`, `clog(-6)x` | takes `log -11x` for `log(-11)x` |
| `log 1y^2^2` (after `(t^2)*`), `csc xn^2^2` | `log(1y^2)^2`, `csc(xn^2)^2` | takes `log y^2^2` for `log(y^2)^2` |
| `ylog 4sqrt(…)` | `ylog(4)sqrt(…)` | takes `log 4sqrt(5y)` for `log(4)sqrt(5y)` |

**The first pass left 14 unread; the owner's yes (Q365, as the lead passed it on) asks audit ten to account for them.** Nine are the same value: eight once the checker reads `+-`, one that differs only in capitals. The other five are the last three rows above.

The factored-form reader, asked by itself, refuses a lone bracketed sum such as `(5x-g(3yx)4)` even for itself. In a question the same answer is right, because an answer identical to the key is right before any reader is asked.

## Committed questions

All 1,353 committed keys that hold a function, 148,575 comparisons, main against this cut. The only changes in a question's own reader are A2.5C's `common-natural-log-pair`, right to wrong: `nl(4)=t` for `ln(4)=t`. That is the one question the audited note named.

| Check | Result |
|---|---|
| Full platform suite | 22,579 tests, 22,577 pass, 0 fail, 2 skipped |
| Its own tests and the function-notation tests | 44 pass |
| Planted faults | not repeated on this cut: the code they were planted in is unchanged. 29 of 29 red on the audited one |
| Switch ledger; lint | exit 0; exit 0 |
