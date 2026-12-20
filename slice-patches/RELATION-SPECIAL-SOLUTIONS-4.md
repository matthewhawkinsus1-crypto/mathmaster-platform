# RELATION-SPECIAL-SOLUTIONS-4: the review fixes on pull request #856 (the row)

| Field | Value |
| --- | --- |
| Patch | `slice-patches/RELATION-SPECIAL-SOLUTIONS-4.patch` (`git format-patch`, 4 commits; `git am`) |
| Base | `8aaa2e6d9758` (the pull request's head, `claude/pr-step-algebra-special-solutions`, tree `0fb3c471b8e9…`) |
| Commits | 1 nested odd roots (tree `134f12be1d63c26a3216a2a7857b61a4ba330cec`); 2 OR coverage (`2a755dc6f8871f346ee63315172b93db1db36976`); 3 overflow is not a hole (`fdbcb49fec86d70a9d01d75c82d2c8a91cf6a0a3`); 4 ledger box d and notes (`4054cfb78bf6fe6e54830fa26ffa6b3f11ddf13c`) |
| Final tree | `4054cfb78bf6fe6e54830fa26ffa6b3f11ddf13c` (`git am` on 8aaa2e6d9 in a clean worktree reproduces all four) |
| sha256 | `b308e4682d477d89be6636481793d0e8638d811b1ab793f93948964a41cf53a6` |
| Product change | `functions/shared/serverGrading/stepAlgebraEquivalence.mjs` only (GRADING); box d. No new server function, no switch, first load unchanged. |

## The three claims, tested first (verdict for "All real numbers"; truth in brackets)

| Claim | Relation | main e281c2f33 | PR 8aaa2e6d9 | this patch |
| --- | --- | --- | --- | --- |
| 1 nested odd roots | `(x^(1/3))^(1/3) = x^(1/9)` [right] | accepted | **refused** | accepted |
| 1 | `((x^3)^(1/3))^(1/3) = cbrt(x)` [right] | accepted | **refused** | accepted |
| 2 OR covers the hole | `x/x = 1 OR x = 0` [right] | accepted | **refused** | accepted |
| 2 | `x/x = 1 OR x = 1` [wrong: fails at 0] | **accepted** | refused | refused |
| 2 | `x/x = 1` [wrong] | **accepted** | refused | refused |
| 3 overflow | `10^(x^2) - 10^(x^2) = 0`, `0 * 10^(x^2) = 0`, `2^(x^2) - 2^(x^2) = 0`, `e^(x^2) - e^(x^2) = 0` [right] | accepted | **refused** | accepted |
| 3 | `10^(x^2) = 10^(x^2)` [right] | accepted | accepted | accepted |

All three claims were real.

## Reachability: none in today's content

- **Nested odd roots:** none in any relation source. `(x^(1/3))^2` appears only as a label in an Algebra II sort item (`thanksgiving-packet`), not a relation.
- **OR originals:** only compound linear inequalities (`x < −1 or 2 ≤ x ≤ 5`, Algebra II module 1 interval lesson), which have no hole.
- **Overflow inside ±50:** none authored. Overflow starts for `10^(x^2)` at |x| > 17.557, `e^(x^2)` at 26.642, `2^(x^2)` at 32. `10^x`, `e^x` and `2^x` overflow only past x = 308, 709 and 1024, never inside ±50 (10^50 is finite).

## The rules

1. **Nested odd roots:** the real-root rewrite is bottom-up (`realOddRootNode`: children first).
2. **OR coverage:** a point is a hole only when some branch is undefined there AND no defined branch holds there. Not the brief's looser "no branch is defined there": that would accept `x/x = 1 OR x = 1` (at 0 the second branch is defined but false, so 0 is not a solution). `x/x = 1` alone stays refused.
3. **Overflow:** where an expression is not finite at a point, its parts are evaluated bottom-up (`holeReader`). The point is a hole only when a part is not finite although every input to it is finite: not a number (0/0, sqrt(-1), an even root of a negative, an error), or infinite at a pole (division by 0, 0 to a negative power, a function other than exp/sinh/cosh). Infinity from overflow (+ − × and a power of a nonzero base; exp/sinh/cosh), and anything that inherits a non-finite input (∞ − ∞, 0 · ∞), is not. This replaces B's isolated-infinite-neighbour test, which it covers more precisely.
   - *What it still gets wrong:* a function this list does not know that overflows from finite input would be read as a pole, a hole (e.g. `gamma`, not used by any relation item).
   - *Not caught, before or after, and not by this rule:* a complex middle that comes back real at the top (`sqrt(x)^2 = sqrt(x)^2`, where sqrt(-4)^2 = -4 + 0i). It is checked only where the top value is not finite.

## What ran

- `tests/platform/relationHoleReview.test.mjs`: test 1 red on 8aaa2e6d9; test 2 red at commit 1; test 3 red at commit 2; all green at the head.
- Mutations, each red:
  - 1: children not rewritten first.
  - 2: the looser rule (any defined branch covers); a hole only where every branch is undefined.
  - 3: an inherited non-finite counted as born; division by 0 as overflow; a NaN from finite inputs not a hole; every function's infinity as overflow.
- Unchanged from 8aaa2e6d9: every verdict of the hole/defined-everywhere set (1,118), the finite families (178) and the constant-difference set (612).
- `fuzz:graders` identical (timings aside); `audit:grading-parity` identical (run time aside); 122 relation/step-algebra/equivalence files, 1,061 tests: identical.
- The existing relation tests (`relationHoles`, `relationRealOddRoots`, `relationConstantDifference`, `relationLatexExponentIdentity`): green, no assertion changed.
- `npm run lint`: exit 0, 0 errors. `npm run ledger:switches`: passes (recut: one entry re-boxed d).
- `npm run test:platform` on the head, nothing else heavy running: 21,585 tests, 21,582 pass, 0 fail, 3 skipped, exit 0.
- Not run: `test:rules` (no rules change), `build:firebase`, the first-load build (grader code only, server side).
