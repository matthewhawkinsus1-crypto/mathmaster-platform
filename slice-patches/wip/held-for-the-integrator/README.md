# The Balance That Breaks: four patches

**State: the integrator's go-ahead by file has come (State, 01:10 UTC, 23 December 2026). Not for audit yet: the full suites are running on this cut.**

Base: main `5f52032a5c5c39744a0ab0a6c81463e450dfc3f5`. Apply in order with `git apply --index`; `git write-tree` after each gives the tree shown (replayed and checked).

| # | File | sha256 | Tree after |
| --- | --- | --- | --- |
| 1 | `BALANCE-1-SWITCH-AND-ARITHMETIC.patch` | `df26b3226523773312ab8df1ee5477a5186bf101a52d0821ec33b566b159b1e7` | `4912fb8e202e4ba4db12aecbc9fcb6125066821c` |
| 2 | `BALANCE-2-GRADING.patch` | `ff16f03c8b71289de5a3b5b8b59ee76a074556e607496ddaea091ee95fd18dd6` | `f5cc37ddb9fdb269b27686f4e20219fdcdd20d61` |
| 3 | `BALANCE-3-TOOL.patch` | `f50dd00633af1723fbbdd14a759db2975d30d9a70d3172f79ecd85cdc3beef71` | `9bacf8abeeac2949d121a9527a809ced683bf7e8` |
| 4 | `BALANCE-4-CI.patch` | `a7bbae3db57ad6bb8d2b488787bf6e88b09f4287cac482ca4f24f731ed66f8b4` | `d16f5133663cf05aa5b939f653b7226b96f8421f` |

- **1** is the switch (`BALANCE_THAT_BREAKS`, off), its line in `vite.config.js`, and the arithmetic.
- **2** is the grading: two new files, one switched line each in `gradingManifest.mjs` and `toolGraders.mjs`, and the hold in `submissionIngestion.mjs`. No new server function; `ingestStudentSubmissions` marks it. All 280 function definitions are the same as main's.
- **3** is the screen, the registrations, the authoring block, Pre-Flight and View Student Work.
- **4** is one step in `student-runtime-browser-gates.yml` and one path in `ciAreas.mjs`.

**The tool ships with no timer.** Pre-Flight refuses it in Exit Tickets, Quizzes and Tests until the owner says otherwise.

## Landing after Gate Rider

Tried with Gate Rider's four held patches applied first (`claude/lane-build-gate-rider`, `b5cfdeab0`). With the changes below made by hand, both tools' own tests, the drawing test and the CI tests pass together: 191 pass, 0 fail.

- **Merge by themselves:** the grading manifest, the graders, `submissionIngestion.mjs`, `vite.config.js`, and the tool catalog, registry, capabilities and persistence lists.
- **Keep both sides:** the workflow, the switch table, `MathToolsLab.jsx`, `mobileToolProfiles.js`, `workViewInventory.js`, `forcedColorsStylesheet.test.mjs`, and the shared switch-ledger records.
- **Need a hand:** `responseInspectorView.mjs` (both change the one `facts` line, which must ask for each tool in turn) and `toolSchemas.js` (one closing brace).

Results, and what was not checked: `docs/handoffs/lanes/build-balance.md`.
