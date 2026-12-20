# Lane: challenge-step-algebra-design (findings and design, no product change)

Branch `claude/lane-challenge-step-algebra-design`, cut from main 0d98233. Reports to the integrator (`@parent`).
Deliverable: `docs/plans/2026-12-20-live-challenge-step-algebra-findings-and-design.md` (DONE, parts A-D, L1-L7, mock-ups).

## Done
- A (correct but not optimal): reproduced, 5 of 19 correct LaTeX boards marked wrong (plus x = -(-5)). Red proof `tests/platform/laneSolverRaceLatexArithmeticCounts.test.mjs` (5 red).
- B (same equations): literal pool 30; same structure back to back 78-100% with one band. Probes `solverRaceVariety`, `solverRaceStructureRange`, `solverRaceSameStructureBackToBack`.
- C (auto-submit): on main since 637ddeca; issued relation rounds still owe graph+interval / candidate checks. Red proof `tests/platform/laneSolverRaceRelationDoneWhenIsolated.test.mjs` (3 red).
- D (systems): v1 93.5% visible inside; main 100% off graph. Galleries `systems-cannot-determine-*.html`.
- Mock-ups: `mockup-auto-submit.html`, `mockup-efficiency-recognition.html`.
- Messages to the integrator after A, B, C, D and the final one with L-questions.

- 2026-12-20 later: every probe in scripts/lane-probes/ now loads scripts/lib/operatorLoadGuard.mjs first (tests/platform/operatorLoadGuard.test.mjs requires it of every script; it was red for these probes).

## Next
- Nothing owed. Waits on the owner's answers L1-L7 and an audit read. The two lane tests are red on purpose and are not for main as they stand (they move into the fix slices).

## How to resume
`git fetch origin claude/lane-challenge-step-algebra-design && git checkout claude/lane-challenge-step-algebra-design`,
`npm ci --ignore-scripts`, run `node scripts/lane-probes/<probe>.mjs`. The "before" comparisons read old generators with
`git show db2dba43^:functions/shared/solverRace.mjs` and `git show 4f1a1b37^:functions/shared/systemsGenerator.mjs` (imports rewritten to absolute paths).
Head sha: the commit that carries this file's latest version (`git log -1 -- docs/handoffs/lanes/challenge-step-algebra-design.md`).
