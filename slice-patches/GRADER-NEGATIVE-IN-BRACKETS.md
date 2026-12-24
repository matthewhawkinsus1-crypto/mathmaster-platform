# GRADER-NEGATIVE-IN-BRACKETS

> **Do not take this cut.** Audit ten refused it on 24 December 2026: some right answers turned wrong. It is being recut under the same name.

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
- **Patch:** `slice-patches/GRADER-NEGATIVE-IN-BRACKETS.patch` (3 commits).
- **Head commit:** `256d536e83143cfe673e293a77bf3af78613584c`; **tree:** `b76a71e1b9722012f717604dac717194ff1033b1`.
- **sha256:** `b07a39ace061c9670e3779f9d9a986fd9d5f0fb7d4c362d0a941fb065b1eb150`.

## What it does

In `normalizeFormPreservingSide` (`functions/shared/answerEquivalence.mjs`):

1. **Under a power** the brackets stay, unless the power is an odd whole number: `-2^3` is `(-2)^3`, and stays right.
2. **Straight after a factor** a multiplication sign takes their place: `x(-5)` is read as `x*-5`. Not after a function's name (`sin(-2)`), a command (`\ne(-5)`), or the words "or" and "and".
3. A factor written `*-5` can change places with the others, so `y^x+x(-5)` is still right for `x(-5)+y^x`.

`x+(-5)`, `x-(-5)` and `3(2)^n` are read as before. No switch. No stored work is regraded.

## Counts (server's grader, this patch against its base)

| Set | Right to wrong | Wrong to right |
|---|---|---|
| The 80,000 answers used for row 40 | 1 | 0 |
| The 50,000 with capitals and no brackets | 0 | 1 |
| 60,000 new pairs: a negative base under a power | 5,781 | 311 |
| 60,000 new pairs: a negative number in brackets, with or without a power | 4,366 | 504 |
| Committed questions: each key against the other texts of its own question, 33,879 comparisons | 0 | 0 |

Judged by value, 5,731 and 4,349 of the right-to-wrong have a different value. The other 50 and 17 are pairs like `-0.1^12` for `(-0.1)^12`, which are opposites too small for my check to tell apart. All the wrong-to-right have the key's value. The one in the 80,000 is `P -33*(…)` for `P(-33)*(…)`; the one in the 50,000 is `exp(…)+ncP(-33)` with its two terms swapped.

**On the committed questions' keys, main takes `x(-3)` for `x-3`:** for example `(x(-1))(x+1)(x-2)(x+2)` for `(x-1)(x+1)(x-2)(x+2)`, and `y=2x(-7)` for `y=2x-7`. Made from the keys by rule, 3,775 such answers turn wrong. I read a sample of them, not all; every one I read was a different number.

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
- **Four or more letters before the bracket** (`wxyz(-5)`), and a bracket after an absolute value's bar, are read as before.

**What a student reads.** Nothing about brackets. The miss gets "Not quite.", the tries left, and any message the question's author wrote. The platform's own check for common slips has no entry for this one.

| Check | Result |
|---|---|
| New tests: 4, through the assignment grader, the server's grader and My Math Path | pass; 3 of the 4 fail without the fix |
| Faults planted | red, 15 of 15 |
| Lint; switch ledger | exit 0; exit 0 |
| A student's Home, as downloaded | 170 bytes more; none to speak of once HOME-WITHOUT-GRADERS is in (15 for all the grading patches together) |
| Full platform suite | 22,589 tests: 22,587 pass, 0 fail, 2 skipped (two halves, 11,305 and 11,284), at the head commit above |
