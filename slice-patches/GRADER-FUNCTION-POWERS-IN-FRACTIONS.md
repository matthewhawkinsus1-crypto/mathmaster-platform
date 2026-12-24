# GRADER-FUNCTION-POWERS-IN-FRACTIONS: delivery note

In the My Math Path box for a simplified fraction (`equivalence: 'rationalExpression'`), `cln(3)^3` was refused even when typed exactly as the key. Audit ten found it while reading row 40's third cut. Grading only, no switch. No stored work is regraded.

- **Base:** `fc94dc96485db23dc063425dd5cfdca011ba930c`, tree `506c9df9c183a6c0f09b380744453b7eafd85ec3`: GRADER-NEGATIVE-IN-BRACKETS.
- **Patch:** `slice-patches/GRADER-FUNCTION-POWERS-IN-FRACTIONS.patch` (3 commits).
- **Head commit:** `7e610c0472d320903a68a0e6c3f5fa53ff3356bb`; **tree:** `efd470a35608592c3590f443280f206ef5abeb5a`.
- **sha256:** `40f0a87e6868b2edebcfa5b28136fa8fbef736bbff0ce6b4a2a54b7c2bd65c3f`.

**The cause.** The box refuses anything above the sixth degree. Since row 40 a function is one name, and it counted as two letters, so `c·ln(3)³` was of degree 7. The limit now counts letters only. The two sides must still be of equal degree, so an extra factor that cancels is still refused.

**It only gives marks back.** 180,000 random pairs in this box, against the base: 0 right to wrong; 37,004 wrong to right, every one of the same value as its key. No committed question has such a key.

| Check | Result |
|---|---|
| Its tests: nine functions, four arguments, powers 1, 2, 3, 4 and 8, a letter before and after, above and below the line | 3 pass; red on the base |
| Planted faults | 4 of 4 red |
| The other tests that touch this box and the readers under it | 131 pass |
| One test for row 573, as audit ten asked: a box that keeps the key's sides still refuses `.5^t=y` for `y=(0.5)^t` | pass; red without either option |
| Lint, switch ledger | 0, 0 |
| Full run | 22,599 tests: 22,597 pass, 0 fail, 2 skipped, at the head commit above |

**Found, not changed.** This box reads no square root: `2√x` is refused for itself on main too. No committed key has one.
