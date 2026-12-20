# Delivery: slice 1b of the student view build (SV-1b)

Delivered 20 December 2026 to the integrator lead and the audit lane. Branch `claude/lane-student-view-build`. One slice: 1b alone, on top of 1a. **After this delivery the lane stops until 1b's audit, before 1c.**

**Not to be turned on for any student before slice 1c.** With the switch on, a toast placed at today's identity bar's published offset sits under that bar at the top of a phone page (below, "Known switch-on fault"). The switch's row says so.

## The patch

| | |
| --- | --- |
| File | `slice-patches/SV-1b-on-SV-1a-e281c2f33.patch` (`git format-patch --base=07e81fff`) |
| sha256 | `1b14da47de64a6d25121988eeb0b929e15f6e51162fba834c877a0feef483d18` |
| Applies on | `main` `e281c2f33` (#849) with SV-1a applied (`git am slice-patches/SV-1a-on-48dc73cc1.patch`): commit `07e81fff`, tree `346528ad01d5aef702965842cfd334e0a65cf9c2`, the tree 1a's delivery names |
| Tree after `git am` | `ad938ac71b4912a837e67301788b13563d99f2a0` (commit `fb117be6` in the cut's worktree; checked by `git am` on `07e81fff` in a fresh worktree) |
| Files | 29. Each is byte-identical to this branch at `2904a622` (every `src/` file, `vite.config.js`, `package.json`, `functions/` and `scripts/` match the branch). They are listed below |
| Cut on | `main` `e281c2f33`, merged into this branch with `-m` (merge `35b3e599`) |
| New server functions | none. No `functions/` file is touched. No new read: the frame reads only what App and the shell already hold |
| `NEW_STUDENT_VIEW` | `false` (`src/platform/student/newStudentViewSwitch.js:18`), pinned by `tests/platform/newStudentViewFold.test.mjs` test 1 |
| Preview deploy | none |

**Files:**
- `src/App.jsx`: **one statement** (the lead's ruling A, built as V2), at `:3929`, straight after `createStudentShellViews`:
  `if (globalThis.__NEW_STUDENT_VIEW__) renderStudentIdentityShell.routes = { navigateStudent, openStudentOriginLevel, studentDashboardMode, assignmentResultRoute, activeTestCycleOrigin };`
- `src/app/student/studentShellViews.jsx`: the fold gains one prop, `frame={{ routes: renderStudentIdentityShell.routes, activeView, secureExam: secureExamActive, support: getStudentSupportPresentation(user?.profile), saveStatus: studentSaveStatusNow(), lateOrMissing: studentLateOrMissingNow() }}`, built inside the folded branch (`:385`).
- `src/app/student/next/studentFrameSlot.js`: hands the chrome the `frame`, and nothing to today's screen.
- `src/app/student/next/StudentFrameChrome.js`: the chrome. It draws the rail (laptop, tablet) or the bottom bar (phone), and a top bar, **not pinned**, with the one Up place, the breadcrumb and the save status; and one empty slot above the top bar for a pass that must stay on screen. It draws nothing during a secure exam or without routes.
- `src/app/student/next/StudentFrameParts.jsx`: the drawn parts (the places, the Up place, the breadcrumb, and the account part, which 1b does not draw; it is kept for 1c's More).
- `src/platform/student/nextView/studentFramePlaces.js`, `studentFrameLayout.js`, `studentFrameSupport.js`, `studentFrameLevel.js`: the places and the Up place (from `resolveBack`), the layout by width in em, the accommodation rows, and App's screen state as a navigation level.
- `src/components/student/next/studentNext.css`: the frame's stylesheet. Every rule is an `sv-` class or sits under `html[data-student-view='new']`; the grid applies only where the top bar is drawn.
- Tests: `newStudentViewFold.test.mjs` (rewritten), `studentFrameSlot.test.mjs` (loads the chrome through Vite), `newStudentViewFrameModels.test.mjs`, `newStudentViewFrameParts.test.mjs`, `newStudentViewFrameStyles.test.mjs`, `newStudentViewFrameRoutes.test.mjs`; and one entry in `forcedColorsStylesheet.test.mjs`'s list of icons (below, "Found by the whole run").
- `docs/plans/2026-12-11-what-changes-with-every-switch-off.md`: the switch's row; `docs/plans/switch-ledger/notes/student-view-build.md` and the ledger records under `docs/plans/switch-ledger/src/…`.

## The rulings this slice was built on

- **16:04 UTC, ruling A**, and **16:27 UTC, V2 accepted**: App.jsx joins 1b for one folded statement and nothing else; the fold gains the one prop. App has eleven student returns (`App.jsx:4354-4787`), so one expression wrapping them all was not possible; V2 puts the routes on the shell function App has just made.
  - **V1 failed and is not to be retried:** a folded trailing argument to `createStudentShellViews` (`globalThis.__NEW_STUDENT_VIEW__ ? { … } : undefined`) leaves `,void 0)` in App's chunk, and every hash after it moves. Recorded in the ledger notes too.
- **V2's two extra conditions**, each with a test in `newStudentViewFrameRoutes.test.mjs`:
  1. The routes are this render's, never stale: the test runs **App's own statement, read from App.jsx**, on two renders' shells. Each render gets a new shell function, a shell just made carries no routes, and each render's frame holds its own routes and its own student's accommodations. Then the chrome is drawn, App's state moves (`studentDashboardMode` from grades to My Path; the result's origin from Grades to Home), and a press goes to the **new** render's `navigateStudent` with the new place; the first render's routes are never called.
  2. With the switch on and no routes yet, the chrome draws no navigation and does not throw (no places, no buttons, no top bar, so the stylesheet keeps today's layout).
- **16:47 UTC, ruling A on the identity bar:** today's identity bar stays the one pinned bar. The frame's top bar is not sticky and draws only what the identity bar lacks: Up, the breadcrumb and the save status. No second points chip, no account.
- **The restroom timer** (16:04 UTC): every frame layer is below z-index 1000 (`newStudentViewFrameStyles.test.mjs`), plus the empty slot. **The real timer-over-frame check is owed once the pass is on `main`.**

## The six conditions

1. **Re-based on main by merge:** `35b3e599` merges `e281c2f33` with `-m` and the session link.
2. **Where `?studentView=new` is read** (unchanged from 1a):
   - `src/platform/student/nextView/studentViewPreference.js:66` matches it, and `:65` matches `?classic=1`; `studentViewLinkRequest` (`:69`) reads them.
   - Its only caller is `studentViewOptedIn`, at `src/app/student/next/studentFrameSlot.js:53-56`, which decides once per page load per student.
   - That is reached only from the fold, at `src/app/student/studentShellViews.jsx:385`.
3. **The switch is `false` and pinned by a test.** First-load bytes were measured with it on (below).
4. **No preview deploy.**
5. **`vite.config.js`: unchanged by 1b.** The define is 1a's: the import at `:8` and `'globalThis.__NEW_STUDENT_VIEW__': JSON.stringify(NEW_STUDENT_VIEW),` at `:54`.
6. **One slice, 1b alone.** The shell tests rewritten:
   - `tests/platform/newStudentViewFold.test.mjs`: the folded return's new exact shape (with its one prop), and a new test for App.jsx's one statement.
   - `tests/platform/studentFrameSlot.test.mjs`: the chrome now imports its parts (`.jsx`) and its stylesheet, so the test loads it through Vite's SSR loader. Its assertions are unchanged.
   - No other test that reads the shell or App.jsx was changed. All 280 such files pass (below).
   - Not a shell test, but changed: `tests/platform/forcedColorsStylesheet.test.mjs` gains one line in `NOT_A_DRAWING`, its list of the `<svg>`s that are icons drawn in `currentColor`, for the frame's place icons (below).

## The off build, and the first load with the switch on

**Exact off builds:** `diff -r` reports them **IDENTICAL** (781 files each), built with `VITE_MATHMASTER_GIT_SHA=000000000000` and `VITE_MATHMASTER_BUILT_AT=2026-01-01T00:00:00.000Z` (`slice-patches/runner/exactbuild.sh`):
- the patch's own tree (`main` `e281c2f33` + SV-1a + SV-1b) against `main` `e281c2f33`;
- this branch at every 1b head against `main` `48dc73cc1` (before the merge) and `e281c2f33` (after it), including after ruling A.

**Nothing is added to the first load while the switch is off.**

**First-load bytes with the switch on** (flipped in a scratch copy of the patch's own tree `ad938ac7` only, and restored), exact gzip per path, against `main` `e281c2f33` (`slice-patches/runner/exactbytes.mjs`):

| Path | `main` `e281c2f33` | SV-1b, switch on | Change | Files |
| --- | --- | --- | --- | --- |
| `signIn` | 136,889 | 137,078 | +189 | 19 → 19 |
| `studentHome` | 707,116 | 708,462 | **+1,346** | 193 → 194 |
| `teacherHome` | 820,793 | 822,156 | **+1,363** | 232 → 233 |

The one added file on each path is `appUrl`: an existing module, which the build splits into its own chunk because the chrome shares it. No new module is on the first load; the chrome, its parts and its stylesheet are later files. `npm run budget:exact` is within baseline with the switch off and on. Re-measured after the whole run's fix (below): `signIn` and `teacherHome` moved by 2 and 12 bytes from the figures sent at 16:47 UTC (+191, +1,375), because the stylesheet's new hash renames the later files the first load lists; `studentHome` is unchanged.

## The pictures, with the switch on

In `slice-patches/pictures/SV-1b/`. Taken from the in-memory app harness (`tests/browser/teacherWorkflow`, the real App with fake Firebase) in a scratch copy with the switch on, at deviceScaleFactor 2. **Playwright 1.63.0 here; CI uses 1.55.0.** The script checked that no place name is split mid-word and that no page scrolls sideways; all twelve pages passed both.

| Picture | What it shows |
| --- | --- |
| `default-laptop.png`, `default-phone360.png`, `default-phone430.png` | a student at 1366×768, 360×740 and 430×932 |
| `inclusion-laptop.png`, `inclusion-phone360.png`, `inclusion-phone430.png` | an inclusion student (all six accommodations: large text and high contrast on the frame, no breadcrumb, points chip or count badges) |
| `scrolled-on-laptop.png`, `scrolled-on-phone360.png` beside `scrolled-today-laptop.png`, `scrolled-today-phone360.png` | **a scrolled page with the switch on matches today's:** today's identity bar is pinned at the top (top 0, the same 39px published offset), and the frame's top bar has scrolled away |
| `before-ruling-A-scrolled-laptop.png` | the problem ruling A fixed: the identity bar covering a sticky frame top bar |

The pictures showed one fault of mine, now fixed: the laptop rail split "Assignmen|ts". The rail is now 96px.

**Today's identity bar and global nav still draw under the frame in 1b.** That is ruling A; what replaces them is 1c's.

## Known switch-on fault: 1c's first item

`inclusion-phone360.png`: at the top of a phone page, a toast placed at the identity bar's published offset (39px from the top of the page) sits under the identity bar, because the frame's top bar pushes the identity bar down by its own height. Scrolled, the page is today's and the fault is gone. It is written into the switch's row: **not to be turned on for any student before slice 1c.**

## What ran, and the results

RUN RESULTS TO COME.

**Mutations, each applied, its test run and seen red, and the source restored:**

| Rule broken | Red test |
| --- | --- |
| the frame prop loses a key | fold test 2 (the folded return's shape) |
| the frame's routes built outside the fold | fold test 2 |
| App's statement gains an `else` | fold test 3 (App's one statement) |
| App's statement moved before the shell is made | fold test 3 |
| App reads `.routes` anywhere else | fold test 3 |
| V1: a folded trailing argument to `createStudentShellViews` | fold test 3 |
| App's statement not folded (`if (true)`) | fold test 3 |
| the chrome keeps the first routes it was drawn with | routes test 2 |
| the shell's routes shared across renders | routes test 1 |
| the chrome reads routes when there are none | routes test 3 |
| the frame's top bar made sticky again | styles test 5 |
| the account drawn again in the top bar | routes test 5 |
| Log Out without its question; a z-index of 1000; an unscoped selector (earlier in 1b) | parts and styles tests |

**Found and kept to its rule:** `singleClassGuard.test.mjs` keeps `classPeriod` to its list of files. The chrome named it, so the shell, which is on the list, handed the period over. The list is unchanged; after ruling A the frame no longer needs the period at all.

## NOT RUN LOCALLY

NOT-RUN LIST TO COME.
