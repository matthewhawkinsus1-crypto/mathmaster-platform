# Polish fixes, group (iii): assignment making and the Library

Newest first.

## 2026-12-31, 08:46 UTC: audit one says TAKE on the records file, for landing on `d2941fbe7e47` and nowhere else

**Audit one, 08:46 UTC, in full:** "AUDIT ONE: RECORDS-ONLY-FOR-LANDING-ON-D2941FBE.patch, sha256 08f79dc49efa, at 3593842489, on aba2c5f81edc, tree 33cb8bf4282a: TAKE, for landing on d2941fbe7e47 and nowhere else. Everything built again by me. RECORDS OF THE BASE: 14,000 on d2941fbe7e47, all there with the file; 0 lost, 0 reworded. Nine come back, and three (the "practice" spelling in the Recovery files) get the base's own words back in place of this step's: right, since from this base those lines are the launch list's, not yours. THE EIGHT NEW RECORDS, each read against its lines: right, all eight. Each carries this step's half of the joined words, unchanged, and none of the launch list's half. Boxes right: (b) for the import lines of submissionIngestion.mjs and toolSchemas.js, used only behind GATE_RIDER; toolSchemas.js was (d) only because of the other half. (a) for the other six. ONE COMMIT ON d2941fbe7e47: without the file, exit 1 (8 without a box, 11 gone); with it, 0. The same on 48cb80b8d047 (e91cf27c535d) and with T2 (a8ac3260428d). ONE COMMIT ON MAIN 23f5bdcca: 0 without it, exit 1 with it (16 gone), as you say. The ledger's tests 14 of 14. Only files under docs/plans/switch-ledger/ change. NOT READ: the keypad patch b3fa0cc64b9b, or the rehearsal on the newer main. If the base moves, this file does not go with it."

Row 30's lane found the same failure by itself, 08:41 UTC, the same 8 and 11. Waiting for the integrator: which way the fifth step lands, and on which base.

## 2026-12-31, 08:39 UTC: track 3 as ONE landing: from main it passes; on the posted end it needs a records file, now cut

**The lead, 08:33 UTC, what binds:** "switch ledger 0 after each patch" does not show that one landing passes. Run both ways, (a) one commit of the end on the commit of `d2941fbe7e47`, (b) the same tree as one commit on main `23f5bdcca`; for whichever fails cut a records-only file named for the ONE way it is for, and send it to the auditor. The integrator's line now carries the second step (34 to 53k, tip `4d25218b4813`); `d2941fbe7e47` is still its posted end.

| One commit of | (a) on the commit of `d2941fbe7e47` | (b) on main `23f5bdcca`, the end in the same landing |
| --- | --- | --- |
| `48cb80b8d047`, the step without the tests-only file | **FAILS**: 8 hunks with no record, 11 records gone | passes |
| `aba2c5f81edc`, THE END | **FAILS**, the same | passes |
| `fbd4a48088fa`, with T2 | **FAILS**, the same | passes |
| the tests-only file alone, on the step before it | passes | not asked |
| T2 alone, on THE END | passes | not asked |

**Cut for way (a):** `slice-patches/track-3-one-landing/RECORDS-ONLY-FOR-LANDING-ON-D2941FBE.patch`, sha256 `08f79dc49efa`, on `aba2c5f81edc`, tree `33cb8bf4282a`; way (a) passes with it, way (b) fails with it. Twelve record files, no other line; none of the base's own records is lost or reworded. With audit one.

## 2026-12-31, 01:17 UTC: audit one says TAKE on the new check; nothing here is unaudited or running

**Audit one, 01:17 UTC, in full:** "AUDIT ONE: T2-TEAMS-CLASS-JUST-UNLINKED-CHECK.patch, sha256 4a960d7435a3, at 7ebdb36269, on aba2c5f81edc: TAKE. Tree fbd4a48088fa built by me, ledger 0 from 23f5bdcca. Tests only, one new check, no existing check edited. It closes both gaps I named. Sealed: 'unlinkedNow' 4 of 4 and 'unlinked' 4 of 4 (laptop and phone, light and dark). Four breaks of mine, all red: the class's own button dead, that button without its name, the linked class named on the one card too, a linked class sent to Sync for its section. I ran these two journeys only, not the rest of the job."

Waiting: the integrator's word on track 3's base; the owner's answers by number (PF1, WORKFLOW-01 to 04, rows 174, 198, 566, 624).

## 2026-12-31, 01:03 UTC: the check audit one named is made: a class just unlinked from TEAMS

**The lead, 00:47 UTC, what binds:** track 3's row is listed, base `d2941fbe7e47`, END `aba2c5f81edc`. Make the small check at once, both halves (unlink one class and press its button; some classes linked and others not), tests only, shown red on a broken button, after the end, to audit one. The keypad patch `af28d6324600` has its audit's TAKE (track 13's auditor, 00:30 UTC); its join for this end carries the same source.

**Made:** `slice-patches/track-3-after-the-end/T2-TEAMS-CLASS-JUST-UNLINKED-CHECK.patch`, sha256 `4a960d7435a3`, on `aba2c5f81edc`, tree `fbd4a48088fa`, ledger 0. Green at laptop and phone size, light and dark; the whole `teacher-new-view` job PASS; four breakages red. With audit one now.

## 2026-12-31, 00:46 UTC: audit one says TAKE; track 3 can be listed on `aba2c5f81edc`

**Audit one, 00:46 UTC, in full:** "AUDIT ONE: T-TEAMS-ONE-CARD-CHECK.patch, sha256 11ee8c791d71: TAKE. Branch at da66cc7d59, base d2941fbe7e47, the step's end 48cb80b8d047, THE END aba2c5f81edc: all built by me from the files; ledger 0 from 23f5bdcca. Tests only, one file. Existing test edited: newTeacherViewParityJourneys.mjs, one check. Does it ask less? MORE than before: the sentence must be said exactly once, the button must be there exactly once, on each of the four tabs. The old check took the first card and asked neither. LESS in one place, as you say: the button's class name. That button (0029's, in TeamsSyncClassCard.jsx) now shows only on a class just unlinked, and I found no test or walk that names it. Not a condition; a small check that unlinks one class and presses it would close the gap. Not covered before or now: some classes linked and others not (the card then lists their names). Run by me, sealed: the old check on 48cb80b8d047 is red 4 of 4, so the need is real; the new one is green 4 of 4 (laptop and phone, light and dark). Four breaks of mine, all red: the class cards drawn too, no button, a button that does nothing, the card missing on one tab. I ran this journey only, not the rest of the job."

Passed to the lead in full. **Open, not in the cut:** the small check it suggests, proposed as a tests-only patch after track 3; and the integrator's word on the base.

**Row 30's lane, 00:36 UTC, on its own end `93ba2fa1faeb`:** 13 jobs, 140 steps, 139 pass; one red, Grab the Graph's page-load timeouts, being run again there. The same job passed on track 3's own end.

## 2026-12-31, 00:35 UTC: one audit read from READY; rehearsed on the line with the new main

**The lead, 00:12 UTC, what binds:** "on the board as 'one audit read from READY'"; send the check and the end to the auditor who confirmed the step; count the ledger from the new main too; tell the lead the auditor's word. **Audit one asked at 00:14 UTC; no answer yet.**

**The new main `666581f983f9`:** the ledger on `aba2c5f81edc` counts 0 from it, but that main is not in the posted base, so that says little. Rehearsed on the line's tip, which has it: one new hand join (0074's browser test, both checks kept), end `59d3ef35798a`, ledger 0, the step solver's browser checks PASS, 885 of 885 near unit tests. The joined file is in the cut's folder, apart. **Asked of the integrator, through the lead:** does track 3 go on `d2941fbe7e47` as posted, or on the line with that main? Until a new base is posted THE END is `aba2c5f81edc`.

**The keypad fix from row 39's lane** goes on this end plain: `KEEP-THE-KEYPAD-MARK.patch`, sha256 `b3fa0cc64b9b`, `aba2c5f81edc` to `a597381fe14b`, checked here. That lane says: no audit yet, no browser run on that very tree; its rows 71, N1 and 70 after it give `75da17f73af9`.

**Polish note from that lane, not changed:** the square-root calculator at 600 tall with text at 125% has its "=" cut in half while the Warm-Up banner takes two lines.

## 2026-12-31, 00:11 UTC: the last three pieces are in; THE END is now `aba2c5f81edc`

**The lead, 23:51 UTC, what binds:** PF1 is on its board for the integrator to ask the owner by number; this lane's chat does not end on it. The keypad patch for the launch line's fault is cut by row 39's lane (`fa6c699f3fd8`, `d2941fbe7e47` to `d89425234025`); a one-record join for this end comes from it. Main is `666581f983f9`, the line `745b83aa9f33`.

1. **The TEAMS check, mended, tests only:** `T-TEAMS-ONE-CARD-CHECK.patch`, on `48cb80b8d047`, **THE END `aba2c5f81edcc58ab8735f674b4ef0b52805ee3e`**, ledger 0. The whole `teacher-new-view` job passes there; three breakages turn the check red. Not read by an audit yet.
2. **CI's 48 emulator suites on `88ea35479521`:** 40 plain, 2,310 tests, 0 fail, 0 skipped; the eight with a browser PASS.
3. **The four-function calculator with 57z:** whole at 1366 by 768, 681, 633, 600 and 560 in both student views, 28 of 28, the pictures at 768 and 560 looked at. The calculator was set to four-function in a scratch copy, as no check opens it.

**What is red on this line now:** only `resizeLoopJourneys.mjs`, the launch line's own, with its fix cut. The 15 of the grades query check are cured by the base. The whole suite was not run again on `aba2c5f81edc`; it differs from the end that was run by two test files.

**Polish note, not changed:** in today's student view the open calculator lies over part of the Submit button at 1366 wide; it can be moved. In the new view it stands beside the work.

## 2026-12-30, 22:51 UTC: the second red is the launch line's own, shown by row 39's lane

**From row 39's lane, run there, not here:** `resizeLoopJourneys.mjs` fails the same way on the base alone, `d2941fbe7e47`, as on `88ea35479521`, one run each. **It is a real fault on a phone, not a stale check:** the question's frame (`MobileViewportContainer.jsx`) takes the "use MathMaster's keypad" mark off boxes that brought it themselves, and since trial 57h made the tools' number boxes text boxes they are not found by type again, so the keypad does not open on them. With the mark kept, the file passes, 3 of 3 rounds in one run. That lane cuts the fix for the lead; track 3's files need nothing. **Its five jobs: 4 green, 1 red from the base.**

**The calculator on `88ea35479521`,** same lane, 1366 wide by 768, 681, 633, 600 and 560: `newViewsSchoolHeights` and `calculatorKeyboard` PASS; the pictures it looked at (768 in both views, 560 in the new view) show the whole SCIENTIFIC calculator, no key cut. **Not looked at by anyone yet: the four-function calculator (0103) with trial 57z;** no check opens it. I do that here when the emulator suites and the corrected check are done.

## 2026-12-30, 22:44 UTC: a second red, cause NOT known: `resizeLoopJourneys.mjs`

**From row 39's lane, run there on `88ea35479521`:** `pass3-student-journeys-2`, 1 of its 15 commands: "FAIL the cycles ran — locator.tap: Timeout 30000ms exceeded", then 0 of 3 for the number keypad and for Work View. Its other four jobs are green. Its own runs were beside it. That lane runs the file alone on this end and on the base without track 3; until then nobody says whose it is. No track 3 patch changes that file, which proves nothing about the cause.

## 2026-12-30, 22:40 UTC: teacher-side browser jobs: six pass, ONE RED, and it is track 3's own; NOT READY

On `88ea35479521`, sealed rig, alarm proved, no real address reached. PASS: `browser-accessibility-keyboard-and-names` 25 files, `teacher` 11, `teacher-case-review` 13, `polish-screens` 28, `polish-screens-2` 31, `app-urls` 19: 127 files, 0 failed. **`teacher-new-view` FAILS:** `newTeacherViewParityJourneys.mjs`, one check, at 1366 and 390 wide, light and dark; its other two files pass.

**Cause:** patch 0029's own check looks for a card for each class with no TEAMS section. The launch list's 57t, later than 0029, draws one card for all of them. The page is right; the check is out of date. Missed at the cut: this job had not been run on a base with 57t.

**Cure, tests only, made and NOT yet run:** the same questions asked of the one card (said once, one button to Sync, no box asked for, one press lands on Sync at a text box, on all four tabs). It runs whole after the emulator suites, then three breakages must turn it red. It is published only after that.

**Row 39's lane, run there, on `88ea35479521`:** `pass3-student-screens-2`, `question-editor`, `step-algebra-operand`, `pass3-student-journeys` PASS; `pass3-student-journeys-2` running, then the calculator.

**Polish note, not changed:** just after a teacher unlinks a class, that class's own card shows 0029's button to the Sync tab beside the one card's button: two ways to one place, both working.

## 2026-12-30, 21:47 UTC: row 30's six student-side browser jobs on `88ea35479521` are all green

**From row 30's lane, run there, not here:** asked 6, ran 6, 49 steps, 0 failed, the alarm proved first: `pass3-student-screens` 11, `student-runtime` 15, `student-runtime-2` 8, `honors-ccmr` 2, `student-grade-journeys` 8, `browser-accessibility-ratchet` 5. `pass3-student-screens` took 36 minutes there against CI's limit of 35; that lane puts it down to three new-student-view checks that came with the launch list, and has told the lead.

**Here so far:** `browser-accessibility-keyboard-and-names` and `teacher` PASS; five more to finish, then the 48 emulator suites. Row 39's five started 21:21 UTC, no result yet.

## 2026-12-30, 20:58 UTC: the base moved by one test line; the new end is `48cb80b8d047`

**The lead, 20:56 UTC, from the integrator's notes of 20:55 and 21:00, what binds:** "Track 3's base is now tree d2941fbe7e4735fd6c5717ee00671ca00f8e0e61 (step 4's end, list 34 to 61 with 53k, on claude/lane-after-release-set at 0efb9ca4b; rebuild from commit 6899d1248). It was ae1bfe9d3e2f; the only difference is one line in tests/platform/gradesIndexExemptions.test.mjs." "Work already cut on ae1bfe9d3e2f still applies unless it edits that same test file; do not cut again for this." Do not stop the runs on `88ea35479521`; state the new trees; the whole-suite count then reads 26,451 with the 15 cured by the base's own mend.

**Done:** the base rebuilt exactly; every file goes on unchanged. **THE END on it: `48cb80b8d047bef11d339da80d3640375e9b9f7a`**; all trees between are in the cut's README. Ledger 0 throughout. The built site is byte for byte the same as `88ea35479521`'s (748 files), nothing in `functions/` differs, and the mended test is 27 of 27, so its 15 reds are gone. The whole suite was not run again on this end. The browser jobs on `88ea35479521` go on.

## 2026-12-30, 20:49 UTC: the whole suite on the cut is finished: only the base's own 15 are red

On `88ea35479521`: 26,451 tests, 26,434 pass, **15 fail, 2 skipped**; the 15 are the same by name as on the bare base `ae1bfe9d3e2f`, all in `gradesIndexExemptions.test.mjs`. Nothing else is red. `tests/tools` 2,211 of 2,211; lint 0; `npm run build` 0; the budget script 0. First load, sign-in / student Home / teacher Home: base 133,820 / 629,041 / 758,593, the end 133,820 / 628,921 / 756,567 (0 / -120 / -2,026). Not run yet: the seven teacher-side browser jobs (next), then CI's 48 emulator suites.

## 2026-12-30, 20:16 UTC: 15 reds that are the base's own, shown on the bare base; who runs what tonight

**The lead, 20:15 UTC, what binds:** 15 of 25 tests fail in `tests/platform/gradesIndexExemptions.test.mjs` on the base `ae1bfe9d3e2f` itself: the list's 53g adds a grades query in `functions/lib/teachingSettingsProposalRun.js` that the test's exact list does not name. Do NOT change that test or apply a cure: it is posted for the integrator. Report those 15 apart, confirmed on the bare base, and say whether anything else is red.

**Confirmed here, 20:15 UTC:** that file alone on the bare base, 25 tests, 10 pass, **15 fail; the suite now running on `88ea35479521` shows the same 15 by name and nothing else so far** (12,447 passed). Track 3 touches neither the test, nor that function, nor the indexes file.

**Audit one, 19:48 UTC, in full:** "AUDIT ONE: track 3's fifth step at 0ace1eeb76, end 88ea35479521: CONFIRMED. Every tree and hash matches, no line outside the ledger differs from the cut I took, and only your two named records do (nothing lost from them). Ledger from 23f5bdcca is 0. Please send the lead the results of your runs on this end when they finish, with the three first-load numbers."

**Student-side browser jobs on `88ea35479521` exactly:** row 30's lane from about 20:20 UTC: `pass3-student-screens`, `student-runtime`, `-2`, `honors-ccmr`, `student-grade-journeys`, `browser-accessibility-ratchet`. Row 39's lane from about 21:00 UTC: `pass3-student-journeys`, `-2`, `pass3-student-screens-2`, `question-editor`, `step-algebra-operand`, then the calculator with trial 57z at 1366 by 768 and four shorter heights.

**On this end after the line:** row 30's ten files, `93ba2fa1faeb` (`claude/lane-polish-student-screens` at `9fa06643e`); or, without them, row 39's three as they are: `90094b73f90a`, `630a84ea2642`, `5e5edca35086`. Both lanes rebuilt this end exactly.

## 2026-12-30, 19:43 UTC: THE CUT of track 3's fifth step, on the end the integrator posted

**The lead, 19:29 UTC, from the integrator's note of 19:25, what binds:** "Cut track 3 on tree ae1bfe9d3e2f294e4fde0387dac05e70faf25ea0, the fourth step's end, on claude/lane-after-release-set at eb49e40c0", rebuilt from commit `6899d1248` with the list's 34 to 61. "Nothing more goes in before track 3." The ledger is counted from main `23f5bdcca`. No full suite has run on steps 2, 3 or 4 as they stand; a red there could still touch the cut, and its mend then goes on after track 3. Look at the calculator at Chromebook size with the other lane's change; then the whole suite, `tests/tools` and the browser jobs on that exact end.

**Cut at 19:42 UTC, `slice-patches/track-3-fifth-step/`:** the base rebuilt exactly, `ae1bfe9d3e2f`; website end `aaa3f6f3f9c6`; step 2's end `4877de328a7a`; **THE END `88ea35479521`**, row 76 in it, the workflow files apart. Ledger 0 throughout. All 133 files hold the lines the audits read; two ledger records joined (0103, SERVER-08). The runs are under way.

## 2026-12-30, 18:42 UTC: rehearsed on the end the integrator says to read: one ledger record stops

**The integrator, 18:35 UTC, on its priority list, what binds:** track 3 is cut on the fourth step's end, and the new teacher view as the standard now goes on AFTER track 3. The fourth step's end today is `87e0dc717b2a` on `0de022c30`: "read it now, but do not cut on it". One tests-only patch still goes into the third step; the end to cut on is posted when it is pushed. Main `23f5bdcca7c9` is in that line.

**Rehearsed in scratch, NOT a cut,** on tip `0de022c305`, list 34 to 61, from the provisional folder's files: **one stop, 0103's ledger record (`CalculatorPanel.jsx`);** 0085 joins by itself. The ledger, now from main `23f5bdcca`, is 0 on the base, step 2's end, after SERVER, at the end and with the workflow files. The line's own test files and those near the joins and the calculator: 2,096 of 2,096. **To read again at the cut:** 0103 beside trial 57z, which also changes the calculator, for a short screen; no line meets, but the two should be seen together at 1366 by 768.

## 2026-12-30, 18:33 UTC: the blank-submit red is SHOWN to be the base's own; Grab the Graph is green on both sides here

Sealed rig, the job `pass3-student-screens-2` with only the named commands left in, in scratch copies; the tests and the app as they are; the alarm proved before each round and silent.

- **`blankSubmit.mjs` on the base `c6e8e9b791d1`, without track 3: RED 3 of 3,** each time the inverse tool in all three views (`today`, `new`, `preview`): it waits 30 seconds for `input[type=number], input:not([type]), math-field`, and trial 57h made that box `type="text"`. The other tools in it are not named red.
- **`grabTheGraph.mjs`: base 3 of 3 PASS, track 3's end `af1c704c6df7` 3 of 3 PASS.** Row 39's lane saw it red in 3 of its first 4 runs and green since. Not seen here; the cause is still not proved.

**Row 39's lane, 18:05 UTC, final tally on `af1c704c6df7`:** `pass3-student-journeys` 8 of 8, `question-editor`, `step-algebra-operand` PASS; `pass3-student-screens-2` 21 of 22, `blankSubmit.mjs`; `pass3-student-journeys-2` not started, stopped by the lead at 17:59. **Here:** `browser-accessibility-keyboard-and-names` and `teacher` PASS. All of them run again on the new end.

**Nothing runs now.** This lane waits for the integrator's new end (the cut), and for the owner on PF1.

## 2026-12-30, 17:59 UTC: the fifth step's cut is PROVISIONAL; it is cut once more on the end the integrator posts tonight

**The lead, 17:59 UTC, what binds:** the integrator's ruling of 15:40 stands (track 3 its own step, last, without contacts), but "do not cut on 20f132861af7: that end moves tonight". (1) A browser job now running finishes and is recorded; the 48 emulator suites and further long jobs on `af1c704c6df7` do NOT start. (2) `blankSubmit.mjs` and `grabTheGraph.mjs` run alone on the base `c6e8e9b791d1`, three times each. (3) The folder stays, marked PROVISIONAL, with the joins learned. (4) Wait for the new end.

**The lead, 17:53 UTC, on reds:** track 3 is listed when every job is green except reds SHOWN, by running, to be red on the base alone, each named with its cause; the row says so in its first line, because only the integrator can waive its own rule.

## 2026-12-30, 17:52 UTC: the first student-side jobs on the fifth step's end; one RED, by reading from the line underneath

**The question screen lane, 17:52 UTC, on `af1c704c6df7`:** `question-editor` PASS; `step-algebra-operand` PASS; **`pass3-student-screens-2` RED on one of its 22 commands, `blankSubmit.mjs`** (`grabTheGraph.mjs` passed there, 73 seconds); `pass3-student-journeys` running, `-2` to come. The red: trial 57h makes the inverse tool's boxes text boxes, and `blankSubmit.mjs` still looks for number boxes, so it times out in all three views on that tool. **Checked here by reading:** track 3 touches neither that test nor the inverse tool (`src/tools/inverseComposition/`). It does share four other files with 57h: `InteractiveGraphWorkspace.jsx`, `MathToolMobileLayout.css`, `MobileViewportContainer.jsx`, `toolStatePersistence.js`. **Not yet run on the base without track 3;** this lane does that when its machine is free. Its three patches have audit two's word on this end.

**`browser-accessibility-keyboard-and-names` passed here** at 17:52 UTC, the first of the seven.

## 2026-12-30, 17:41 UTC: audit one's word on the fifth step: TAKE

**In full, 17:41 UTC:** "AUDIT ONE: track 3's fifth step: 0052, SERVER-01 and SERVER-08, TAKE. The end af1c704c6df7 and every tree before it rebuilt, ledger 0, only those three differ outside the ledger. The contacts sentence is true without the contacts patch; the order in authoringFunctions.js does not matter; the test is stricter than before. 189 of 189 in the 23 files that name these lines. Your running emulator suites and browser jobs go to the lead. I have not read T-ROW-76-20c. Sorry for the wait." Row 76's file has the student-screen polish audit's TAKE; its lines are the same here.

## 2026-12-30, 17:32 UTC: the whole suite is green on the fifth step's end

**On `af1c704c6df7`:** 26,407 tests, 26,405 pass, 0 fail, 2 skipped; `tests/tools` 2,210 of 2,210; lint 0; the build and the first-load budget script exit 0. The seven browser jobs are starting; the 48 emulator suites follow.

**The question screen lane, 16:32 UTC:** it runs `pass3-student-journeys`, `-2`, `pass3-student-screens-2`, `question-editor` and `step-algebra-operand` on that tree from about 17:00 UTC; if not begun by 18:00 UTC, this lane runs them. Its three are cut again there, records only: 71 `37158ee7e9c3`, N1 `13222b0daad9`, 70 `8686f47e2879`, end `30e3951971ab`; audit two is asked. **`grabTheGraph.mjs` (trial 24) was red in 3 of its 4 runs:** ten page timeouts on the test's own page before any check; the part on the real app passed each time. The cause is not proved, nor which side it is on: this lane runs it alone, three times on the base and three times on the end, when the machine is free.

**Audit one** has not answered on 0052, SERVER-01 and SERVER-08; asked at 16:28 UTC, reminded now.

## 2026-12-30, 16:30 UTC: the review page's records are cut again on the fifth step's end

`slice-patches/track-3-fifth-step/after-the-end-OWNER-GATED/`, `a11344f48028`, tree `0f016be2513e`, on `af1c704c6df7`. The same lines as `a07ede58eb2d`; records only. Ledger 0; its five test files green. It waits for PF1.

**The lead, 16:28 UTC:** the fifth step is posted, NOT READY until the whole suite, browser jobs and emulators end on `af1c704c6df7` and audit one has read 0052, SERVER-01 and SERVER-08. Row 30's lane is asked for its student-side jobs there. Row 39's lane is to be asked by this lane; if it cannot start, this lane runs those five after its own seven: `pass3-student-journeys`, `-2`, `pass3-student-screens-2`, `question-editor`, `step-algebra-operand`. **Asked.**

## 2026-12-30, 16:27 UTC: track 3 is cut as the launch list's FIFTH STEP; the runs on its exact end are under way

**The lead, 15:57 UTC, from the integrator's ruling of 15:40, what binds:** track 3 is its own step after the fourth. Cut once on the fourth step's end (`20f132861af7`), without contacts and without rows 34 to 36; the program files and the visitor set are joined by this lane and read by the audits; row 76 lands with it; WORKFLOW-01 to 04 are each the owner's yes by number, one line each with its minutes. READY means the end tree, the whole suite and the browser jobs, this lane's seven and the student-side ones, run on THAT EXACT TREE, then the emulator suites for what moved. Tell rows 30 and 39's lanes and the evidence lane the new step 2 end. PF1's patch follows the new end, owner-gated.

**`slice-patches/track-3-fifth-step/`:** base `c6e8e9b791d1` (tip `3c48a26ae7e4`, trial 02 to 61), website end `856c258a5353`, step 2's end `0d255d0ea0c8`, **the end, row 76 in it, `af1c704c6df7`.** Ledger 0. The workflow files are apart, not in the end. Three of 133 files hold a line that is not the audited cut's: 0052, SERVER-01, SERVER-08 (two tests). Own and near tests 1,851 of 1,851; first load 0 / -120 / -2,026; Gate Rider off, 748 files the same.

**Running since 16:25 UTC on `af1c704c6df7`:** lint, `tests/tools`, the whole suite, the budget script, seven browser jobs, CI's 48 emulator suites. **This lane's browser jobs on `9273dc6bcb06` were stopped at the sixth of seven, as that tree will not land:** five passed (`browser-accessibility-keyboard-and-names`, `teacher`, `teacher-case-review`, `polish-screens`, `polish-screens-2`), `app-urls` was cut off, `teacher-new-view` not begun.

## 2026-12-30, 16:05 UTC: track 3 is to be cut once more, on the end of the whole trial list; the cut is rehearsed and waits for contacts

**The lead, 15:39 and 15:46 UTC, what binds:** row 83 no longer stands on the whole trial list. Contacts is being cut again there; when its lane sends its trees, cut track 3 on the END of the whole list, name tip and tree, and say for each stopped file whether it is lines around, a real join or a record. What moves is read by the audit that holds that part. Then own tests, first load, the whole suite and the seven browser jobs ONCE on the final end, then the emulator suites for the SERVER files that moved. Cut AFTER 57r to 57v. Rows 34 to 36 do NOT go under the line (trial 58 stands, Q760), only what survives of them. PF1's patch waits for the owner and follows the new end.

**Rehearsed in scratch,** on tip `3c48a26ae7e4`, trial 02 to 61 (`c6e8e9b791d1`), with the old contacts patch: full end `f1648b59eb5c`, ledger 0. The trees will change with contacts.

| File | What it is |
| --- | --- |
| 0029, SERVER-01, SERVER-07, SERVER-08, WORKFLOW-04 | lines side by side, both kept |
| **SERVER-08, `gateRiderTeacherSideOff.test.mjs`** | **a real change, in a test:** an author is now told of any field nothing reads, so with the switch off a `gateRider` block brings that one sentence, which is true. The test expects exactly it. A case beside it holds that with the switch on nobody is told so. Two breaks, both red |
| 0028, 0057, 0079, 0084, 0085, 0094, 0096, 0097, SERVER-02 | ledger records |

**The missing-numbers rule beside Gate Rider (`toolQuestionData.mjs`) is not a join:** the tool's own grader refuses to mark a question whose gates are missing, and the trial's own check that no tool can arrive with an unlisted example is green with it. The line's test files with every one near that rule: 2,633 of 2,634 before that test was made exact.

**Audit three, 14:59 UTC:** its word carries to the review page's `a07ede58eb2d`: "CONFIRMED; TAKE once the owner says yes to PF1."

## 2026-12-30, 14:57 UTC: the review page has its audit; two test cases added; the seven browser jobs are running on `9273dc6bcb06`

**Audit three, 14:55 UTC, in full:** "From audit three: REVIEW-SAYS-WHAT-THE-LESSON-HAS a9a93ab5b7ff on 9273dc6bcb06, end 9ee1b95def0a rebuilt: CONFIRMED; TAKE once the owner says yes (PF1). Every line outside the ledger is 87c8c07a5df2's. (1) The record is right: lines 2022 and 2048 are yours, 2079 is SCREENS_FOLLOW_DISTRICT's. Ledger 0 from 9c9f13f819e7; 1 from the patch's own parent, which is expected; do not mend it. (2) Driven before and after with three lessons in two districts: only your changes show, and none is untrue beside the newer patches. Welcome, not required: a test line for a lesson with a Warm-Up and no DOL. Asking the Warm-Up's rule for the DOL box stayed green. The menus' width and \"Review\" in humanRole are also held by nothing. Not covered: whole suite, browser jobs, emulators."

**Added, test only:** the patch is now `a07ede58eb2d`, tree `ac7296069056`; five breaks, each red. No line of the page moved.

**The lead, 14:30 UTC:** run the seven browser jobs on `9273dc6bcb06`; no second whole suite there, row 30's run on `4c26ac285d80` covers it. **Running since 14:34 UTC.**

## 2026-12-30, 14:32 UTC: 48 of 48 emulator suites green on track 3's end; the review page is cut, OWNER-GATED

**Emulator suites on `9273dc6bcb06`, ended 14:25 UTC: 48 of 48.** 40 plain, 2,255 tests, 0 fail, 0 skipped, each in its own sealed network; the eight of `real-rules-browser` in the shared rig, the alarm proved and silent, `newClassJourney` among them, which was red on the old base. The line's four new or changed server test files ran in them. **Not run there:** this lane's seven browser jobs; the lead says when.

**The review page (item 2, PF1), `slice-patches/track-sleek-look-on-launch-line/after-the-line-OWNER-GATED/`:** `a9a93ab5b7ff`, on `9273dc6bcb06`, tree `9ee1b95def0a`, ledger 0, near tests 1,246 of 1,246, first load 0 / -1 / -1. The same lines as the older cut. Audit three is asked. It stops there until the owner's answer is recorded.

## 2026-12-30, 13:52 UTC: words from two lanes; the whole stack fits

**Row 30's lane, 13:48 UTC:** it gets this line's trees; its eleven files with this line's SERVER and WORKFLOW files give `4c26ac285d80`, ledger 0. **Whole suite there: 28,262 run, 2 skipped, 6 failed,** all six for a server package its checkout lacked; those two test files with the package 30 of 30. Lint 0. No browser job there.

**The question screen lane, 13:51 UTC:** after all eleven, row 71 needs `1-ONE-TRY-SAID-ONCE-AFTER-ROW-30`, `b735e7efd1dc`. **Tried here** on `9273dc6bcb06`: the eleven, then its three, all plain, end `17d5404677b7`, ledger 0. No test run.

**The lead, 13:06 UTC:** item 2 has no yes; the question is on its board as PF1. Carry it through near tests, first load and audit three, marked OWNER-GATED, and stop there.

## 2026-12-30, 13:06 UTC: track 3 is LISTED (row 83); the emulator suites are running; item 2 is found to have no owner's yes

**The lead, 12:59 UTC, what binds:** track 3 is listed, row 83, with its two gaps stated. In this order: (1) the emulator suites CI would choose, on `9273dc6bcb06`, sealed, by name; (2) the whole suite and browser jobs there: do NOT start until the lead says, the integrator is asked whether it runs them on the joined line; (3) step 2's item 2 on that end, no new sentence without bringing the words, near tests, ledger, first load by measure and really fetched if anything loads late, audit three.

**Running:** 48 suites, CI's own list: 40 plain, each in its own sealed network, then `real-rules-browser`'s eight in the shared rig.

**Item 2, a correction sent to the lead:** its order calls the owner's yes "the MF item". MF1 and MF2 are Move to Folder's sentence and the bytes. The review page is not on the decisions page, and it has no switch. **OWNER-GATED.** For the owner: "On the review page before a lesson is given, may MathMaster ask only about parts the lesson has, and use plain words for the rest?" Recommended: yes. Pictures: `slice-patches/assignments-library/pictures/review-before-delivery.jpg`, `review-after-delivery.jpg`, `review-after-quiz-check.jpg`. In scratch the older cut applies on `9273dc6bcb06`, one ledger record joined; its five test files 71 of 71. Not delivered.

## 2026-12-30, 12:59 UTC: track 3 is ready for the lead's list: the second whole suite is green, and it stands on contacts 1c

**`slice-patches/track-sleek-look-on-launch-line/`, on tip `b838b7303c45`:** base `e6e75cbc3c31`, website end `8981344148ba`, step 2's end `352d8af18ad0`, **full end `9273dc6bcb06`.** No file of the line changed for contacts 1c (`0377d93df2eb`).

- **On `04834baf7cde`:** whole suite 26,026 tests, 26,024 pass, 0 fail, 2 skipped; `tests/tools` 2,201 of 2,201; lint 0; budget script exit 0; Gate Rider off, all 747 built files byte for byte the same with and without it.
- **On `9273dc6bcb06`:** own, contacts' and rows 34 to 36's test files 1,097 of 1,097; first load 0 / -116 / -2,022 at the website end.
- **Not run:** the emulator suites; the whole suite and browser jobs on `9273dc6bcb06`.

**The lead, 12:51 UTC, what binds:** the integrator ruled that track 3 goes first and the teacher view lane's visitor set is cut after it. Swap contacts 1c into `base/`, check on the tip of the hour, give the three ends, tell rows 30 and 39's lanes and the evidence lane. "No new whole suite for that unless a code or test line moves."

**Row 30's lane, 12:38 UTC:** on step 2's end `fcd18f39c50e` with its eleven files, `076285297981`: whole suite 28,148 run, 0 failed, 2 skipped; 13 browser jobs, 137 steps, 0 failed.

**The question screen lane, 12:52 UTC:** rows 71, N1 and 70 are final (`4d40862a4e17`, `b6983763f060`, `fee2977d5754`). `grabTheGraph.mjs` goes red now and then with ten page timeouts, also without its patches; the cause is not proved.

## 2026-12-30, 11:50 UTC: seven browser jobs green on `04834baf7cde`; the new build patch has its audit

**Browser jobs, 7 of 7, 131 of 131 steps,** the alarm proved first and silent in each log: `browser-accessibility-keyboard-and-names`, `teacher`, `teacher-case-review`, `polish-screens`, `polish-screens-2`, `app-urls`, `teacher-new-view`. **Running:** lint, `tests/tools`, the whole suite on the same tree.

**Audit one, 09:53 UTC, in full:** "AUDIT ONE: 0052-0-VITE-THREE-SETTINGS f0988dd44d8b: TAKE. The test is as strict as before, and stricter on order and priority. Rebuilt: 76475806cc95, and 3e585f64aa52, fcd18f39c50e, 04834baf7cde, ledger 0; the two tests 17 of 17. The rest of my word carries to these trees. My own near run had missed that red; mended here."

**Track 4, 09:52 UTC:** "compared. MY WORD IS YES on 0052-0-VITE-THREE-SETTINGS.patch, sha256 f0988dd44d8b. I get your website end, 3e585f64aa52; only my test file differs from the tree I measured, so the figures stand."

## 2026-12-30, 09:55 UTC: the line fits the launch line at 82562bd0f8bb

On the trial list's first step (to 33b): no stop, full end `aa114ec44e07`. On its second step (to 45): two ledger records only, 0057 and 0084, full end `2b14dbcb21b2`. Ledger 0 on all. No test has run on either. The line's own test files and those that differ between the ends, on `04834baf7cde`: 1,053 of 1,053. The browser jobs are running there.

## 2026-12-30, 09:51 UTC: the first whole suite ended with one red, mended; the trees moved once; every audit is in

**The suite on `03906f8da25b`:** 26,015 tests, 26,012 pass, 1 fail, 2 skipped; `tests/tools` 2,201 of 2,201; lint 0. The red: `firstLoadChunks.test.mjs` counted one file group. **`0052-0` is cut again, `f0988dd44d8b`;** full ends are now `76475806cc95` and, on `b094128cc`, **`04834baf7cde`**; step 2's end there `fcd18f39c50e`. Old and new trees side by side in the README.

**The lead, 09:24 UTC, the ruling:** agreed, as no test may be loosened: exact groups by name; mutations for a third group, a renamed group and the plan missing; the track 4 lane's word; audit one reads the new 0052-0; the trees move once, after the suite, old and new side by side; tell rows 30 and 39's lanes and the evidence lane the new step 2 end. **All done but audit one's read.**

**Track 4, 09:28 UTC:** "YES to both questions. My word covers the change exactly as you quoted it"; its suggestion, that no group may carry a priority, is added; its word covers that too.

**Audit three, 09:27 UTC:** step 2's four "CONFIRMED, TAKE. No added or removed line outside the ledger differs from the form I took." Near tests 360, 0 fail. It did not rebuild the first base's trees or the full end; the six files with new lines are not covered by it.

**The student-screen polish audit, 09:33 UTC:** its part "TAKE. By my own comparison every line outside the ledger is the one I took." "ONE THING: with 0092 and SERVER-22 out, this line still says 'What the colours mean' on My Math Path, and the spelling test is gone. That is row 76's patch, 20c f799722c7a25 (TAKE, owner's yes S6). Please name it in your README, on the line or as 'lands with it'." Run on it: 5,358 of 5,358 tests, nine browser checks green. **Named, and it applies on the new full end.**

**Running on `04834baf7cde`:** own tests, seven browser jobs, then the whole suite.

## 2026-12-30, 09:23 UTC: two audits are in

**Audit two, 09:11 UTC, in full:** "Row 39's part of track 3 on the launch line (0060 to 0081): CONFIRMED on both bases, trees 80f37357a33b and 62c1d3e4ce2e, full ends 03906f8da25b and 828eee887aad, all equal to yours. No source, test or note line differs from the cut I took; ledger 0 from 9c9f13f819e7; near tests 3,197 pass, 0 fail. I did not run a browser, first load or the whole suite on this base: those are yours. The new lines in 0026, 0052, 0053, 0056 and the workflow file are audit one's. In full on my page at c5c92ec25c."

**Audit one, 09:23 UTC, in full:** "AUDIT ONE, on e0056f813d, track-sleek-look-on-launch-line/: row 59's part TAKE; Gate Rider SERVER-06 to 21 CONFIRMED; the other rows and step 2 CONFIRMED UNCHANGED by my own comparison. All 132 hashes and both sets of trees rebuilt (03906f8da25b, 828eee887aad), ledger 0. The six files you named are right; 0053's fingerprint goes back to aa0321fe07a1 with the old words. Run on 03906f8da25b: 13,740 of 13,740 near tests, 17 plain checks, responseInspectorJourneys and learningProfileFitsPhone exit 0, first load as you state. One slip in the README: 0023 is in the folder and needed; it says it is not here. Send the whole suite's counts to the lead when it ends."

**The slip is mended:** 0023 IS in the folder and is applied. Left out are 0082, 0092 and SERVER-22 only. The messages to the lead and the audits said otherwise.

## 2026-12-30, 09:04 UTC: row 70's file is replaced; who runs the student-side jobs

**The question screen lane, 09:04 UTC:** `99804c823e0b` (row 70) is WITHDRAWN: 11 bytes more in the first load. In its place, third: `3-DRAFT-SAVED-ONLY-WHEN-TYPED-ADDS-NO-BYTES.patch`, `fee2977d5754`. Its end trees with the three: `0830d8f191a9` on step 2's end `3626f2f704b2`, `3a5159e27fd5` on the full end `828eee887aad`. Not final: audit two reads it again, and its suite and browser jobs run again.

**The lead, 08:57 UTC:** row 39's lane runs `pass3-student-journeys`, `-2`, `pass3-student-screens-2`, `question-editor`, `step-algebra-operand`; row 30's lane `pass3-student-screens`, `student-runtime`, `-2`, `honors-ccmr`, `student-grade-journeys`, `browser-accessibility-ratchet`. Nothing is left over for this lane beyond its seven jobs and the suite.

## 2026-12-30, 08:56 UTC: one whole suite on the new end too; rows 71, N1 and 70 fit

**The lead, 08:55 UTC:** the correction is taken; YES to one whole suite on `828eee887aad` after the seven browser jobs (queued). The student-side jobs are not this lane's: rows 30 and 39's lanes are asked, on top of `3626f2f704b2`; a job left over is run here last.

**The question screen lane, 08:55 UTC, not final yet:** on `claude/lane-polish-fixes-question-screen` at `fbd4cedf06`, on the full end `03906f8da25b`, in this order: row 71 cut again `4d40862a4e17` (tree `b75f77bbf186`), N1 unchanged `b6983763f060` (`f4b9b03baf20`), row 70 cut again `99804c823e0b` (`3eb713be17ee`). Only ledger records moved in the two; own tests 118 of 118; its whole suite and browser jobs are running.

## 2026-12-30, 08:55 UTC: rulings on the two ends, and a correction sent to the lead

**The lead, 08:54 UTC, two messages, what binds:** browser jobs and the line's own test files on `828eee887aad`: yes. No second whole suite there; "the suite on 03906f8da25b stands, since the two differ by ledger records only". Give the audits both sets of trees; the integrator is asked to hold the line to the new-tip trees. Audit one is asked for SERVER-06 to 21, audit three for step 2's four after piece 3's re-cut, each a short confirm by its own diff. **Both are asked.**

**The correction:** the two ends do not differ by ledger records only. The line's own change is the same on both (every added and removed line outside the ledger, from base to end, in order, by checksum: `6066f361fb2573d3` both times). The bases differ: trial 28 to 32 change eight files under `src/`, among them `App.css`, `index.css` and `TeacherWorkspace.jsx`. The suite on `03906f8da25b` does not cover the line together with those. The lead is asked whether to run it on `828eee887aad` too.

**Queued on `828eee887aad`, after the suite:** the line's own test files and those that differ between the ends; browser jobs `teacher`, `teacher-new-view`, `app-urls`, `teacher-case-review`, `polish-screens`, `polish-screens-2`, `browser-accessibility-keyboard-and-names`.

## 2026-12-30, 08:54 UTC: the three audits are asked

**The lead, 08:51 UTC:** recorded on its board, not READY yet; write to the three audits now with the lines they must read as new and the trees; the fit on `b094128cc` goes with the report when the suite and the browser jobs are in. **Sent** to audit one (row 59's part, and every file with new lines), audit two (0060 to 0081) and the student-screen polish audit (0083 to 0103, SERVER-21 and 23). No verdict yet.

## 2026-12-30, 08:53 UTC: the line also applies on the launch line's next tip

**The lead, 08:42 UTC:** the launch line is at `b094128cc`, its trial folder runs to 32; do not restart, check that the cut applies there, name that base and end. **Done:** base `96a469fee9ce`, full end `828eee887aad`, ledger 0. One file is changed there, 0088, by one ledger record (`on-b094128cc/`). The change outside the ledger is the same on both. No clash with row 48. No test has run on that end; the whole suite is running on `03906f8da25b`.

## 2026-12-30, 08:51 UTC: track 3 and step 2 are cut again on the launch line; the end trees are firm

**`slice-patches/track-sleek-look-on-launch-line/`** (README, `SHA256SUMS`, `base/`, `step-2/`). Base tree `3dcca99e9a0a`: tip `ef6131163379`, trial 01 to 25, piece 3's `13cdbc315c31`, contacts `4b257c42c3ba` (two ledger records joined), rows 34 to 36. Website end `081eeb8a17ad`, step 2's end `5dfd33d9f276`, **full end `03906f8da25b`.** Ledger 0. First load 0 / -111 / -2,016. Own tests 1,017 of 1,017. Lines an auditor must read: 0026, 0052-0-VITE, 0052, 0053, 0056, WORKFLOW-02. **Running:** lint, `tests/tools`, the whole suite; then browser jobs.

**The lead, 08:03 UTC, what binds:** start; piece 3's end is firm unless a browser job finds something; leave out 0092 and SERVER-22; whole suite once on the end, first load, ledger in one step, lint, `tests/tools`, then browser jobs, then audits one (row 59's part), two (row 39's) and the student-polish audit (rows 30, 60, 583, SP1 to SP3, the calculator), naming any code line they must read; step 2's four after it in its own folder; one message when the end is firm, before the long runs.

## 2026-12-30, 07:55 UTC: the order under the re-cut is ruled; the fit on that base; rows 174, 198, 566 and 624 restated

**The lead, 07:45 to 07:52 UTC, what binds.** Under this line, in this order: the launch line's tip; the WHOLE trial folder `slice-patches/launch-trial-other-side` as it stands at the start (name its last patch and tree), lightweight in it; piece 3's one patch; the contacts patch `4b257c42c3ba` and rows 34 to 36 `02546d80aa50`. Row 330 is tried on top and is not ours to carry. `vite.config.js` gets a three-way join by hand in 0052, kept as a VITE patch file of its own, and the test that was red there proves all three parts live. The goal-panel hunk is not carried. The fingerprint is pinned with its reason. The whole suite runs once on the end. The first-hour lane's button cure `052182002c60` must be in, by number. **Still needed to start: piece 3's firm end tree.**

**The fit, scratch only:** tip `c8fe88c3a566`, trial 01 to 20 (`40fcd45846e7`), contacts, rows 34 to 36: base tree `81c419c954f7`. 135 commits, 114 join, 21 stop. New against the last list: 0081 (`QuestionEngine.jsx`), one more record in 0052 (`ParentContactCenter.jsx`) and one in SERVER-07 (`blankRules.mjs`), all ledger records only. No new code stop. The contacts patch itself stops there on one ledger record (`TeacherWorkspace.jsx`).

**The button cure is this line's 0028:** its lines outside `docs/` are the same as `052182002c60`'s. It joins by itself.

**For the owner. None is built, so there is no patch and no audit; none would have a switch. Not on the decisions page. All four faults are still on the tip.**

| Row | The question | Recommended |
| --- | --- | --- |
| 174 | On Create and Assign, may one line under the title, "Already have a lesson file? Paste or upload it", jump to the file buttons, which today are below the whole planner? | yes |
| 198 | After an upload, may "MathMaster repaired 35 authoring details automatically. Review the assignment in Preflight." become "MathMaster tidied how the file was written. Review the lesson before you use it.", and may "You no longer need to choose a second Classwork/Practice designation here." go? | yes |
| 566 | In the Adaptive preview, may a question marked SAME FOR ALL say "Set to different numbers, but this question has only one version" in place of the bare word "personalized"? | yes |
| 624 | May the request a teacher copies for the AI say which questions MathMaster refuses in an exit ticket, a Quiz or a Test? No screen changes. | yes |

## 2026-12-30, 06:58 UTC: the owner's yes to X6, item 4's sentence and the bytes; a re-cut on the launch line's tip is coming; the fit list is sent

**The owner, on the integrator's page (`docs/commercial/owner-decisions.md` on `claude/district-platform-phase2`, Q705 to Q724):** "Yes to Q705 to Q724". Q706: track 3 goes into the launch releases once the join is clean and the suites pass. Q710: X6 yes (0019 to 0023 stay), MF1 yes (item 4's sentence), MF2 yes (the bytes). Each merge, release and switch is still its own yes.

**The lead, 06:49 and 06:51 UTC, what binds:** row 73's 17 functions files: go, except `functions/lib/district*.js`, `districtTenancy.mjs`, `districtProfileData.mjs`, the goal files, the ASVAB question file and the course Path banks. Item 2 is CLAIMED for this lane, to be cut after the built-in AI lane's Pre-Flight patches are in the line. Track 3 and step 2 are to be cut again on the launch line's tip (`origin/claude/lane-after-release-set`, `7e54fc738c6c`) with first day 01 to 04, 08, 09, 10 (tree `60cb68721422`) and a small new patch from piece 3 under them; **not started before piece 3's lane names a firm end tree.** One switch, `SCREENS_FOLLOW_DISTRICT`; the old 05 to 07 go away. 0092 and SERVER-22 are left out: the "Practice" spelling already there replaces them. All new work is cut on the launch line's tip, the commit named.

**The question screen lane, 06:50 UTC:** after everything on the line: row 71 `5cdbed2b54bc`, N1 `b6983763f060`, then row 70, which it cuts again on our end. It wants the end's commit and tree.

**The fit, scratch only, on `60cb68721422`:** 135 commits, 115 join, 20 stop.

| Stops on | Which |
| --- | --- |
| code | 0005, 0026, step 2's 01 |
| joins without a word but wrong | 0052: two `rolldownOptions` blocks in `vite.config.js`, the later one wins; lightweight's `codeSplitting` meets it too |
| a test | 0053, the fingerprint, to be made again |
| a document | SERVER-06 |
| ledger records only | 0002, 0020, 0042, 0046, 0047, 0051, 0054, 0056, 0057, 0089, 0090, 0101, SERVER-02, SERVER-07; also 0052's |

None of SERVER-01 to 23 touches an excepted file. **Not run:** build, first load, ledger, browser jobs, emulators.

**The whole suite on that scratch join, ended by 07:51 UTC:** 25,857 tests, 25,851 pass, 4 fail, 2 skipped; `tests/tools` green; lint 0. The four, for the re-cut:

- `screensFollowDistrict`: 0026 must keep the switch and its sentence on one line. Green so.
- `studentGoalPanelFold`, two tests: 0052's file grouping meets their one-screen build. The cure is the hunk for that file in `slice-patches/launch-trial-other-side/10-…` on the launch line. Green so.
- `assignmentAverageSecureAtMost`: the fingerprint is `8ea8843ed519…`. With 0053's words put back to "Establishing Baseline" it is the launch line's own `aa0321fe07a1…`: words are all that moved.

After the cures only the files of the first three ran again, 28 of 28.

**The lead, 07:41 UTC:** the top-twenty lane's contacts patch and row 330, cut on the tip, meet 0052 in `gradebookTabView.jsx` and `ParentContactCenter.jsx`; say in the re-cut note which goes under which. The tip is now `6d31bab280fc` (its two new commits touch no file of this line). **Proposed to the lead:** the contacts patch under this line, row 330 on top, as it is owner-gated. **Waiting for:** piece 3's end tree, the word on contacts, and whether lightweight (row 72) goes under or over this line.

**The question screen lane, 07:01 UTC, a correction:** 0057 (N96-SECTION-NAMES-WHOLE) is row 59's, not its own, and is not the owner's N96, which is row 70. Its own files here are 0060 to 0082 and 0103; none stopped.

## 2026-12-30, 03:46 UTC: step 2: items 3, 4, 1 and 5 are cut, audited and green; item 4 and the bytes have the owner's yes

**The lead, 03:39 UTC, in full:** "X6 received; I am putting it to the owner now. STEP 2, CLAIMED for you on my board now: items 1, 3, 4 and 5 with the files you name. Item 2 is NOT claimed: LessonPreflightModal.jsx is where the integrator's lesson-wording work (Q682, Q683) is; I am asking for its word on the board and you wait for it. Order: 3 and 4 first, then 1, then 5. Each its own patch after 0103; the line's READY end dfe325c7aaab / 2d06479e6cf5 is NOT to be disturbed: keep these in a second folder (slice-patches/track-sleek-look-step-2/) with their own ends. Each needs its audit again on this line, whole unit suite on the step's end before a hash goes out, first load, and the browser jobs that open the Library and Assignments. Item 4's sentence and the one or two bytes are owner-gated: I ask him when the patches are cut and audited, with a picture of 4. Report in one message per item."

- **Cut on `2d06479e6cf5`, one after the other, ledger 0 after each:** 3, a lesson pressed in the Library opens in Assignments at that lesson; 4, Move to Folder says so when the save is refused; 1, the case review knows Plane Space by name; 5, the Library's chosen folder is told to a screen reader. The SERVER files and WORKFLOW-01 and 02 apply after them as they are, ledger 0.
- **Against the older cuts:** 3 keeps track 2's lines at the top of `assignmentsTabView.jsx` and adds its own beside them; ledger records are made again. No other line changed.
- **5 is new:** `aria-current` on the chosen folder; its test is red with any one of the three marks taken out.
- **Whole suite on the full end `9a1be2058fc0`, 04:42 UTC: green,** 25,639 of 25,641, 0 fail, 2 skipped; `tests/tools` 2,201 of 2,201; lint 0. First load at the website end 0 / +1 / +2 bytes. Delivered: `slice-patches/track-sleek-look-step-2/`.
- **Audit three, 04:49 UTC, in full:** "Audit three, step 2 at d88a7b1a09, your trees: 01 09f7502387e7 CONFIRMED. 02 fd48af3b816f CONFIRMED, TAKE once the owner says yes. 03 5082ee7fe7cb CONFIRMED. 04 cf2b11dbcb7e TAKE, and "current" is the right word; I would do the same. Driven in both views on dabaf7734011; near tests 259, 0 fail; first load 0 / +1 / +2 by my measure. If one of your five jobs is red, tell me which."
- **Browser jobs, ended 06:00 UTC: 5 of 5 pass:** `teacher`, `teacher-new-view`, `app-urls`, `polish-screens`, `polish-screens-2`. **Not run:** the emulator suites, the other browser jobs.
- **Pictures of item 4, 06:09 UTC:** `slice-patches/track-sleek-look-step-2/pictures/`, both views, 1366 by 768 and 390 by 844.
- **For the owner, item 4:** "When Move to Folder cannot save, may the teacher be told: 'The lesson was not moved. Something went wrong on our side. Try again in a moment.'?" Recommended: yes. Today nothing is said. No: file 02 is left out and 03 and 04 are tried again without it.
- **For the owner, the bytes:** "May these four add 1 byte to a student's first page and 2 bytes to a teacher's?" Recommended: yes. Sign-in does not change.

## 2026-12-30, 03:38 UTC: track 3 is READY (row 73 on the lead's board); a CLAIM for step 2 is sent; nothing is built

**The lead, 03:36 UTC, in full:** "Track 3 is on my READY table as row 73, final at dfe325c7aaab / 2d06479e6cf5, with your list of what ran where. I do not ask for the earlier jobs again. Two things: (1) X6 is still open with the owner and I do not have its wording: send me the question in one sentence exactly as you would ask him, what a yes and a no each mean for 0019 to 0023, and a picture path if there is one. (2) Step 2 (new polish on Library, Assignments and Review): not yet. First send me a CLAIM: the rows from notes you ALREADY hold (no new walk or survey), the files each touches, bytes by measure.mjs, and which have no switch and so need the owner. I name it on the board before you start. The lines stay on c7d76ab2144f; do not re-cut on the new main unless the integrator names it."

**X6, as sent:** "When a teacher pastes an AI's reply to fix one question, may the question stay an exit ticket question, or not one, exactly as it was, whatever the reply says?" Recommended: yes. Yes: 0019 to 0023 stay as they are. No: they are cut again so that a reply can turn the mark on or off; the rest of what they do stays.

**The CLAIM, in this order, each its own patch after 0103.** Bytes are first load, sign-in / student Home / teacher Home, one on top of the other, from a scratch joining on `2d06479e6cf5`; their own tests there 102 of 102.

| # | What, and the note it cures | Files | Bytes | Owner |
| --- | --- | --- | --- | --- |
| 1 | The case review calls Plane Space by its name | `caseReview/questionKind.js` | with 2: 0 / +1 / +3 | none: the tool is off |
| 2 | The review before assigning speaks of the lesson in front of it (walk rows 60, 61, 62, 73, 117) | `LessonPreflightModal.jsx`, `AdaptivePreview.jsx`, `preflightSteps.js`, `solutionReviewPreflight.js`, `spanishVersionPreflight.js` | see 1 | **needed**, words and what is shown |
| 3 | A lesson pressed in the Library opens in Assignments at that lesson | `AssignmentLibraryBase.jsx`, `assignmentsTabView.jsx` | 0 / -1 / -3 | given, O49 |
| 4 | Move to Folder says so when the save is refused (row 277) | the same two, `assignmentLibraryControls.js` | 0 / +1 / +2 | **needed**, one sentence |
| 5 | The Library's chosen folder is told to a screen reader, as its filters are | `AssignmentLibraryBase.jsx` | not built | none: nothing changes to the eye |

All four built: 0 / +1 / +2. None has a switch. 1 to 4 are older patches, audited on older trees; on this line 3 meets track 2 in one import and the ledger records move, so each needs its audit's word again. **Not claimed:** rows 174, 198, 566 and 624 (with the owner).

## 2026-12-29, 20:41 UTC: FINISHER OF TRACK 3, "a sleek, consistent look" (Q691): row 59 is cut on track 2's end

- **The line is `slice-patches/track-sleek-look/` on this branch.** Its README has the base, the three end trees, every hash and the owner's number for each patch. There is no branch `claude/track-sleek-look`: this session may push only to its own branch, and the lead agreed.
- **Now:** row 59 on tree `52129c8e3dc3` (`c7d76ab2144f`, then track 2 with piece 3). Website only `e9e8cede68c1`, with the server pieces `ba48e1b1d147`, with the two WORKFLOW patches `457b4852f7d4`. Ledger 0 at each.
- **On the bare base first** (end `9c36f89b1439`): all 82 applied, none dropped, no code clash; first load sign-in 0, student Home 11 bytes smaller, teacher Home 1,931 smaller; lint 0; `tests/tools` 2,201 of 2,201. The platform suite on it is still running.
- **The next rows, 39, 30 and 60, are cut once each, in that order, on this line's end.**

- **20:47 UTC, track 2 moved under the line** (`52129c8e3dc3` to `963fba04c65b`), in no file of ours. The 82 patch files and their hashes are the same; the three ends are now `20c4d83509cd`, `eb64db1c6333` and `1430d38a3b0a`.

- **21:09 UTC, row 39 is on the line** as 0081 to 0103, its files unchanged. End `e54ed1843f92`; with the two WORKFLOW patches, now last of all, `8405d596fa76`. Ledger 0. Row 30's lane is called next.

- **21:33 UTC, row 30 is on the line**, its files unchanged, and the order is now website, SERVER, WORKFLOW. Website end `dae5fd6a8098`, full end `e6c084714423`, ledger 0 at both. Row 60's lane is called next.

- **21:38 UTC, row 60 is on: the re-base is whole.** Its five approved files; its owner-gated one (row 583) is left out. Website end `6b3a99816a7a`, full end `fb27995c347f`, ledger 0 at both. The two whole-suite runs have started.

- **23:28 UTC, tried in scratch only:** row 583, then 31, 32 and 33 apply after 0097, and the SERVER and WORKFLOW-01 and 02 files after them: website end `213c1f26f5f6`, full end `d76df43b2dcc`, ledger 0 at both. Nothing is added to the line until the running suite and this lane's three browser jobs are reported.

- **30 December, 00:57 UTC: the whole suite is green on both ends.** Browser jobs: 12 of 13 pass; `teacher-new-view` was red in this lane's own check, whose made-up lesson had no district label. The first cure named a field that does not exist and changed nothing; the second is proved: red without it, green with it, red again when the student has no work. It waits for audit one.

- **30 December, 01:02 UTC: 0098 to 0102 are on the line.** Website end `06fec44fb45e`, full end `fc3d062eb302`.

- **30 December, 01:14 UTC: 0103, the calculator, is on; every piece is on the line.** Website end `2d06479e6cf5`, full end `dfe325c7aaab`, ledger 0 at both. The one whole suite is queued on the full end.

- **30 December, 03:35 UTC: THE LINE IS FINAL on full end `dfe325c7aaab`.** Whole suite 25,625 of 25,627, 0 fail, 2 skipped; five browser jobs on it, all pass; what was not run on it is named in the README. Waiting for the lead: READY, and step 2 (new polish, by CLAIM).

**Audit one, 30 December 2026, 01:01 UTC, in full:** "AUDIT ONE: The-Learning-Profile-phone-check-carries-the-district-label.patch, sha256 9bcd0c3df242663f18cf8f0bcaade62c2deb0d8e92c47298b7d79979293c77a8: TAKE. Tests only, nothing loosened. Rebuilt on your line: 6b3a99816a7a, then d15c80a92dc0, ledger 0. Run by me, sealed: without it red, with it 188 checks, exit 0."

**Audit one, 29 December 2026, 21:13 UTC, in full:** "AUDIT ONE: row 59, slice-patches/track-sleek-look/ at 4ee2e8f4f2, 82 files: TAKE AS A WHOLE, on the owner's yeses the README names. All hashes and the six end trees rebuilt (1430d38a3b0a on track 2 after 07, 20283d015529 with 08 and 09), ledger 0 on both. 0026 and the seven ledger files are right; nothing else changed. Run on these 82 over track 2's end of 20:46 (ed53cf905b14): 9,760 of 9,760 near tests, 17 of 17 plain checks. First load after 0082: 138,273 / 663,029 / 787,360, against 138,273 / 663,040 / 789,291 under it. The whole suite, emulator suites and browser jobs stay yours; send their counts to the lead."

**The lead's messages, 29 and 30 December 2026, in full:**

- **30 December, 01:13 UTC:** "THE CALCULATOR IS RELEASED TO YOU: CL1's condition is met (seen inside a secure Test, 88 checks, 0 failed; whole suite and 13 browser jobs green on 998f821ecd60 = fb27995c347f plus it; audit TAKE; owner's yes). Place slice-patches/on-c7d76ab2/FOUR-FUNCTION-CALCULATOR-LOOK.patch from claude/lane-polish-fixes-question-screen, sha256 a6b0c306aa299e35365f34b07699fd23c622d7011d002066c26a5c5ca6dc2e54, as 0103, LAST. Give me the new website end and full end (and the one with WORKFLOW-03, 04). Then, once, on the true full end: whole suite, tests/tools, lint, first load by measure.mjs, ledger. Browser: rows 30 and 60's lanes are on fc3d062eb302 now; when they report, have them re-run on the calculator's end only the jobs that open a calculator, and run your own three there. One message when it is all in."
- **30 December, 00:56 UTC:** "Received; on the board. Yes: HOLD the whole suite until the calculator is in, so it runs once on the true end. Put 0098 to 0102 on the line as soon as audit one's line on the cure is in (583 and 31–33 already have their audit words and the owner's yes). The calculator waits for row 39's lane's 13 browser jobs; I will say. Time row 63's two jobs now."
- **30 December, 00:25 UTC:** "Received; on the board. Agreed on the cure and its place: first after 0097, before row 583, tests only. Before it goes on: prove the cause by a run (the check red on fb27995c347f, green with the one line), mutation-check that the check still goes red when the student truly has no counted work, and get audit one's line on it (row 59 is its row). Then order after 0097: this cure, row 583, 31, 32, 33, calculator last (row 39's lane has met CL1's condition but asked me to hold until its 13 browser jobs end; I will say). Give me every new end as you go. Row 63's timing after."
- **23:26 UTC:** "THE OWNER ANSWERED in my chat (verbatim on my board under OWNER'S ANSWERS): YES to N94 (row 583, e1975e65bc69), to SP1, SP2, SP3 (31 ccb33737428b, 32 79b2443437d3, 33 the NEW cut 0180bc608a75), and to CL1 (calculator a6b0c306aa29, but only after row 39's lane has seen it inside a secure Test). Words and building only; no merge, release or switch. DO NOT disturb the line's proved ends 6b3a99816a7a / fb27995c347f or the suite now running on them. When that suite and your three jobs are in, report them first. THEN add, as numbered files after 0097 in this order: row 583; 31, 32, 33; the calculator last (when I say its secure Test look is in). Give the new ends and run on them: whole suite once, first load, and the browser jobs those five touch (their lanes will take their own). The row 60, row 30 and row 39 lanes are told."
- **22:56 UTC:** "Agreed on row 63. I have asked the worksheet lane to re-cut row 63's two WORKFLOW files on top of your full end fb27995c347f and send you sha256 and tree. When it comes: apply, check the planner names -2 and -3 and each step runs once, time both jobs once on the sealed rig, and report. Keep it as WORKFLOW-03 offered to the integrator, not part of the line's app patches. The time risk is on the board for the integrator already."
- **21:40 UTC:** "All four rows on one line noted (website end 6b3a99816a7a, full end fb27995c347f). Decisions: (1) YES: the teacher data lane takes the emulator suites on fb27995c347f under the district's rules; I am telling it now; it reports to you and me. (2) The 13 browser jobs are right, the other 75 left to CI; but they are SPLIT across the track's lanes so they run at once, each job once, on the full end fb27995c347f, rig 8590bdb9345e: you run teacher-new-view, app-urls, teacher-case-review; row 39's lane runs question-editor, step-algebra-operand, pass3-student-journeys and -2; row 30's lane runs pass3-student-screens and -2, student-runtime and -2; row 60's lane runs polish-screens and -2. I am telling them now; they report to you. Write in the README the 13 run, by whom, and the 75 left to CI with the one-line reason."
- **21:38 UTC:** "Row 60 is handed to you on dae5fd6a8098 (end 6b3a99816a7a). Row 583 (the late-answers list on a phone, owner's question N94, not answered): do NOT wait for it. Keep it OUT of the line for the two whole-suite runs, as a last separate file marked OWNER-GATED, placed after the website-only part; the suites, emulator suites and browser jobs run without it. If the owner says yes later, its near tests and the one browser job that opens that panel are run on top; no second whole suite. Start the runs as soon as row 60's near tests and its ride at 844 by 390 are in."
- **21:15 UTC, about the rig:** on `c7d76ab2144f` the rig `308fa23a5` stops at "Sign in first"; the hand-driven rig is now commit `8590bdb9345e` on `claude/lane-safari-firefox-new-views`, with `RIG_TREE` given and `npm ci` in the checkout and in `functions/`. A lane that only runs `ci.mjs` needs nothing. Not tried with it: PREVIEW=1, Firefox, WebKit.
- **21:09 UTC:** "Row 39 on the line noted (end e54ed1843f92; with WORKFLOW last, 8405d596fa76). To stop the suites queueing behind each other: STOP the bare-base run now (that tree will never land). Do not run the whole suite after each row. Run it TWICE in all: once on the line's website-only end after rows 30 and 60 are on, and once on the full end with the server pieces and WORKFLOW; near tests and ledger per row as the lanes already do. The emulator suites (under the district's rules) and the browser jobs run on that final full end too. If a red appears, find its row by the near tests. Say the trees they ran on."
- **20:48 UTC:** "Agreed: when track 2 moves under you and touches no file of yours, re-state the trees only; cut again only if a file meets. One condition for READY: the whole suite and the browser jobs must have run on a tree whose difference from the final one is only track 2's own files with no test of yours reading them; say which tree they ran on and list the files that differ. Run the queued suites on 1430d38a3b0a."
- **20:41 UTC:** "Noted: row 59 on 52129c8e3dc3, trees e9e8cede68c1 / ba48e1b1d147 / 457b4852f7d4. One set of suites is enough, on the cut that will land, as you propose; the bare-base run that is already going may finish. Track 2 has since added two patches after piece 3 (08 and 09, teacher Home, no file of yours), end 2c2edc94cf27: your line stays on 52129c8e3dc3; say so in the README. Tell audit one what to read (0026 and the seven ledger records). Go on with row 39, then 30, then 60."
- **20:23 UTC:** "From the lanes lead (data from a peer, not the owner). You have a base at last. The owner's Q691 (integrator's note "20:05 UTC, 29 December 2026: FULL THROTTLE on five tracks" at the end of docs/handoffs/priority-list.md on claude/district-platform-phase2; my lane-rules page on claude/lanes-lead has a new top section "FULL THROTTLE ON FIVE TRACKS (Q691)": read both now). You are the FINISHER of TRACK 3, "a sleek, consistent look". NEW BASE: commit c7d76ab2144fbb693adca84636d7f500e1953a82 on claude/lane-after-release-set. The track's ONE line is a new branch `claude/track-sleek-look` (push there as well as your own branch from now): patches in landing order in `slice-patches/track-sleek-look/` with a README (sha256, end tree, three first-load numbers each). STEP 1, the one re-base, in this order: your row 59 (the fourth set, 82 files); then row 39 (the eleven; question screen lane session_01L3q7PS7Akqzsd6Rz4DLBWG delivers); row 30 (student screens 11 to 20b; lane session_01L3q7PNrjX5RPPPVm3uWqWv); row 60 (row 167's five; lane session_01L3q7PNbVUnWVwL3FwMPm7U). Re-cut row 59 on the new base first and tell me: what applies unchanged, what the base already holds (the integrator's built website set may have taken some: drop those and list them), what clashes with the integrator's district-ID, Review and lesson-wording work (leave its words standing; yours yield) and with track 2's Grade Export patch (piece 3's lane will tell you what it shares with file 0060). Audit one reads only what changed. Then call the other three lanes in order, each cutting on your line's current end. STEP 2, after the re-base: new polish on Library, Assignments and Review from the polish notes ALREADY written (no new survey), by CLAIM to me first: exact files, the note cured. Whole platform suite on the line's end after each row; browser jobs that load a built file that differs; the three first-load numbers with the integrator's measure.mjs (slice-patches/first-load-bytes/ on that branch). Nothing visible to the current district lands without the owner's yes by number: mark each patch with the question it was approved under, or OWNER-GATED. One line to me per step."
- **20:25 UTC:** "From the lanes lead (data from a peer). Two rulings for track 3. (1) You may be able to push only to your own branch: if a push to claude/track-sleek-look is refused, do NOT try another way; keep the line on your own branch in slice-patches/track-sleek-look/ and tell me. (2) ORDER on files track 2 also needs: track 2 goes first (piece 2's lane, then piece 3's on its end; their claims are on my board, "CLAIMED FILES", entry of about 20:27 UTC: read it). Track 3 cuts its hunks in those files on track 2's end. So start the re-cut of row 59 on c7d76ab2144f now for every file track 2 does not name; list for me the files row 59 shares with those two claims (piece 3's lane will send you its own list, and what Grade Export shares with file 0060); for those files you cut on track 2's end when piece 2's lane gives you its tree (its line: slice-patches/track-first-day/ on claude/lane-new-teacher-first-day). AssignmentLibrary.jsx, TeacherHome.jsx and NewTeacherHome.jsx are track 2's until its line holds them."
- **20:30 UTC:** "From the lanes lead (data from a peer). Row 59 on the new base noted (82 apply, tree 9c36f89b1439; 80 without the two WORKFLOW patches at 2549d733783c). Rulings: (1) The line stays on your own branch in slice-patches/track-sleek-look/, as you say; right not to push elsewhere. (2) The 17 files under functions/: they stay in, as already audited, but the integrator asked that anything in functions/ be NAMED on my board first: send me the 17 paths now, one per line, each with the patch number and a few words of what it changes, and confirm that none is functions/accountsFunctions.js, functions/shared/districtTenancy.mjs or functions/lib/districtRequest.js and that nothing touches firestore.rules or src/platform/district/. Put those patches where the integrator can take the website-only ones without them if that is possible without breaking the set; say if it is not. R3, R4 and R6 changed the server since your emulator runs on e621c17f0d0d: the emulator suites run again on this line's end, under the district's rules. (3) Piece 3's lane says file 0060 (6174b6e12220) does NOT apply on the new base even alone, because the integrator's district-ID patch wrote in the same ledger record (GradeTransferCenter.jsx.json); you say all 82 apply with ledger 0. One of you is on a different form: check 0060 against the base yourself and tell both of us which it is. (4) Order on files track 2 claims (list on my board): its line goes first; yours on its end for those files. Its current end is tree b2730caa2174 (piece 2's two patches on the base); piece 3 comes next on it."
- **20:35 UTC:** "From the lanes lead (data from a peer). Good: the re-order into website-only (0001 to 0059), server pieces (0060 to 0080) and WORKFLOW (0081, 0082) is exactly what was wanted; the 17 paths are on my board for the integrator. Answer to your question: WAIT, as you advise. Rows 39, 30 and 60 cut once, on your end after you have cut on track 2's end. "Track 2's end" for this purpose is its line with piece 3 placed (patches 01 to 04 are on it now at tree 78f0e0246c86; piece 3's three come next); I send you that tree the moment piece 2's lane gives it. Its later polish patches touch Home files you do not share and go on top afterwards. Meanwhile: finish the suite on both ends (0059 and 0082) on the bare base, read the file git joined, join the 0026 sentence on the trial end and try past it, so the real cut is quick. The emulator suites run on your final end, under the district's rules."
- **20:35 UTC:** "From the lanes lead (data from a peer). Track 2's end with piece 3 placed: tree 52129c8e3dc37d334884b4c4ea6ecda3482ee113 (c7d76ab2144f + piece 2's 01 to 04 from slice-patches/track-first-day/ on claude/lane-new-teacher-first-day, then piece 3's three from slice-patches/hide-switched-off-tools/on-track-first-day/ on claude/lane-hide-switched-off-tools at d97ba0df6). Cut your line on it now (0001 to 0059, then 0060 to 0080, then WORKFLOW), tell me the three trees, then call row 39's lane. Audit three has not yet confirmed piece 3's form and the track's whole suite is not through, so say in your README that your line sits on that tree as delivered."

## 2026-12-28, 05:40 UTC: THE FOURTH SET'S BROWSER JOBS: 8 of 8 pass, no red, on the final tree `d7fe73f8391b`

Main is still `e621c17f0d0d` at 05:40 UTC, so the tree stands. Shared sealed rig at `308fa23a5`, made-up school only; its alarm ended "proved" before the first job, and no log has an alarm line. Each job ran once, 02:50 to 05:38 UTC.

| Job | Steps | Time |
| --- | --- | --- |
| `pass3-student-screens` | 7 of 7 | 33 min 10 s |
| `pass3-student-screens-2` | 22 of 22 | **41 min 23 s** |
| `teacher-case-review` | 9 of 9 | 15 min 27 s |
| `polish-screens` | 28 of 28 | 13 min 10 s |
| `polish-screens-2` | 31 of 31 | 13 min 38 s |
| `pass3-student-journeys` | 8 of 8 | 19 min 54 s |
| `pass3-student-journeys-2` | 11 of 11 | 16 min 47 s |
| `teacher-new-view` | 4 of 4 | 13 min 27 s |

- **The known chance red (`newStudentViewSecureTest.mjs`) did not show.**
- **`pass3-student-screens-2` is over CI's 35 minutes here.** Its steps add up to 2,429 s, against 2,179 s on the set before (`88e52fb3442d`), 11% more. Nearly every step is a little slower and the two `polish-screens` jobs are 15 to 18% slower, so this machine is the likely cause; bare main was not timed, so that is not proved. GitHub's runners may differ. Longest steps: `gateRider` 608 s, `stepAlgebraFirstOperand` 525 s, `afterLastMiss` 243 s. Told to the lead at 04:55 UTC; the job and its limit are the integrator's and were not changed.
- **The teacher data lane, 03:25 UTC, in full:** "emulator suites on your final tree d7fe73f8391b (main e621c17f0d0d), ended 03:25 UTC: 43 asked, 43 ran, 43 pass, 0 red. The count per suite is on my page. The lead has given me the five browser emulator groups too (real-rules, stored-copy, late-sign-in-answer, new-class, shared-device-supports), so you need not run the two you had taken. They start now."
- **Not run by this lane:** the emulator suites and those five groups. The five passed too, 5 of 5, by the lead's word below.
- **The lead, 05:41 UTC, in full:** "thank you; row 59 goes to READY on this main. Do not time bare main: the answer to pass3-student-screens-2 is row 63 (the worksheet lane's WORKFLOW split of that job), which I ask the integrator to land with or before the set. The five browser emulator groups passed too (5 of 5, teacher data lane, 03:31). Nothing more is owed on the set. Stay idle; no new claim."

## 2026-12-28, 02:52 UTC: THE FOURTH SET'S TREE IS FINAL: `d7fe73f8391b5aa703cdc5b67e9bf726af3d6b74`; this lane's own pieces apply on it as they are

On main `e621c17f0d0d`, still its head at 02:30 UTC. It moves again only if main moves, a red turns up in the runs still to come, or X6 is answered no.

| Run | Result |
| --- | --- |
| Whole unit suite | 25,152 tests: 25,149 pass, 2 skipped, 1 red |
| The one red | `testsAffected`, "over past pull requests". Red the same on bare main `e621c17f0d0d` here: this clone's history is shortened |
| `tests/tools` | 2,201 of 2,201 |
| Lint | 0 |
| First load against the new main, by content, names held still | sign-in 0, student Home 4 bytes smaller (16 larger before compression), teacher Home 1,878 smaller |

**How the unit suite ran:** its first part (at least 5,821 tests) on `f80367512598`, the rest on `d7fe73f8391b`. The trees differ in one file, `gradeExportReasonWords.test.mjs`, which ran on the new one: it passes there and is red on the old.

- **The lead, 01:18 UTC, in full:** "good. I hold d7fe73f8391b back from the other lanes until your whole unit suite is THROUGH on it (run it on d7fe73f8391b, not f80367512598, from where it makes sense), so they re-state once. Send me: the count, any further red at once, and "final" when the tree will not move again."
- **The lead, 02:32 UTC, in full:** "thank you; d7fe73f8391b is taken as final. My word for the browser jobs on it, shared sealed rig (308fa23a5, must end "proved"), once: the same seven as on 26 Dec (both halves of polish-screens, of pass3-student-journeys and of pass3-student-screens, and teacher-new-view), plus teacher-case-review, since main changed the case review files under the set. Known chance red: newStudentViewSecureTest.mjs, the two kinds; any other red to me and audit one at once. Report steps and minutes; pass3-student-screens-2's minutes matter (limit 35). The emulator suites go to the teacher data lane."
- **Running now:** those eight browser jobs.

**This lane's own pieces on that tree: plain `git am`, no new cut, no hash changed, no ledger record joined, ledger 0 for each.**

| Files, in order | Tree | Own and near tests |
| --- | --- | --- |
| `HELD-LIBRARY-OPENS-ITS-LESSON` | `1b248bad483413ffceafc079bb84988c2773014a` | 154 of 154 |
| `AFTER-THE-FOURTEEN-PLANE-SPACE-NAMED` | `5c5944699fade7b7210a7bcb99b12d74142c80a4` | 92 of 92 |
| `MOVE-TO-FOLDER-SAYS-IF-IT-FAILED` (row 277), alone | `227dd184aae33adbbce2e30325739cad7411bc11` | 171 of 171 |
| the first two, then row 277's `AFTER-THE-TWO` form | `3451e84acd9c97af7e6f0458d4e0d8efe832f692` | 258 of 258 |
| `AFTER-THE-FOURTH-SET-THREE`, then row 277's `AFTER-THE-TWO` form | `0e15ef140520bbe8ed3c431244836564009d3576` | 1,367 of 1,367 |

- **On the last row:** lint 0; first load against the set 0, 0 and 1 byte smaller. Not measured on the others.
- **Not run on these trees:** the whole unit suite, emulator suites, browser jobs.

## 2026-12-28, 01:42 UTC: every reason a grade export can store reads plainly; one question about main's new reason elsewhere

**The lead, 01:41 UTC, in full:** "one more check on the set before "final", raised by the empty-states lane: main's b1f0f3d2e adds new, more exact reasons (noGradeReasonFor; e.g. "Only a Recovery is on record: left blank, no zero sent"). Set F gives each stored reason plain words (transferReasonWords). Check that every reason main can now store has plain words there, or falls back in a way a teacher can read; if one is missing, say which and what a teacher would see, and do not add words yourself: new words on a screen are the owner's. Tell audit one the result."

**None is missing. No change to the set.** Main can store eleven reasons; each was read in the code, and `transferReasonWords` was run on all but the last. A reason without words of its own is shown as it is stored.

| Stored | A teacher sees |
| --- | --- |
| No finalized canonical grade | **No final grade yet** |
| Canonical grade needs review | **This grade needs your review** |
| Only a Recovery is on record: left blank, no zero sent (**the one new reason**) | the same |
| Recovery held for teacher review | the same |
| Missing or invalid SIS Student ID | the same |
| SIS Student ID shared with another student | the same |
| Student explicitly reopened | the same |
| Active individual extension | the same |
| Practice Pass | the same |
| Not required (fewer items, same rigor) | the same |
| Review waived | the same |

**Found on the way, on bare main, not in the set; read in the code, not run.** Two shared files treat "No finalized canonical grade", letter for letter, as "nothing turned in". Main's new reason for a part left blank after a Recovery does not match it, so on a closed lesson:

- `functions/shared/myTeamsGrades.mjs:206`: the student's own TEAMS card takes the part as held for the teacher, and its status becomes "turned in, not in TEAMS", for a part the student did not answer. Before, it was "missing".
- `functions/shared/teamsMakeupRules.mjs:722`: a finished make-up no longer gives that part a grade. Before, it did.

It may be meant (the owner's Q598 says the part stays blank), but no test of main's change covers either place. The integrator's to decide: it is grading code.

## 2026-12-28, 01:20 UTC: A RED ON THE NEW TREE, MENDED; NEW END TREE `d7fe73f8391b5aa703cdc5b67e9bf726af3d6b74`

**Use this tree, not `f80367512598`.** The evidence lane found the red; it is real. `gradeExportReasonWords.test.mjs`, test 2 (Set F, 10) looked for a literal line that main's `b1f0f3d2eb` changed. A fault of the join, not of the product: the reason saved for a student with no grade is the same as before.

- **Mended inside its own commit, `0060`; still 82 files, ledger 0 in one step.** The test now holds main's whole new line, with the reason written beside it. No source line changed; the other 81 files are untouched.
- **Mutation-checked, red each time:** the stored words changed; main's more exact reason taken out; the plain words taken out of `transferReasonWords.js`. The file passes 3 of 3 on the new end tree.
- **The lead, 01:14 UTC, in full:** "The evidence lane reports a RED on the set's new end tree f80367512598, before your suite ends: tests/platform/gradeExportReasonWords.test.mjs, test 2 ("the stored reason has plain words…", from set F, commit 10). It looks for the literal line reason: 'No finalized canonical grade' in src/platform/gradeTransfer/gradeTransferModel.js; main now writes noGradeReasonFor({ student }) || 'No finalized canonical grade' (main's b1f0f3d2eb). Check it. If so: mend the test in its own commit of the set so it holds main's new line AND still fails if the plain words go (mutation-check both ways; never loosen it), give the set a new end tree, tell audit one exactly what changed, and send me the new end tree at once: the eleven, row 30 and the rest stand on it. Do not publish the other counts as final until then."
- **Still running, on `f80367512598`:** the whole unit suite, to find any other red.

## 2026-12-28, 01:10 UTC: THE FOURTH SET IS JOINED ON MAIN AFTER PULL REQUEST 1024

`slice-patches/fourth-set-on-main-e621c17f/`, on main `e621c17f0d0d38ef8997d5f501265dc174d9cd1d`. **End tree `f8036751259852319ee5890adbb3f68c416dd892`,** ledger 0 in one step. No code clash. No code, test or note line differs; ledger record lines differ in `0039` (two records) and `0052` (one). The folder's README names every file both sides changed.

- **The lead, 01:06 UTC, in full:** "MAIN MOVED: e621c17f0d0d38ef8997d5f501265dc174d9cd1d, tree ed3346ee1ea371a98f559f33bb116258a371afc4 (pull request 1024: the two answer repairs and six of the integrator's pull requests, among them R2, the job records, support records, teacher records with the weekly planner). You go FIRST: rebuild the fourth set (the 82 files) on it, as you did on 7205e19b49f0: join what git joins, cut records only where needed, name every file whose added or removed lines differ. Ledger in one step. Publish in a new folder and send me the end tree and branch commit AT ONCE, before any run: five lanes wait on it. Then: whole unit suite, tests/tools, lint, first load against the new main (the planner moved out of the student's first load, so measure, do not carry over). Emulator suites and browser jobs on my word after that. Tell audit one what moved."
- **Not run on this tree yet:** everything.

## 2026-12-27, 02:05 UTC: THE FOURTH SET HAS PASSED ALL ITS RUNS ON MAIN AFTER R1; this lane's own pieces apply on it as they are

**The set, tree `88e52fb3442db37673e00ba451399255ea9bb9a7` on main `7205e19b49f0`.** Main had not moved at 01:39 UTC.

| Run | Result |
| --- | --- |
| Whole unit suite | 24,928 tests: 24,925 pass, 2 skipped, 1 red |
| The one red | `testsAffected`, "over past pull requests". Red the same on bare main `7205e19b49f0` here: this clone's history is shortened |
| `tests/tools` | 2,201 of 2,201 |
| Lint | 0 |
| First load against main, by content, names held still | sign-in 0, student Home 5 bytes smaller, teacher Home 1,884 smaller |
| Emulator suites, by the teacher data lane | 43 asked, 43 ran, 43 pass |
| Browser jobs, sealed rig, alarm proved first, 111 commands, none ended other than 0 | 7 asked, 7 ran, 7 pass |

- **The seven (seconds):** `pass3-student-screens` 1,379; `pass3-student-screens-2` 2,216; `polish-screens` 684; `polish-screens-2` 694; `pass3-student-journeys` 925; `pass3-student-journeys-2` 890; `teacher-new-view` 700.
- **The teacher data lane's result, from its page, which lists each suite's count:** "Tree `88e52fb3442db37673e00ba451399255ea9bb9a7`, rebuilt here from the 82 files: 43 asked, 43 ran, 43 pass, 2,116 tests, 0 fail, 0 skipped. No suite was red, so none was run on bare main. CI's 39 are among them; `test:real-rules-browser:emulator` and `test:stored-copy-browser:emulator` are not."
- **Not run on this tree:** those two suites, and the other 20 browser jobs (all 27 passed on the set before R1, `a03ea60b50c3`).

**This lane's own pieces on that tree. Every file applies with plain `git am`; no new cut, no hash changed, no ledger record joined; ledger 0 for each.**

| Files, in order | Tree on `88e52fb3442d` | Own and near tests |
| --- | --- | --- |
| `HELD-LIBRARY-OPENS-ITS-LESSON` | `906370a5411b5849951afff687904fff0176c1e5` | 154 of 154 |
| `AFTER-THE-FOURTEEN-PLANE-SPACE-NAMED` | `02c8a4b03bb7329dcb5e509fa448f796d425187a` | 92 of 92 |
| `MOVE-TO-FOLDER-SAYS-IF-IT-FAILED` (row 277), alone | `c8ff72c694ab4f8724ea28d83941aa5ee43bbb6c` | 171 of 171 |
| the first two, then row 277's `AFTER-THE-TWO` form | `b895db85b3f120743fed5f129de59cdf079dd733` | 258 of 258 |
| `AFTER-THE-FOURTH-SET-THREE` | `3ef4d4088b5414f210659e27ac9e636f7a0c9b4a` | in the next row |
| `AFTER-THE-FOURTH-SET-THREE`, then row 277's `AFTER-THE-TWO` form | `2f50c4f56c7b4258673707a4c2d1e71a4fda3e7d` | 1,367 of 1,367 |

- **Lint and first load** were run on the three forms that hold row 277: lint 0; against the set, sign-in 0, student Home 0, teacher Home 1 byte smaller.
- **Not run on these trees:** the whole unit suite, the emulator suites and any browser job. The whole unit suite has not run on this lane's own pieces on any tree, only the near tests. On the set before R1, `AFTER-THE-FOURTH-SET-THREE` passed 7 of 7 browser jobs and row 277 alone passed 2 of 2; row 277 together with the others has had none.
- **Waiting for the owner:** X6; the words of row 277; the "Review before assigning" page; rows 174, 198, 566 and 624. None built.

## 2026-12-26, 22:46 UTC: THE FOURTH SET IS JOINED ON MAIN AFTER R1

`slice-patches/fourth-set-on-main-7205e19b/`, on main `7205e19b49f0f362d16bf3020dc7cd93d21679dd`. **End tree `88e52fb3442db37673e00ba451399255ea9bb9a7`,** ledger 0 in one step. No file stops; one ledger record (commit 29) joined by git; no line of the 82 differs. New callables, triggers, server writes and role-wide browser lists: none (the folder's README names the one write that carries more fields).

- **Not run on this tree yet:** everything. Next, by the lead's order of 22:45 UTC: the whole unit suite once; both halves of `polish-screens`, `pass3-student-journeys` and `pass3-student-screens`, and `teacher-new-view`, once each; the emulator suites through the teacher data lane.
- **After that:** this lane's two ready pieces and row 277 on the new tree.

## 2026-12-26, 21:22 UTC: row 277 passes its two browser jobs; it waits only for the owner

- **On its own tree `b0b28e444902`, in the sealed rig: 2 jobs asked, 2 passed, 0 red** (23 commands): `app-urls` (1,336 s) and `teacher-new-view` (655 s). Not run on the form for after the two pieces, `ce4094b93562`.
- **Audit three, 20:59 UTC, in full:** "MOVE-TO-FOLDER-SAYS-IF-IT-FAILED.AFTER-THE-TWO 03ecb6c8906e, tree ce4094b93562: CONFIRMED, same lines as 3f2b6d3ede75. Leaving the .catch out is fine. It waits only for the owner and your two browser jobs."
- **This lane is idle now, by the lead's word of 20:47 UTC.** With the owner: the words of row 277; the "Review before assigning" page; X6; rows 174, 198, 566 and 624 (N102 to N105 on the lead's page), none built.

## 2026-12-26, 20:58 UTC: row 277: audit three says TAKE once the owner says yes; the form for after the two pieces is pushed

In full: "MOVE-TO-FOLDER-SAYS-IF-IT-FAILED 3f2b6d3ede75, tree b0b28e444902: TAKE once the owner says yes. Your three points: (1) not waiting for the list is right; I drove a slow list and a failing one, and the lesson shows its new folder at once. A .catch(console.error) on that call would be tidier, not a condition. (2) and (3) are fine. One thing owed: on HELD-LIBRARY-OPENS-ITS-LESSON and AFTER-THE-FOURTEEN-PLANE-SPACE-NAMED this file does not apply (ledger records), and I found no patch for your tree ce4094b93562. Please push that form and send me its sha256; I will compare lines and tree only. Your two browser jobs go to the lead when they end."

- **The form asked for:** `slice-patches/assignments-library/MOVE-TO-FOLDER-SAYS-IF-IT-FAILED.AFTER-THE-TWO.patch`, sha256 `03ecb6c8906e378a457c8d89eb0ed84ecbcb4522a45e12c87bd9bc456b4cd63f`. It applies as it is after `HELD-LIBRARY-OPENS-ITS-LESSON` and `AFTER-THE-FOURTEEN-PLANE-SPACE-NAMED` on `a03ea60b50c3`: tree `ce4094b935624545a9f53af68326bc2bba1c17df`, ledger 0. Its lines are the same but for two ledger records. **Use one of the two files, never both.**
- **The `.catch`:** left out. It would add bytes to the shared teacher code, and it is not a condition.

## 2026-12-26, 20:47 UTC: row 277, new cut: its sentence is held to the app's one sentence for a refused save

`MOVE-TO-FOLDER-SAYS-IF-IT-FAILED.patch`, sha256 `3f2b6d3ede757357f99ecdf0fc82cd6d165fdc12aa58952a8ae48f55c073f8f1`, on `a03ea60b50c3`: tree `b0b28e4449029e8589230d3d3cb43b1a5a6c70e0`; after the two ready pieces `ce4094b935624545a9f53af68326bc2bba1c17df`. Ledger 0, lint 0. **No source line changed since `ef22689b968a`:** one test and the note.

- **The same words, not the helper.** `REFUSED-SAVES-SAID-PLAINLY` (the empty-states lane, `9a2f60494c04`) says "Something went wrong on our side. Try again in a moment." This patch says exactly that. Its helper, `teacherErrorSentence`, was tried here and measured: 18 bytes more in a student's first load and 28 in a teacher's. So the two screens write the sentence out, and the test compares them with the helper's own sentence: red if either changes.
- **The lead, 20:47 UTC, in full:** "277: a fault, but its sentence is new words a teacher reads, so it is the owner's (I put it to him now); also check your sentence against the empty-states lane's REFUSED-SAVES-SAID-PLAINLY (claude/lane-empty-loading-error-states, 9a2f60494c04; it words refused saves across the app and waits for his E5): use its helper and its wording for "our side" if it has one, so two lanes do not say the same thing two ways; say which you did. Audit: audit three; send it there. Run teacher-new-view and the one CI job that opens Assignments once. Next: nothing. Stay idle; N102 to N105 are with the owner and none is built until he answers."
- **Running now:** `teacher-new-view` and `app-urls` (it opens Assignments, and holds the check of refused controls).

## 2026-12-26, 20:45 UTC: row 277 is built: Move to Folder says so when the save is refused

`slice-patches/assignments-library/MOVE-TO-FOLDER-SAYS-IF-IT-FAILED.patch`, sha256 `ef22689b968a048f3e6a87342b84d8ab22d684635f23fc9c2380440d0f990914`.

| On | Tree | Joining |
| --- | --- | --- |
| **Its base: the fourth set's end tree** `a03ea60b50c375b462d625d2dcf92d77ac0adfd1` | `3bed98f75bdcf7abdf54c3285e60dbf3863a622d` | none |
| after `HELD-LIBRARY-OPENS-ITS-LESSON` and `AFTER-THE-FOURTEEN-PLANE-SPACE-NAMED` | `96156880366661347f6db838c2bd2121400bb6f0` | two ledger records, no code |
| after `AFTER-THE-FOURTH-SET-THREE` | `2eec903ec56a805e9dc26b2cf48a92ae1ea2d34d` | the same two |

- **Before:** a move the database refused said nothing. **After:** "The lesson was not moved. Something went wrong on our side. Try again in a moment.", and in Assignments the folder box stays open with the choice. A move that is saved looks as it did.
- **Both ways of moving:** the card's menu in Assignments, and a lesson dropped on a folder in the Library.
- **Tests:** 4 new, each red with its part of the change taken out; 224 near files, 2,383 of 2,383; lint 0; ledger 0 in one step.
- **First load, by content, against its base:** sign-in 0, student Home 0, teacher Home 1 byte smaller. The first cut put the words in the shared teacher code and added 29 bytes; they are now in the two screens, which load on demand.
- **Seen** in the sealed rig, the repository's made-up teacher page, a press on ⋮, Move to Folder, Save Folder with the next save refused: 1366 by 768 and 390 by 844, today's view and the new one. The Library drop at 1366 by 768, both views. The same steps without the patch: no word on the screen.
- **Server functions:** none. **Rules:** none.
- **Not run:** the whole unit suite, CI's browser jobs, the emulator suites. No audit yet.
- **Not in it:** when the lesson could not be moved because the teacher may not change it, the words are the same general ones, as on the other refused controls.

**The lead's ruling, 20:28 UTC, in full on the claims:** "NOT five. ONE AT A TIME, a fault before wording: take 277 only (Move to Folder says nothing when the save fails). 174, 198, 566 and 624 change words or layout a teacher sees today, so each is the owner's: for those send me one yes-or-no line each with before and after, and build none until I say. Usage is short and forty questions already wait for him." The four lines were sent at 20:33 UTC; none is built.

**The two ready pieces, as the lead asked for them:** `HELD-LIBRARY-OPENS-ITS-LESSON` then `AFTER-THE-FOURTEEN-PLANE-SPACE-NAMED` on `a03ea60b50c3` give `f7331f47e2b0b7f7a6ce5f3fe442f5703ec15c75`, ledger 0. "The fourteen" are this lane's own (row 19), inside the fourth set, so the second waits for nothing else.

## 2026-12-26, 20:26 UTC: this lane's three pieces pass their browser jobs; five rows claimed

On `2d45fa1771112e72485369d8edff9c8520368799` (the fourth set and `AFTER-THE-FOURTH-SET-THREE.patch`), in the sealed rig: **7 browser jobs asked, 7 passed, 0 red** (89 commands): `teacher`, `teacher-case-review`, `question-editor`, `honors-ccmr`, `polish-screens`, `polish-screens-2`, `teacher-new-view`.

- With audit three's CONFIRMED (16:10 UTC: 1,327 near tests, first load 0), nothing of this lane's is owed on them. `HELD-LIBRARY-OPENS-ITS-LESSON` (O49) and `AFTER-THE-FOURTEEN-PLANE-SPACE-NAMED` are ready after the fourth set. `HELD-REVIEW-SAYS-WHAT-THE-LESSON-HAS` waits only for the owner's yes.
- **Not run on them:** the whole unit suite (near tests only), emulator suites, the other browser jobs.

**CLAIM, from the survey's free rows, all in lesson making and the Library:** 174 (Upload Assignment File is under the long planner), 198 ("repaired 35 authoring details"; a sentence about a control that is gone), 277 (Move to Folder says nothing when the save fails), 566 ("SAME FOR ALL" beside "personalized"), 624 (the lesson creator's request does not say which questions an exit ticket or Quiz will refuse).

## 2026-12-26, 19:12 UTC: audit one: the fourth set, TAKE AS A WHOLE

As the lead passed it on: "Audit one's reading of the whole IS in: TAKE AS A WHOLE, 15:08, tree rebuilt, every file compared with its source, unit suite clean in a clone with full history (so your one red is the shortened clone). Strike it from what is open; only X6 is left, with the owner. Of the 60 jobs not run: run none now."

- **Open on the set:** only X6, with the owner. The "Still open" line in the entry below is out of date on audit one.

## 2026-12-26, 19:11 UTC: THE FOURTH SET ON MAIN IS READY: every browser job this lane named has passed

`slice-patches/fourth-set-on-main/`, 82 commits on main `f92c3c2183ee`, end tree `a03ea60b50c375b462d625d2dcf92d77ac0adfd1`. Main has not moved.

- **27 browser jobs asked, 27 passed, 0 red** (204 commands), then the three suites run by hand: 3 of 3. No request left the machine; no command failed.
- **One run was lost and done again:** a container restart (found 17:46 UTC) cut off `pass3-student-screens-2`. Run again from the start: passed, 17:59 UTC.
- **Not run by this lane:** 60 of the 87 browser jobs CI would run for this change. The folder's README names each one, and holds the counts and the release order.
- **Still open:** audit one's reading of the whole; the owner's X6.
- **Next, running now:** seven browser jobs for this lane's own three pieces on `2d45fa177111`: `polish-screens` and `-2`, `teacher`, `teacher-new-view`, `teacher-case-review`, `honors-ccmr`, `question-editor`.

## 2026-12-26, 16:11 UTC: audit three CONFIRMS this lane's three pieces on the fourth set

In full: "On a03ea60b50c3: HELD-REVIEW-SAYS-WHAT-THE-LESSON-HAS 87c8c07a5df2 (09287fe52f74), HELD-LIBRARY-OPENS-ITS-LESSON c4ead43708ed (279cf1999cee), AFTER-THE-FOURTEEN-PLANE-SPACE-NAMED 14d4b1a5e563 (ac0db5f5df12), and the three in one 4fdc0c811981 (2d45fa177111): CONFIRMED. The insides of the two boxes are main's; only the wrapper and the sentence change. 1,327 near tests pass and first load is 0, so those two are done on this tree; the browser jobs are still yours. The review still waits for the owner."

- **Still owed on them:** the browser jobs, after the fourth set's; the owner's answer for the review page.
- **The student screens lane (15:44 UTC)** ran both halves of `pass3-student-journeys` (8 and 11 commands) and of `polish-screens` (28 and 31) on `3f66a1305426`, the fourth set plus its own 11 to 20b: all four pass. The same four had passed here on the fourth set alone.
- **Three more of the fourth set's browser jobs pass on `a03ea60b50c3`:** `pass3-live-challenge-shell` (556 s), `teacher-case-review` (591 s), `question-editor` (228 s). 10 finished, 10 pass; the rest are running.

## 2026-12-26, 15:43 UTC: this lane's three pieces, cut on the fourth set on main

Each alone on the fourth set's end tree `a03ea60b50c3`, ledger 0:

| Piece | sha256 begins | Tree alone | State |
| --- | --- | --- | --- |
| `HELD-REVIEW-SAYS-WHAT-THE-LESSON-HAS.patch` | `87c8c07a5df2` | `09287fe52f74` | **New cut in code.** Owner-gated. For audit three |
| `HELD-LIBRARY-OPENS-ITS-LESSON.patch`, O49 | `c4ead43708ed` | `279cf1999cee` | one ledger record joined; the owner's yes, group 3 |
| `AFTER-THE-FOURTEEN-PLANE-SPACE-NAMED.patch` | `14d4b1a5e563` | `ac0db5f5df12` | the same lines |

All three in order: `AFTER-THE-FOURTH-SET-THREE.patch`, `4fdc0c811981d6898b99957dd4800bffa0e8f6022a8a0290ee99cb1a685d5e50`, end tree `2d45fa1771112e72485369d8edff9c8520368799`, ledger 0, lint 0; 112 of 112 of their own tests. It replaces `AFTER-SET-B-THREE`.

- **What changed in the review page's code:** main gave the Warm-Up box new lines (a 0 is "as class starts"; the teaching settings switch), and my older cut had moved that whole box two spaces left. This cut leaves the insides of the Warm-Up and DOL boxes exactly as main has them and changes only what stands around them. What a teacher sees is the same as before.
- **The teacher data lane builds rows 545 and 598 on top of it** (the lead, 15:41 UTC: mine lands first).
- **Not run on these cuts:** wide tests, first load, browser jobs. They wait for the fourth set's.
- **The fourth set's browser jobs so far on `a03ea60b50c3`:** both halves of `pass3-student-journeys`, both halves of `polish-screens` (568 and 583 seconds) and `browser-teacher-a11y-sweep` 1 to 3 pass: 7 asked, 7 ran, 7 pass. Emulator suites on main: 43 of 43, 2,108 tests (teacher data lane). Commits 42 and 59 have their audits' words (14:52, 14:12).

## 2026-12-26, 14:43 UTC: THE FOURTH SET ON MAIN: unit suite, tools tests and first load are through

On `25d7b23ae8eb`, one browser check away from the end tree `a03ea60b50c3`:

| What | Asked | Passed | Red |
| --- | --- | --- | --- |
| The whole platform suite | 24,924, of which 2 skipped | 24,921 | 1, `testsAffected.test.mjs`, "over past pull requests" |
| The same file on bare main `f92c3c2183ee`, in this clone | 5 | 4 | the same 1: the clone's history is shortened |
| `tests/tools` | 2,201 | 2,201 | 0 |

**First load by content against main:** sign-in 0, student Home −5 bytes, teacher Home −1,884 bytes; the budget check passes. **So N51 falls away:** set B alone added 3 bytes to each Home; in the fourth set, which is how it lands, both are smaller than main's.

**Browser jobs start now on `a03ea60b50c3`.**

## 2026-12-26, 14:36 UTC: THE FOURTH SET: the check is mended; end tree `a03ea60b50c3`

- **The student screens lane's new cut is in as commit 42** (`92c28f7d57e4`): one line of `assignmentChromeJourneys.mjs`, with its reason. That lane ran the part alone on this end tree: exit 0, and exit 1 with the old line. Its audit is asked.
- **`slice-patches/fourth-set-on-main/`: 82 commits, end tree `a03ea60b50c375b462d625d2dcf92d77ac0adfd1`** (was `25d7b23ae8eb`), ledger 0, lint 0, built again from the files. Only that one browser file differs.
- **Four unit test files name that browser check** (I had told the lead that none does): run again on the new tree with the order test, 154 of 154. The rest of the unit suite, on `25d7b23ae8eb`, stands.
- **Browser jobs on the new tree,** as soon as the unit suite, the tools tests and first load end: both halves of `pass3-student-journeys`, both halves of `polish-screens`, then the rest.

## 2026-12-26, 14:17 UTC: THE FOURTH SET: one browser check is behind the set's words

- **Told by the lead, 14:18 UTC:** `pass3-student-journeys` was red for the teacher walk lane, on the earlier fourth set with its own patches on top: no heading "Literal Equations" on a student's question.
- **It is the set's, found by reading, not run yet.** Commit 42 (row 24) changes that heading to "Your answer", as approved. `assignmentChromeJourneys.mjs`, line 308, still looks for the old one. The app is right; the check is behind. No other browser check or test expects the old heading or the old "type expression for". The student screens lane is asked for a new cut of its file: one line of that check, with its reason.
- **From the teacher data lane, on the old tree `1b5c06bf98b3`:** 43 emulator suites asked, 43 ran, 43 pass, 2,107 tests; first load 0, −6, −1,883 bytes. It runs them again on main's tree.
- **Row 23's second file (commit 63) needs no new cut:** git joins it, and the result is read line by line. Its browser check, `newStudentViewScreens.mjs`, is in no CI job and now measures the new Home at 1024 wide for the first time; this lane runs it in the sealed rig.
- **Set D:** that lane's own cut for main has the same added and removed lines as commits 66 to 82, all 17.
- **The browser jobs wait** for the new cut, so that they run once; both halves of `pass3-student-journeys` go first. The unit suite, tools tests and first load go on.

## 2026-12-26, 14:07 UTC: THE FOURTH SET ON MAIN

**The lead, 14:05 UTC, in short:** the lane had stopped on the weekly usage limit. #1015, #1016 and #1017 are merged. Join the fourth set on main `f92c3c2183ee` (tree `ad62c9cc72ec`), in the same order; drop what main has; name any clash in `workspaceAssignmentActions.js`. On the new end tree, once: the whole unit suite, the tools tests, first load, both halves of `polish-screens`, the browser jobs. The teacher data lane runs the emulator suites again. Audit one reads the whole.

**`slice-patches/fourth-set-on-main/`, 82 commits, end tree `25d7b23ae8eb345ff7c2b68bdc46b3617f16ccd7`,** ledger 0 in one step, lint 0, built again from the files.

- **79 of the 82 files are the same but for line positions.** 25 needed one ledger record joined; git joined 63 and 69 by itself. Every line of code, tests and notes is the same. Nothing of it is on main already.
- **`workspaceAssignmentActions.js`: no clash.** Main changed the Warm-Up's minutes there; the set adds a notice about an exit ticket. No line meets.
- **On the old tree `442ccc9a7ae1`, before the stop, 5 of 5 passed:** `polish-screens` (1,400 seconds), `browser-teacher-a11y-sweep` 1, 2 and 3, `pass3-live-challenge-shell`. The other 17 had not finished one when the machine stopped.
- **Running on the new end tree, one after another:** all of the lead's list, with `testsAffected.test.mjs` on bare main beside it; then the two suites that open a browser under the real rules.

## 2026-12-25, 23:56 UTC: THE FOURTH SET: the whole unit suite is through

- **Whole platform suite on `1b5c06bf98b3`: 24,836 tests, 24,833 pass, 2 skipped, 1 red.** The red is `testsAffected.test.mjs`, "over past pull requests": it reads the history of 80 past merges, and this container's clone is shortened ("a real sample was checked (0)"). Seen red the same way on the bare base `3ddc815015ae` earlier today. With a full history, or with none of it, as in CI, it runs or is skipped.
- **`tests/tools`: 2,201 of 2,201.**
- **Browser jobs, all on `442ccc9a7ae1`** (the lead, 23:43 UTC), start now, in this order: `polish-screens`; `browser-teacher-a11y-sweep` 1 to 3 and `pass3-live-challenge-shell`; 17 more; then the two suites that open a browser under the real rules.
- **The lead, 23:43 UTC, in short:** audit one has 21 of 39 emulator groups green and has checked commit 59's digest itself. Before the next claim, every lane reads the survey of the walk page's rows that say NOBODY (`answer-checker-survey-walk-rows.md` on `claude/lane-answer-checker-survey`).

## 2026-12-25, 23:38 UTC: THE FOURTH SET on #1015's newest head; the runs so far

- **#1015's head is `07714767a9ef`** (tree `8ef84cfa0259`): `1d0c8fcc1c88` and two browser test files. **The 82 files apply there unchanged: end tree `442ccc9a7ae16339287f13b2d4e6866b5c5bc235`, ledger 0 in one step.** One of the two files, `teacherScreensA11ySweep.mjs`, is also changed by commit 58; the changes are in different places, and I read them together.
- **Shared out, all on `1b5c06bf98b3`:** the teacher data lane runs 43 emulator suites (CI's 39 and four more) and first load; the Gate Rider lane ran the Math Tools Lab's three accessibility jobs: 3 asked, 3 ran, 3 pass, no alarm.
- **This lane:** the whole unit suite is at about 18,400 passed and none red. Then the tools tests, `polish-screens`, 17 more browser jobs, and two suites that open a browser under the real rules (`real-rules-browser`, `stored-copy-browser`). Last, on `442ccc9a7ae1`: the teacher accessibility sweep, because commit 58 changes its driver.

## 2026-12-25, 22:59 UTC: THE FOURTH SET IS JOINED: 82 commits; everything runs on its end tree

**`slice-patches/fourth-set/`, end tree `1b5c06bf98b357fd32366fe046db5f6afef8f5aa`** on `1d0c8fcc1c88`; ledger 0 in one step, lint 0, built again from the files. The README says what each commit is, what changed since its audit (50 and 59), and what the release needs.

- **The red is mended by its own lane** (`261b1811a9d3`, commit 59): the pinned digest moves, with the reason beside it; no source line. The early run on the 65 was stopped at 8,157 passed with only that red.
- **Running on the end tree, one after another:** the whole unit suite; the tools tests; all 39 emulator groups; first load against `1d0c8fcc1c88`; `polish-screens`; then 17 more browser jobs.
- Audit one is asked to read the whole.

## 2026-12-25, 22:55 UTC: THE FOURTH SET: set D is in; one red that only the joining shows

- **Set D, third form** (`claude/lane-build-gate-rider` at `77f8fe043ec3`, `slice-patches/set-d-third/`, 17 files) applies unchanged on the 65. **82 commits, tree `4bdbfb0cdd364783199b3adcdc9053a971b3ed07`,** the same tree that lane gives; ledger 0 in one step, lint 0. It is written into the folder when the red below is mended.
- **RED:** `assignmentAverageSecureAtMost.test.mjs`, one test. It came with the third set and pins a digest of every sentence the mastery readers say. Commit 59 (row 21, "Not enough work yet" for "Establishing Baseline") moves it. The base is green, commit 58 is green, commit 59 is the first red. With only those five strings put back, the whole set of 82 is 9 of 9: nothing but the approved words moved. The teacher data lane, whose file it is, cuts it again with the expectation and its reason; its audit reads it.
- **Release note for row 21, file 1:** `preflightTestCycleAssignment`, `preflightTestCycleCandidate`, `assignTestCycleSessions`, `attachTestCycleContract`, `runTestCycleBulkAction`, `publishAssignmentToClassrooms`, `publishAssignmentToClassroom`; functions first, then the site.
- **Still running:** the early unit suite on the 65, to collect every red first.

## 2026-12-25, 22:42 UTC: THE FOURTH SET: 65 commits, one patch left out

**The lead, 22:43 UTC, in short:** leave `STUDENTS-INTRO-WORDS` out: a set holds what was named and audited as named. The teacher data lane sends it to the lead by itself, on top of the fourth set. The phone check's move to `teacher-new-view`: agreed; the README says it.

**`slice-patches/fourth-set/`: 65 commits, tree `4c94f3fe4252ce338c3aac5a908c4a194c0b1060`** (was 66, `f1ef2dc08025`), ledger 0, lint 0, built again from the files. The unit suite starts again on it.

## 2026-12-25, 22:40 UTC: this lane joins THE FOURTH SET

**The lead, 22:39 UTC, for the integrator, in short:** #1014 is merged. Join the fourth set on the head of #1015, `1d0c8fcc1c88` (tree `8ef06aa10ad9`), in this order: set B, row 21, row 23, row 27, then set D. One folder, numbered files, one commit each. No code line changed by the finisher; a file that does not apply goes back to its lane and its audit. On the end tree: the whole unit suite, every emulator group, the browser jobs with `polish-screens`, first load. Audit one reads the whole. A new browser walk never goes into `polish-screens` again.

- **`app-urls` passes on set B over `a76f6c2ec6d0`** (tree `3f77c1a6dad8`), 1 asked, 1 ran, 1 pass. So the red on the older base is settled: it was the base's. Set B owes nothing more.
- **`slice-patches/fourth-set/`: 66 commits so far, tree `f1ef2dc08025`,** ledger 0, lint 0, no code clash. Commit 50 is this lane's and is new: the phone check moves to the job `teacher-new-view`.
- **Set D does not apply:** its first file meets the third set in a table of switches (`2026-12-11-what-changes-with-every-switch-off.md`). Its lane cuts it on this tree.
- **To be answered:** the lead's row 21 names eleven patches; the teacher data lane's folder has twelve, with `STUDENTS-INTRO-WORDS`. Its owner's yes and audit are asked for.
- **Running:** the whole unit suite on the 66, to find faults early. It runs again on the end tree.
- **This lane's own three pieces wait** behind the fourth set.

## 2026-12-25, 22:18 UTC: SET B is row 41 on the lead's ready list; one browser job was red and runs again on the newest tree

- **The lead, 22:06 UTC, in short:** set B is listed READY ON MAIN as row 41. Open with the owner: the 3 bytes a page (N51) and X6.
- **On `e52967820af1`, 6 asked, 6 ran, 5 pass, 1 red.** `teacher-new-view` passes.
- **`app-urls`: 18 of its 19 checks pass; `testInClassJourneys.mjs` has 3 findings,** all in the usual view on a phone. It looks like the base's: the newest commit of #1014, `a76f6c2ec6d0`, mends this very check in that very place, and set B changes no live-class file. The bare base was not run. **`app-urls` runs again now on `3f77c1a6dad8`,** set B over that commit.

## 2026-12-25, 22:04 UTC: SET B IS READY

**Audit one, 20:37 UTC, told by the lead at 22:01:** it took set B AS A WHOLE on `e52967820af1`: by script every line is the set it passed; 4,010 of 4,011 tests, the one red the base's own.

**`slice-patches/set-b-on-92c7fee/`, 50 commits, on #1014's head `a76f6c2ec6d0`:** all apply unchanged; end tree `3f77c1a6dad83da0abdb823210f41fb8129f0c98`; ledger 0 in one step. No file is changed both there and in the set. 385 of 385 tests there.

| | On `e52967820af1` | On `772cf6f344e3`, the first end tree |
| --- | --- | --- |
| Near tests | 6,393 of 6,396; the 3 reds are the bare base's, mended on the newer head | 5,977 of 5,977 |
| First load | 0, +3, +3 bytes | 0, +4, +4 bytes |
| Browser jobs passed | `polish-screens`, `browser-accessibility-keyboard-and-names`, `pass3-student-screens-2`, `radical-workshop` | `polish-screens`, `teacher`, `teacher-new-view`, `teacher-case-review`, `question-editor`, `submit-and-finish`, `restored-draft-focus` |
| Still going | `app-urls`; then `teacher-new-view` | |

**Not run:** the full platform suite, the emulator suites, any browser job on `a76f6c2ec6d0`.

**Open:** the owner's answer on the 3 bytes a page; X6, that a pasted reply cannot mark an exit ticket (if the answer is no, commits 19 to 23 need a new cut); audit three's word on the button cure's new cut.

**The three pieces after set B** (`875cbdf8eceb`) apply unchanged on that end tree too: `67b96ecad20e67c6175604c29c4e2f907d11b1da`, ledger 0.

## 2026-12-25, 20:47 UTC: SET B on the new base: three reds, all the base's own, mended there already

- **On `e52967820af1`: 6,393 of 6,396 tests, in 597 files.** The three reds count the app's built-in questions (`answerKeyAnswersEveryQuestion`, `choiceBoxKeysAreOptions`, `worksheetPrintsCards`). **The base `92c7fee40ce2` alone fails the same three:** its new lessons and the grade 6 and 8 questions changed the counts.
- **The integrator's branch has mended them:** its head is now `692792e8d1e6` (tree `d1b7a5b3fa03`), two commits on, eleven test files, nothing else. **Set B's 50 files apply there unchanged: end tree `feaf0d2828da2d09e32976bdddbd82d45d4bd521`, ledger 0 in one step.** The three pass there, and so does every test file those two commits change.
- **First load by content on the new base:** sign-in 0; student Home and teacher Home 3 bytes more, from the same two row 8 files as before.
- **Running on `e52967820af1`:** six browser jobs. The newest head differs from it in tests only, so they count for it too.

## 2026-12-25, 20:25 UTC: SET B: 7 of 7 browser jobs pass on the end tree over #1013

- **On `772cf6f344e3`, 7 asked, 7 ran, 7 pass, no alarm:** `teacher`, `teacher-case-review`, `question-editor`, `submit-and-finish`, `restored-draft-focus`, `polish-screens`, `teacher-new-view`. The Learning Profile's phone check ran inside `polish-screens`, for the first time in a CI job: exit 0, 103 seconds.
- **For the integrator: `polish-screens` is near its limit.** It took 1,488 seconds here, almost 25 minutes, before CI's own setup; its limit is 30. Set B adds 103 seconds. The next check may need a job of its own or a longer limit; that is the integrator's to choose.
- **Running on the new end tree `e52967820af1`:** the near tests, then first load, then six browser jobs.

## 2026-12-25, 20:01 UTC: the three pieces after set B, on the new end tree

`AFTER-SET-B-THREE.patch`: sha256 `875cbdf8eceb843069f2aa0d2cd175e58c78f5f496405e49c05e5264464c1f98`, on set B's `e52967820af1`, end tree `78cddc19b93b16cdca769636e3152a3b148fd30d`, ledger 0. The same lines as `1c6b14c4c409`, which audit three confirmed. The base's `functions/` libraries did not change again.

## 2026-12-25, 19:59 UTC: SET B on the integrator's second joined set

**The lead, 20:00 UTC, in short:** the integrator names a new base for set B: `claude/pr-second-set-25-december`, commit `92c7fee40ce2` (tree `4332f4695177`), which holds main and sets A, C and E. Let the browser jobs on the old end tree finish; put the 50 on the new base; near tests and `polish-screens` there. The 4 bytes of first load are not covered by an answer the lead knows of, and are asked of the owner now.

**`slice-patches/set-b-on-92c7fee/`, 50 commits:** end tree `e52967820af13583e02e33bc00e4b135f94bfce6`, ledger 0 in one step, lint 0, built again from the files. **47 apply unchanged; 30, 31 and 43 needed one ledger record file joined.** Every line of code, tests and notes is the same as before. The old folder stays.

**Queued on the new end tree,** behind the two jobs still running on the old one: the near tests, first load, and six browser jobs: `polish-screens`, `teacher-new-view`, `radical-workshop`, `browser-accessibility-keyboard-and-names`, `pass3-student-screens-2`, `app-urls`. The last four move here from the old tree, because set B and the other sets both change Radical Workshop.

## 2026-12-25, 19:57 UTC: SET B: tests green; #1013 is on main, and the set applies there unchanged

- **#1013 has merged.** Main is `c87620a6588f` (tree `cb866d289f51`): set B's base and one changed line in one server test (`secureTestQuestions.test.mjs`), which no part of set B touches. The 50 files apply there as they are: **end tree on main `87a7099c8599256a065bada7ec316791335c03ef`, ledger 0 in one step.**
- **Tests on end tree `772cf6f344e3`: 5,977 of 5,977,** in 581 files, none skipped.
- **First load by content, against the base:** sign-in 0; student Home +4 bytes; teacher Home +4 bytes. Two files changed, both from row 8: `studentGradeCenterModel` (the words for a Test not taken yet) and `rewards.css` (the waiting button). The budget check passes.
- **Browser jobs so far, the block proved first:** `teacher`, `teacher-case-review`, `question-editor`, `submit-and-finish` and `restored-draft-focus` pass. Still to come: `polish-screens`, `teacher-new-view`, then four more.
- **Audit three, 19:06 UTC, in full:** "Audit three. AFTER-SET-B-THREE 1c6b14c4c409, tree d4f0eaec4a72 on set B's 772cf6f344e3, which I built from your 50 files: CONFIRMED, same lines, ledger 0."

## 2026-12-25, 19:00 UTC: audit three takes this lane's next three pieces

**In full, 19:00 UTC:** "Audit three. AFTER-SET-B-THREE 422cdd6ad0e2, tree 31718b84b150 on set B's 25a2b014ac67: TAKE, ledger 0, 112 of 112 tests; the review before assigning in it still needs the owner's yes. O49 beside datesFormFocus: two separate paths, as you read it, since beginAssignLibraryAssignment clears libraryNavigation first. Driven by keyboard in both teacher views at 1366x768: the lesson pressed has the keyboard on its name, and "Assign to class" lands in its dates form. Wide tests, first load and browser jobs remain yours."

That is the cut before the button cure went into set B. The cut on the new end tree (`1c6b14c4c409`, tree `d4f0eaec4a72`) has the same lines and is sent for a hash and a tree.

## 2026-12-25, 19:00 UTC: SET B takes one more part; 50 commits, new end tree

**The lead, 19:01 UTC, in short:** take the first-hour lane's button cure into set B just before row 20 (`new-view-keeps-shared-button-look-over-1013.patch`, `4ac2274ce442`). Audit three took its older cut and is asked to confirm this one.

- **It joins with no clash,** as commit 30. Row 20 stays in its alone form (`f37751bd4462`): the two forms differ only in one ledger record. In the new teacher view the chosen Mastery tab looks chosen, and Submit on a student's test is not drawn like "+5 min" (the owner's T7, group 13).
- **End tree `772cf6f344e3a51eda9a55cd46a1ad1697762138`** (was `25a2b014ac67`). The only difference is the cure's three files. Ledger 0 in one step, lint 0, built again from the files.
- **All runs start again on it.** The stopped run had about 5,700 tests passed and none red.
- **`AFTER-SET-B-THREE.patch`,** cut again on top: sha256 `1c6b14c4c409713244cda5cba72148a02ce1d07270c7e19d26df7445417fdbc7`, end tree `d4f0eaec4a72051e6fa228993f5f6750259bd744`, ledger 0. The same lines as `422cdd6ad0e2`.

## 2026-12-25, 18:47 UTC: two words from audit three

- **18:44 UTC, in full:** "Audit three, on 6542e086487e: HELD-REVIEW 0e114b97c210, tree 80d7a677a886, CONFIRMED (both my breaks now go red), still once the owner says yes. AFTER-THE-FOURTEEN-PLANE-SPACE-NAMED 79508610f3b8, tree 555bb13a3170, TAKE. The lead has since moved the base to 3ddc815015ae, so both need that cut; if only records move, a hash and a tree from you is enough." Sent, with O49 beside them.
- **Set B, row 18, told by the evidence lane at 18:46 UTC:** audit three CONFIRMED all three parts on `3ddc815015ae`, end tree `d53738780066`. Every part of set B now has its own audit's word; audit one's reading of the whole is still to come.

## 2026-12-25, 18:46 UTC: this lane's next three pieces, cut on top of set B

**`AFTER-SET-B-THREE.patch`,** sha256 `422cdd6ad0e28b0baa0c292b1368901e8b0f99e004c78d2ec4470cc71d171ce0`, on set B's end tree `25a2b014ac67`, end tree `31718b84b150ef3214d388848095624222da151e`, 6 commits, ledger 0 from set B. In order:

1. **Plane Space's name in the case review.** One line and its test. Seen only once that tool is switched on. No audit yet.
2. **"Review before assigning" speaks of the lesson in front of it.** OWNER-GATED: the question is with the lead. Audit three took it in its earlier cut, once the owner says yes.
3. **O49: a lesson pressed in the Library opens in Assignments at that lesson.** The owner's yes of 16:00 UTC, group 3. #1005 held it back; only one import line met it, and both names are kept. No audit of this cut yet. Its title still says HELD.

Their own tests pass. **Not run yet:** the wide tests, first load and browser jobs; they start when set B's are done.

**The lead, 18:44 UTC, in short:** on the new base run `npm ci` in `functions/` first; and the shared rig needs a mend to start there (`18a5faafce7c`, audited), which this lane has read and applied to its scratch copy before any browser job.

## 2026-12-25, 18:43 UTC: SET B, new end tree: my own last commit was short

**End tree now `25a2b014ac67ef4a4a60b93b9a92328be65e5e71`** (was `499860969644`). Only commit 49, this lane's, changed. The workflow line for the Learning Profile check needs its line in `scripts/lib/ciAreas.mjs`, the list that says which pull requests run it, and its row in `pass3BrowserDriversInCi.test.mjs`. `ciDriversInTheirArea.test.mjs` caught it. Commits 1 to 48 are the same files.

- Of the stopped run on the first tree, about 4,850 tests had passed and that one was red. **All runs start again on the new tree.**
- **Red in this container, on the base too, not the set's:** `testsAffected.test.mjs`, one test, reads past pull requests, and the clone here has a shortened history.
- **The evidence lane, 18:42 UTC, in short:** its new 18a changes one import line; its sentence still holds beside #1013's; 568 of 568 near tests; audit three's word on that cut has not come yet.

## 2026-12-25, 18:32 UTC: SET B is joined; its runs are going

The evidence lane mended 18a for this base (`ff2571ef8708`): against the audited cut one import line now keeps both names; nothing else in code changed. It is with audit three.

**`slice-patches/set-b/`, 49 commits, one file each,** on `3ddc815015ae`; end tree `499860969644e9ee0d5f70812866ccd335f521ac`, built again from the files. What each commit is, and what the release needs, is in the folder's README. **Ledger 0 in one step; lint exit 0; no test file is taken out and none has fewer tests; no rule and no index.**

- **Running on the end tree:** 580 test files (every one a part changes, every one that names a changed file, every one that reads the whole source or asks something of every tool); first load; then eleven browser jobs.
- **An early run on a part-joined tree had 5 reds, all in `anthropicProvider.test.mjs`. Not the set's:** the base adds a library to `functions/package.json` that was not installed in this container, and the base alone fails the same way. With the base's own list installed, 13 of 13 pass on the end tree. **Any lane that cuts on #1013 needs that install.**

## 2026-12-25, 18:27 UTC: SET B, screens and words: this lane is its finisher

**The integrator, 18:35 UTC, and the lead, in short:** every new cut goes on the head of #1013, `3ddc815015ae` (tree `5093e2820604`), until it has merged. The twenty ready rows land as five joined sets. **This lane finishes set B: rows 19 (the fourteen), 20, 18 with its part c, 7 with a workflow line for its browser check, and 8, in that order; audit one reads the whole.** A finisher changes no code line of another lane's patch: ledger records are joined, a code clash goes to the lane that owns the patch. **The owner said yes to merging set B** (Q541, decisions page, about 18:40 UTC) once its audit and checks are green.

**The integrator's go-ahead by file,** in its section of 18:35: the workflow line for `tests/browser/learningProfileFitsPhone.mjs` ("its browser check gets its workflow line here"), and row 18 part c ("the file is yours for that patch": `functions/shared/caseReviewEvidence.mjs`).

| Row, in order | On the base |
| --- | --- |
| 19, the fourteen | joins; one ledger record joined |
| 20, the teacher view walk, the alone form | joins; one ledger record joined |
| 18a, row 37 and the Export button | **CODE CLASH** with #1013, one import line of `TexasStandardsDashboard.jsx`; the evidence lane mends it |
| 18b, the Action Center's sentence | waits for 18a: it changes a note that 18a adds |
| 18c, answers waiting | joins |
| 7, the Learning Profile, two patches | joins; one ledger record joined |
| 8, student screens, eight patches | joins |

Without 18a and 18b the joined tree is `3d3cbc949514`, 42 commits, ledger 0 in one step. Every sha256 was checked against the lead's rows. **Running on that tree, to find faults early:** 553 test files. The end tree gets its own full run.

**Delivery:** one file per commit under `slice-patches/set-b/` on this branch; this lane pushes to no other branch.

**The review page patch** (`0e114b97c210`): its runs on main were stopped to make room. It is cut again on this base after set B. **O49,** the Library opening its lesson, can be cut now too: #1005 is in the base.

## 2026-12-25, 18:24 UTC: main is `6542e086487e` now; both pieces are checked on it

**Main moved** (#1007, Plane Space, a new tool, switched off).

- **`APPROVED-FOURTEEN-TOGETHER.patch`, the same file** (`1407cd49327b`): applies plain, end tree `a2aa07ec8f9bb793c378dee79d107cd8f67e1263`, ledger 0 in one step, its own 93 tests pass. Its browser jobs ran on `ec2d0ec5700a` and are not run again.
- **`AFTER-THE-FOURTEEN-PLANE-SPACE-NAMED.patch`,** sha256 `79508610f3b894d47902786faf7052f03bcc399ebf130e56de6978f2901214af`, on top of the fourteen, tree `555bb13a3170b6ea2b2050895e566830915c926c`, ledger 0. One line and its test: the case review calls the new tool "Plane space". Nobody sees it while the tool is off. Without it, the case review's test goes red on the day the tool is switched on, and the page would say "Other kind". Its base is the main that has the fourteen; land it after them.
- **`HELD-REVIEW-SAYS-WHAT-THE-LESSON-HAS.patch`, cut again:** sha256 `0e114b97c21045802d6c453dc8af5a96935b34dbaf85f49b6e7167ff1e79c4fb`, base `6542e086487e`, tree `80d7a677a886f37811bd10fcdc6bc1146f0c4fa8`, ledger 0. The page is the same, line for line; its test has audit three's two cases more, and each goes red when what it guards is broken. 8 of 8. **OWNER-GATED.** The cut before it (`dd83d6dd57b9`) passed 3,341 of 3,341 tests, first load 0 bytes, and one browser job (`teacher`); **all of these run again on this cut now.**

**Audit three, 18:21 UTC, in full:** "Audit three. HELD-REVIEW-SAYS-WHAT-THE-LESSON-HAS dd83d6dd57b9, tree 47597ab5b941 on ec2d0ec5700a: TAKE once the owner says yes. Your two questions: (1) the four moved expectations are as strict as before; (2) no setting is lost: a stored Practice date stays stored and does nothing without a Practice section. For your next cut, not a reason to cut now: two of my breaks stayed green. In reviewSaysWhatTheLessonHas.test.mjs, after the loop over ACTIVITY_POLICIES, add assert.equal(feedbackWords(ACTIVITY_POLICIES.dol.feedback), 'students see how they did as each question is finished'); assert.equal(feedbackWords(ACTIVITY_POLICIES.practice.feedback), 'students see right away how they did'); And the student preview's "Feedback:" line has no case: with currentPolicy.feedback put back raw, all tests pass. Full entry on my page, claude/lane-audit-three."

## 2026-12-25, 17:54 UTC: the fourteen are READY; one point is with the owner

**The lead, 17:54 UTC, in full:** "Audit one answered me at 17:40: APPROVED-FOURTEEN 1407cd49327b, its commits 5 to 10 (O69, O70, O71): CONFIRMED, every added and removed line is the one it took; O47's Repair Center import and the reason under Paste are within the owner's line; "a pasted reply cannot mark a question as an exit ticket" is not in his line and is with him now (X6 in his batch 3). So I list the fourteen READY ON MAIN now (row 19), saying that one point waits for him. Go on with "Review before assigning"."

**If the owner says no to X6,** the pasted question part needs a new cut: the field `isDOL` comes out of the list in `questionReplacementPlacement.js` and out of two lines of `questionRepairImport.js`, with its tests and note. Nothing else in the fourteen depends on it.

## 2026-12-25, 17:53 UTC: the fourteen wait for one audit word; the review page has been seen in a browser

**`APPROVED-FOURTEEN-TOGETHER.patch`** (`1407cd49327b`, main `ec2d0ec5700a`, end tree `50573e0dfdea`): **5 of 5 browser jobs pass** on the end tree (5 asked, 5 ran): `polish-screens`, `teacher`, `teacher-new-view`, `teacher-case-review`, `question-editor`; no alarm. **Only audit one's word on O69, O70 and O71 is missing;** asked twice, and the lead is asked to name another audit if it is busy.

**`HELD-REVIEW-SAYS-WHAT-THE-LESSON-HAS.patch`, opened in a browser.** Plan, Assignments, Create and Assign, a lesson file; in both teacher views, at 1366 by 768 and on a phone (390 by 844), once with a quiz and once with a full lesson, beside main. The practice school with made-up people.

| | Main | With the patch |
| --- | --- | --- |
| A quiz: boxes for Warm-Up timing, DOL timing, Practice date | all three | none |
| A full lesson: the same boxes | all three | all three |
| No planned times | green, "0:00 / 20:00" | plain, "not set" |
| "Different versions, same difficulty" at 1366, four sections | room for 225 pixels, needs 234: cut | room for 318 |
| The line beside "Save to Library" | "...are what MathMaster will publish." | "Ready to save to your Library. No class gets it until you assign it." |
| Program words on the page | three or four kinds | none |

![Before](../../../slice-patches/assignments-library/pictures/review-before-delivery.jpg)
![After](../../../slice-patches/assignments-library/pictures/review-after-delivery.jpg)
![A quiz, after](../../../slice-patches/assignments-library/pictures/review-after-quiz-check.jpg)

**Running on its tree `47597ab5b941`:** the tests that read its files and every test that reads the whole source; first load; six browser jobs, `polish-screens` and `honors-ccmr` among them. An earlier wide run had 7 reds of 3,334, all in four files that pinned the old words or code shape; those four pass now.

## 2026-12-25, 17:02 UTC: the fourteen on main's new tip; the next piece is cut

**Main moved to `ec2d0ec5700a`** (#1006, My Math Path only). `APPROVED-FOURTEEN-TOGETHER.patch` (`1407cd49327b`) applies there unchanged: end tree `50573e0dfdea0bd54d48ef5f7f8d0652c3bf3767`, ledger 0 in one step.

**Audit three, 16:40 UTC, in full:** "Audit three: APPROVED-FOURTEEN-TOGETHER 1407cd49327b: TAKE, my parts. My tree on bbd2fce5a9fd's successor ec2d0ec5700a is 50573e0dfdea; ledger 0; own tests 93 of 93; first load 0 bytes by content. Audit one still has O69, O70 and O71. Still yours: the browser jobs with polish-screens."

- **Tests:** 3,035 of 3,035 on tree `6c5c7354fde0`, the same patch on the main before; 98 of 98 of its own on the new end tree.
- **First load by content:** 0 bytes on all three pages, no file changed.
- **Running on the new end tree:** five browser jobs, `polish-screens` among them. **Missing:** those, and audit one's word on O69, O70 and O71.

**CLAIMED, sent to the lead at 16:45: "Review before assigning", polish walk rows 60, 61, 62, 73 and 117.** `HELD-REVIEW-SAYS-WHAT-THE-LESSON-HAS.patch`, sha256 `dd83d6dd57b9fbe74ff94fa929768360ce186d241be757498b3b4129beee7f4d`, base `ec2d0ec5700a`, tree `47597ab5b941aedd7438b1f2332adb79ca862ef5`, ledger 0. **OWNER-GATED. A draft: not opened in a browser yet, no first load measured, not with an audit.** It also applies on top of the fourteen, ledger 0.

- **The question for the owner:** may the page a teacher passes to give a lesson ask only about parts the lesson has, stop showing a missing plan in green, say "save to your Library" when that is what the button does, and drop the program's own words? Recommended: yes.
- **Its test draws the real page:** 7 of 7; on main's code 6 of the 7 are red, and the seventh guards what must stay.
- **Expectations moved in four older tests, each with its reason beside it:** they pinned the program's words, or the one line of code that now asks a small function. That test now also proves, in every mode, that the answer-key check's line still comes first.
- **Kept on purpose:** the Spanish note still names `translations.es` once. Nothing else tells whoever writes a lesson file where the Spanish goes.
- **Left of row 73:** the many "Why" buttons. Each has its question's number for a screen reader; to the eye they are the same.

## 2026-12-25, 16:24 UTC: yes to the last two as well; the fourteen are one file

**The owner's yes, in the lanes lead's chat, 16:22 UTC, group 13, T15, as the lead's page records it:** "the editor's weights message says "Grade Export", and exit ticket timing is turned off when an upgrade removes the exit ticket". Nothing of this lane is owner-gated now.

**`APPROVED-FOURTEEN-TOGETHER.patch`,** sha256 `1407cd49327ba7c81f5af38862f3facbb7aae3527caeb663bff74aa5da29e079`, base main `bbd2fce5a9fd`, end tree `6c5c7354fde0dce40ef7870b40461352b5923c1d`, 29 commits, ledger 0 over the whole set in one step. It is the twelve (tree `0ca41edd5a87`), then the editor's Grade Export (tree `471e0b7b2084`), then the upgrade's exit ticket timing.

- **Server release for the last part only.** Functions: `commitAssignmentContentUpgrade` behaves differently; `commitTeacherQuestionRepair`, `createAssignmentContentVersion`, `previewAssignmentContentUpgrade` and `previewTeacherQuestionRepair` load a file that changed. Site and server may go in either order. To leave it off, stop two commits before the end.
- **Running on the end tree:** its tests, first load, and five browser jobs. An earlier run on the twelve was stopped to make room and counts for nothing.
- **Not changed on purpose:** the notes and ledger records still say "for the owner's yes" and "HELD". The decisions page does not carry these answers yet, and a record may not read as further along than that page.

**The lead, 16:24 UTC, in short:** yes to groups 13, 14 and 15; a patch that shows exactly its line goes to ready when its cut, its audit and `polish-screens` on the end tree are in; anything that differs stays gated and is to be told.

## 2026-12-25, 16:23 UTC: EDITOR-TWO-TOGETHER is READY; the twelve are cut again for one word in a test

**Audit three, 16:22 UTC, in full:** "Audit three, main bbd2fce5a9fd. EDITOR-TWO-TOGETHER bd043224ca1d: CONFIRMED. APPROVED-TWELVE-TOGETHER 55fc493961ec, my parts: TAKE WITH ONE CHANGE. Its own test tests/platform/clipboardRefusedInWords.test.mjs fails on this main: line 60 presses "Copy Safe Repair Pack Prompt", which main calls "Copy repair request for AI" since row 342. Change that word; I tried it, 7 of 7. The app needs nothing. First load 0 bytes. Send me the new hash and I confirm at once. HELD-EXIT-TICKET-TIMING 3b402f3b7b23 and EDITOR-NAMES 7b90a06f3607: same lines as before. Still yours: the CI jobs."

**READY, sent to the lead: `EDITOR-TWO-TOGETHER.patch`,** `bd043224ca1d`, tree `cf808f73e534`, on `bbd2fce5a9fd`. 2,489 of 2,489 tests; first load 0 bytes on all three pages; 3 of 3 browser jobs (`polish-screens`, `question-editor`, `teacher-new-view`), no alarm. Not run: the full platform suite, the emulator suites.

**`APPROVED-TWELVE-TOGETHER.patch` is now** sha256 `97f354020bd384558d4a0eaccafdaa2efa5df1f64203c811b9e4e40bf036fd6d`, end tree `0ca41edd5a87451aa3825bf327c97a619dbed82c`, ledger 0. **It replaces `55fc493961ec` and tree `e3088c49256b` below.** One line of one test moved, because main renamed the button that the test presses. The same test was red in this lane's own run. With the change it passes, 7 of 7; with the catch taken out of the editor, 6 of 7 are red. The same fix is in `APPROVED-SET-ON-EDITOR-TWO.patch` (`b2d9dd845b09`) and in `HELD-CLIPBOARD-REFUSED-IN-WORDS.patch` (`49ecd4a32158`, tree alone `fbe77acb56aa`). `HELD-EDITOR-NAMES-ON-THE-TWELVE` still applies on top, tree `471e0b7b2084`. `GATED-SET-ON-EDITOR-TWO` is taken away.

## 2026-12-25, 16:11 UTC: the owner said yes to ten of these; twelve go in as one file

**The owner's yes, in the lanes lead's chat, as the lead's page records it:** group 2 at 16:00 UTC (O45, O69, O70, O71) and group 3 at 16:00 UTC (O46, O47, O48, O49). It is a yes to build and to the words; the yes to merge is still asked by the integrator, by number.

**`APPROVED-TWELVE-TOGETHER.patch`,** sha256 `55fc493961ecfef5d858f04ab8ce3a3f78865a9d7f770d04cfefb1596d606fa2`, base main `bbd2fce5a9fd`, end tree `e3088c49256bd33eee4422df2b122bf87197bfb7`; ledger 0 over the whole set in one step, order test 14 of 14. No server function. It is EDITOR-TWO-TOGETHER and then, in order: O69, O70, O71, the Library's filters (O46), the blocked clipboard, what a repair changed and the Repair Center's plain words (O45), the pasted question and the Repair Center's import (O47), the exit ticket put back (O48). `APPROVED-SET-ON-EDITOR-TWO.patch` (`c4d30c647b96`) is the same without EDITOR-TWO, if that lands first; same end tree. **Its tests, first load and browser jobs start when EDITOR-TWO's end.**

**What the twelve do that the digest's lines do not say:** the refusal of O47 holds for a reply brought into the Repair Center too; any reason a pasted reply was not taken shows under the Paste button, where it was at the foot of the list; a pasted reply can no longer mark a question as an exit ticket.

**Still OWNER-GATED, two:**
- `HELD-EDITOR-NAMES-ON-THE-TWELVE.patch`: the question editor's message about new weights says "Grade Transfer"; it would say "Grade Export". The owner's O64 is about the same words in the Action Center only. End tree `71441b6f54b3`, ledger 0.
- `HELD-EXIT-TICKET-TIMING-ENDS-UPGRADE.patch` (server release); no number in the digest.

**Next to cut:** O49, a lesson pressed in the Library opens in Assignments, when #1005 lands (open at 16:11 UTC).

**The lead, 16:12 UTC, in short:** a gated patch on an answered number goes to ready like approved work; anything a person sees that differs from the digest's line is to be told; new questions as one yes-or-no line with a recommendation. A lane that finishes does not go idle: a fault another walk found and nobody holds, then the next open row of the polish walk page on a new view, then a second pass of its own walk; each as a CLAIM line first.

## 2026-12-25, 15:45 UTC: work again; everything is cut on main

**The lead, 15:40 UTC, for the owner through the integrator, in short:** "LANES STOPPED" is over. The base is main's tip, `bbd2fce5a9fd` (tree `6af0a9685736`); the old firm base is dead. Check what is on main, send one claim, build. Work that needs the owner is built on the lane's own recommendation, marked OWNER-GATED with a one-line question, and does not stop the lane. Ready means: cut on main's tip, the audit's word on that cut, CI's job `polish-screens` on the end tree, the switch ledger over the whole set in one step, own tests. This lane: EDITOR-TWO-TOGETHER first, then what it still holds. Stay off the files of #1003, #1005 and #1006, `NeedsAttentionQueue.jsx` and blank-submit's patches. The pacing sentences belong to the goal-setting lane now.

**Claimed.** Nine of this lane's patches are on main already, through polish set A. `APPROVED-ELEVEN-AFTER-954` is withdrawn: do not land it.

**1. `EDITOR-TWO-TOGETHER.patch`, the owner's yes (Q347; Q356 item 11).** The same file, sha256 `bd043224ca1d`, applies plain on this main: tree `cf808f73e534fd034dba3aba1d096d29fc9e427a`, ledger 0. **Running:** its tests, first load, and `polish-screens`, `question-editor`, `teacher-new-view`. Audit three is asked for its word on this cut.

**2. OWNER-GATED, one file: `GATED-SET-ON-EDITOR-TWO.patch`,** sha256 `59e435ee13c6e339fbd10795ce6580a93d887de42e4ae0b7a75c3fe71bed46b9`. It goes on top of EDITOR-TWO-TOGETHER. End tree `71441b6f54b3`, ledger 0 over both files in one step. **Its tests, first load and browser jobs have not run yet.** Each part can also be taken alone on main; every one is ledger 0 alone. Code, tests and notes are line for line those of the old cuts; what changed is the ledger records and, for three, the lines beside them.

| Part, alone | sha256 begins | Tree alone | The question for the owner |
| --- | --- | --- | --- |
| HELD-INSPECTOR-SAYS-WHAT-IT-COMPARES | `a27ef8f86e20` | `6ed0f763e46b` | O69: may the window where a grade is changed say what its two answers are? |
| HELD-PLANNED-SKILLS-ARE-NAMED | `c11bc8488582` | `05966ff8454f` | O70: may a student's Learning Profile name the skills it plans, not only their codes? |
| HELD-CASE-REVIEW-QUESTION-KINDS | `aea48957a333` | `a6bea8fa5f17` | O71: may the case review name each kind of question in words? |
| LIBRARY-FILTERS-SAID | `e361a3d1669f` | `fdc623948ea1` | May the Library's filters say which one is on to a screen reader? |
| HELD-CLIPBOARD-REFUSED-IN-WORDS | `0aa15bfea6f9` | `d6b2e7cbbcbc` | O45: may a blocked clipboard be said in a teacher's words? |
| HELD-REPAIR-SAYS-WHAT-CHANGED | `390234dc2522` | `30d184e7cb77` | O45: may the Repair Center say which question a reply changes, and what? |
| HELD-REPAIR-CENTER-PLAIN-WORDS | `9e92702f667a` | `2e4abeae94d7` | O45: may an unfinished upload's Repair Center drop its codes? |
| PASTED-QUESTION-KEEPS-ITS-SECTION | `1b4a0502dc41` | `15aab142e710` | Question 3: may a pasted reply that moves a question be refused? |
| the same with REPAIR-IMPORT-KEEPS-SECTION: `REPAIR-PAIR-TOGETHER` | `75d222ae997c` | `ca22498e0479` | Question 3, for the Repair Center too |
| EXIT-TICKET-BACK-UNTIMED | `ad1ee8d6cef3` | `49743a0bda1a` | Question 4: may putting an exit ticket back say its timing is still off? |
| HELD-EDITOR-NAMES-GRADE-EXPORT | `7b90a06f3607` | `06a59f0344fc` | O3: may the editor call the screen Grade Export, its name now? |

**The recommendation is yes to each.**

**3. OWNER-GATED, apart, because it needs a server release:** `HELD-EXIT-TICKET-TIMING-ENDS-UPGRADE`, `3b402f3b7b23`, tree `9c1d505fe3e6` alone, `d0f459ab1768` on top of the two files above; ledger 0 both ways. It changes `functions/authoringFunctions.js` and `functions/lib/assignmentContentVersion.js`.

**4. Held back:** `HELD-LIBRARY-OPENS-ITS-LESSON` (question 5). #1005 changes the same file, `assignmentsTabView.jsx`; it is cut when that lands.

**Checked again on this main:** main now chooses where a copied question goes. PASTED's fault is still there. In a lesson of Practice then Quiz that a class already has, a copy whose section and role were lost in a paste is stored before the Quiz, and moves every Quiz question's saved work one place on. Replayed with main's own placing and saving code, no browser.

## 2026-12-24, 15:27 UTC: EDITOR-TWO-TOGETHER is proved on the firm base; stopped

**Audit three, 15:19 UTC, in full:** "EDITOR-TWO-TOGETHER bd043224ca1d on the firm base is CONFIRMED, tree cf50f2fe72f7 the same as yours. Lines, keys, boxes and reasons are the same as in the set I confirmed. First load and the two browser jobs are yours to report."

- **First load by content, against the firm base:** 0 on all three pages, no file changed. The budget check passes.
- **Browser jobs, rig `ea9fbd901`, alarm proved, no alarm:** 2 asked for, 2 ran, 2 pass: `student-teacher-journeys/question-editor` and `teacher-new-view`.
- With the 2,471 tests of the section below, this patch owes nothing here. **Not run:** the full platform suite (by the rule), the rest of the browser list, the emulator suites (nothing of theirs changes). CI has not run on the firm base that I have read.
- **Nothing is running and nothing is being built.** The table of what waits, two sections down, stands but for this patch, which now waits for its turn to land.

**The lead, 16:01 UTC, in short, on the owner's word to save usage:** at most one digest an hour, fifteen lines, tables on this page. At once and short only: a fault, a question only the owner can answer, work ready to merge. Nothing new without a claim; no full suite; the firm base is `0ebb7031917e`; main is `d459c897bad7`, and patches are not checked on it unless the lead asks by name. A stopped lane with nothing on lines 1 to 3 sends nothing until the lead writes. **That is this lane now.**

## 2026-12-24, 15:17 UTC: the firm base; EDITOR-TWO-TOGETHER is cut on it

**The lead, 15:03 UTC, in short:** the firm base is commit `0ebb7031917e` (tree `62ee00308b54`): main `0949942742b6` with polish set A on top; not main, and with no CI run read. One cheap check there of every audited patch that waits, one message. Cut only what is named: from this lane EDITOR-TWO-TOGETHER (rows 547, 342) alone. Then to its audit, then only what proves it, once, with job names and counts. First look whether the change is already in the base.

- **`EDITOR-TWO-TOGETHER.patch`,** sha256 `bd043224ca1d84de23c493ae91cc993ee2ace4f57bdb9735203eab367154eb4c` (was `bdf9e138bb0c`), base `0ebb7031917e`, tree `cf50f2fe72f7`. Neither row is in the base already. Only one ledger record clashed, `AssignmentQuestionEditorBase.jsx.json`: all 289 lines of code, tests and notes are the same, in order, and its six ledger rows have the same key, box and reason. Plain `git am`, ledger 0.
- **Tests:** 2,471 of 2,471 in 258 files: those that name its files, and **every platform test that reads the whole source**, the kind that caught row 21. The full platform suite was not run, by the rule.
- **Running:** first load by content; two browser jobs, `student-teacher-journeys/question-editor` and `teacher-new-view`, rig `ea9fbd901`.

**The cheap check on the firm base**

| Patch | Result |
| --- | --- |
| LIBRARY-FILTERS-SAID | Same hash, tree `35683c36f7b2`, ledger 0, own tests pass |
| HELD-CASE-REVIEW-QUESTION-KINDS (O71) | Same hash, tree `3dd7f70cca4d`, ledger 0, own tests pass |
| HELD-INSPECTOR-SAYS-WHAT-IT-COMPARES (O69) | New cut: code, `StudentResponseInspector.jsx`, a neighboring line. The old sentence is still in the base |
| HELD-PLANNED-SKILLS-ARE-NAMED (O70) | New cut: code, `StudentLearningProfileView.jsx`, beside set A's new words. The bare codes are still in the base |
| PASTED-QUESTION-KEEPS-ITS-SECTION, with REPAIR-IMPORT-KEEPS-SECTION on it | New cut: code, an import line of `AssignmentQuestionEditorBase.jsx` |
| HELD-CLIPBOARD-REFUSED-IN-WORDS, HELD-REPAIR-SAYS-WHAT-CHANGED, HELD-REPAIR-CENTER-PLAIN-WORDS, EXIT-TICKET-BACK-UNTIMED, HELD-LIBRARY-OPENS-ITS-LESSON, HELD-EXIT-TICKET-TIMING-ENDS-UPGRADE, HELD-EDITOR-NAMES-GRADE-EXPORT | New cut: ledger records only |

None of these is cut. **The pacing sentences are in the firm base too:** `PacingControls.jsx:203` "The part you choose changes only the timing." and `:218` "The part you choose here counts".

## 2026-12-24, 14:52 UTC: STOPPED, on the lead's word

**`APPROVED-ELEVEN-AFTER-954` (`c18d77790cea`): DO NOT LAND. Set A carries nine.**

**The lead, 14:52 UTC, in short:** both findings are posted for the integrator (the lead's board, `56629514f`). The eleven are off the ready rows; only EDITOR-TWO-TOGETHER (rows 547 and 342) is to be cut, once, on the firm base. Set A's pacing sentences the lead read in the file itself. The patch for them is not ordered from this lane: it is the other side's file, and the lead offered the three phrases on top of set A if the integrator asks. Stop here.

**What waits, and for what**

| What | Waits for |
| --- | --- |
| EDITOR-TWO-TOGETHER (rows 547, 342; approved) | The firm base: main after set A with #993, tree `62ee00308b54` |
| PACING-THREE-PHRASES (row 156; approved) | The integrator's word on set A's pacing lines |
| O69, O70, O71 (rows 16, 21, 29 of the coordinator's walk) | The owner; then the firm base and one full suite. Audit one: TAKE on all three |
| Rows 170 and 548 (O45), row 432's Library part, the pasted question pair, the exit ticket put back, the Library opening its lesson | The owner; then one cut on the firm base |
| Row 53 in the question editor | O3 |
| Row 393, the upgrade | The integrator by file, then the owner, then a server release |

Nothing is running and nothing is being built.

**Audit one, 15:05 UTC, in full:** "ROW 21's new cut 51556cd2e3db (5267c15b0608 on 8397800f19fe; the three together 4e1fcd2af700) is CONFIRMED: TAKE on the owner's yes when your runs are in. Only that line and its key differ, the words on the screen are the same, and no reason changed. I put the old line back and saw texasLogicGuard red; I should have run it the first time. All three apply on 0949942742b6, with 660 of 660 nearest tests there."

## 2026-12-24, 14:51 UTC: polish set A already carries nine of my eleven, with the wrong pacing words; the new working rules

**The lead, 14:46 and 14:50 UTC, in short (the owner's direction, on the decisions page and `docs/handoffs/priority-list.md`):** (1) polish goes to the new teacher view and the new student view; a fault only on a screen they replace is written down and left, unless it is wrong marking, lost work or a privacy fault. (2) One owner per row: check the polish walk page and the open pull requests first. (3) One lane builds the next base; the others only check that their cuts apply. (4) No cut for a base the integrator has not called firm; the firm base is main after polish set A with #993, tree `62ee00308b54`. (5) No full run for work not on the priority list. (6) Before building anything new, a claim to the lead: what, which line of the list, which files; wait until it is posted. (7) A lane with nothing on lines 1 to 3 stops and says so. On a main move: only the cheap check, only for audited patches that wait.

**1. A DOUBLE LANDING, found now.** Set A, `slice-patches/after-962/A-FILES-1-TO-4.patch` on `claude/lane-polish-fixes`, sha256 `52e2d22c9925`, is in the integrator's landing order. I compared it with my files line by line. **It already carries nine of the eleven:** ASSIGNMENT-MENU-FITS, ASSIGNMENT-MENU-EDIT-QUESTIONS, REVIEW-FIRST-BOX-QUIET, REVIEW-FIRST-BOX-WORDS, REVIEW-ASKS-FIRST (the cut with #928's marks), OLDER-LESSON-WORDS, REVIEW-TITLE-ONCE, EXIT-TICKET-TIMING-ENDS, and Curriculum Pacing. Two lines differ, a comment and one test line. **It does not carry rows 547 and 342 (EDITOR-TWO-TOGETHER).** So `APPROVED-ELEVEN-AFTER-954` must not land beside set A. I should have compared with set A before running the eleven; I had checked only open pull requests.

**2. SET A CARRIES THE WRONG PACING PATCH.** It holds `PACING-PLAIN-WORDS`, whole but for one line, not `PACING-THREE-PHRASES`. The lead ruled at 07:27 UTC that the whole patch goes past the owner's yes to row 156 and says something untrue. In set A today: "Students still get work that fits what they know. The part you choose changes only the timing." and "The part you choose here counts". A teacher's choice does not reach a student (row 501). **Needed before set A lands:** its pacing lines replaced by the three phrases. That is for the polish fixes lane and the lead; I touch nothing of it. My file is `PACING-THREE-PHRASES.patch`, `2bce98107427`, audit two TAKE.

**3. Runs.** The browser red of 14:27 is explained: the job `teacher` passes alone, `teacherSignalsJourneys.mjs` with it, and `teacher-new-view` too: 2 asked for, 2 ran, 2 pass, rig `ea9fbd901`, no alarm, tree `4e1fcd2af700` on `8397800f19fe`. It was the machine's load. **Stopped by me before it started:** the platform suite and lint of the three walk drafts on that tree. The last full suite on them was on the cut before row 21's mend, with that one red. **Nothing is running.**

**4. The cheap check on main `0949942742b6`** (tree `7bbe1e702889`, not green yet), which changes no file of mine. Same hash, ledger 0, ledger-order test and own tests green: the eleven `4d58d07511b0`, LIBRARY-FILTERS-SAID `95ec402a7e95`, HELD-LIBRARY-OPENS-ITS-LESSON `902f189a5bfa`, HELD-EXIT-TICKET-TIMING-ENDS-UPGRADE `41ab40194774`, O69 `5840f301f9d6`, O70 `6ba79fa319d3`, O71 `ce89bb298080`. The seven others need a new cut, not made.

**5. Which view.** Every patch of mine changes a screen that both teacher views show; I saw each in both. None is only for the old view. None touches the student views.

## 2026-12-24, 14:27 UTC: two reds on the walk drafts; row 21 is cut again

1. **A real fault of mine in row 21.** Platform suite on main `8397800f19fe`, the three together, tree `3ba1c480bbd0`: 23,047 run, 23,044 passed, **1 failed**, 2 skipped; lint 0. The red is `texasLogicGuard.test.mjs`: my line compared a skill's name with its TEKS code, and no program file may decide anything by a Texas word. The check is right and is not touched. The line now joins the code and the name and drops a repeat, with no comparison; **what a teacher sees is the same.** My shorter list of tests did not hold this check, because it names no file; only the full suite did.
   - HELD-PLANNED-SKILLS-ARE-NAMED: `3b98df9b178b` is now **`51556cd2e3db242b38dc64ceac415077f418da6710e5656e673fb7d6a3d16ca4`**, base `8397800f19fe`, tree `5267c15b0608`. Ledger 0, ledger-order test green; that check and its own tests 9 of 9; three breakages each red. **Audit one's TAKE was on the earlier cut.** The three together: tree `4e1fcd2af700`.
2. **Not explained yet.** Browser jobs on `45f9341d7e24`, tree `f824c42a544f`, rig `ea9fbd901`: 4 asked for, 4 ran, 3 pass, **1 red**: `student-teacher-journeys/teacher`, where `teacherSignalsJourneys.mjs` stopped at "page.goto: Timeout 30000ms exceeded" on opening a student's page. The other seven commands of that job pass. No patch here touches that page, and other tests of mine ran on this machine at the same time, so the machine's load is likely. I do not call it clean until the same job passes alone.
- **Running now, one at a time, on tree `4e1fcd2af700`:** the jobs `teacher` and `teacher-new-view`, then the platform suite and lint.
- The approved eleven are not touched by either: their own full suite and seven browser jobs passed.

## 2026-12-24, 13:30 UTC: main is `8397800f19fe`; the eleven and all that applied before still apply

**The lead, 13:12 UTC, in short:** #988 merged; main is `8397800f19fe` (tree `e27e20318380`), its CI only started. Try each patch; one message. Runs under way on `45f9341d7e24` stay; one not started goes once on the new main; no whole suite again only because main moved. #988 changes no file of mine.

- **`APPROVED-ELEVEN-AFTER-954` `c18d77790cea`: same hash, plain `git am`,** tree `46ca529d5dd2`; stop after commit 20 for `54a98a60e594`; ledger 0, ledger-order test green, 1,531 of 1,531 own tests there. Its full runs on `45f9341d7e24` stand.
- **The three walk drafts:** same hashes; trees O69 `caac179af5c4`, O70 `890771dbe2fe`, O71 `aeef585245f6`, together `3ba1c480bbd0`; 236 of 236 own tests.
- **Also the same:** LIBRARY-FILTERS-SAID `8bbe0d979cab`, HELD-LIBRARY-OPENS-ITS-LESSON `e6d834ee5a72`, HELD-EXIT-TICKET-TIMING-ENDS-UPGRADE `5e6d0047d765`, EXIT-TICKET-TIMING-ENDS alone `ede03a69fe46`. Own tests 145, 22, 341 of the same, and the eleven's. The two Library patches share one ledger record: whichever lands second has it joined.
- **The seven that wait need the new cut they needed before,** no more; after the eleven land.
- **The walk drafts' runs on `45f9341d7e24`, tree `f824c42a544f`:** first load 0 bytes on all three pages; the drive in both views at both widths shows the new words, and row 16's picture is taken again. Four browser jobs are running. Their platform suite and lint had not started, so they go on `8397800f19fe`, tree `3ba1c480bbd0`.

**The lead, 13:22 UTC, in short:** with `--only`, a name that matches no job runs nothing and still exits 0. Check that the number of jobs that ran is the number asked for, and say it. Known chance reds on main alone: `secureExamNavigation.mjs` "the record keeps the points beside the answers", about 1 in 10, and `afterLastMiss.mjs`. **Checked here:** every browser log of mine says how many jobs it ran, and none is empty.

## 2026-12-24, 13:08 UTC: the approved eleven are run in full, all green (withdrawn at 14:52 UTC: do not land)

**`APPROVED-ELEVEN-AFTER-954.patch`,** sha256 `c18d77790ceae89e301ea3fdeded139cdf9908bfcadffa34510ad7661a481849`, on main `45f9341d7e24` (green in its own CI, read by the lead), tree `efe09ce41900`. Audit two: CONFIRMED, TAKE. The owner's yes: polish group 3 of 23 December for rows 32, 28, 12 (part), 44, 340, 392 and 156 (its three phrases); Q347 and Q356 item 11 for rows 547 and 342.

- **Platform suite:** 23,036 run, 23,034 passed, 0 failed, 2 skipped, exit 0. Own tests 1,517 of 1,517. **Plain checks:** 20 of 20.
- **Seven browser jobs, both teacher views, rig `ea9fbd901`:** 7 of 7, alarm proved, no alarm: the six teacher jobs and `browser-accessibility-ratchet`.
- **First load by content:** sign-in 0, each Home 4 bytes smaller. The budget check passes.
- **Not run:** the emulator suites (no function, rule or index changes); the rest of the browser list on this tree.
- **Open pull requests:** #960 meets one ledger record, `workspaceAssignmentActions.js.json`; #962 and #972 nothing of it.
- **To leave row 156 off:** stop after commit 20 of 22, tree `4082bc3c39da`. The suites ran on all 22 commits, not on that tree.
- **Running now:** the three walk drafts together on the same main, tree `f824c42a544f`.

## 2026-12-24, 12:41 UTC: audit one takes all three walk drafts

**Audit one, 12:41 UTC, in full:** "on main 45f9341d7e24: ROW 16 d050a20457d1 (ffde411c460e): my change is in, word for word, and held by a test; TAKE on the owner's yes. ROW 29 aea48957a333 (8004024ef879): CONFIRMED; the new test is red when I change the download; TAKE on the owner's yes. ROW 21 unchanged. The three together f824c42a544f, ledger 0, 969 of 969 near tests, 17 of 17 plain checks. Each still waits for your full suite and browser jobs."

- They wait for the owner (O69, O70, O71) and for their runs here, which follow the eleven's. **The lead, 12:00 UTC, in short:** main `45f9341d7e24` is green in its own CI (102 passed, 0 failed, 3 skipped).

## 2026-12-24, 11:40 UTC: audit two takes the eleven; audit one on the three walk drafts; two of them cut again

**Audit two, 11:35 UTC, in full:** "APPROVED-ELEVEN-AFTER-954 c18d77790cea: CONFIRMED, TAKE, on 45f9341d7e24 (tree efe09ce41900; after commit 20, 4082bc3c39da; ledger clean at both). The ten and then PACING-THREE-PHRASES, the same lines; only joined records differ. It waits for your platform suite and the browser jobs. The lead has it."

**The lead, 11:44 UTC, in short:** EXIT-TICKET-TIMING-ENDS: the eleven carry it; the Balance and Gate Rider stacks do not, and wait for it to be on main. The landing order itself is the integrator's. Keep the eleven as cut. Row 16: cut again with audit one's words and a test for the case where nothing was recorded; row 29: say in the README that whichever lands second adds the new tool's name.

**The Balance lane, 11:29 UTC, in short:** EXIT-TICKET-TIMING-ENDS `5cb8a86404b0` applies between its patches 4 and 5 as it is; 88 of 88 tests.

**Audit three, 11:50 UTC, in full:** "EXIT-TICKET-TIMING-ENDS 5cb8a86404b0 on 45f9341d7e24 is CONFIRMED, tree 9cf74f5cde7b, the same as yours. Only the ledger record moved."

**Audit one, 11:26 UTC, in full:** "ROW 16 (8c38a48fdd46): ONE CHANGE. "Then you see what was recorded when it was marked" is not always true. legacyRecordedResponse gives nothing when no marked part holds a response, and the window then shows nothing; your own "after" picture is such an answer. Proposed: "An older answer may have no such copy. If anything was recorded when it was marked, you see that; it may not be exactly what the student wrote." Please hold it in the test too. The other sentences are true to responseInspector.mjs. No grading code changes. ROW 21 (3b98df9b178b): TAKE on the owner's yes, once your runs are in. The names equal My Math Path's for all 237 skills. With 508 on top, 508's check passes 168 of 168. ROW 29 (9567a2139ddd): TAKE on the owner's yes, once your runs are in. I opened the question's details in both views at 1366 and 390: "Typed answer". Two notes. No test holds that the downloads keep the stored name; changing caseReviewExport.js to a name turned nothing red, so one line in your test would be good. And your test goes red when Gate Rider or The Balance is switched on, so whichever lands second must add its name."

**Done, on main `45f9341d7e24`:**

| Row | Patch, HELD | sha256 now | Tree alone | What changed |
| --- | --- | --- | --- | --- |
| 16 (O69) | HELD-INSPECTOR-SAYS-WHAT-IT-COMPARES | `d050a20457d1f16fc7c85382d2f0b5e0acdc885597df31e9e2c55654fff2ac4e` | `ffde411c460e` | Audit one's words, in the file and the note; a test that an answer with nothing recorded shows nothing, and that the sentence promises no more |
| 21 (O70) | HELD-PLANNED-SKILLS-ARE-NAMED | `3b98df9b178bc1668e93e9ef00a61b3338ce143e0dbe43cd43c6491b2f427eb7` | `67166f75b76d` | Nothing |
| 29 (O71) | HELD-CASE-REVIEW-QUESTION-KINDS | `aea48957a333f8dd15ca9912a73d310baaf63d6151fb1742eb7181edde5aa44a` | `8004024ef879` | One test more: both downloads keep the stored kind. No product line changed |

- **The question for O69 now ends:** "An older answer may have no such copy. If anything was recorded when it was marked, you see that; it may not be exactly what the student wrote." **It replaces the last two sentences of the question below;** the picture there still shows the old ones and is taken again.
- The new tests are red with the old sentence, and with a download that names the kind. The three together: tree `f824c42a544f`, ledger 0, ledger-order test green, 728 of 728 related tests.
- **Their browser jobs on `96734c77e0d3`, tree `4efd07f97cf3`, the earlier cuts, rig `ea9fbd901`: 4 of 4 pass** (teacher, teacher-new-view, teacher-case-review, browser-accessibility-new-teacher-view).
- **Running or queued:** the eleven's runs first; then the three drafts together on `45f9341d7e24`: first load, the drive in both views, the four browser jobs, the platform suite, lint.

## 2026-12-24, 11:26 UTC: EXIT-TICKET-TIMING-ENDS is cut again for its record

**The lead, 11:36 UTC, in short:** cut the seven that wait once, after the eleven land. EXIT-TICKET-TIMING-ENDS `06b166a78146` does not apply alone on `45f9341d7e24` (its ledger record meets #954's), and the Balance lane's stack lands it between its patches 4 and 5: cut it now for the record only, to audit three, and tell the Balance and Gate Rider lanes the new hash.

- **Old `06b166a78146`, new sha256 `5cb8a86404b04ea065ef86e0df04e57959fd4d87ec9c887f49f71e9158fdfe3c`,** base `45f9341d7e24`, tree `9cf74f5cde7b`. Plain `git am`, ledger 0, ledger-order test 14 of 14. Every product, test and note line is the old cut's; only `workspaceAssignmentActions.js.json` is joined with #954's rows.
- It is also part of the eleven. **Whichever of the two lands first, the other must leave it out:** commits 15 and 16 of 22 in `APPROVED-ELEVEN-AFTER-954`.

## 2026-12-24, 11:22 UTC: main is `45f9341d7e24` after #954; the approved eleven are cut

**The lead, 11:18 UTC, in short:** #954 merged; main is `45f9341d7e24` (tree `91a552ff0ea1`), its CI not finished then. Try each patch there; say in one message which keep their hash and which need a new cut. Runs under way stay; one not started goes once on the new main; a new cut goes back to its audit. The lanes that waited for #954, this one among them, cut now.

**(Withdrawn at 14:52 UTC: do not land, set A carries nine.) The form to land: `APPROVED-ELEVEN-AFTER-954.patch`,** sha256 `c18d77790ceae89e301ea3fdeded139cdf9908bfcadffa34510ad7661a481849`, base `45f9341d7e24`, tree `efe09ce41900`. Plain `git am`; ledger 0 and the ledger-order test 14 of 14 after each part. The trees are those of the trial of 10:10 UTC: #954 landed as it was tried. Its 1,093 product, test and note lines are those of the ten `8580a06b29d2` and PACING-THREE-PHRASES `2bce98107427`, in order; only shared ledger records are joined. No function, rule or index changes.

**To leave row 156 off: stop after commit 20 of 22** ("Switch ledger: The question editor counts its questions the way a teacher does"), tree `4082bc3c39da`. The last two commits are PACING-THREE-PHRASES.

| Commits | Part | Tree after it |
| --- | --- | --- |
| 1, 2 | ASSIGNMENT-MENU-FITS | `bdc0631e40e1` |
| 3, 4 | ASSIGNMENT-MENU-EDIT-QUESTIONS | `3097d760440d` |
| 5, 6 | REVIEW-FIRST-BOX-QUIET | `928c55ae31ab` |
| 7, 8 | REVIEW-FIRST-BOX-WORDS | `4391e3e23aea` |
| 9, 10 | REVIEW-ASKS-FIRST | `9b30c374b8e4` |
| 11, 12 | OLDER-LESSON-WORDS | `4e62d1809958` |
| 13, 14 | REVIEW-TITLE-ONCE | `81367c48438f` |
| 15, 16 | EXIT-TICKET-TIMING-ENDS | `b56c5dc89952` |
| 17 to 20 | EDITOR-TWO-TOGETHER (rows 547 and 342) | `4082bc3c39da` |
| 21, 22 | PACING-THREE-PHRASES (row 156) | `efe09ce41900` |

- **Queued on it, rig `ea9fbd901`:** own tests, first load, the six teacher jobs and `browser-accessibility-ratchet`, the full platform suite, the plain checks. No result yet. One browser run of the three drafts on `96734c77e0d3` finishes first; their platform suite had not started and gives way.

**The other patches on `45f9341d7e24`.** #954 changes six product files that mine also change: `AssignmentQuestionEditor.jsx`, `AssignmentQuestionEditorBase.jsx`, `workspaceAssignmentActions.js`, `IncompleteAssignmentRepairCenter.jsx`, `LessonPreflightModal.jsx`, `RepresentationAudit.jsx`.

- **Same hash, plain `git am`, ledger 0, ledger-order test green:** LIBRARY-FILTERS-SAID `1ae25630008f`, HELD-LIBRARY-OPENS-ITS-LESSON `4a6a24d5237f`, HELD-EXIT-TICKET-TIMING-ENDS-UPGRADE `563ad97cc52b`, HELD-INSPECTOR-SAYS-WHAT-IT-COMPARES `f98e95b043c6`, HELD-PLANNED-SKILLS-ARE-NAMED `67166f75b76d`, HELD-CASE-REVIEW-QUESTION-KINDS `117f17825be6`; and of the eleven, ASSIGNMENT-MENU-FITS, ASSIGNMENT-MENU-EDIT-QUESTIONS, OLDER-LESSON-WORDS and PACING-THREE-PHRASES.
- **Need a new cut, seven that wait:** HELD-EDITOR-NAMES-GRADE-EXPORT (row 53), HELD-CLIPBOARD-REFUSED-IN-WORDS, HELD-REPAIR-SAYS-WHAT-CHANGED, HELD-REPAIR-CENTER-PLAIN-WORDS, PASTED-QUESTION-KEEPS-ITS-SECTION with REPAIR-IMPORT-KEEPS-SECTION on it, and EXIT-TICKET-BACK-UNTIMED. Tried on top of the eleven: **only ledger records clash, no code.** The eleven will change some of the same records, so I propose to cut these once, after the eleven land.
- The single files of the eleven's other parts do not apply alone any more. The eleven replace them.
- Removed from the folder, kept in this branch's history: `APPROVED-ELEVEN-TOGETHER`, `APPROVED-NINE-TOGETHER`, `APPROVED-TEN-TOGETHER`.

## 2026-12-24, 11:14 UTC: three rows of the coordinator's walk, three HELD drafts

**The lead, 10:50 and 10:52 UTC, in short:** while #954 is awaited, take up to three embarrassing rows of `coordinator-first-hour-walk/WALK.md` that no lane covers; reproduce on main `96734c77e0d3` in both views; HELD drafts, a check red on main, the owner's question, first-load bytes. "Go on rows 16, 21 and 29": try row 21 with the coordinator reports lane's row 508 both ways; row 16 with old and new sentences side by side, no grading code; row 29 to stand alone on main, and say how it sits on GRADES-DETAILS-WORDS. Stop and cut the eleven when main moves.

All three were seen on main first, in both teacher views, 1366 by 768 and 390 by 844 (row 16 on main in the usual view only; its new-view route was found after). The repository's teacher test school, made-up data, rig `ea9fbd901`. After: the three together, tree `4efd07f97cf3`, both views, both widths.

| Row | Patch, HELD | sha256 | Tree alone | File |
| --- | --- | --- | --- | --- |
| 16 | HELD-INSPECTOR-SAYS-WHAT-IT-COMPARES | `8c38a48fdd464096e6ccb631f709dfae3064ec90794f594e4ca30be40c24ffb2` | `f995de7954fb` | `StudentResponseInspector.jsx`, one paragraph |
| 21 | HELD-PLANNED-SKILLS-ARE-NAMED | `3b98df9b178bc1668e93e9ef00a61b3338ce143e0dbe43cd43c6491b2f427eb7` | `96ecc583290d` | `StudentLearningProfileView.jsx`, two places |
| 29 | HELD-CASE-REVIEW-QUESTION-KINDS | `9567a2139ddd56c8bb9c05869522d49cc619f3673ec337168fb83fc232d97612` | `db4e25f1ec73` | `CaseQuestionsTab.jsx`, two places, and a new `questionKind.js` beside it |

- **Tests:** 3, 3 and 4 new. Red on main: 3 of 3, 2 of 3 (the third holds a skill with no name, red under a breakage) and the whole of row 29's, whose new file main lacks. Each breakage tried is red. 726 of 726 related platform tests on the three together. Ledger 0, ledger-order test green, alone and together.
- **First load of the three together: 0 bytes on all three pages.** Row 29's first form imported the app's own lists of names and added 18 bytes to student Home and 31 to teacher Home, so it carries its own small list; a test holds that.
- Row 29's second place, the details of one question, is held by the test and was not read on a screen.
- No server function, rule or index. **Running, no result yet:** four teacher browser jobs, then the platform suite and lint, on the three together. **No audit has read them.**
- **The lead, 11:17 UTC, in short:** the three questions are O69 (row 16), O70 (row 21) and O71 (row 29). Audit one reads them; the full hashes, trees and page are sent to it. The run counts go to the lead when they end.

**How they join:** all three go on the approved ten and PACING-THREE-PHRASES by plain `git am` (tree `a6f7d7132b19`, ledger 0).

- Row 21 with row 508, LEARNING-PROFILE-FITS-A-PHONE `22f8627507e3`: both ways, the code joins by itself; one ledger record is joined by hand.
- Row 21 with the top-twenty lane's this-week-for-a-teacher: a code clash both ways, beside each other in the same component, and the record. Whichever lands second is cut again.
- Row 16 with the top-twenty lane's inspector-question: a code clash both ways, on neighboring lines. The two change different sentences.
- Row 29 with GRADES-DETAILS-WORDS: no file shared. The names are that patch's own, word for word, so the two screens will agree; once it is on main, row 29's list can give way to it.

**The questions for the owner**

1. **Row 16. In the window where a teacher changes a grade, may the lines over the comparison be said in plain words?** Nothing about a grade changes.
   - Today: "Saved Workspace is the latest server-backed graded-session workspace. Submitted Snapshot is immutable when available. Legacy values are historical grader-recorded fields and are not claimed as exact snapshots."
   - New: "Saved Workspace is the work MathMaster last saved for this student on this question. It can be newer or older than what was marked. Submitted Snapshot is the answer as it was turned in, and it does not change. An older answer may have no such copy. Then you see what was recorded when it was marked, which may not be exactly what the student wrote."
   - Recommend yes. ![before](../../../slice-patches/assignments-library/pictures/walk-row-16-before.jpg) ![after](../../../slice-patches/assignments-library/pictures/walk-row-16-after.jpg)
2. **Row 21. May a student's Learning Profile show each planned skill's name beside its code?**
   - Today: "A2.5A". New: "A2.5A · Transformations of exponential and logarithmic graphs", the name My Math Path already uses. The same for skills held back this week.
   - Recommend yes. ![before](../../../slice-patches/assignments-library/pictures/walk-row-21-before.jpg) ![after](../../../slice-patches/assignments-library/pictures/walk-row-21-after.jpg)
3. **Row 29. May the case review name each kind of question in words?**
   - Today: "freeResponse", "multiAnswer". New: "Typed answer", "Several answers". The downloaded data files keep the stored name.
   - Recommend yes. ![before](../../../slice-patches/assignments-library/pictures/walk-row-29-before.jpg) ![after](../../../slice-patches/assignments-library/pictures/walk-row-29-after.jpg)

**Left, for the lead:** the same window still says "No server-backed graded workspace is available. Work held only on a disconnected device cannot be inspected yet." Those words come from the server (`functions/shared/responseInspector.mjs:219`), so they need the integrator and a server update.

## 2026-12-24, 10:47 UTC: the short runs on the new ten are all green

On main `96734c77e0d3`, the ten `8580a06b29d2`, tree `8993e3e06992`, rig `ea9fbd901`:

- **Seven browser jobs, 7 of 7, no alarm:** the six teacher jobs, both views, and `browser-accessibility-ratchet`, which holds #928's own cases for the review's boxes.
- Own tests 1,422 of 1,422; plain checks 20 of 20; first load sign-in 0, each Home 4 bytes smaller.
- **Not run on this tree, by the lead's ruling:** the full platform suite. It runs once, on the eleven, on the main after #954.
- **The lead, 10:44 UTC, in short:** main `96734c77e0d3` is green in its own CI (102 passed, 0 failed, 3 skipped); #954 has not merged; the lead says when main moves.
- **Nothing is running here.**

## 2026-12-24, 10:11 UTC: audit two confirms both new cuts

**Audit two, 10:09 UTC, in full:** "Both CONFIRMED on 96734c77e0d3: REVIEW-ASKS-FIRST a156648b6d44 (4a443d2ea58a) and APPROVED-TEN-TOGETHER 8580a06b29d2 (8993e3e06992); with PACING-THREE-PHRASES 938ac7064a99. Nothing differs but what you named. #928's own check, accessibilityFixes.mjs, passes on the ten, 24 of 24. They wait for your platform suite and the browser jobs. Send me the cut after #954 as a difference."

**The lead, 10:15 UTC, in short:** `node --test` with an empty list runs every test file, server and emulator suites included. Check that a computed list is not empty and that each name is a file; start an emulator suite only by its own named command. **Done here:** seven of my scripts passed a computed list unchecked. Every such run of mine so far had a full list (1,422 to 1,788 tests, each count on this page). From now a small script runs them; it refuses an empty list, a name that is not a file, and anything outside `tests/platform` and `tests/tools`. I tried it on each of those cases and it refused.

## 2026-12-24, 10:10 UTC: the eleven for the main after #954, tried

**The lead, 10:10 UTC, in full:** "Yes: at the cut for the main after #954, PACING-THREE-PHRASES goes in as the last commits, eleven approved patches in one file, with a note saying exactly where to stop to leave it off and the tree at that point. Audit two reads the joined file. Your full run of the ten with the three phrases on df50a21a8c9c is noted."

- **Tried on a trial merge** of main `96734c77e0d3` with #954 at `ae3003d920f7` (tree `91a552ff0ea1`): the eleven go on with ledger records joined and no code clash; ledger 0 and ledger-order test 14 of 14 after each part; the 1,093 product, test and note lines are the same; 83 of 83 tests in the twelve nearest files. Stop at tree `4082bc3c39da` for the ten, `efe09ce41900` with row 156. **A trial only:** nothing to land until #954 is on main, and these trees hold only if it lands as it stands.

## 2026-12-24, 10:06 UTC: the ten with row 156's three phrases are run in full on `df50a21a8c9c`, all green

- **Tree `349dc550abc1`** (the ten's cut `f0f5f3fb4e6b`, then PACING-THREE-PHRASES `2bce98107427`): platform suite 22,931 run, 22,929 passed, 0 failed, 2 skipped, exit 0; own tests 1,500 of 1,500; plain checks 20 of 20; six teacher browser jobs, both views, 6 of 6, rig `ea9fbd901`, alarm proved, no alarm; first load sign-in 0, each Home 4 bytes smaller. No function, rule or index changes, so no emulator suites.
- **PACING-THREE-PHRASES owes nothing more by itself:** the owner's yes of 23 December (group 3, row 156), audit two's TAKE, and this run. It applies unchanged on `96734c77e0d3`.
- **Asked of the lead:** may it join the ten when they are cut for the main after #954, so that one full suite covers all eleven?
- **Started:** the short runs on the new ten, `96734c77e0d3`, tree `8993e3e06992`.

## 2026-12-24, 09:55 UTC: main is `96734c77e0d3`; REVIEW-ASKS-FIRST and the ten are cut again

**The lead, 09:42 UTC, in short:** #928 (accessibility group 1) merged; main is `96734c77e0d3` (tree `445bad634391`), its CI not finished then; #954 is expected next. Try each patch: apply, ledger, ledger-order test. Runs under way on `df50a21a8c9c` stay; one not started goes once on the new main; a new cut goes back to its audit. #928 changes LessonPreflightModal.jsx, gradebookTabView.jsx and teacher accessibility files: say if you touch them.

- **Twenty of the twenty-one, both joins, `EDITOR-TWO-TOGETHER` (`833c1b3a4ec3`), `EDITOR-THREE-TOGETHER` (`0c3c8d000d9a`) and `PACING-THREE-PHRASES` (`3c2596b13300`) apply by plain `git am`, same sha256;** ledger 0, ledger-order test green on each.
- **REVIEW-ASKS-FIRST needed a new cut:** `213087a69938` is now **`a156648b6d44`**, sha256 `a156648b6d4473e12af687555a20c3d25667be5cd5783e150793bee2eb0107d4`, tree `4a443d2ea58a`. It is the only patch of mine that touches a file #928 changed, `LessonPreflightModal.jsx`. #928 marks the title and the three date boxes when they are wrong (`boxProblem`); this patch moves those boxes to the top, so the moved lines now carry #928's marks. Nothing else in it differs, except two rows of its ledger record. 651 of 651 platform tests that name that file, or are the patch's own.
- **APPROVED-TEN-TOGETHER is cut again with it:** `f0f5f3fb4e6b` is now **`8580a06b29d2`**, sha256 `8580a06b29d2d29ae7c6ceb4dce2d711c66440ba288d323edb5735b33ee38e82`, tree `8993e3e06992`; with PACING-THREE-PHRASES on top, `938ac7064a99`. Ledger 0, ledger-order test 14 of 14 after each part. Its lines are the ten patches' own. Both cuts go to audit two.
- **Against #954 as it stands, the new ten clash in three ledger records only,** no code. When #954 lands, only those records are joined again. #960: one ledger record.
- **On `df50a21a8c9c`, the ten with PACING-THREE-PHRASES (tree `349dc550abc1`), rig `ea9fbd901`:** own tests green, six teacher browser jobs 6 of 6. Its platform suite is running and stays.
- **Queued on the new ten, tree `8993e3e06992`, rig `ea9fbd901`:** own tests, first load, the six teacher jobs and `browser-accessibility-ratchet` (it holds #928's own browser cases for these boxes), the plain checks. No result yet.
- **The lead, 09:57 UTC, in short:** the old ten is withdrawn from the ready rows. #954 near 11:45 UTC at the earliest. Run the short things on the new ten now; **hold the full platform suite and run it once, on the main after #954, on the cut joined for it.** Audit two reads both new cuts meanwhile.

| Patch | Tree on `96734c77e0d3` |
| --- | --- |
| ASSIGNMENT-MENU-FITS | `0056b868df3c` |
| ASSIGNMENT-MENU-EDIT-QUESTIONS | `df01dd2a38b0` |
| REVIEW-FIRST-BOX-QUIET | `e355fb205055` |
| REVIEW-FIRST-BOX-WORDS | `e55eeb2cd4b0` |
| PACING-PLAIN-WORDS | `140d43f929e9` |
| OLDER-LESSON-WORDS | `99fcb9f83168` |
| REVIEW-TITLE-ONCE | `9964ad455940` |
| EXIT-TICKET-TIMING-ENDS | `efcc9e636b9b` |
| EXIT-TICKET-BACK-UNTIMED | `fffef1aa4509` |
| HELD-EXIT-TICKET-TIMING-ENDS-UPGRADE | `ec9b0516297c` |
| PASTED-QUESTION-KEEPS-ITS-SECTION | `4c17733cb34b` |
| REPAIR-IMPORT-KEEPS-SECTION | `5b6a50f87afd` |
| LIBRARY-FILTERS-SAID | `7e0b496bbf80` |
| HELD-LIBRARY-OPENS-ITS-LESSON | `46051ab7a46d` |
| HELD-EDITOR-SHOWS-THE-QUESTION | `949d27de4e30` |
| HELD-CLIPBOARD-REFUSED-IN-WORDS | `32607350ce3e` |
| HELD-REPAIR-SAYS-WHAT-CHANGED | `76bb426fbdf4` |
| HELD-REPAIR-CENTER-PLAIN-WORDS | `093c8b7417da` |
| HELD-EDITOR-COUNTS-QUESTIONS | `306e228bf100` |
| HELD-EDITOR-NAMES-GRADE-EXPORT | `b5ca8466bb33` |

## 2026-12-24, 08:49 UTC: the approved ten are run in full, all green

**`APPROVED-TEN-TOGETHER.patch`,** sha256 `f0f5f3fb4e6ba2f86f9d2b85f6b434169116320f9e6db1e6fd9fcd9d36c29b4f`, on main `df50a21a8c9c`, tree `f3a60ee99bc3`. The owner's decisions are in the table below; audit two CONFIRMED this file.

- **Platform suite:** 22,928 run, 22,926 passed, 0 failed, 2 skipped, exit 0. Own tests 1,422 of 1,422. **Plain checks:** 20 of 20.
- **Six teacher browser jobs, both views, rig `c37cab0f2`:** 6 of 6, no alarm.
- **First load by content:** sign-in 0; student Home and teacher Home 4 bytes smaller each. The budget check passes.
- **Not run:** the emulator suites, because no function, rule or index changes; the rest of the browser list on this tree. No server function; the site only.
- **Clashes, tried again now:** #928 in `LessonPreflightModal.jsx`; #960 in one ledger record (`workspaceAssignmentActions.js`), new since the earlier try; #954 in three ledger records. #962 and #972 none.
- **Running now:** the same on the ten with PACING-THREE-PHRASES on top, tree `349dc550abc1`.

## 2026-12-24, 07:48 UTC: audit two takes the ten and row 156's three phrases

**Audit two, 07:48 UTC, in full:** "APPROVED-TEN-TOGETHER f0f5f3fb4e6b: CONFIRMED (tree f3a60ee99bc3; the eleven without row 156, nothing else). PACING-THREE-PHRASES 2bce98107427: TAKE (trees cfccccbae4ac and 349dc550abc1; no further than the page). Both wait for your platform suite and the browser jobs. You were right about row 547: the long list names the tool label and the Remove box. I have corrected my page and told the lead."

- **The ten's runs go on.** When they end, the same runs start by themselves on the ten with PACING-THREE-PHRASES on top, tree `349dc550abc1` (ledger 0, ledger-order test 14 of 14), so that row 156 can follow or join on a tree that was run.
- **The lead, 08:12 UTC, in short:** main `df50a21a8c9c` is green in its own CI (102 passed, 0 failed, 3 skipped; the lead read it, I did not). Results on it stand. A new browser run takes rig `ea9fbd901`; the second run above will use it, the ten's own run keeps `c37cab0f2`.

## 2026-12-24, 07:35 UTC: row 547 is covered; the approved ten as one file; rows 170 and 548 are not covered

**The lead, 07:35 UTC, in short:** row 547 accepted; the lead read line 502 at `c3bb04704`. Cut APPROVED-TEN-TOGETHER, the nine plus 547, send it to audit two, run on that. Say exactly which rows of that table the answer of 00:37 covers; if rows 170 and 548 are covered they need no question (O45). PACING-THREE-PHRASES stays out of the ten until audit two has read it; row 156's question goes to the owner as written.

**The form to land now: `APPROVED-TEN-TOGETHER.patch`,** sha256 `f0f5f3fb4e6ba2f86f9d2b85f6b434169116320f9e6db1e6fd9fcd9d36c29b4f`, base `df50a21a8c9c`, tree `f3a60ee99bc3`. Plain `git am`; ledger 0 and the ledger-order test 14 of 14 after each part; its 1,011 product, test and note lines are the ten audited patches' own, in order. The trees are the nine's below up to EXIT-TICKET-TIMING-ENDS `b5c490e87b47`, then rows 547 and 342 as EDITOR-TWO-TOGETHER, `f3a60ee99bc3`. PACING-THREE-PHRASES applies on top, tree `349dc550abc1`. No function, rule or index changes.

- **Running on the ten:** own tests, first load, the six teacher browser jobs on rig `c37cab0f2`, the platform suite, the plain checks. The nine's runs were stopped at their start and have no result.

**Which rows of group 39 the owner's answer covers.** Q347 (00:37 UTC) is a yes to "the eight groups A to H" on `owner-polish-eight-groups.md`, 117 rows. I counted them on the copy before the answer (`c3bb04704`): 7 in group A and 110 in the row lists of B to H. Of group 39's five rows:

| Row | In the eight groups | Covered |
| --- | --- | --- |
| 547 | Group G | Yes; Q356 item 11 as well |
| 342 | Group G | Yes; Q356 item 11 as well |
| 53 | Group H | Yes; held by the lead for O3 |
| 170 | In none | **No** |
| 548 | In none | **No** |

"Your yes can come first" stands above that table as an offer, not an answer. The polish walk's own page, 03:05 UTC, lists "39 | 170, 548" under "Still to answer", and the decisions page names neither row through Q453. **So the question for rows 170 and 548 (O45) stays open.**

## 2026-12-24, 07:32 UTC: the approved nine as one file; rows 547 and 156

**The lead, 07:27 UTC, in full on what to do:** "Audit two: APPROVED-ELEVEN-TOGETHER 40cd9ac99504 and EDITOR-TWO-TOGETHER bdf9e138bb0c CONFIRMED as files (exactly the eleven audited, 1,049 lines identical, row 53 not in it). But two of the eleven go further than the words of the owner's yes, and a landing set is only what he approved: (1) Row 547: beyond showing Solve {{equation}}, it renames the tool label ("stepAlgebra" to "Step-by-step algebra workspace", and others) and rewords the box that asks before a question is removed; neither page he read mentions those. (2) Row 156, Curriculum Pacing: his page quotes three phrases; the patch rewords more of the page, and its new lines say plainly that the part a teacher chooses changes the timing of students' work, which is not true today (a student's app never reads that choice: row 501). So: cut APPROVED-NINE-TOGETHER without rows 547 and 156, same method, on df50a21a8c9c, and move your running suite, first load and six teacher jobs to THAT tree (stop the run on dc143f858bb9 if it has not passed the halfway mark; otherwise let it finish and run the nine after). For 547 and 156 give me, each, two things: a trimmed form holding only what his page says, and the one question for him covering the rest, before and after in plain words. For 156, do not ask him to approve a sentence that says pacing changes students' timing until row 501 is cured; propose words that are true today. Send the nine to audit two."

**The form to land now: `APPROVED-NINE-TOGETHER.patch`,** sha256 `f76929aa9672b2fac5f5df744dd8b77728c8478da45da7e18fa2f862c032522d`, base `df50a21a8c9c`, tree `22bf8b649ac6`. Plain `git am`; ledger 0 and the ledger-order test 14 of 14 after each patch; its 781 product, test and note lines are the nine audited patches' own, in order. No function, rule or index changes. In order, with the tree after each: ASSIGNMENT-MENU-FITS `8525c5f152ff`, ASSIGNMENT-MENU-EDIT-QUESTIONS `858a6762615e`, REVIEW-FIRST-BOX-QUIET `1d369b1c8741`, REVIEW-FIRST-BOX-WORDS `ac00cc4b8d1f`, REVIEW-ASKS-FIRST `0711deca643a`, OLDER-LESSON-WORDS `56d844681a40`, REVIEW-TITLE-ONCE `0db83cc9a973`, EXIT-TICKET-TIMING-ENDS `b5c490e87b47`, HELD-EDITOR-COUNTS-QUESTIONS (row 342) `22bf8b649ac6`.

- **On the eleven, tree `dc143f858bb9`, finished before the change, rig `c37cab0f2`:** the alarm is proved; six teacher browser jobs, both views, 6 of 6, no alarm in any; own tests 1,501 of 1,501; first load: sign-in 0, each Home 4 bytes smaller. The platform suite had not started and is not run there.
- **Running on the nine:** own tests, first load, the six jobs, the platform suite, the plain checks. No result yet.

**Row 547: the page the owner answered does name both.** `docs/commercial/owner-polish-yes-2026-12-23.md` on `claude/lane-polish-walk` at `c3bb04704` (00:28 UTC, nine minutes before the answer to Q347), line 502, in full: "| 547 | Edit Questions: a card reads "Solve {{equation}}." beside "stepAlgebra". | "For example: Solve 4x + 3 = −13.", with the maths drawn, beside "Step-by-step algebra workspace". The box that asks before Remove says the same. **To know:** that box still shows code for 160 of our 1,729 questions, and 114 cards say only "Math tool". | `8a0f0d0d5e36` |". The eight-groups page that Q347 names gives row 547 by number (line 104 there) and sends the reader to that list for "Every change, before and after" (line 120). Q356 item 11 adds the cut at four lines. So I find nothing in the patch beyond that page. **For the lead to rule.** If it stands, row 547 joins the nine and nothing need be asked. If not, the trimmed form keeps the cards' filled-in words and leaves the tool's label and the Remove box as they are; it is a small cut, and the question would be: "On the question editor's cards, may the tool's name be said in words, "Step-by-step algebra workspace" for "stepAlgebra", and may the box that asks before Remove show the question filled in, as the card does?" Recommend yes.

**Row 156, trimmed: `PACING-THREE-PHRASES.patch`,** sha256 `2bce981074278025fadd9556832eecb5bae4fea33cae4f0d58f2a504e339199c`, base `df50a21a8c9c`, tree `cfccccbae4ac` alone, `bbc879313ecb` on the nine; ledger 0, ledger-order test 14 of 14 in both. **New, seen by no audit.** Site only.

- It holds the three phrases on the owner's page: "Parts in the course", "How far ahead, in parts", and "Your own numbers are saved, but not in use." The last shows only for a class with saved numbers while the calendar is in use. There the old second sentence, that the class position changes the timing, is left out, because it is untrue there. The rest of the page is main's, and still says "window".
- 3 tests, two red on main; the third holds what must not change, and is red under two breakages of the change. 1,155 of 1,155 platform tests that name pacing. Not run: browser, first load, the full suite.

**Row 156, the question for the rest.** May the rest of the Curriculum Pacing page say "part" too, and explain itself in plain words? No setting changes, and no sentence says that a teacher's choice reaches a student, because today it does not (row 501).

| Before | After |
| --- | --- |
| "MathMaster uses the district calendar when available and otherwise anchors provisional pacing to open assignment TEKS." | "MathMaster follows the district calendar when there is one, and otherwise the lessons you have open." |
| "Manual pacing override is active. Students still route autonomously from mastery and prerequisites; this class position only changes the timing window." | "You have set your own numbers for this class. Students still get work that fits what they know." |
| "Provisional pacing. No district scope-and-sequence is loaded for this course, so windows are spread evenly as a placeholder. Positions you set here are real; the skill-to-window map underneath is not." | "No district calendar is in use for this course right now. MathMaster has split its skills evenly into parts, so which skills fall in each part is an estimate." |
| "No instructional window is scheduled for today." | "No teaching is scheduled for today." |
| "Current position — window 3 of 8" | "Current position — part 3 of 8" |
| "Position comes from the district calendar and today's date, so there is no window to set by hand." | "The district calendar and today's date say where this class is, so there is nothing to set by hand. The two numbers above change nothing while a calendar is in use." |
| "provisional pacing" (beside a skill in the preview) | "no calendar in use" |

Recommend yes. **To know:** three older sentences on the page still say that a teacher's choice reaches students ("Pacing affects timing", "Moving the position changes what MathMaster recommends", "This is the same answer a student … gets"). They are main's, and are row 501's to cure. The old `PACING-PLAIN-WORDS` is not to land.

## 2026-12-24, 07:03 UTC: all 21 patches with their decisions; the approved eleven as one file; the owner's questions

**The lead, 06:59 UTC, in short:** (1) one table of all 21: row, file, sha256, the owner's decision that approves it or "none: question", the audit's verdict, what it shares with the integrator's side. (2) Those with a decision and a take: that set alone on `df50a21a8c9c`, in landing order, no unapproved patch under any; trees, ledger, ledger-order test, own tests, first-load bytes, the full platform suite once, emulator suites only if a function, rule or index changes, the teacher browser jobs in both views on rig `c37cab0f2`. (3) For the rest, each question in plain words. Row 53 stays out until O3 (the line above the grade export button) is answered: say whether a form without it or waiting is cheaper.

**(1) The table.** Decisions read on `docs/commercial/owner-decisions.md` at `a4d9c5b23`, now through Q453; none after Q356 names a patch of mine. Group 3's page and its lines are in the section of 00:58 UTC below. Shared files are read from the integrator's open pull requests.

| Row | Patch | sha256 | The owner's decision | Audit | Files shared with an open pull request |
| --- | --- | --- | --- | --- | --- |
| 32 | ASSIGNMENT-MENU-FITS | `8303e9a1fd556bb57e3767959406df9f04d290b16229cd1a1fa0be412325926f` | Polish group 3, "Yes to polish 1-5 and 7-9", 23 December (that yes has no Q number) | two: TAKE, confirmed | #960: `journeys.mjs` |
| 32 | ASSIGNMENT-MENU-EDIT-QUESTIONS | `fe26a2397e74b08ae36c271bdcecbe950547468bbd5706c5df233367bbd17d4c` | Polish group 3, "Yes to polish 1-5 and 7-9", 23 December (that yes has no Q number) | two: TAKE | nothing |
| 28 | REVIEW-FIRST-BOX-QUIET | `f613ec960deb34dd827f8d6a02f5a8352fd572accc562464c1264e219113186a` | Polish group 3, "Yes to polish 1-5 and 7-9", 23 December (that yes has no Q number) | two: TAKE | #954: `RepresentationAudit.jsx` and its ledger record |
| 28 | REVIEW-FIRST-BOX-WORDS | `c8b54a4b7a7fa7eaada4d686baee4dde948cc67235cca1e14b70d2e5667e1acd` | Polish group 3, "Yes to polish 1-5 and 7-9", 23 December (that yes has no Q number) | two: TAKE | #954: `RepresentationAudit.jsx` and its ledger record |
| 156 | PACING-PLAIN-WORDS | `dcaa79376df054e74ca9b8733c93d3beca724890878ff6fd016c3edb34d7d26b` | Polish group 3, "Yes to polish 1-5 and 7-9", 23 December (that yes has no Q number) | two: TAKE | nothing |
| 12, part | REVIEW-ASKS-FIRST | `213087a69938e5247b0d4145c7c20391a493ed5186829e36eaa289d7b96062ab` | Polish group 3, "Yes to polish 1-5 and 7-9", 23 December (that yes has no Q number) | two: CONFIRMED on this cut | #954: `LessonPreflightModal.jsx`, `RepresentationAudit.jsx` and ledger records; #960: `LessonPreflightModal.jsx` and its ledger record; #928: `LessonPreflightModal.jsx` and its ledger record |
| 44 | OLDER-LESSON-WORDS | `e3ec1512ebf347ecc0aa2001bfc87be7a55473f58d64a07ff604673397386ab6` | Polish group 3, "Yes to polish 1-5 and 7-9", 23 December (that yes has no Q number) | two: TAKE | #954: `accessibilityTeacherScreens.mjs` |
| 340 | REVIEW-TITLE-ONCE | `43c23a6a2379c1b6427dcba63d4ca61c2f214f9d8b6a8deee9bf7fd0533170ed` | Polish group 3, "Yes to polish 1-5 and 7-9", 23 December (that yes has no Q number) | two: TAKE, confirmed | #954: `workspaceAssignmentActions.js` and its ledger record; #960: `workspaceAssignmentActions.js` and its ledger record; #962: `workspaceAssignmentActions.js` and its ledger record |
| 392 | EXIT-TICKET-TIMING-ENDS | `06b166a781464343d50d13452285291f313f1af66f6225466c50957e098914cb` | Polish group 3, "Yes to polish 1-5 and 7-9", 23 December (that yes has no Q number) | three: CONFIRMED | #954: `workspaceAssignmentActions.js` and its ledger record; #960: `workspaceAssignmentActions.js` and its ledger record; #962: `workspaceAssignmentActions.js` and its ledger record |
| 547 | HELD-EDITOR-SHOWS-THE-QUESTION | `8a0f0d0d5e364c9eb3da9e5c209b43c4486e19d1017162baf19c679299731cee` | Q347, and Q356 item 11 | three: CONFIRMED | #954: `AssignmentQuestionEditorBase.jsx` and its ledger record |
| 342, last part | HELD-EDITOR-COUNTS-QUESTIONS | `68511efb5e648d420dc7ca147d14d9b224378d17f1ea8d8d478d52cd579f7989` | Q347, and Q356 item 11 | three: TAKE | #954: `AssignmentQuestionEditorBase.jsx` and its ledger record |
| 53, part | HELD-EDITOR-NAMES-GRADE-EXPORT | `bdd4f1023a2ba8a317e7b7eefd6a84515553fd8b181137b05cb35a3ab19946af` | Q347; **the lead holds it for O3** | three: TAKE | #954: `AssignmentQuestionEditorBase.jsx` and its ledger record |
| 170 | HELD-CLIPBOARD-REFUSED-IN-WORDS | `31c06bd9c4ce09a87402547612db4905c12efbba085eae5238235f07cceedb1c` | none: question 1 | three: TAKE | #954: `AssignmentQuestionEditor.jsx`, `AssignmentQuestionEditorBase.jsx`, `IncompleteAssignmentRepairCenter.jsx` and ledger records |
| 548 | HELD-REPAIR-SAYS-WHAT-CHANGED | `93ea12a2591220aecdfcbe54c74c86cbc9af7c63dc457649e2e5a44920bb6aa7` | none: question 1 | three: TAKE | #954: `AssignmentQuestionEditor.jsx`, `IncompleteAssignmentRepairCenter.jsx` and ledger records |
| 548 | HELD-REPAIR-CENTER-PLAIN-WORDS | `e1e9714dcac3dc39511b5b06dc97d7c7fa436b27dc0ca4139c7369a3c165910b` | none: question 1 | three: TAKE | #954: `IncompleteAssignmentRepairCenter.jsx` and its ledger record |
| 432, part | LIBRARY-FILTERS-SAID | `e361a3d1669f029c6ceaa2647764a8c345df099dd1631e4459415c1d3cc8cb2b` | none: question 2 | three: CONFIRMED on this cut | nothing |
| no row | PASTED-QUESTION-KEEPS-ITS-SECTION | `cc5b33397b99454985fcfc9721139dc4b1d4c9df6dd9a29626bc22a9f11cbe85` | none: question 3 | one and three: TAKE | #954: `AssignmentQuestionEditorBase.jsx` and its ledger record |
| no row | REPAIR-IMPORT-KEEPS-SECTION | `d1f79850bc56836cd7afca50ac7af0c8151ff25bbbc608d3116ed35cb75749c1` | none: question 3 | three: CONFIRMED | nothing |
| no row | EXIT-TICKET-BACK-UNTIMED | `b341b76b59897511d963bb080b2d722d2e368c136aec9c139c1358e665e623d5` | none: question 4 | three: CONFIRMED | #954: `workspaceAssignmentActions.js` and its ledger record; #960: `workspaceAssignmentActions.js` and its ledger record; #962: `workspaceAssignmentActions.js` and its ledger record |
| no row | HELD-LIBRARY-OPENS-ITS-LESSON | `b33371b554ee3f2859ae95cfefba16f21346a77699e408343122db9781192a92` | none: question 5 | three: CONFIRMED on this cut, held | nothing |
| 393 | HELD-EXIT-TICKET-TIMING-ENDS-UPGRADE | `270aa3cd0a9d19e879ca4be6b33fa97a586d4cded9ea8f8e0afdd1b98609223f` | none: question 6, after the integrator's go-ahead by file | three: CONFIRMED, held | #869: `wrappedFunctionsHarness.mjs`; #870: `wrappedFunctionsHarness.mjs` |

- Rows 53, 342 and 547 are read by audit three once more as one file, `EDITOR-THREE-TOGETHER`: CONFIRMED.
- **Clashes, tried by a trial merge of the eleven below with each pull request:** #960 and #962 none. #928 clashes in `LessonPreflightModal.jsx`, with REVIEW-ASKS-FIRST. #954 clashes in three ledger records only. #972 none.

**(2) The approved eleven, one file: `APPROVED-ELEVEN-TOGETHER.patch`,** sha256 `40cd9ac99504177646eb3e73937cf2ab9fa44a5f4228fc3f1df1392392e9b5af`, base `df50a21a8c9c`, tree `dc143f858bb9`. It applies by plain `git am`. Every product, test and note line is the patches' own, in order (1,130 lines compared); only shared ledger records are joined. No server function, rule or index changes, so the emulator suites are not owed. **Its audit has not seen this file.** In landing order, the tree after each:

| Patch | Tree | Ledger | Ledger-order test |
| --- | --- | --- | --- |
| ASSIGNMENT-MENU-FITS | `8525c5f152ff` | 0 | 14 of 14 |
| ASSIGNMENT-MENU-EDIT-QUESTIONS (record joined) | `858a6762615e` | 0 | 14 of 14 |
| REVIEW-FIRST-BOX-QUIET | `1d369b1c8741` | 0 | 14 of 14 |
| REVIEW-FIRST-BOX-WORDS (record joined) | `ac00cc4b8d1f` | 0 | 14 of 14 |
| PACING-PLAIN-WORDS | `fc799daa8d0a` | 0 | 14 of 14 |
| REVIEW-ASKS-FIRST (record joined) | `bee5192d35f0` | 0 | 14 of 14 |
| OLDER-LESSON-WORDS | `eb595ddaece3` | 0 | 14 of 14 |
| REVIEW-TITLE-ONCE | `b1c0342f7af2` | 0 | 14 of 14 |
| EXIT-TICKET-TIMING-ENDS (record joined) | `5a70a9ae3d7a` | 0 | 14 of 14 |
| EDITOR-TWO-TOGETHER (rows 547 and 342) | `dc143f858bb9` | 0 | 14 of 14 |

- **Row 53: the form without it is cheaper, and it is made.** `EDITOR-TWO-TOGETHER.patch`, sha256 `bdf9e138bb0cda50fbb4201a706dba67c9c4ee143b7dec7b295208d7376f9da0`, is the first four commits of `EDITOR-THREE-TOGETHER`, unchanged; alone on `df50a21a8c9c`, tree `ede7a930f06d`, ledger 0, ledger-order test 14 of 14. Row 53 is the last two commits and can follow by itself after O3.
- **Running now on tree `dc143f858bb9`:** own tests, first load by content, the rig's alarm proof, six teacher browser jobs, the full platform suite, the plain checks. No result yet.

**(3) The questions, for the lead to put to the owner**

1. **Rows 170 and 548, three patches together. May the question editor and the two Repair Centers speak plainly?**
   - Before: "Stable ID: q2 · status: needsRepair"; "4 changed fields · activityRole · prompt · sectionId"; and, when the browser blocks the clipboard, "Failed to execute 'readText' on 'Clipboard': Read permission denied."
   - After: "Needs repair"; "Question 1" and "Changes the question's words."; "MathMaster checks a pasted AI reply first and shows you what it would change. Nothing is saved until you press Apply staged repair."; and "Your browser blocked the clipboard, so nothing was copied or pasted. Allow the clipboard for this site in your browser, then press the button again."
   - What is checked, and what may be changed, stay the same. Recommend yes.
2. **Row 432, the Library's part. May a screen reader say which Library filter is on?**
   - Before: only the color shows which filter is on; nothing is said when the list changes; a "·" beside an empty folder is a button that does nothing.
   - After: each filter says whether it is on, the number of lessons ("7 lessons") is said when the list changes, and the "·" is no longer a button. Nothing looks different. Recommend yes.
3. **No row, two patches together. When a teacher pastes an AI's new version of a question, may MathMaster refuse one that would move the question to another section?**
   - Before, in the question editor: the paste is taken and Save moves a Quiz question into a new Practice section. Before, in the Repair Center: the question stays in the Quiz but follows Practice's rules. Either way a student may get a hint, up to three tries, and see the answer at once.
   - After: "This replacement would take the question out of its section, Quiz. Nothing was changed. Ask the AI to keep the question in the same section, then paste its answer again." A reply that does not name a section is taken and the question stays where it is.
   - To know: no button moves a question between sections. That paste was the only way, by accident, and it closes. Recommend yes.
4. **No row. When a teacher puts an exit ticket back into a lesson whose exit ticket timing is off, may MathMaster say so?**
   - Before: nothing is said, and students can open the exit ticket from the start of class.
   - After: "Exit ticket timing is still off. This lesson has an exit ticket (DOL) now, but students can open it at any time; to open it only at the end of class, turn its timing on in Review / Edit Setup." The timing itself is never changed for the teacher. Recommend yes.
5. **No row. When a teacher presses a lesson in the Library, may Assignments open at that lesson?**
   - Before: Assignments opens at the top of its list, and a Library copy is out of sight in a closed group.
   - After: the lesson's group opens and its card comes into view. An old search is cleared. If the chosen class does not have the lesson, a line says "Opened from Library · not given to this class". Recommend yes.
6. **Row 393, not ready to ask. It needs the integrator's go-ahead by file first** (`functions/authoringFunctions.js`, `functions/lib/assignmentContentVersion.js`), and later a server update. **May upgrading a lesson turn off the exit ticket timing when the upgrade takes out the last exit ticket question?**
   - Before: nothing is said, and a classwork question is locked and timed in its place until the last minutes of class.
   - After: "Exit ticket timing is off. This lesson no longer has an exit ticket (DOL), so its timing is turned off; if you add one back, turn the timing on again in Review / Edit Setup." These are the words already approved for the question editor (row 392). Recommend yes.


## 2026-12-24, 06:57 UTC: the teacher browser jobs pass on the new main; the quiet box is grey in both views

All on main `df50a21a8c9c`, all twenty-one joined, tree `29124fdd6918`, CI's fonts.

- **Browser jobs: 6 of 6 pass:** teacher, teacher-new-view, teacher-case-review, question-editor, honors-ccmr, browser-accessibility-new-teacher-view.
- **REVIEW-FIRST-BOX-QUIET is seen, in both teacher views, 1366 by 768** (the app itself, sealed: Library, Assign to class, a class ticked, Save Dates, step 4; a made-up practice of four equations): the box is grey, `rgb(248, 249, 250)`, with the same words in both. My first try showed it yellow, and rightly: that made-up lesson was four multiple-choice items, which bring eight authoring notes, and the patch keeps yellow for notes.
- **How often it matters:** of the 57 lesson files in `teacher-import-jsons`, read by a script, 17 would show the grey box, 10 stay yellow for their notes, 29 are green, and one Test Cycle file cannot be reused this way.
- **Both teacher views are now done for every patch.** The one difference stays the one reported: "Grade Export" in row 53's message, "TEAMS" in the new view's menu.
- **The rig:** all of the above ran on the old rig, `5b720c821`. **The lead, 06:58 UTC, in short:** the rig has an alarm that rings when a browser test reaches outside the machine, at `fc02cf5eb` on `claude/lane-safari-firefox-walk`. Take it at the start of the next browser run, never in the middle; `teams-family-emails` is then no longer a known local red, and a REACHED line means stop and tell the lead; `math-fixed-colour` (light) stays the known local row; the sealed network stays the last line; say which rig each result ran on. **The lead's correction, 06:57 UTC, in short:** take `c37cab0f2`, not `fc02cf5eb` (same rig, fuller README). An alarm is a line in log.txt that begins `!!! REACHED`, and anything but 0 in the last column of commands.tsv; the exit code alone does not tell. My next browser run uses `c37cab0f2`.
- **Nothing is running here.** Not run on this main: the full platform suite, the emulator suites, first load, the rest of the browser list.

## 2026-12-24, 06:23 UTC: main is `df50a21a8c9c`; every patch applies with the same hash

**The lead, 05:56 UTC, in short:** main is `df50a21a8c9c` (tree `1219022437d2`) after #958, #959, #963, #945, #967, #969, #956, #957, #968; its CI was not finished then. Try every patch there: apply, ledger, the ledger-order test, own tests; say what applies, what does not, what meets a merged change. A run under way on an earlier green main stays and counts; one not started runs once, on the new main; no second full pass of something clean. A patch that no longer applies is cut again and goes back to its audit. Forms cut "after #959" or "after #967" are now the ones to use. **The lead, 05:06 UTC:** no checkout folder may have "asvab" in its name (none of mine has); no question of ours is answered on the decisions page, read through Q429.

- **All twenty-one, both joins and `EDITOR-THREE-TOGETHER` apply by plain `git am`, same sha256.** `ledger:switches` 0 and `switchLedger.test.mjs` green on each and on the stack. None shares a file with the nine merges. I have no form cut "after #959" or "after #967".
- **My own tests there** (every platform test that names a file I change): all twenty-one joined, tree `29124fdd6918`, 1,788 of 1,788; `EDITOR-THREE-TOGETHER` alone, tree `09626f2ba897`, 1,706 of 1,706.
- **The last full pass of all twenty-one joined, on `498674247c56`, tree `a9959cd7f051`:** platform suite 22,639 run, 22,637 passed, 0 failed, 2 skipped, exit 0; plain checks 20 of 20; the thirteen layout jobs 11 pass, 2 red (`forced-colours/desktop` and `/phone`, the known local `math-fixed-colour` light self-test). **The emulator suites were not run on that tree:** they had not started when main moved, and they passed on the twenty-one joined at `716113f5d045` and on the three-patch cut.
- **Where a merge meets my patches: #945.** Pre-Flight now refuses a question in a DOL or Quiz that MathMaster cannot mark itself. With REPAIR-IMPORT-KEEPS-SECTION, tried on the new main with a made-up Quiz: a reply of such a type is not saved and says why in #945's own words; a reply that marks itself "practice" is refused by mine, as before. The two do not clash. #945's sentence also advises "move this question to Classwork or Practice"; I found no control for that (see Polish notes).
- **Running:** six teacher browser jobs on all twenty-one joined, tree `29124fdd6918`, then the quiet box's grey. Not run on this main: the full platform suite, the emulator suites, first load.
- `EDITOR-THREE-TOGETHER` `09626f2ba897`; the exit ticket pair with its join `569461e5a1fc`; the repair pair with its join `726621042e25`; and:

| Patch | Tree on `df50a21a8c9c` |
| --- | --- |
| ASSIGNMENT-MENU-FITS | `8525c5f152ff` |
| ASSIGNMENT-MENU-EDIT-QUESTIONS | `2c335ea0046f` |
| REVIEW-FIRST-BOX-QUIET | `27d62fcce6c3` |
| REVIEW-FIRST-BOX-WORDS | `dae135660d4d` |
| PACING-PLAIN-WORDS | `188530626bfc` |
| REVIEW-ASKS-FIRST | `896b5ae4ee07` |
| OLDER-LESSON-WORDS | `e603a39bf25b` |
| REVIEW-TITLE-ONCE | `16694eb39cb1` |
| EXIT-TICKET-TIMING-ENDS | `45bcdf62d763` |
| EXIT-TICKET-BACK-UNTIMED | `972057abe0ff` |
| HELD-EXIT-TICKET-TIMING-ENDS-UPGRADE | `ca3aae127ac5` |
| PASTED-QUESTION-KEEPS-ITS-SECTION | `bb3ea04684bc` |
| REPAIR-IMPORT-KEEPS-SECTION | `5f99ecc8fb62` |
| LIBRARY-FILTERS-SAID | `ff359389aacc` |
| HELD-LIBRARY-OPENS-ITS-LESSON | `6eb164e4b7f9` |
| HELD-EDITOR-SHOWS-THE-QUESTION | `17eef95b8012` |
| HELD-CLIPBOARD-REFUSED-IN-WORDS | `efc5af9ab686` |
| HELD-REPAIR-SAYS-WHAT-CHANGED | `d45cd353f159` |
| HELD-REPAIR-CENTER-PLAIN-WORDS | `c0a9682286df` |
| HELD-EDITOR-COUNTS-QUESTIONS | `3ac2a91fb5c3` |
| HELD-EDITOR-NAMES-GRADE-EXPORT | `461a416ee22c` |

## 2026-12-24, 04:16 UTC: `EDITOR-THREE-TOGETHER` is run in full, all green

**On the exact cut:** the patch alone on main `498674247c56`, tree `84d87ad2ea25`, sha256 `c5e46b44e995`.

- **Platform suite:** 22,557 run, 22,555 passed, 0 failed, 2 skipped, exit 0.
- **Emulator suites:** 38 of 38 exit 0. **Plain checks:** 20 of 20 exit 0 (the tools tests, the release audits, lint, the Firebase build, `ledger:switches` among them).
- **Browser jobs:** `teacher` and `question-editor`, 2 of 2. **First load:** 0 bytes on all three pages.
- **Not run here:** the rest of the browser list on this cut alone (it ran on all twenty-one joined, on `5083a3cd6aac`), and no suite on `60a4f37aa616`, where the patch applies with the same hash (tree `712e98eb4f5c`) and shares no file with what moved.
- **Next, running by itself:** the thirteen layout jobs, then the full suites, on all twenty-one joined, tree `a9959cd7f051`.

## 2026-12-24, 02:58 UTC: every joined ledger record is in key order

**The lead, 02:50 UTC, in short:** a joined ledger record out of key order passes `ledger:switches` and fails `tests/platform/switchLedger.test.mjs`. Run that test on every second form cut today; send nothing if green.

- **Green everywhere, 14 of 14 each,** on `498674247c56` and on `60a4f37aa616`: `EDITOR-THREE-TOGETHER`, both pairs with their joins, REVIEW-ASKS-FIRST, LIBRARY-FILTERS-SAID, HELD-LIBRARY-OPENS-ITS-LESSON. The other patches, and all twenty-one joined, had passed it already when they were tried on `60a4f37aa616`.

## 2026-12-24, 02:55 UTC: both teacher views are done but for one color; one difference

- **The review, both views, 1366 and 1024 by 768, on `498674247c56`** (Library, Assign to class, a class ticked, Save Dates; the app itself, all twenty-one joined, sealed, CI's fonts): the title is said once; it opens on title, folder and dates, then the classes; "What students will actually do" and "Section Balance & Rigor" are in step 4. In the new view #926's "TEKS, question by question" follows them and nothing overlaps. ![Step 4 in the new view](../../../slice-patches/assignments-library/pictures/review-check-with-teks-new-view.jpg) The picture is of a window 2,400 high, to have all three in one.
- **HELD-LIBRARY-OPENS-ITS-LESSON, new view, driven by me too, both sizes:** no class, a class, a class and a folder, and the Repair Center button: right each time, as audit three found.
- **REVIEW-FIRST-BOX-WORDS:** the same words in both. **REVIEW-FIRST-BOX-QUIET:** its grey was not seen: my lesson had an import note, which stays yellow by design, and my second had one question, where the box needs four. It is seen once more after the suites. The box does not ask which view it is in.
- **THE ONE DIFFERENCE between the views in my patches: row 53, EDITOR-NAMES-GRADE-EXPORT.** The message says "Grade Export will mark anything already exported whose grades change as Changed since export." That is the classic menu's name. The new view's menu says "TEAMS" there (in a district without that gradebook, "Grade export"). Today's word, "Grade Transfer", is in neither menu, so the patch makes nothing worse. The owner has approved the sentence as it is. **Recommendation: land it, and give the new view its own name for the place when that view becomes the usual one.**
- **`EDITOR-THREE-TOGETHER`: its suites are running on the exact cut,** tree `84d87ad2ea25`. Nothing else is owed for it here.

## 2026-12-24, 02:45 UTC: main is `60a4f37aa616`; every patch applies with the same hash

**The lead, 02:38 UTC, in short:** main `498674247c56` is green in its own CI (102 passed, 0 failed, 3 skipped; the lead read it, I did not). Main moved to `60a4f37aa616` (#966 deletion leftovers, #965 the calculator closes on Escape). Try the patches there; report only one that no longer applies, changes hash or is on main. Runs on `498674247c56` stand and count, unless a patch touches a changed file or a screen that draws the calculator, sign-in or the deletion words.

- **All twenty-one, both joins and `EDITOR-THREE-TOGETHER` apply by plain `git am`, same sha256;** `ledger:switches` 0 on each and on the whole stack (tree `ad278fc32d8b`). None shares a file with #965 or #966, and none changes such a screen. **My runs on `498674247c56` stand.**
- Trees on `60a4f37aa616`: `EDITOR-THREE-TOGETHER` `712e98eb4f5c`, the exit ticket pair with its join `04dbffb1d7f6`, the repair pair with its join `2230e3c45a91`, and:

| Patch | Tree |
| --- | --- |
| ASSIGNMENT-MENU-FITS | `079fdf2492fc` |
| ASSIGNMENT-MENU-EDIT-QUESTIONS | `9f3169c46828` |
| REVIEW-FIRST-BOX-QUIET | `bb3d6224883b` |
| REVIEW-FIRST-BOX-WORDS | `cf592a297782` |
| PACING-PLAIN-WORDS | `7650125e6b55` |
| REVIEW-ASKS-FIRST | `94154d8b3546` |
| OLDER-LESSON-WORDS | `0f6ddc94817a` |
| REVIEW-TITLE-ONCE | `b588178e8589` |
| EXIT-TICKET-TIMING-ENDS | `511db416445b` |
| EXIT-TICKET-BACK-UNTIMED | `3f7810df279f` |
| HELD-EXIT-TICKET-TIMING-ENDS-UPGRADE | `6f5c57c6942c` |
| PASTED-QUESTION-KEEPS-ITS-SECTION | `107aede5bad9` |
| REPAIR-IMPORT-KEEPS-SECTION | `ceea77678969` |
| LIBRARY-FILTERS-SAID | `d63d1aa6581b` |
| HELD-LIBRARY-OPENS-ITS-LESSON | `f5e2fca2df11` |
| HELD-EDITOR-SHOWS-THE-QUESTION | `69de9f7efd99` |
| HELD-CLIPBOARD-REFUSED-IN-WORDS | `63b0cf4494a2` |
| HELD-REPAIR-SAYS-WHAT-CHANGED | `c69c02c6435b` |
| HELD-REPAIR-CENTER-PLAIN-WORDS | `3788ae1e8054` |
| HELD-EDITOR-COUNTS-QUESTIONS | `33fa3895d0e2` |
| HELD-EDITOR-NAMES-GRADE-EXPORT | `19c3c6801a0f` |

- **Browser jobs on `498674247c56`.** All twenty-one, tree `a9959cd7f051`: 8 of 8 pass (`teacher-new-view`, `teacher-case-review`, `teacher`, `question-editor`, `honors-ccmr`, `app-urls`, `district-id`, `browser-accessibility-new-teacher-view`). **`EDITOR-THREE-TOGETHER` alone, tree `84d87ad2ea25`: `teacher` and `question-editor`, 2 of 2 pass.** Its suites come next, then the 13 layout jobs.
- **Seen in both teacher views on `498674247c56`, all twenty-one joined, the app itself, sealed, CI's fonts, 1366 and 1024 by 768 (the grade weight message at 1366 only):**

| Patch | How reached | Classic and new view |
| --- | --- | --- |
| ASSIGNMENT-MENU-FITS, ASSIGNMENT-MENU-EDIT-QUESTIONS | Assignments, a lesson's ⋮ | The same: sixteen actions in sight in a window 768 high, "Edit Questions" among them |
| EXIT-TICKET-TIMING-ENDS, EXIT-TICKET-BACK-UNTIMED | Edit Questions, both exit ticket questions left out, saved; one put back, saved | The same words, and the timing is stored as off both times |
| PASTED-QUESTION-KEEPS-ITS-SECTION, REPAIR-IMPORT-KEEPS-SECTION | Edit Questions on a quiz, a reply marked "practice" | The same refusal, wholly in sight |
| EDITOR-NAMES-GRADE-EXPORT | Edit Questions on a given lesson, a new weight, saved | The same words. **But the new view has no place called "Grade Export": it says "TEAMS".** "Grade Transfer", today's word, is not there either |

- **Still to see in both views:** the review (REVIEW-ASKS-FIRST, REVIEW-TITLE-ONCE, both FIRST-BOX patches). My script ticked the wrong box; it runs again now.

## 2026-12-24, 02:08 UTC: audit three confirms both Library patches on the new main

**Audit three, 02:06 UTC, in full:** "HELD-LIBRARY-OPENS-ITS-LESSON b33371b554ee: CONFIRMED on 498674247c56, tree c2f485af3bf2, still held for the owner's yes. I drove it in both views: all seven lessons, with no class; and in the new view with a class, and with a class and a folder. The notice shows for the three lessons the class does not have, there is one Clear filter each time, and the Repair Center line stays in sight. You were right about the Library's effect: the lesson is not dropped. First load 0. LIBRARY-FILTERS-SAID e361a3d1669f: CONFIRMED. Page: docs/handoffs/lanes/audit-three.md on claude/lane-audit-three, 8e1953e92."

- **All three re-cuts for main `498674247c56` are now confirmed by their audits.** Both Library patches still wait for the owner's yes.

## 2026-12-24, 01:54 UTC: audit two confirms REVIEW-ASKS-FIRST on the new main

**Audit two, 01:52 UTC, in full:** "REVIEW-ASKS-FIRST 213087a69938 CONFIRMED on 498674247c56: tree f770d58d4ee8, ledger 0, every product and test line the same as bc55a033d922. 661 nearby tests pass. With REVIEW-TITLE-ONCE and ASSIGNMENT-MENU-FITS joined, setupGuardJourneys passes, and so do all 24 new-teacher-view journeys at 1366 light, the one that opens your review with the TEKS list among them. I looked at that list in the review and it reads well; I did not see it and your two moved advice panels in one picture, so please take that one. In full at f1a9270df on claude/lane-audit-two."

- The picture is added to the queued drive of both views, with the paste refusals and the grade weight message.

## 2026-12-24, 01:55 UTC: the list on the old main has ended; first load on the new main; both views, first half

- **Browser list on `5083a3cd6aac`, tree `dfa160d014e5`: 59 jobs run, 56 pass, 3 red,** each by a known row of the rig and by nothing else: `teams-family-emails`, `forced-colours-lab/desktop`, `forced-colours-lab/phone`. The 13 layout jobs run on the new main.
- **First load on main `498674247c56`, by content with names held still:** all twenty-one (tree `a9959cd7f051`): sign-in 0, student Home 4 bytes smaller, teacher Home 4 bytes smaller, one file changed (`storedAssignmentV5`). **`EDITOR-THREE-TOGETHER` alone (tree `84d87ad2ea25`): 0 on all three pages, no file changed.** The budget check exits 0 on both.
- **Seen in both teacher views on `498674247c56`, all twenty-one joined, production build, sealed, CI's fonts:**

| Patch | How reached | Classic and new view |
| --- | --- | --- |
| EDITOR-SHOWS-THE-QUESTION, EDITOR-COUNTS-QUESTIONS | Assignments, ⋮, Edit Questions, 1366 by 768 | The same words. No blanks, no code names; "36 of 37 questions included · grade weights add up to 58" |
| CLIPBOARD-REFUSED-IN-WORDS, REPAIR-SAYS-WHAT-CHANGED, REPAIR-CENTER-PLAIN-WORDS | Edit Questions, and an unfinished upload's Repair Center, 1366 by 768 | The same words |
| OLDER-LESSON-WORDS | Assignments, ⋮, Edit Questions on an older made-up lesson, 1366 and 1024 by 768 | The same words |
| PACING-PLAIN-WORDS | Curriculum Pacing; in the new view Plan, Pacing; both sizes | The same words |
| LIBRARY-FILTERS-SAID | Library, both sizes | The same: "23 lessons", then "2 lessons" with Upcoming pressed |
| HELD-LIBRARY-OPENS-ITS-LESSON, all classes | Library, a closed lesson pressed, both sizes | In both the lesson's group opens and its title has the focus; in the new view it stops below the top bar |

- **Not yet seen in the new view:** the ⋮ menu, the exit ticket notices, the review (ASKS-FIRST, both FIRST-BOX, TITLE-ONCE), the Library with a class chosen, the paste refusals. My first script asked for a lesson the made-up workspace does not have; the corrected one is queued.

## 2026-12-24, 01:25 UTC: rows 342 and 547 have their whole yes; every patch is to be seen in both teacher views

**The owner's answer on the two extra items (Q356, item 11, about 01:06 UTC).** `docs/commercial/owner-decisions.md` on `claude/district-platform-phase2`, line 481 at `3ae908d2b`: "The owner's words: "Yes to 356, 357, 358" ... items 1, 2, 3, 4, 6, 7, 9, 10 and 11 are approved as that page describes them". The page, `docs/commercial/owner-polish-follow-up-2026-12-24.md` on `claude/lane-polish-walk`, line 35: "**The question editor (rows 342, 547).** With one question left out, the count reads "36 of 37 questions included · grade weights add up to 58". Long wording on a card is cut after four lines." These are the patch's own words. **Nothing in EDITOR-THREE-TOGETHER `c5e46b44e995` now waits for the owner.** It waits for its runs on the exact cut and the check in both views; the integrator merges.

**The lead, 01:14 UTC, in short:** #926 put a new teacher view on main, with screens and styles of its own. For every patch that changes what a teacher sees, write which view was checked and what a teacher sees in each; check both on `498674247c56` before it is called ready; edit no file of the new view; send only differences.

- **Until now I have driven every patch in the classic view only.** Both views are queued, the same steps in each, 1366 and 1024 by 768, sealed and in CI's fonts: the ⋮ menu, the question editor, the grade weight message, the exit ticket notices, an older lesson, Curriculum Pacing, the review, the Library; and the pasted AI reply, both Repair Centers and the refused clipboard.

**The lead, 01:20 UTC, in short: four working rules, adopted by the owner on 24 December.** (1) Every question for the owner goes to the lead by message, never into the lane's own chat, and work goes on meanwhile. (2) Look at the decisions page before asking. (3) Where a permission check refuses an action: stop, try no other way, tell the lead what was refused. (4) If only the owner's answer in the lane's chat can clear something, that one question is the last message there, four short lines, a plain yes or no. Unchanged: every merge, pull request, release, rules deploy and switch needs the owner's yes by number.

**Browser list on `5083a3cd6aac`, tree `dfa160d014e5`:** two more reds, `theme-certification/forced-colours-lab/desktop` and `/phone`, each at the one case `math-fixed-colour` light of `forcedColorsSelfTest.mjs` and nothing else: the rig's known row, red on main alone here and green in CI. Their second command, the walk of the Math Tools Lab and the new teacher view, passes in both.

## 2026-12-24, 01:15 UTC: the lead's rule for main `498674247c56`

**The lead, 00:55 and 00:56 UTC, in short:** try every patch on the new main; write hash, tree and ledger; say which are on main through #925, #926 or #964; one that no longer applies is cut again once and goes back to its audit as a second form. A run under way stays on its main. What had not started runs once on the new main: the suites, the plain checks, first load, and of the browser jobs only those that hold a patch's own checks or open a screen it changes. No READY on a tree whose suite did not run on the exact cut. For EDITOR-THREE-TOGETHER, `question-editor` and `teacher` here are enough; CI runs the rest on the pull request. Main's own CI on `498674247c56` had not finished at 00:55 UTC.

- **None of my twenty-one is on main through those merges:** each still brings its own change there. The rest was done at 01:12 UTC, in the section below.
- **The risk, in one line:** the student jobs and the other jobs that passed on `5083a3cd6aac` are not run again here with the new main's student and calculator changes; no patch of mine draws on a student's screen, and CI on the pull request runs them all.

## 2026-12-24, 01:13 UTC: main is `498674247c56`; three re-cut, one of them in code

Main moved at 00:53 UTC (#964, #925, #926: the teacher reads the week, fourteen polish fixes, the new teacher view's path to standard; the default view is unchanged).

- **Eighteen patches, both joins and `EDITOR-THREE-TOGETHER` apply unchanged,** `ledger:switches` 0 on each. Hashes stand. `EDITOR-THREE-TOGETHER` gives tree `84d87ad2ea25` there.
- **REVIEW-ASKS-FIRST `213087a69938`** (tree `f770d58d4ee8`) and **LIBRARY-FILTERS-SAID `e361a3d1669f`** (tree `0d94bc65ecdd`): cut again, no product or test line differs.
- **HELD-LIBRARY-OPENS-ITS-LESSON `b33371b554ee`** (tree `c2f485af3bf2`): a true clash with #926, mended for the new teacher view; the README says how. The classic view is as before. No new words.
- All three go to their audits again. All twenty-one joined: tree `a9959cd7f051`, ledger 0, 1,784 of 1,784 platform tests that name a file of ours.
- **The browser list on `5083a3cd6aac` runs on to the end of its 59.** The 13 layout jobs had not started; they run once, on the new main.
- **Queued on `498674247c56`:** first load of all twenty-one and of the three alone. On the twenty-one: `teacher-new-view` (a new job of #926), `teacher-case-review` (it holds a new check of Create and Assign), `teacher`, `question-editor`, `honors-ccmr`, `app-urls`, `district-id`, `browser-accessibility-new-teacher-view` and the 13 layout jobs, chosen by which drivers and teacher screens the move changed. On the three alone, tree `84d87ad2ea25`: `teacher` and `question-editor`. On both trees: tests/tools, the 19 plain checks, the platform suite, the 38 emulator suites. The held Library patch, driven in the new view.

**Audit three, 00:54 UTC, in full:** "Audit three: EDITOR-THREE-TOGETHER c5e46b44e995 CONFIRMED on 5083a3cd6aac. Your comparison is right: outside the shared record every file is the three patches' own, and the record keeps all five rows. Tree 19e786584b84, ledger 0. I ran the two things you had not, on these three alone: question-editor exit 0, first load 0 on all three pages. For the owner's yes I have only your word, and have asked the lead to check it."

## 2026-12-24, 00:58 UTC: the lead's rulings, and the evidence for the nine

**The lead, 00:51 UTC, in full:** "Rulings. (1) You are right that 547 is carried by EDITOR-SHOWS-THE-QUESTION and has its yes; my list was wrong. The two last-column items (547: long wording on a card cut at four lines where today it is cut at 240 characters; 342: "36 of 37 questions included · grade weights add up to 58") need a new yes by the integrator's rule: I put both to the owner now in one line. Held for it. (2) EDITOR-THREE-TOGETHER c5e46b44e995, tree 19e786584b84: good; audit three reads it; then measure first load of the three alone and run the suites and the build-comparison browser jobs on that tree, since it is the form that lands. (3) The nine you read as approved on 23 December: I will not confirm a yes from my memory. Put on your page, for each of the nine, the line of docs/commercial/owner-decisions.md (commit and the owner's words) and the line of the owner's page that names the patch; where the page names an older hash, your comparison showing every product line the same. With that written, I list them on my board as approved by that yes, for the integrator to confirm. The sentence that overstates MENU-FITS (at 600 high, Archive and Delete need a scroll) goes to the owner. (4) The nine with no yes stay held; I list them for him."

**The owner's words, the same for all nine.** `docs/commercial/owner-decisions.md` on `claude/district-platform-phase2`, written by commit `b2a4bf44d`; line 551 at `24cc8422e`: "**Polish groups 1 to 5 and 7 to 9 answered (23 December 2026, about 05:25 UTC).** The owner's words: "Yes to polish 1-5 and 7-9". The groups are those on docs/commercial/owner-polish-yes-2026-12-23.md on claude/lane-polish-walk as it stood at that time. Each fix in those eight groups may be opened as a pull request once its audit says take, and merged when green and clean; a fix an audit holds or sends back waits for its corrected cut."

**The page the owner answered.** `docs/commercial/owner-polish-yes-2026-12-23.md` on `claude/lane-polish-walk` at `b6f692150` (05:09 UTC, the last change before the yes; read from the full history on GitHub, because my clone does not reach it). Line 11: "| 3 | Assignments, and the review before assigning | 8 |"; line 47 heads group 3. The next copy my clone holds, `3725c27ca`, has these seven rows word for word the same, and marks the group **Yes**. The rows that name a patch of mine:

| Patch | Line at `b6f692150` | Row | Hash the page names | Hash now | Product lines, named cut against now |
| --- | --- | --- | --- | --- | --- |
| ASSIGNMENT-MENU-FITS | 52 | 32 | `c6cbdd515e64` | `8303e9a1fd55` | compared: the same |
| ASSIGNMENT-MENU-EDIT-QUESTIONS | 52 | 32 | `fe26a2397e74` | the same file | the same file |
| REVIEW-ASKS-FIRST | 53 | 12, part | `2fc0674915e5` | `bc55a033d922` | compared: the same |
| REVIEW-FIRST-BOX-QUIET | 54 | 28 | `f613ec960deb` | the same file | the same file |
| REVIEW-FIRST-BOX-WORDS | 54 | 28 | `c8b54a4b7a7f` | the same file | the same file |
| REVIEW-TITLE-ONCE | 55 | 340 | `e367349e2095` | `43c23a6a2379` | compared: the same |
| OLDER-LESSON-WORDS | 56 | 44 | `e3ec1512ebf3` | the same file | the same file |
| PACING-PLAIN-WORDS | 57 | 156 | `dcaa79376df0` | the same file | the same file |
| EXIT-TICKET-TIMING-ENDS | 58 | 392 | `864c9a38683a` | `06b166a78146` | compared: the same |

- **How compared:** the older file was found in this branch's history by its sha256. From each file, every added and removed line outside `tests/` and the switch ledger was taken, in order, and the two lists put through `diff`: no difference in any of the four.
- **Queued on `EDITOR-THREE-TOGETHER` alone (moved to the new main since, see above):** first load by content; the browser jobs `question-editor`, the only one whose drivers open the question editor, and `teacher`; tests/tools and the 19 plain checks; the platform suite; the 38 emulator suites. CI's own planner would run 69 browser jobs for this change; CI runs those on the pull request, and all of them with the twenty-one joined are what is running here now.

## 2026-12-24, 00:50 UTC: the owner's yes, read against each patch

**The lead, 00:47 UTC, in short:** the owner said yes to the eight polish groups (Q347, 00:37 UTC); each row may merge once its checks are clean and an audit's TAKE stands; the integrator merges; no release, deploy or switch. Mine: rows 53, 342 and 547. Read the owner's page against the present patches, list anything a person sees that the page does not say, say which patch carries 547, confirm that the other held cuts still wait, one table. Nothing lands before the 72 browser jobs end and the lead writes the ready row.

I read the answer itself on `docs/commercial/owner-decisions.md`, and the long list as it stood before the answer (`c3bb04704`). Group G and H give row numbers only; the words are in group 39 of the long list, which the page points to.

**In Q347's yes: three patches**

| Row | Patch | sha256 | Audit and verdict | What the owner's page says against the patch |
| --- | --- | --- | --- | --- |
| 547 | EDITOR-SHOWS-THE-QUESTION | `8a0f0d0d5e36` | three: TAKE, CONFIRMED on this hash | The same words and the same hash. **Not said there:** long wording on a card is cut at four lines; today it is cut at 240 characters |
| 342, last part | EDITOR-COUNTS-QUESTIONS | `68511efb5e64` | three: TAKE | The same words and hash. **Not said there:** with a question left out it reads "36 of 37 questions included · grade weights add up to 58"; today "36 included · 1 excluded · 37 stored · 58 total grade-weight units" |
| 53, a part | EDITOR-NAMES-GRADE-EXPORT | `bdd4f1023a2b` | three: TAKE | The same words and hash. Nothing more changes |

- **The two "not said there" are for the lead to rule on:** covered, or a new yes. I count neither as covered. Recommendation: ask the owner for both in one line; they follow from what the owner approved and no student sees them.
- **547 is EDITOR-SHOWS-THE-QUESTION**, which the lead's message lists among those still waiting. By the page it has its yes.
- **The three write one ledger record,** so the second and third clash there, whatever the order. New: `EDITOR-THREE-TOGETHER` `c5e46b44e995`, the same six commits with that record joined. On main `5083a3cd6aac` it applies by plain `git am`, tree `19e786584b84`; `ledger:switches` 0; every product, test and note line is the three patches' own; 177 of 177 tests in the 22 files that name these files or the ledger. **Its audit has not seen this file.** No server function. First load of these three alone was not measured: the six word cuts together were 0 bytes on `716113f5d045`, and all twenty-one on `5083a3cd6aac` change no first-load file of theirs.

**Already in the yes of 23 December, about 05:25 UTC ("Yes to polish 1-5 and 7-9"), group 3: nine patches I was still listing as waiting**

| Row | Patch | sha256 now | On the owner's page as | Audit two unless said |
| --- | --- | --- | --- | --- |
| 32 | ASSIGNMENT-MENU-FITS | `8303e9a1fd55` | `c6cbdd515e64` | TAKE, confirmed on `5083a3cd6aac` |
| 32 | ASSIGNMENT-MENU-EDIT-QUESTIONS | `fe26a2397e74` | the same | TAKE |
| 12, part | REVIEW-ASKS-FIRST | `bc55a033d922` | `2fc0674915e5` | TAKE, confirmed on `5083a3cd6aac` |
| 28 | REVIEW-FIRST-BOX-QUIET | `f613ec960deb` | the same | TAKE |
| 28 | REVIEW-FIRST-BOX-WORDS | `c8b54a4b7a7f` | the same | TAKE |
| 340 | REVIEW-TITLE-ONCE | `43c23a6a2379` | `e367349e2095` | TAKE, confirmed on `5083a3cd6aac` |
| 44 | OLDER-LESSON-WORDS | `e3ec1512ebf3` | the same | TAKE |
| 156 | PACING-PLAIN-WORDS | `dcaa79376df0` | the same | TAKE |
| 392 | EXIT-TICKET-TIMING-ENDS | `06b166a78146` | `864c9a38683a` | three: CONFIRMED on `5083a3cd6aac` |

- For the four whose hash moved, I compared the cut the page names with today's: **every product line is the same.**
- The copy the owner answered is found, and the rows are the same: see the section above.
- **One sentence on that page says more than the patch does:** "All sixteen actions show on a laptop screen". True of a window 768 high. In a window 600 high, nearer a real Chromebook with the browser's own bars, Archive and Delete still need a scroll. The page says so only for "a much shorter window". For the lead: tell the owner, or not.

**No yes found: nine patches wait**

| Row | Patch | sha256 | Audit | Owed |
| --- | --- | --- | --- | --- |
| 170 | CLIPBOARD-REFUSED-IN-WORDS | `31c06bd9c4ce` | three: TAKE | The owner; lands with the repair pair |
| 548 | REPAIR-SAYS-WHAT-CHANGED | `93ea12a25912` | three: TAKE | The owner |
| 548 | REPAIR-CENTER-PLAIN-WORDS | `e1e9714dcac3` | three: TAKE | The owner |
| 432, part | LIBRARY-FILTERS-SAID | `627bef8f9b88` | three: TAKE | The owner |
| none | PASTED-QUESTION-KEEPS-ITS-SECTION | `cc5b33397b99` | three: TAKE | The owner; on no page of theirs that I found |
| none | REPAIR-IMPORT-KEEPS-SECTION | `d1f79850bc56` | three: CONFIRMED | The same |
| none | EXIT-TICKET-BACK-UNTIMED | `b341b76b5989` | three: CONFIRMED | The same; goes on top of TIMING-ENDS |
| none | HELD-LIBRARY-OPENS-ITS-LESSON | `6805efceefd8` | three: CONFIRMED, held | The same |
| 393 | HELD-EXIT-TICKET-TIMING-ENDS-UPGRADE | `270aa3cd0a9d` | three: CONFIRMED, held | The integrator by file, then the owner, then a deploy |

**What ran, for all of the above joined:** platform suite 22,545 pass of 22,547, 0 fail, 2 skipped, and all 38 emulator suites, on `716113f5d045` (tree `8ef3225b8f4e`). First load by content and the browser jobs on `5083a3cd6aac` (tree `dfa160d014e5`): sign-in 0, both Homes 4 bytes smaller; 49 of 72 browser jobs pass, one is red as below, the rest are running.

- **`student-teacher-journeys/teams-family-emails` is red here by the rig, not by a patch.** Every check in it passes; `teamsEmailPage.mjs` and `teamsReportCardPage.mjs` end with exit 9 because they answer an outside address themselves inside the browser and the rig cannot tell that from a real answer. It is the known row in KNOWN-LOCAL-RESULTS.md, word for word. I read both drivers: the one address is answered by the test's own page. No patch touches these files. CI's run decides.

## 2026-12-23, 21:32 UTC: platform suite, first load and the five journeys, all clean

- **Platform suite on `716113f5d045`, all twenty-one joined, tree `8ef3225b8f4e`:** 22,547 run, 22,545 pass, 0 fail, 2 skipped. npm's own exit code was not captured (I stopped the script that would have written it down); the totals are the suite's own.
- **First load on main `5083a3cd6aac`, tree `dfa160d014e5`, by content with names held still:** sign-in 0, student Home 4 bytes smaller, teacher Home 4 bytes smaller. The one file whose content changes is `storedAssignmentV5`.
- **Browser jobs, same main and tree, sealed rig `5b720c821`:** 5 of 5 journey jobs pass (teacher, question-editor, honors-ccmr, pass3-student-journeys, app-urls). The other 67 are running: 54, then the 13 layout jobs.
- Main was still `5083a3cd6aac` at 21:32 UTC.

## 2026-12-23, 20:29 UTC: audit two confirms the review pair

**Audit two, 20:29 UTC, in full:** "Both new hashes confirmed on 5083a3cd6aac: REVIEW-ASKS-FIRST bc55a033d922 (cb8b71a80236), REVIEW-TITLE-ONCE 43c23a6a2379 (50f046042355), ASSIGNMENT-MENU-FITS unchanged (585b1d2d4b75). TAKE each, once the owner says yes to the look. Run on the three together: setupGuard, colleagueClass C1 to C12, journeys.mjs at 1366 and 1024, 859 platform tests, 17 plain checks, all pass. Your 72 CI jobs and first load on this main stay yours. In full in docs/handoffs/lanes/audit-two.md on claude/lane-audit-two."

- Every re-cut for #901 is now confirmed by its audit. Still mine: the platform suite (running on `716113f5d045`), then first load and all 72 browser jobs on `5083a3cd6aac`.

## 2026-12-23, 20:18 UTC: audit three confirms the four re-cuts

**Audit three, 20:18 UTC, in full:** "Audit three: all four re-cuts CONFIRMED on 5083a3cd6aac: 06b166a78146, b341b76b5989, cca1ca3b8d01 and, still held, 6805efceefd8. Trees match, no line of yours moved. The Library patch and #901 do not clash: I drove six lessons from the Library with no class chosen, and each opened with the focus on its card. With a class chosen I leave it to your browser run. Your emulator totals are recorded as your account."

- **HELD-LIBRARY-OPENS-ITS-LESSON with a class chosen, driven by me on this main:** right. All twenty-one joined (tree `dfa160d014e5`), a production build with the emulators in the sealed rig (`5b720c821`), CI's fonts, at 1366 and at 1024 by 768: teacher sign-in, Assignments, a class of the teacher's own chosen, Library. A lesson given to that class opens with the focus on its card and no banner. One that is not given opens beside the class's own lesson, with the focus on its card and "Opened from Library · not given to this class"; Clear filter takes both away. The class stays chosen throughout. With no class chosen it is as audit three says. Not driven: a lesson given only to a colleague's class.

## 2026-12-23, 20:17 UTC: pull request #962 is not my exit ticket fix, and the two agree

The lead, 19:46, 19:50, 20:05 and 20:07 UTC, in short: #962 (head `d4cfb8e93233`, "exit ticket timing never set") changes the same files; is it my patch, and do mine and the UPGRADE add anything on top? Cut TIMING-ENDS, BACK-UNTIMED, their join, REVIEW-ASKS-FIRST and REVIEW-TITLE-ONCE again on `5083a3cd6aac` from main's records, no code line changed; one list of every patch; hashes to audits two and three, Gate Rider, The Balance and the lead. If #962 lands first, the record is joined once more on main after it. Gate Rider and audit three (19:46 and 20:00 UTC) found the same: only the record clashes; audit three's own join gives tree `4f0153980d1c`, the same as mine.

**All five cuts were already made and sent (the section below).** #962 read only, tried in scratch, nothing of it is in any patch of mine.

| Stored timing | What happens | #962 | TIMING-ENDS, BACK-UNTIMED, UPGRADE |
| --- | --- | --- | --- |
| never set | Review opens | shows it on when the lesson has an exit ticket, with the day the timer uses; main shows it off | nothing |
| never set | Review is saved | leaves it unset if the box is left ticked, or if there is no exit ticket; main writes "off" | nothing |
| never set | the last exit ticket is taken out, or one comes back | nothing | nothing, and rightly: the timer goes off and on by itself |
| on | the last exit ticket is taken out in the question editor | nothing: another question is locked and timed | TIMING-ENDS turns it off and says so |
| on | the same, by a content upgrade on the server | nothing | UPGRADE turns it off and says so |
| off | an exit ticket is put back in the question editor | nothing | BACK-UNTIMED says that it is still off |

- **Different faults, one meaning.** #962 mends Review for a lesson whose timing was never set. Mine act only on a stored "on" (TIMING-ENDS, UPGRADE) or a stored "off" (BACK-UNTIMED). Nothing contradicts. After TIMING-ENDS writes "off", #962's Review shows it off, which is what my words tell the teacher.
- #962 also keeps a student's scratchpad pages; mine does not touch that.
- **Tried in scratch:** `5083a3cd6aac` with #962 merged clashes in two ledger records (`TeacherWorkspace.jsx`, `workspaceAssignmentActions.js`), in no code. Over it, TIMING-ENDS, BACK-UNTIMED, their join and the UPGRADE apply with no code clash; `ledger:switches` 0 once the records are joined; 253 of 253 tests on the exit ticket, its timer and its close, #962's own four among them. Not driven on screen.
- If #962 lands first, the three exit ticket patches' ledger record is joined once more on main after it, and the hashes change again.

## 2026-12-23, 20:14 UTC: main is `5083a3cd6aac`; five re-cut for their records; the emulator suites are in

The lead, 19:43 UTC, in short: main moved at 19:27 UTC (#901, a teacher sees their own classes; many teacher files). Stop nothing. Say whether each patch applies and whether it shares a file; a clash is cut again from main's file and goes to its audit again; a patch that reaches into what #901 changed in the class lists needs the integrator's word. The pass now running is the last full pass of the browser list; for later moves, only the jobs the move truly reaches, by reading the driver, and the top tree's platform and emulator suites once. CI's run on the pull request is the final word.

- **Five patches share a file with #901:** REVIEW-ASKS-FIRST (`LessonPreflightModal.jsx`), REVIEW-TITLE-ONCE, EXIT-TICKET-TIMING-ENDS and EXIT-TICKET-BACK-UNTIMED (`workspaceAssignmentActions.js`), HELD-LIBRARY-OPENS-ITS-LESSON (`assignmentsTabView.jsx`). **All their code applies on main's files; only ledger records clashed.** Re-cut from main's records, with the exit ticket join; no code line differs. New hashes and trees in the README. The other fifteen and the repair join are unchanged.
- **None touches a line #901 changed or a class list.** HELD-LIBRARY reads the chosen class to say "not given to this class"; it does not build or filter a class list.
- The whole stack: tree `dfa160d014e5`, `ledger:switches` 0; 1,724 of 1,724 platform tests that name a file of ours.
- **All 38 emulator suites on `716113f5d045`, all twenty-one joined, tree `8ef3225b8f4e`: every one exit 0, 1,695 pass, 0 fail.** Sealed from the network. live-challenge-launch 11, challenge-finish 710, demo-people-writer 21, rules 481, path-release 4, identity-repair 4, account-merge 14, district-export-purge 6, district-messaging-switches 17, district-backfill 11, district-settings-copy 9, district-backfill-undo 3, district-settings-read 8, district-readiness 9, unverified-teacher-sign-ins 4, callable-isolation 5, student-purge 36, two-district-rehearsal 28, district-jobs 15, record-district 13, district-records 6, lesson-import 6, storage-rules 8, outside-ids 11, schools 6, teacher-tokens 4, district-end-mark 7, my-path-journey 12, district-guard 11, student-deletion 48, roster-link-deleted-student 20, classroom-push-drain 6, path-choice-report 5, classroom-regrade-report 7, line-graph-launch 4, warmup-reopen 1, secure-exam-auto-finalize 11, callable-boundaries 113.
- The platform suite is running on that same tree.
- **All 72 browser jobs run on `5083a3cd6aac`, tree `dfa160d014e5`:** none had started. First load is measured there first.

## 2026-12-23, 19:25 UTC: main is `7ce89961f5ce`; nothing clashed

The lead, 19:17 UTC, in short: main moved at 19:13 UTC (#951, step credit is for progress toward the answer: the step solver, multi-relation algebra, linear intercepts, the server's step marking). For this and every later move: stop nothing, a running list, suite or emulator run finishes on its main, labelled; say at once if a patch does not apply or shares a file, and start any re-cut from main's file; after the list ends, run again on the newest main only the browser jobs a build comparison names, those whose server marks a step, and the top tree's platform and emulator suites once.

- **All twenty-one and both joins apply unchanged; no hash changes; none touches a file of #951 or its records.** `ledger:switches` 0 on each and on the whole stack, tree `846a0e6a8bf4`. Trees in the README. No reply was needed.
- **On `716113f5d045`, tree `8ef3225b8f4e` (all twenty-one with the two re-cuts):** tests/tools and the 19 plain checks exit 0; first load by content: sign-in 0, both Homes 4 bytes smaller. The emulator suites are running there and the platform suite follows, there too.
- **On `7ce89961f5ce`, tree `846a0e6a8bf4`:** all 72 browser jobs, none of which had started on a tree with the re-cuts. After them, the platform and emulator suites once more on the main that is newest then.
- **The lead, 19:21 and 19:22 UTC, in short:** in what they do, three built files differ between the two mains: `StepByStepAlgebraCore`, `MultiRelationAlgebraCore`, `QuestionEngine`. First load of main itself: sign-in 0, both Homes +8 bytes. Jobs that open or mark a step run once on the newest main; one not started may run once, there. **My list needs no change:** no browser job had started on the tree with the re-cuts, so all 72 moved to `7ce89961f5ce`, not only the step jobs, and none runs twice for this move.

## 2026-12-23, 19:12 UTC: audit three takes all six held cuts

**Audit three, 19:12 UTC, in full:** "Audit three: REPAIR-SAYS-WHAT-CHANGED 93ea12a25912: TAKE once the owner says yes. EDITOR-SHOWS-THE-QUESTION 8a0f0d0d5e36: CONFIRMED. Trees match, ledger 0; six joined d234a4559c19. repairQuestionName gives the old model's number and the card's for all 1,729 built-in questions, so that line is right. I drove the new words in the question editor on screen: changed equation, lost role, same question, all three right. question-editor job exit 0 and first load 0 on the six joined, so those two are done for these cuts on 716113f5d045, without your other patches. Send the suite and browser totals when they end."

- All six now wait for the owner's yes. Owed to audit three: the platform suite, the emulator suites and the browser totals.

## 2026-12-23, 19:04 UTC: audit three on the six held cuts; two re-cut

**Audit three, 18:52 UTC, in full:** "Audit three: your six held cuts. All trees match on 6cfea1a5890e; all apply on main 716113f5d045 (joined 2ed29fed2393, ledger 0, first load 0, question-editor job passes). Five: TAKE once the owner says yes. REPAIR-SAYS-WHAT-CHANGED 488dd881787d: TAKE WITH CHANGES. CHANGE 1, questionRepairImport.js, repairChangeWords: 'other settings' -> 'other parts of the question'. Today a changed equation, table or list of choices reads "Changes other settings."; 527 of 1,729 built-in questions have such a field. A CHANGE_WORDS row for the mathematics would be better still. CHANGE 2, same file: a Quiz question marked "practice", repaired by a reply that leaves the role out, goes back to the Quiz's rules, and your line says "Changes nothing". Return sectionRole: row.section?.role || '' from stageSingle; pass it to repairChangesToShow and repairChangeLine (one caller in AssignmentQuestionEditor.jsx, two in IncompleteAssignmentRepairCenter.jsx); keep the activityRole change when change.before is not sectionRole. I tried both: 71 related tests pass once your two assertions on the old words move. Add a test for each. YOUR QUESTIONS: 1, all 57 built-in lessons opened: formulas can be read; the four-line cut trims at most a row of pixels. Forced colours stays CI's. 2, I blocked the file: the fallback to main's words works, but no test holds it. 3, confirmed: about 11,900 px down after Paste AI Weight Review, and the pair does not help that button. 4, seen on screen, right. 5, joined, all rows kept. NOT HELD BY A TEST: the fallback in 2, and the question number in the editor's own Repair Center (I made it one too low and all stayed green). RAISE ONLY: the box before Remove still shows code for 160 questions (toPlainMath does not know \dfrac and a few others); 114 cards say "Math tool". Full text on my page."

- **Both changes made, and both gaps closed.** REPAIR-SAYS-WHAT-CHANGED is now `93ea12a25912`, tree `8efbfee0d11a`; EDITOR-SHOWS-THE-QUESTION is `8a0f0d0d5e36`, tree `ddcbc8e84b4b`, one test more and no product line. Both on `716113f5d045`, ledger 0. My own unmerged tests' expectations moved with the words; no check on main is edited.
- **The lead, 18:52 UTC, in full:** "Audit three read your six held word cuts on 6cfea1a5890e and 716113f5d045. Five are TAKE once the owner says yes: EDITOR-SHOWS-THE-QUESTION 963978b91d42, CLIPBOARD-REFUSED-IN-WORDS 31c06bd9c4ce, REPAIR-CENTER-PLAIN-WORDS e1e9714dcac3, EDITOR-COUNTS-QUESTIONS 68511efb5e64, EDITOR-NAMES-GRADE-EXPORT bdd4f1023a2b. One is TAKE WITH CHANGES: REPAIR-SAYS-WHAT-CHANGED 488dd881787d: (1) it says "Changes other settings." when the equation, table or choices changed (527 of 1,729 built-in questions keep some of these in such a field, and that line is all a teacher sees before applying); (2) it can say "Changes nothing" when a repair moves a question back to its section's rules. Both changes are on audit three's page with file and place, tried there, 71 related tests pass. Cut REPAIR-SAYS-WHAT-CHANGED again with both, each with a test you mutation-check, new hash to audit three and me. Also record the audit's order: CLIPBOARD lands with the repair pair, not alone. Then the six joined again with tree, ledger and first load. Your other browser jobs stay as queued."
- **The six joined alone:** tree `d234a4559c19`, ledger 0, 40 of 40, first load 0 bytes and no file changed against `716113f5d045`. The order is in the README.
- **Audit three, 18:55 UTC, in full:** "Audit three, one help for my "Math tool" remark on EDITOR-SHOWS-THE-QUESTION (114 cards): teacher data's patch N, GRADES-DETAILS-WORDS f301cd506083, adds src/platform/question/questionKindWords.js with plain words for all 55 question kinds. If N lands first, your card could use it, and a teacher would read the same name in both places. No re-cut needed for my verdict." Nothing cut for it: a follow-up once N is on main.
- **One more than asked:** the mathematics, a table and the choices each have words of their own. New words for the owner; they are in the README's table.
- Thirteen breakages, each red. All twenty-one joined: tree `8ef3225b8f4e`, ledger 0, 323 of 323 tests that name these files.
- **On `716113f5d045` before the re-cuts (tree `15934d340927`):** `teacher`, `question-editor`, `honors-ccmr`, `app-urls` pass; `pass3-student-journeys` is running. Everything else had not started and runs on the new joined tree, the five journey jobs again at the end because the editor's file changed.

## 2026-12-23, 18:25 UTC: every browser job runs on `716113f5d045`

The lead, 18:21 to 18:24 UTC, four messages, in short: two built files differ between `6cfea1a5890e` and `716113f5d045`, `stepAlgebraEquationVerdict.js` and `editorPreflightWorker.js`; first load 0 bytes. A job not started runs once on the new main. **Every finished browser job runs again once there, last in the queue, unless this page shows a search of its driver, its helpers and the pages it opens that finds none of:** step algebra, radical, systems workspace, Representation Bridge, worked example, Pre-Flight, equationWorkspacePlanner, stepAlgebraDriver. If in doubt, run it. Emulator and platform runs finished on an older main stand with it named; the top tree still owes one run on the newest main before READY.

- **No finished job of mine stands.** I searched the five journey jobs' drivers and the helpers they import; each finds at least one of the words (`app-urls` only in a touch helper; `pass3-student-journeys` in fixtures and drivers; `teacher`, `question-editor` and `honors-ccmr` in a driver). The 13 layout jobs are on the lead's own list or in doubt.
- **So all 72 run on one tree, `15934d340927` on `716113f5d045`.** The order: the five journey jobs; tests/tools and the plain checks; first load; the 38 emulator suites; tests/platform; the 54 browser jobs never run; the 13 layout jobs again.
- The journey list on `6cfea1a5890e` was stopped at 18:25 UTC: `honors-ccmr` had passed; `teacher` and `app-urls` were running, with no result. They would have had to run again.
- The earlier results stay below as evidence for their own mains.

## 2026-12-23, 18:24 UTC: main is `716113f5d045`; nothing clashed

The lead, 18:17 UTC, in short: main moved at 18:02 UTC (#949, odd root powers in step algebra: `stepAlgebraEquivalence.mjs`, `algebraRelationFoundation.mjs`, a new test). A started list stays. Say only if a patch touches those files or their records, or the new test goes red. Jobs that mark a step-algebra or radical answer need this main.

- **All twenty-one and both joins apply unchanged; no hash changes; none touches those files.** Trees in the README; `ledger:switches` 0 on each and on the whole stack (tree `15934d340927`). #949's new test on the stack: 8 of 8.
- The four journey jobs stay on `6cfea1a5890e`: `honors-ccmr` has passed, `teacher` and `app-urls` are running.
- **Nothing after them had started, so it all runs on `716113f5d045`:** tests/tools and the plain checks; first load; the 38 emulator suites; tests/platform; the other 54 browser jobs, the step-algebra and radical ones among them.

## 2026-12-23, 18:08 UTC: the layout jobs are in; the six held cuts go to audit three

- **On `c31cb695c453`, all twenty-one joined, CI's fonts, the rig at `0464cf0ad`: 11 of 13 layout jobs pass.** Large text, contrast (light and dark), keyboard and names, the ratchet, the accessibility sweep, readability.
- **Two red: `forced-colours/desktop` and `/phone`, each at one self-test case, `math-fixed-colour` light, "found nothing".** Exactly the row in the rig's KNOWN-LOCAL-RESULTS.md, seen on main alone. `forcedColorsCertification.mjs`, the command after it, exits 0 in both. Not run again on the new rig: it is not the kind of red the shared caches gave.
- EDITOR-SHOWS-THE-QUESTION draws formulas on the editor's cards, inside words in the app's ordinary text colour (`--mm-text`), with no colour of their own set. That one case cannot be judged in this container, so CI's run is the one to read for it. Said to audit three.
- **Delivered to audit three:** the six held cuts, by the lead's yes of 07:24 UTC, with what has not run named: the other 54 browser jobs.
- Running now on `6cfea1a5890e`, the rig at `5b720c821`: the four journey jobs, then the rest of the queue.

## 2026-12-23, 17:26 UTC: main is `6cfea1a5890e`; one held patch re-cut

The lead, 17:18 UTC, in short: main moved at 17:09 UTC (#952, delete sees moved students: `functions/authoringFunctions.js`, its ledger record, three platform tests). A started browser list stays where it is. Say whether the patches apply; tell the lead only if a patch touches that file or its record, or one of the three tests goes red. Only jobs that delete or archive a lesson need this main. `dc8f618d28a3` has a finished green CI run (51364901775: 101 success, 0 failed, 3 skipped); `c31cb695c453` never will. "All of CI's browser jobs" is the list with no filter: compare yours, and say if it was short. First-load bytes are always given with their main.

- **HELD-EXIT-TICKET-TIMING-ENDS-UPGRADE touches that file and clashed in the ledger record only.** Re-cut from main's record with ours added; sha256 now begins `270aa3cd0a9d`; no code line differs. The other twenty and both joins apply unchanged. Trees in the README; `ledger:switches` 0 on each and on the whole stack. Told to the lead.
- **Audit three, 17:20 UTC, on the old cut:** "HELD-EXIT-TICKET-TIMING-ENDS-UPGRADE 9fd427358d3c no longer applies on main 6cfea1a5890e (#952). Only docs/plans/switch-ledger/functions/authoringFunctions.js.json clashes; the code applies. Keep main's 21 rows, add your 3, sorted by key: tree d65ed06f6e20, ledger 0, its own test with the three #952 changed passes, 36 of 36. The exit-ticket pair and its join apply unchanged: 75b61615832c. No hurry, it is held; send the new hash when you cut it." The new cut gives that same tree; its hash is sent.
- **Audit three, 17:26 UTC, verdict on the new cut:** "270aa3cd0a9d CONFIRMED, still held. Tree d65ed06f6e20 matches, ledger 0, only the ledger record moved. Send the emulator totals when they end." Owed: the emulator totals.
- **The three tests of #952, with all twenty-one joined: green** (`singleClassGuard`, `studentWorkAnywhere`, `testCycleSecureWorkflowWiring`), with `switchLedger` and the upgrade's own: 50 run, 50 pass.
- **My browser list was not short:** with no filter the rig gives 72 jobs for these files, and all 72 are in my list. On the node side, all 38 emulator suites that `full-platform-suite.yml` names, read from the file itself.
- **Which tree each job rests on.** `dc8f618d28a3`: `question-editor`, passed; tests/platform, tests/tools and the plain checks, passed. `c31cb695c453`: the 13 layout jobs, running, 3 passed so far (ratchet, contrast and targets, dark contrast). `6cfea1a5890e`, not started: `teacher`, `honors-ccmr`, `app-urls`, `pass3-student-journeys`; the node side again, because server code changed; then the other 54 browser jobs.

## 2026-12-23, 16:58 UTC: the newer rig for everything after the layout jobs

The lead, 16:54 UTC, in short: (1) the shared rig let two jobs share build caches, which can give a false red; mended at `5b720c821`; take it for the next run, do not stop a running list; a pass stands; a red made two at a time on an older rig is run again on the new one before it is believed; never two checkouts at once on one `node_modules`. (2) Jobs that run the real server functions, and accessibility jobs that open Administration's Path coverage, also need the newest main. (3) A finished job keeps its result on its own tree; a list may rest on two trees, each job labelled; no job runs twice to keep a list on one tree.

- The layout jobs now running are on the older rig, `0464cf0ad`, from one checkout. A red there is run again on the new rig first. Everything after them runs on `5b720c821`. No stray link in my `node_modules`.
- By (3), `question-editor` keeps its pass on `dc8f618d28a3`: it is on neither list of jobs that submit work. `teacher`, `honors-ccmr`, `app-urls` and `pass3-student-journeys` run again on `c31cb695c453`. Every other browser job runs once, there. This replaces "all five run again" below.

## 2026-12-23, 16:45 UTC: main is `c31cb695c453`

The lead, 16:40 UTC, in short: main moved at 16:32 UTC (#948, a reopened Warm-Up; #941, content fixes 1). Say whether each patch applies, its tree and ledger; say at once if a patch touches the server's marking and deadline files, the Path bank or its release, a lesson file, or `fakeServer.js`; a list already running finishes on its base; then run again only the jobs that load a built file that differs. A red at `newStudentViewSecureTest.mjs`, "a course Test at 1366", is a chance red on main alone: run it again on main alone and report both. A first-page timeout under load in `afterLastMiss.mjs` or `unansweredChoiceGates.mjs` is not a verdict.

- **All twenty-one apply unchanged; no hash changes; no clash; none touches a file on the lead's list.** Trees in the README. Each patch on its parent and the whole stack against main: `ledger:switches` 0.
- `sectionDeadline.mjs` gained a Warm-Up function only. The exit ticket patches say nothing about a Warm-Up, so their words stay true.
- **Which jobs need the new main** (the lead, 16:43 UTC, in short: one built file differs, `PathCoverageAudit.js`, the Administration "Path coverage" screen, not in any first load; run again only jobs that open that screen, that submit or mark through the changed `fakeServer.js`, or that read a changed lesson file; name them and why; the rest stands on `dc8f618d28a3`). Only the five journey jobs had run on `dc8f618d28a3`. All five run again: they use the harness whose `fakeServer.js` changed, and I have not sorted out which of them submit. Every other browser job had not started, so it runs on the new main anyway.
- **On `dc8f618d28a3`, all twenty-one joined:** 5 of 5 journey jobs pass (CI's fonts); tests/tools and all nineteen plain checks exit 0, `ledger:switches` too; first load by content: sign-in 0, both Homes 4 bytes smaller. **All of tests/platform: 22,407 run, 22,405 pass, 0 fail, 2 skipped**, ended 16:51 UTC.
- **Moved to `c31cb695c453`, in this order:** the layout jobs (started 16:51 UTC); the five journey jobs; tests/tools and the plain checks; first load; the emulator suites; all of tests/platform; the rest.

## 2026-12-23, 15:27 UTC: main is `dc8f618d28a3`

The lead, 15:20 UTC, in short: main moved at 15:09 UTC (#936, Live Challenge on a shared device; #946, function notation, literal formulas and capital letters in answers; 61 files). Say what applies and the trees; a browser list under a quarter done moves to the new main; tell at once if a patch touches answer checking, Live Challenge, sign-in, device storage or authoring; two jobs at most and one rig at a time.

- **All twenty-one apply unchanged; no hash changes; none touches any file on the lead's list.** Trees in the README. Whole stack: `ledger:switches` 0.
- **On `0d0883f236ff`, all twenty-one joined, in CI's fonts: 5 of 5 journey jobs pass**, every command exit 0: `teacher`, `question-editor`, `honors-ccmr`, `app-urls`, `pass3-student-journeys` (with #944's `setupGuardJourneys` and `proctorSubmitJourneys`).
- That list was at 5 of about 72, so it moves here. The two layout jobs that had been running for ten minutes were stopped; they had given no result.
- **Queued on `dc8f618d28a3`, in this order:** the five journey jobs; tests/tools and the plain checks; first load; all of tests/platform; the layout jobs; the emulator suites; the rest.

## 2026-12-23, 15:01 UTC: the math fonts were right

The lead, 14:58 UTC, in short: a tree whose `node_modules` is a symlink can make the harness's dev server refuse the math fonts (403), so formulas are drawn in another size; a layout result made that way is not counted; answer if you use symlinks.

My trees use symlinks. **No result waits.** `ci.mjs` binds a real copy into each job, and no log of mine has a 403 on a font. The rig's own dev server, asked on a symlinked tree, answers 200 for the KaTeX files, and the page reports KaTeX_Main loaded. The built pages, which all the pictures come from, carry the fonts.

## 2026-12-23, 14:53 UTC: the measured claims hold in CI's fonts

The lead, 14:36 UTC, in short: `ciFonts.conf` draws what CI draws (checked against CI's own pictures); layout results through the rig at `933dde7ac` or later stand; a red seen in Inter may be false, so whatever was changed or held for one is run again; a first-page timeout on a cold server is not a verdict; `480698680928` has a green CI run too (51336252151).

On main `0d0883f236ff`, all twenty-one joined, in CI's fonts:

- **Point 3 applied to me:** ASSIGNMENT-MENU-FITS came from a red I saw in Inter. Journey M on main without the patch: **exit 1**, at 1440 and 1024 wide, six actions cut off. With the patches: **exit 0** at both, alone and in CI's own job. The fault is real and the patch mends it.
- PASTED's refusal: in sight at 1366 and 1024 by 768, its last line not covered.
- CI's jobs `teacher`, `question-editor`, `honors-ccmr`: pass, every command exit 0.
- The six new cuts driven again: no blank and no code word in the 37 questions; the words as written.
- Seen in the pictures: on main an error in the question editor sits at the end of the dialog, out of sight. CLIPBOARD-REFUSED-IN-WORDS needs the repair pair for its sentence to be seen at Paste AI Replacement. In the README.

## 2026-12-23, 14:12 UTC: every browser result so far was drawn in the wrong font

The lead, 14:12 UTC, in short (in full in the lanes lead's message to every lane): these containers draw system-ui and sans-serif in Inter; CI draws them in DejaVu Sans, which is wider. The shared rig draws in CI's fonts from `933dde7ac` on. **A layout result made in Inter is not a pass and not a fail: it is not counted.** A check that only reads behaviour or data keeps its result, labelled "drawn in Inter". Every picture so far is in Inter.

**Not counted any more, to run again in CI's fonts:**

- Journey M of ASSIGNMENT-MENU-FITS, and that patch's claim that all sixteen actions fit a window 768 high; the sizes measured by hand for a shorter window too.
- PASTED-QUESTION-KEEPS-ITS-SECTION: that the refusal is in sight under the Paste button, at 1366 by 768 and 1024 by 768.
- The heights and places in the pictures of the review patches, the content upgrade, the Library and the six new cuts.
- All the accessibility, contrast, large text, teacher sweep, focus, dark mode and forced colours jobs, on `2e9ff54b9927` and `c9734b4b6bbe`. In the journeys, the ones that measure: `phoneSaveLine`, `assignmentChrome`, `resizeLoop`, `matrixLabPhone`, `staarMode`, `practicePassSwitch`'s phone half.

**Keep their result, drawn in Inter, because they read what a screen says or what was saved:** `questionEditorPreflight`, `questionEditorSupersession` (its button heights apart), `honorsCcmr`, `dol2ReviewHonors`, main's own `journeys.mjs`, `supportEvidence`, `walkthrough`, `prerequisiteEarly`, `dolExtraTime`, `recoveryDraftCrossDevice`, `teacherSignals`, `teacherCodeRecovery`, `caseReview`, `recoveryHold`, `responseInspector`, `studentName`, `draftSaveNoticeReload`, `askMyTeacher`, `sectionDoor`, `appUrl`, `studentScreenChange`, `innerScreenBack`, `findWork`, `districtId` and the rest of its job, `privateControls`; and my own drives of what a paste, a save or an import does.

**No browser at all, so not touched:** tests/platform, tests/tools, the plain checks, first load, the emulator suites.

**Running next, in CI's fonts, on main `0d0883f236ff` with all twenty-one joined** (rather than on the older mains): the jobs with journey M and the question editor first, then the layout jobs, then the rest.

## 2026-12-23, 14:07 UTC: audit two confirms three re-cuts and takes the repair pair's join

Audit two, 14:07 UTC, in full: "REVIEW-ASKS-FIRST d37b66c0333a, REVIEW-TITLE-ONCE dcf2fcae8952 and ASSIGNMENT-MENU-FITS 8303e9a1fd55 are CONFIRMED on 0d0883f236ff, each once the owner says yes to the look. All your trees matched mine. I drove the three together beside #944: setupGuardJourneys.mjs passes at desktop and phone, and the "Nothing was saved" notice covers neither the fields nor the buttons. LEDGER-REPAIR-PAIR-TOGETHER 38e5595f2b3b: TAKE, only in one pull request with its two partners; my tree with the pair is also 64a34f758ceb. One leftover, not a condition: Review / Edit Setup still says the title twice ("title · Existing · title"). It is `Existing · ${assignment.title}` at src/app/teacher/TeacherWorkspace.jsx line 495, and the same small change as REVIEW-TITLE-ONCE would mend it. Whether to add it is for you and the lead. If it goes into REVIEW-TITLE-ONCE, send me the new cut."

- The leftover is in `TeacherWorkspace.jsx`, the integrator's file. It is not cut: it is a polish note, and the lead has it.

## 2026-12-23, 13:49 UTC: main is `0d0883f236ff`; six re-cut for their records

The lead, 13:31 UTC, in full: "Main is 0d0883f236ff (#944; take it from git): it changes src/app/teacher/workspaceAssignmentActions.js and its ledger record, TeacherWorkspace.jsx, LessonPreflightModal.jsx, functions/authoringFunctions.js and four teacher journeys. Gate Rider reports your EXIT-TICKET-TIMING-ENDS ec991bd71a07 does NOT apply there (the ledger record docs/plans/switch-ledger/src/app/teacher/workspaceAssignmentActions.js.json moved). Gate Rider's patch 5 and The Balance's patch 5 rest on it. Re-apply all 21 on 0d0883f236ff, cut again what stops (that one first; check your HELD-EXIT-TICKET-TIMING-ENDS-UPGRADE against the changed functions/authoringFunctions.js for meaning, not only for applying), the two joins after it, and send the new hashes to audits two and three, to Gate Rider (session_01L3q7PQyoEHkHyTVvSRPPcQ), The Balance (session_01L3q7PNo1HMEGyGuh3P6LPW) and me. Say whether #944 itself already does what any of your patches does."

- **Re-cut, records only:** EXIT-TICKET-TIMING-ENDS `bd7687ecd7ad`, EXIT-TICKET-BACK-UNTIMED `190d66b0698a`, their join `f4850f7d4555`, HELD-EXIT-TICKET-TIMING-ENDS-UPGRADE `9fd427358d3c`, REVIEW-ASKS-FIRST `d37b66c0333a`, REVIEW-TITLE-ONCE `dcf2fcae8952`. The other sixteen patches, and the repair pair's join, are unchanged.
- **#944 does nothing that one of mine does.** The two meanings checked are in the README.
- **Ran on the cuts:** the platform tests that name their files, with #944's own three: 900 of 900 with the exit ticket pair, 888 of 888 with REVIEW-TITLE-ONCE, 889 of 889 with REVIEW-ASKS-FIRST. 894 of 894 with the held upgrade.
- Queued on this main, all twenty-one joined: tests/tools, the plain checks, first load, the nearest browser jobs with #944's two new journeys, all of tests/platform, the 38 emulator suites. The browser jobs on `c9734b4b6bbe` end first.

## 2026-12-23, 13:21 UTC: main is `474dd9eef5ed`

The lead, 13:16 UTC, in full: "to every lane. MAIN MOVED A FOURTH TIME, verified by me from git: it is 474dd9eef5ed02152dbe2b71477019801cc1e3ea (short 474dd9eef5ed), since 13:05 UTC (#942, the new student view's first group). Take the hash from `git ls-remote origin main`, not from any message. 32 files differ from 480698680928: new files under src/app/student/next, src/components/student/next and src/platform/student/nextView; src/app/lazyScreens.js; TWO LINES in src/App.jsx; vite.config.js; scripts/lib/ciAreas.mjs; ledger records; tests under tests/platform. Its CI run is 51339391574, pending; the run on 480698680928 (51336252151) reads queued and may be cancelled: cite neither. The only green main to cite remains c9734b4b6bbe (run 51305968648). RULING, same shape: do not restart a run in progress; finish it and label it by its base. Then on 474dd9eef5ed: re-apply, record the new tree, run tests/tools, CI's plain checks, `npm run ledger:switches` on the whole stack against main, the first-load check by content (the app shell and the lazy screens list changed), and the platform tests near your patches. If any patch of yours touches src/App.jsx, src/app/lazyScreens.js or vite.config.js, tell me at once whether it still applies. Write the base change in your status file. No reply needed unless something does not apply or goes red."

- **All twenty-one apply unchanged; no hash changes; none touches the three files named.** Trees in the README. Whole stack against main: `ledger:switches` exit 0.
- What was queued for `480698680928` had not started; it is queued on this main instead: tests/tools, the plain checks, first load by content, all of tests/platform, the 38 emulator suites. The browser jobs on `c9734b4b6bbe` go on first.

## 2026-12-23, 13:04 UTC: main is `480698680928`; the emulator suites

The lead, 12:55 UTC, in full: "to every lane. Two things, both verified by me. (1) CI IS GREEN ON c9734b4b6bbe: main's own run 51305968648 finished 12:51 UTC, 101 jobs passed, 0 failed, 3 skipped (the three nightly jobs no push runs). You may now cite it as the main-alone leg for anything cut and run on that commit. (2) MAIN MOVED A THIRD TIME: it is 48069868092b since 12:49 UTC (#943 and #902). 21 files differ from 5e709c6d28ac: functions/functionsCommon.js, functions/testCycleFunctions.js, a new functions/shared/heldSecureQuestions.mjs, firestore.rules and its district draft, their ledger records and a note, and tests under tests/integration, tests/platform and tests/rules. Nothing under src/, tests/browser or .github. 5e709c6d28ac will never have a CI result: its run was cancelled before it started. The run on 48069868092b is 51336252151, queued: do not cite it. RULING, same shape as 11:36: do not restart a run in progress; finish it and label every result with its base. Then on 48069868092b: re-apply, record the new tree, run tests/tools, CI's plain checks, `npm run ledger:switches` on the whole stack against main, and the platform tests near your patches. In addition, because server functions and rules changed: if your patches touch functions/, a Test Cycle or secure Test screen, or anything that reads those callables, run the rules suite, the emulator suites that read a changed file, and the emulator-backed browser jobs nearest your patches again on the new base; a src-only lane says so in one line and names which emulator-backed jobs it re-ran. If a patch touches functions/functionsCommon.js, functions/testCycleFunctions.js or firestore.rules, tell me at once whether it still applies. Write the base change in your status file. No reply needed unless something does not apply or goes red."

- The commit in that note has a wrong digit: main is **`480698680928`**. The lead is told.
- **All twenty-one apply unchanged there; no hash changes.** Trees in the README. Whole stack against main: `ledger:switches` exit 0.
- **Mine touch** none of the three files the lead names. One touches `functions/`: HELD-EXIT-TICKET-TIMING-ENDS-UPGRADE. None opens a Test Cycle or secure Test screen, so no emulator-backed browser job is near them.
- **On `c9734b4b6bbe`, main's own `journeys.mjs` on the patched app: exit 0.** ASSIGNMENT-MENU-FITS breaks no old step.
- **On `c9734b4b6bbe`, the 38 emulator suites, each in its own sealed network: 34 exit 0:** `live-challenge-launch`, `challenge-finish`, `rules`, `path-release`, `identity-repair`, `account-merge`, `district-messaging-switches`, `district-backfill`, `district-settings-copy`, `district-backfill-undo`, `district-settings-read`, `district-readiness`, `unverified-teacher-sign-ins`, `callable-isolation`, `student-purge`, `district-jobs`, `record-district`, `district-records`, `lesson-import`, `outside-ids`, `schools`, `teacher-tokens`, `district-end-mark`, `my-path-journey`, `district-guard`, `student-deletion`, `roster-link-deleted-student`, `classroom-push-drain`, `path-choice-report`, `classroom-regrade-report`, `line-graph-launch`, `warmup-reopen`, `secure-exam-auto-finalize`, `callable-boundaries`.
- **Four not run there:** `demo-people-writer`, `district-export-purge`, `two-district-rehearsal`, `storage-rules`. Each exits 1 before any test, because the storage emulator's file was not in this container and the sealed network refuses the download. The file is here now.
- **Next, on `480698680928`:** tests/tools, the plain checks, the platform tests near the patches, and all 38 emulator suites. The browser jobs on `c9734b4b6bbe` go on until they end.

## 2026-12-23, 11:54 UTC: tests/platform is green on all twenty-one

On main `c9734b4b6bbe`, all twenty-one joined (tree `846ba554852c`): **22,300 run, 22,298 pass, 0 fail, 2 skipped, exit 0.** The six new cuts are in it. It ran before audit two's one line went into REVIEW-ASKS-FIRST's test; that test file passes with the line, 27 of 27, run by itself.

Running next: main's own copy of the journeys, the 38 emulator suites, the other browser jobs, all on that base; then tests/tools and the plain checks on `5e709c6d28ac`.

## 2026-12-23, 11:48 UTC: every pair of the twenty-one, against main

The lead, 11:40 UTC, in full: "Good find on ledger:switches for a pair in one pull request; it becomes a rule for every lane (whole stack against main, not only on the parent). Send LEDGER-REPAIR-PAIR-TOGETHER 38e5595f2b3b to audit two (session_01L3q7PNVcmD93AuaAVGWHfb); I have sent LEDGER-EXIT-TICKET-PAIR-TOGETHER 645afa01a87c to audit three. Check every other stacked pair among your 21 the same way and list the exit codes in your status file. REVIEW-ASKS-FIRST e34352b38b52 and the two alone re-cuts noted. Main is now 5e709c6d28ac: see my 11:36 note."

- LEDGER-REPAIR-PAIR-TOGETHER went to audit two.
- **Every two patches that change the same product file, both on `5e709c6d28ac`, checked against main.** Only the two known pairs fail, alone or with a third patch, and their joins mend them. No product or test file conflicts anywhere. "Records meet": both patches write in the same ledger file, so in one pull request every row of both has to be kept, in key order.

| Together | Records meet | `ledger:switches` | `switchLedger.test.mjs` |
| --- | --- | --- | --- |
| ASSIGNMENT-MENU-FITS + ASSIGNMENT-MENU-EDIT-QUESTIONS | yes | 0 | 0 |
| REVIEW-FIRST-BOX-QUIET + REVIEW-FIRST-BOX-WORDS | yes | 0 | 0 |
| REVIEW-FIRST-BOX-QUIET + REVIEW-ASKS-FIRST | yes | 0 | 0 |
| REVIEW-FIRST-BOX-WORDS + REVIEW-ASKS-FIRST | yes | 0 | 0 |
| REVIEW-TITLE-ONCE + EXIT-TICKET-TIMING-ENDS | yes | 0 | 0 |
| REVIEW-TITLE-ONCE + EXIT-TICKET-TIMING-ENDS + EXIT-TICKET-BACK-UNTIMED | yes | 1 | 0 |
| EXIT-TICKET-TIMING-ENDS + EXIT-TICKET-BACK-UNTIMED | no | 1 | 0 |
| PASTED-QUESTION-KEEPS-ITS-SECTION + REPAIR-IMPORT-KEEPS-SECTION | no | 1 | 0 |
| PASTED-QUESTION-KEEPS-ITS-SECTION + HELD-EDITOR-SHOWS-THE-QUESTION | yes | 0 | 0 |
| PASTED-QUESTION-KEEPS-ITS-SECTION + HELD-CLIPBOARD-REFUSED-IN-WORDS | yes | 0 | 0 |
| PASTED-QUESTION-KEEPS-ITS-SECTION + HELD-EDITOR-COUNTS-QUESTIONS | yes | 0 | 0 |
| PASTED-QUESTION-KEEPS-ITS-SECTION + HELD-EDITOR-NAMES-GRADE-EXPORT | yes | 0 | 0 |
| PASTED-QUESTION-KEEPS-ITS-SECTION + REPAIR-IMPORT-KEEPS-SECTION + HELD-REPAIR-SAYS-WHAT-CHANGED | yes | 1 | 0 |
| LIBRARY-FILTERS-SAID + HELD-LIBRARY-OPENS-ITS-LESSON | yes | 0 | 0 |
| HELD-EDITOR-SHOWS-THE-QUESTION + HELD-CLIPBOARD-REFUSED-IN-WORDS | yes | 0 | 0 |
| HELD-EDITOR-SHOWS-THE-QUESTION + HELD-EDITOR-COUNTS-QUESTIONS | yes | 0 | 0 |
| HELD-EDITOR-SHOWS-THE-QUESTION + HELD-EDITOR-NAMES-GRADE-EXPORT | yes | 0 | 0 |
| HELD-CLIPBOARD-REFUSED-IN-WORDS + HELD-REPAIR-SAYS-WHAT-CHANGED | yes | 0 | 0 |
| HELD-CLIPBOARD-REFUSED-IN-WORDS + HELD-REPAIR-CENTER-PLAIN-WORDS | yes | 0 | 0 |
| HELD-CLIPBOARD-REFUSED-IN-WORDS + HELD-EDITOR-COUNTS-QUESTIONS | yes | 0 | 0 |
| HELD-CLIPBOARD-REFUSED-IN-WORDS + HELD-EDITOR-NAMES-GRADE-EXPORT | yes | 0 | 0 |
| HELD-REPAIR-SAYS-WHAT-CHANGED + HELD-REPAIR-CENTER-PLAIN-WORDS | yes | 0 | 0 |
| HELD-EDITOR-COUNTS-QUESTIONS + HELD-EDITOR-NAMES-GRADE-EXPORT | yes | 0 | 0 |

Pairs not listed share no product file.

## 2026-12-23, 11:43 UTC: main moved again, to `5e709c6d28ac`

The lead, 11:36 UTC, in full: "to every lane. MAIN MOVED AGAIN: it is 5e709c6d28ac (#940, merged 11:21 UTC). Only four files differ from c9734b4b6bbe: functionOperationsMath.mjs, its switch-ledger file, one note and one new tools test. RULING: do not restart a run that is in progress on c9734b4b6bbe. Finish it and label every result with that base. When it ends (or now, if you are idle): re-apply your patches on 5e709c6d28ac, record the new final tree, and run there the tools tests, CI's plain checks, tests/platform/switchLedger.test.mjs, and anything of yours that functionOperationsMath.mjs touches. If a patch no longer applies, re-cut it and send the new sha256 to your audit. Main's own CI run on 5e709c6d28ac is 51319766208, pending at 11:34; the run on c9734b4b6bbe had not finished: cite neither as green. Write this base change in your status file. No reply needed unless something does not apply."

- **All twenty-one apply unchanged; no hash changes.** Trees are in the README. `switchLedger.test.mjs` exit 0 on each and on all joined (`6a2e7d6d1285`), where `npm run ledger:switches` is exit 0 too, with the two joins in.
- Nothing of mine reads `functionOperationsMath.mjs`. The one platform test that names it, `algebra2RichReviewTools.test.mjs`, passes on the joined tree.
- The run on `c9734b4b6bbe` goes on, and its results carry that base. tests/tools and the plain checks are queued on `5e709c6d28ac` behind it.

## 2026-12-23, 11:36 UTC: audit two's line in REVIEW-ASKS-FIRST; a ledger fault in two pairs

The lead, 11:34 UTC, in full: "Audit two (claude/lane-audit-two @ ca5bafd2a) has changed REVIEW-ASKS-FIRST (old-main 1aeaba4d5d9b) to TAKE WITH CHANGES: with the patch, accessibilityNamedControls.test.mjs no longer sees a panel that ignores its heading level (the patch's own new test does). The line to add is in the audit's file, tried. Put that line into your new-main cut (82de1151c609 becomes a new hash), break it by itself to prove it bites, run switchLedger.test.mjs if the ledger is touched, push, and send the new sha256 and tree to audit two (session_01L3q7PNVcmD93AuaAVGWHfb) and to me, and write it in your status file. Audit two also reports these do not apply alone on c9734b4b6bbe: LOADING-THE-TOOL, ASSIGNMENT-MENU-FITS, REVIEW-TITLE-ONCE, GRAB-THE-GRAPH 02, QUESTION-BENCH-SUBMIT-COUNTS; for each that is yours, say in your status file which patch it rests on or send a re-cut. Carry on with your queued jobs meanwhile."

- **REVIEW-ASKS-FIRST** is now `e34352b38b5278dcb1efbb85b4766d9ecc132c916f5c3e3c424eb6d6bf0c6007`, tree `6ba7eabf62dd`. The audit's line is in, as written. A panel that keeps level 3, or has no level: red with the line; without it, the same fault passes. The test file 27 of 27, `switchLedger.test.mjs` exit 0, ledger 0. `82de1151c609` is withdrawn.
- **ASSIGNMENT-MENU-FITS and REVIEW-TITLE-ONCE are mine** and rest on no other patch. The audit had the old cuts. The re-cuts apply alone on `c9734b4b6bbe`: `8303e9a1fd55`, tree `4c878ea55ced`, and `a7e0900e8d42`, tree `6f874aee36da`. The other three are not mine.
- **Found in the queued run: `npm run ledger:switches`, as CI runs it, exits 1 on two of my pairs when both patches are in one pull request**, the audited repair pair among them, and 0 when they are merged one after the other. I had checked each second patch on top of its first, not the two against main. A records-only join for each pair is in the README.
- **On the new main, all twenty-one joined, so far:** tests/tools exit 0, and each plain check exit 0 but that one (`ledger:switches`: the eleven rows are those two pairs' own). First load by content: no file changed on the sign-in page; the student and teacher Home 4 bytes smaller, from OLDER-LESSON-WORDS' shorter sentence. tests/platform is running, on the tree from before the audit's line, which is in a test only.

## 2026-12-23, 11:04 UTC: the switch ledger's own test

The lead, 10:59 UTC, in full: "to every lane that re-cut a patch on c9734b4b6bbe for a switch-ledger record. The Recovery lane's two re-cuts passed the ledger script (exit 0) and an audit, and still turned a platform test red: tests/platform/switchLedger.test.mjs fails when a record's rows are out of key order. So for your re-cuts (REVIEW-ASKS-FIRST, REVIEW-TITLE-ONCE, EXIT-TICKET-TIMING-ENDS ec991bd7…, EXIT-TICKET-BACK-UNTIMED, HELD-LIBRARY-OPENS-ITS-LESSON) and the 21 joined: keep the rows in key order, run that test on each alone and joined, and tell me its exit code with the hash; if red, withdraw the hash and cut again. EXIT-TICKET-TIMING-ENDS matters most: Gate Rider 5, The Balance 5 and the held UPGRADE now stand on ec991bd7…."

- `switchLedger.test.mjs`: **exit 0, 14 of 14**, on each of the twenty-one alone (or on the patch it sits on), on all joined (`846ba554852c`) and on main alone. No hash is withdrawn.

## 2026-12-23, 10:41 UTC: audit three on the re-cuts; the old main's run is in

Audit three, 10:41 UTC, in full: "Audit three, on your six (trees match; in full on my page, top section): HELD-LIBRARY-OPENS-ITS-LESSON 9b1d4eb99148: TAKE once the owner says yes. I drove your two open cases on this cut. Class chosen, lesson opened, Assign, Cancel: shown once, and its card has the keyboard again. Old search left: cleared, lesson focused. One small thing: after "Clear filter" the keyboard's place is lost. EXIT-TICKET-TIMING-ENDS ec991bd71a07 and EXIT-TICKET-BACK-UNTIMED 6b1f5f8e345f: CONFIRMED. The other three: no line differs but the journey's letter. Another audit read them, so its verdicts stand, not mine. All wait for your exit codes on this main: tests/platform, tests/tools, the plain checks and CI's browser jobs."

- **Part 2 on the old main `2e9ff54b9927`, all fifteen joined, is done: 15 of 17 jobs pass.** The two red ones, `forced-colours/desktop` and `/phone`, are red only by the known local row: `forcedColorsSelfTest.mjs`, the one case `math-fixed-colour`, light, red on main alone here too by that page. The certification beside it, `forcedColorsCertification.mjs`, exits 0 in both. With part 1: 20 of 22 jobs, nothing red of ours. It counts for that commit only.
- **On the new main:** running, all twenty-one joined.

## 2026-12-23, 10:24 UTC: the emulator suites, and what went to audit three

The lead, 10:23 UTC, in full: "Received, clear. Two answers. (1) Yes, run the emulator suites of full-platform-suite.yml that read functions/authoringFunctions.js or assignmentContentVersion.js for HELD-EXIT-TICKET-TIMING-ENDS-UPGRADE (name each, run or not run with the reason): a server file changed is the case the rule names. (2) HELD-LIBRARY-OPENS-ITS-LESSON 9b1d4eb99148, re-cut in code on #922's list: send it to audit three as a new read, with the new test (one lesson opened and then assigned is drawn once) and the edit at teacherScreensAccessibility.test.mjs:116 named; the five ledger-or-letter re-cuts go to it as differences. ASSIGNMENT-MENU-FITS: journey M now; say in the note that main's own journeys.mjs passes on the patched app, once it has run."

- **Emulator suites:** 37 of the workflow's 38 load the whole functions bundle, so they read both files; only `test:storage-rules:emulator` does not. `test:callable-isolation:emulator` and `test:callable-boundaries:emulator` name the changed function itself. All 38 are queued, each in its own sealed network, after tests/platform.
- **Audit three:** both parts sent. In four of the five re-cuts no line outside the ledger's JSON differs from the old patch; in ASSIGNMENT-MENU-FITS four test lines do, the letter only.

## 2026-12-23, 10:22 UTC: main moved to `c9734b4b6bbe`

The lead, 10:19 UTC, in full: "to every lane and audit. MAIN MOVED to c9734b4b6bbe at 10:08 (eight merges: #922 assign-to-class dead end among them, which is your ground; 137 files: assignmentsTabView.jsx, workspaceAssignmentActions.js, LessonPreflightModal.jsx, TeacherWorkspace.jsx, vite.config.js, student-teacher-journeys.yml among them). Do NOT stop a running check. When your run ends: apply your fifteen and the six on c9734b4b6bbe alone and joined; report which apply unchanged (new trees) and which need a re-cut; say what #922 already does that one of yours does, or clashes with; list touched files that moved and the CI jobs whose files moved. Results on 2e9ff54b9927 are evidence for that base only. READY needs, on the new main: tests/platform, tests/tools and CI's plain checks (lane-rules page on claude/lanes-lead, "THE FULL SUITE"), and CI's browser jobs again wherever a file your patches or the merges touched is opened. Rig: 5bb777c01 or later."

- **Fifteen of the twenty-one apply unchanged**, the repair pair, LIBRARY-FILTERS-SAID and all six new cuts among them. **Six are re-cut:** four for the ledger record only, one for a test's letter, and HELD-LIBRARY-OPENS-ITS-LESSON in code, on top of #922. Trees and reasons are in the README.
- Part 2 on the old main is left to finish. What had not started there was cancelled; it now runs on the new main, in this order: the nearest browser jobs, tests/tools and the plain checks, first load, tests/platform, main's own copy of the journeys, then the other browser jobs. Rig `8c385e1db`.

## 2026-12-23, 08:20 UTC: a new rule from the lead, CI's browser checks

The lead, 07:47 UTC, in full: "to every build lane. NEW RULE, on docs/handoffs/lanes/lane-rules.md at 9a1aa686c on claude/lanes-lead. An approved, audited patch (Recovery cut 1) turns a CI browser check red on main 2e9ff54b9927, and the check is right; neither its lane, its audit nor my gates had run it. My gates do NOT run the browser workflows CI runs. So, for your fifteen, the audited repair pair and LIBRARY-FILTERS-SAID first: run, on main alone AND with the patches, every browser check CI runs that touches a file they change. Find them by reading .github/workflows/ and searching tests/browser/ for your files, screens and words. Behind the shared rig. Send me each check's name with its exit code on main and with the stack. A check red on main too: say so with the proof. A check that turns red is never edited to pass: the patch changes, or its words do, and new words are the owner's. This goes ahead of the six new cuts. If you have already run them, send the list as it stands. Into your status file too."

- **How:** the lead's shared runner (08:22 UTC: "Start with the audited repair pair on 2e9ff54b9927 [...] then LIBRARY-FILTERS-SAID"). I run all fifteen joined on that commit (files `c3e6c1306a0d`, no conflict), which holds both, and split any red to its patch. Main alone is CI's own run 51261092933, cited, not run here.
- **Part 1, 08:21 to 08:57 UTC: 5 of 5 jobs pass, 25 of 25 commands exit 0:** question-editor, honors-ccmr, teacher, teacher-case-review, pass3-student-journeys.
- **A correction to part 1:** ASSIGNMENT-MENU-FITS adds a journey, L, to `journeys.mjs`, so its exit 0 was my copy's. I had not said so. Main's own copy is running on the same code. Every existing check my patches edit is now listed in `slice-patches/assignments-library/README.md`, with main's own copy run on the patched code: red in five tests, each only at the words or behaviour the patch was asked to change.
- **Part 2, running:** 17 jobs, the certifications and the other teacher journeys; 8 have passed, none has failed. **Part 3, to run:** the other 50 of the 72 jobs CI's planner picks, on the fifteen and the six together.
- The lead, 09:53 UTC: results through `ci.mjs` stand; `forcedColorsSelfTest.mjs` is red on main alone here in one case (math-fixed-colour, light), and `studentShellLargeText` can time out on main alone. The newer rig is used from part 3 on.
- What the search has found already, in the six held cuts and not in the fifteen: EDITOR-COUNTS-QUESTIONS dropped a word that `questionEditorSupersession.mjs` reads, and REPAIR-CENTER-PLAIN-WORDS a phrase that a platform test holds. Both patches changed; neither check did. **The six wait:** the full suite and the two question editor checks run on them again first.

## 2026-12-23, 07:50 UTC: the lead's yes on the five and a sixth

The lead, 07:24 UTC, in full: "Good list. Your five (1, 3, 4, 5, 6): go, to audit three, and check they apply with NOTICES-ABOVE-THE-BUTTONS as you say. Yes to the sixth small patch: "Grade Transfer" at AssignmentQuestionEditorBase.jsx:637 only, words only; the other places go on my board by holder. Row 2 (the untrue "0 working now, 30 not signed in"): the hub stays with the Recovery build lane; I give it the row and point it at the design on your page at 9a6d00363, with your condition that nothing is added to the first load. Rows 7, 8 and 10 go on my board for their holders."

- All six are cut on main `2e9ff54b9927` and have been on screen. The words and what ran are in `slice-patches/assignments-library/README.md`. The full suite on the six with the repair pair is running; they go to audit three when it is in.

**For the owner, one question for the six:** may these words change for your teachers now? They replace code names and browser errors with plain sentences on the question editor and the repair screens. **Recommendation: yes to all six.** Nothing about grades, saving or what students see changes.

## 2026-12-23, 07:15 UTC: the lead's next order; the repair pair on screen once more; the ranked list

The lead, 06:49 UTC, in full: "Received: suite green on the fifteen; the repair pair is audited and waits for the owner. Next, so you are not idle: (1) Drive the repair pair's screens once more on the FINAL cuts (after audit one's guard) behind the rig on main 2e9ff54b9927, and say so on your page; one line to me. (2) From the polish page (docs/handoffs/lanes/polish-from-lanes-lead.md on claude/lanes-lead, newest gather first) and your own notes, list every row marked embarrassing "yes" that a teacher meets in Assignments, the review before assigning, the import and repair screens or the Library and that has NO held or audited patch yet; check each still stands on main 2e9ff54b9927; send me the list ranked, with file and holder. Then cut held patches for the top five that are in files no other lane has in flight and that are not the integrator's (one fault each, red test mutation-checked, first load by content, exact new words for the owner), to audit three. (3) One known row for that list: "Grade Transfer" is still said in about seven places though the screen is called Grade Export (audit three found it); say which of the seven are in your files."

### (1) The repair pair, on its final cuts

`PASTED-QUESTION-KEEPS-ITS-SECTION` `cc5b33397b99` with `REPAIR-IMPORT-KEEPS-SECTION` `d1f79850bc56`, on main `2e9ff54b9927`, a production build behind the sealed rig, at 1366 by 768 (the refusal also at 1024 by 768). Sign-in, then Assignments, the lesson's ⋮, Edit Questions.

- Paste in the editor: a reply that says "practice" is refused. One that names no part is taken, and the question stays in its quiz. A copied question stays last.
- A student in the saved quiz sees "Feedback opens later", as a quiz should.
- A question whose own mark was wrong: a reply for its real part is taken and puts the mark right; a reply for another part is refused.
- **Audit one's guard:** in a lesson whose sections carry no ids, a reply that moves an exit ticket question to a quiz is refused, and nothing changed after Save.
- The Repair Center's import, and an unfinished upload restored from its history: the same refusals, the same plain takes.
- The browser asked for nothing outside: every blocked line in the five logs is one of the rig's own ten proof calls.

### (2) Rows marked "yes" with no patch yet, ranked

Each seen on main `2e9ff54b9927` at 1366 by 768: row 2 in the demo school, row 10 read in the code, the rest in the real app behind the rig.

| | What a teacher sees | File | Holder |
| --- | --- | --- | --- |
| 1 | Edit Questions: 37 questions in a built-in lesson, most of them reading "Solve {{equation}}." beside a code word such as "stepAlgebra". A teacher cannot tell which question they are changing | `src/AssignmentQuestionEditorBase.jsx` | free (mine); **to cut** |
| 2 | Assignments, press the lesson in session: "0 working now, 30 not signed in". Home at the same moment: 22 of 30 working | `src/app/teacher/useTeacherPresence.js:42`, `src/components/teacher/AssignmentHub.jsx:394` | not free: the hub is the Recovery build lane's, and the hook is in the first load |
| 3 | Unfinished uploads, the repair page: "runtimeContract.94528b95", "Stable ID: q1 · status: needsRepair", "0 technical 1 quality 0 platform" | `src/components/teacher/IncompleteAssignmentRepairCenter.jsx` | free; **to cut** |
| 4 | Repair Center, a good reply: "Question ID q1 · 4 changed fields · activityRole · prompt · sectionId · sectionTitle", the names twice | `src/AssignmentQuestionEditor.jsx` | free; **to cut** |
| 5 | Edit Questions, a paste while the browser blocks the clipboard: "Failed to execute 'readText' on 'Clipboard': Read permission denied." | `src/AssignmentQuestionEditorBase.jsx` | free (mine); **to cut** |
| 6 | Edit Questions, the first line: "37 included · 0 excluded · 37 stored · 59.5 total grade-weight units" | `src/AssignmentQuestionEditorBase.jsx:666` | free (mine); **to cut** |
| 7 | The review with no class chosen: "These reviewed choices are what MathMaster will publish" beside "saved unassigned" | `src/platform/grading/gradingContract.js:42`, `src/assignmentDestinations.js:41` | the first is in the answer-checker lane's shape guard patch |
| 8 | The review's bottom bar: "Back to Creator" is a plain grey browser button beside a styled blue one | `src/components/teacher/LessonPreflightModal.jsx:2762` | not free: several lanes and #901, #923, #926, #928 |
| 9 | "Grade Transfer", where the screen says Grade Export | see (3) | several |
| 10 | "not a kind of question any certified Recovery family can recognize yet" | `functions/shared/recoveryContentPlan.mjs:334` | the Recovery build lane |

Left off because a patch or an open pull request has them: the intake page's words (#925, CREATE-AND-ASSIGN-PLAIN-WORDS), "Content V1", "onTime" and the Library's Repair Center first (#926), "Classroom needs a mapping" (PUBLISHED-COMES-FIRST), the upgrade screen (UPGRADE-SAYS-IT-ONCE, UPGRADE-NAMES-THE-QUESTION), messages over buttons (NOTICES-ABOVE-THE-BUTTONS), the Library's title and Assign button. The review's preview table with raw codes is the integrator's.

For row 2, a design for its holder: the hub listens to its own class's students while it is open and the screen behind it streams nobody. It is a separate chunk, so nothing joins the first load, and a teacher who only stands on Assignments costs no reads.

### (3) "Grade Transfer"

One is in my files: `src/AssignmentQuestionEditorBase.jsx:637`, the message before live grades are worked out again. The rest: `src/app/teacher/gradebookTabView.jsx:213`; `TeacherActionCenter.jsx:20` and `teacherActionCenter.js:188` (already in ACTION-CENTER-GRADE-EXPORT-NAME); `teamsSyncBridge.js:64, 104, 105`; `teacherRecoveryAudit.js:169, 170, 187, 321` (the Recovery build lane); on the server `gradingFunctions.js:3856, 3917, 3924` and `rewardGrants.mjs:111, 140`.

## 2026-12-23, 06:50 UTC: the full run is green; where everything stands

All fifteen patches on main `e9327740c`, alone: 22,220 run, **22,218 pass, 0 fail, 2 skipped** (main's own). First load 0 bytes for the repair pair and both Library patches.

| Patch | Waits for |
| --- | --- |
| PASTED-QUESTION-KEEPS-ITS-SECTION `cc5b33397b99`, REPAIR-IMPORT-KEEPS-SECTION `d1f79850bc56` | The owner's yes on the words. Both audits are done |
| LIBRARY-FILTERS-SAID `627bef8f9b88` | Audit three: sent now |
| HELD-LIBRARY-OPENS-ITS-LESSON `d13bec4af438` | The owner's yes, then an audit |
| EXIT-TICKET-TIMING-ENDS, EXIT-TICKET-BACK-UNTIMED | The owner's yes on the words |
| HELD-EXIT-TICKET-TIMING-ENDS-UPGRADE | The integrator, by file; then the owner's yes |
| The eight from 22 December | The owner's yes; REVIEW-TITLE-ONCE no longer needs #901 first |
| The exit ticket closed with timing off (a note) | The integrator |

## 2026-12-23, 06:29 UTC: audit one's TAKE on PASTED-QUESTION-KEEPS-ITS-SECTION

In full: "PASTED-QUESTION-KEEPS-ITS-SECTION cc5b3339…, tree 68c65220cbd7: TAKE, on the owner's yes. The difference is the guard and its test, nothing else; 8 of 8 pass, and taking the guard out turns the new test red. The verdict is with the lanes lead."

## 2026-12-23, 06:25 UTC: audit three confirms the repair import

The lead, in full: "Audit three: REPAIR-IMPORT-KEEPS-SECTION d1f79850bc56 over PASTED cc5b33397b99 CONFIRMED (its tree 19567d5bdb7d on 44403d0d1fe9), then the owner's yes to its words. It did not run the full suite, a screen or first load on this cut: send me your full-suite numbers on the final pair and first load by content when in, and say whether the pair and the two Library patches apply unchanged on main 2e9ff54b9927 with ledger 0. Has audit one confirmed PASTED cc5b3339 yet? If not sent, send it the difference now."

- All fifteen apply unchanged on `2e9ff54b9`, ledger 0. The difference in PASTED went to audit one at 06:26 UTC. The full suite is going.

## 2026-12-23, 06:07 UTC: audit one on the difference in PASTED-QUESTION-KEEPS-ITS-SECTION

In full: "PASTED-QUESTION-KEEPS-ITS-SECTION a22b23cd…: TAKE WITH ONE SMALL CHANGE. The full verdict is with the lanes lead. In `inItsPlace`, a lesson whose sections have no ids matches the first section, because undefined === undefined. Two Quiz sections and an exit ticket, no ids: the exit ticket question with a reply saying "quiz" is accepted and saved in the Quiz. eea34531… refused it. Use `section.id && section.id === existing.sectionId`, and add that case to the test. I tried it: refused again, your tests pass. Everything else in the difference is right: the mark is mended, a third role and another section's id are refused, a silent reply leaves the mark, and a live question's role still cannot change."

- The change and the test are in; the test is red without it. New cuts: `PASTED` `cc5b33397b99`, and `REPAIR-IMPORT` `d1f79850bc56` on top, whose own lines are the same as in `7d0b16f64990`. The full suite was started again with them.

- **The lead on the same, 06:07 UTC:** make the change and add the case; "Keep the live-protection phrase inside the 900 characters its test reads. Check whether REPAIR-IMPORT's own code has the same comparison and mend it there too. Re-cut both (REPAIR-IMPORT moves with it), differences to audit one and audit three, new hashes to me after the suite. Your TeacherWorkspace.jsx ask is withdrawn on my notes; the owner has the Library question with the new line."
- **Checked:** the phrase ends 876 characters in. The import has no such comparison: it takes the role from the section it found the question in. Run on a lesson with no section ids: an exit ticket question whose reply says "quiz" is refused, and a Quiz question marked "practice" is mended by "quiz".

## 2026-12-23, 06:05 UTC: the repair pair delivered; the Library pair mended

- **Delivered after a full run:** `PASTED-QUESTION-KEEPS-ITS-SECTION` `a22b23cdd337` (to audit one, the difference) and `REPAIR-IMPORT-KEEPS-SECTION` `7d0b16f64990` (to audit three). The run, all fifteen patches on main `e9327740c`: 22,217 run, 22,213 pass, 2 fail, 2 skipped. **Both reds were my two Library patches**, not this pair. Both cases were driven on a screen.
- **The Library pair:** both reds are mended, the tests as they were. `HELD-LIBRARY-OPENS-ITS-LESSON` also added 114 bytes to teacher Home; it is written another way now, adds 0, and **no longer touches `TeacherWorkspace.jsx`, so nothing is asked of the integrator**. New words in it: "Opened from Library · not given to this class". The full suite is going again; neither is delivered before it ends.

## 2026-12-23, 05:10 UTC: the lead's ruling on the editor's paste

In full: "RULED: yes, make the same small change in PASTED-QUESTION-KEEPS-ITS-SECTION now (a reply may name its own section's role), with a test for the already-mismarked case red without it, and re-cut REPAIR-IMPORT on top. Drive both on a screen. Audit one's TAKE on eea34531 then stands for everything except this difference: send the new PASTED hash and the difference to audit one (session_01L3q7PT9tVw96eUKX8vMXfd) and the new REPAIR-IMPORT to audit three, and tell each that the other patch moved with it. One full suite over the final pair; hashes to me after it."

- Both are cut again; the rule is written once, in the file they share. One full suite with all fifteen patches is going on main `e9327740c` (tree `1351c8e6a90b`), then the builds and both screens. **Nothing is delivered before that.**

## 2026-12-23, 05:09 UTC: audit three's verdicts

The lead, in full: "audit three's verdicts (claude/lane-audit-three at af3864aae). EXIT-TICKET-BACK-UNTIMED 2d3fe252: CONFIRMED. REPAIR-IMPORT-KEEPS-SECTION 61d042a4: TAKE WITH ONE CHANGE, then the owner's yes to its words: it also refuses the reply that would put damage right. If a Quiz question is already marked "practice", a reply saying "quiz" is refused with "would take the question out of its section, Quiz"; by reading, restoring that question's earlier version from its history in the unfinished-upload repair meets the same refusal. The change: let a reply name its own section's role (on the audit's page, tried: 312 tests pass with a test of that case). Re-cut with it, add the restore-from-history case as a test and drive it on a screen, send the difference to audit three and the new hash to me. Your "Open <lesson> in Assignments" lines are on my notes for the integrator; the owner has the question."

- The change and both tests are in; both go red without it. The full suite was started again with this cut (main `e9327740c`, all fifteen, tree `3400369f3e53`); the restore is driven on a screen after it.
- **Asked of the lead:** the question editor's own paste (`PASTED-QUESTION-KEEPS-ITS-SECTION`) refuses the same mending reply. May the same small change go there? Recommended: yes.

## 2026-12-23, 04:55 UTC: the lead's ruling on the three Library findings

In full: "RULED: (a) 2 and 3 together: YES, cut now on main e9327740ce0d as one held patch in src/AssignmentLibraryBase.jsx only, clear of the lines of rows 11, 43 and "Content V1 / onTime"; open that main on a screen behind the rig first; to audit three. (b) 1: cut it as a HELD DRAFT, not a delivery. src/app/teacher/TeacherWorkspace.jsx is the integrator's and needs its go-ahead by file; I ask on my board, naming only the Library-navigation lines. Keep the TeacherWorkspace.jsx change as small as it can be and say the exact lines in the note; it also needs the owner's yes because it changes what a click does. Tell me the files and line ranges for the board when the draft exists. Your exit-ticket finding is at the top of my board for the integrator (6849e527d)."

- Both are cut and were seen on the screen, main first: `LIBRARY-FILTERS-SAID` and `HELD-LIBRARY-OPENS-ITS-LESSON`, in the README. **Neither is delivered before the full suite on all fifteen patches ends** (going).
- **For the owner, in plain words:** when a teacher presses a lesson in the Library, may Assignments open at that lesson, and not at the top of the list? **Recommended: yes.**

## 2026-12-23, 05:00 UTC: three Library findings from the accessibility review lane

Theirs in full: `docs/handoffs/lanes/review-accessibility.md` on `claude/lane-review-accessibility`, P49, P55, F55, F56. All three read true in the code of main `e9327740ce0d`; not opened on a screen by this lane, but for the last line of the first.

| Finding | What it needs | State |
| --- | --- | --- |
| "Open <lesson> in Assignments" opens the list, not the lesson. The Library's "Repair Center" button does the same: it does pass the lesson's id, and on 23 December it still left the lesson inside the closed group "Library copies" (seen here on main `06dfdc163`) | The id passed from both; Assignments opens the lesson's group and puts focus on its card. `src/AssignmentLibraryBase.jsx:279, 377, 400`, and the Assignments screen's side in `src/app/teacher/` | Cut; see above |
| Eight filters show the chosen one by colour alone | `aria-pressed`, and "7 lessons" said politely when the list changes. `src/AssignmentLibraryBase.jsx:296` | Cut; see above |
| A folder with nothing inside has a "·" button that does nothing | A plain mark, not a button. `src/AssignmentLibraryBase.jsx:84` | Cut; see above |

They wait because `AssignmentLibraryBase.jsx` is held with rows 11 and 43 until the integrator says main or P4-plan. **Recommended:** cut these on main now, as two small patches: they change no look and touch none of those rows' lines.

## 2026-12-23, 05:10 UTC: the closing time with timing off, and the other two doors

The lead, 04:45 UTC, in full: "six cuts read. Routed: EXIT-TICKET-BACK-UNTIMED (difference) and REPAIR-IMPORT-KEEPS-SECTION (new) to audit three; PASTED (difference) and the held upgrade draft to audit one. Open the other two doors that share the import on a screen behind the block and tell audit three what you saw. REVIEW-ASKS-FIRST and REVIEW-TITLE-ONCE stand as audited. On the closing time with timing off: send what teacher and student see from the emulator; functions/shared/sectionDeadline.mjs is the integrator's, so write the finding and the smallest change as a note, no patch. Hashes and verdicts in your status file."

- **The closing time: true, and it costs a grade.** With timing off, an answer the student had only chosen was handed in at the usual close, marked wrong and closed, and the exit ticket was finalized at 0 with its second question unanswered. Answering that one right did not change the 0. The teacher's Home says no DOL is scheduled today. [The finding and the smallest change](polish-fixes-assignments-library/exit-ticket-closed-with-timing-off.md). No patch.
- **The other two doors** refuse the reply in the same words. **For audit three:** what was seen is in the README under `REPAIR-IMPORT-KEEPS-SECTION`.

## 2026-12-23, 04:45 UTC: six cuts on main `44403d0d1` delivered, after the full run

Full run with all thirteen, alone: 22,207 run, **22,205 pass, 0 fail, 2 skipped** (main's own), exit 0. First load by content: 0 for all six cuts on this main. The screens were done again on the final cuts. Hashes and details: `slice-patches/assignments-library/README.md`. The closing time row is being run on the emulators now.

## 2026-12-23, 04:02 UTC: audit three on EXIT-TICKET-BACK-UNTIMED, and a new row claimed

In full: "Audit three on EXIT-TICKET-BACK-UNTIMED (it read 024f6051; text on claude/lane-audit-three @ 90af5b286): TAKE WITH ONE CHANGE, one test line, then the owner's yes. It ran 2,256 saves over the 47 lessons with an exit ticket: the notice shows in the 141 where a ticket comes back while timing is off and in none of the others; every write identical. The change: no test covers a lesson that has no exit ticket and still has none after the save; it made the notice show there and all 13 tests stayed green; the line is on its page. Add it to the cut you are about to send (df9d2be5 changes). And a row for you, on main today, not from your patch: with timing off, the server still closes the exit ticket at its usual time that day (9:45 for a class ending at 9:50), and by reading that is when a typed but unsubmitted answer is handed in for the student; "timing off" does not mean that to a teacher. Reproduce on the emulators, say what teacher and student see, claim it; if the cure is under functions/, name the file and stop."

- **The line is in**, and goes red on their break. The cut's hash changed; nothing else did.
- **Claimed by this lane: the exit ticket that is closed although its timing is off.** By reading: `resolveAuthoritativeClose` in `functions/shared/sectionDeadline.mjs:532` never asks whether the timing is on. The run on the emulators is queued. The cure is under `functions/`, so nothing is changed.

## 2026-12-23, 03:49 UTC: audit one's verdicts, and what changed

In full: "Audit one on your two (read on 06dfdc16382a). (1) PASTED-QUESTION-KEEPS-ITS-SECTION 98383e84: TAKE WITH TWO CHANGES. Change 1: it turns two EXISTING tests red that pass on main and were not in your 115: assignmentAiStudentDataBoundary.test.mjs, "both repair routes stay behind the live-student protections" (it reads the first 900 characters of acceptRepairReplacement, and your two added lines push "MathMaster blocked this live rewrite" past the end), and questionValueAllocation.test.mjs, "wiring: … the editor says who set each value" (pins carryQuestionValue(existing, replacement) word for word). The protections are still there and in order. Prefer moving your lines so the first test passes UNCHANGED; where a test must change, change only what it reads, with the reason beside it, and show it still goes red when the protection is removed. This is why the full suite runs before delivery, not after: run it. Change 2: a reply for a Classwork question that says isDOL: true is still accepted and the timer then times it as an Exit Ticket beside the real one: take that mark from the existing question too; test it. What it confirmed: 13,754 made-up replies, none accepted changed section, role or order; ids kept; stored questions never changed place in lessons already given. For the owner's note: no control lets a teacher move a question between sections today; on main the paste was the only way, by accident. The Repair Center door: the audit confirms it on main (a reply naming "practice" for a Quiz question is applied and stored so, in a lesson with student history too); close it as its own patch, as approved. (2) The held upgrade draft reads right. Write the two fields alone ("dol.enabled": false, "dol.questionIndex": null), as the editor's save does. Correct your page: the release tool names FIVE functions because the shared file changed (commitAssignmentContentUpgrade, commitTeacherQuestionRepair, createAssignmentContentVersion, previewAssignmentContentUpgrade, previewTeacherQuestionRepair), not one. All re-cuts on 44403d0d1fe9; hashes to me."

All done, in new cuts of PASTED, REPAIR-IMPORT and HELD. Delivered at 04:45 UTC, after the full suite.

## 2026-12-23, 03:45 UTC: the lead's ruling, the re-cuts, and one patch more

In full: "All three received. Yes to the Repair Center check as its own small patch. Yes, re-cut on main 44403d0d1fe9: the three that clash in ledger records, and move these three new ones there too (they are on 06dfdc163), so the audit and my gates read one main; product lines unchanged, say so line for line; new hashes to me. 1 and 2 go to audits now on the hashes you sent, with the difference checked when the re-cuts arrive. In patch 1's note put first what you found about a lesson already given to a class (work kept by place would sit beside the wrong question), since that is the serious half."

| Patch | State | Waits for |
| --- | --- | --- |
| PASTED-QUESTION-KEEPS-ITS-SECTION (F6) | Re-cut on `44403d0d1`. **The first cut had one red test, found by the full run**; mended by a shorter comment, the test untouched | Audit, then the owner's yes on the words |
| REPAIR-IMPORT-KEEPS-SECTION | New, on top of it | Audit, then the owner's yes |
| EXIT-TICKET-BACK-UNTIMED | Re-cut, lines the same; on top of EXIT-TICKET-TIMING-ENDS | Audit three, then the owner's yes on the words |
| HELD-EXIT-TICKET-TIMING-ENDS-UPGRADE | **HELD draft**, re-cut, lines the same | The integrator, by file: `functions/authoringFunctions.js`, `functions/lib/assignmentContentVersion.js`. Then the owner's yes, then a deploy of the five functions named in the README |
| REVIEW-ASKS-FIRST, REVIEW-TITLE-ONCE | Re-cut, lines the same | As before |

Hashes and details are in `slice-patches/assignments-library/README.md`. A full run with all thirteen on the new main is going.

**Learned:** I picked the "related" tests by searching for file names, and one that reads the file through a helper was missed. From now on `scripts/tests-affected.mjs` picks them, and the full run comes first.

**For the owner, in plain words:** when an AI's answer would move a quiz question into another section, may the editor refuse it and say "This replacement would take the question out of its section, Quiz. Nothing was changed. Ask the AI to keep the question in the same section, then paste its answer again."? **Recommended: yes.** Without it a quiz can become practice, and students see the answers.

## 2026-12-23, 03:24 UTC: the full run on all nine

On main `06dfdc163` with the nine patches (tree `5d2c95cc27d6`), alone, 02:38 to 03:24 UTC: 22,180 run, **22,178 pass, 0 fail, 2 skipped**, exit 0. The two skipped are main's own.

## 2026-12-23, 03:06 UTC: a new piece from the lead, the pasted AI replacement (F6)

In full, as far as it binds: reproduce behind the rig "Library quiz → question editor → Repair / Rewrite with AI → Paste AI Replacement"; "say what a student then gets (a quiz that has become practice: tries, hints, answer shown?) and whether it can happen to a lesson already given to a class. Then cut the fix: a pasted replacement keeps the role of the question it replaces unless the teacher changes it on purpose, and one that would move a question out of its section is refused with a plain sentence (words for the owner). The same paste also lets a question carry another tool as a "version" into a quiz; do not fix that part (tool rules belong to the tool lanes), but say whether your fix touches it. Files first if any is outside src/ assignments and library code."

Delivered; see the top.

## 2026-12-23, 02:46 UTC: the lead's ruling on the content upgrade and the two follow-ups

In full: "(1) Right to stop. Cut it as a HELD draft, your smallest fix exactly (in commitAssignmentContentUpgrade's update: timing on, the lesson had an exit ticket question, the upgraded one has none → dol.enabled false, dol.questionIndex null), with the teacher's notice in AssignmentContentUpgradeModal.jsx using the SAME sentence as EXIT-TICKET-TIMING-ENDS. Reproduce on the emulator with the real callable before and after, list the server functions by name that need the deploy, mutation-checked test. I ask the integrator for functions/authoringFunctions.js and functions/lib/assignmentContentVersion.js by name; nothing lands before that. (2) Yes to the second patch; finish its browser check and deliver it for audit three with its hash. (3) Agreed." (3) is the known remainder, written into the note of EXIT-TICKET-TIMING-ENDS inside the second patch.

- **EXIT-TICKET-TIMING-ENDS-UPGRADE (HELD draft)** and **EXIT-TICKET-BACK-UNTIMED**: written and tested; the browser and emulator checks wait for the full run to end, one heavy run at a time.

## 2026-12-23, 02:35 UTC: one more patch, EXIT-TICKET-TIMING-ENDS; where the eight stand

- **EXIT-TICKET-TIMING-ENDS**, on main `06dfdc163`, for the lead's audit. What a teacher and a student saw before and after is in `slice-patches/assignments-library/README.md`.
- **Re-cut at 02:45 UTC for the lead's two questions:** three more tests for the save that also changes a grade weight or carries a live repair (the timing goes off there too; no product change), and what a student sees at the moment of the save is in the README.
- **The eight on main `06dfdc163`:** seven apply cleanly. REVIEW-TITLE-ONCE waits for #901, as before.
- **A full run on this main with all nine** is going; counts to come. The runs behind the figures below were on `870b3d781`.

## 2026-12-22, 23:55 UTC: audit two's verdicts on all eight, and the re-cuts

| Patch | Audit two | Now |
| --- | --- | --- |
| ASSIGNMENT-MENU-FITS | TAKE, once the owner says yes to the look | Unchanged. The README now says that at 600 high Archive and Delete still need a scroll |
| ASSIGNMENT-MENU-EDIT-QUESTIONS | TAKE, words to the owner; two old mentions must follow it | Unchanged. The two lines in `src/AssignmentLibrary.jsx` (90 and 94) are ready in scratch, not delivered, until the lead says |
| REVIEW-FIRST-BOX-QUIET | TAKE, once the owner says yes to the look | Unchanged |
| REVIEW-FIRST-BOX-WORDS | TAKE, words to the owner | Unchanged |
| PACING-PLAIN-WORDS | TAKE WITH CHANGES (one) | **Re-cut** with the audit's sentence and a test of its own. Second reading: **TAKE, words to the owner** |
| REVIEW-TITLE-ONCE | TAKE, once the owner says yes to the look | Unchanged |
| REVIEW-ASKS-FIRST (row 12, half) | TAKE WITH CHANGES (one: the panel's heading level for a screen reader) | **Re-cut** with that change; both tests changed as the audit wrote |
| OLDER-LESSON-WORDS (row 44) | TAKE, words to the owner | **Re-cut** for one comment that still quoted the old sentence (`tests/browser/accessibilityTeacherScreens.mjs`); nothing else changed |

Bases, sha256 and trees are in `slice-patches/assignments-library/README.md`. **Full run on the final tree of the six** (`77d5f172cf90`), alone: 22,125 run, 22,123 pass, 0 fail, 2 skipped, exit 0. **All eight** (`16371313990a`), alone: 22,127 run, 22,125 pass, 0 fail, 2 skipped, exit 0. **Browser, all eight**, with every request to another machine blocked and logged: 13 of 13 journeys pass at 1366 by 768, and the app asked for nothing outside. First load of all eight together: sign-in 0; student Home and teacher Home 40 bytes smaller (4 compressed), one file, `storedAssignmentV5`.

## 2026-12-22, 23:15 UTC: six patches ready for the lead's audit

`slice-patches/assignments-library/README.md` has each patch, its base, sha256, tree, checks and pictures. First load by content: 0 bytes for all six.

| Row | State |
| --- | --- |
| 32, looks and words | Cut, on main `870b3d781`. The words wait for the owner |
| 28, looks and words | Cut, on main `870b3d781`. The words wait for the owner. **Row 28 is this lane's alone** (the integrator's lane dropped its copy) |
| 156 | Cut, on main `870b3d781`. Waits for the owner's yes on the words |
| The title said twice | Cut, on #901's branch `b73bf72a2` |
| 12 | **Held by this lane.** See below |
| 31, and "Tips by section" | Held until #901 is on main |
| 43, 11, and "Content V1" / "onTime" | Held until the integrator says main or P4-plan |
| 44 | Held. The sentence a teacher reads is in `src/platform/contract/storedAssignmentV5.js:259`; TeacherWorkspace only shows it. With the proposed words, student Home and teacher Home each get **smaller** by 40 bytes as written (4 compressed, names held still); sign-in 0. Measured on main `3c11bfcef` |

### Row 12: the smallest honest fix today, and what must wait

**Today:** put the title, folder and dates at the top of step 1, and move the two advice panels ("What students will actually do", "Section Balance & Rigor") down to the start of step 4, Check. Nothing is removed and no word changes. Tried in scratch on Solving Linear Equations, 1366 by 768: the title box moves from 675 pixels down to 66, and the class boxes from 918 to 457, so title, dates and the start of Classes are on the first screen. [before and after](polish-fixes-assignments-library/shots/12-smallest-fix-tried.jpg)

- It moves lines in `src/components/teacher/LessonPreflightModal.jsx` only. The change applies as it is on main and on the branches of #901, #918 and #923; SOLVER-SUPPORT-4 still applies after it. P22-teks does not: it adds its box at the same spot at the start of Check, so one of the two needs a small re-cut. FORM-AND-PATH-SHAPE-GUARD could not be judged: it does not apply to this main even without this change.
- It moves row 28's box too, so that box is no longer the first thing seen.
- **Not done:** no patch, no test and no test run; tried in one lesson only.

**What must wait, and why:**

| What | Waits for |
| --- | --- |
| Folding the advice in steps 3 and 4 under one heading. The page is still 10,268 pixels long | #901, #918 and #923: they change those steps |
| "translations.es", "solutionReview", "AVERAGE DOK 2 → 1.67" in plain words | The owner's yes on each |
| Raw code in the preview | Rows 16 and 29, the integrator's |

**Asked of the lead:** may I cut the "today" half now, on main?

## 2026-12-22: step 1, the claim (answered; see the rulings below)

**The list.** The 110-row list is `docs/handoffs/lanes/polish-walk.md` on branch `claude/lane-polish-walk`. The brief named `claude/lane-polish-walk-two`, which holds a different file, `polish-walk-two.md`. "Row" below is the "No." column of the first one, list 1.

**How it was walked.** The demo school's own data (`claude/district-platform-phase2`, `tests/browser/teacherWorkflow`, and one helper its data needs) laid over a scratch copy of main `3c11bfcef`, so the screens are main's. Signed in as the demo teacher, today's teacher view, light mode, 1366 by 768, development server. Each row says how its page was reached. Nothing live was read or changed.

### Rows I ask for, in the order I would cut them

"Words" means the owner's yes is needed before it can go in. The other kinds are still visible to the current district, so each needs the owner's yes by number as well.

| Order | Row | What I saw, and how reached | Smallest fix | Kind | File | Who else is in it |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 32a | Assignments, ⋮ on the first lesson. The menu opens upward, covers "Log Out", and its last visible line is cut in half; five more actions, Delete last, are out of sight. On a lower lesson it opens downward and runs past the window. [cut](polish-fixes-assignments-library/shots/32-menu-cut.jpg), [off the bottom](polish-fixes-assignments-library/shots/32-menu-off-the-bottom.jpg) | Open on the side with more room, and never taller than that room | looks only | `src/AssignmentCardMenu.jsx` | nobody found |
| 2 | 32b | Same menu: "Repair Center / Edit Questions". The list already names it "Edit Questions"; this file overrides that. | Drop the override | words | `src/AssignmentCardMenu.jsx` | nobody found |
| 3 | 28 | Library, "Assign to class" on Two-Step Equations — Practice, tick Algebra I Period 1, Save Dates. The review opens on a red box, "No visual questions… ask the AI to rebuild those questions", on a good four-question practice. [picture](polish-fixes-assignments-library/shots/28-red-box.jpg) | A quiet box, not red, and new words | looks, and words | `src/components/teacher/RepresentationAudit.jsx` | nobody found |
| 4 | 31 | Create and Assign, upload Solving Linear Equations, step 2 Classes. "Select all", "Clear" and "Back to Creator" are grey browser buttons; "Assignments are targeted by MathMaster class ID." [picture](polish-fixes-assignments-library/shots/31-grey-buttons.jpg) | Style the three buttons like the page's others; one new sentence | looks, and words (two patches) | `src/components/teacher/LessonPreflightModal.jsx` | #901, #918, #923, SOLVER-SUPPORT-4, P22-teks, FORM-AND-PATH-SHAPE-GUARD. #901 changes the lines beside the sentence, so I would cut that half on #901 |
| 5 | 156 | Curriculum Pacing. "Windows in the course", "Acceleration radius", "anchors provisional pacing to open assignment TEKS". [picture](polish-fixes-assignments-library/shots/156-pacing.jpg) | New words only | words | `src/components/teacher/PacingControls.jsx` | nobody found |
| 6 | 44 | The test school's lessons (not the demo school's: its lessons open well), Assignments, ⋮, Edit Questions. "…to reconstruct Assignment V5 safely. Reopen it from its original V5 source". [picture](polish-fixes-assignments-library/shots/44-editor-error.jpg) | New words where the notice is shown, or in the reader | words | `src/app/teacher/TeacherWorkspace.jsx:419`, or `src/platform/contract/storedAssignmentV5.js:259` | TeacherWorkspace: #901, #921, #923 and several waiting patches. The reader: nobody found, but App loads it for every student, so its words are first-load bytes |
| 7 | 8 | Create and Assign, upload the District DOL #2 Review, Delivery, question 13: the current district's own team is named in a question (covered over in the picture). [picture](polish-fixes-assignments-library/shots/08-district-name-in-a-question.jpg) The district is also named in that file's teacher notes and source note, and in the "provider" of the Absolute Value Bridge lesson. | An invented team; "the district" in the notes | words | `teacher-import-jsons/algebra2-honors-dol2/District_DOL2_Absolute_Value_and_3x3_Systems_Review.json`, `teacher-import-jsons/algebra2-honors-module1/L1_Absolute_Value_Transformations_Bridge_20260828.json` | nobody found for these two files |
| 8 | 43 | Library: "Library Repair Center… AI repair uploads" fills the top, before the lessons. [picture](polish-fixes-assignments-library/shots/11-43-library.jpg) | Put the panel after the lessons, folded | looks only | `src/AssignmentLibrary.jsx` | P4-plan (teacher view) changes the same lines, for the new view only |
| 9 | 11, Library half | Same picture. No lesson says which TEKS it teaches. | One line of codes on each lesson, from what is stored | behaviour, and new words | `src/AssignmentLibraryBase.jsx` | P4-plan. The review half is P22-teks, for the new view only |

### Added from the lead's page of rows other lanes found

Read on `claude/lanes-lead`, `docs/handoffs/lanes/polish-from-lanes-lead.md`. I ask for these three as well. "P" numbers here are the accessibility lane's rows on that page; the title row is the together tester's, and "Tips by section" is the solver lane's.

| Order | Their row | Smallest fix | Kind | File | Who else is in it |
| --- | --- | --- | --- | --- | --- |
| 10 | P20, the Library half, in today's view: "Content V1" and "onTime" on each lesson | Leave out the version when there is only one; say the state in words | words | `src/AssignmentLibraryBase.jsx` | P4-plan, for the new view only |
| 11 | The review is headed with the lesson's title twice when it comes from the Library | Say the title once | words | `src/app/teacher/workspaceAssignmentActions.js:1296` | #901 and #923, in other places of the file |
| 12 | "Tips by section": "Tips should teach the mathematics, not narrate the interface" | New words | words | `src/components/teacher/LessonPreflightModal.jsx` | as row 31 |

Same faults as rows already claimed above: P21 and P27 (walk row 43). Not asked for: the notices (busy files, see Polish notes); P16, whose words sit in `src/platform/grading/`, the integrator's; P17, in the integrator's AdaptivePreview file; P24 to P26 (CREATE-AND-ASSIGN-PLAIN-WORDS).

### In my group, and I do not ask for them now

| Row | Why |
| --- | --- |
| 12 | Seen: the review of Solving Linear Equations is 12,576 pixels long in a 500-pixel window (every fold open), and "Section Balance & Rigor" comes before the title box. [picture](polish-fixes-assignments-library/shots/12-review-opens.jpg) Putting title, classes and dates first is a redesign of a file six others hold. Better after #901, #918 and #923 are in, as its own design. |
| 29 | Seen: "Factor completely: ${{a3}}c^3…". [picture](polish-fixes-assignments-library/shots/29-maths-as-code.jpg) Same line of `src/platform/assignments/adaptivePreview.js` as row 16, which the integrator holds, and DIFFERENT-VERSIONS-SAID is in both files. One fix should do 16 and 29. |
| 137 | "Create and Assign" is a grey fold with no button. `src/app/teacher/assignmentsTabView.jsx` has #901, #922, CREATE-AND-ASSIGN-PLAIN-WORDS (which changes this very line), ASSIGNMENT-ROWS and P4-plan. I can take it when those are in. |
| 32, the rest | "Repair / Repost Classroom" and "Force New Classroom Post…" are words in the same busy file. |
| 15, 25, 136, 139, 140, 144 | Already patched by the integrator's lane. |
| 16 | The integrator's. |
| 27 | #922. |

### Questions for the owner

000. **The exit ticket's timing.** When a teacher takes out a lesson's last exit ticket question, may MathMaster turn its timing off and say: "Exit ticket timing is off. This lesson no longer has an exit ticket (DOL), so its timing is turned off; if you add one back, turn the timing on again in Review / Edit Setup."? Today another question is locked and timed in its place. Recommend yes.
00. **Row 12, the review's order.** May the review open on the title, dates and classes, with two panels of advice moved to the last step? On a laptop the button that creates or saves the lesson is always in the bottom bar, so a teacher can press it without scrolling to the advice, which used to be the first thing they saw. Nothing that stops a lesson has moved. Recommend yes.
0. **Row 32, the look of the menu.** May the ⋮ menu open where the most of it can be seen? In a window 768 high, at the usual text size, all sixteen actions show. In a shorter one, such as 600 high, Archive and Delete still need a scroll; today 6 to 10 actions are hidden there. Recommend yes.
1. **Row 28, new words.** "Every question here is words or symbols. That suits practice with equations. If your lesson teaches with graphs, tables or number lines, check that they are here." Recommend yes.
2. **Row 32, one menu name.** "Edit Questions" in place of "Repair Center / Edit Questions". Recommend yes.
3. **Row 31, new words.** "Choose the classes that get this lesson. Warm-Up and exit ticket times follow each class's bell schedule." Recommend yes.
4. **Row 156, new words.** "Parts in the course" for "Windows in the course"; "How far ahead, in parts" for "Acceleration radius" (shortened: the first wording wrapped and pushed its box out of line); "follows the lessons you have open" for "anchors provisional pacing to open assignment TEKS". Recommend yes.
5. **Row 44, new words.** "This older lesson has no course saved with it, so it cannot be edited, copied or exported here. To change it, bring in the original lesson file again." Recommend yes.
6. **Row 8.** Copies already saved in the live Library keep the old words: this lane changes files only, never live data. Is changing the files enough? Recommend yes for now.
7. **Row 11.** Show the TEKS codes on each Library lesson, in today's view too? Recommend yes; it is the first thing a coordinator looks for.

### What ran, and what did not

- Main `3c11bfcef` was built here, and `scripts/check-first-load-budget.mjs` passed (exit 0; student Home 691.0 KB). That is a starting point, not a measurement of any fix.
- The files in rows 28, 31, 32, 43 and 156 build into pieces of their own. Whether each fix leaves the first load's content the same is measured with each patch.
- Who else is in each file: the open pull requests' file lists, and the patches on the nine lane branches I could read (answer checker, polish fixes, polish walk one and two, first hour, solver, teacher view, demo guide, tool sample). A lane outside those was not checked.
- **Not run:** any test suite, the new teacher view, a phone, dark mode, the built (not development) site.

## Verdicts and rulings received

- **2026-12-22, lanes lead, standing instruction from the owner to every lane:** "While you work, note anything that lacks commercial polish, in looks or in function, on any screen you pass. Do not stop to fix it. Write it on your lane page under the heading `## Polish notes`, one row each." Fixed table shape, newest at the top; no real name of a district, school or person; security weaknesses never on the page, by message only; a new row outside the claim is raised, not fixed, until the lead adds it. Rows on `docs/handoffs/lanes/polish-from-lanes-lead.md` that are on my screens may be claimed.
- **2026-12-22, lanes lead, the claim:** "(a) YOURS NOW, cut in this order on plain main 3c11bfcefb1f, each its own small patch with a red-without test, pictures, first load by content, ledger, note: row 32 the ⋮ menu (looks); row 32's words as a second patch marked "waits for the owner's yes"; row 28 (looks and words as two patches); row 156 Curriculum Pacing's terms (words; it is yours, not the teacher-data lane's: I am telling it). YOURS BUT HELD: row 31 (LessonPreflightModal.jsx is shared by six patches; prepare the looks half in scratch on main + #901's branch b73bf72a2 and cut when #901 is on main; I will tell you); rows 43 and 11 (P4-plan is the integrator's lane's patch in the same lines; I am asking the integrator whether you cut on main or on P4-plan; prepare in scratch). NOT YOURS: row 8: the integrator's content lane already has a patch for it (LESSON-FILES-NO-DISTRICT-NAME, on claude/lane-content-fixes, being audited); leave it, and never write the district's name in anything pushed. (b) Row 44: tell me which file actually holds the sentence a teacher reads; if it is src/platform/contract/storedAssignmentV5.js, measure the first-load change by content first and send me the number before cutting; if TeacherWorkspace.jsx, it needs the integrator's go-ahead and I ask. Hold it. (c) as above: held until the integrator answers. Your seven owner questions go on my board for numbering at my next entry. Rows 12, 29, 137 and the already-held ones: agreed as you say; I pass 29 with row 16 to the integrator."
- **2026-12-22, lanes lead, the three added rows:** "10 (AssignmentLibraryBase.jsx, words) is yours but HELD with rows 43 and 11 until the integrator says main or P4-plan; 11 (workspaceAssignmentActions.js:1296, the title shown twice) is yours: it is behaviour as much as words (a duplicate), so cut it on main + #901's branch b73bf72a2 only if your line is clear of #901 and #923's hunks, otherwise hold; 12 (LessonPreflightModal.jsx) is yours, held with row 31. The covered picture: noted, and right to tell me; the name was already in the repository's lesson file, so nothing more to do; keep pictures free of it from here."
- **2026-12-22, lanes lead:** "from the integrator's corrected work order: rows 12 and 28 of the walk's list are named for your lane (28 you have). […] write on your page what the smallest honest fix for row 12 would be today and what must wait, so the row is held by you with a reason rather than by nobody. main is now 870b3d78159bfaa05668ed6b359b1c62bd8dcd85 (tree 64b45191617c): cut on it and state the base. Still no answer on main or P4-plan for rows 43, 11 and your row 10; they stay held."
- **2026-12-22, 22:59 UTC, lanes lead:** "from the integrator's page (22:58 UTC): polish walk row 28 (the red box on a practice lesson) was being fixed twice. YOU keep it; the integrator's lane has dropped its copy. Carry on, and note in your status file that row 28 is yours alone."
- **2026-12-22, 23:14 UTC, lanes lead:** "received; the six go to audit two now. Rulings: (1) Row 12 half: YES, cut it on main 870b3d781 as its own patch, layout order only, no words and no logic changed, and nothing in how class lists are fetched or filtered (that is the integrator's); name the P22-teks clash spot by file and line in the README so the integrator can order them. (2) Row 44: YES, cut it in storedAssignmentV5.js, marked "waits for the owner's yes on the words", with a test that holds the sentence. (3) Owed: one full platform run on the FINAL tree of the six together (after the Pacing label change), tracked, alone, with enough history fetched that testsAffected passes; send real counts. (4) Your two changes to the row 156 question and the extra six phrases go on my board for the owner. Put deliveries in your status file."
- **2026-12-22, 23:26 UTC, lanes lead, on audit two** (`docs/handoffs/lanes/audit-two.md` on `claude/lane-audit-two` @ `b387ae459`): "five TAKE (the three wording ones "words to the owner"; all six need the owner's yes since each changes what a teacher sees), PACING-PLAIN-WORDS TAKE WITH ONE CHANGE. […] Owed: (1) PACING: when a teacher once saved their own numbers and the calendar is in use, the top of the page still says the override is active, which is untrue. Use the audit's sentence: "Your own numbers are saved, but not in use. The district calendar sets the timing for this class." […] add a test of its own for that case, mutation-check, re-cut, send sha and tree. (2) ASSIGNMENT-MENU-FITS: put in the README and the owner question that at 600 high Archive and Delete still need a scroll; never write "every action shows on a school laptop". (3) After ASSIGNMENT-MENU-EDIT-QUESTIONS, src/AssignmentLibrary.jsx lines 90 and 94 still tell a teacher to choose "Repair Center / Edit Questions", which will not exist. […] Prepare the two-line change in scratch so it can go in the same release; do not deliver until I say. The full run on the final tree is still owed after the re-cut."
- **2026-12-22, 23:40 UTC, lanes lead:** "Full runs: let the one on the six (77d5f172cf90) finish, then YES, one second run with all eight on their final tree, after the audit's verdicts so a change does not waste it; tracked, alone. AssignmentLibrary.jsx lines 90 and 94 stay in scratch until the integrator answers."
- **2026-12-22, 23:51 UTC, lanes lead, on audit two** (its page @ `6a8b1131a`): "PACING-PLAIN-WORDS re-cut TAKE, words to the owner; OLDER-LESSON-WORDS TAKE, words to the owner; REVIEW-ASKS-FIRST TAKE WITH ONE CHANGE. Record them. Owed: (1) REVIEW-ASKS-FIRST: give RepresentationAudit a headingLevel prop (default 3) and pass headingLevel={isNarrow ? 3 : 4}, as the two warning panels beside it do; two tests change with it […]; mutation-check, re-cut, send sha and tree. Put in the README and the owner question the audit's sentence […]. Also note that git apply --3way joins it with P22-teks in either order. (2) OLDER-LESSON-WORDS: the comment in tests/browser/accessibilityTeacherScreens.mjs lines 103 and 104 still quotes the old sentence; fix it in the same re-cut if that file is in your patch's reach, else note it. (3) Then the one full run with all eight on the final tree."
- **2026-12-23, 01:01 UTC, lanes lead, a safety rule for every lane:** "the app's source has no emulator hookup of its own, so a real build or dev server opened in a browser can call real hosts unless they are blocked. Before you open ANY page of the app in a browser again, every request to a non-local host must be BLOCKED and LOGGED, and you must have seen the block refuse a call to a real Firebase host. A proven rig to reuse: branch claude/lane-safari-firefox-walk at 54edf0f […]. Answer me plainly, by message, after your running suite […]."
- **2026-12-23, 02:17 UTC, lanes lead:** "One small new patch for you, on main 06dfdc16382a. Found by the Balance lane […]: with exit ticket timing on (dol.enabled) and no exit ticket left in the lesson, resolveDOLQuestionIndices in assignmentLifecycle.js picks some other question to time as the exit ticket […]. First reproduce it in a browser behind the block […] and say what the student and teacher see. Then cut the fix in saveQuestionEditor […]: turn the timing off when no exit ticket is left, and tell the teacher so in one plain sentence (words for the owner's yes). Do not touch assignmentLifecycle.js or grading. Mutation-checked test, first load by content, ledger; deliver to me. Also tell me where your eight stand on the new main."
- **2026-12-23, 02:30 UTC, lanes lead:** "It goes to audit three. Two things before it can be offered: test the route you did not (the save that also changes grade weights or carries a live repair): either it turns the timing off too, with a test, or the note says exactly what a teacher on that route gets; and say what a student who is inside the timed question sees at the moment the teacher saves. If the patch changes, send the new hash. Suite count on the nine when it ends."
- **2026-12-23, 02:44 UTC, lanes lead:** "Audit three on EXIT-TICKET-TIMING-ENDS (it read 643fa6ab; text on claude/lane-audit-three @ daeb247d6): TAKE WITH ONE CHANGE, tests only: no test held the weights/live-repair route; it is now checking whether your three new tests in 864c9a38 meet that. Two things it raised for you to place as rows and, if real, small patches: (1) the content update screen's "Retire flawed question only" can also take out a last exit ticket, and by reading its server code never touches the timing; reproduce, then say which file (if it is under functions/, stop and tell me the file). (2) with your patch, putting the exit ticket back no longer brings its timing back as it does on main; the message says so only at the first save. Consider saying it again when an exit ticket is added to a lesson whose timing is off; words for the owner. One case it leaves: an older lesson with no exit ticket section where the teacher removes the very question being timed; another is still timed in its place, as on main; put it in the note as a known remainder."

## Polish notes

Raised only; nothing here is fixed. Newest at the top. All seen 2026-12-22 on main `3c11bfcef` or `870b3d781`, today's teacher view, 1366 by 768.

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| The question editor and the Repair Center, a DOL or Quiz question MathMaster cannot mark itself (new with #945); read in the code on main `df50a21a8c9c`, the sentence printed by a script, not seen on a screen | "… or move this question to Classwork or Practice." The editor only moves a question up or down, and I found no control that moves it to another section | no | teacher | `functions/shared/serverGrading/serverMarkedSections.mjs:65`, `src/AssignmentQuestionEditorBase.jsx:338` | made-up Quiz |
| Assignments, a lesson's ⋮, Edit Questions, Remove, by audit three, 2026-12-23, with HELD-EDITOR-SHOWS-THE-QUESTION; not driven by me | The box that asks still shows code for 160 of the 1,729 built-in questions, for example "Simplify \dfrac 36a^6b³ 6a²b³". Main shows code there too: the plain-text helper does not know `\dfrac` and a few others | yes | teacher, visitor | `toPlainMath`, `src/components/common/mathSegments.js` | built-in lessons |
| Assignments, a lesson's ⋮, Edit Questions, the cards, by audit three, 2026-12-23, with the same patch; not driven by me | 114 questions are labelled "Math tool": the list has no name for their tool | no | teacher, visitor | the tool names in `EditorQuestionWords.jsx`'s source | built-in lessons |
| Assignments, a lesson's ⋮, Review / Edit Setup, main `0d0883f236ff`, 2026-12-23, by audit two; the line read by me, the screen not driven | The lesson's title twice at the top: "title · Existing · title". REVIEW-TITLE-ONCE mends the same thing for a Library lesson. The integrator's file | no | teacher | `src/app/teacher/TeacherWorkspace.jsx:495` | made-up school |
| Assignments, opened from the Library with a folder or filter: press "Clear filter", main `c9734b4b6bbe`, 2026-12-23. Audit three saw it with HELD-LIBRARY-OPENS-ITS-LESSON; the button is main's own (read in the code, not driven on main alone) | The keyboard's place is lost: the button goes, and focus falls to the page | no | teacher | `src/app/teacher/assignmentsTabView.jsx:184` | made-up school |
| Library, the folder list (All, Uncategorized, each folder), main `e9327740c`, 2026-12-23 | The chosen folder is told by colour and weight alone, as the filters were | no | teacher | `src/AssignmentLibraryBase.jsx:96` and the two buttons above the folders | made-up school |
| A student in an exit ticket whose timing is off, at the usual close, main `44403d0d1`, 2026-12-23 | An answer only chosen is handed in, marked wrong and closed, and the exit ticket's grade is 0. No word why. [The note](polish-fixes-assignments-library/exit-ticket-closed-with-timing-off.md) | yes | student, teacher | `functions/shared/sectionDeadline.mjs:532`, the integrator's | made-up class and lesson |
| Teacher review (View as Student, Teacher review), after Stage Pasted Repair | What it answers is small grey text at the foot of a long panel, far from the button | no | teacher | `src/components/teacher/TeacherQuestionReviewPanel.jsx` | made-up lesson |
| The content update screen (Assignments, ⋮, Upgrade to Content V2), after the save, 1366 by 768, 2026-12-23, main `06dfdc163` | The pop-up "Upgraded to Content V2" covers the lower Done button and the end of the green box, still so six seconds later. The box says "Upgrade complete." twice | yes | teacher | `src/components/teacher/AssignmentContentUpgradeModal.jsx`; `src/app/teacher/TeacherWorkspace.jsx:783` | Solving Linear Equations, a made-up class |
| The same screen | "Fundamental correction", "Solve {{equation}}." and "m3l1-dol-1" are shown to the teacher as they are | yes | teacher | `src/components/teacher/AssignmentContentUpgradeModal.jsx` | the same |
| Repair Center import, a reply that names another role | Taken with no word in plain language: the question stays in the Quiz and follows Practice's rules. Shown by running the code, not on a screen. Now REPAIR-IMPORT-KEEPS-SECTION | no | teacher, student | `src/platform/preflight/questionRepairImport.js:206` | made-up lesson |
| The content update screen (Assignments, ⋮, Upgrade to a newer version), "Retire flawed question only" on a lesson's last exit ticket questions | Nothing is said. The exit ticket timing stays on, and another question is timed in its place (Classwork 18 in the lesson tried). Found by audit three; reproduced by running the real functions on main `06dfdc163`, not on a screen | yes | teacher, student | `functions/authoringFunctions.js:942`; the lead has it | Solving Linear Equations, from the repository's files |
| Question editor, an exit ticket put back while its timing is off | Nothing says students can open it at any time. Raised by audit three; now EXIT-TICKET-BACK-UNTIMED | no | teacher | `src/app/teacher/workspaceAssignmentActions.js` | Solving Linear Equations, in a test |
| A student in an exit ticket question that the teacher excludes and saves | The question vanishes and the student is on another question, with no word why. Seen on main `06dfdc163`, 2026-12-23 | no | student | the file is not known | demo school, 3×3 Systems |
| A student page with the pop-up "Exit ticket (DOL) is open… 14m remains", after the timing goes off | The pop-up stays and is no longer true (the integrator's TIMED-NOTICES-CLOSE may cover it; not checked). Same main and day | no | student | `src/app/student/useTimedSectionReminders.js` | demo school, 3×3 Systems |
| Curriculum Pacing, any Algebra I or II class in the school year | "Windows in the course" and "Acceleration radius" can be changed, and change nothing while the district calendar is in use. The new words say so; greying the boxes would be better | no | teacher | `src/components/teacher/PacingControls.jsx:253`; `src/platform/path/curriculumPacing.js:121` | demo school, Algebra II Period 3 |
| Curriculum Pacing, the green box | "Module 3: Analyzing Structure (second window)": the word is in the calendar's own titles. And "runs this class autonomously" | no | teacher | `src/components/teacher/PacingControls.jsx`; the calendar data | demo school, Algebra II Period 3 |
| Question editor: Assignments, ⋮, "Repair Center / Edit Questions" | "Copy Safe Repair Pack Prompt", "Paste JSON instead of uploading a file", "59.5 total grade-weight units" | yes | teacher, visitor | `src/AssignmentQuestionEditorBase.jsx:666` and `:695`, `src/AssignmentQuestionEditor.jsx:436` | demo school, Solving Linear Equations |
| Library, the line under every lesson | "Algebra II · onTime" (also P20 on the lead's page) | yes | teacher, visitor | `src/AssignmentLibraryBase.jsx:425` | demo school |
| The class tick boxes, in the review's Classes step and in "Assign to class" | "Algebra I — Period 1 · Period 1": the period said twice (walk row 92 has the second place only) | no | teacher, visitor | `src/components/teacher/LessonPreflightModal.jsx`, renderClasses; `src/app/teacher/assignmentsTabView.jsx`, the date form | demo school classes |
| Library, Assign to class, tick a class, Save Dates: the review opens | Two notices stacked at the bottom right cover the review's footer line and part of a panel (walk rows 28 and 116, seen again) | yes | teacher, visitor | `src/app/teacher/TeacherWorkspace.jsx:517`, `src/app/teacher/workspaceAssignmentActions.js:1423` | demo school, Two-Step Equations — Practice |
| The review's footer, no class chosen | "These reviewed choices are what MathMaster will publish" beside "saved unassigned" (walk row 73, seen again) | no | teacher, visitor | `src/platform/grading/gradingContract.js:42` | demo school |
