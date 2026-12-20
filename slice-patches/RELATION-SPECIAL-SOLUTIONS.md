# RELATION-SPECIAL-SOLUTIONS: the row (two commits, on top of LATEX-EXPONENT)

| Field | Value |
| --- | --- |
| Patch | `slice-patches/RELATION-SPECIAL-SOLUTIONS.patch` (`git format-patch`, 2 commits; `git am`) |
| Base | main `48dc73cc1` **with LATEX-EXPONENT applied first** (`slice-patches/LATEX-EXPONENT.patch` on `claude/lane-relation-square-root`, sha256 `9cb349e46c6c97d55994c12a6be6ad26097b4f724dd7f11a57ac804e32faeb0a`; applied by `git am`, its trees there `a103e9e4…`, here on 48dc73cc the pair's head is `93b7a31a`). |
| Commit A | sides that differ by a constant. Tree after it: `2337d4cb3723101a5984c0e8bd76b78846983e5d` |
| Commit B | "All real numbers" refused for a hole. Tree after it: `ab359bfdab4c89bcaa17633a877c760c36726c04` |
| Checked | In a clean worktree: `git am` LATEX-EXPONENT then this patch onto 48dc73cc gives both trees exactly. The series holds product, tests and ledger; the lane's status, probes and these rows stay on `claude/lane-relation-special-solutions`. |
| sha256 | `741fa05269c6f3e9be9b4dadae182581bc75afa5dc7451506e9933db1f83ed5d` |
| Product change | `functions/shared/serverGrading/stepAlgebraEquivalence.mjs` only (GRADING), `relationMatchesOriginal` and helpers beside it; ledger box d. No new server function, no switch, first load unchanged. |
| Tests turned round | `tests/platform/relationLatexExponentIdentity.test.mjs` (from LATEX-EXPONENT) pinned findings 3 and 4 "as they are today, so a fix shows as a deliberate change": commit A turns the inequality pin to "right", commit B the hole pin to "refused". Stricter, not looser. |
| Live behaviour | Changes: a right "All real numbers" / "No solution" for a constant-difference relation now counts; "All real numbers" for a relation with a hole in ±50 is now wrong. Shown to the owner before any pull request. |

## What ran

**Commit A** (on its own grader):
- `tests/platform/relationConstantDifference.test.mjs`: red on the pair (2 of 4), green on A. 306 relations x 2 forms x 2 answers.
- Mutations, each red: no constant check; `<` as `<=`; one point fewer; "No solution" like "All real numbers"; product degree as max.
- Changed verdicts, 1,224 judged: 586 changed, all wrongly-refused right answers now accepted (`docs/handoffs/lanes/relation-special-solutions/commitA-changed-verdicts.txt`). Finite answers, intervals and non-constant specials: identical.
- `relationLatexExponentIdentity.test.mjs` (A version): 4/4 on A; the old pin red on A, as intended.
- Against the pair: `fuzz:graders` identical (timings aside), `audit:grading-parity` identical (run time aside), 122 relation/step-algebra/equivalence files, 1,061 tests: identical.

**Commit B** (on its own grader):
- `tests/platform/relationHoles.test.mjs`: red on A (1 of 5), green on B.
- Mutations, each red: no hole check; every infinite a hole; not-a-number not a hole; "No solution" refused too.
- Changed verdicts, 1,118 judged: 10 changed, all wrongly-accepted answers now refused (`commitB-changed-verdicts.txt`). The must-stay-right list stays right.
- Against A: fuzz identical, parity identical, 1,061 tests identical.

**The pair of commits** (branch head):
- `npm run lint`: exit 0, 0 errors. `npm run ledger:switches`: passes.
- `npm run build` + first-load report: within baseline, signIn 133.7, studentHome 690.6, teacherHome 801.6 KB gzip (unchanged).
- `npm run test:platform` on the head, nothing else heavy running: 21,579 tests, 21,576 pass, 0 fail, 3 skipped, exit 0. (The run before it was red on exactly the two pins in `relationLatexExponentIdentity.test.mjs` that these commits are meant to change; they were turned round in the commits that change them, and the run was repeated.)
- The whole suite was run on the head (A and B together), not on commit A alone.
- Not run: `npm run test:rules` (no rules change), `build:firebase`.

## Named, not fixed

5. `x(x+2)` is a call of a function x in the relation workspace: no verdict on it can count (a right `x = 1 OR x = -3` for `x(x+2) = 3` is refused). Pinned.
6. "All real numbers" for `2^x > 0` and `exp(x) > 0` is refused, before and after (the scan's far windows underflow 2^x to 0).

Report (no change): after commit B an identity with a hole (x/x = 1) is unanswerable in the relation workspace (no "≠"; Simplify takes x/x to 1, then "All real numbers"). A Pre-Flight warning belongs in `src/platform/preflight/impossibleItemsPreflight.js`. No such item in today's content.
