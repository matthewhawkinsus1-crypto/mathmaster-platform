# Slice patches of the people-writer lane, for the lead to apply

This folder is not for the spine or for `main`: the patch files are the delivery. Apply a patch on a checkout of its base with `git am --committer-date-is-author-date` (that reproduces the commit ids below exactly), then confirm `git rev-parse HEAD^{tree}` equals the tree below.

| Slice | Base | Slice head commit | Tree of the slice head | sha256 of the patch | Contains |
|---|---|---|---|---|---|
| R6-GUARD | `a53a3ab0d` (`main`) | `ed70daa36` | `8fe11df0ddd0f5f5ae8d2175a831c33e5c7c5515` | `4a00cb066f658a383e89c99f82d0eb239135677da0d39f072b041abadb12e8e4` | two commits: the guard and its tests (`c718f6609`), then its switch-ledger boxes and notes (`ed70daa36`; the ledger reads committed HEAD) |
| PEOPLE-WRITER | `ed70daa36` (R6-GUARD's head, on `main` `a53a3ab0d`) | `a13236192` | `ba3e1ffcbc93bdaa9cc11d7d314c3c26649c0813` | `b7e283bbe97f1ab1d4d886835b94bd52ede05a20d0b99c4347ba4461bf5c4eb6` | one commit: the demo people writer on `main`, its shapes pinned against the callables, its way back rehearsed, and the operator page |

## R6-GUARD: the scheduled jobs' scoped walks need the browser to carry its district

From the report lane's package on the spine (`5d8273552`), cut on `main`, with new commit text.
- **What it does:** with `scopeJobWalks` on, `jobWalksReadiness` is not ready while `BROWSER_CARRIES_DISTRICT` or `issueDistrictClaim` is off, and it says which. The readiness report hands in the browser's switch.
- **No switch changes value.** `scopeJobWalks` stays `false`, so as shipped nothing it decides changes.
- **Files:** `functions/shared/districtTenancy.mjs` (the rule and two comments), `scripts/lib/districtReadiness.mjs`, `tests/platform/districtJobWalksSwitch.test.mjs`, `tests/platform/districtReadiness.test.mjs`, the ledger record `docs/plans/switch-ledger/functions/shared/districtTenancy.mjs.json` (1 b, 2 c) and notes `docs/plans/switch-ledger/notes/job-walks-guard.md`.
- **Differences from the spine's commit:** none in code or tests. The ledger boxes were made fresh against `main` (`--write-pending`): the spine's record file and the report lane's notes file do not merge onto `main`.
- **No server function:** `node scripts/functions-manifest.mjs --compare origin/main`: 268 and 268, every definition identical.

**Gate, on the tree `8fe11df0d`, in a separate worktree:**
- every exit 0: `npm run lint`; `npm run ledger:switches` (0 unexplained); the functions manifest (identical); `npm run test:platform` (21,378 tests, 0 failed, 2 skipped); `npm run build`; `npm run check:first-load` (within baseline); `npm run build:firebase`;
- every step of the CI job "Tool tests, audits, builds and lint": `tests/tools`, `release:path:verify`, the Algebra, SAT, ACT, TSIA2 and CCMR checks, the V5 validator, both authoring audits, `audit:theme-colors`, `audit:answer-acceptance`, and the first-load report;
- `npm run test:rules`: 398 passed;
- the emulator suites: district jobs 15, district readiness 7, record-district 13, two-district rehearsal 28; each 0 failed.

## PEOPLE-WRITER: the demo people writer on `main`, and its way back

**Base: R6-GUARD's head `ed70daa36`, not bare `main`.** The writer's guard 7 (W2) asks `jobWalksReadiness` about `BROWSER_CARRIES_DISTRICT`, and the readiness module's new export reads the import R6-GUARD adds. On bare `main` the patch applies as text, but its own W2 test is red and that name is never imported. R6-GUARD goes first.

**From the spine's `0c256628e`** (byte for byte the audited `DP.patch`, sha256 `c8a792b8…`). The tool is the same, with three differences, each because `main` lacks a piece that is on the spine only:
1. **A spare student's roster row has no `classJoinedAt`.** `main`'s `createStudentAccount` does not write it: that field is F2, on the spine only. `classJoinFields` does not exist on `main`, so the writer did not load at all.
2. **The shapes are pinned against the real callables.** `realShapes.mjs` and its helper are on the spine only. The new `tests/integration/demoPeopleWriter/demoPeopleShapes.test.mjs` has the root administrator make a teacher, a class and a student through `setTeacherAccess`, `saveClass` and `createStudentAccount` (the callable harness), and compares the writer's documents with theirs, field for field. The platform test now holds `main`'s literals in place of the `realShapes.mjs` import. Mutated red:
   - `classJoinedAt` put back on the roster row;
   - a field `setTeacherAccess` does not write added to the staff record.
3. **`FIRST` and `LAST` are exported** from `tests/browser/teacherWorkflow/fixture.js`, as the names test reads them. It was two `const`s on `main`.

**New: the way back, rehearsed** (`tests/integration/demoPeopleWriter/demoPeopleWayBack.test.mjs`; operator steps in `docs/plans/2026-12-19-people-writer-and-its-way-back.md`).
- **The setup.** A made-up second district sits beside the first, with R1 to R7 on through the test hook. The writer runs. A training teacher signs in (real `resolveSignedInRole`) and issues a class code. A trainee signs in with a spare id and that code, and chooses a PIN.
- **The way back,** with the real tools: `mark-district-ended` (dry run, `--execute`, and once its `--undo`), `export-district-data` and `verify-district-export`, `purge-district-data` (dry run and `--execute`), and `purge-district-accounts` (the list, then `--plan`).
- **Held:**
  - no record of the demo district is left but its ended record and its settings;
  - both sign-in accounts are gone;
  - every record and sign-in account of the first district is byte for byte as before, with every collection counted.
- **Mutated red:** the accounts purge skipped; a demo staff record left behind; stamping off.
- **The suite** now runs Firestore, Auth and Storage (`firebase.json`, `storage.rules`, the npm script and the workflow step's name). The other two files of the suite empty the emulators when they finish.

**Also in it:** the design page (`docs/plans/2026-12-17-demo-people-writer-design.md`) as the spine has it, with a note at the top on the three differences.

**No server function, rules or index change; nothing under `functions/` or `src/`.** The functions manifest is identical (268/268).

**Gate, on the tree `ba3e1ffcb`, in a separate worktree:**
- every exit 0: `npm run lint`; `npm run ledger:switches` (R6-GUARD's 1 b and 2 c; 0 unexplained); the functions manifest (identical); `npm run test:platform` (21,393 tests, 0 failed, 2 skipped); `npm run build`; `npm run check:first-load` (within baseline); `npm run build:firebase`;
- every step of the CI job "Tool tests, audits, builds and lint";
- `npm run test:rules`: 398 passed;
- the emulator suites: demo people writer 18 (shapes 1, way back 6, writer 11), district export-purge 6, district end-mark 7, district records 6, district jobs 15, district readiness 7, record-district 13, two-district rehearsal 28; each 0 failed.
