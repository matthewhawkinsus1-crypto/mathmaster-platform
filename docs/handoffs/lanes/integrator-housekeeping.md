# Lane: integrator housekeeping

Brief from the integrator lead. Branch `claude/lane-integrator-housekeeping`, cut at
origin/main `fb879ab`. No pull request, merge or deploy from this lane.

## Plan

1. LEDGER-HISTORY: move the ON THE BASE switch-ledger entries of merged pull requests
   into `docs/plans/switch-ledger/on-main/pr<N>.json` with hashes; patch for main.
2. ROSTER-CREATE-TRACE: read-only report on browser writers of `grades/{studentId}`
   (`docs/plans/2026-12-19-roster-create-trace.md`); nothing for main.
3. PERF-DRIVER: diagnose `tests/browser/studentRuntimePerformance.mjs` at its hint step;
   a test-only patch only if the driver is stale.

## Status

| Job | State | Deliverable |
| --- | --- | --- |
| 1 LEDGER-HISTORY | started | — |
| 2 ROSTER-CREATE-TRACE | not started | — |
| 3 PERF-DRIVER | not started | — |
