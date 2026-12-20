# Solver Race fixes: slices (lane `claude/lane-solver-race-fixes`)

Source: the findings page `docs/plans/2026-12-20-live-challenge-step-algebra-findings-and-design.md` on `claude/lane-challenge-step-algebra-design` at `f26e45ffe`. Each patch is `git format-patch --stdout` of its slice; apply with `git am`, A1 on main `0d98233056b03db7fdeea55a601d1b518bde6fb8` alone, each later slice on top of the one before. Why each box: `docs/plans/switch-ledger/notes/solver-race-fixes.md` (in the patch). Each goes to an audit session, then to the owner, before any pull request.

| Slice | Patch | On | Head | Tree | Commits | sha256 |
| --- | --- | --- | --- | --- | --- | --- |
| A1 SOLVER-RACE-LATEX | `SOLVER-RACE-LATEX.patch` | main `0d98233056b03db7fdeea55a601d1b518bde6fb8` | `962615ddf0786ba767a844c032f79d4e498fb64f` | `ec3cc429b147e5dcc88c5927cc85de95d22524a2` | 3 | `2a68fe71b3be903980b784687451a3f54f5df24d8205aa3ebe591a851f04f583` |

## A1 SOLVER-RACE-LATEX

**What changes.** `functions/shared/solverRaceEquivalence.mjs` only (grading; the integrator's written go-ahead): `gradeSolverRaceRelation` reads the submission with `latexToExpression` before folding its arithmetic, for every family but literal equations. A correct board the equation workspace sends as LaTeX with arithmetic left (`x = \frac{20-5}{3}`, `x = \frac{20}{3}-\frac{5}{3}`, `x = 3\left(4\right)`, `x = -\left(-5\right)`) is now credited, score 1, as the student's screen already said. The relation workspace sends plain text, which passes through unchanged. Box d, 3 hunks. No switch, no server function added or changed by name, 0 bytes in the first load, past results not rewritten.

**Files.** `functions/shared/solverRaceEquivalence.mjs` (+18 −1); `tests/platform/solverRaceLatexArithmeticCounts.test.mjs` (new, 16 tests: the lane's red proof renamed and widened); `tests/platform/helpers/solverRaceBoards.mjs` (new: the generated board set); `tests/platform/solverRace.test.mjs` (one source pin moved to the new expression); `scripts/solver-race-grade-differential.mjs` (new, read only); ledger record and notes.

**What ran on tree `ec3cc429b`** (the same tree as head `962615dd`):
- `npm run lint`: exit 0, no warning in a new file.
- `npm run build`: exit 0; `node scripts/check-first-load-budget.mjs`: within baseline; `npm run budget:exact -- --report` on main's grader file and on the patch: identical on every path and file (the grader's chunk is on no first-load path).
- `npm run build:firebase`: exit 0.
- `npm run ledger:switches`: exit 0, 3 hunks, all (d).
- `npm run test:platform`: 21,578 tests, 21,575 passed, 0 failed, 3 skipped (pre-existing: a commit not in this shallow clone; two emulator-only cases).
- `npm run test:challenge-finish`: 664 tests, 664 passed. `npm run test:live-challenge-launch:emulator`: 10 tests, 10 passed. Run one at a time, after the suite.
- `npm run fuzz:graders` and `npm run audit:grading-parity`, before and after: identical output apart from timing fields.
- The differential (procedure in the notes): 13,248 boards, 1,658 verdicts change, every one wrong -> right on a right board the screen calls correct (all linear equations); 0 problems; server and screen agree on every board after.
- The new test file on main's grader: 9 of 16 red. Mutations, each red: read removed (9); only `\left`/`\right` stripped (6); fold rounds to 3 figures (2); equation part sends plain text (wire pin); relation part sends LaTeX (wire pin); literal boards read too (`solverRace.test.mjs`).
