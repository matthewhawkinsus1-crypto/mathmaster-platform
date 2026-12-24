# GRADER-FUNCTION-POWERS-IN-FRACTIONS: delivery note

In the My Math Path box for a simplified fraction (`equivalence: 'rationalExpression'`), `cln(3)^3` was refused even when typed exactly as the key. Audit ten found it while reading row 40's third cut. Grading only, no switch. No stored work is regraded.

- **Base:** `fc94dc96485db23dc063425dd5cfdca011ba930c`, tree `506c9df9c183a6c0f09b380744453b7eafd85ec3`: GRADER-NEGATIVE-IN-BRACKETS.
- **Patch:** `slice-patches/GRADER-FUNCTION-POWERS-IN-FRACTIONS.patch` (4 commits).
- **Head commit:** `32b805df2e53300b94fb5922659e1168ae33ca0b`; **tree:** `7dcb5331b855bd5d4f05c7ce379ca787236a562e`.
- **sha256:** `4beb2bc82b435c65682cc9a479227b3ee183c163c4ed51dbf030638d5aa2d190`.

**The cause.** The box refuses anything above the sixth degree. Since row 40 a function is one name, and it counted as two letters, so `c·ln(3)³` was of degree 7. The limit now counts letters only. The two sides must still be of equal degree, so an extra factor that cancels is still refused.

**It only gives marks back.** 180,000 random pairs in this box, against the base: 0 right to wrong; 37,004 wrong to right, every one of the same value as its key. No committed question has such a key.

| Check | Result |
|---|---|
| Its tests: nine functions, four arguments, powers 1, 2, 3, 4 and 8, a letter before and after, above and below the line | 3 pass; red on the base |
| Planted faults | 5 of 5 red |
| The other tests that touch this box and the readers under it | 131 pass |
| One test for row 573, as audit ten asked: a box that keeps the key's sides still refuses `.5^t=y` for `y=(0.5)^t` | pass; red without either option |
| The limit below the fraction line (`1/x^7`), a test audit ten suggested; added after the full run, and nothing else changed | pass; red without that limit |
| Lint, switch ledger | 0, 0 |
| Full run | 22,599 tests: 22,597 pass, 0 fail, 2 skipped, on tree `efd470a35608`, one commit before the head |

**Found, not changed.** This box reads no square root: `2√x` is refused for itself on main too. No committed key has one.
