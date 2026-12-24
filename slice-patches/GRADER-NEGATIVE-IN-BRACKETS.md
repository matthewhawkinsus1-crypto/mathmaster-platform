# GRADER-NEGATIVE-IN-BRACKETS

The grader dropped the brackets round a negative number wherever they stood. So a wrong answer was marked right:

| Key | Marked right on main 60a4f37aa | Now |
|---|---|---|
| `(-2)^n` | `-2^n` | wrong |
| `(-2)^2` | `-2^2` | wrong |
| `x(-5)` | `x-5` | wrong |
| `x-5` | `x(-5)` | wrong |
| `3(-5)` | `3-5` | wrong |

- **Asked for by:** the integrator, 24 December 2026, for `-2^n`, after row 573. The last three rows are the same step and were found while fixing it; they are the second commit. The merge needs the owner's yes: marks go from right to wrong.
- **Base:** GRADER-POWER-BASE-IS-ONE-NUMBER, `b20c23e3097a9dcebb68fd86183fb27cd925d97d`, tree `51005fd43e47265a4e58b33722481d1f6020b0c9`.
- **Patch:** `slice-patches/GRADER-NEGATIVE-IN-BRACKETS.patch` (14 commits).
- **Head commit:** `fc94dc96485db23dc063425dd5cfdca011ba930c`; **tree:** `506c9df9c183a6c0f09b380744453b7eafd85ec3`.
- **sha256:** `9cfe75a4de13b99ec83c19fcdfe3bd4f791e6440ee88ff7ba62928a45706505f`.

## What changed since the second cut

Audit ten: take, with one small change to the second cut (sha256 `1b93d1d3…`). A bracket written with a long minus or a space, `(−3)` or `(- 3)`, now reads like `(-3)` under a power and after a factor, with tests. Elsewhere it is read as before, because `(−2)/(x+1)` and `cbrt(− 7)` are right on main and must stay so. Its two missing tests are in: `5-x*-2` is `5+2x`, not `5-2x`, and a kept bracket inside `∛( … )`.

100,000 more pairs, with long minuses and spaces mixed in: 3,179 right to wrong and 13,474 wrong to right. Three of the losses are the same expression in the other spelling: one holds double bars, two a number straight after an even negative power (`(-2.5)^(−2)5`). One pair turned right with a different value, inside double bars again.

**A gain worth knowing:** factors and terms can change places, so `7-3(n-1)` is now right for `7+(n-1)(-3)`.

`x(−5)` with a long minus is no longer right for `x−5`; it was on main.

## What changed since the first cut

Audit ten refused the first cut (sha256 `b07a39ac…`): some right answers turned wrong with the slips. All three of its points are mended, each with a test in both directions:

1. **Roots.** `sqrt((-3)^2+4^2)`, the quadratic formula, `√( … )` and `cbrt( … )` meet the editor's root again, on either side.
2. **Odd negative powers.** `-2^{-1}` is right for `(-2)^{-1}`.
3. **Short words.** "x is (-5)" is right for "x is -5", "3 to (-1)" for "3 to -1".

**The first note was wrong** to say that every loss has a different value. Its random pairs held no roots and no words. They now hold roots inside roots, words, fractions, absolute values, functions and the editor's own spellings. They found four more losses of the same kind, also mended and tested:

- a times sign beside a kept bracket in a fraction: `\frac{(-4)^t\cdot n}{2}` for `\frac{(-4)^tn}{2}`;
- a braced power there: `^{n-1}` for `^(n-1)`;
- the two factors in the other order: `(-4)^n(-2)` for `-2(-4)^n`;
- a bracket after an absolute value: `|x|(-5)` for `abs(x)(-5)`. The slip `|x|-5` now turns wrong as well.

Of the two cases audit ten raised, `x+x_1(-1)x` is right again for `x_1(-1)x+x`. `f*(-2)` for `f(-2)` is refused in the expression box, as on the base; in the factored-form and simplest-radical boxes it is still newly right, and I left that.

## What it does

In `normalizeFormPreservingSide` (`functions/shared/answerEquivalence.mjs`):

1. **Under a power** the brackets stay, unless the power is an odd whole number: `-2^3` is `(-2)^3`, and stays right.
2. **Straight after a factor** a multiplication sign takes their place: `x(-5)` is read as `x*-5`. Not after a function's name (`sin(-2)`), a command (`\ne(-5)`) or a word.
3. **Only where a bracket stays**, a typed root, a braced power and a written times sign are put in one spelling, so the two sides still meet.
4. A factor's own minus goes to its term, so factors can change places.

