# Lane relation-special-solutions: why each box

Built on main 48dc73cc with the LATEX-EXPONENT pair (lane relation-square-root) applied first; its entries (box d) and notes are that lane's.

## A. Sides that differ by a constant (step algebra grading)

Box d (a fix to live grading, on the integrator's written go-ahead for `relationMatchesOriginal`, this job only). `functions/shared/serverGrading/stepAlgebraEquivalence.mjs`: for "All real numbers" or "No solution", one relation (=, <, <=, >, >=) between two polynomials (`isPolynomialIn`) whose difference is identically a constant k is judged as "k op 0", exactly: a degree bound from the expression, then exact rationals (`exactRationalFromNode`) at one point more than the bound. Anything else (a non-polynomial side, a degree over 12, a literal the exact arithmetic cannot hold) goes to the region scan as before. Before, the scan's widest window (±1e12) read the sides' rounding difference as crossings: every true "All real numbers" for such an inequality and every right "No solution" for such a relation was refused, ASCII and LaTeX alike. No switch is possible (one grader for every district), no new server function, nothing in the first load.

Proof: `tests/platform/relationConstantDifference.test.mjs` (306 relations x 2 forms x 2 answers; red on main and on the pair; mutations "no constant check", "< as <=", "one point fewer", "No solution judged like All real numbers", "product degree as max" each red). Every changed verdict is listed (`docs/handoffs/lanes/relation-special-solutions/commitA-changed-verdicts.txt`): 586, each a wrongly refused right answer now accepted. Finite answers, intervals and specials whose difference is not constant: identical before and after (`scripts/lane-probes/relationFiniteFamilies.mjs`).

## B. "All real numbers" is refused when the original has a hole (step algebra grading)

Box d (the same go-ahead). `functions/shared/serverGrading/stepAlgebraEquivalence.mjs`, `relationMatchesOriginal`: on the "All real numbers" branch the original is evaluated at every point of the region scan's FINE window (±50, 4,001 points); a value that is not a number (0/0, the square root of a negative, an error), or an infinite value with finite neighbours (1/x at 0), is a hole and the answer is refused. The far windows are never looked at (their overflow is not a hole: 2^x = 2^x and 10^(x^2) = 10^(x^2) stay right). Before, the scan skipped undefined points and ACCEPTED "All real numbers" for x/x = 1, x^(1/2) = sqrt(x), x^(-1) = 1/x and their like, while it refused (x^2 - 1)/(x - 1) = x + 1. "No solution" is not touched. Limits by design: a hole beyond ±50 or between the grid points is not seen.

Proof: `tests/platform/relationHoles.test.mjs` (red on commit A; mutations "no hole check", "every infinite value a hole", "not-a-number not a hole", "No solution refused too" each red); the must-stay-right list (sqrt(x^2) = |x|, x^0 = 1, |x| >= 0, x^2 >= 0, 2^x = 2^x, ...) and both generated identity sets keep their verdicts. Fuzz, parity and the relation suites before and after: in the lane status. Because of the relation workspace (a student can only reach "All real numbers" on such an item, and cannot write x ≠ 0), an item like x/x = 1 becomes unanswerable: the lane status names where Pre-Flight would warn (`src/platform/preflight/impossibleItemsPreflight.js`); no such item is in today's content.

## C. An odd root of a negative is its real root, not a hole (step algebra grading)

Box d (the same go-ahead; the audit's one correction to B). `functions/shared/serverGrading/stepAlgebraEquivalence.mjs`, `relationMatchesOriginal`: for "All real numbers" the original is judged with every power whose exponent is a constant rational p/q in lowest terms with q odd (q > 1) written as `nthRoot(base, q)^p`, which mathjs evaluates as the real root; the hole check AND the region scan see that real value. mathjs takes a negative base to a fractional power as the complex principal root ((-8)^(1/3) = 1 + 1.73i), so B read (x^3)^(1/3) = x as having a hole over the negatives and refused a right answer. The audit's other rule ("a complex value with a negligible imaginary part is real") was rejected: ((-8)^3)^(1/3) is 4 + 6.93i, so it would not make (x^3)^(1/3) = x right at all. An even q (x^(1/2)) is left as it is: a hole over the negatives.

Proof: `tests/platform/relationRealOddRoots.test.mjs` (red at B; (x^3)^(1/3) = x, x^(1/3) = cbrt(x), (x^5)^(1/5) = x right in both forms; x^(1/2) = sqrt(x), (x^2)^(1/2) = x, (x^3)^(1/3) = |x| and x^(-1/3) = 1/cbrt(x) wrong). Mutations red: no rewrite; the real root without its sign; real roots seen by the hole check only, not by the scan's values. One mutation is verdict-equivalent and so cannot go red: rewriting even roots too, because mathjs's nthRoot itself refuses an even root of a negative ("Root must be odd when a is negative"), which reads as a hole either way; the odd-only guard stays. Every verdict of B's family and of the finite families unchanged.

## Stated limits and residuals (no change)

- A hole off the fine window's 0.025 grid (1/(x - 0.3)*(x - 0.3) = 1) or beyond ±50 is not seen: "All real numbers" is still accepted for it.
- The far scan's fixed tolerance (1e-8) against large values: "All real numbers" is still refused for (x^2+1)^6 > x^12, 2^x > 0, exp(x) > 0, and for two spellings of one root that round apart (x^{2/3} = \sqrt[3]{x^2}, cbrt(x)^2 = cbrt(x^2)). Pre-existing, the same family; pinned where tested.
- A relation source taken from the PROMPT (extractPromptRelationSource) is not rewritten by explicitRelationGivenProducts, so x(x+2) written in a prompt stays a call of x (finding 5); the Pre-Flight advisory proposed in the lane status lists it.

## D. The review findings on #856 (three commits on 8aaa2e6d9)

Box d (the same go-ahead; fixes to B and C). Each was a right "All real numbers" that main accepted and the hole check refused; each test was red on 8aaa2e6d9.
1. Nested odd roots: the real-root rewrite is bottom-up (`realOddRootNode`), so `(x^(1/3))^(1/3) = x^(1/9)` and `((x^3)^(1/3))^(1/3) = cbrt(x)` are right again.
2. An OR whose other branch covers the hole: a point is a hole only when some branch is undefined there AND no defined branch holds there. `x/x = 1 OR x = 0` is right; `x/x = 1` and `x/x = 1 OR x = 1` stay refused (the looser "no branch defined" rule would have accepted the latter, wrongly, as main did).
3. Overflow is not a hole: where an expression is not finite, its parts are read bottom-up (`holeReader`): not a number from finite inputs, or infinite at a pole (division by 0, 0 to a negative power, a function other than exp/sinh/cosh), is a hole; infinity from overflow, and what inherits it, is not. `10^(x^2) - 10^(x^2) = 0`, `0 * 10^(x^2) = 0` are right again.

Proof: `tests/platform/relationHoleReview.test.mjs`; mutations red for each; every verdict of B's, the finite and the constant-difference sets unchanged from 8aaa2e6d9. Residual (not this rule, before and after): a complex middle that comes back real at the top (`sqrt(x)^2 = sqrt(x)^2`) is not seen.

## E. The audit's two additions to D

Box d. (1) A test pins the pole of a power (0 to a negative power is a hole): `x^(-2) - x^(-2) = 0`, `(x-3)^(-1) - (x-3)^(-1) = 0`, `x^(-2) * x^2 = 1` refused; the audit's surviving mutation (a power's infinity never a pole) is red now. (2) Coverage across branches applies only when the original's connective is OR; otherwise every branch's hole counts, as on 8aaa2e6d9 (a hand-built `x/x = 1 AND x + 1 > x` is refused). Not reachable (the workspace builds OR or no connective); a guard, on the lanes lead's ruling. Test: `relationHoleReview.test.mjs` 2b; the mutation (guard removed) is red.
