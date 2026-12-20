# Lane: relation-special-solutions (job 3, the integrator's written go-ahead of 2026-12-20 for `relationMatchesOriginal`)

Branch `claude/lane-relation-special-solutions`, cut from main `48dc73cc1`, with the LATEX-EXPONENT pair (lane relation-square-root, `slice-patches/LATEX-EXPONENT.patch` there, sha256 `9cb349e4…`) applied first by `git am`. This lane's patch is the two commits on top (row: `slice-patches/RELATION-SPECIAL-SOLUTIONS.md`). No pull request, merge or deploy; nothing read from or written to production. It goes to the integrator's audit, then to the owner before any pull request.

## Commit A: sides that differ by a constant

- **Today:** for a relation whose two polynomial sides differ by a constant (the squares cancel), the server's region scan reads the sides' rounding difference at ±1e12 (about ±1e8) as crossings. On the lane's family (`tests/platform/helpers/constantDifferenceRelations.mjs`: `(x+h)^2 op x^2+2hx+c` for 12 values of h, 5 of c, all five relations, plus six products; 306 relations x ASCII/LaTeX): **124 of 125** true "All real numbers" inequalities refused per form, and **every** right "No solution" refused (169 per form), equations included (`(x+1)^2 = x^2+2x+2`). The integrator's own family counted 168 of 168; this family is built differently, same fault.
- **Fix:** one relation (=, <, <=, >, >=) between two polynomials (`isPolynomialIn`) whose difference is identically a constant k is judged "k op 0", exactly: a degree bound from the expression (product = sum, power = times, at most 12), then exact rationals (`exactRationalFromNode`) at degree + 1 small integers (0, 1, -1, 2, ...). Anything else returns null and the scan judges it as before (its reach is not limited). Applies to "All real numbers" and to "No solution".
- **Changed verdicts** (1,224 judged): 586 change, **every one a wrongly refused right answer now accepted** (`docs/handoffs/lanes/relation-special-solutions/commitA-changed-verdicts.txt`): No solution 169 + 169, All real numbers 124 + 124 (ASCII + LaTeX). Finite answers (30 quadratics with integer roots, 48 linear inequalities, 3 quadratic inequalities, each right and wrong) and specials whose difference is not constant: identical before and after (`scripts/lane-probes/relationFiniteFamilies.mjs`).
- **Tests:** `tests/platform/relationConstantDifference.test.mjs`, red on the pair (2 of 4). Mutations each red: no constant check; `<` as `<=`; one point fewer than the degree needs (caught by `x^3 >= x`); "No solution" judged like "All real numbers"; product degree as max (caught by `x*(x-1)*(x+1) >= 0`).

## Commit B: "All real numbers" with a hole

- **Today:** the scan skips points where the original is undefined, so "All real numbers" was ACCEPTED for `x^(1/2) = sqrt(x)`, `x^(-1) = 1/x`, `x/x = 1`, `\frac{x+3}{x+3} = 1`, `\frac{2x}{x} = 2`, `\frac{1}{x}\cdot x = 1`, `\frac{x}{x} > 0`, `x^{-2} = \frac{1}{x^{2}}`, `(x-2)/(x-2) >= 1`, `log(x^2) = 2*log(abs(x))`, while `(x^2-1)/(x-1) = x+1`, `\sqrt{x}^{2} = x` and `sqrt(x)*sqrt(x) = x` were refused.
- **Fix:** on the "All real numbers" branch, the original is evaluated at every point of the scan's FINE window (±50, 4,001 points, step 0.025). Not a number (0/0, a square root of a negative, an evaluation error) is a hole; an infinite value is a hole only with finite neighbours (1/x at 0), so overflow running to the window's edge (`10^(x^2)`) is not. Far windows never looked at. "No solution" untouched.
- **Changed verdicts** (1,118 judged: the hole list, a defined-everywhere list, both generated sets): 10 change, **every one a wrongly accepted answer now refused** (`commitB-changed-verdicts.txt`). The must-stay-right list stays right: `\sqrt{x^{2}} = |x|`, `x^0 = 1`, `|x| >= 0`, `x^2 >= 0`, `2^x = 2^x`, `10^(x^2) = 10^(x^2)`, `\frac{x^{2}+1}{x^{2}+1} = 1`, `abs(x)^2 = x^2`, `sqrt(x^2+1) > 0`.
- **Tests:** `tests/platform/relationHoles.test.mjs`, red on commit A (1 of 5). Mutations each red: no hole check; every infinite value a hole (overflow too); not-a-number not a hole; "No solution" refused too.
- **Limits, by design:** a hole beyond ±50, or between the grid points (`1/(x-0.3)*(x-0.3) = 1`: 0.3 is not hit exactly in floating point), is not seen. Sides whose values overflow into Infinity - Infinity (not-a-number) inside ±50 would read as a hole; none in the sets.

