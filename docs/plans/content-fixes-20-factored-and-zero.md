# An unfactored answer, and steps that move 0 (PR-13)

**What reaches students:** two grade 6 factoring questions stop accepting the question typed back, and three Algebra questions stop drawing a 0 to move. This happens at the next question bank publish, after the merge. Both steps need the owner's yes.

| Question family | Before | After |
|---|---|---|
| `mm_gen_6_6_7C_reverse-factor` | "Factor 8x + 16…": `8x+16` was marked right | wrong |
| `mm_gen_6_6_7D_factor-gcf` | "Rewrite 4x + 12 as a product…": `4x+12` was marked right | wrong |
| `mm_A2_4F_v2_multistep-square-root` (both versions) | about 1 draw in 10 and 1 in 5 read "0 + √(5x − 6) = 3", with nothing to subtract | never 0 |
| `mm_A_5B_v2_error-negative-division` (the challenge version) | about 1 draw in 30 asked for the "Inequality after subtracting 0" | never 0 |

**Why the first two happened.** The key listed `8(2+x)` as another right form. With a key that starts its bracket with a number, the marker also takes the multiplied-out form.

**The fix.** That entry is gone, and each box now uses the marker's own `factoredForm` setting. Every factored form tried is right: the bracket either way round, the number in front or behind, with or without a product sign. A bigger or smaller common factor is wrong, because the question names the factor.

The first cut only removed the entry. Audit ten found that it lost a right answer, `(10+x)8`. The setting keeps it, and also `8(1*x+10)`, which main refuses.

The setting is a little kinder than main: `4(3x+2+1)` and `2*2(3x+3)` are right for `4(3x+3)`. Audit ten accepts both. Its final verdict comes on the last cut, with a full run that has 0 failed.

**Proof**

- Marked by the server's own code, before and after, with the key, six other factored forms and eight wrong answers. The new tests are red on the old bank.
- Of 722 families in the three banks, only these four change.
- Found by a sweep of every live Path question: each piece of math in the question was typed back into each expression and equation box (3,506 tries). The other hits are right answers that the question itself shows, or the marker rules below.

**Reproduced on plain main `60a4f37aa`**, with none of my patches: from the root of a checkout, `node content-fixes-20-reproduce.mjs`, the [script beside this page](content-fixes-20-reproduce.mjs).

| | Question typed back is marked right |
|---|---|
| main, `mm_gen_6_6_7C_reverse-factor` | 200 of 200 draws |
| main, `mm_gen_6_6_7D_factor-gcf` | 200 of 200 draws |
| with PR-13, each | 0 of 200 draws |

**`familyVersion`** goes up by one in the four families. That changes no student's stored mastery, deletes nothing and marks nothing again. Mastery is stored and scored by standard and `familyId`, never by version.

**Raised, not changed (checker code)**

- An inequality typed back is right. My list has this as rows 5, M7 and M46. The sweep adds `mm_A_5B_v2_variables-both-sides`, `mm_A_5B_v2_error-negative-division`, `mm_gen_7_7_11A_solve-at-least` and `mm_gen_7_7_11A_solve-at-most`.
- `mm_A_11B_v2_add-rational-exponents` says "Simplify completely", and takes the unsimplified product when both exponents happen to be whole, such as x^(3/3) · x^(6/3).

**Where it is:** cut with PR-8 and PR-9 on the firm base, without PR-10 to PR-12, in [slice-patches/on-62ee0030](../../slice-patches/on-62ee0030/README.md). That page has the hashes and the gates: 23,276 pass, 0 fail, 2 skipped.
