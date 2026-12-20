# LATEX-EXPONENT: the row (two-commit series)

| Field | Value |
| --- | --- |
| Patch | `slice-patches/LATEX-EXPONENT.patch` (`git format-patch`, 2 commits; apply with `git am`) |
| Base | `0d98233056b03db7fdeea55a601d1b518bde6fb8` (main) |
| Commit 1 | relation workspace square root (`squareBase`). Tree after it: `a103e9e47e6185a609d27f3f8efe293f91f4be92` (the same tree as RELATION-SQUARE-ROOT.patch, which the audit took) |
| Commit 2 | step algebra grading "All real numbers" (`isPolynomialIn`). Tree after it: `315d004d0ece56bc697ca10dfb35fb1bb6660739` |
| Checked | `git am` of the patch onto the base in a clean worktree gives both trees exactly. The series holds the product changes, their tests, the browser driver and the ledger records and notes; the lane's status, probes and these rows stay on `claude/lane-relation-square-root` (head 86bde536) and are not in it. |
| sha256 | `9cb349e46c6c97d55994c12a6be6ad26097b4f724dd7f11a57ac804e32faeb0a` |
| Product change | 2 hunks, both box d: `functions/shared/toolMath/algebra-relations/algebraRelationFoundation.mjs` `squareBase`; `functions/shared/serverGrading/stepAlgebraEquivalence.mjs` `isPolynomialIn` (GRADING). No new server function, no switch, first load unchanged. |
| Live behaviour | Changes for LaTeX-authored squares only: "Take square root" accepts `b^{2}`; the server accepts a true "All real numbers" for a LaTeX polynomial identity. Shown to the owner before any pull request. |
| Known cosmetic | `git am` warns of one blank line at the end of `tests/browser/relationSquareRoot.mjs`. |

## What ran

- Commit 1: see `slice-patches/RELATION-SQUARE-ROOT.md` (unit tests red on main / green, 5 mutations red; browser driver 4 findings on main and on 33782fbd1, 0 patched; fuzz, parity, 903 verdicts identical).
- Commit 2: `tests/platform/relationLatexExponentIdentity.test.mjs` main 2 pass / 2 fail, patched 4 / 0. Differential, 240 generated items x 2 forms = 480 verdicts: 93 change, every one a LaTeX identity going wrong -> right; no ASCII verdict, no non-identity verdict changes (`docs/handoffs/lanes/relation-square-root/job2-changed-verdicts.txt`). Mutations red: no unwrap; one bracket only; exponent bound lowered to 1. Not detectable by any verdict today (reported, not hidden): "any finite exponent is a polynomial", "any bracketed exponent reads as 2" (both roads give the same verdict because of the fourth finding).
- `npm run fuzz:graders`: identical but for timings; `npm run audit:grading-parity`: identical but for run time; 122 relation / step-algebra / equivalence test files, 1,061 tests: identical (each run with and without commit 2).
- `npm run lint`: exit 0, 0 errors. `npm run ledger:switches`: passes (2 hunks, box d).
- `npm run build` + first-load report: within baseline, signIn 133.7, studentHome 690.6, teacherHome 801.6 KB gzip (identical to main).
- `npm run test:platform` on the branch head, nothing else heavy running: 21,569 tests, 21,566 pass, 0 fail, 3 skipped, exit 0. (An earlier run was red on one rule only, the lane's own probes not loading the operator load guard first; fixed in the lane's probes, which are not in the series.)
- Not run: `npm run test:rules` (no rules change); `build:firebase` for commit 2 (the audit ran it for commit 1).

## Named, not fixed

3. The region scan refuses a true "All real numbers" for squares in an inequality or a non-polynomial identity, ASCII and LaTeX alike: `(x+1)^2 >= x^2+2x+1`, `(x+1)^2 + 1 > x^2+2x+1`, `(x^2+1)/(x^2+1)*(x+1)^2 = x^2+2x+1`. Cause: rounding noise of about ±1.3e8 in the ±1e12 window read as crossings.
4. The region scan accepts "All real numbers" for an identity undefined on part of the line: `x^(1/2) = sqrt(x)`, `x^(-1) = 1/x`.
