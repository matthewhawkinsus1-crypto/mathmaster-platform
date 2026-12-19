# Slice patches of the people-writer lane, for the lead to apply

This folder is not for the spine or for `main`: the patch files are the delivery. Apply a patch on a checkout of its base with `git am --committer-date-is-author-date` (that reproduces the commit ids below exactly), then confirm `git rev-parse HEAD^{tree}` equals the tree below.

| Slice | Base | Slice head commit | Tree of the slice head | sha256 of the patch | Contains |
|---|---|---|---|---|---|
| R6-GUARD | `a53a3ab0d` (`main`) | `ed70daa36` | `8fe11df0ddd0f5f5ae8d2175a831c33e5c7c5515` | `4a00cb066f658a383e89c99f82d0eb239135677da0d39f072b041abadb12e8e4` | two commits: the guard and its tests (`c718f6609`), then its switch-ledger boxes and notes (`ed70daa36`; the ledger reads committed HEAD) |
| PEOPLE-WRITER | `ed70daa36` (R6-GUARD's head, on `main` `a53a3ab0d`) | `a13236192` | `ba3e1ffcbc93bdaa9cc11d7d314c3c26649c0813` | `b7e283bbe97f1ab1d4d886835b94bd52ede05a20d0b99c4347ba4461bf5c4eb6` | one commit: the demo people writer on `main`, its shapes pinned against the callables, its way back rehearsed, and the operator page |
| PURGE-DRY-RUN | `a13236192` (PEOPLE-WRITER's head) | `bdf409fe5` | `7e81d44c3c3f2037bfbbac0297dfa1303ae6fb2c` | `5846241e8a74bab4e2f2b0d737dc2531ba61841e1118ab94da9c806a4a7d506a` | two commits: the record purge's dry run checks the district's record as the real run does (`d0266d8e1`), then the accounts purge's dry run does the same (`bdf409fe5`) |
| PURGE-DRY-RUN-FOLLOW | `bdf409fe5` (PURGE-DRY-RUN's head) | `c9cd78220` | `02c79fdf2720ca9790c9ad8275c3932a5d215d1e` | `02a080e6a8c42330405840b9c71faab09097fbdf448afba3225f39a9a3fed808` | two commits: the draft go-ahead runbook's purge dry runs with `--project` (`415625350`, docs only), then the way-back rehearsal compares each sign-in account left whole (`c9cd78220`, audit two's item on PEOPLE-WRITER; test and page only) |
| RUNBOOK-NIT | `c9cd78220` (PURGE-DRY-RUN-FOLLOW's head) | `612c66829` | `e95da198c7c30f66ab45017863f641ea2303ac44` | `e3c3d8d7987b431733fdbeb42443bcab2e287b4fba817fa83f2f443b76121eda` | one docs commit: the runbook's step 4 says a database changed since the export is caught only by `--execute` (audit three's nit) |
| R6-GUARD-TEST | `0e9c946f5` (pull request #833's head, R6-GUARD re-cut by the lead on `main` `c72bdc1b0`) | `08ffa7765` | `a5da4a49a3a4bfa717afba81b5627137f5b49f92` | `51e0c2fec5f7dbc273c099b503f57e64006c55b31c0ec71527fc25ae8dc9373f` | one test-only commit: the readiness report hands in this checkout's browser switch (audit two's note on R6-GUARD) |
| DEACT-2 | `51c80e807` (`main`, with #834, #835, #836 and #838; first cut on #835's head `a62c761e2`) | `c5c603741` | `6583a77661ba0e282851ccf4b4b1b8daf62eb9b2` | `a214a9d5e47de6a462259bb6ab60c987f6a063d766f915bdfb2c123d0b5c74d8` | eight commits: a student's start is checked in the background and a refused account is turned off, the round trip against real Auth, the ledger's boxes and notes, the stamp's long form, and the shared-device journey K6 (see below) |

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

## PURGE-DRY-RUN: both purges' dry runs check the district's record, as the real runs do

**Why:** in the rehearsal, with today's end day, the record purge's dry run passed and its `--execute` refused (the retention period had not passed). A dry run should refuse where the real run refuses.

**What it does,** in both `purge-district-data.mjs` and `purge-district-accounts.mjs`:
- **A dry run with `--project`** reads the district's record: one document, read only, nothing written. The accounts purge opens the database alone, with no sign-in account or file service. The dry run judges the record with `purgeAllowedByRecord`, the same judge the real runs use. Where the real run would refuse (not ended, no end day, retention not passed, no record), the dry run says `AS THINGS STAND IT WOULD REFUSE` and exits 1.
- **A dry run without `--project`** reads nothing, as before, and says `THE DISTRICT'S RECORD WAS NOT READ`.
- **The retention rule is unchanged** (30 days; a profile file cannot set it), and nothing shortens it.
- **Still checked only by the real run:** that the database holds what the export holds; under `--assume-single-district`, that no other district has a record; which accounts and files exist.

**Tests:**
- **Platform, one per purge:** the three refusals (one read of `districts/<id>`, nothing written, the real run refusing the same way), the passed case, and the run without the read. Each is red with the verdict dropped.
- **The command tests** assert the `NOT READ` line.
- **One source pin changed:** `districtAccountPurge.test.mjs` pinned the exact line that decides what a dry run opens. It now pins the new line exactly (accounts and bucket only for `--execute`; the database alone on a dry run with `--project`), and that each opener appears once.
- **The way-back rehearsal:** with today's end day, all four dry runs (both purges, each with and without `--project`) behave as above. Red when the script never asks for the read (accounts purge: 3 of 18 failed).

**Not changed:** `docs/plans/2026-12-11-district-go-ahead-runbooks-DRAFT.md`. Its dry-run commands have no `--project`, so what it says stays true; adding the flag there is the lead's call.

**No server function, rules or index change.** The functions manifest is identical (268/268), against `origin/main` (`c72bdc1b0`, which has moved since `a53a3ab0d`; no file in common, merges clean) and against `a53a3ab0d`.

**Gate, on the tree `7e81d44c3`, in a separate worktree:**
- every exit 0: `npm run lint`; `npm run ledger:switches` (0 unexplained); the functions manifest (identical); `npm run test:platform` (21,395 tests, 0 failed, 2 skipped); `npm run build`; `npm run check:first-load` (within baseline); `npm run build:firebase`;
- every step of the CI job "Tool tests, audits, builds and lint";
- `npm run test:rules`: 398 passed;
- the emulator suites: demo people writer 18, district export-purge 6, district end-mark 7, district records 6, district jobs 15, district readiness 7, record-district 13, two-district rehearsal 28; each 0 failed.

## R6-GUARD-TEST: the readiness report hands in the browser's switch

**Why:** audit two's note on R6-GUARD: nothing tested that `gatherReadiness` hands the scheduled jobs' line `switches.browser`. Dropping it stayed green (it fails safe: the line then names the switch as off).

**What it is:** one test, `8.` in `tests/integration/districtReadiness/districtReadiness.test.mjs` (the emulator readiness suite). It gathers the facts against the emulators and checks that `facts.switches.browser` is `{ BROWSER_CARRIES_DISTRICT }` as this checkout has it. With the walks scoped, the line names the switch exactly when the value handed in is off. Gathering writes nothing. Test only; no switch changes value.

**Mutated red:** `browser` dropped from what `gatherReadiness` returns: test 8 fails (7 pass, 1 fails).

**Gate, on the tree `a5da4a49a`, in a separate worktree:**
- every exit 0: `npm run lint`; `npm run ledger:switches` (0 unexplained); the functions manifest against `origin/main` `c72bdc1b0` (268/268, identical); `npm run test:platform` (21,381 tests, 0 failed, 2 skipped); `npm run build`; `npm run check:first-load` (within baseline); `npm run build:firebase`;
- every step of the CI job "Tool tests, audits, builds and lint";
- `npm run test:rules`: 398 passed;
- the emulator suites: district readiness 8, district jobs 15, record-district 13, two-district rehearsal 28; each 0 failed.

## PURGE-DRY-RUN-FOLLOW: the runbook's dry runs, and each account compared whole

**1. `415625350`, docs only (the lead's yes).** In `docs/plans/2026-12-11-district-go-ahead-runbooks-DRAFT.md`, steps 4 and 5 now type `--project` on both purges' dry runs, and say what that dry run reads and when it refuses. Nothing pins this page's text.

**2. `c9cd78220`, test and page only (audit two's item on PEOPLE-WRITER).** The way-back rehearsal compared the accounts left by email, claims and the disabled flag only. A purge that revoked or renamed the first district's accounts stayed green (audit two's W1 and W2). It now compares each account's whole record as the Admin SDK gives it, leaving out only the last sign-in and last refresh times. The operator page now says that exactly.
- **Mutated red:** W1 (the accounts purge revokes the refresh tokens of every account left) and W2 (it renames every account left): each fails step 5 at the account comparison (17 pass, 1 fails).

**Gate, on the tree `02c79fdf2`, in a separate worktree:**
- every exit 0: `npm run lint`; `npm run ledger:switches` (0 unexplained); the functions manifest (identical, 268/268, against `origin/main` `c72bdc1b0` and against `a53a3ab0d`); `npm run test:platform` (21,395 tests, 0 failed, 2 skipped); `npm run build`; `npm run check:first-load` (within baseline); `npm run build:firebase`;
- every step of the CI job "Tool tests, audits, builds and lint";
- `npm run test:rules`: 398 passed;
- the emulator suites: demo people writer 18, district export-purge 6, district end-mark 7, district records 6, two-district rehearsal 28; each 0 failed.

## RUNBOOK-NIT: a changed database is caught only by `--execute`

One sentence in step 4 of `docs/plans/2026-12-11-district-go-ahead-runbooks-DRAFT.md` (audit three's nit on PURGE-DRY-RUN-FOLLOW, the lead's yes): the record purge's dry run reads the record, not the district's data, so a database changed since the export is caught only by `--execute`, which refuses it. Docs only.

**Gate, on the tree `e95da198c`, in a separate worktree:** every exit 0: `npm run lint`; `npm run ledger:switches`; the functions manifest (identical, 268/268); `npm run test:platform` (21,395 tests, 0 failed, 2 skipped); `npm run build`; `npm run check:first-load`; `npm run build:firebase`; every step of the CI job "Tool tests, audits, builds and lint"; `npm run test:rules` (398 passed).

## DEACT-2: a student's start is checked, and a refused account is turned off

**Why:** the lead's follow-up to DEACT (#835). A browser that already held a token labelled student still got in with a Google account the server could not turn off, because the app asked the server only on a token with no role or a teacher's. Parts (1) and (2) of the readiness lane's proposal; part (3), the rules reading the roster row's status, is not in this slice. Cut on #835's head `a62c761e2`, then applied on `main` `4b8366a01` as it is (the ledger's boxes filled again for `main`'s keys, the first-load bytes measured again), then applied as it is on `main` `51c80e807` (the lead's `3b76ee2a7` plus #836), where the ledger and the bytes are unchanged.

**What it is:** eight commits.
- `3d8fb686e`: the app checks a student's start in the background with the existing `resolveSignedInRole`. The screen never waits on it. Only the server's two refusals (`permission-denied`, `failed-precondition`) sign the student out, with the existing deactivated message. On refusing a deactivated row, the server turns off the calling account, the one its own verified claims name, never one found by address. It records the account on the row first, with its district, then disables it and ends its sessions. The ID-and-PIN account only has its sessions ended. Reactivation turns recorded accounts back on and clears them from the record. Unit tests, the browser journeys and their CI step are included.
- `e6257c6df`: the round trip against real Auth (`npm run test:account-merge:emulator`).
- `f997cb6eb`: the switch ledger's boxes (eight d, one c) and the notes, `docs/plans/switch-ledger/notes/deact-2.md`.
- `52db9dd60`: the notes' first-load bytes, measured on `main`.
- `bb952a3b1`: the turn-off's write hands its stamp the stored record as `{ stored: snapshot }`. It already handed it in as `{ stored }`, but the text check in `tests/platform/districtStampStored.test.mjs` (which came with `main`) reads only the long form, and failed on `main`. The test was not changed.
- `704d06cce`: the ledger's box for that changed hunk.
- `f7b38bfba`: journey K6 (audit two's item on `863593e31`): student A's check is still unanswered when student B signs in on the same page; A's check is then refused, and B stays signed in, on Home, with no message; B's own refusal then signs B out. The harness's `resolveSignedInRole` gains a `held` mode for it. Test only.
- `c5c603741`: the notes name K6 and its mutation.

No new server function (the manifest is identical); no rules change; no switch.

**First load** (exact gzip bytes, `main` → slice): sign-in +58, student Home +86, teacher Home +105. Within the baseline.

**Mutated red:** server 7 of 7 (see the notes); real Auth: the turn-off taken out; browser: the blocking form (K1, K2, K5), signing out on any failure (K5), no student check (K1, K2); the same-session guard (`if (sessionUidRef.current !== firebaseUser.uid) return;`) removed: K6 alone, at both sizes.

**Gate, on the tree `6583a7766`, in a separate worktree:**
- every exit 0: `npm run lint`; `npm run ledger:switches` on the committed head (eight d, one c, 0 unexplained); the functions manifest against `origin/main` `51c80e807` (269/269, identical); `npm run test:platform` (21,516 tests: 21,514 passed, 0 failed, 2 skipped); `npm run build`; `npm run check:first-load` (within baseline); `npm run build:firebase`;
- every step of the CI job "Tool tests, audits, builds and lint";
- `npm run test:rules`: 398 passed;
- the emulator suites: account merge 7, student purge 29, district export-purge 6, callable isolation 5, callable boundaries 80, two-district rehearsal 28, demo people writer 18; each 0 failed;
- the browser journeys, from that worktree: `studentStartCheckJourneys.mjs` K1–K6 (K1: Home in 2,055 ms with the check never answered against 2,459 ms answered at once at the laptop size, 2,026 ms against 1,879 ms at the phone size; within the 3 s margin) and `appUrlJourneys.mjs`, all passed.

Audit three CONFIRMED the notes page on tree `863593e31`; this head adds two lines to it (K6 and its mutation).
