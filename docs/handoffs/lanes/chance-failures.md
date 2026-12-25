# Lane chance-failures: tests that fail by chance

Lane of the lanes lead. Branch `claude/lane-chance-failures`. Audit: audit two. Newest entry on top. Times are UTC, read from the clock.

## Deliveries

**THE BASE NOW: the head of #1013, `3ddc815015ae15e78e2d525cc786ba8148faa0cb`** (tree `5093e2820604`), as the lanes lead asked at 18:26. All four patches apply there byte for byte, so each sha256 below stands. Trees after, each alone: D1 `c8506e18736f`, D2 `d9a63ff63bdc`, D3 `e540428f893d`, D4 `592e62917f83`. All four together: `6597c9ea22bc4455321ed2c6749f405f1976f40a`. On the four together: `npm run lint` and `npm run ledger:switches`, exit 0.

**Still running on that tree:** the near platform and tools tests, and CI's jobs `district-id`, `pass3-student-screens-2`, `private-controls` and `polish-screens`. Not READY until they are in and audit two has read each patch.

Before that, on main `6542e086487e` with all four in (tree `eec57e25be84`): 3,567 near tests pass, 0 fail; lint and ledger 0. The base, tree and browser proof named in each entry below are those it was cut and tried on.

### D4, 25 December 2026, 18:10: a practice "Check" press that missed the button is made again (tests only)

- **Patch:** `slice-patches/practice-check-press-that-missed-is-made-again.patch`, sha256 `0a33402f8d966c891d2e9ddebbb9fe4549ebb5942b116a52a99bfd05d3138f02`. Base: main `6542e086487e132ddb910dacb32ac95466f08306`. Tree after: `4e4e69f6a5aa68ff1eff451362d8267e7dbea1f0`.
- **Files:** `tests/browser/support/pressThatLands.mjs` (new), `tests/browser/afterLastMiss.mjs`, `tests/platform/pressThatLands.test.mjs` (new).
- **The failure:** `afterLastMiss.mjs`, "phone factorings: wrong answers are marked ✗", with nothing between the commas.
- **Why:** not the 400 ms wait. The marks come 4 to 150 ms after a press that lands, even with the CPU slowed 16 times. The page had moved between the mouse going down and coming up, so the button heard nothing and no mark ever came.
- **How often:** 1 of 100 mouse presses here, most of them with the CPU slowed. 0 of 115 on main's CI.
- **The cure:** the driver asks the button whether it heard the press, and presses again only if it did not, three times at most. A press the button heard is never repeated. The checks of the marks are unchanged.
- **Proof in a real browser** (whole driver, on main `bbd2fce5a`, through the rig):

| Run | Exit | Checks |
|---|---|---|
| With the patch, as it is | 0 | 328 ok |
| With the patch, the page made to move under the first press | 0 | 328 ok, 14 misses caught |
| Main's plain press, the page made to move | 1 | 16 red |
| With the patch, the button hears and marks nothing (planted fault) | 1 | red; one press missed by itself in this run and was caught |

- **For the product, not a claim:** a tap on a phone is lost the same way if the page moves within the few milliseconds of the tap. Seen only on this test page and only when forced, so nothing is proposed.
- **Audit two:** not read yet. **Owner:** Q288.

### D3, 25 December 2026, 18:10: the TEAMS "Unlink" journey waits for focus to settle (tests only)

- **Patch:** `slice-patches/teams-unlink-journey-waits-for-focus-to-settle.patch`, sha256 `ab985cbd55e3320d8c574831e1424906efe5cabc1f705fe92f09f560f3987541`. Base: main `6542e086487e132ddb910dacb32ac95466f08306`. Tree after: `0e209e63673191756f87a71b5c7374404c2f8879`.
- **File:** `tests/browser/teacherWorkflow/teamsRemovalJourneys.mjs`, one step.
- **The failure:** job `district-id`, phone, step T1: 30 s waiting for "Unlink". Red twice on pull requests on 24 December, 0 of 115 on main.
- **Why:** when a question closes, the app gives focus back to "Save sections" twice: at once, and again on the next frame. The test empties the box as "select all, then Delete". When the second return falls between the two, Delete goes to the button, the box keeps its section, and Save links it again, so the question never comes. CI's own text shows it: "Linked to TEAMS 15001/01."
- **The cure:** the test lets two frames pass first, so the app's frame has come. No check or limit is changed.
- **Proof:** with that moment forced, main is red 4 of 4 with CI's exact words, and the patch is green 4 of 4. The whole journey with the patch, laptop and phone: green 2 of 2. Two planted faults, each red: an emptied box that unlinks without asking, and a "yes" that does not unlink. My first repair waited for the first return only; the same trial was red 4 of 4, so it was thrown away.
- **Audit two:** not read yet. **Owner:** Q288.

