# Delivery: slice 1b of the student view build (SV-1b)

Delivered 20 December 2026 to the integrator lead and the audit lane. Branch `claude/lane-student-view-build`. One slice: 1b alone, on top of 1a. **After this delivery the lane stops until 1b's audit, before 1c.**

**Not to be turned on for any student before slice 1c.** With the switch on, a toast placed at today's identity bar's published offset sits under that bar at the top of a phone page (below, "Known switch-on fault"). The switch's row says so.

## Re-cut on `main` `f3156b0b3` (21 December, the lead's 11:35 UTC instruction)

SV-1a is merged (#861), so 1b is re-cut on `main` `f3156b0b3927023562dc2a7988ade0728235befc` itself, with no change of behaviour. **This is the patch to take.** The sections below it describe the earlier cut, on `e281c2f33` plus SV-1a, with the results measured there.

| | |
| --- | --- |
| File | `slice-patches/SV-1b-on-f3156b0b3.patch` (`git format-patch --base=f3156b0b3927023562dc2a7988ade0728235befc`) |
| sha256 | `46a2c3777f26a964c95ba9f2efc12adf8b59195ca6cd871f6f4569c1b5ba2e35` |
| Applies on | `main` `f3156b0b3` |
| Tree after `git am` | `1ee16d2160b445534bf901eb6ad90b4d8329dfa8` (commit `69447211` in a scratch worktree) |
| Files | the same 33 |

**What the re-cut changed, exactly: three ledger records, and nothing else.**
- The old patch applies on `f3156b0b3` with no conflict, and its diff is the same line for line (the same `git patch-id`). Between `07e81fff` (the old base) and `f3156b0b3`, the only one of the 33 files that differs is `docs/plans/2026-12-11-what-changes-with-every-switch-off.md`: main gained one line, away from 1b's hunk.
- But the switch ledger keys each hunk against its merge base. With main holding 1a, 1b's hunks in three files are now measured from 1a, not from nothing, so the ledger re-keys them (9 hunks, 4 records gone). In `docs/plans/switch-ledger/src/app/student/next/StudentFrameChrome.js.json`, `studentFrameSlot.js.json` and `studentShellViews.jsx.json`, each new record is box (b), with the gone record's reason, now saying "on main's 1a". With the old records, the ledger on `main` plus the patch would not have exited 0.
- `git diff` of the old patch on `f3156b0b3` against this re-cut: those 3 files, 9 lines in, 4 out. **No line of `src/`, `tests/`, `.github/`, `scripts/`, `vite.config.js` or `package.json` differs.**
- The lane's branch has `main` `f3156b0b3` merged in (`2a87ee3a`, with `-m`). Its ten add/add conflicts were all in 1b's own files, each resolved to main plus the patch. The merged branch is the patch's tree plus the lane's own documents, and no other file differs.

**The gate, on the patch's own tree (`main` `f3156b0b3` + this patch):**
- `npm run ledger:switches` against `origin/main`: **exit 0**, "Every hunk has a box, none is unexplained" (on the patch tree and on the branch).
- `npm run lint`: exit 0. No warning is on a line of 1b's; `src/App.jsx`'s six warnings are main's own, also six on `f3156b0b3`.
- `npm run test:platform`: **21,690 pass, 0 fail** (exit 0).
- `npm run build`: exit 0 (4 s). `npm run build:firebase`: exit 0 (4 s).
- **Off build against `f3156b0b3`'s own exact build: `diff -r` IDENTICAL, 782 files**, the manifest included (`VITE_MATHMASTER_GIT_SHA=000000000000`, `VITE_MATHMASTER_BUILT_AT=2026-01-01T00:00:00.000Z`, `slice-patches/runner/exactbuild.sh`). Nothing is added to the first load with the switch off.
- **First-load bytes with the switch on** (flipped in a scratch copy only), exact gzip against `f3156b0b3`'s own build:

| Path | `main` `f3156b0b3` | SV-1b, switch on | Change | Files |
| --- | --- | --- | --- | --- |
| `signIn` | 136,886 | 137,061 | +175 | 19 → 19 |
| `studentHome` | 707,546 | 708,714 | **+1,168** | 193 → 193 |
| `teacherHome` | 821,250 | 822,418 | **+1,168** | 232 → 232 |

  Sign-in's +175 is the stated cost: 173 bytes in `clientDiagnostics.js` (1a's `import()`, kept by the lead's ruling), and +2 in the entry from the renamed later files it lists. `npm run budget:exact` with the switch on is within baseline: `signIn` 133.8 KB in 19 files, `studentHome` 692.1 KB in 193, `teacherHome` 803.1 KB in 232.
- **The browser step**, `node tests/browser/newStudentViewBarText.mjs` on the patch tree (it starts its own harness with the switch forced on): **exit 0, all 12 cases**, the same figures as before. 58 s, with `test:platform` running beside it. **Playwright 1.63.0 here; CI uses 1.55.0.**

## The patch

| | |
| --- | --- |
| File | `slice-patches/SV-1b-on-SV-1a-e281c2f33.patch` (`git format-patch --base=07e81fff`) |
| sha256 | `d537e49e01f40fc574c1867872d881c8314029f8da545fdee61b8da17aa44205` (re-cut after the builder audit's TAKE on C1, with C1 and its CI step; before them it was `70fae28d…2adf5d`, and `75919440…` with C1 alone) |
| Applies on | `main` `e281c2f33` (#849) with SV-1a applied (`git am slice-patches/SV-1a-on-48dc73cc1.patch`): commit `07e81fff`, tree `346528ad01d5aef702965842cfd334e0a65cf9c2`, the tree 1a's delivery names |
| Tree after `git am` | `6e8f6374bccf5c62b18e175f7f9a2060a99c1af6` (commit `789a388b` in the cut's worktree; checked by `git am` on `07e81fff` in a fresh worktree). It was `1fe90d3a…` before C1 and `b085a8f2…` with C1 alone |
| Files | 33: the 29 before, C1's browser check and its harness config, and the CI step's workflow and `scripts/lib/ciAreas.mjs`. Each is byte-identical to this branch at `578c7e6a`. `npm run test:platform` on the tree after `git am`: 21,605 pass, 0 fail (every `src/` file, `vite.config.js`, `package.json`, `functions/` and `scripts/` match the branch). They are listed below |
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
- Tests: `tests/browser/newStudentViewBarText.mjs` with `tests/browser/teacherWorkflow/newStudentView.vite.config.mjs` (C1, below); `newStudentViewFold.test.mjs` (rewritten), `studentFrameSlot.test.mjs` (loads the chrome through Vite), `newStudentViewFrameModels.test.mjs`, `newStudentViewFrameParts.test.mjs`, `newStudentViewFrameStyles.test.mjs`, `newStudentViewFrameRoutes.test.mjs`; and one entry in `forcedColorsStylesheet.test.mjs`'s list of icons (below, "Found by the whole run").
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
- the patch's own tree (`main` `e281c2f33` + SV-1a + SV-1b, tree `1fe90d3a`) against `main` `e281c2f33` (built from a worktree whose `node_modules` is a link, so the manifest names `node_modules` by its longer path; with that path written short, the manifest is the same, and every other file is identical);
- this branch at every 1b head against `main` `48dc73cc1` (before the merge) and `e281c2f33` (after it), including after ruling A.

**Nothing is added to the first load while the switch is off.**

**First-load bytes with the switch on** (flipped in a scratch copy of the patch's own tree `ad938ac7` only, and restored), exact gzip per path, against `main` `e281c2f33` (`slice-patches/runner/exactbytes.mjs`):

| Path | `main` `e281c2f33` | SV-1b, switch on | Change | Files |
| --- | --- | --- | --- | --- |
| `signIn` | 136,889 | 137,061 | +172 | 19 → 19 |
| `studentHome` | 707,116 | 708,311 | **+1,195** | 193 → 193 |
| `teacherHome` | 820,793 | 822,003 | **+1,210** | 232 → 232 |

Measured after C1, on the patch's own source (a scratch copy with the switch flipped, then restored). Before C1 they were +174, +1,190 and +1,212; C1 changes only the chrome and its stylesheet, both later files, so the first load moves only by the names of those files in the entry. **No path gains a file.** No new module is on the first load; the chrome, its parts and its stylesheet are later files. `npm run budget:exact` is within baseline with the switch off and on. **Stated cost, for the owner before the switch is ever turned on: with the switch on, sign-in's first load is 173 gzip bytes larger, because 1a's boundary fetches `clientDiagnostics.js` by `import()` so that a chrome which fails to download is still recorded on the device, and that forces the build to add the module's namespace object to its file, which sign-in already loads.** Sign-in's total is +172: the 173 bytes in `clientDiagnostics.js`, and −1 in the entry, `index.js`, from the renamed later files it lists. The figures sent at 16:47 UTC (+191, +1,346, +1,375, with `appUrl` as one extra file) are superseded.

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

## Found by the whole run, and by the lead's two questions (19:00 UTC)

**1. Two faults in 1b's own files, found by the whole run's `test:platform`** (21,600 pass, 2 fail, at `9e8bb31c`; log `slice-patches/runs/wt-SV-1b-849/npm_run_test_platform.first-2-fail.log`). Both are fixed (`2e7ae748`):
- `pxFontSizeRatchet.test.mjs`: the count badge's line height was `18px`. Rewritten by the test's own codemod (`scripts/codemods/px-to-rem.mjs`) to `calc(18 * var(--mm-px))`, and the badge's fixed `height: 18px` made a `min-height`, so it grows with its text.
- `forcedColorsStylesheet.test.mjs`: the frame's icons were not accounted for (below).

**2. The exemption added to a guard test.** `tests/platform/forcedColorsStylesheet.test.mjs` gains one entry in `NOT_A_DRAWING`, its list of the `<svg>`s that are icons, not drawings:
`['src/app/student/next/StudentFrameParts.jsx', 'className="sv-icon"', 'the new student view's place icons, in currentColor, aria-hidden beside each place's name']`.
- **What it exempts, exactly:** an opening `<svg>` tag in `StudentFrameParts.jsx` that contains `className="sv-icon"`. There is one: `StudentFrameIcon` (`StudentFrameParts.jsx:42`), `fill="none" stroke="currentColor" aria-hidden="true" focusable="false"`. It draws seven paths: the six places' icons (home, assignments, grades, mathPath, rewards, secureExams) and `up`. The CSS selector is `.sv-icon`. No other file and no other `<svg>` is covered; the test's own second check fails if the tag goes away.
- **The forced-colours check, and the fault it found.** Chromium with `forcedColors: 'active'`, dark and light themes, laptop 1366×768 and phone 360×740, the real App in the in-memory harness, switch on (`slice-patches/pictures/SV-1b/forced-colours/forced1b.cjs`, `forcedup3.cjs`; numbers in `report.json`). **Playwright 1.63.0 here; CI uses 1.55.0.** For each icon it reads the computed stroke, the colour behind it and their contrast, and counts the inked pixels in the icon's box.
  - **Before the fix, the current place's icon was nearly invisible:** 1.53:1 in the dark theme (white on cyan Highlight) and 1.1:1 in the light theme (black on navy). See `before-fix-forced-dark-rail.png` and `before-fix-forced-light-rail.png`. The cause was the frame's own rule `@media (forced-colors: active) { .sv-icon { color: CanvasText; } }`. `src/theme/forcedColors.css:65-82` paints a current place Highlight, with HighlightText words, and deliberately lets an `<svg>` inside inherit; the frame's rule pinned the icon to CanvasText instead.
  - **Fixed in the icons, not the list:** the rule is gone (`studentNext.css:46`), so each icon takes its words' forced colour. After the fix, every icon is at 13.76:1 to 21:1:
    - the current place: 13.76:1 dark (black on cyan), 19.04:1 light (white on navy);
    - the other places: 19.56:1 dark (yellow LinkText on black), 13.99:1 light (blue LinkText on white);
    - Up, on an assignment result opened from Grades: 21:1 (white on black, black on white).
    - Pictures: `forced-{dark,light}-{laptop,phone360}.png` and `forced-{dark,light}-up-laptop.png`.
  - A new test holds it: `newStudentViewFrameStyles.test.mjs` test 6, "an icon has no colour of its own". No rule for `.sv-icon` may set `color`, `stroke`, `fill` or `forced-color-adjust`. It was broken once by putting the old rule back, and went red.
- **For the audit:** please attack this entry first.

**3. Sign-in's +189 bytes with the switch on.** Measured file by file on exact builds against `main` `e281c2f33`. No chrome code is on the sign-in page; the growth had two causes:
- **+16, now gone:** the chrome's parts imported `studentPathFor` from `src/app/routes/appUrl.js`. So the build split `appUrl` out of the StudentGlobalNav chunk into a file of its own and named it in the entry's preload list, on every page. That was also studentHome's and teacherHome's one extra file. **Fixed** (`545d8dda`): the shell's fold hands the chrome the same `studentPathFor` that today's StudentGlobalNav uses, as `frame.pathFor`, and the frame's own files import nothing from `appUrl`. A new test holds it: `newStudentViewFrameModels.test.mjs` test 14, broken once, red.
- **+173, kept, the lead's ruling:** 1a's boundary fetches `clientDiagnostics.js` by `import()` (`studentFrameSlot.js:76`, the N1 path). That module is already on sign-in's first load, so the build has to make its namespace object (nine exports) in its file. A tried alternative brings sign-in to zero: the boundary would `import()` a two-line module that calls `recordClientDiagnostic`. Then sign-in's code is main's byte for byte, and only the names of later files differ (136,888 against 136,889). But a chrome that fails to download (offline, or a tab that outlived a deploy) would then usually not be recorded on the device, because the small module would not download either. 1a's TAKE and the switch row promise that record. **The lead ruled (19:04 and 19:12 UTC): (a) is not taken.** 1a's record of a chrome that fails to download is kept, and the 173 bytes are a stated cost (below, beside the table).

## The builder audit's change C1, and the integrator's ruling (20 December)

**The fault, found by the builder audit with the switch on:** the phone's bottom bar was a fixed 64px (`--sv-bar: 64px`; `.sv-bar { height: … }`), while its icons and labels grow with the browser's text size. From 125% on 360 and 430 wide phones the places left the bar. At 200% on a 360 phone the labels overlapped and "My Path" fell off the screen. The page's bottom padding was the same fixed 64px, so the page's last lines were under the bar. The integrator ruled: fix it in 1b.

**The fix** (the chrome and its stylesheet, both reached only with the switch on):
- `studentNext.css`: the bar has a minimum height, not a height (`min-height: calc(var(--sv-bar) + env(safe-area-inset-bottom))`), and wraps (`flex-wrap: wrap`). A place in the bar is never narrower than its label (`min-width: max-content`), so the places go onto a second row rather than overlap, cut or split a word. At 100% nothing changes: the bar is 64px and the four places are in one row, as in the earlier pictures.
- `StudentFrameChrome.js`: while it draws the bar, the chrome measures it (a `ResizeObserver`) and writes its height as `--sv-bar-height` on the page. The page's bottom padding and its scroll padding read it, so nothing of the page is under the bar at any size.

**Measured in Chromium** (Playwright 1.63.0 here; CI uses 1.55.0), the real app in the in-memory harness with the switch on, at the browser text size set as the large-text checks set it (`Page.setFontSizes`). Every case passes: every place is on the screen and inside the bar, no label is cut or overlaps another, the bottom padding is at least the bar's height, and the page does not scroll sideways.

| Student | Phone | 100% | 125% | 150% | 200% |
| --- | --- | --- | --- | --- | --- |
| no accommodation | 360 × 740 | bar 64.0 px, padding 64 | 67.0, 67 | 72.8, 73 | 167.8, 168 (two rows) |
| no accommodation | 430 × 932 | 64.0, 64 | 67.0, 67 | 72.8, 73 | 84.4, 85 |
| large-text accommodation | 360 × 740 | | | 144.6, 145 (two rows) | 167.8, 168 (two rows) |
| large-text accommodation | 430 × 932 | | | 72.8, 73 | 167.8, 168 (two rows) |

The same figures with CI's fonts (`FONTCONFIG_FILE=tests/browser/support/ciFonts.conf`). Pictures, at deviceScaleFactor 2: `slice-patches/pictures/SV-1b/large-text/bar-{default,large-text}-phone{360,430}-{100,125,150,200}.png`.

**Held by:**
- `tests/browser/newStudentViewBarText.mjs`: the measurement above, at 100, 125, 150 and 200 percent on both widths, and for the large-text accommodation at 150 and 200 percent. It runs on `tests/browser/teacherWorkflow/newStudentView.vite.config.mjs`, the harness with the switch defined on; the app's own switch stays false. Broken twice, red each time:
  - the old fixed 64px bar put back: 10 of 12 cases fail (only the 100% cases pass);
  - the chrome not writing the bar's height: every case above 100% fails on the bottom padding.
- `tests/platform/newStudentViewFrameStyles.test.mjs` test 7, in the platform suite. No bar rule sets a height or a maximum height, the bar wraps, a place in it has `min-width: max-content`, the page's bottom padding reads `--sv-bar-height`, and the chrome writes that name from the bar's measured height. Broken once (the old stylesheet put back): red.
- **In CI:** the check is the last step of `student-runtime-browser-gates` / `pass3-student-screens-2`, the job that runs the student screens (the lead's instruction, 20 December). It is "The new student view's phone bar at 100 to 200 percent text (the build switch forced on for this test only)": `if: ${{ !cancelled() }}`, `PLAYWRIGHT_MODULE: playwright`, `run: node tests/browser/newStudentViewBarText.mjs`.
  - No new job, no new check name, and no other step or timeout is changed.
  - The check starts its own harness (`tests/browser/teacherWorkflow/newStudentView.vite.config.mjs`, port 5289) with the switch forced on for this test only, as `secureResults.mjs` starts its own. It stops the harness at the end and on a signal.
  - **It adds 34 seconds on my machine**, cold cache (33 warm). The job's timeout is 35 minutes; locally the job ran 1,078 s before the step. A first timing ran for 11 minutes: the check had passed all its cases, but did not exit, because the server it started kept it alive. It now exits when done, and its server stops at the end and on a signal (both checked).
  - `scripts/lib/ciAreas.mjs` (the lead's leave) gains the check and its harness config under `'student-runtime-browser-gates'`, so a pull request that changes either runs the job. `tests/platform/ciDriversInTheirArea.test.mjs` requires that; the 44 platform test files that read the workflows pass (436 tests).
  - The whole job with the step, run locally (`node scripts/run-ci-plan-locally.mjs --base e281c2f33 --only student-runtime-browser-gates/pass3-student-screens-2`; Playwright 1.63 here, 1.55 in CI): **1 job run passed, 0 failed**, all 21 steps, step 21 being the new check with its 12 cases. 1,107 s, against 1,078 s for the same job in the whole run before the step.
  - In the patch: the step, the two `ciAreas.mjs` lines and the check's exit fix are in the one re-cut made after the builder audit's TAKE on C1, as the lead asked.

**Constraints, checked after C1:**
- The off build of the patch's tree `b085a8f2` against `main` `e281c2f33`, by `diff -r`: every asset is identical, in the same 781 files; the manifest is the same once its `node_modules` paths (the linked `node_modules` of the cut's worktree) are written short. The branch's own off build is identical by `diff -r` outright (781 files).
- Nothing is added to the first load with the switch off.
- The switch-on bytes are restated above: +172, +1,195, +1,210, with no file added. `npm run budget:exact` is within baseline with the switch off and on.
- The ledger is clean. The two re-keyed records (the chrome, the stylesheet) stay in box (b), and the lane's notes say why.
- `npm run test:platform` on this source: 21,605 pass, 0 fail.
- `npm run lint` is clean on the changed files. The frame's tests and the platform tests that scan browser drivers and harness configs pass: `harnessSchoolClock` made the new driver use the school clock, as every harness driver must.

## What ran before C1, and the results

**Not re-run after C1.** The whole run below ran before C1. C1 changes only the chrome, its stylesheet and tests, and with the switch off neither file is in the build (the off build is identical by `diff -r`, above). The switch is off in every CI job, so none of the 25 jobs draws the frame. After C1, the frame's tests, the platform tests named in C1's section, lint, the ledger, `budget:exact` and the exact builds were run again.

The whole run is `slice-patches/runner/wholerun.sh` with `BASE=e281c2f33`, in a scratch worktree of `main` `e281c2f33` + SV-1a + SV-1b (`wt-SV-1b-849`). Its record is `slice-patches/runs/wt-SV-1b-849/summary.txt` (start 16:52 UTC, end 22:28 UTC). **Browser results are on Playwright 1.63.0 here; CI uses 1.55.0** (`.github/actions/setup/action.yml:76`).

**Which source each part ran on.** The run began at `9e8bb31c`. It was moved twice onto the fixes, and each time the off build was checked identical to `main` `e281c2f33` by `diff -r`, 781 files:
- `test:rules`, both builds, the six emulator journeys under the runner and the first six browser gates ran at `9e8bb31c`. The source the patch carries differs from it only in the fixes above: the frame's stylesheet, its parts, its chrome, the fold's frame prop and its import, and tests. All of that is reached only with the switch on. The switch is off in every job.
- Everything from the final `test:platform` on ran at `e81f0956`, tree `530e027a`: the branch's source at `1c6d6e4d`, the same files the patch carries.

**Commands:**
- `npm run test:platform` on the final source: 21,603 pass, 1 fail (1947 s). **The one failure is the run's, not the code's.** `deploymentVouches.test.mjs:291`, "a checkout as built here has nothing else ignored", found `tests/browser/emulator/firebase-debug.log` and `firestore-debug.log`. The emulator journeys wrote both at 17:28 in the run's worktree. With the two logs removed, `node --test tests/platform/deploymentVouches.test.mjs` gives 13 pass, 0 fail. That makes 21,604 pass, 0 fail on the code (`runs/wt-SV-1b-849/test-platform-ignored-logs-failure.txt`). The 280 test files that read the shell or App.jsx are inside it.
- `npm run test:rules`: exit 0 (214 s). `npm run build`: exit 0 (3 s). `npm run build:firebase`: exit 0 (4 s).
- `npm run lint`: exit 0. `npm run ledger:switches`: clean, every 1b record in box (b).
- `npm run budget:exact`: within baseline with the switch off and on (bytes above).
- The doc tests (`node --test` on every `tests/platform` file that reads `docs/plans` or `docs/handoffs`): 0 fail.

**The 25 jobs**, each run with `node scripts/run-ci-plan-locally.mjs --base e281c2f33 --only <job>`:

| Job | Result |
| --- | --- |
| `student-runtime-browser-gates/student-runtime` | exit 0 (752 s) |
| `student-runtime-browser-gates/student-runtime-2` | exit 0 (1088 s) |
| `student-runtime-browser-gates/student-runtime-3` | exit 0 (499 s) |
| `student-runtime-browser-gates/student-runtime-4` | exit 0 (581 s) |
| `student-runtime-browser-gates/pass3-student-screens` | exit 0 (460 s) |
| `student-runtime-browser-gates/pass3-student-screens-2` | exit 0 (1078 s) |
| `student-runtime-browser-gates/pass3-secure-screens` | **exit 1, and main fails the same way** (see below) |
| `student-runtime-browser-gates/radical-step-algebra` | exit 0 (906 s), all 3 shards |
| `student-runtime-browser-gates/radical-workshop` | exit 0 (90 s) |
| `student-runtime-browser-gates/response-formats` | exit 0 (206 s) |
| `student-pass3-emulator-journeys/pass3-systems-rush-screens` | exit 0 (40 s) |
| `student-pass3-emulator-journeys/pass3-test-cycle-rich-tools` | refused by the local guard; run directly: exit 0 (216 s) |
| `student-pass3-emulator-journeys/pass3-test-cycle-lifecycle` | refused by the local guard; run directly: exit 0 (94 s) |
| `student-pass3-emulator-journeys/pass3-live-challenge-shell` | refused by the local guard; run directly: exit 0 (570 s) |
| `student-pass3-emulator-journeys/pass3-graph-feature-rush` | refused by the local guard; run directly: **exit 1, and main fails the same way** (see below) |
| `student-pass3-emulator-journeys/pass3-graph-the-line` | refused by the local guard; run directly: exit 0 (299 s) |
| `student-teacher-journeys/student` | exit 0 (697 s) |
| `student-teacher-journeys/student-teaching` | exit 0 (905 s) |
| `student-teacher-journeys/student-replays` | exit 0 (446 s) |
| `student-teacher-journeys/student-representations` | exit 0 (544 s); its first try was cut off when the run hit its time limit (`.killed.log` in the scratch run) |
| `student-teacher-journeys/student-grade-journeys` | exit 0 (466 s) |
| `student-teacher-journeys/pass3-student-journeys` | exit 0 (978 s) |
| `student-teacher-journeys/submit-and-finish` | exit 0 (87 s) |
| `student-teacher-journeys/restored-draft-focus` | exit 0 (198 s) |
| `student-teacher-journeys/teacher` (the teacher shell) | exit 0 (818 s) |

**Refused by the local guard**, as in 1a: the local runner's `scripts/lib/operatorLoadGuard.mjs` refuses `tests/integration/support/emulatorTransactions.mjs:80`, which loads `@google-cloud/firestore`. GitHub has no such guard. Each refused step was run directly, as `.github/workflows/student-pass3-emulator-journeys.yml` writes it: `PLAYWRIGHT_MODULE=playwright node tests/browser/<script>.mjs`.

**The two failures are main's, the same as in 1a:**
- **`pass3-secure-screens`:** step 4 (`node tests/browser/secureExamNavigation.mjs`) gives 562 pass, 2 fail. Both failures are "chromebook/phone backtrackJourney ran to the end — `page.setViewportSize: Protocol error (Browser.setWindowBounds): To resize minimized/maximized/fullscreen window, restore it to normal state first.`" (`runs/wt-SV-1b-849/pass3-secure-screens-failures.txt`). Main `48dc73cc1` fails the same 2 checks with the same error (`runs/wt-SV-1a-848/main-48dc73cc1-secureExamNavigation.txt`). It is likely Playwright 1.63's browser.
- **`pass3-graph-feature-rush`:** scenario `inequality-phones` on `phone360`: "no prompt of one line and one of two came". All 9 prompts came as one line, with the frame `[314.2,336,160]` (`runs/wt-SV-1b-849/graphFeatureRush-failures.txt`). Main gives the same finding with the same frames (`runs/wt-SV-1a-848/main-48dc73cc1-graphFeatureRush.txt`).

**Extra evidence, run directly:** the 16 district steps the local guard refuses all exit 0: `test:path-release`, `identity-repair`, `account-merge`, `district-export-purge`, `district-messaging-switches`, `district-backfill`, `district-settings-copy`, `district-backfill-undo`, `district-settings-read`, `district-readiness`, `unverified-teacher-sign-ins`, `student-purge`, `two-district-rehearsal`, `district-jobs`, `record-district` and `district-records`, each `:emulator`.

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

`scripts/lib/ciAreas.mjs` plans **66 jobs** (91 job runs, counting each matrix entry) for this patch on `e281c2f33`, because any `src/**` file selects every browser workflow (`node scripts/run-ci-plan-locally.mjs --base e281c2f33 --list`). 25 were run (above), `radical-step-algebra` with its 3 shards. **These 41 jobs were NOT RUN LOCALLY. They run on GitHub when the integrator opens the pull request.** None of them is counted as passed. The list is also in `runs/wt-SV-1b-849/not-run-locally.txt`.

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
- `work-view-browser-matrix/work-view-matrix`
- `work-view-browser-matrix/work-view-opener-cover`
- `work-view-stage-4-certification/certify`

Among them are `theme-certification/forced-colours` and the accessibility jobs. Those run with the switch off, so they do not draw the frame; the forced-colours check above, with the switch on, is extra to them, not in place of them.
