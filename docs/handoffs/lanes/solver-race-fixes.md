# Lane solver-race-fixes: status

**Branch** `claude/lane-solver-race-fixes`, cut from main `0d98233056b03db7fdeea55a601d1b518bde6fb8`. Build lane for the integrator (`session_01L3q7PSFDwqr47go616HEWT`). Source of the work: the findings page `docs/plans/2026-12-20-live-challenge-step-algebra-findings-and-design.md` on `claude/lane-challenge-step-algebra-design` at `f26e45ffe`. Slices in order, one at a time: **A1 SOLVER-RACE-LATEX**, then C1 SOLVER-RACE-DONE-AT-ISOLATION, then B1 SOLVER-RACE-VARIETY. No pull request, merge or deploy; nothing touches production data.

## Done
- A1 code, tests, ledger records and notes committed (`ec9502d7`, `df10a9f6`, `962615dd`). Why each box: `docs/plans/switch-ledger/notes/solver-race-fixes.md`.

## Running / next
- A1: the whole platform suite on the final tree, the two Live Challenge emulator suites, then `slice-patches/SOLVER-RACE-LATEX.patch` and its row, then the message to the integrator.

## How to resume
- `npm ci` at the root AND in `functions/` (the suite needs `functions/node_modules`).
- Re-run A1's proofs: `node --test tests/platform/solverRaceLatexArithmeticCounts.test.mjs tests/platform/solverRace.test.mjs`; the differential procedure is in the notes.
