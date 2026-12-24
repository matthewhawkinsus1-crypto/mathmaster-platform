# GRADER-POWER-BASE-IS-ONE-NUMBER

Polish row 573. The grader refused `(.5)^t` for the key `(0.5)^t`. Confirmed on main 60a4f37aa and on this patch's base, for every answer type tried, with `.5^t`, `(0.50)^t`, `(50/100)^t`, `(1/2)^t`, and the same after `80` or `y=80`. `0.5^t` was already right.

- **Asked for by:** the integrator, 24 December 2026, as its own patch after the third cut of row 40. The merge needs the owner's yes.
- **Base:** GRADER-READER-KNOWS-FUNCTIONS-THREE, `d0bf9259ca767ad69efe8fc921db0261f098bb6f`, tree `e78b6aaacecbb1b3d452f8e0495095897723f300`.
- **Patch:** `slice-patches/GRADER-POWER-BASE-IS-ONE-NUMBER.patch` (4 commits).
- **Head commit:** `b20c23e3097a9dcebb68fd86183fb27cd925d97d`; **tree:** `51005fd43e47265a4e58b33722481d1f6020b0c9`.
- **sha256:** `3b0aaf0e4ec6ec91d8bad00e72b57718078d90966f1ab03aa5c9e14058d17f41`.

## What it does

No reader works out a power with a letter in it, so the numbers in one were compared as text. `functions/shared/powerNumbers.mjs` writes both sides one way, and `sameValue` compares them once more:

1. a decimal with its leading zero and without spare ones: `.50` is `0.5`;
2. `e^(-t)` as the editor's `e^{-t}`, which main also refuses. Not when a `/` follows: `e^(-t)/2` keeps the reading it is drawn with (GR04, the owner's ruling);
3. a base that is one number, under a power with a letter in it, as a fraction in lowest terms.

It is asked only after the comparisons above it have refused, and it can only add a yes. **No right answer can turn wrong.** No switch; no stored work is regraded.

## Counts (server's grader, this patch against its base)

| Set | Right to wrong | Wrong to right |
|---|---|---|
| The 80,000 answers used for row 40, and the 50,000 with capitals and no brackets | 0 | 0 |
| 60,000 new pairs: a number base, a power, a coefficient, an added term | 0 | 18,357 |
| Committed questions: 2,658 keys with a power, 193,161 comparisons | 0 | 29, one question's key, `a*(0.5)^(n-1)` |

The 80,000 hold almost no decimals, so their 0 shows only that nothing else moved. The 60,000 were made for this patch, and are close to its own rules. Judged by value, 18,310 of the 18,357 have the key's value. My value reader could not read the other 47; those I looked at all start `(1/2)` followed by a number, and match by eye. None was found to have another value.

## For the audit to decide

- **`(2/4)^t` for the key `(1/2)^t`, and `(4/2)^t` for `2^t`, are now right.** Main already takes `(2/4)x` for `(1/2)x`, so this follows it. A question that wants the base in lowest terms would need to say so.
- **Not worked out, still refused:** `(1+.05)^t` for `(1.05)^t`; `80/2^t` for `80(0.5)^t`; `(0.33)^t` for `(1/3)^t`; `(.5)^(2t)` for `(0.25)^t`.

## Found on main, not changed here

- `-0.5^n` is right for the key `(-0.5)^n`, and `-2^n` for `(-2)^n`. They are different numbers when n is even.
- `1.5^t*80` is refused for the key `80(1.5)^t`.
- `x(.5)^n` is refused for a key written `x0.5^n`.

| Check | Result |
|---|---|
| New tests: 4, through the assignment grader, the server's grader and My Math Path | pass; 2 of the 4 fail without the fix |
| Faults planted in the new file | red, 12 of 12 |
| Lint; switch ledger | exit 0; exit 0 |
| Full platform suite | 22,585 tests: 22,583 pass, 0 fail, 2 skipped (two halves, 11,013 and 11,572), at the head commit above |