### D2, 25 December 2026, 16:59: a private-controls page that never opens says what it showed (tests only)

- **Patch:** `slice-patches/private-controls-says-what-a-page-that-never-opened-showed.patch`, sha256 `566ca184d98d9dd68473d8e20934309de7131f63a67a9c6ca6433bd832f3d4ce`. Base: main `bbd2fce5a9fd5a16d15ecfcb3fb7b024e7cf42f9`. Tree after: `db7450367d0531ce25a39070d42029790ab79e03`.
- **Files:** `tests/browser/teacherWorkflow/openingWatch.mjs` (new), `tests/browser/teacherWorkflow/privateControlsJourneys.mjs`, `tests/platform/openingWatch.test.mjs` (new). No product file, no workflow.
- **THIS DOES NOT FIND THE CAUSE.** The failure of 24 December (`P2 retired 820`, 120 s without "Log Out") did not come back here: 240 openings with that journey's own settings and one whole run of the job, none stuck. It is one red in 115 runs of main. The run kept nothing but the timeout, so it cannot be told whether a sign-in hung, which a student could meet, or the test's own server never sent a file.
- **What it does:** when the page does not open, the failure's line also says the words on the screen, how far the app's own start got (`mm:startup-stages`), and which files failed, were refused or never came. The waits and their limits are the same. Nothing is tried again and nothing is forgiven.
- **Proof in a real browser** (scratch copy, one journey, through the rig): `App.jsx` cut off, red, and the line names it as failed; `App.jsx` never answered, red, and the line names it as never answered; nothing lost, green, 19 checks.
- **What ran:** its five tests; five breaks planted, each red; the platform and tools tests that name the teacher harness, 861 pass, 0 fail; `npm run lint`; `npm run ledger:switches`. **Not run:** the whole private-controls job with the patch, and the full platform suite.
- **Audit two:** not read yet. **Owner:** Q288, as D1.

### D1, 25 December 2026, 16:13: the nightly grader fuzz asks the screen's own rule (tests only)

- **Patch:** `slice-patches/grader-fuzz-screen-applies-the-answer-form.patch`, sha256 `6f25abf7efdec35ac83a17e0c1f40529dd3606b0008d52ce96327747ba73da01`. Base: main `bbd2fce5a9fd5a16d15ecfcb3fb7b024e7cf42f9`. Tree after: `94d861762ab728ca9b85f55817bd6efc49dc6ae6`.
- **Files:** `scripts/lib/graderFuzz/targets/typedFields.mjs` and `tests/platform/graderFuzzParity.test.mjs`. No grader, no product file, no workflow. The lanes lead said yes to the two files at 15:49.
- **What was wrong:** the tool, not the marking. A box can ask for a form (a fraction; a complex number in standard form). The real screen loads that rule and applies it (`withAnswerFormsApplied`, `src/platform/interaction/useAnswerFormRules.js`), as the server does. The tool's copy of the screen left it out, so it called "0.3" right on the screen for a fraction box and reported that the server disagreed. The tool now calls the screen's own function; nothing is copied or loosened, and no finding is listed as known.
- **How often:** 4 of the last 10 scheduled runs were red. Those of 22, 23 and 24 December are this. It comes on nights whose seed draws such an entry.
- **19 December's finding was another fault:** an entry ending in a lone backslash was called finished or unfinished depending on the spaces round it. #848 mended it on main on 20 December, and it no longer reproduces.
- **Proof:**
  - The five findings, replayed on main: 5 of 5 red. With the patch: 0.
  - The four failing nights run whole with the patch, at the nightly's settings (seeds 2026-12-19, -22, -23 and -24, about 145,000 cases each): 0 new findings each, exit 0.
  - The new test without the tool's fix: red.
  - Real disagreements planted in a scratch copy, never pushed. The server without the form rule: the new test red, and all five replays report it. The screen without the rule: the new test red.
- **What ran:** the platform and tools tests that name the fuzz tool, 60 pass, 0 fail; `npm run lint`; `npm run ledger:switches`. **Not run:** browser jobs (no file a browser loads is changed) and the full platform suite.
- **Audit two:** not read yet. **Owner:** falls under his standing yes for audited tests-only repairs (Q288).

