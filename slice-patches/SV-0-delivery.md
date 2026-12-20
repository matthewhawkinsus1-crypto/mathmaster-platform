# Delivery: slice 0 of the student view build (SV-0)

Delivered 20 December 2026 to the builder lead and the audit lane. Branch `claude/lane-student-view-build`.

## The patch

| | |
| --- | --- |
| File | `slice-patches/SV-0.patch` (`git format-patch --base=fb879ab89`) |
| sha256 | `1258dc2ebe2a098f3f84de0397093eeb5fb3dc4f62e9259b00b6309c89bb99e8` |
| Cut on | `main` `fb879ab89` (#845) |
| Commit in the patch's worktree | `1492769bd66ef98c8ba4b86195e65b2c5a8ecf15` (on this branch: `d59879a2`) |
| Tree on `fb879ab89` | `e2e47de1a69421961d01b8d3fc9eb52ed6c60bef` |
| **Applies unchanged on `main` `48dc73cc1`** (#848) | **yes**, `git am`, to the tree `fccfd00d96747a290f3afb9a57f7e8277f7a8390` |
| Files | one: `tests/browser/teacherWorkflow/studentRuntimePerformance.mjs` |
| Do #846, #847 and #848 touch it? | no (`git diff --name-only fb879ab89 48dc73cc1` does not list it) |
| New server functions | none |
| First-load bytes | unchanged: no product code changes. `npm run ledger:switches`: 0 files, 0 hunks, exit 0 |

**What it does.**
- The driver measures Grades: `open-grades` (the list) and `open-grades-teams` (`&teamsGrades=1`). Each is a flow of its own, after home at rest.
- It adds two phone sizes, `phone-360` (360x740) and `phone-430` (430x932).
- Nothing else in the driver changes. Its hint step is unchanged.

## What ran, and the results

All on `fb879ab89` plus SV-0, in `/tmp/…/wt-SV-0`, with node_modules as hard-linked copies of the checkout's. Results are in `slice-patches/runs/wt-SV-0/summary.txt`.

**Commands:**
- `npm run test:platform => exit 0 (2407s)`
- `npm run test:rules => exit 0 (253s)`
- `npm run build => exit 0 (5s)`
- `npm run build:firebase => exit 0 (4s)`
- `npm run lint` => exit 0. The driver's two warnings (`prefer-string-starts-ends-with`) are main's too: the same two warnings, at line 669 on `48dc73cc1` and 702 here.
- `npm run ledger:switches` => exit 0, with 0 hunks.
- The doc tests pass, 1848 of 1848.

**CI jobs, each run through `node scripts/run-ci-plan-locally.mjs --base origin/main --only <job>`.**

- `origin/main` was `fb879ab89` until about 00:58 UTC, when this checkout fetched the newer `main`.
- With `--only`, the base decides only which jobs the plan lists. Each job's steps come from the worktree's own `.github/workflows`, which are `fb879ab89`'s.
- The runner now passes `--base` explicitly.

 The browser jobs ran on **Playwright 1.63.0, the one in this container; CI uses 1.55.0** (`.github/actions/setup/action.yml:76`).
- `ci full-platform-suite/platform-tests => exit 0 (2390s)`
- `ci full-platform-suite/live-challenge-launch => exit 0 (257s)`
- `ci full-platform-suite/firestore-certifications-isolation => exit 0 (544s)`
- `ci full-platform-suite/live-challenge-finish => exit 0 (448s)`
- `ci full-platform-suite/firestore-certifications-classes => exit 0 (564s)`
- `ci full-platform-suite/audits-and-builds => exit 0 (227s)`
- `ci full-platform-suite/switch-ledger => exit 0 (6s)`
- `ci interactive-capability-certification/certify => exit 0 (0s)`
- `ci full-platform-suite/firestore-certifications-rules => exit 1 (241s)`
- `ci full-platform-suite/firestore-certifications-districts => exit 1 (469s)`
- `ci accessibility-certification/browser-accessibility-ratchet => exit 0 (838s)`
- `ci accessibility-certification/browser-accessibility-contrast-and-targets => exit 0 (1114s)`
- `ci accessibility-certification/browser-accessibility-contrast-dark => exit 0 (760s)`
- `ci accessibility-certification/browser-accessibility-keyboard-and-names => exit 0 (907s)`
- `ci accessibility-certification/browser-large-text => exit 0 (1170s)`

**About the two jobs that exited 1** (`firestore-certifications-rules` and `-districts`):
- They were refused by the local runner's own operator load guard, which it passes to every child through `NODE_OPTIONS`. That happens on `main` too: GitHub's runner has no guard, and #846's `scripts/lib/ciGuardedSteps.mjs:1-13` says to run such steps directly.
- Each job stopped at the refused step. So the refused step and every later step of both jobs ran directly, and all pass:
  - `direct npm run test:path-release:emulator => exit 0 (13s)`
  - `direct npm run test:identity-repair:emulator => exit 0 (7s)`
  - `direct npm run test:account-merge:emulator => exit 0 (21s)`
  - `direct npm run test:district-export-purge:emulator => exit 0 (60s)`
  - `direct npm run test:district-messaging-switches:emulator => exit 0 (13s)`
  - `direct npm run test:district-backfill:emulator => exit 0 (40s)`
  - `direct npm run test:district-settings-copy:emulator => exit 0 (33s)`
  - `direct npm run test:district-backfill-undo:emulator => exit 0 (20s)`
  - `direct npm run test:district-settings-read:emulator => exit 0 (7s)`
  - `direct npm run test:district-readiness:emulator => exit 0 (45s)`
  - `direct npm run test:unverified-teacher-sign-ins:emulator => exit 0 (14s)`
  - `direct npm run test:student-purge:emulator => exit 0 (320s)`
  - `direct npm run test:two-district-rehearsal:emulator => exit 0 (68s)`
  - `direct npm run test:district-jobs:emulator => exit 0 (118s)`
  - `direct npm run test:record-district:emulator => exit 0 (40s)`
  - `direct npm run test:district-records:emulator => exit 0 (11s)`
- `npm run test:rules` itself is the refused step of the rules job. It passed directly (above).

**`live-challenge-finish`** exited 0 here. On an earlier pass it exited 1 once, in `tests/integration/studentAnswerHistoryReduction.test.mjs:60` (#843).
- That test counts a record that another integration file, running beside it, writes in the school year 2026-27. It can fail like this until 21 May 2027.
- Nothing in this patch touches it. Details are in the lane's status file, under "Found".

**The changed driver, once end to end** (CI does not run it). Command: `slice-patches/runner/sv0driver.sh`, which makes a production build of the in-memory harness, `serve-static-spa.mjs`, then:

`PERF_ORIGIN=http://127.0.0.1:5303 PERF_DIST=dist-harness/runtime DEVICES=chromebook,phone,phone-360,phone-430 MODES=timing RUNS=1 node tests/browser/teacherWorkflow/studentRuntimePerformance.mjs`

Run once at 4x CPU, on Playwright 1.63. The log is `slice-patches/runs/wt-SV-0/driver-run.log`.

| Device | Window | Latency ms | Ready ms | Long tasks ms |
| --- | --- | --- | --- | --- |
| chromebook | open-grades | 136 | 164 | 117 |
| chromebook | open-grades-teams | 216 | 251 | 182 |
| phone | open-grades | 128 | 164 | 100 |
| phone | open-grades-teams | 192 | 238 | 167 |
| phone-360 | open-grades | 152 | 180 | 119 |
| phone-360 | open-grades-teams | 216 | 264 | 178 |
| phone-430 | open-grades | 152 | 200 | 121 |
| phone-430 | open-grades-teams | 168 | 216 | 142 |

- The driver exits 1, as it does on `main`. At each size, the main flow stops at the hint step, which comes right after `workview-close-again`. That step is `studentRuntimePerformance.mjs` lines 564-565 on `7001f5fb6`, and the fix is the integrator's.
- The Grades flows are separate flows, so they finish at every size.
- These are single runs. The medians of three runs on `7001f5fb6` are in `docs/plans/2026-12-19-student-view-slice0-today.md`.

## NOT RUN LOCALLY

`scripts/lib/ciAreas.mjs` plans 47 jobs for this patch's one file, because any `tests/browser/**` file selects every browser workflow (`ciAreas.mjs:72-88`). The builder lead ruled (04:57 UTC) that SV-0 runs no more browser jobs here. **These 32 jobs were not run locally. They run on GitHub when the integrator opens the pull request.** None of them is counted as passed:

- `accessibility-certification/browser-accessibility-math-tools-lab`
- `accessibility-certification/browser-accessibility-new-teacher-view`
- `accessibility-certification/browser-focus-not-obscured`
- `accessibility-certification/browser-keyboard-sweep`
- `accessibility-certification/browser-teacher-a11y-sweep`
- `accessibility-certification/browser-teacher-large-text`
- `student-teacher-journeys/accommodation-review`
- `student-teacher-journeys/app-urls`
- `student-teacher-journeys/district-id`
- `student-teacher-journeys/every-question-renders`
- `student-teacher-journeys/honors-ccmr`
- `student-teacher-journeys/pass3-student-journeys`
- `student-teacher-journeys/private-controls`
- `student-teacher-journeys/question-editor`
- `student-teacher-journeys/radical-server-grading`
- `student-teacher-journeys/restored-draft-focus`
- `student-teacher-journeys/step-algebra-operand`
- `student-teacher-journeys/student`
- `student-teacher-journeys/student-grade-journeys`
- `student-teacher-journeys/student-replays`
- `student-teacher-journeys/student-representations`
- `student-teacher-journeys/student-teaching`
- `student-teacher-journeys/submit-and-finish`
- `student-teacher-journeys/teacher`
- `student-teacher-journeys/teacher-case-review`
- `student-teacher-journeys/teacher-drafts`
- `student-teacher-journeys/teams-family-emails`
- `theme-certification/browser-readability`
- `theme-certification/forced-colours`
- `theme-certification/forced-colours-lab`
- `work-view-browser-matrix/work-view-matrix`
- `work-view-browser-matrix/work-view-opener-cover`
