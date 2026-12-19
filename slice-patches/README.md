# Slice patches of the people-writer lane, for the lead to apply

This folder is not for the spine or for `main`: the patch files are the delivery. Apply a patch on a checkout of its base with `git am --committer-date-is-author-date` (that reproduces the commit ids below exactly), then confirm `git rev-parse HEAD^{tree}` equals the tree below.

| Slice | Base | Slice head commit | Tree of the slice head | sha256 of the patch | Contains |
|---|---|---|---|---|---|
| R6-GUARD | `a53a3ab0d` (`main`) | `ed70daa36` | `8fe11df0ddd0f5f5ae8d2175a831c33e5c7c5515` | `4a00cb066f658a383e89c99f82d0eb239135677da0d39f072b041abadb12e8e4` | two commits: the guard and its tests (`c718f6609`), then its switch-ledger boxes and notes (`ed70daa36`; the ledger reads committed HEAD) |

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