## Reported, not changed

- **What a student can enter for an identity with a hole: only "All real numbers".** The relation workspace has no "≠": its relations are `=`, `<`, `<=`, `>`, `>=` (`RESTORABLE_RELATIONS`, `VALID_STUDENT_RELATIONS` in `algebraRelationFoundation.mjs`); `x \neq 0` is a syntax error and `x != 0` even parses as `x! = 0`. Its Simplify accepts `x/x` -> `1` and `(x+3)/(x+3)` -> `1` as equivalent (`relationExpressionsEquivalent` samples and skips the hole), and `1 = 1` then allows the "All real numbers" claim (`obviousSpecialClaim`). A student could in principle build `x < 0 OR x > 0` only through moves the workspace does not offer. **So after commit B such an item is unanswerable.** Pre-Flight should warn the author: the place is `src/platform/preflight/impossibleItemsPreflight.js` (advisory "questions that cannot have the answer they look like they ask for", shown in its own panel, never a block), a new case beside its systems and vertex cases: a step-algebra relation question whose relation is undefined somewhere in ±50 (the same fine-window test, run on the authored relation). No such item is in today's content (the integrator's sweep: 3,084 files, 2,141 relation strings).
- **Finding 5: `x(x+2)` is read as a call of a function named x** by the relation workspace's parser, so nothing can evaluate it and every verdict on it fails (a right `x = 1 OR x = -3` for `x(x+2) = 3` is refused; `x*(x+2) = 3` is accepted). **Already known and mostly handled:** `src/platform/contract/relationGivenProducts.js` rewrites an AUTHORED given (`x(x - 5) = 0` -> `x*(x - 5) = 0`) at compile (`assignmentBlueprint.js`), Pre-Flight warns on one that skipped the compile (`relationGivenProductProblem`), and the radical/quadratic tools rewrite what a student types. **The gap:** a relation source taken from the PROMPT text (`extractPromptRelationSource`) is not rewritten. Pinned as it is in `relationConstantDifference.test.mjs` (that test calls the grader directly, below the compile).
- **Finding 6: "All real numbers" is refused for `2^x > 0` and `exp(x) > 0`,** before and after both commits (on main too): far out the scan sees 2^x underflow to 0, and 0 > 0 is false. The integrator's brief listed `2^x > 0` as must-stay-right; it was never right.
- **Also seen:** Simplify's equivalence check accepts rewriting `x/x` as `1` (domain ignored), which is how a hole item reaches "All real numbers".

## Commit C (the audit's correction to B): an odd root of a negative is its real root

