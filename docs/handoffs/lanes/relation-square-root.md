# Lane: relation-square-root (a fix, on the integrator's written go-ahead of 2026-12-20)

Branch `claude/lane-relation-square-root`, cut from main `0d98233`. Reports to the integrator (`@parent`). No pull request, merge or deploy; nothing read from or written to production.
The go-ahead to push this branch and to change `algebraRelationFoundation.mjs` is the integrator's message of 2026-12-20 (this lane's original brief allowed pushes to `claude/lane-challenge-step-algebra-design` only).

## The finding, reproduced

- **Node:** `parseRelationSource('b^{2}=64')` keeps `b ^ (2)`; `takeSquareRootOfRelation` refuses it ("cannot prove this step preserves the real solution set"); `b^2=64` is accepted. Cause: `squareBase` read the exponent with `constantNodeValue`, which does not look through a bracket.
- **Real browser** (`tests/browser/relationSquareRoot.mjs` on `relationSquareRootMain.jsx`: the real QuestionEngine and relation workspace, no Firebase, 1366x768), pressing the workspace's own "Take square root":
  - refused on main: `b^{2} = 64`, `(b)^{2} = 64`, `(x+1)^{2} = 9`, and a student's paste: `6^2 + b^2 = 10^2`, subtract 36, rewrite the right side `64`, paste `b^{2}` as the simpler left side -> `b ^ (2) = 64`, refused;
  - accepted: `b^2 = 64` (control);
  - **the same four refusals at the released commit 33782fbd1** (a worktree of it with its own `npm ci`, the same harness copied in); the code on this path is identical there.
- **How a student reaches it** (read-only search of every generator, bank, import, seed, workflow and Live Challenge source):
  - **no shipped content** opens the relation workspace on an equation with a square in it (no Pythagorean 8.6C/8.7C or Algebra I square-root step items; Solver Race has no squares; radical lessons square by the student's own step, which the engine writes plain);
  - **typing on the keyboard writes `b^2`** (MathLive, no braces), and the virtual keyboard's square key also gives `b^2`: the typed path is not affected;
  - **reached by:** (1) pasting LaTeX with braces into a Simplify rewrite as the last step before the square root (a balanced step reprints the board as `b ^ 2`, so it matters only last); (2) a teacher- or AI-authored question whose `equation`/`equationLatex` is LaTeX (`authoringContract.js:608` routes squared structures to this workspace and sets no format rule; `assignmentBlueprint.js:528-531` copies a legacy `equation` into `equationLatex` unchanged); (3) a workflow stage whose equation falls back to the previous stage's MathLive answer (`WorkflowRunner.jsx:606-614`; no authored workflow does it today). A student who is refused can still rewrite the side again by typing `b^2`, or Undo.

## The fix

`functions/shared/toolMath/algebra-relations/algebraRelationFoundation.mjs` `squareBase`: `constantNodeValue(plainNode(node.args[1])) === 2`, exactly how `isPolynomialNode` and `factoredProductOf` in the same file read their exponents.

- **Accepted as a square:** the number 2 inside any brackets: `^2`, `^(2)`, `^((2))`, `^{2}` (LaTeX), `^{2.0}` (the same number; `b^2.0` was already accepted), `^(+2)`.
- **Refused, as before:** `^(3)`, `^(-2)`, `^(0.5)`, `^(x)`, and expressions worth 2 (`^(4/2)`, `^(1+1)`): the step never evaluates an exponent, plain (`b^(4/2)` is refused on main) or bracketed; the student simplifies it first.
- **Bases:** unchanged (`(x+1)`, `(2x)`, `(-x)`, `(b)` give `abs(base) = sqrt(...)` exactly as their plain spellings do; any real base is fine under abs).
- **Every protecting refusal stays:** a negative right side, a variable on the other side, `x^{2}+1 = 10` (not isolated), `2x^{2} = 18`, a cube, an inequality.

### Other readers of an exponent

- Fixed (on this path): `squareBase`.
- Already read through brackets: `isPolynomialNode`, `factoredProductOf`, the radical index reader (`plainNode`, same file); `simplifyBudget.mjs` `exactDegree`; `simplifyEngine.js` `hasUnitExponent`; `algebraExactRational.mjs`; `stepAlgebraEquivalence.mjs` `isNaturalExponent`.
- **Same blind spot, not on this path, NOT changed (named):**
  - `functions/shared/serverGrading/stepAlgebraEquivalence.mjs:648` `isPolynomialIn` (`child.args[1]?.isConstantNode`): `x ^ (2)` is read as "not a polynomial", so that grader takes its non-polynomial road for it. GRADING territory.
  - `src/algebraLikeTermsModel.js:76-78` (`node.args[1]?.type === 'ConstantNode'`): the equation workspace's like-terms model does not see `x ^ (2)` as a monomial.
- Not examined in depth (calculator tools, not this workspace): `graphingCalculatorModel.js:311,473`, `calculatorExpression.js:207`.

## What ran

- Unit tests `tests/platform/relationSquareRootLatexExponent.test.mjs`: 2 of 3 red on main, 3 of 3 green with the fix. Mutations each red: accept `>= 2`; accept 2 or 3; evaluate the exponent (`4/2`, `1+1` pass); accept `-2`; no bracket unwrapping (main).
- Browser driver `tests/browser/relationSquareRoot.mjs`: 4 findings on main, 4 on 33782fbd1, 0 with the fix.
- Grader fuzz (`npm run fuzz:graders`) and the grading parity audit (`npm run audit:grading-parity`): identical output before and after (the parity audit's one finding, an Algebra II radical expression item, is on both, unrelated).
- 109 test files (relation, radical, step algebra, inequality, absolute value, quadratic, Solver Race): 903 tests, the same verdict test by test before and after.
- Lint: 0 errors (warnings only, none in changed files). Switch ledger: 1 hunk, box d, check passes. First-load budget: identical with and without the fix (signIn 133.7, studentHome 690.6, teacherHome 801.6 KB gzip), within baseline.
- Whole platform suite: see the patch row below.

## The row

See `slice-patches/RELATION-SQUARE-ROOT.md` (base, commit, tree, sha256).

## How to resume

`git fetch origin claude/lane-relation-square-root && git checkout claude/lane-relation-square-root`; `npm ci --ignore-scripts` at the root and in `functions/`; `npx vite --host 127.0.0.1 --port 5231 --strictPort &` then `AUDIT_ORIGIN=http://127.0.0.1:5231 node tests/browser/relationSquareRoot.mjs`.