## The table: every test seen to fail by chance

"CI on main" counts every finished run of `ci.yml` for a push to `main` from 15 to 25 December 2026 (115 runs: 109 green, 6 red). A job that ran again after a red is counted once as red. "Here" is this lane's own runs on `main` `bbd2fce5a9fd` alone, through the shared rig `308fa23a5`.

| Test | CI on main | Here | Why | State |
|---|---|---|---|---|
| Grader Fuzz Nightly | 4 of the last 10 scheduled runs (16 to 24 December) | the five findings of 22 to 24 December: red 5 of 5 when replayed | The tool's copy of the student screen left out the rule for a box that asks for a form (a fraction, a complex number in standard form). Real screens hold such an entry back and mark it as the server does. Not a grading fault. It is red on nights whose seed draws such an entry | Delivered (D1), waits for audit two |
| `teamsRemovalJourneys.mjs`, phone, step T1 | 0 of 115 (red twice on pull requests, 24 December) | red 4 of 4 when the moment is forced | The app gives focus back twice after a question closes; the second time took the test's Delete key | D3 |
| `privateControlsJourneys.mjs`, `P2 retired 820` ("the teacher walk that timed out after 828 checks" is this same run) | 1 of 115 (24 December) | 0 of 240 openings; the whole job green 2 of 2 | Not found. The page never showed "Log Out" in 120 s on its first opening, and the test kept nothing that says what it showed | D2 makes the next one readable; the cause stays open |
| `newStudentViewSecureTest.mjs`, "as many integrity events as today" | 0 of 115 | 0 of 48 pairs, half with the CPU slowed 6 times; whole job green 2 of 2 | Not found: no event on either side in 96 plays | Not reproduced |
| `workViewCertification.mjs`, android-landscape, `dataModelingLab` | 1 of 115 (23 December) | 0 of 24 | Not shown. The check looks once, 180 ms after turning the screen back, so I tried slow machines: main 0 of 25 red, the CPU slowed up to 20 times | A sharper trial is queued |
| `afterLastMiss.mjs`, `phone factorings: wrong answers are marked ✗` | 0 of 115 (seen once by the rig's lane) | 1 of 100 presses with the CPU slowed | The page moved during the press, so the button never heard it | D4 |
| `graphFeatureRushGame.mjs`, "Finish & Show Final Standings did not finish the game" | 1 of 115 (18 December) | 0 of 20 presses, the CPU slowed up to 20 times | Not found. That run's report shows the server never got the command, so the press did nothing. It may be a missed press, as in D4: not shown | Open |
| `secureExamNavigation.mjs`, "the record keeps the points beside the answers" | 0 of 115 | | The answer box took the cursor while the test typed | Mended on main by #961 |
| `testCycleLifecycleQa.mjs`, "Try a fresh question" | 1 of 115 (24 December) | green 2 of 2 | The page takes the button away by itself | Mended on main by #1000 |
| "Graph the Line at class scale" | 1 of 115, and 6 pull request runs | | | Held by #953, open |
| Every question renders; keyboard sweep | keyboard sweep 1 of 115 | | | Held by #953, open |
| `afterLastMiss.mjs`, a formula not typeset | 3 of 115, none since 19 December | | | Mended on main on 19 December |
| `pathAnswerHistory`, `callableIsolation` (made-up ids with no digit) | 1 of 115, none since 20 December | | | Mended on main |
| Graphing calculator, `y≥` typed without its `y` | 2 of 115, none since 17 December | | | Mended on main on 17 December |

## Polish notes

| where | what a visitor sees | embarrassing in a demo | who sees it | file and line | made-up data used |
|---|---|---|---|---|---|
| none yet | | | | | |

## Questions for the owner

None yet.

## Emulator and integration suites, here, on main `bbd2fce5a9fd` alone

Each suite as CI's `full-platform-suite.yml` runs it, one at a time, in a sealed network of its own.

- Round 1, `test:live-challenge-launch:emulator`: exit 0, 11 tests, 0 fail
- Round 1, `test:challenge-finish`: exit 0, 754 tests, 0 fail
- Round 1, `test:demo-people-writer:emulator`: exit 0, 21 tests, 0 fail
- Round 1, `test:rules`: exit 0, 481 tests, 0 fail
- Round 1, `test:path-release:emulator`: exit 0, 4 tests, 0 fail
- Round 1, `test:identity-repair:emulator`: exit 0, 4 tests, 0 fail
