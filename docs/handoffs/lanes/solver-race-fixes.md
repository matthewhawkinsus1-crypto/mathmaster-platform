# Lane solver-race-fixes: status

**Branch** `claude/lane-solver-race-fixes`, cut from main `0d98233056b03db7fdeea55a601d1b518bde6fb8`. Build lane for the integrator (`session_01L3q7PSFDwqr47go616HEWT`). Source of the work: the findings page `docs/plans/2026-12-20-live-challenge-step-algebra-findings-and-design.md` on `claude/lane-challenge-step-algebra-design` at `f26e45ffe`. Slices in order, one at a time: **A1 SOLVER-RACE-LATEX**, then C1 SOLVER-RACE-DONE-AT-ISOLATION, then B1 SOLVER-RACE-VARIETY. No pull request, merge or deploy; nothing touches production data.

## Done
- **A1 SOLVER-RACE-LATEX: delivered** as `slice-patches/SOLVER-RACE-LATEX.patch`, base main `0d98233056b03db7fdeea55a601d1b518bde6fb8`, head `962615ddf0786ba767a844c032f79d4e498fb64f` (3 commits: `ec9502d7` code and tests, `df10a9f6` differential without a computed load, `962615dd` ledger and notes), tree `ec3cc429b147e5dcc88c5927cc85de95d22524a2` (checked by `git am` on a clean main worktree), sha256 `2a68fe71b3be903980b784687451a3f54f5df24d8205aa3ebe591a851f04f583`. What ran, with counts: `slice-patches/README.md`. Sent to the integrator; waits for its audit, then the owner.

## Next
- C1 SOLVER-RACE-DONE-AT-ISOLATION, on top of A1. Open point raised with the integrator before building: on a no-solution absolute-value round the relation-work part credits the split's extraneous candidates, by design, and the candidate stage filters them; with no candidate stage, auto-submit would send `x = 1 OR x = -11` and the server marks it wrong. C1 needs a rule for that (and, if the screen's check is the place, the flag read in `stepAlgebraWorkspaceGrading.mjs`, which the brief says to name first).
- Then B1 SOLVER-RACE-VARIETY.

## How to resume
- `npm ci` at the root AND in `functions/` (the suite needs `functions/node_modules`).
- A1's proofs: `node --test tests/platform/solverRaceLatexArithmeticCounts.test.mjs tests/platform/solverRace.test.mjs`; the differential procedure is in `docs/plans/switch-ledger/notes/solver-race-fixes.md`.
- A later slice's patch is `git format-patch` of its own commits only (not the lane's status or slice-patches commits), applied with `git am` on A1's head.
