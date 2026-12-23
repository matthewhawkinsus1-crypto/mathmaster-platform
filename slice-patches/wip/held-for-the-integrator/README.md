# The Balance That Breaks: four patches

**Kept out of Exit Tickets, Quizzes and Tests** (the owner's decision, Q257, 23 December 2026: practice and classwork first). Only patch 3 gives a teacher anything to add, and it holds the check. It replaces a patch 3 (sha256 `30b497c2…64c34c`) that could be got past; see "How it is kept out" below.

**State: the integrator's go-ahead by file has come (State, 01:10 UTC, 23 December 2026). Not for audit yet: the full suites are running on this cut.**

Base: main `06dfdc16382ae98600e629f895a98d22be0fb378`. Apply in order with `git apply --index`; `git write-tree` after each gives the tree shown (replayed and checked).

| # | File | sha256 | Tree after |
| --- | --- | --- | --- |
| 1 | `BALANCE-1-SWITCH-AND-ARITHMETIC.patch` | `6050bd4ee89ea7181ccd11f5b3e76eda5d22f17dcecc8e1e70c7db4d0ae229b1` | `eb2a39f48f26e9894288936b8a3243e27c1dbdd4` |
| 2 | `BALANCE-2-GRADING.patch` | `ff16f03c8b71289de5a3b5b8b59ee76a074556e607496ddaea091ee95fd18dd6` | `f0fc2fc6f241862d6abe44735942c96fe4377a83` |
| 3 | `BALANCE-3-TOOL.patch` | `c110648e44c18500f4f49ecbef40fd400eb01e8749df60c01223b8c77ec8f773` | `47631c3acc413d79ce00baa0ab0a46ae62452b13` |
| 4 | `BALANCE-4-CI.patch` | `a7bbae3db57ad6bb8d2b488787bf6e88b09f4287cac482ca4f24f731ed66f8b4` | `b2137cc2545cdbf4b32f2d14a42d11ddac92430b` |

- **1** is the switch (`BALANCE_THAT_BREAKS`, off), its line in `vite.config.js`, and the arithmetic.
- **2** is the grading: two new files, one switched line each in `gradingManifest.mjs` and `toolGraders.mjs`, and the hold in `submissionIngestion.mjs`. No new server function; `ingestStudentSubmissions` marks it. All 280 function definitions are the same as main's.
- **3** is the screen, the registrations, the authoring block, Pre-Flight and View Student Work.
- **4** is one step in `student-runtime-browser-gates.yml` and one path in `ciAreas.mjs`.

**The tool ships with no timer.**

## How it is kept out

Pre-Flight allows a Balance question in Warm-Up, Classwork and Practice sections and nowhere else. The patch 3 sent first read only the question's own role, so with the switch on these got through:

1. A question marked "classwork" inside an Exit Ticket, Quiz or Test section.
2. A section role the platform does not know ("exitTicket", "exam"), which it treats as classwork. This includes one whose question says "classwork": Pre-Flight rewrites the section's role before any check sees it, so the check is now given the sections as handed in too.
3. A question inside another, as a version or a stage.
4. An assignment set up as a quiz, a test or an assessment.

`tests/platform/balanceScaleKeptOutOfTests.test.mjs` tries each of these, questions with no id, and ids used twice. It also holds that create, the set-up screen, the question editor and copy each ask Pre-Flight and stop at a no before they save. Seventeen mutations of the rule and of those screens each turned it red.

**What this does not cover.**

- The check is in the teacher's screens, as every Pre-Flight rule is. The server would mark a Balance answer in an Exit Ticket stored some other way, such as by a script.
- "Repair from the library" restores a lesson from the repository's own files without asking Pre-Flight. No such file holds a Balance question.
- A pasted lesson whose section role the platform does not know becomes a real Classwork section, for every tool, and may hold a Balance question as one.

## Landing after Gate Rider

Tried on main `5f52032a5`, one cut earlier, with Gate Rider's four held patches applied first (`claude/lane-build-gate-rider`, `b5cfdeab0`). With the changes below made by hand, both tools' own tests, the drawing test and the CI tests pass together: 191 pass, 0 fail.

- **Merge by themselves:** the grading manifest, the graders, `submissionIngestion.mjs`, `vite.config.js`, and the tool catalog, registry, capabilities and persistence lists.
- **Keep both sides:** the workflow, the switch table, `MathToolsLab.jsx`, `mobileToolProfiles.js`, `workViewInventory.js`, `forcedColorsStylesheet.test.mjs`, and the shared switch-ledger records.
- **Need a hand:** `responseInspectorView.mjs` (both change the one `facts` line, which must ask for each tool in turn) and `toolSchemas.js` (one closing brace).

Results, and what was not checked: `docs/handoffs/lanes/build-balance.md`.
