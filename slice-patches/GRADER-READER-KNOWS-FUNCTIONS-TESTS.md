# GRADER-READER-KNOWS-FUNCTIONS-TESTS: delivery note

Tests only, asked for by audit ten on the two grader patches.

- **Base:** `e7e0a42fb5ae736217ee849f01a9aae8d65fe02c`, the head of GRADER-READER-KNOWS-FUNCTIONS.
- **Patch:** `slice-patches/GRADER-READER-KNOWS-FUNCTIONS-TESTS.patch` (1 commit). **Head commit:** `6c0428cd01de33638e2797509c365c9bc94fcf2d`; **tree:** `97d136116a1cf4a012f1909adb9ada5a8b049ff0`.
- **sha256:** `ca9dbc15825815439384d7904142889acad9bf332d3f1b4b439f316591524355`.

| Fault planted | Result |
|---|---|
| `copy < power` becomes `copy < 1` in splitMonomial | red. I saw it with a power inside brackets, `(x^2)(x+1)`; audit ten also sees `x(x+1)` marked right for `x^2(x+1)`. The test holds both |
| braces not counted in parseMonomial | red |
| `toPrecision(10)` becomes 3, or 6 | red |
| `ln(0)` read as 0 | red |
| capital letters not folded | red |
| the stand-in letter not checked against the answer | red |
| the check for a power after `\sin^2(x)` removed | green: `\sin^2(x)^3` is refused either way. A test now holds the refusal |

Both files pass. Lint exit 0. No code changed, so the full suite was not run again.

**Correction to the note of GRADER-READER-KNOWS-FUNCTIONS**, from the audit: `sin^2(x)` for `sin(x)^2` is not the only new match. About 1 random pair in 100 is newly right, all truly equal, such as `csc(e^t arctan t)` with its factors swapped.
