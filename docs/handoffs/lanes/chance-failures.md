# Lane chance-failures: tests that fail by chance

Lane of the lanes lead. Branch `claude/lane-chance-failures`. Audit: audit two. Newest entry on top. Times are UTC, read from the clock.

## Deliveries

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
| `teamsRemovalJourneys.mjs`, phone, step T1 | 0 of 115 (red twice on pull requests, 24 December) | being measured | Not proved. The likely cause: the app gives focus back to "Save sections" one frame after a question closes, as the test empties the box. Ten tries that only delayed the focus did not fail | A sharper trial is running |
| `privateControlsJourneys.mjs`, `P2 retired 820` ("the teacher walk that timed out after 828 checks" is this same run) | 1 of 115 (24 December) | 0 of 240 openings; the whole job green 1 of 1 | Not found. The page never showed "Log Out" in 120 s on its first opening, and the test kept nothing that says what it showed | D2 makes the next one readable; the cause stays open |
| `newStudentViewSecureTest.mjs`, "as many integrity events as today" | 0 of 115 | 0 of 24 pairs: no event on either side in 48 plays | Not found yet | Being repeated with the CPU slowed |
| `workViewCertification.mjs`, android-landscape, `dataModelingLab` | 1 of 115 (23 December) | 0 of 24 | Not found yet | Being looked into |
| `afterLastMiss.mjs`, `phone factorings: wrong answers are marked ✗` | 0 of 115 (seen once by the rig's lane) | 1 of 40 with the CPU slowed | The press missed: the page moved between the mouse going down and coming up, so the click fell beside the button. When it lands, the marks come in 4 to 150 ms | Repair being tried |
| `graphFeatureRushGame.mjs`, "Finish & Show Final Standings did not finish the game" | 1 of 115 (18 December) | not run yet | | To be run |
| `secureExamNavigation.mjs`, "the record keeps the points beside the answers" | 0 of 115 | | The answer box took the cursor while the test typed | Mended on main by #961 |
| `testCycleLifecycleQa.mjs`, "Try a fresh question" | 1 of 115 (24 December) | round 1: green | The page takes the button away by itself | Mended on main by #1000 |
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
