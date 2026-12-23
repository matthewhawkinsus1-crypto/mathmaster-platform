# The Balance That Breaks: five patches

**Kept out of Exit Tickets, Quizzes and Tests** (the owner's decision, Q257, 23 December 2026: practice and classwork first). Only patch 3 gives a teacher anything to add, and it holds the check.

**The switch must not go on before EXIT-TICKET-TIMING-ENDS is on main** (sha256 `864c9a38…04d0`, `claude/lane-polish-fixes-assignments-library`). Without it, taking out a lesson's exit ticket leaves its timing on, and the app times another question as the exit ticket. That could be a Balance question.

**State: ready for audit.** The integrator's go-ahead by file came on 23 December 2026 (State, 01:10 UTC). The full suites ran on the cut before, main `44403d0d1fe9`; the counts are at the end. On this base, with the new patch 3: the tool's tests with the ledger and theme tests, 156 pass; the emulator tests, 6 pass; the tool's own browser check, 10 of 10; the ledger, exit 0; the off build the same as main's, 784 files; first load off, 0 bytes. The full suites have not run on this base.

**Patch 3 changed on 23 December.** CI's own checks found three faults in the tool's colours, with the switch on: the letters on the weights in the light and the dark theme, and the drawing under forced colours on a dark device. CI's checks were not edited. All three now exit 0. The checks, by name and exit code: `docs/handoffs/lanes/build-balance.md`. The rest of CI's browser checks are still being run.

Base: main `2e9ff54b9927ae09a6f1065fd8adde3a4ac47be6`. Switch: `BALANCE_THAT_BREAKS`, off. Apply patches 1 to 4 in order with `git apply --index`; `git write-tree` after each gives the tree shown (replayed and checked).

| # | File | sha256 | Tree after | Against the cut audit one has |
| --- | --- | --- | --- | --- |
| 1 | `BALANCE-1-SWITCH-AND-ARITHMETIC.patch` | `e53fc8c695bf82080eb7e9413822a6926896653f71870bd0876cd739be00f72f` | `c390b2d5668ae8c2d2139fd42b4f61bdb78b91a5` | same bytes |
| 2 | `BALANCE-2-GRADING.patch` | `774b7013cfece8f88aa88c5e4a2f9b57be2e45ccda75dc841290a874cbf59367` | `dfde8a3c517fc32a86cd3105b0eadc112f3bb2fe` | code unchanged, records only |
| 3 | `BALANCE-3-TOOL.patch` | `ed09c77fdcd1d757a11297b84edfe191aa9fa16123f7d0ec03eb2f838124bf90` | `f920a64464b7a1de141f389f1c2e054de001efca` | the tool's colours (`balanceScale.css`), its browser check and that file's ledger record; nothing else |
| 4 | `BALANCE-4-CI.patch` | `78f2e6ccafeef94711ff9f256a3ee1374a4082a408befeec3976525e1fe6b4c0` | `c105da3558e962f4147a64b1039c41a711caaf69` | the same 7 added lines; only the lines around them moved |
| 5 | `BALANCE-5-TIMING-TEST.patch` | `e1f45f589b2acf40b077064499d6feaa7dbc207481500c457353f48b2c7decd4` | `fba636d93ac5bb785b2035258cbfbef7068aa32c` | same bytes |

In patch 2 the only file that differs is `docs/plans/switch-ledger/functions/shared/submissionIngestion.mjs.json`: main now has it, so this tool's two records are added beside main's, made by the ledger script.

- **1** is the switch, its line in `vite.config.js`, its row in the switch table, and the arithmetic.
- **2** is the grading: two new files, one switched line each in `gradingManifest.mjs` and `toolGraders.mjs`, and the hold in `submissionIngestion.mjs`. No new server function; `ingestStudentSubmissions` marks it.
- **3** is the screen, the registrations, the authoring block, Pre-Flight, View Student Work, and one switched line in `FullAssignmentAudit.jsx`.
- **4** is one step in `student-runtime-browser-gates.yml` and one path in `ciAreas.mjs`.
- **5 is one test, and goes on last, after EXIT-TICKET-TIMING-ENDS.** Applied on patches 1 to 4 and then that patch (tree `441cdf70a2ebc88ebbf0802ad4da5a416731ff85`), it passes. Without that patch it fails, as it should.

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
