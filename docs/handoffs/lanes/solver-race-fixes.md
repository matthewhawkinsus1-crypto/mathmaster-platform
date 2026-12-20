# Lane solver-race-fixes: status

**Branch** `claude/lane-solver-race-fixes`, cut from main `0d98233056b03db7fdeea55a601d1b518bde6fb8`. Build lane for the integrator (`session_01L3q7PSFDwqr47go616HEWT`). Source of the work: the findings page `docs/plans/2026-12-20-live-challenge-step-algebra-findings-and-design.md` on `claude/lane-challenge-step-algebra-design` at `f26e45ffe`. Slices in order, one at a time: **A1 SOLVER-RACE-LATEX**, then C1 SOLVER-RACE-DONE-AT-ISOLATION, then B1 SOLVER-RACE-VARIETY. No pull request, merge or deploy; nothing touches production data.

## Done
- **A1 SOLVER-RACE-LATEX: delivered** as `slice-patches/SOLVER-RACE-LATEX.patch`, base main `0d98233056b03db7fdeea55a601d1b518bde6fb8`, head `962615ddf0786ba767a844c032f79d4e498fb64f` (3 commits: `ec9502d7` code and tests, `df10a9f6` differential without a computed load, `962615dd` ledger and notes), tree `ec3cc429b147e5dcc88c5927cc85de95d22524a2` (checked by `git am` on a clean main worktree), sha256 `2a68fe71b3be903980b784687451a3f54f5df24d8205aa3ebe591a851f04f583`. What ran, with counts: `slice-patches/README.md`. Sent to the integrator; waits for its audit, then the owner.

- **C1 SOLVER-RACE-DONE-AT-ISOLATION: delivered** as `slice-patches/SOLVER-RACE-DONE-AT-ISOLATION.patch`. It holds 3 commits on the branch: `41f4ab03` (code and tests), `33921b4b` (ledger and notes) and `0d414ee1` (differential without a computed loader). `git am` on A1 gives tree `190d12d3e43c503554d711e61b80620842599fd7` (checked on a clean worktree of main plus A1). sha256 `325afe17e8149dba37ae5f899bf0fa3c074ab89467d4b149139fbdd1ebdfa352`. What ran, with counts: `slice-patches/README.md`. Sent to the integrator.

- **B1 SOLVER-RACE-VARIETY: delivered** as `slice-patches/SOLVER-RACE-VARIETY.patch`, 2 commits on the branch (`41fc02a7` code and tests, `ee1543ef` ledger and notes). `git am` of A1, C1 and B1 on a clean main gives trees `ec3cc429b`, `190d12d3e` and `4c07a3f0eafdffd027e64bd625808871e1a144e8`. sha256 `b3601ff8062cb9d097692cdba7c778e9d89ceb0b95b522dda0a43f529ffe2454`. What ran: `slice-patches/README.md`. Sent to the integrator.

- **Audit: A1 TAKE, C1 TAKE, B1 TAKE** (the integrator, 20 Dec). **B1 recut** on its rulings: no race opens on a fixed-answer item; Foundation divide with a whole-number right side; lowest terms throughout the solutions. The band-leaving fallback is written down for the owner. Two commits, `f064ea30` and `62f179a7`. The stack applies on main `e281c2f33`: trees A1 `9775b88d6`, C1 `ad8b9fb8b`, B1 `cd5a2a23d`. All gates pass there (see `slice-patches/README.md`). B1's patch sha256 is `c54b8363…633a`.

- **B1 recut 2** (the audit's one change, 20 Dec): Foundation divide is drawn as x = d·k with d in 2..9 and k in ±2..9, never ±1. Commits `cec94067` and `5dfb2e43`. Stack on main `e281c2f33`: trees A1 `9775b88d6`, C1 `ad8b9fb8b`, B1 `242cd9d62`. All gates pass there. Patch sha256 `34a3952c…faefaa`.

## Next
- Nothing owed. The slices wait for the owner through the integrator. The literal pool and per-class memory are a later slice, not started. The owner's L7 (leaving a thin band) is written down with three options.

## Out of scope, recorded (the integrator's ruling of 20 Dec)
- **toTex runs digits together.** The equation workspace's LaTeX writes a product of three bare numbers by juxtaposition, so `2 * 3 * 4` is drawn `24\left(3\right)` and `5 * 1 * 4` as `54\left(1\right)` (`algebraAstEngine.mjs`, the traditional-multiplication rewrite). No board reached by moves carries it: every balanced move brackets its operand (`(3) * (4)` is drawn `\left(3\right)\left(4\right)`), and the 13,248-board differential, the engine's own roads included, met none. A typed simplification might. Not in scope.

## How to resume
- `npm ci` at the root AND in `functions/` (the suite needs `functions/node_modules`).
- A1's proofs: `node --test tests/platform/solverRaceLatexArithmeticCounts.test.mjs tests/platform/solverRace.test.mjs`; the differential procedure is in `docs/plans/switch-ledger/notes/solver-race-fixes.md`.
- A later slice's patch is `git format-patch` of its own commits only (not the lane's status or slice-patches commits), applied with `git am` on A1's head.