`x+(-5)`, `x-(-5)` and `3(2)^n` are read as before. No switch. No stored work is regraded.

## Counts (server's grader, this patch against its base)

| Set | Right to wrong | Wrong to right |
|---|---|---|
| 100,000 new pairs with roots, words, fractions, bars and functions | 3,341 | 10,039 |
| 80,000 like row 40's | 12 | 9 |
| 60,000: a negative base under a power | 5,851 | 312 |
| 60,000: a negative number in brackets, with or without a power | 4,480 | 576 |

**The 100,000, judged by value.** Right to wrong: 3,082 have a different value, 161 have no real value (a root or a logarithm of a negative), and 98 have the key's value ([all 98](../docs/handoffs/lanes/new-courses/negative-in-brackets-losses.tsv)):

- 8 are the same expression in the other spelling. The shrunk examples hold an absolute value inside another, or a fraction beside a term inside bars.
- 90 are the slip hidden by something else (`|-2^n|` for `|(-2)^n|`, `1^(n(-1))` for `1^(n-1)`), or terms swapped after a word ("x is …") or in a product of two numbers (`-2.5(-2)` for `-2(-2.5)`).

The kinds in that file are by form, not only by slip: a sum in another order after a word, `3 to -4+(-1)^n` for `3 to (-1)^n-4`, is in it too. Audit ten read all 98 and holds none of them against the patch.

Wrong to right: 8,079 have the key's value and 1,959 have no real value. **One has a different value:** `|b+|c|+(-1.5)|` for `|b+|c|(-1.5)|`. Inside double bars the slip `x-5` for `x(-5)` is still read as on main.

In the other sets the right-to-wrong with the key's value are 41 and 12, pairs like `(-0.1)^12` for `-0.1^12`: opposites too small for my check to tell apart. The 12 in the 80,000 are all `P -3` for `P(-3)`, with `P` or another letter.

**On the committed questions' keys, main takes `x(-3)` for `x-3`:** for example `(x(-1))(x+1)(x-2)(x+2)` for `(x-1)(x+1)(x-2)(x+2)`, and `y=2x(-7)` for `y=2x-7`. Made from the keys by rule, 3,777 such answers turn wrong. I read a sample of them, not all; every one I read was a different number.

## Every saved key with a power or a bracketed negative

[`negative-in-brackets-keys.tsv`](../docs/handoffs/lanes/new-courses/negative-in-brackets-keys.tsv): 1,725 keys from the 69 committed bank and lesson files, each with its verdict before and after for the forms this patch changes. A blank in a template is filled with 3 (`+3` where it is signed). No production record was read, so questions teachers wrote themselves are not in it.

| Form typed for the key | Right to right | Right to wrong |
|---|---|---|
| The key itself | 1,725 | 0 |
| `-(-3)` for `+3` | 864 | 0 |
| `x(-3)` for `x-3` | 0 | 1,078 |
| The key's own brackets dropped | 4 | 2 |

The two are `P-1` for `P(-1)` in a sentence. 802 keys have at least one change.

## For the audit to decide

- **A key typed without its brackets.** If a teacher's key is `3*-2^n` and they meant `3(-2)^n`, the student's `3(-2)^n` was right and is now wrong. No committed key is written so. Pre-Flight does not warn about it.
- **Four or more letters before the bracket** (`wxyz(-5)`), two or three letters with a space before it (`xy (-5)`), and double bars are read as before.

**What a student reads.** Nothing about brackets. The miss gets "Not quite.", the tries left, and any message the question's author wrote. The platform's own check for common slips has no entry for this one.

| Check | Result |
|---|---|
| New tests: 10, through the assignment grader, the server's grader and My Math Path | pass |
| Faults planted | red: 15 of 15 in the first cut, 13 of 13 in the second, 11 of 11 in the third |
| Lint; switch ledger | exit 0; exit 0 |
| A student's Home, as downloaded, on `df50a21a8` | 708,498 bytes with rows 40 and 573 and this patch; main is 707,041; the limit is 693.0 KB and this is 691.9 |
| Full platform suite | 22595 tests, 22593 pass, 0 fail, 2 skipped |
