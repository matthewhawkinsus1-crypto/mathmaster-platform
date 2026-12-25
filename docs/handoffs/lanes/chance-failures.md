# Lane chance-failures: tests that fail by chance

Lane of the lanes lead. Branch `claude/lane-chance-failures`. Audit: audit two. Newest entry on top. Times are UTC, read from the clock.

## The table: every test seen to fail by chance

"CI on main" counts every finished run of `ci.yml` for a push to `main` from 15 to 25 December 2026 (115 runs: 109 green, 6 red). A job that ran again after a red is counted once as red. "Here" is this lane's own runs on `main` `bbd2fce5a9fd` alone, through the shared rig `308fa23a5`.

| Test | CI on main | Here | Why | State |
|---|---|---|---|---|
| Grader Fuzz Nightly | 4 of the last 10 scheduled runs (16 to 24 December) | the five findings of 22 to 24 December: red 5 of 5 when replayed | The tool's copy of the student screen left out the rule for a box that asks for a form (a fraction, a complex number in standard form). Real screens hold such an entry back and mark it as the server does. Not a grading fault. It is red on nights whose seed draws such an entry | Patch written; the failing nights are being run again before it is delivered |
| `teamsRemovalJourneys.mjs`, phone, step T1 | 0 of 115 (red twice on pull requests, 24 December) | being measured | The app gives focus back to "Save sections" one frame after a question closes. The test empties the box in that same moment, so its Delete key goes to the button and the box keeps its text | Patch being proved |
| `privateControlsJourneys.mjs`, `P2 retired 820` ("the teacher walk that timed out after 828 checks" is this same run) | 1 of 115 (24 December) | being measured | The student's page never showed "Log Out" in 120 s on its first opening. The test keeps nothing that says what the page showed | Being looked into |
| `newStudentViewSecureTest.mjs`, "as many integrity events as today" | 0 of 115 | being measured | | Being looked into |
| `workViewCertification.mjs`, android-landscape, `dataModelingLab` | 1 of 115 (23 December) | being measured | | Being looked into |
| `afterLastMiss.mjs`, `phone factorings: wrong answers are marked ✗` | 0 of 115 (seen once by the rig's lane) | being measured | The test reads the marks a fixed 400 ms after the press | Being measured |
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