- **The fault B introduced:** mathjs takes (-8)^(1/3) as the complex principal root (1 + 1.73i), which B's hole check read as a hole, so a right "All real numbers" for `(x^3)^(1/3) = x` was refused.
- **Choice between the audit's two rules:** "a complex value with a negligible imaginary part is real" does not work: `((-8)^3)^(1/3)` is 4 + 6.93i. The other rule is taken: a constant rational power p/q in lowest terms with q odd is the real root.
- **The value, not only the hole:** for "All real numbers" the original is rewritten before it is judged, `b^(p/q)` -> `nthRoot(b, q)^p`, which mathjs evaluates as the real root (`nthRoot(-8, 3) = -2`). The hole check and the region scan both see the real value, so `(x^3)^(1/3) = |x|` is still refused on the negatives by VALUE, not skipped.
- **Result:** right in both forms: `(x^3)^(1/3) = x`, `x^(1/3) = cbrt(x)`, `(x^5)^(1/5) = x`. Still wrong: `x^(1/2) = sqrt(x)`, `(x^2)^(1/2) = x`, `(x^3)^(1/3) = |x|`, `x^(-1/3) = 1/cbrt(x)`. Every verdict of B's 1,118-verdict family and of the finite families unchanged.
- **Mutations:** red: no rewrite; real root without its sign; real roots seen by the hole check only. Verdict-equivalent, so it cannot go red: rewriting even roots too (mathjs's nthRoot itself throws on an even root of a negative, a hole either way).

## Stated limits and residuals (no change)

- A hole off the 0.025 grid or beyond ±50 is not seen ("All real numbers" still accepted).
- The far scan's fixed tolerance (1e-8) at large values: "All real numbers" still refused for `(x^2+1)^6 > x^12`, `2^x > 0`, `exp(x) > 0`, and two spellings of one root that round apart (`x^{\frac{2}{3}} = \sqrt[3]{x^{2}}`, `cbrt(x)^2 = cbrt(x^2)`). Pre-existing, one family.
- Prompt-derived relation sources are not rewritten by `explicitRelationGivenProducts` (finding 5's gap).

## Proposal (not built): the Pre-Flight advisory

**Where:** `src/platform/preflight/impossibleItemsPreflight.js`, a third case in `auditAssignmentImpossibleItems` beside the systems and vertex cases; advisory, its own panel, never a block, never in the readiness diagnostics (as that file's header requires).

**Which questions:** a step-algebra question that opens the relation workspace (`usesRelationWorkspace`) and whose relation source (`relationSourceFromQuestion`, the same the workspace and the grader read) has only its own variable.

**The exact check:** parse the source with `parseRelationSource`, apply the same real-odd-root rewrite as commit C, and evaluate every expression at the fine window's 4,001 points (x = -50 + 100*i/4000). If any point is not a number (or an isolated infinite value), the relation has a hole: warn. Also warn when the relation source came from the PROMPT (`extractPromptRelationSource`) and contains the variable straight before a bracket (`x(`), since that source is not rewritten by `explicitRelationGivenProducts`.

**What the teacher reads** (proposed): "This relation is undefined at x = {first point}, so 'All real numbers' is not its answer, and a student cannot write 'x ≠ {point}' in the relation workspace. Rewrite the item (for example, ask for the value it simplifies to), or accept that no answer will be marked right."

**Cost and risk:** one module in the teacher's editor path; it needs mathjs, so it must be loaded with the other Pre-Flight checks, never in a student's first load. Test: the hole family warns, the defined-everywhere list and the generated identity sets do not.

## What ran

See `slice-patches/RELATION-SPECIAL-SOLUTIONS.md`.

## How to resume

`git fetch origin claude/lane-relation-special-solutions && git checkout claude/lane-relation-special-solutions`; `npm ci --ignore-scripts` at the root and in `functions/`; probes in `scripts/lane-probes/` (read-only).

## KNOWN RESIDUALS (the integrator's audit, 2026-12-20; none built, all unreachable from today's content)

Each with the audit's proposed fix. (1) and (2) re-checked on the branch head: both as stated.

1. **Nested odd roots are still refused:** `((x^3)^(1/3))^(1/3) = cbrt(x)`, "All real numbers" refused. mathjs's `transform` does not walk into the node it returns, so only the outer power is rewritten. *Fix:* rewrite bottom-up (the inner power first).
2. **The real-root reading covers only "All real numbers":** on the values path `x^(1/3) = -2` with the answer `x = -8` is refused, because the candidate check evaluates the complex root (pre-existing). *Fix:* apply the same real-odd-root reading to the whole original, for every summary.
3. **`x^{\frac{2}{3}} = \sqrt[3]{x^{2}}` is refused by the far scan:** the two spellings round apart (3.9999999999999996 against 4) beyond the 1e-8 tolerance at large values.
4. **The far-scan family:** "All real numbers" refused for `(x^2+1)^6 > x^12`, `2^x > 0`, `exp(x) > 0` (fixed absolute tolerance, overflow and underflow far out).
5. **Holes off the 0.025 grid or beyond ±50 are still accepted** as "All real numbers".
6. **An identity with a hole is unanswerable in the relation workspace** (no "≠"; Simplify takes x/x to 1, then only "All real numbers"): the Pre-Flight advisory proposed above.

## Final state

The integrator takes the five commits as one pull request for the owner: LATEX-EXPONENT's two, then A, B, C. `git am` of `LATEX-EXPONENT.patch` then `RELATION-SPECIAL-SOLUTIONS-3.patch` on main `e281c2f33c483529aae51ee86dcca6b5aaa9e33f` applies (one cosmetic warning: a blank line at the end of `tests/browser/relationSquareRoot.mjs`); the five trees there:

| Commit | Tree on e281c2f33 |
| --- | --- |
| Relation workspace square root | `61f5d2623d5e68c49a61a88f7faf6a250b03e181` |
| "All real numbers" for x^{2} as for x^2 | `a6d1ef9e2c307835ffd3f7d5f3e92d8d4aeacac6` |
| A: constant difference | `fe6aaa849b3dd87d37ed9a31e736780fedd13f51` |
| B: holes | `15c143e977dd925db240be4eb01328f70aab4959` |
| C: real odd roots | `0fb3c471b8e9818096b30d3dabf51399d307af0b` |

No more code on this branch. The lane is idle.

## Review fixes on #856 (2026-12-20): RELATION-SPECIAL-SOLUTIONS-4

The automated reviewer's three findings were all real (each accepted on main, refused on the pull request's head 8aaa2e6d9). They are fixed by four commits on 8aaa2e6d9 (nested odd roots bottom-up; OR coverage, with the stricter rule; overflow is not a hole; ledger). The patch, its trees and what ran are in `slice-patches/RELATION-SPECIAL-SOLUTIONS-4.md`. The local working branch `work-special-4` is not pushed; the patch is the deliverable.

Added to the KNOWN RESIDUALS:
7. A complex middle that comes back real at the top (`sqrt(x)^2 = sqrt(x)^2`) is not seen as a hole (before and after). Proposed fix: run the part-by-part reading at every point, not only where the top value is not finite (costlier).
8. `sqrt(x)^2 = x OR x < 0` (true everywhere) is refused by the far scan's rounding, as on main: the residual family 3/4.

## FOR THE NEW INTEGRATOR AND THE AUDIT LANE: the three automated-review findings on #856 (written 2026-12-20T12:27:14Z)

The previous integrator (session_01L3q7PSFDwqr47go616HEWT) gave this job; the lead passed to session_01CM3eFmViZa1oFVoRnsQaUK at 11:16 UTC (lead page, "lead taken" section, checked on claude/district-platform-phase2 at 2026-12-20T12:27:14Z). This section is the delivery: nothing was sent to the new integrator. Pull request #856 head at the start: `8aaa2e6d9758` (tree `0fb3c471b8e9`), on main `e281c2f33`. Test file: `tests/platform/relationHoleReview.test.mjs` (one test per finding). Verdicts are for "All real numbers"; [truth] in brackets.

### Finding 1: nested odd roots (`withRealOddRoots`)
- **Test:** `(x^(1/3))^(1/3) = x^(1/9)` and `((x^3)^(1/3))^(1/3) = cbrt(x)`, both ASCII and LaTeX, must be right; `(x^(1/2))^(1/3) = x^(1/6)` and `((x^3)^(1/3))^(1/3) = abs(x)^(1/3)` must stay wrong.
- **Main e281c2f33:** accepted [right]. **8aaa2e6d9:** REFUSED. The claim was real.
- **Reachable:** no relation source in the bank, imports or generators has a power of a fractional power. `(x^(1/3))^2` appears only as a label in an Algebra II sort item.
- **Fixed** (commit 1): the real-root rewrite works bottom-up (`realOddRootNode`, children first).

### Finding 2: an OR whose other branch covers the hole (`originalHasHole`)
- **Test:**
  - must be right: `x/x = 1 OR x = 0`, `x/x = 1 or x = 0`, `(1/x)*x = 1 OR x = 0`, `\frac{x}{x} = 1 OR x = 0`;
  - must stay wrong: `x/x = 1`, `x/x = 1 OR x = 1`, `x/x = 1 OR x > 0`, `sqrt(x)^2 = x OR x < -1`.
- **Main:** `x/x = 1 OR x = 0` accepted [right]; it also wrongly ACCEPTS `x/x = 1` and `x/x = 1 OR x = 1`. **8aaa2e6d9:** `x/x = 1 OR x = 0` REFUSED; the other two correctly refused. The claim was real.
- **Reachable:** the only OR originals in content are compound linear inequalities (an Algebra II interval lesson), which have no hole.
- **Fixed** (commit 2): a point is a hole only when some branch is undefined there AND no defined branch holds there.
  - Not the previous integrator's looser rule ("only if no branch is defined"): it would accept `x/x = 1 OR x = 1`, which fails at 0 (the second branch is defined but false).
  - `x/x = 1` alone stays refused.

### Finding 3: overflow read as a hole (`pointKind`)
- **Test:**
  - must be right: `10^(x^2) - 10^(x^2) = 0`, `0 * 10^(x^2) = 0`, `2^(x^2) - 2^(x^2) = 0`, `e^(x^2) - e^(x^2) = 0`, `10^{x^{2}} - 10^{x^{2}} = 0`, `10^(x^2) = 10^(x^2)`, `10^(x^2)/10^(x^2) = 1`;
  - must stay wrong: `x/x = 1`, `1/x * x = 1`, `x^(-1) = 1/x`, `log(x^2) = 2*log(abs(x))`, `(10^(x^2)*x)/x = 10^(x^2)`.
- **Main:** the overflow identities are accepted [right]. **8aaa2e6d9:** REFUSED (except `10^(x^2) = 10^(x^2)`, accepted on both). The claim was real.
- **Reachable:** none authored. Overflow inside ±50 starts for `10^(x^2)` at |x| > 17.557, `e^(x^2)` at 26.642, `2^(x^2)` at 32. `10^x`, `e^x` and `2^x` overflow only past x = 308, 709 and 1024, never inside ±50 (10^50 is finite).
- **Fixed** (commit 3): where an expression is not finite at a point, its parts are evaluated bottom-up (`holeReader`). The point is a hole only when a part is not finite although every input to it is finite:
  - not a number (0/0, sqrt(-1), an even root of a negative, an error);
  - or infinite at a pole (division by 0, 0 to a negative power, a function other than exp/sinh/cosh).
  - Infinity from overflow, and anything inheriting it (∞ − ∞, 0 · ∞), is not.
  - Still wrong: an unlisted function that overflows from finite input reads as a pole (`gamma`; unused).

### The row: slice-patches/RELATION-SPECIAL-SOLUTIONS-4.patch
- **Base:** `8aaa2e6d9758`.
- **Commits** (made locally on `work-special-4`, not pushed; the patch is the deliverable):
  - `4131c20f` nested odd roots, tree `134f12be1d63c26a3216a2a7857b61a4ba330cec`;
  - `b3671996` OR coverage, tree `2a755dc6f8871f346ee63315172b93db1db36976`;
  - `fdfbc835` overflow, tree `fdbcb49fec86d70a9d01d75c82d2c8a91cf6a0a3`;
  - `37a11121` ledger box d and notes, tree `4054cfb78bf6fe6e54830fa26ffa6b3f11ddf13c` (final).
- **Checked:** `git am` of the patch on 8aaa2e6d9 in a clean worktree gives all four trees.
- **sha256:** `b308e4682d477d89be6636481793d0e8638d811b1ab793f93948964a41cf53a6`.
- **Lint:** `npm run lint` exit 0, 0 errors.
- **Ledger:** `npm run ledger:switches` passes (recut: the merged helper hunk re-boxed d).
- **Tests:**
  - each finding's test is red at the commit before its fix and green after;
  - mutations, each red: (1) children not rewritten first; (2) the looser rule, and every-branch-undefined; (3) an inherited non-finite counted as born, ÷0 as overflow, a born NaN not a hole, every function's infinity as overflow;
  - unchanged from 8aaa2e6d9: 1,118 hole/defined-everywhere verdicts, 178 finite-answer verdicts, 612 constant-difference verdicts;
  - `fuzz:graders` and `audit:grading-parity` identical; 122 relation/step-algebra/equivalence files, 1,061 tests, identical;
  - the existing relation tests are green with no assertion changed.
- **Whole suite:** `npm run test:platform` on the head (nothing else heavy running), finished 12:21:24 UTC (output file time): 21,585 tests, 21,582 pass, 0 fail, 3 skipped, exit 0.
- **Not run:** `test:rules`, `build:firebase`, the first-load build (server grader only).
- Full detail: `slice-patches/RELATION-SPECIAL-SOLUTIONS-4.md`.

### Build checks on tree 4054cfb78bf6 (asked by the lanes lead, written 2026-12-20T12:35:25Z)

On the local branch `work-special-4` at `37a11121` (tree `4054cfb78bf6fe6e54830fa26ffa6b3f11ddf13c`, the patch's final tree), nothing else running:
- `npm run build`: exit 0 (finished 12:35:13 UTC).
- `node scripts/check-first-load-budget.mjs`: exit 0, "First-load budget: within baseline": signIn 133.7, studentHome 690.6, teacherHome 801.6 KB gzip (the same as main and as every earlier step of this lane).
- `npm run build:firebase`: exit 0 (finished 12:35:18 UTC; wrote the build manifest).
- `npm run test:rules`: not run (no rules file changes), as agreed.

Standing by for the audit's verdict.

## The audit's two additions to -4: RELATION-SPECIAL-SOLUTIONS-4b (written 2026-12-20T14:16:05Z)

The lanes lead's audit took -4 with one change (two items). Both are done as new commits on top of the -4 head `37a11121`, with no rebase. The recut patch carries all seven commits.

### The row
- **Patch:** `slice-patches/RELATION-SPECIAL-SOLUTIONS-4b.patch` (`git format-patch`, 7 commits, `git am`). `-4.patch` is kept as audited.
- **Base:** `8aaa2e6d9758`.
- **The two new commits:**
  - `d2d78af9` pins the pole of a power, tree `98b2441efdf3d916eb987d72d54f48abcd760dde`;
  - `0f3b693e` OR-only coverage, tree `23d6286bebd926060feaaec3fde8026bc716def4`.
- **The ledger commit:** `eef9552d` recut, box d, notes section E. **Final tree:** `bb966d29a216aa9af20bb1cb002d70bc9547160c`.
- **Checked:** `git am` on 8aaa2e6d9 in a clean worktree gives `bb966d29…`.
- **sha256:** `23e8cdddbb7c2d935c81a7a2787d2f09e3271530c03d7f3836e0191be7a148e4`.
- **Addition 1:**
  - `x^(-2) - x^(-2) = 0`, `(x-3)^(-1) - (x-3)^(-1) = 0` and `x^(-2) * x^2 = 1` are asserted refused (test 3 of `relationHoleReview`).
  - The audit's mutation (a power's infinity never a pole) is red: 2 pass, 1 fail.
- **Addition 2:**
  - Branches cover each other only when `connective === 'OR'`.
  - Test 2b: a hand-built `x/x = 1 AND x + 1 > x` is refused, and `x/x = 1 OR x = 0` is still accepted.
  - The test was red before the guard; removing the guard makes it red.
- **Unchanged from the -4 head:** 1,118 hole/defined, 178 finite and 612 constant-difference verdicts; `fuzz:graders` and `audit:grading-parity` identical; 1,061 relation tests identical; the other relation test files green with no assertion changed.
- **Lint:** exit 0, 0 errors. **Ledger:** passes (recut).
- **Build checks** (the module is not server-only: `checkpointEngine.js` and `typedSide.js` import it):
  - `npm run build` exit 0 (13:13:41 UTC);
  - first-load "within baseline", signIn 133.7, studentHome 690.6, teacherHome 801.6 KB gzip, unchanged;
  - `npm run build:firebase` exit 0 (13:13:46 UTC).
- **Whole suite:** `npm run test:platform`, 21,586 tests, 21,583 pass, 0 fail, 3 skipped, exit 0, finished 14:12:17 UTC.
- **Not run:** `test:rules` (no rules changes).

### Residual recorded for later (not this cut)
9. **Complex-middle cases the patch accepts as main does:** `sqrt(((E)^(1/3))^(1/3)) - sqrt(((E)^(1/3))^(1/3)) = 0` for seven inner expressions E, and `10^(sqrt(x^3)) - 10^(sqrt(x^3)) = 0` (the audit's 8 cases).
   - The pull request head refused them only by accident: a complex value read as a hole at the top.
   - The patch reads them as main does. The same family as residual 7: a part that is complex but does not make the top value undefined is not seen.
