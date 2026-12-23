# Content fixes 16: five exam hints that did not fit every number drawn

**What reaches students:** nothing at a merge or deploy. SAT and TSIA2 practice shows the new hints once a Path release that holds them is published, which is the owner's yes.

- **Patch:** `slice-patches/CONTENT-FIXES-16-HINT-WORDS.patch`, on top of `CONTENT-FIXES-15-MARKED-POINT.patch`. Land it together with 10-HINTS-ACT-TSIA2 and 11-HINTS-SAT-1 to 5.
- **Found by:** audit eight.

| Question family | Hint before | Hint after | Why |
|---|---|---|---|
| SAT `A_11B_1_product_exponent_law` | Write out what each power means. How many x's are multiplied in all? | The bases are the same, and they are multiplied. What do you do with the exponents? | Exponents go down to −8 |
| SAT `A_11B_3_quotient_exponent_law` | Each x on the bottom cancels one on the top. How many are left? | The bases are the same, and they are divided. What do you do with the exponents? | The same |
| SAT `A_3B_challenge_3_reverse-rate-from-change` | How much did the output grow from the start? Share that growth among the units of input. | How much did the output change from the start? Share that change among the units of input. | The rate can be negative |
| SAT `A_3B_psda_4_greatest-interval-rate` | The steps in x are equal. So compare only how much y rises in each one. | The steps in x are equal. So compare only how much y changes in each one. | y can fall |
| TSIA2 `qr_pc_2` | The car covers the same distance every hour. How many times does that happen? | The vehicle covers the same distance every hour. How many times does that happen? | The question says "vehicle" |

**No key, prompt, accepted answer or grader changes.** `familyVersion` does not rise again: patches 10 and 11 already raised it, and no release has carried them. It is a stamp on the served question, and mastery is scored by standard and family id, so stored evidence counts as before.

The patch also adds the test audit eight asked for on 6-OWN-POINT. It holds the sentence "Your answers about this point are right, but it is not a solution." With that branch turned off, the test fails.

## Gates

One full run on the tree of `PR-8-NUMBERS-AND-BOXES`, which holds this patch: 22,560 tests, 22,558 pass, 0 fail, 2 skipped as on `main`. Lint, build and the switch ledger exit 0.
