# Delivery: slice 1a of the student view build (SV-1a)

Delivered 20 December 2026 to the integrator lead and the audit lane. Branch `claude/lane-student-view-build`. **After this delivery the lane stops until 1a's audit, before 1b.**

## The patch

| | |
| --- | --- |
| File | `slice-patches/SV-1a-on-48dc73cc1.patch` (`git format-patch --base=48dc73cc1`) |
| sha256 | `9a90dff9a57995842acefacb5e21dcd9d08bf62a1f6ef95bf25c1a451cdf3e7b` (after audit note N1; before it, `20dbc653…`) |
| Cut on | `main` `48dc73cc1` (#848), by merging main into this branch with `-m` (merge `b9a37556`) |
| Commit in the patch's worktree | `4451bd8af4be043b4a1a60f337e6f51a2ccf82a1` (N1 on top of `bc255559`) |
| Tree on `48dc73cc1` | `513e7faf1e644fd078e9e54c59650626be8c3d40` (before N1, `351ee380…`) |
| **Applies unchanged on `main` `e281c2f33`** (#849, still main at 15:55 UTC) | **yes**, `git am`, to the tree `346528ad01d5aef702965842cfd334e0a65cf9c2` (before N1, `c7c742a2…`). #849 shares no file with the patch |
| Files | 16. Each is byte-identical to this branch at `b9a37556`. They are listed below |
| New server functions | none. No `functions/` file is touched. With the switch on, a chrome render error goes through `recordClientDiagnostic` to the existing `reportClientCrashes` callable (`src/platform/runtime/crashReporter.js:47-50`), which counts it in `platformHealthDaily` and `platformHealthReporters` when crash reporting is on. A chunk that fails to load is kept on the device only (`clientDiagnostics.js:103`) |
| `NEW_STUDENT_VIEW` | `false` (`src/platform/student/newStudentViewSwitch.js:18`), pinned by `tests/platform/newStudentViewFold.test.mjs` test 1 |
| Preview deploy | none |

The old `slice-patches/SV-1a.patch` (on `fb879ab89`) is replaced by this one. It no longer applies, because #847 moved the switch-ledger records. The new patch writes 1a's ledger record as a new file holding only 1a's 3 entries.

**Files:**
- `src/platform/student/newStudentViewSwitch.js`: the switch.
- `vite.config.js`: the define.
- `src/app/student/studentShellViews.jsx`: the fold.
- `src/app/student/next/studentFrameSlot.js` and `src/app/student/next/StudentFrameChrome.js`: the slot, the boundary, and a chrome that draws nothing yet.
- `src/platform/student/nextView/studentViewPreference.js`: the device opt-in and the link.
- `tests/platform/newStudentViewFold.test.mjs`, `newStudentViewOptIn.test.mjs` and `studentFrameSlot.test.mjs`.
- `docs/plans/2026-12-11-what-changes-with-every-switch-off.md`: the switch's row.
- `docs/plans/switch-ledger/notes/student-view-build.md`, and five ledger records under `docs/plans/switch-ledger/src/…`.

## Audit note N1 (after the audit's TAKE)

The switch's row in `docs/plans/2026-12-11-what-changes-with-every-switch-off.md` said "no server function, no Firestore record". The ledger notes `docs/plans/switch-ledger/notes/student-view-build.md` said "no Firestore record is written". Both now name the crash report:
- `studentFrameSlot.js:76-77` passes a render error to `recordClientDiagnostic`;
- that calls `reportCrash` (`clientDiagnostics.js:103-112`, skipped when the device is offline or for a chunk-load error);
- `reportCrash` reaches `reportClientCrashes` (`crashReporter.js:47-50`).

Only those two documents changed, so the code and the builds are as measured below. `npm run ledger:switches` on the new head still gives 7 hunks in 5 files, none unexplained, exit 0. `switchLedger.test.mjs` gives 14 of 14.

## The six conditions

1. **Re-based on main by merge:** `b9a37556` merges `48dc73cc1` with `-m` and the session link. The earlier merge `64aa1a6b` used `--no-edit` and has no session link; it is not rewritten.
2. **Where `?studentView=new` is read:**
   - `src/platform/student/nextView/studentViewPreference.js:66` matches it, and `:65` matches `?classic=1`.
   - `studentViewLinkRequest` (`:69`) reads them, and `startingNewStudentView` (`:102-108`) applies them: it saves the choice, takes the link out of the address, and lets classic win.
   - Its only caller is `studentViewOptedIn`, at `src/app/student/next/studentFrameSlot.js:53-56`, which decides once per page load per student.
   - That is reached only from the fold, at `src/app/student/studentShellViews.jsx:382`: `globalThis.__NEW_STUDENT_VIEW__ && !preview && studentViewOptedIn(user?.id) ? <StudentFrameSlot>{today}</StudentFrameSlot> : today`.
3. **The switch is `false` and pinned by a test.** First-load bytes were measured with it on (below).
4. **No preview deploy.**
5. **`vite.config.js` gets one define.** In practice that is two lines: the import at `:8` and `'globalThis.__NEW_STUDENT_VIEW__': JSON.stringify(NEW_STUDENT_VIEW),` at `:54`.
6. **One slice, 1a alone.** The shell-reading tests rewritten: **none** (see below).

## What ran on the re-cut, and the results

Everything here ran on `48dc73cc1` plus SV-1a, in `/tmp/…/wt-SV-1a-848`, head `bc255559`. The results are in `slice-patches/runs/wt-SV-1a-848/summary.txt` (start 05:18 UTC, end 15:47 UTC). **Browser results are on Playwright 1.63.0 here; CI uses 1.55.0** (`.github/actions/setup/action.yml:76`).

**Commands, all exit 0:**
- `npm run lint`: no warning is in a slice file.
- `npm run ledger:switches`: 7 hunks in 5 files, all box (b), (e) 0.
- `npm run test:platform` (1984 s). It includes the 26 shell-reading test files below.
- `npm run test:rules` (216 s).
- `npm run build` (4 s) and `npm run build:firebase` (3 s).
- `npm run budget:exact`:
  - off: `signIn` 133.7 KB in 19 files, `studentHome` 690.6 KB in 193, `teacherHome` 801.6 KB in 232;
  - on (the switch flipped in a scratch copy only): 133.9, 691.5 and 802.5 KB in the same 19, 193 and 232 files.

**The exact off-builds against main `48dc73cc1`:** `diff -r` reports them **IDENTICAL**. Both are built with `VITE_MATHMASTER_GIT_SHA=000000000000` and `VITE_MATHMASTER_BUILT_AT=2026-01-01T00:00:00.000Z` (`slice-patches/runner/exactbuild.sh`). **Nothing is added to the first load while the switch is off.**

**First-load bytes with the switch on**, exact gzip per path, against main (`slice-patches/runner/exactbytes.mjs`):

| Path | main `48dc73cc1` | SV-1a, switch on | Change |
| --- | --- | --- | --- |
| `signIn` | 136,891 | 137,065 | +174 |
| `studentHome` | 707,124 | 708,094 | +970 |
| `teacherHome` | 820,819 | 821,794 | +975 |

**The 25 browser jobs.** These are the student jobs and one job that loads the teacher shell, as the lead ruled at 04:57 and 05:00 UTC. Each was run with `node scripts/run-ci-plan-locally.mjs --base 48dc73cc1 --only <job>`.

| Job | Result |
| --- | --- |
| `student-runtime-browser-gates/student-runtime` | exit 0 (757 s) |
| `student-runtime-browser-gates/student-runtime-2` | exit 0 (1077 s) |
| `student-runtime-browser-gates/student-runtime-3` | exit 0 (500 s) |
| `student-runtime-browser-gates/student-runtime-4` | exit 0 (575 s) |
| `student-runtime-browser-gates/pass3-student-screens` | exit 0 (457 s) |
| `student-runtime-browser-gates/pass3-student-screens-2` | exit 0 (1086 s) |
| `student-runtime-browser-gates/pass3-secure-screens` | **exit 1, and main fails the same way** (see below) |
| `student-runtime-browser-gates/radical-step-algebra` | exit 0 (891 s) |
| `student-runtime-browser-gates/radical-workshop` | exit 0 (89 s) |
| `student-runtime-browser-gates/response-formats` | exit 0 (203 s) |
| `student-pass3-emulator-journeys/pass3-systems-rush-screens` | exit 0 (42 s) |
| `student-pass3-emulator-journeys/pass3-test-cycle-rich-tools` | refused by the local guard; run directly: exit 0 (232 s) |
| `student-pass3-emulator-journeys/pass3-test-cycle-lifecycle` | refused by the local guard; run directly: exit 0 (107 s) |
| `student-pass3-emulator-journeys/pass3-live-challenge-shell` | refused by the local guard; run directly: exit 0 (590 s) |
| `student-pass3-emulator-journeys/pass3-graph-feature-rush` | refused by the local guard; run directly: **exit 1, and main fails the same way** (see below) |
| `student-pass3-emulator-journeys/pass3-graph-the-line` | refused by the local guard; run directly: exit 0 (301 s) |
| `student-teacher-journeys/student` | exit 0 (706 s) |
| `student-teacher-journeys/student-teaching` | exit 0 (934 s) |
| `student-teacher-journeys/student-replays` | exit 0 (445 s) |
| `student-teacher-journeys/student-representations` | exit 0 (554 s) |
| `student-teacher-journeys/student-grade-journeys` | exit 0 (474 s) |
| `student-teacher-journeys/pass3-student-journeys` | exit 0 (992 s) |
| `student-teacher-journeys/submit-and-finish` | exit 0 (87 s) |
| `student-teacher-journeys/restored-draft-focus` | exit 0 (204 s) |
| `student-teacher-journeys/teacher` (the teacher shell) | exit 0 (815 s) |

**Refused by the local guard.** Five emulator journeys stopped at step 4, before any test ran.
- The local runner installs `scripts/lib/operatorLoadGuard.mjs`. That guard refuses `tests/integration/support/emulatorTransactions.mjs:80`, because that line loads `@google-cloud/firestore` (`runs/wt-SV-1a-848/refused-pass3-test-cycle-lifecycle.log`). GitHub has no such guard.
- Each refused step was run directly, as `.github/workflows/student-pass3-emulator-journeys.yml` writes it: `PLAYWRIGHT_MODULE=playwright node tests/browser/<script>.mjs`. Steps 1 to 3 of those jobs are setup, and ran under the runner first.

**The two failures are on main too:**
- **`pass3-secure-screens`:**
  - Step 4 (`node tests/browser/secureExamNavigation.mjs`) failed 2 of 564 checks: "chromebook/phone backtrackJourney ran to the end — `page.setViewportSize: Protocol error (Browser.setWindowBounds): To resize minimized/maximized/fullscreen window, restore it to normal state first.`"
  - The same step on main `48dc73cc1`, with the same Playwright, fails the same 2 checks with the same error: 562 passed, exit 1 (`runs/wt-SV-1a-848/pass3-secure-screens-failures.txt` beside `main-48dc73cc1-secureExamNavigation.txt`).
  - It is likely Playwright 1.63's browser. Steps 3, 6 and 8 of the job pass.
- **`pass3-graph-feature-rush`:**
  - In the scenario `inequality-phones` on `phone360`, "no prompt of one line and one of two came". All 9 prompts came as one line, with frame `[314.2,336,160]`.
  - The same script on main `48dc73cc1` gives the same finding with the same frames (`graphFeatureRush-failures.txt` beside `main-48dc73cc1-graphFeatureRush.txt`).
  - Every other scenario passes.

**Extra evidence, run directly:** the 16 district steps that the local guard refuses under the runner (`slice-patches/runner/wholerun.sh`) all exit 0. They are `test:path-release`, `identity-repair`, `account-merge`, `district-export-purge`, `district-messaging-switches`, `district-backfill`, `district-settings-copy`, `district-backfill-undo`, `district-settings-read`, `district-readiness`, `unverified-teacher-sign-ins`, `student-purge`, `two-district-rehearsal`, `district-jobs`, `record-district` and `district-records`, each `:emulator`.

## Results from earlier, on `fb879ab89` / `7001f5fb6`, not repeated on the re-cut

The code under test is the same 16 files.

**The 20 mutations.** Each was applied to the source, its test run and seen red, and the source restored.

| # | Mutation | Test that went red |
| --- | --- | --- |
| M1 | the switch on | the fold test, test 1 |
| M2 | the `define` line removed | the fold test, test 1 |
| M3 | the shell function renamed, as a wrapper would | the fold test, tests 2 and 3 |
| M4 | the fold's terms reordered | the fold test, test 2 |
| M5 | `today` is a `<section>`, not the shell's `<div>` | the fold test, tests 2 and 3 |
| M6 | the switch read outside the fold | the fold test, test 3 |
| M7 | an unfolded `lazy()` | the fold test, test 4 |
| M8 | an unfolded `import()` | the fold test, test 4 |
| M9 | a static import of `clientDiagnostics.js` | the fold test, test 4 |
| M10 | the link not read | the opt-in test, tests 5 and 6 |
| M11 | the link applied but not saved | the opt-in test, tests 5 and 6 |
| M12 | `?studentView=new` winning over `?classic=1` | the opt-in test, test 4 |
| M13 | a key that does not carry the student | the opt-in test, tests 1, 3 and 5 to 7 |
| M14 | the opt-in decided on every call | the opt-in test, test 7 |
| M15 | today's screen inside the chrome's Suspense | the slot test, all 3 |
| M16 | today's screen moving when the chrome arrives | the slot test, all 3 |
| M17 | a crash that keeps the opt-in | the slot test, test 3 |
| M18 | a failed download that clears the opt-in | the slot test, test 2 |
| M19 | no boundary at the slot | the slot test, tests 2 and 3 |
| M20 | the chrome not marking the page | the slot test, test 1 |

**The 26 test files that read the shell** (`grep -rlE "studentShellViews|createStudentShellViews" tests/platform`, minus the new fold test). On `7001f5fb6`, run alone, they gave 323 tests and 0 failing. On the re-cut they pass again inside `test:platform`. **None was rewritten.** The fold keeps today's `<div data-authenticated-student-shell>` and its content inside the same function. The files:
- `accessiblePlatformWiring`, `appRenderWork`, `appSplitViews`, `assignmentChromeWiring`;
- `classPointsStudentWallet`, `courseCalculatorRule`, `dolExtraTime`, `examToolLayout`;
- `liveClassScheduleSync`, `liveSpotlight`, `questionEngineStableProps`, `reducedWorkloadStudentRuntime`;
- `saveLineHonesty`, `singleClassGuard`, `staarScreenReviewFixes`, `studentIdentityFoundation`;
- `studentJourneyDol2Final`, `studentLiveChallengePlace`, `studentOpenPaths`, `studentScreenChange`;
- `studentTodayAppWiring`, `studentWorkAttention`, `studentWorkspaceVisibility`, `synthesis3x3StudentExperience`;
- `teacherMainLandmark`, `warmupTeacherLiveControl`.

Each is `tests/platform/<name>.test.mjs`.

**On-build bytes on `7001f5fb6`:** `studentHome` +990. That figure is replaced by the re-cut's +970 above.

## NOT RUN LOCALLY

`scripts/lib/ciAreas.mjs` plans **63 jobs** for this patch on `48dc73cc1`, because any `src/**` file selects every browser workflow (`ciAreas.mjs:72-88`). 25 were run (above). **These 38 jobs were not run locally. They run on GitHub when the integrator opens the pull request.** None of them is counted as passed. The list is also in `runs/wt-SV-1a-848/not-run-locally.txt`.

The commands above cover some of the same steps, among them `test:platform`, `test:rules`, the builds, lint and the ledger. Even so, the jobs themselves were not run.

- `full-platform-suite/platform-tests`
- `full-platform-suite/live-challenge-launch`
- `full-platform-suite/live-challenge-finish`
- `full-platform-suite/firestore-certifications-rules`
- `full-platform-suite/firestore-certifications-isolation`
- `full-platform-suite/firestore-certifications-districts`
- `full-platform-suite/firestore-certifications-classes`
- `full-platform-suite/audits-and-builds`
- `full-platform-suite/switch-ledger`
- `accessibility-certification/browser-accessibility-ratchet`
- `accessibility-certification/browser-accessibility-contrast-and-targets`
- `accessibility-certification/browser-accessibility-contrast-dark`
- `accessibility-certification/browser-accessibility-keyboard-and-names`
- `accessibility-certification/browser-large-text`
- `accessibility-certification/browser-teacher-large-text`
- `accessibility-certification/browser-teacher-a11y-sweep`
- `accessibility-certification/browser-focus-not-obscured`
- `accessibility-certification/browser-keyboard-sweep`
- `accessibility-certification/browser-accessibility-math-tools-lab`
- `accessibility-certification/browser-accessibility-math-tools-lab-contrast`
- `accessibility-certification/browser-accessibility-math-tools-lab-contrast-dark`
- `accessibility-certification/browser-accessibility-new-teacher-view`
- `interactive-capability-certification/certify`
- `student-teacher-journeys/accommodation-review`
- `student-teacher-journeys/teacher-case-review`
- `student-teacher-journeys/teacher-drafts`
- `student-teacher-journeys/question-editor`
- `student-teacher-journeys/teams-family-emails`
- `student-teacher-journeys/district-id`
- `student-teacher-journeys/honors-ccmr`
- `student-teacher-journeys/radical-server-grading`
- `student-teacher-journeys/private-controls`
- `student-teacher-journeys/step-algebra-operand`
- `student-teacher-journeys/app-urls`
- `student-teacher-journeys/every-question-renders`
- `theme-certification/browser-readability`
- `theme-certification/forced-colours`
- `theme-certification/forced-colours-lab`
