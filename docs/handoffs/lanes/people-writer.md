# Lane: the people writer on `main`, and the scheduled jobs' guard (R6)

Branch `claude/lane-people-writer`, from the spine at `9432d4afe`. Lead: the district-platform lead session. Patches only (`slice-patches/`): no pull request, no merge, no deploy, nothing run against production.

## Status (2026-12-19), kept current: read this first

- **Task B, R6-GUARD:** cut on `main` `a53a3ab0d`, head `ed70daa36`, gated (`slice-patches/README.md`). Audit two: TAKE, nothing owed (note: nothing pins the readiness report handing in the browser's switch; it fails safe).
- **R6-GUARD-TEST:** one test-only commit on #833's head `0e9c946f5`, head `08ffa7765`, gated. Audit two: CONFIRMED, nothing owed (R6-GUARD note closed); the lead adds it to #833.
- **Task A, PEOPLE-WRITER:** cut on R6-GUARD's head `ed70daa36` (not bare `main`), head `a13236192`, tree `ba3e1ffcb`, gated (`slice-patches/README.md`). Audit two: CONFIRMED with PURGE-DRY-RUN-FOLLOW's `c9cd78220` (its owed item: each account compared whole), nothing owed. Its way back is rehearsed on the emulators. The operator page `docs/plans/2026-12-19-people-writer-and-its-way-back.md` (a copy of the one in the patch, as of RUNBOOK-NIT's stack) is CONFIRMED by audit three.
- **Told the lead before building:**
  - the realShapes pin replaced by an emulator pin against the callables;
  - no `classJoinedAt` on main.
  The lead agreed to both.
- **PURGE-DRY-RUN:** on PEOPLE-WRITER's head, two commits, head `bdf409fe5`, tree `7e81d44c3`, gated. Both purges' dry runs, with `--project`, check the district's record as the real runs do. Audit three CONFIRMED the page (6c4842f49); audit two: TAKE, nothing owed.
- **PURGE-DRY-RUN-FOLLOW:** on PURGE-DRY-RUN's head, two commits, head `c9cd78220`, gated: the runbook's dry runs with `--project` (to audit three), and each account compared whole in the rehearsal (audit two's item on PEOPLE-WRITER). Audit two: TAKE, nothing owed; audit three: CONFIRMED.
- **RUNBOOK-NIT:** one docs commit on PURGE-DRY-RUN-FOLLOW's head, head `612c66829`, gated (audit three CONFIRMED PURGE-DRY-RUN-FOLLOW with this nit). Audit three: CONFIRMED.
- **DEACT-2** (the lead's DEACT follow-up, taken over from the readiness lane): on `main` `51c80e807`, eight commits, head `c5c603741`, tree `6583a7766`, gated. The app checks a student's start in the background; the server turns off the refused account the token names and reactivation turns it back on. No new server function, no rules change. Audit two's item (the same-session guard untested) answered by K6; audit three: notes page CONFIRMED at `c5c603741`. Audit two: TAKE WITH CHANGES on `704d06cce` (the owed guard test); K6 (`f7b38bfba`) sent for it.
- **Findings for the owner (in the page):**
  - the demo record's retention is 30 days and a profile file cannot set it;
  - the record purge's dry run did not see the retention (fixed by PURGE-DRY-RUN);
  - the ended record stays, and bringing the demo district back after a purge is not rehearsed.
