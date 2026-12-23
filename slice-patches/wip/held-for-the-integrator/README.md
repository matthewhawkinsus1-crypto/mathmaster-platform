# The Balance That Breaks: five patches

**Kept out of Exit Tickets, Quizzes and Tests** (the owner's decision, Q257, 23 December 2026: practice and classwork first). Only patch 3 gives a teacher anything to add, and it holds the check.

**The switch must not go on before EXIT-TICKET-TIMING-ENDS is on main** (sha256 `06b166a78146…`, `claude/lane-polish-fixes-assignments-library`). Without it, taking out a lesson's exit ticket leaves its timing on, and the app times another question as the exit ticket. That could be a Balance question.

**State: not ready. Cut on the new main; checks still running.** Base: main `5083a3cd6aac95c48951c8bc15d2cf4bf755cd4c` (23 December 2026). Switch: `BALANCE_THAT_BREAKS`, off. Apply patches 1 to 4 in order with `git apply --index`; `git write-tree` after each gives the tree shown (replayed and checked). `vite.config.js` still waits for the integrator's go-ahead by file.

Run on this base: `switchLedger.test.mjs`, exit 0 after each patch; `npm run ledger:switches` on the whole stack as one commit, exit 0; 83 near tests pass. The full platform suite passed on the whole stack on main `dc8f618d28a3`. Still owed on the newest main: that suite once more, all the emulator suites, first-load bytes, and CI's browser jobs, which are running. Everything that ran, with its base: `docs/handoffs/lanes/build-balance.md`.

**Patch 3 is not for audit yet.** It holds the behaviour check the lanes lead asked for on 23 December (21:44 UTC). That check has passed by itself; the tool's whole browser check has not run in full on these bytes.

**Why patch 3 changed.** CI's own browser checks, with the switch on, went red for the tool's colours (light, dark, and forced colours on a dark device), for having no Work View, and, once drawn in CI's fonts, for the writing on a balloon touching its edge. Then the draft sweep never pressed the pan buttons, which said "Put"; they say "Place" now. Then the keyboard sweep read a pan, which the mouse can press, as a control with no key; it is marked as part of the drawing now, and its button beside it does the same by key. No CI check was edited: the tool was changed.

| # | File | sha256 | Tree after | Against the cut on `2e9ff54b9927` |
| --- | --- | --- | --- | --- |
| 1 | `BALANCE-1-SWITCH-AND-ARITHMETIC.patch` | `67aea7fe478d28504075da0e7644235ae0f2aa33813235de602c953d7370ed2c` | `0f8c666611d60a2952cec1b2f522268734c17660` | re-placed: the same added lines beside main's in `vite.config.js` and the switch table |
| 2 | `BALANCE-2-GRADING.patch` | `d5e144a2021ef2bd04f7555a28ffa1c5e27d85ec7fdd9263c01af4fcb02cd8b5` | `8c7099c48a6f6d547b1fd710628d61afe42974d9` | the same added code; the ledger record of `submissionIngestion.mjs` joined with main's |
| 3 | `BALANCE-3-TOOL.patch` | `c8fb57acd29e9c991467e46af7f9a1ac734ff89f26c44a9452c50ee7148f3f38` | `b4417f6993fff76f40937a3e4c92b97e3f56a938` | **changed**: the tool's colours, its balloons' size, its Work View, the Sound button, the tool's browser check and two more tests |
| 4 | `BALANCE-4-CI.patch` | `74d15ff464a92d36bd604af0ef0eba83dbb1b9a6ea394e777a4e13f7eff4fe9e` | `089c930068a34935a9d81ce2363d6f2d3c4cded4` | re-placed: the same seven added lines |
| 5 | `BALANCE-5-TIMING-TEST.patch` | `e1f45f589b2acf40b077064499d6feaa7dbc207481500c457353f48b2c7decd4` | `4a6bdefce3c33d9b233b7a364fd06f81eea4a982` | same bytes |

In patch 2 the only file that differs is `docs/plans/switch-ledger/functions/shared/submissionIngestion.mjs.json`: main now has it, so this tool's two records are added beside main's, made by the ledger script.

- **1** is the switch, its line in `vite.config.js`, its row in the switch table, and the arithmetic.
- **2** is the grading: two new files, one switched line each in `gradingManifest.mjs` and `toolGraders.mjs`, and the hold in `submissionIngestion.mjs`. No new server function; `ingestStudentSubmissions` marks it.
- **3** is the screen, the registrations, the authoring block, Pre-Flight, View Student Work, and one switched line in `FullAssignmentAudit.jsx`.
- **4** is one step in `student-runtime-browser-gates.yml` and one path in `ciAreas.mjs`.
- **5 is one test, and goes on last, after EXIT-TICKET-TIMING-ENDS.** Applied on patches 1 to 4 and then that patch (as cut by its own lane, `06b166a78146…`; tree after it `b68805f3917149fe2f3566b1f330e93bad925ea5`), it passes. Without that patch it fails, as it should.

**The tool ships with no timer.**

## How it is kept out

Pre-Flight allows a Balance question in Warm-Up, Classwork and Practice sections and nowhere else. Earlier cuts of patch 3 could be got past. Do not take any but the one above. What got past one or another of them, and is now refused:

1. A question marked "classwork" inside an Exit Ticket, Quiz or Test section.
2. A section role the platform does not know ("exitTicket", "exam"), which it treats as classwork. Pre-Flight rewrites such a role before any check sees it, so this check is also given the sections as handed in.
3. A question inside another, as a version or a stage.
4. An assignment set up as a quiz, a test or an assessment.
5. A classwork question marked `isDOL`, which the app treats as the exit ticket.
6. A section or an assignment titled as an exit ticket, a quiz or a test, such as "DOL — Draining Tank" or "Unit 2 Test". "Quiz review" and "Vertical line test" are allowed.
7. A repair in the Full Assignment Audit. "Apply Selected Repairs" and "Create corrected release" send a pasted question to the server with no Pre-Flight. With the switch on, both now ask this check first, on the assignment as the repairs would leave it, and send nothing at a no.

`tests/platform/balanceScaleKeptOutOfTests.test.mjs` tries each of these, questions with no id, and ids used twice, and reads every refusal as a sentence. It also holds that create, the set-up screen, the question editor, copy, "Repair from the library" and "Apply Corrected Question" each ask Pre-Flight and stop at a no. How the screens call the check is held by reading their source, not by pressing their buttons. 57 behaviours were broken one at a time, in the rule, the screens and the tool, and each turned a test red.

**The list of cases is the same as Gate Rider's** (`gateRiderKeptOutOfTests.test.mjs`): the title rule, the purposes and the section names are the same letter for letter, and Gate Rider's test at `ed75f6a2d`, renamed for The Balance, passed 14 of its 15 tests against this rule. The other compares Gate Rider's own wording. A change to one list should be made to both.

**What this does not cover.**

- The check is in the teacher's screens. The server would mark a Balance answer in an Exit Ticket stored some other way, such as by a script.
- A pasted lesson whose section role the platform does not know, and whose title says nothing, becomes a real Classwork section for every tool, and may hold a Balance question as one.
- A title is only a sign. One the rule does not read, such as "Friday check", passes, and the section runs as the classwork its role says it is.

## With Gate Rider, in either order

Tried on main `44403d0d1fe9` with Gate Rider's patches 1 to 4 at `4dbf20c93`, applied before and after these. With the merges below, both tools' own tests, the drawing test and the CI tests pass in both orders: 223 pass, 0 fail.

- **Merge by themselves:** the grading manifest, the graders, `submissionIngestion.mjs`, `vite.config.js`, `authoringIntentV5Core.js`, `assignmentV5PreflightModel.js`, and the tool catalog, registry, capabilities and persistence lists.
- **Keep both sides:** `FullAssignmentAudit.jsx`, the workflow, `ciAreas.mjs`, the switch table, `MathToolsLab.jsx`, `mobileToolProfiles.js`, `workViewInventory.js`, `forcedColorsStylesheet.test.mjs`, and the shared switch-ledger records.
- **Need a hand:** `responseInspectorView.mjs` (both change the one `facts` line, which must ask for each tool in turn) and `toolSchemas.js` (one closing brace).

## What ran, on patches 1 to 4 of the cut before (main `44403d0d1fe9`, tree `a1b2f1cb5`)

| Check | Result |
| --- | --- |
| Full platform suite, in six parts, alone, with history fetched | 22,191 tests: 22,189 pass, 0 fail, 2 skipped |
| `tests/tools` | 2,051 pass, 0 fail |
| The tool's own tests (in the two suites above) | 54 pass |
| Mutations | 57 broken one at a time, all red |
| The real `ingestStudentSubmissions` on the Firestore emulator | 6 pass |
| Browser check, Chromium, 1366 by 768, the question engine inside a copy of the lesson's bars, every request off this machine refused | 9 of 9; the page tried none |
| Off build against main's | no difference, 784 files |
| First load by content, off | 0 bytes on all three paths |
| First load by content, on (never shipped) | sign-in +14, student +235, teacher +246 bytes |
| First-load budget, lint, writing, theme colours | pass |
| Functions | 280, every definition the same as main's |
| Switch ledger | exit 0 for each patch on the one before |

**Not checked:** a real Chromebook, a real screen reader, touch; the signed-in app; the teacher's screens in a browser, the Full Assignment Audit's buttons among them; patch 4's step on GitHub; the full suites after each patch alone, or with patch 5 on; the rules suite (no rules file changed).
