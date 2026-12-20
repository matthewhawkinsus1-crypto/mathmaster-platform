# Lane: challenge-step-algebra-design (findings and design, no product change)

Branch `claude/lane-challenge-step-algebra-design`, cut from main 0d98233. Reports to the integrator.
Deliverable: `docs/plans/2026-12-20-live-challenge-step-algebra-findings-and-design.md`.

## Done
- A (correct but not optimal): reproduced. Probe `scripts/lane-probes/solverRaceCorrectButRejected.mjs`;
  red proof `tests/platform/laneSolverRaceLatexArithmeticCounts.test.mjs` (5 red, 2 controls green, RED ON PURPOSE).

- B (same equations back to back): reproduced. Probes solverRaceVariety, solverRaceStructureRange, solverRaceSameStructureBackToBack; outputs saved beside the plan.

## Next
- C auto-submit audit, D systems classification, the page, mock-ups.

## How to resume
`git fetch origin claude/lane-challenge-step-algebra-design && git checkout claude/lane-challenge-step-algebra-design`,
`npm ci --ignore-scripts`, run the probes in `scripts/lane-probes/`. Head sha: see `git log -1`.
