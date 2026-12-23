# The Balance That Breaks: four patches

**Kept out of Exit Tickets, Quizzes and Tests** (the owner's decision, Q257, 23 December 2026: practice and classwork first). Pre-Flight refuses a Balance question in all three, and a test fails if one can be given in any of them.

**State: the integrator's go-ahead by file has come (State, 01:10 UTC, 23 December 2026). Not for audit yet: the full suites are running on this cut.**

Base: main `06dfdc16382ae98600e629f895a98d22be0fb378`. Apply in order with `git apply --index`; `git write-tree` after each gives the tree shown (replayed and checked).

| # | File | sha256 | Tree after |
| --- | --- | --- | --- |
| 1 | `BALANCE-1-SWITCH-AND-ARITHMETIC.patch` | `9a91b43cff839d4eb3279d2ff779c63d0fdb1c8d00bfb294841cdbf95ac7c5f6` | `59a5ae6417a2228f3463c7407eaa7f90a1fb176a` |
| 2 | `BALANCE-2-GRADING.patch` | `ff16f03c8b71289de5a3b5b8b59ee76a074556e607496ddaea091ee95fd18dd6` | `2d459a39e9e0ffbf7e1f4f3254c3bab000141eec` |
| 3 | `BALANCE-3-TOOL.patch` | `30b497c220c8a517b3fa8b78518028f3810735580dfb0a541e5bbed3e64bc34c` | `1c210cffcb454bbcf743615f27df1e68dace6fb4` |
| 4 | `BALANCE-4-CI.patch` | `a7bbae3db57ad6bb8d2b488787bf6e88b09f4287cac482ca4f24f731ed66f8b4` | `ea8d0e3b197eb5583192087b3bf0734289f6db4d` |

- **1** is the switch (`BALANCE_THAT_BREAKS`, off), its line in `vite.config.js`, and the arithmetic.
- **2** is the grading: two new files, one switched line each in `gradingManifest.mjs` and `toolGraders.mjs`, and the hold in `submissionIngestion.mjs`. No new server function; `ingestStudentSubmissions` marks it. All 280 function definitions are the same as main's.
- **3** is the screen, the registrations, the authoring block, Pre-Flight and View Student Work.
- **4** is one step in `student-runtime-browser-gates.yml` and one path in `ciAreas.mjs`.

**The tool ships with no timer.**

## Landing after Gate Rider

Tried on main `5f52032a5`, one cut earlier, with Gate Rider's four held patches applied first (`claude/lane-build-gate-rider`, `b5cfdeab0`). With the changes below made by hand, both tools' own tests, the drawing test and the CI tests pass together: 191 pass, 0 fail.

- **Merge by themselves:** the grading manifest, the graders, `submissionIngestion.mjs`, `vite.config.js`, and the tool catalog, registry, capabilities and persistence lists.
- **Keep both sides:** the workflow, the switch table, `MathToolsLab.jsx`, `mobileToolProfiles.js`, `workViewInventory.js`, `forcedColorsStylesheet.test.mjs`, and the shared switch-ledger records.
- **Need a hand:** `responseInspectorView.mjs` (both change the one `facts` line, which must ask for each tool in turn) and `toolSchemas.js` (one closing brace).

Results, and what was not checked: `docs/handoffs/lanes/build-balance.md`.
