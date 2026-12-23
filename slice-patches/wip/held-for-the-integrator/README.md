# The Balance That Breaks: four patches

**Kept out of Exit Tickets, Quizzes and Tests** (the owner's decision, Q257, 23 December 2026: practice and classwork first). Only patch 3 gives a teacher anything to add, and it holds the check. It replaces two earlier ones (sha256 `30b497c2…64c34c` and `c110648e…ec8f773`) that could be got past, and a third (`25055a7a…4e767f`) that refused the role "constructor" but named it to the teacher in JavaScript; see "How it is kept out" below.

**State: the integrator's go-ahead by file has come (State, 01:10 UTC, 23 December 2026). Not for audit yet: the full suites are running on this cut.**

Base: main `06dfdc16382ae98600e629f895a98d22be0fb378`. Apply in order with `git apply --index`; `git write-tree` after each gives the tree shown (replayed and checked).

| # | File | sha256 | Tree after |
| --- | --- | --- | --- |
| 1 | `BALANCE-1-SWITCH-AND-ARITHMETIC.patch` | `220fb8208fd0809381934181873c5ba0742e287333f3b6b10ad639d8708faa9b` | `eae8c61d77f6d17a182512934e654f275e3506df` |
| 2 | `BALANCE-2-GRADING.patch` | `ff16f03c8b71289de5a3b5b8b59ee76a074556e607496ddaea091ee95fd18dd6` | `45e20c777f0f626dce602391cf2e9be04d52c8f4` |
| 3 | `BALANCE-3-TOOL.patch` | `302bdae865defa11c91f9f86b30cce6182fc99594d47dea97051872559fed101` | `6a4c75010bc0978af86cdffa1f308120cc4feedd` |
| 4 | `BALANCE-4-CI.patch` | `a7bbae3db57ad6bb8d2b488787bf6e88b09f4287cac482ca4f24f731ed66f8b4` | `8b2b0af8ab04c323f3e5168c92cb59044455c486` |

- **1** is the switch (`BALANCE_THAT_BREAKS`, off), its line in `vite.config.js`, and the arithmetic.
- **2** is the grading: two new files, one switched line each in `gradingManifest.mjs` and `toolGraders.mjs`, and the hold in `submissionIngestion.mjs`. No new server function; `ingestStudentSubmissions` marks it. All 280 function definitions are the same as main's.
- **3** is the screen, the registrations, the authoring block, Pre-Flight and View Student Work.
- **4** is one step in `student-runtime-browser-gates.yml` and one path in `ciAreas.mjs`.

**The tool ships with no timer.**

## How it is kept out

Pre-Flight allows a Balance question in Warm-Up, Classwork and Practice sections and nowhere else. The patch 3 sent first read only the question's own role. These got past it, or past the one after it, and are closed:

1. A question marked "classwork" inside an Exit Ticket, Quiz or Test section.
2. A section role the platform does not know ("exitTicket", "exam"), which it treats as classwork. Pre-Flight rewrites such a role before any check sees it, so this check is also given the sections as handed in.
3. A question inside another, as a version or a stage.
4. An assignment set up as a quiz, a test or an assessment.
5. A classwork question marked `isDOL`, which the app treats as the exit ticket.
6. A section or an assignment titled as an exit ticket, a quiz or a test, such as "DOL — Draining Tank" or "Unit 2 Test". "Quiz review" and "Vertical line test" are allowed. After an import the title is all that is left of a mistyped role.

`tests/platform/balanceScaleKeptOutOfTests.test.mjs` tries each of these, questions with no id, and ids used twice. It also holds that create, the set-up screen, the question editor, copy and "Repair from the library" each ask Pre-Flight and stop at a no before they save. It reads every refusal as a sentence, not only counts them. Twenty-two mutations of the rule and of those screens each turned it red.

**The list of cases is the same as Gate Rider's** (`gateRiderKeptOutOfTests.test.mjs`, `claude/lane-build-gate-rider` at `ed75f6a2d`): the same roles, titles, purposes, marks, nesting, ids and screens. The title rule, the purposes and the section names are the same letter for letter. Its test, renamed for The Balance, was run against this patch: 14 of its 15 tests pass, and the other compares Gate Rider's own wording. A change to one list should be made to both.

**What this does not cover.**

- **Exit ticket timing left on after the exit ticket is removed.** With `dol.enabled` on and no exit ticket in the lesson, the app picks a question to time as one, whatever its tool. The question editor can leave a lesson that way, and Pre-Flight is not told about the setting: `storedAssignmentToV5` drops it. Confirmed by running those two functions, not in a browser. The fix belongs in the question editor's save, for every tool.
- The check is in the teacher's screens, as every Pre-Flight rule is. The server would mark a Balance answer in an Exit Ticket stored some other way, such as by a script.
- A pasted lesson whose section role the platform does not know, and whose title says nothing, becomes a real Classwork section for every tool, and may hold a Balance question as one.
- A title is only a sign. One the rule does not read, such as "Friday check", passes, and the section runs as the classwork its role says it is.

## Landing after Gate Rider

Tried on main `5f52032a5`, one cut earlier, with Gate Rider's four held patches applied first (`claude/lane-build-gate-rider`, `b5cfdeab0`). With the changes below made by hand, both tools' own tests, the drawing test and the CI tests pass together: 191 pass, 0 fail.

- **Merge by themselves:** the grading manifest, the graders, `submissionIngestion.mjs`, `vite.config.js`, and the tool catalog, registry, capabilities and persistence lists.
- **Keep both sides:** the workflow, the switch table, `MathToolsLab.jsx`, `mobileToolProfiles.js`, `workViewInventory.js`, `forcedColorsStylesheet.test.mjs`, and the shared switch-ledger records.
- **Need a hand:** `responseInspectorView.mjs` (both change the one `facts` line, which must ask for each tool in turn) and `toolSchemas.js` (one closing brace).

Results, and what was not checked: `docs/handoffs/lanes/build-balance.md`.
