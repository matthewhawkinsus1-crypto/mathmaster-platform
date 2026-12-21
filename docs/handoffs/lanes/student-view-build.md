# Lane: the student view build

Branch `claude/lane-student-view-build`. Led by the builder lead. It was cut from `main` `10052c787` (#844), then main was merged in by merge commits, never a rebase: `7001f5fb6` (#843) in `64aa1a6b`, and **`fb879ab89` (#845) in `ac705f92`**.
This builds the student view redesign the owner approved on 14 December ("Go with all 8", "Go with all 4") and said to build ("Start the UI build").

Nothing here is deployed. Nothing writes to production data. Nothing the current district sees changes.

## Where it stands (21 December, 17:10 UTC)

**SV-1a is delivered and audited: TAKE, with note N1** (the integrator lead, 15:58 UTC).
- N1 is done: the switch row and the ledger notes now say that, with the switch on, a chrome render error goes through `recordClientDiagnostic` to the existing `reportClientCrashes` callable (`crashReporter.js:47-50`).
- The re-cut patch: head `4451bd8a`, tree `513e7faf…` on `48dc73cc1` and `346528ad…` on `e281c2f33`, sha256 `9a90dff9…`.
- The integrator rebuilds and checks 1a, then asks the owner whether to open it.
- **Next: slice 1b**, on the same conditions as 1a, one delivery per slice.

**Slice 1b, in progress** (from 16:10 UTC, on this branch after 1a):
- **Built, tested and pushed, independent of the open question below:**
  - `src/platform/student/nextView/studentFramePlaces.js`: the six places and the one Up place, from `resolveBack`;
  - `studentFrameLayout.js`: phone, tablet and wide, by width in em (37.5em, 64em), plus a phone on its side;
  - `studentFrameSupport.js`: the accommodation rows for large text, high contrast, declutter and inclusion;
  - `src/app/student/next/StudentFrameParts.jsx`: the rail, the bottom bar, the Up place, the breadcrumb, and an account button whose Log Out asks first while work is unsent.
  - `src/components/student/next/studentNext.css`: the frame's stylesheet. Every rule is an `sv-` class or sits under `html[data-student-view='new']`, every layer stays below the restroom timer's 1000, and the layout is the one the script writes on the page.
  - The breadcrumb's trail (`studentFrameCrumbs`).
  - Tests:
    - `newStudentViewFrameModels.test.mjs` (12);
    - `newStudentViewFrameParts.test.mjs` (4, React mounted in node);
    - `newStudentViewFrameStyles.test.mjs` (4).
  - Each was broken once and went red: Log Out without its question; a z-index of 1000; an unscoped selector.
  - The ledger is clean: 12 hunks in 10 files, all (b).
- **The ruling (16:04 UTC, then 16:27 UTC): A, built as V2.** `App.jsx` joins 1b's territory for one folded statement and nothing else:
  `if (globalThis.__NEW_STUDENT_VIEW__) renderStudentIdentityShell.routes = { navigateStudent, openStudentOriginLevel, studentDashboardMode, assignmentResultRoute, activeTestCycleOrigin };`, straight after `createStudentShellViews` (App has eleven student returns, so one wrapping expression was not possible). The shell's fold gains one prop, `frame={{…}}`, built inside the folded branch.
  - **V1 is not to be retried:** a folded trailing argument to `createStudentShellViews` leaves `,void 0)` in App's chunk and moves every hash after it.
- **Built since (16:30 to 17:10 UTC), committed:**
  - `studentFrameLevel.js`: App's screen state as a navigation level and its origin.
  - `StudentFrameChrome.js`: the rail (laptop, tablet) or the bottom bar (phone), the top bar (Up place, breadcrumb, save status, points, account) and an empty pinned slot. It draws nothing during a secure exam or without routes.
  - `studentFrameSlot.js` hands the chrome the `frame`; the shell hands the class period over (the chrome is not on `singleClassGuard.test.mjs`'s list, and the list is unchanged).
  - Tests: `newStudentViewFold.test.mjs` rewritten to the new return and App's statement (7 mutations, each red); `newStudentViewFrameRoutes.test.mjs` (4: each render's shell and routes are its own, run with App's own statement; the chrome goes by the newest routes after `studentDashboardMode` or the result's origin moves; no routes draws no navigation; nothing during a secure exam; 3 mutations, each red); `studentFrameSlot.test.mjs` loads the chrome through Vite.
  - **The off build is `main` `48dc73cc1`'s by `diff -r` of two exact builds** (781 files each, no difference).
- **Still to do for 1b:** the whole run; the delivery; tell the audit App.jsx changed and ask it to attack what survives off.
- **Done since:** `main` `e281c2f33` merged in (`35b3e599`); the off build is `e281c2f33`'s by `diff -r` too (781 files). Switch on (scratch copy only): `budget:exact` within baseline; exact gzip against `main` `e281c2f33`: `signIn` 136,889 → 137,095 (+206), `studentHome` 707,116 → 708,662 (+1,546), `teacherHome` 820,793 → 822,351 (+1,558). Both student paths gain two files, `appUrl` and `logoutGuard`, which the build splits out because the chrome shares them; no new module is on the first load. The rail split "Assignmen|ts" in the pictures: fixed (a 96px rail). Pictures: `slice-patches/pictures/SV-1b/`.
- **Ruling A (the integrator lead, 16:47 UTC), built:** today's identity bar stays the one pinned bar; the frame's top bar is not sticky and draws only the Up place, the breadcrumb and the save status, with no second points chip or account. The fold's prop dropped what the chrome no longer reads. Before A, the identity bar covered the frame's top bar when scrolled (`slice-patches/pictures/SV-1b/before-ruling-A-scrolled-laptop.png`). After A, a scrolled page with the switch on matches today's: the identity bar is pinned at 0 with the same 39px offset (`scrolled-on-*.png` beside `scrolled-today-*.png`). Tests: the top bar is not pinned, and it draws no points chip or account; each was broken once and went red. The off build is still `e281c2f33`'s by `diff -r`.
  - **Known switch-on fault, 1c's first item:** at the top of a phone page, a toast placed at the identity bar's published offset sits under the bar (`inclusion-phone360.png`). The switch row says the switch is **not to be turned on for any student before 1c**.
  - **Switch-on first load after A** (exact gzip against `e281c2f33`): `studentHome` 707,116 → 708,462 (**+1,346**, 194 files, +1: `appUrl`, split out because the chrome shares it); `teacherHome` 820,793 → 822,168 (**+1,375**, 233 files); `signIn` +191. `budget:exact` is within baseline.
- **The whole run** (scratch worktree `wt-SV-1b-849`, base `e281c2f33`, from 16:52 UTC): it hit the 2-hour limit after `pass3-student-screens-2`. Its `test:platform` had found **two faults in 1b's own files**, both now fixed in `2e7ae748`:
  - `pxFontSizeRatchet.test.mjs`: the badge's line height was in px. Rewritten by the codemod, and the badge's fixed height made a minimum so it grows with its text.
  - `forcedColorsStylesheet.test.mjs`: the frame's icons (`<svg className="sv-icon">`, in `currentColor`, `aria-hidden`) were not accounted for. They are now one entry in its `NOT_A_DRAWING` list of icons, beside the others.
  - The stylesheet's ledger record got box (b) again (`2904a622`). After the fix the off build is still `e281c2f33`'s by `diff -r` (781 files), so the browser jobs that had finished still stand.
  - The run resumed at 18:54 UTC on the fixed head (`e66d9a1e` in the worktree, the same `src/` as the branch), re-running `test:platform`.
- **The patch, re-cut** with the fix: 29 files, sha256 `1b14da47…`, tree after `git am` on `07e81fff` `ad938ac7…`. Switch-on first load on that tree: `signIn` +189, `studentHome` +1,346, `teacherHome` +1,363; `budget:exact` within baseline.
- **The lead's two questions (19:00 UTC), answered** (delivery section "Found by the whole run, and by the lead's two questions"):
  - The `NOT_A_DRAWING` entry exempts only `StudentFrameParts.jsx`'s `<svg className="sv-icon">`. A forced-colours check in Chromium found the current place's icon at 1.1:1 to 1.53:1, caused by the frame's `.sv-icon { color: CanvasText }`. The rule was removed (`545d8dda`); every icon is now 13.8:1 to 21:1. Pictures are in `slice-patches/pictures/SV-1b/forced-colours/`. A new styles test 6 holds it.
  - Sign-in +189 with the switch on had two causes. (b) The parts imported `appUrl`; now the fold hands over `studentPathFor` as `frame.pathFor`, models test 14 holds it, and no path gains a file. (a) 173 bytes are the `clientDiagnostics` namespace from 1a's `import()`. Zero is possible via a two-line wrapper module, at the cost of the device record of a chrome that fails to download. **Waiting on the lead's call on (a).**
  - Switch on now: signIn +174, studentHome +1,190, teacherHome +1,212; budget within baseline; off build identical by `diff -r`.
- **The lead's ruling (19:04, 19:12 UTC):** take (b), not (a). 1a's device record of a chrome that fails to download is kept; the delivery states the +173 bytes on sign-in, with its cause, beside studentHome +1,190 and teacherHome +1,212. It is also in the ledger notes.
- **The patch, re-cut:** 29 files, sha256 `70fae28d…`, tree `1fe90d3a…` after `git am` on `07e81fff`. Every file matches the branch at `1c6d6e4d`. The off build of that tree is `e281c2f33`'s by `diff -r`.
- **The whole run** was stopped at 19:20 UTC during a `test:platform` on the stale `e66d9a1e`. It was resumed on the run worktree's `e81f0956` (the branch's source at `1c6d6e4d`), with the off build identical (781 files).
- **The whole run ended at 22:28 UTC** (`slice-patches/runs/wt-SV-1b-849/summary.txt`; Playwright 1.63 here, 1.55 in CI). `test:platform` on the final source: 21,603 pass, 1 fail. The failure is the run's own: two emulator debug logs left in `tests/browser/emulator/`, which `deploymentVouches.test.mjs` flags; with them removed it is 13 pass, 0 fail. Of the 25 jobs, 23 pass. `pass3-secure-screens` (secureExamNavigation backtrackJourney) and `pass3-graph-feature-rush` (inequality-phones) fail the same way main does, as in 1a. The 16 district steps run directly all pass. 41 jobs (66 planned) are NOT RUN LOCALLY; they run on GitHub when the integrator opens the pull request.
- **1b is delivered** (`slice-patches/SV-1b-delivery.md`) to the lead and the audit. The audit is asked to attack the `NOT_A_DRAWING` entry first, then what of App.jsx's statement survives with the switch off.
- **The builder audit: TAKE WITH ONE CHANGE (C1);** the integrator ruled to fix it in 1b. With the switch on, the phone's bottom bar was a fixed 64px and broke from 125% browser text. At 200% on a 360 phone the labels overlapped and "My Path" fell off the screen. **Fixed:**
  - the bar has a minimum height, wraps, and gives each place at least its label's width;
  - the chrome measures the bar and writes `--sv-bar-height`, which the page's bottom padding reads.
  - Measured by the new `tests/browser/newStudentViewBarText.mjs` (harness config `tests/browser/teacherWorkflow/newStudentView.vite.config.mjs`, the switch defined on) at 100/125/150/200% on 360 and 430: all pass. It was broken twice, red each time. Styles test 7 pins it in the platform suite.
  - Pictures: `slice-patches/pictures/SV-1b/large-text/`.
  - **In CI** (the lead, 23:31 and 23:44 UTC): the last step of `student-runtime-browser-gates` / `pass3-student-screens-2`. It starts its own harness with the switch forced on, and adds 34 s. `scripts/lib/ciAreas.mjs` gains the two files under that workflow (the lead's leave, nothing else in that file). The re-cut waits for the audit's verdict on C1, so that one re-cut carries both.
  - `test:platform`: 21,605 pass, 0 fail.
  - The patch, re-cut: 31 files, sha256 `75919440…`, tree `b085a8f2…`. The off build is still main's; switch on: signIn +172, studentHome +1,195, teacherHome +1,210, no file added.
- **The builder audit: TAKE on C1** (the lead, 00:13 UTC). **The patch, re-cut once** with C1 and its CI step: 33 files, sha256 `d537e49e…`, tree `6e8f6374…` after `git am` on `07e81fff`; every file matches `578c7e6a`; `test:platform` on that tree: 21,605 pass, 0 fail.
- **SV-1a is merged (#861); main is `f3156b0b3`.** The lead (11:35 UTC 21 Dec) asked for 1b re-cut on it, with no change of behaviour.
  - Main is merged into this branch (`2a87ee3a`, `-m`). The 10 add/add conflicts were all 1b's own files, resolved to main plus the patch.
  - **The re-cut changes three ledger records only.** The ledger re-keys 1b's hunks against main's 1a; each gets box (b) (`docs/plans/switch-ledger/src/app/student/...`). No code line differs from the old patch.
  - The patch: `slice-patches/SV-1b-on-f3156b0b3.patch`, sha256 `46a2c377…`, tree `1ee16d21…`.
  - The gate: ledger exit 0; lint exit 0; off build identical to `f3156b0b3`'s own by `diff -r` (782 files); switch on, signIn +175, studentHome +1,168, teacherHome +1,168, no file added; the browser step passes; `test:platform` 21,690 pass, 0 fail; both builds exit 0.
- **Slice 1b is open as #867** (the lead, 15:56 UTC): branch `claude/pr-student-view-1b`, head `b0761547865e`, my patch on main `c451f27ec1bf`. The owner said yes to merging it when green, after **#868**, the switch-ledger filing (`claude/pr-switch-ledger-filing`, head `9899965b3f63`).
  - **The conflict:** the filing moves main's rows of three ledger files into `docs/plans/switch-ledger/on-main/pr861.json` and deletes the live files. #867 adds 1b's rows to the same files: `src/app/student/next/StudentFrameChrome.js.json`, `studentFrameSlot.js.json` and `src/app/student/studentShellViews.jsx.json`, all under `docs/plans/switch-ledger/`.
  - **The job, when the lead says #868 is on main:** fetch with full history (the clone is unshallowed). Make ONE merge commit of the new main into `b0761547865e` (parents `b0761547865e`, then main), in a scratch worktree at `b0761547865e`. Resolve with `slice-patches/runner/resolve-filed-ledger-conflicts.py`:
    - each live file keeps #867's rows that are not filed in `on-main/`;
    - a row that is filed must equal #867's copy byte for byte (the script asserts it).
    - Here that drops only `87856c8981506c37` (1a's, filed whole in `pr861.json`): 5, 2 and 2 rows stay.
  - Then run `ledger:switches`, lint and `test:platform`, and push the merge to this lane branch only. Report sha, tree and counts.
  - **Rehearsed against `origin/claude/pr-switch-ledger-filing`:** 3 modify/delete conflicts, as expected; ledger (`--base` the filing) exit 0; lint exit 0; `test:platform` running.
- **Done (17:00 UTC):** #868 is on main (`ac7449653`). The merge is `f84288e45e87`, with parents `b0761547865e` then `ac7449653`, tree `2a3987a9273e` (the rehearsal's).
  - The rows kept: 5, 2 and 2. `87856c8981506c37` is not repeated (it is filed in `pr861.json`).
  - The ledger against main: exit 0. Lint: exit 0.
  - It is reachable from this branch through the merge `d3b984ef3`; its tree is `f84288e4`'s plus the lane's documents.
  - The script handles `src/` and `functions/` ledger files, for the calculator techniques and lesson import lanes. Run it from the repository root once `git merge` stops: `python3 slice-patches/runner/resolve-filed-ledger-conflicts.py`.
  - `test:platform` on `f84288e4`: 21,777 pass, 0 fail.
- **Now:** wait for the lead (#867 to merge when green).

- **The restroom timer:** every frame layer is below z-index 1000, plus the empty slot (agreed 16:04 UTC). The real timer-over-frame check is owed once the pass is on `main`.

**BUILD for slices 0, 1a, 1b and 1c.** The integrator wrote it at 19:35 UTC, with six conditions (`docs/handoffs/district-platform-lead.md` on `claude/district-platform-phase2`); the builder lead passed it on at 19:41 UTC.

The order:
1. Slice 0.
2. Slice 1a, alone.
3. After 1a is delivered, **wait for its audit before 1b**.

`NEW_STUDENT_VIEW` stays `false` in every patch.

**`main` has moved on, to `870565b4e` (#846) and then `0d982330` (#847).** The builder lead (00:47 UTC) said: do not restart the whole runs; finish them on `fb879ab89`, and in each delivery say whether the patch applies unchanged on `870565b4e` and whether #846 touches any file of this lane's.

**Code for slices 0 and 1a is written, tested and pushed.** Neither is delivered yet: each delivery waits for its whole run on base `fb879ab89`, and none of those runs has finished (see "The whole runs").

## The deliveries (base `main` `fb879ab89`)

| Patch | Slice | Commits on this branch (made on `7001f5fb6`) | Tree when applied to `fb879ab89` (`git am`) | sha256 of the patch file |
| --- | --- | --- | --- | --- |
| `slice-patches/SV-0.patch` | 0: the runtime driver measures Grades (`open-grades`, `open-grades-teams`) and 360x740 and 430x932. No product code | `d59879a2` | `e2e47de1a69421961d01b8d3fc9eb52ed6c60bef` | `1258dc2ebe2a098f3f84de0397093eeb5fb3dc4f62e9259b00b6309c89bb99e8` |
| `slice-patches/SV-1a.patch` | 1a: the switch, the one `define` entry, the fold, `studentFrameSlot.js`, the opt-in and the link, the boundary, a chrome that draws nothing yet; tests; ledger records and notes | `728600d2`, `5a17f907` | `9ad9b1d4b531e9df53d2aff101d39a307f7f3c99` | `f3164cd8bd2ccc673ed2d9fd378ce22b1a9aa498ced33b5ae4434d7aebe5e901` |

Each patch was made with `git format-patch --base=fb879ab89 fb879ab89..HEAD`, in a worktree of `fb879ab89` where `git am` had applied that slice's commits. **Each applies to `fb879ab89` alone**: SV-1a does not need SV-0. The commit ids inside a patch belong to those scratch worktrees. The tree above is the identity to check.

### What each slice has already shown (on `7001f5fb6`; #845 changed none of these files)

**Slice 1a:**
- **Off, byte for byte `main`.** Two exact builds were made from two worktrees set up alike, one of main and one of main plus SV-1a (`slice-patches/runner/exactbuild.sh`, the stamp `budget:exact` uses). `diff -r` found **no difference in any file**, the manifest included.
- **`npm run budget:exact`, off:** `signIn` 133.7 KB in 19 files, `studentHome` 690.5 KB in 193, `teacherHome` 801.5 KB in 232, within the baseline, exit 0.
- **`npm run budget:exact`, on** (the switch flipped in a scratch copy only): 133.8, 691.5 and 802.5 KB in the same 19, 193 and 232 files, exit 0.
- **On, exact gzip bytes per path** (`slice-patches/runner/exactbytes.mjs`): `signIn` +174, **`studentHome` +990**, `teacherHome` +982. App's own file is +2,008 raw and +836 gzip.
- **Switch ledger:** `npm run ledger:switches` exits 0, with 7 hunks in 5 files, all box (b). Notes: `docs/plans/switch-ledger/notes/student-view-build.md`.
- **The switch's row** is in `docs/plans/2026-12-11-what-changes-with-every-switch-off.md` ("The switches", and `vite.config.js` under "Outside functions/ and src/"). `switchLedger.test.mjs` passes.
- **New tests**, all passing:
  - `tests/platform/newStudentViewFold.test.mjs` (4): the switch is false, the define, the fold's one shape, and the slot leaves nothing behind;
  - `newStudentViewOptIn.test.mjs` (7): includes "not opted in, opens the link, is opted in on the next load";
  - `studentFrameSlot.test.mjs` (3): React is mounted in node. A half-typed answer, the same field and its focus survive the chrome arriving, failing to download, and throwing. A crash clears the opt-in; a failed download does not.
- **The 20 mutations**, each run and seen red, with the test that caught it. Every one was applied to the source, its test run, and the source restored:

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

- **The 26 test files that read the shell** (`grep -rlE "studentShellViews|createStudentShellViews" tests/platform`, minus the new fold test) all pass unchanged: 323 tests, 0 failing. **None needed rewriting**, because the fold keeps today's `<div data-authenticated-student-shell>` and its content inside the same function.
- **Lint:** `npm run lint` exits 0. No warning is in a new file.
- **Doc tests:** 1848 of 1848 pass.

**Slice 0:**
- Today's numbers are in `docs/plans/2026-12-19-student-view-slice0-today.md`.
- The six platform tests that read the driver as text pass (63 tests).

## The whole runs, one per final head

Each slice's whole run has five commands: `npm run test:platform`, `npm run test:rules`, `npm run build`, `npm run build:firebase`, and every job of `node scripts/run-ci-plan-locally.mjs --base origin/main`, run one by one with `--only <job>`. SV-0's plan has 54 jobs and SV-1a's has 69. Results are kept in `slice-patches/runs/<worktree>/summary.txt`, one line per command or job: `<label> => exit <code> (<seconds>s)`.

**Finished: none.** Two earlier attempts on `7001f5fb6` were killed when the container was reclaimed while the session was idle: a detached process does not keep it alive. The current attempt started at 22:46 UTC on `fb879ab89`, as a harness-tracked task, with SV-0 first and then SV-1a.

**SV-0's first pass ended at 01:24 UTC** (`slice-patches/runs/wt-SV-0/summary-first-pass.txt`). None of its failures comes from slice 0, which changes only the perf driver. Three things went wrong; all three are fixed in the runner, and the pass is being run again:
- **`firestore-certifications-rules` and `-districts`: refused by the local runner's own guard, on `main` too.** I first put this down to my symlinked `node_modules`. **That was wrong:** with hard-linked copies, the guard still refuses (`REFUSED: tests/firestore-rules.test.mjs loads @firebase/rules-unit-testing (node_modules/…)`).
  - `scripts/run-ci-plan-locally.mjs` installs the operator load guard, and its children inherit it through `NODE_OPTIONS`. GitHub's runner has no guard.
  - #846, now on `main` (`870565b4e`), says so in `scripts/lib/ciGuardedSteps.mjs:1-13`: these steps are "NOT RUN HERE", to be run directly.
  - So the runner now runs directly the refused step and every later step of those two jobs: the 16 `direct npm run …` lines. `test:rules` itself already passed directly.
  - The symlink did cause one real problem: a CI job's `npm ci` through it emptied the checkout's own `functions/node_modules`. It is reinstalled, and `mkwt.sh` makes hard-linked copies.
- **34 browser jobs: Playwright was missing.** CI adds `playwright@1.55.0` on top of the lockfile (`.github/actions/setup/action.yml:76`); the local runner leaves that to the person running it. This container has only 1.63.0, with its browser in `/opt/pw-browsers`, so the worktrees link that one. **This differs from CI's version.**
- **`live-challenge-finish` failed once and passed on the second run.** It is a test from #843 whose result depends on the date and on the other files running beside it. `tests/integration/studentAnswerHistoryReduction.test.mjs:60` expected 1 record reduced and got 2.
  - The reduction reads every record of the year `2026-27` in the collection (`functions/lib/studentAnswerHistoryStore.js:285-287`).
  - The job runs all of `tests/integration/*.test.mjs` at once on one emulator.
  - Today, 20 December 2026, falls in `2026-27` (`functions/shared/studentAnswerHistory.mjs:347-349`). So a record that another file writes at the same moment is counted too.
  - Not this lane's to fix (see "Found").

**SV-0's second pass (from 02:52 UTC):** the first five browser jobs exit 0, taking 760 to 1170 s each. The task limit stopped it at 04:51 and it was restarted. 32 CI jobs and the 16 direct steps remain. At this pace that is several hours more; the journeys' times are not yet known.

**11:23 UTC: the owner named the builder lead's session (`session_01CM3eFmViZa1oFVoRnsQaUK`) integrator lead.** This lane's rules are unchanged. SV-0 is open as pull request #855 on the integrator's branch `claude/pr-student-view-slice-0`; this lane does not push to it. SV-1a goes to the audit lane and to that session, as before.

**SV-1a's run on the re-cut was lost.** It started at 05:18 UTC. The container restarted while the session was idle, before `test:platform` finished, and no result was recorded. It was restarted at 11:12 UTC (`BASE=48dc73cc1 wholerun.sh wt-SV-1a-848`). The worktree was intact: head `bc255559`, tree `351ee380…`.

**13:09 UTC: the 11:12 run reached the 2-hour task limit and was resumed** (results so far in `slice-patches/runs/wt-SV-1a-848/summary.txt`).
- These exit 0 on the re-cut:
  - `test:platform` (1984 s), `test:rules` (216 s), `build` and `build:firebase`;
  - 7 browser jobs on Playwright 1.63 (CI uses 1.55): `pass3-systems-rush-screens`, `student-runtime` 1 to 4, and `pass3-student-screens` 1 and 2.
- 5 emulator journeys exit 1 because the local runner's load guard refused step 4. This is the same guard as SV-0's refusals; see `refused-pass3-test-cycle-lifecycle.log`. `tests/integration/support/emulatorTransactions.mjs:80` loads `@google-cloud/firestore`, which the guard refuses. GitHub has no such guard. The 5 journeys are `pass3-test-cycle-rich-tools`, `pass3-test-cycle-lifecycle`, `pass3-live-challenge-shell`, `pass3-graph-feature-rush` and `pass3-graph-the-line`.
- The runner now runs each refused step directly, as `student-pass3-emulator-journeys.yml` writes it: `PLAYWRIGHT_MODULE=playwright node tests/browser/<script>.mjs`. This happens after the remaining CI jobs (`slice-patches/runner/wholerun.sh`).

**15:10 UTC: the resumed run reached the 2-hour limit again and was resumed** (`summary.txt`).
- All 25 planned jobs have now run. 19 exit 0 and 6 exit 1:
  - the 5 journeys the guard refused;
  - `pass3-secure-screens`.
- In `pass3-secure-screens`, step 4 (`node tests/browser/secureExamNavigation.mjs`) failed 2 of 564 checks. Both are "chromebook/phone backtrackJourney ran to the end": `page.setViewportSize: Protocol error (Browser.setWindowBounds): To resize minimized/maximized/fullscreen window, restore it to normal state first.` (`pass3-secure-screens-failures.txt`).
- **The same step on main `48dc73cc1`** (worktree `wt-main-848`, same Playwright 1.63) fails the same 2 checks with the same error, 562 passed, exit 1 (`main-48dc73cc1-secureExamNavigation.txt`). So it is not this lane's. It is likely the Playwright 1.63 browser here, where CI uses 1.55. Steps 3, 6 and 8 of that job passed.
- The first direct journey, `testCycleRichToolQa`, exits 0 (232 s). The other 4 direct journeys and the 16 district steps are running.

**`main` is now `e281c2f33` (#849, question bank content only).** `SV-1a-on-48dc73cc1.patch` applies there unchanged, to the tree `c7c742a24f3b5d70e1feb46ce1e43b5cfa966f4b`, and #849 shares no file with it.

**SV-0 is delivered: `slice-patches/SV-0-delivery.md`.** All 16 direct steps exit 0. The driver ran once end to end at all four sizes, and both Grades flows finished at each. SV-1a's run on the re-cut started at about 05:50 UTC (`BASE=48dc73cc1 wholerun.sh wt-SV-1a-848`).

**The builder lead's rulings of 04:57 and 05:00 UTC (these replace the ruling below where they differ):**

- **SV-0** runs no more browser CI jobs. Instead:
  - its changed driver runs once end to end: `open-grades` and `open-grades-teams` at all four sizes (`sv0driver.sh`);
  - the 16 direct steps count, on base `fb879ab89`.
- **SV-0 is delivered on `48dc73cc1` too:** it applies unchanged there, to tree `fccfd00d…`. It is not waiting for SV-1a.
- **SV-1a is re-cut on `48dc73cc1`.** The integrator asked for cuts on `0d9823305` or later because of the ledger filing.
  - The branch merged main in `b9a37556`.
  - `slice-patches/SV-1a-on-48dc73cc1.patch`: head `bc255559`, tree `351ee380b354b2150adb3988b9e68f36683b9924`, sha256 `20dbc65310f57a4c6ab2afc69401683b8e4d93442d98f2f505bc0f29dfaaebae`.
  - Every one of its 16 files is byte for byte the branch's.
  - `studentShellViews.jsx.json` is now a new file holding slice 1a's 3 entries.
- **On the re-cut head, so far:**
  - lint exits 0, with no warning in a file of this slice's;
  - the ledger tool exits 0: 7 hunks in 5 files, all (b);
  - the two exact off-builds (main `48dc73cc1` and the re-cut) are **IDENTICAL** under `diff -r`;
  - on, exact gzip bytes against `48dc73cc1`: `signIn` +174 (136,891 to 137,065), `studentHome` +970 (707,124 to 708,094), `teacherHome` +975 (820,819 to 821,794);
  - `budget:exact` exits 0 both off (133.7, 690.6 and 801.6 KB) and on (133.9, 691.5 and 802.5 KB).
- **Still to run on the re-cut:**
  - `test:platform`, `test:rules`, `build` and `build:firebase`;
  - 25 browser jobs (`slice-patches/runs/wt-SV-1a-848/jobs.txt`): the 10 `student-runtime-browser-gates`, the 6 `student-pass3-emulator-journeys`, 8 student `student-teacher-journeys`, and `student-teacher-journeys/teacher` for the teacher shell.
- The runner takes `BASE=48dc73cc1`.

**The builder lead's ruling of 04:54 UTC: not every browser job runs here.** Locally, run:
- (a) what has been done already;
- (b) the 16 direct steps;
- (c) the browser jobs that `scripts/lib/ciAreas.mjs` selects for each patch's files, plus every job that drives the student shell, the student runtime or Grades;
- (d) for 1a, the exact builds already done.

Every other job is listed in the delivery as NOT RUN LOCALLY ("runs on GitHub when the integrator opens the pull request"), never as passed. Each browser result notes Playwright 1.63 here against 1.55 in CI.

- **(c) as written cuts nothing.** `ciAreas.mjs:72-88` selects every browser workflow for any `src/**` or `tests/browser/**` file. `run-ci-plan-locally.mjs --changed-files <the patch's files> --list` plans 47 jobs for SV-0 and 60 for SV-1a. I have asked the builder lead to choose the cut (05:10 UTC). Until then, no browser job runs, and the 16 direct steps run for both worktrees (`DIRECT_ONLY=1 wholerun.sh wt-SV-0 wt-SV-1a`).
- **The runner now names its base, `--base fb879ab89`, not `origin/main`.** The worktrees share the checkout's refs, and `origin/main` has moved on to `48dc73cc1`.

**On `main` `48dc73cc1`:**
- **SV-0 applies unchanged**, to the tree `fccfd00d96747a290f3afb9a57f7e8277f7a8390`.
- **SV-1a does not.** Its first commit, the code, applies. Its second, the ledger, fails on `docs/plans/switch-ledger/src/app/student/studentShellViews.jsx.json`, a file #847 removed (`f0e80f2f`: every live record moved to `on-main/`). Cut on `48dc73cc1`, that record would be a new file holding only slice 1a's three entries. Not re-cut without the builder lead's word.

**Counts at 04:58 UTC.** SV-0: 4 commands and 13 CI jobs exit 0. The 2 guard-refused jobs are being run as direct steps. 32 CI jobs and 16 direct steps remain. SV-1a: 4 commands and 1 CI job exit 0, none failed, and 59 CI jobs and 16 direct steps remain.

**`main` is now `48dc73cc1` (#848):** `functions/shared/typedEntryGuard.mjs`, its test, one ledger record and one notes file. None of these is a file of this lane's (`comm -12` of `git diff --name-only` for both sides is empty).

**SV-1a so far:** `test:platform`, `test:rules`, `build`, `build:firebase` and the job `platform-tests` exit 0. It resumes after SV-0.

**To resume, or to start on a fresh machine** (from the repository root, on this branch):

```
npm ci && npm --prefix functions ci                   # once
npx firebase setup:emulators:firestore                # once, for test:rules
export S=/tmp/student-view-runs
slice-patches/runner/mkwt.sh wt-SV-0 fb879ab89        # a worktree of main, node_modules hard-linked, Playwright linked
git -C $S/wt-SV-0 am "$PWD/slice-patches/SV-0.patch"
slice-patches/runner/mkwt.sh wt-SV-1a fb879ab89
git -C $S/wt-SV-1a am "$PWD/slice-patches/SV-1a.patch"
git -C $S/wt-SV-0 rev-parse 'HEAD^{tree}'             # must be e2e47de1…
git -C $S/wt-SV-1a rev-parse 'HEAD^{tree}'            # must be 9ad9b1d4…
mkdir -p $S/run-wt-SV-0 $S/run-wt-SV-1a               # to keep recorded results, copy slice-patches/runs/<wt>/summary.txt here
slice-patches/runner/wholerun.sh wt-SV-0 wt-SV-1a      # resumable: a finished command or job is not run again
```

Run the last command from a session that stays active, such as a tracked background task.

## The integrator's six conditions, and where each is answered

| # | Condition | Where |
| --- | --- | --- |
| 1 | Re-base on `main` (now `fb879ab89`); read what #843 put on `main` for the student's own view; correct the slot so nothing is drawn twice | Merges `64aa1a6b` and `ac705f92`. Design check, "Third commit" and section 4: #843 draws nothing for a student (no `src/` file changed, `firestore.rules:2298-2299` refuses every browser, no read function), so nothing is drawn twice. The slot stays an empty place |
| 2 | Say where `?studentView=new` is read | Design check, section 2, "Where the link is read": `studentViewOptedIn`, the shell's folded call, not the later file. Tested in `newStudentViewOptIn.test.mjs` |
| 3 | `NEW_STUDENT_VIEW` false in every patch, pinned by a test; first-load bytes with it on, measured on the real code | `newStudentViewFold.test.mjs` test 1. On: `studentHome` +990 gzip bytes (above) |
| 4 | No preview build deployed by anyone | Nothing deployed. Runs are local only. The owner is to be shown pictures |
| 5 | `vite.config.js`: one added `define` line, nothing moved | **Two lines are added: the `define` entry and its `import` of the switch.** Nothing moved. Said plainly, since the define needs the import |
| 6 | One slice per delivery, 1a first and alone, cut on the `main` of the time; name the shell-reading tests rewritten | Separate patches, each applying to `fb879ab89` alone. None of the 26 needed rewriting (above) |

## Found, and not this lane's to fix

**The runtime driver stops at its hint step, on `main` as well.**
- **Where:** `tests/browser/teacherWorkflow/studentRuntimePerformance.mjs` on `7001f5fb6`, lines 564-565, the `hint` step on the Step Algebra question.
- **What it does:** it presses the first button matching `/^(💡 )?Hint$|Show a hint/`, which is the tool bar's "💡 Hint". It then waits for 'Which operation is applied to x last' in `.mathmaster-question-engine` and times out after 30 s.
- **What happens:** the panel that opens shows "Show a hint", but no hint text, even when "Show a hint" is pressed.
- **CI does not run this driver:** no file under `.github/` names it, nor does `ciAreas.mjs` or `package.json`.
- **The fix is the integrator's** (builder lead, 21:42 UTC). Slice 0 measures Grades in flows of their own, so it does not depend on this step.

**The answer-history reduction test can fail when run beside the other integration files, from now until 21 May 2027.** It is `tests/integration/studentAnswerHistoryReduction.test.mjs:60` (#843), with the reason under "The whole runs". Nothing in slices 0 or 1a touches it or what it reads. It has not been run on plain `main` here, so that it would fail there too is reasoned, not seen. The fix is the test's owner's, for instance a district or student filter on its query or its own collection.

**Two browser checks fail here on `main` `48dc73cc1` as well, with Playwright 1.63** (CI uses 1.55); both were seen on main, not only reasoned:
- `tests/browser/secureExamNavigation.mjs`, "backtrackJourney ran to the end" on chromebook and phone: `page.setViewportSize` refuses to resize a fullscreen window.
- `tests/browser/graphFeatureRushGame.mjs`, `inequality-phones` on `phone360`: every prompt came as one line, so the two-line check never met one.
The files are in `slice-patches/runs/wt-SV-1a-848/`. If GitHub's 1.55 passes them, they are this container's browser.

**A rule this lane broke.** The merge commit `64aa1a6b` was made with `--no-edit`, so its message has no session link. The builder lead noted it, and it is not rewritten. Later merges carry the link.

## Next

1. Done: SV-0 delivered (`slice-patches/SV-0-delivery.md`), now pull request #855 on the integrator's branch.
2. Done: SV-1a delivered (`slice-patches/SV-1a-delivery.md`) to the integrator lead (`session_01CM3eFmViZa1oFVoRnsQaUK`) and the audit lane (`session_01CM3eFkfFWpqKWDxQzifquH`). Audited TAKE; note N1 done.
3. Slices 1b, then 1c, each after the one before it is audited (design check, section 8).
4. **Owed before slice 2b is briefed** (the audit's N1): how a new Grades screen replaces today's without drawing twice, with one mechanism and the same byte-identity and no-remount tests.

## Done earlier

| What | Where |
| --- | --- |
| The three 14 December pages and their pictures, unchanged | commit `2988459d` |
| The design check both leads read | `docs/plans/2026-12-19-student-view-build-design-check.md` (C1 to C7 answered; conditions 1 and 2; slice 1a as built) |

## How to verify the documents

```
grep -rlE --include=*.test.mjs "docs/plans|docs/handoffs" tests/platform | xargs node --test
```

(Needs `npm ci` and `npm --prefix functions ci` first.)
