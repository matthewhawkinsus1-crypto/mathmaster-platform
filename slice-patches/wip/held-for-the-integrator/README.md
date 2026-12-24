# The Balance That Breaks: five patches

**Kept out of Exit Tickets, Quizzes and Tests** (the owner's decision, Q257, 23 December 2026: practice and classwork first). Only patch 3 gives a teacher anything to add, and it holds the check.

**The switch must not go on before EXIT-TICKET-TIMING-ENDS is on main** (sha256 `5cb8a86404b0…`, `claude/lane-polish-fixes-assignments-library`). Without it, taking out a lesson's exit ticket leaves its timing on, and the app times another question as the exit ticket. That could be a Balance question.

**State: not ready. Stopped on 24 December 2026, 14:45 UTC, on the lead's order; the stack waits as it is.** What finished and what did not: the top of `docs/handoffs/lanes/build-balance.md`. Base: main `45f9341d7e242a6bf29a254cc9389d5b92122ceb` (24 December 2026). Switch: `BALANCE_THAT_BREAKS`, off. Apply patches 1 to 4 in order with `git apply --index`; `git write-tree` after each gives the tree shown (replayed and checked). `vite.config.js` still waits for the integrator's go-ahead by file.

Main has since moved to `8397800f19fea62024cdef9401ab31f10c8258f4` (#988). All of these apply there with the same sha256, ledger 0 after each; whole stack `0075deb94868f7921b9ad4180a74e6e684402952`; own and near tests, 377, all pass. The trees in the table are those on `45f9341d7e24`.

**On this base:** the ledger, 0 after each patch and on the whole. On this exact cut: the full platform suite, 23,048 tests, 0 failed, 2 skipped; plain checks, lint, tools tests and first-load budget, 0; first load by content, 0 bytes; patches 1 to 4 against main, 797 built files, 0 differ. Not finished: the emulator suites (3 of 38 done, all 0). Not started: three browser jobs and this tool's two server tests on `8397800f19fe`. EXIT-TICKET-TIMING-ENDS was cut again by its own lane for this main, `5cb8a86404b04ea065ef86e0df04e57959fd4d87ec9c887f49f71e9158fdfe3c`, only its ledger record changed; it applies between patches 4 and 5 as it is, tree `1ab1c4ad1635cf719c78496f918015a7f36e0c3c`. That lane also carries it inside its APPROVED-ELEVEN-AFTER-954 (commits 15 and 16): whichever lands first, the other must leave it out. **By the lead's ruling the eleven carry it and this stack does not. Patch 5 goes on after EXIT-TICKET-TIMING-ENDS is on main.** Trees on this base: patches 1 to 4, `191ec8acffb2be442bcd9f0b5ca8bb2b7aa1bad1`; with the timing patch and then patch 5, `9112816dcbe233fe0dc278a0a78b29e6b834557b`. Patch 5 without the timing patch is not to be landed: patch 5's test fails there, as it should.

Run on `df50a21a8c9c`, two mains earlier, with patch 3 as `1d357c443eca`, whole stack, switch off: the full platform suite, 22,943 tests, 0 failed, 2 skipped; the plain checks, lint, tools tests and first-load budget, 0; first load by content, 0 bytes; the ledger, 0 after each patch and on the whole. All 38 emulator suites, 0; this tool's own server tests, 6 of 6. Main itself is green there (run 51521541943). The 27 browser jobs that open this tool's screens, switch off and on, rig `ea9fbd901`: all 101 steps each way finished. Red: the known local self-test row (`math-fixed-colour`, light; desktop and phone, both ways), and one journey of the teacher-view job, once, switch off, with another job beside it; run again alone it passed three times on main and three on this stack. The full browser list is complete on `7ce89961f5ce`, with the earlier patch 3 (`7ca4379b3bef`). Everything that ran, with its base: `docs/handoffs/lanes/build-balance.md`.

**Patch 3 has audit one's "take with one change"** (23 December, 23:27 UTC), and the change and the two small additions are in these bytes. On the form `1d357c443eca` it says: take, when the full browser list is in (24 December). Since then only two ledger records are joined with #954's; audit one confirmed that form (`49b9ace370bc`). **Changed once more, and confirmed by audit one (24 December, 13:57 UTC): "take when your full suite and browser list are in". Do not use `49b9ace370bc`.** Why: on this main the switched-off build was no longer byte for byte main's (two shared imports in another order in two on-demand files, 444 files' names). The tool's loader now asks the switch itself, so the build has no `import()` to walk. Switched off, 797 files, none differs from main's. One new assertion in `balanceScaleSwitch.test.mjs` holds it, red with the switch taken out of the loader. It was sent as `7ca4379b3bef`, cut on `5083a3cd6aac`. Two things have changed since: its ledger record of `MathToolsLab.jsx` is joined with main's (#926; that form was `ab0667eb05cb`), and the tool now stacks by the width of its own box (one wrapper, one CSS rule, one browser check, two ledger keys). The tool's whole browser check passes with that change, 12 of 12, in CI's fonts at 1366 by 768.

**What a teacher sees, in each view** (switch on; made-up school; main `498674247c56`; 1366 by 768; CI's fonts; mouse):

| Screen | Classic view | New view |
| --- | --- | --- |
| Math Tools Lab, out of full screen | the tool gets 436 pixels, so the scale sits over its buttons and the teacher scrolls. Before this cut its right side was cut off | the tool gets 816 pixels: scale and buttons side by side |
| Pre-Flight's student preview; View as Student; the question editor; the response inspector | the same | the same |
| A student's work | the same words | the same words; the card is 27 pixels wider |
| Pre-Flight; its refusal of an Exit Ticket | the same words | main's own extra row "TEKS, question by question", for any lesson |

No page error in either, and no button of the tool cut off in either. Not checked: the Lab's own full screen, any other size, a real Chromebook.

**Why patch 3 changed.** CI's own browser checks, with the switch on, went red for the tool's colours (light, dark, and forced colours on a dark device), for having no Work View, and, once drawn in CI's fonts, for the writing on a balloon touching its edge. Then the draft sweep never pressed the pan buttons, which said "Put"; they say "Place" now. Then the keyboard sweep read a pan, which the mouse can press, as a control with no key; it is marked as part of the drawing now, and its button beside it does the same by key. No CI check was edited: the tool was changed.

| # | File | sha256 | Tree after | Against the cut on `2e9ff54b9927` |
| --- | --- | --- | --- | --- |
| 1 | `BALANCE-1-SWITCH-AND-ARITHMETIC.patch` | `67aea7fe478d28504075da0e7644235ae0f2aa33813235de602c953d7370ed2c` | `d7621cafb33d1cdcf7b9dd76e20ee8b49bd7e985` | re-placed: the same added lines beside main's in `vite.config.js` and the switch table |
| 2 | `BALANCE-2-GRADING.patch` | `d5e144a2021ef2bd04f7555a28ffa1c5e27d85ec7fdd9263c01af4fcb02cd8b5` | `e227f75416a33080f00ec370d939ec8af095fec9` | the same added code; the ledger record of `submissionIngestion.mjs` joined with main's |
| 3 | `BALANCE-3-TOOL.patch` | `088787b6eece60261d067e4c67b997caa5ac6191c554f70de5959670b5a50deb` | `254ae3a4c6ae86bff5a9497f11c4f7779ac4b946` | **changed**: the tool's colours, its balloons' size, its Work View, the Sound button, the tool's browser check, two more tests, and stacking by its own width. **Teacher views checked: both, classic and new** (below) |
| 4 | `BALANCE-4-CI.patch` | `74d15ff464a92d36bd604af0ef0eba83dbb1b9a6ea394e777a4e13f7eff4fe9e` | `191ec8acffb2be442bcd9f0b5ca8bb2b7aa1bad1` | re-placed: the same seven added lines |
| 5 | `BALANCE-5-TIMING-TEST.patch` | `e1f45f589b2acf40b077064499d6feaa7dbc207481500c457353f48b2c7decd4` | `9112816dcbe233fe0dc278a0a78b29e6b834557b` | same bytes |

In patch 2 the only file that differs is `docs/plans/switch-ledger/functions/shared/submissionIngestion.mjs.json`: main now has it, so this tool's two records are added beside main's, made by the ledger script.

- **1** is the switch, its line in `vite.config.js`, its row in the switch table, and the arithmetic.
- **2** is the grading: two new files, one switched line each in `gradingManifest.mjs` and `toolGraders.mjs`, and the hold in `submissionIngestion.mjs`. No new server function; `ingestStudentSubmissions` marks it.
- **3** is the screen, the registrations, the authoring block, Pre-Flight, View Student Work, and one switched line in `FullAssignmentAudit.jsx`.
- **4** is one step in `student-runtime-browser-gates.yml` and one path in `ciAreas.mjs`.
- **5 is one test, and goes on last, after EXIT-TICKET-TIMING-ENDS.** Applied on patches 1 to 4 and then that patch (as cut by its own lane, `5cb8a86404b0…`), it passes. Without that patch it fails, as it should.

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

## The day the switch goes on

Not faults now. The platform and tools suites were run with the switch on (23 December, main `5083a3cd6aac`): 22,518 platform tests with 18 red, and all 2,054 tools tests green; the plain checks and lint 0. One of the 18 was a fault and is fixed (a press that spends no try now says "Check my work"). **The other 17 are red by design, and the change that turns the switch on must answer each:**

| Test file | What is red | What the change must do |
| --- | --- | --- |
| `balanceScaleSwitch.test.mjs` (5) | it holds the off state: off as shipped, registered nowhere, not assignable, a lesson's block not read, a submission held | rewrite it for a switch that ships on |
| `switchLedger.test.mjs` | the switch table says "off" | change its row |
| `toolDraftSyncContract.test.mjs` | `toolDraftSyncFindings.json` has no row for the tool | run `node tests/browser/toolDraftSyncSweep.mjs --write` and carry the file |
| `enterContractSurvey.test.mjs` | the Enter survey has no row for it | run `node tests/browser/enterContractSurvey.mjs --write`, read what it finds, carry the file |
| `serverGradingCoverageGate.test.mjs` (2) | the coverage page is stale; its reader of the registry cannot see a loader spread in behind a switch | run `node scripts/report-server-grading-coverage.mjs --write`; name the loader in `toolRegistry.js` directly |
| `drawnQuestionKind.test.mjs`, `toolDraftPersistenceContract.test.mjs` | the same reader of the registry | the same direct loader |
| `assignmentKeySplitCoverageGate.test.mjs` | no example question reaches its grader | add one to `EXAMPLES` |
| `toolUndoDamagedRestore.test.mjs` | a pinned list of tools that keep an Undo history | add the tool |
| `accessibilityCertificationContract.test.mjs` (2), `studentFocusNotObscured.test.mjs` | pinned counts of Lab tools and Work Views, 26 | 27, with the reason |

It must also take EXIT-TICKET-TIMING-ENDS first, and the owner's yes for what students would see.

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
