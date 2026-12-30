# Audit: the worksheet lane's patches

Branch `claude/lane-ll-audit-worksheets`. The patches are on `claude/lane-worksheet-whole`, `slice-patches/`. Worksheet 1, 2 and 3 were audited elsewhere.

All rebuilt on `main` `e9327740ce0d`, in order: 1, 2, 2B, 3, 4, 5, 5B, 6, 7. Every sha256 matched, and each tree from patch 4 on is the one the lane's README names.

## 30 December: teacher walk, set 1, on `claude/lane-after-release-set` (newest)

**SET-1 `5e223e8a0f13`: TAKE, on the owner's yes to W1 and W2.** The lane could not find that yes on the owner's page; the lanes lead has to show it. This time I read it line by line, which I had not done before.

- **Tree, built by me** on `7e54fc738c6c`: `bb68af84a813`, equal to the lane's; ledger 0. Every added and removed line is that of the older cut `200d031e3947`.
- **Tabs on a phone:** only the row of tabs moves, never the page, and only when the tab or its view changes.
- **Every page starts at the left:** I searched the teacher's tables for a heading that a browser had centred by itself over centred values and that would now move. Only the bell times have that, and the patch centres those itself. The student list and Mastery read from the left before it.
- **Words:** the only line it hides on the four TEAMS tabs is "Enter this class's TEAMS section to start.", which has no box there. The Library's four words fit every state a lesson can have.
- **Tests:** 30 near files, 359 tests, 0 fail; lint 0. 3 faults planted, all red.
- **Browser:** none on this tree, by the lead's order. The same lines passed `teacher-new-view` inside the five sets on 25 December (tree `58aff8bf5d98`).

**A red check on the base alone, not this patch's:** `npm run audit:theme-colors`, which CI runs, exits 1 on `7e54fc738c6c` by itself. `src/components/teacher/goals/GoalEvidencePage.jsx` holds the plain colours `#000`, `#fff` and `#999` (from `b0177f3ed`).

## 30 December: row 63, `pass3-student-screens-2` as two jobs, cut again for track 3

**WORKFLOW-03 `bf16dc607025` with WORKFLOW-04 `7745b6548bb0`: TAKE, the two together; it needs the integrator's word.** It takes the place of `244fc55bb47c` in the table below.

- **Trees, built by me** from `c7d76ab2144f`, track 2's 01 to 07 and track 3's line: on `fb27995c347f` `2dc0472e11db`, then `15721e4313bc`; on the final full end `dfe325c7aaab` `df1de8b5c630`. All as named. Ledger 0 in one step from the base.
- **Nothing lost.** The workflow read as data, before and after, on both ends: 22 commands before, 17 and 5 after, each once. No other job changes. Limit 35 minutes each. One setting differs: "Feedback reasons, part 2" is now the first check of its job, so it no longer says "run even if one before it failed".
- **The planner names both jobs.** 153 tests in the three files that hold jobs and areas, 0 fail.
- **Broken on purpose:** a step dropped is red in both test files; a step in both jobs, and a limit of 45 minutes, are red in `ciLongJobSplits.test.mjs`; 03 without 04 is red in `pass3BrowserDriversInCi.test.mjs`. That second file alone would not see a doubled step or a row taken out of its own list; the first one holds those.
- **Small, not in the way:** four comments still name the old job, in `ciAreas.mjs`, `blankSubmit.mjs`, `newStudentViewBarText.mjs` and `newStudentViewSecureTest.mjs`. The older cut had put them right.
- **Not run by me on this tree:** the two browser jobs. Track 3's finisher reports 18 min 42 s and 17 min 27 s, all steps passing. My own run of the older cut, 26 December: 1,176 s and 1,124 s.

## 24 to 29 December: every verdict since patch 22 R5

This page stood still from 24 December 10:13 UTC to 29 December. A permission check had refused my first draft of the 22 R6 entry, and rightly: it said "tools 2,035 of 2,035" before I had read the result, which is 2,034 pass and 1 skipped. The owner has now said yes to writing here. The verdicts went to the lanes lead by message meanwhile. Every figure below was read from the run's own output or from the message sent when it ended.

**TAKE is about the code, not about landing.** "Owner" means it waits for the owner's yes, as far as I know; "integrator" means a workflow or build file.

### Where each piece stands now

| Piece | Newest file I read | Newest base I built it on, tree | Word |
| --- | --- | --- | --- |
| Teacher walk, set 2 | `9a7cc73f3dbd` | fourth set `d7fe73f8391b`: `7bd543337389` | TAKE, owner; not read line by line by me |
| set 3 | `6d1f07c1ca6e` | the same: `e51f4d660946` | TAKE, owner |
| set 4 | `9a04cdb7e577` | the same: `dd9be2a6e984` | TAKE, owner |
| set 5 | `475ed147095f` | the same: `ce2979179821` | TAKE, owner |
| set 6 | `881af193eeff` | the same: `1d21e62d93ca` | TAKE, owner (W14, W15) |
| set 7 | `978250501af2` | the same: `11a39bf69f8d` | TAKE, owner (W16) |
| Reset PIN looks off, then row 177 "asks first" | `e592740dbfb2`, `5e4f5cb534e5` | main `e621c17f0d0d`: `263db60293a4`, `ac69fd900bd8`; fourth set: `2a51e5932872`, `68d6856f107d` | TAKE, owner (N26) |
| Worksheet 4D, then 22.R8 | `382750f9321c`, `c6e06b672b85` | main `f92c3c2183ee`: `7fb5475cada7`, `09b3db42c541`; fourth set `25d7b23ae8eb`: `2642c58ef3dc`, `0a7dbaf0264c` | TAKE |
| Worksheet 24.R2 | `680fbd93dc79`; after 22 `ffc3d843b9be` | main `f92c3c2183ee`: `76cbf22fbed9`; after 22 `a8d03fcaff16` | TAKE, owner |
| Worksheet 25, row 505 | `9d4d0e14204d`; after 24 `c87a4efeef95` | main `f92c3c2183ee`: `64ace12add94`; after 24 `6c010fb496aa` | TAKE, owner |
| WHY-THIS-STEP, N27 | `8998b952f05c` | #1015 at `07714767a9ef`: `06010855bfce` | TAKE, owner |
| CAN-REOPEN-NEEDS-A-PASS, N82 | `582bdfe7555c` | the same: `50aa5a16988b` | TAKE, owner for its sentence |
| GRADE-CARD-SAYS-IT-ONCE, N42 and N115 | `5dbf8648affb` | the same: `98a662438093` | TAKE |
| HEADING-WEARS-OUR-RING, N29 | `9b25433b5100` | the same: `b83d523e28e7` | TAKE |
| WORKFLOW, the new view's screens in CI | `62ae933edd46` | main `f92c3c2183ee`: `5d9b18ff6850` | TAKE, integrator |
| WORKFLOW, `pass3-student-screens-2` in two | `244fc55bb47c` after it | fourth set `a03ea60b50c3`: `87b82c2b8f88` | TAKE, integrator |

The worksheet, new-view and workflow files have not been tried by me on main `e621c17f0d0d`. On `d7fe73f8391b` I ran near tests only, no browser job, by the lead's order.

### Worksheet patches

- **22 R6 (`ed95d787`) on 4C, main `96734c77e0d3`, tree `5c5c7089309e`: TAKE. It takes the place of the NOT YET on R5 below.** Platform suite 23,044 tests, 0 fail, 4 skipped. `tests/tools` 2,035: 2,034 pass, 0 fail, 1 skipped. 16 plain checks exit 0. First load by content 0, -4 and -4, as 4C without it. 171 sheets laid out, nothing over the foot. 10 faults planted, all red. The three missing start values print. Known limits: a number there by chance, or another equation in the words, can hide a loss; an unusual wording may get the line without need.
- **Mains `45f9341d7e24` and `8397800f19fe` (24 December):** every patch that applied kept its TAKE. On the second, all of 1 to 21, 17, 13, 4D, 4B, 4C and 22: ledger, order test, colours 0; worksheet tests up to 335, all pass.
- **Main `bbd2fce5a9fd` (25 December):** 2.R2 `3acdf64e`, 2B `c3472633`, 3.R2 `b9b85142` and the join `aad290cd`: TAKE. 2,558 near tests, 2,063 of `tests/tools`, 0 fail; 4 browser jobs, 76 commands, pass.
- **Main `ec2d0ec5700a`:** 4 to 21, 17, 13, 4E, 23.R2 `6173f052` and the joins: TAKE; 5 browser jobs, 78 commands, pass. 274 near files gave 1 red of 2,651 with the first cut of 23; 23.R2 mends it. 24 `a2c67e5f`, 4D `c7ac5b25`, 22.R7 `d0707729`: TAKE; 3,224 near tests, 0 fail; 3 jobs, 74 commands, pass. 4D and 22 stand only on INTERVAL-KEEPS-BOTH-ENDS `b5698589`.
- **SET C as a whole** (29 commits on `3ddc815015ae`, end tree `1320d464eb1e`): TAKE. 3,212 near tests, 2,161 of `tests/tools`, 0 fail; first load 0 bytes by content; 171 sheets; 5 jobs, 82 commands, pass. It is in the integrator's second joined set: 63 of its 67 files identical, the other 4 joined with other lanes' lines.
- **WORKSHEET-TESTS-READ-OUR-OWN-LESSONS `1045f838f732`:** cured 8 red tests of that set, but its "press" check had grown looser. I sent the stricter form; the integrator mended the tests itself with it, and the patch was withdrawn.
- **25, printed lines set well:** 55 lessons, 165 sheets, laid out before and after. Lines that start with the mark of the formula before: 9, then 0. Pages 3,036, then 3,033; no sheet longer. No words of a question lost. 764 near tests, 0 fail; 4 faults, 4 red. No browser job of CI run by me.

### Teacher walk

- **Two faults found, both cured in the recuts:** set 3's journey took a screenshot in a way that main's own test forbids, so the platform suite would have been red; set 4 put Mastery's buttons under the top bar at 14 of 21 sizes (now 0 of 21).
- **Set 4's edited check,** `assignmentLibrary.test.mjs` line 191, is stricter than before: five wrong wordings and the old app all red.
- **Set 5:** `toolSeen` missed a fault I planted; the lane tightened it and it is red now.
- **The fullest run,** sets 2 to 6 on `a6adaf3e2c67`: 4,763 near tests, 2,201 of `tests/tools`, 0 fail; 6 browser jobs, 91 commands, 0 red. `polish-screens` took 1,956 s here on a busy machine; its limit then was 1,800 s.
- **Later cuts** (sets 4 and 5) moved in ledger records only. **Set 7:** its journey 4 of 4; 3 faults, all red. It and REFUSED-SAVES-SAID-PLAINLY `649483290c32` touch the same lines, so whichever lands second needs a new cut.

### Row 177, new student view, workflows

- **Row 177:** both questions are true of the server code, read again after pull request 869. Browser on `bd1febe6b953`: 100 commands, 99 pass; the red one, `homeBadgeSaysOnlyWhatIsKnownJourneys`, passed 4 of 4 alone. Near tests on the newest tree: 421, 0 fail. The guide's walk for Reset PIN stops at step 3 with and without the patch; the guides are switched off.
- **N82, N42, N29:** with the switch off the built site is the same byte for byte, 825 files, each alone and all together. `newStudentViewScreens` 50 of 50; 925 near tests, 0 fail.
- **WHY-THIS-STEP:** 779 near tests, 0 fail; `student-teaching` passes. The heading stands inside its box at 320, 390 and 1366, at 200% text and in forced colours.
- **Workflows:** no command lost in either, compared line by line. Both halves of the split job were run once in the new form: 1,176 s and 1,124 s, of 2,100.

## 24 December, second round: the count, and patch 22 (older; 22 R6 above is TAKE)

Read at the worksheet lane's commit `7acdca37`, on `main` `df50a21a8c9c`. All 43 trees are the README's; 17, 13, 4D, 4B and 4C as laid on 22 are the code and tests I passed.

**22 on 4C, R5 (`7a230501`, tree `a491febaaa98`; `de5595f6cd94` on `main` `96734c77e0d3`): NOT YET, one change.** Its false alarms are mended but for one harmless wording, and it adds nothing to the first load. But ordinary sentences are taken for the given itself, so it is lost without a word: "Graph the line, then find y when x = 2.", "Solve the system. Check that x = 2 and y = 1.", "Find the inverse, then solve f(x) = 5." A mend tried here gives all of them the line, and no built-in question.

- **On `main` `96734c77e0d3`** every worksheet patch and join applies with the same sha256, trees as the README's. First load by content: 0 bytes after 1 to 3 and after 13; 0, -4 and -4 after 4C. Ledger and worksheet tests there are running. The full suites here were on `df50a21a8c9c` and `60a4f37aa616`.

**22.R3 (`dda154ac`, tree `598049d306a9`): withdrawn by its lane; no verdict.** By the lead's ruling 22 goes last, on 4C, and is cut again. **So the cuts on 21 are the current ones, and TAKE:** 17 `9f960e7b`, 13 `0871ca45`, 4D `b9a82446`, 4B `2f175758`, 4C `2c46698a`, joins 1 to 21 `5019ca80` and 1 to 13 `f24488ef`.

- What it had right: no short prompt I tried loses what is given without a word, but for chance numbers (13 of some 2,700 tries). The three start values print, each its own: x = 4, 2 and 5. No other built-in question changes. 9 more faults planted, all red. Layout 1,088, 1,291 and 740 pages, nothing over the foot.
- Against it: 12 of 30 ordinary wordings of whole questions got the line without need. And first load grew: 56 bytes on the student's Home, 106 on the teacher's, by content (the lane says 58 and 108). Its suite was stopped here, not finished.

**22.R2 (`188bd76f`, tree `ff0a2f1eba58`, main `df50a21a8c9c`): NOT YET.** It mends the cases below. Two faults, tried with built-in questions whose prompt alone was changed:

- **Still silent:** it looks for any formula in the words, not for the one the question gives. 14 likely short prompts print nothing given and no line: "Simplify the radical. Assume x > 0.", "Graph the line. Use y = mx + b.", "Solve the system. Write your answer as x = ___ and y = ___." and others.
- **False alarm, new in R2:** a word problem with no formula gets "may be on the screen only" though it is whole: "What is 15% of 80?"
- No built-in lesson is hit either way. 17.R9, 13.R16, 4D.R14, 4B.R13 and 4C.R10 above it are the code I passed; their cuts on 21 stay TAKE.
- On the first cut of 22: layout of all 171 sheets in CI's fonts 1,087, 1,291 and 740 pages, nothing over the foot; worksheet tests 316 of 316; ledger, theme colours and order test exit 0 on all of 21 to 4C and the seven joins.

**22, first cut: NOT YET.** Its two sentences are the owner's to choose; nothing here is about them.

- Right: a question about three planes prints what it asks and its choices, in order, with the line on the student's and the teacher's copy and not on the key. Read on paper, both 3x3 lessons, six exports, in CI's fonts.
- **Not right: "a question prints whole, or the sheet says so".** 14 kinds of question on its "prints whole" list are whole only if the prompt repeats what the tool holds. With one short prompt they go through the app's importer and print nothing of what is given, and no line: the system in numbers ("Solve and classify the system."), a system of inequalities, long and synthetic division, adding, factoring, the radical, both sequence kinds, three graphing kinds, both radical-equation kinds. No built-in lesson is hit. It is no worse than without 22.
- Two smaller holes, tried on the function only: a question with `choices` is called whole before its kind is looked at; a multi-part question with a picture kind the sheet does not draw gets no line.
- 12 faults planted: 11 red. Green: a mode nobody has read, added to the "prints whole" list.

**The count on `main`, made again by my own method, from the resolved questions and not the lane's script:**

| | Lane | Mine |
| --- | --- | --- |
| Print without their choices, cards or tiles | 584 | 587 |
| Print without a graph they use | 57 | 55 to 63, by how one counts |
| Left after 15, and after 4C | 3 (first said 0) | 3 (first said 0) |

- Which patch cures what: confirmed. It drops at 4, 5, 7, 8 and 15; 1 to 3 cure none. After 4C every option, card and label of the raw questions is on the sheet. **Correction: three questions still lose one given value,** the x to follow through a function machine: two in Inverse Linear Functions, one in Operations on Functions. The lane found them; I had not checked single values. I then checked every number the built-in tool questions hold against their sheets, and found no other.
- **"Cannot be answered from the paper at all" is too strong.** It is a count of what is missing. I read 60 of the 587, evenly spaced: 29 cannot be answered, 8 in part, 23 can be answered whole in the student's own words. So about half, some 210 to 350 of them. 352 of the 430 multi-part questions with choices also ask parts that are not choices. Of the graphs, 13 are not needed for an answer.
- Of the lane's "asks more than is printed", 151 ask one thing and lose only a word such as "Simplified".

**Not in yet:** the platform suite, first load and any browser job on 22; the lane's own neither. They are run on the next cut, not on this one.

## 24 December, first round

Read at the worksheet lane's commit `9435a9404` and later. On `main` `df50a21a8c9c` every patch and join applies strictly, with the README's sha256 and trees.

- **1 (`2852ebe6`), 2.R2 (`3acdf64e`), 2B (`c3472633`) and 3 (`a9c934d1`): TAKE stands.** Same code and tests as I passed.
  - Full platform suite on the four with the join 1 to 3, on `main` `60a4f37aa616`, tree `d83554a5e6d9`: **22,575 tests, 22,573 pass, 0 fail, 2 skipped.** `tests/tools` 2,031 of 2,031; every plain check exit 0.
  - On `df50a21a8c9c`, whose built-in lessons changed: worksheet tests after 1 207, after 2 215, after 2B 216, after 3 221, all pass. Ledger against the patch before, theme colours, `switchLedger.test.mjs`: exit 0 on each.
  - Join 1 to 2B (`b60855a5`): tree `a7ff78a143d9`, ledger 0 with it, 1 without. Join 1 to 3: tree `3a40a05b3faa`, ledger 0.
- **20.R2 (`4bb7e233`): TAKE.** In CI's fonts, 171 sheets, 3,118 pages: 74 lines, every page they name holds the thing, nothing over the foot. 19 made-up long questions meant to break it, three exports: every line right on every page. The first cut (`180bd972`) sent a reader to the wrong graph on such a question; withdrawn.
  - Six faults planted: four red. Two stay green and print nothing false: one changes nothing on paper, the other would name every page a repeated graph was on, not the nearest.
- **21.R2 (`50622426`), a typed root: TAKE.** Read on paper: the roots are drawn. That money stays as typed was checked in the code and its test, not on a printed page. Five faults planted, all red.
- **4 to 19, 17.R7 (`9f960e7b`), 13.R14 (`0871ca45`), 4D.R12 (`b9a82446`): TAKE stands, the code and tests I passed.** Worksheet tests on `df50a21a8c9c`: after 20 308, after 21 309, after 13 310, after 4D 312, all pass.
- **4B (`2f175758`) and 4C (`2c46698a`): TAKE stands,** unchanged; worksheet tests 320 and 321, all pass; they apply on the shuffle lane's new patch 1 (`623f969f`) with 2C: trees `bdf41d87e633` and `57b73bf2569d`; ledger, order test, colours exit 0.
- **Ledger on `df50a21a8c9c`:** every patch against the one before, exit 0; the whole order with each of the six joins, exit 0.
- **Browser jobs, old rig, CI's fonts, `main` `60a4f37aa616`, tree after 13 `110bed5d264e` (20 in its first cut):** 14 jobs, 82 commands, all pass, no alarm. They are the ones that open a screen the patches change. Repeated on `df50a21a8c9c`, rig `c37cab0f2`, tree after 13 `bb04be83b866`: question-editor, every-question-renders and student-representations, all pass, no alarm. Risk in one line: the other jobs are left to CI on the pull request.
- **CI's browser list started at 18:56 UTC on 23 December has NO result:** the container restarted and none of its 79 jobs had finished. Nothing may rest on it.
- **Full platform suite on the whole order,** 1 to 21 with 17, 13 and the join, on `df50a21a8c9c`, tree `5412cdf3c559`: **23,004 tests, 23,002 pass, 0 fail, 2 skipped.** `tests/tools` 2,035 of 2,035; every plain check exit 0.
- **First load on `df50a21a8c9c`, by content:** 0 bytes after 1 to 3, after 1 to 21, and with 17 and 13. Build, budget and lint exit 0.
- **Not run by me on this `main`:** the full suite on 1 to 3 alone, on 4D, or on 4B and 4C (their lane reports 4D clean); the emulator suites; `test:rules`; `build:firebase`. That `main`'s own CI is green by the lead's reading (run 51521541943, 102 passed, 0 failed, 3 skipped).
- **Conditions, unchanged:** the owner's yes for everything after 3, and one by one for 13, 14, 15, 17 and 18; the integrator's for P (`vite.config.js`) and 4C (`src/app/student/studentWorksheetExport.js`); 4D only with the interval patch; 4B and 4C only with the shuffle pair, which another audit reads.

## The new order at `efcfb7cea`, on `main` `716113f5d045`, 23 December

**Everything in it is TAKE:** 1 to 16, 18, 19; then 17 and 13; then 4D; then the shuffle pair 1 + 2C, 4B and 4C; and the joins to 4E, 15, 16, 19 and 13. The conditions of the next section still hold; the second patch of the shuffle pair is now 2C (`3a71548a`), not 2C-MIN.

- **19-PUT-BACK-TEST (`69c38ac4`), a test only: TAKE.** Planted the fault it is for, the line height left at 0 after a formula is measured: red. A wrong line height put back: red.
- **17.ON-19.R5, 13.ON-17.R12, 4D.ON-13.R10, 4B.ON-4D.R10 and 4C.ON-4B.R7 are the code and the tests I read:** the lines each adds and takes away, outside `docs/`, are the same as in the cuts I passed. So are 1 to 16 and 18.
- **Trees** on `716113f5d045`, all as the README says: after 13 `a0050a732cc6`, after 4D `c3f9601fc751`, after 4B `53a1f27279a9`, after 4C `0cfb0cdaab25`.
- Ledger against the patch before and `audit:theme-colors`: exit 0 on 18, 19, 17, 13, 4D, 4B and 4C. Whole stack with each of the five joins, and `switchLedger.test.mjs` there: exit 0. The new test of that `main`, `stepAlgebraOddRootPowers.test.mjs`, passes after 4C.
- **CI's whole browser list on the tree after 13 (no result: the container restarted, see above):** 79 jobs, 243 commands, nothing filtered out, two at a time, on the shared rig at `5b83179a9`, in CI's fonts. Base `716113f5d045`, tree `a0050a732cc6`.
- **Not in that list:** 4D, 4B and 4C, which stand above the tree it runs on. The full platform suite has not been run on this `main`.

## Verdicts at `f3bd3841b`, earlier the same day

**9-KEY-WORDS.R12: TAKE. With it every patch in the lane's README at `f3bd3841b` is TAKE:** 1, 2.R2, 2B, 3, 4.R2, 6, 4T, 4E.R3; P.R5 and PT; 5.R6, 5B.R7, 7.R6, 7G.R3, 8.R7, 9.R12, 10.R12, 11.R12, 12.R11, 14.R9, 15.R8, 16.R7; 13.ON-16.R11, 17.R4, 18.R4, 4D.ON-16.R9, 4B.ON-16.R9 and 4C.ON-4B-16.R6; and the joins to 4E, 15 and 16.

**Conditions, unchanged:** the owner's yes for all of it, and one by one for 13, 14, 15, 17 and 18; the integrator's for P (`vite.config.js`) and 4C (`src/app/student/studentWorksheetExport.js`); 4D only with the interval patch; 4B and 4C only with the shuffle pair 1 + 2C-MIN, which another audit reads. 13, 17, 18, 4D and 4B each stand on 16: the second to land has its ledger notes cut again.

**READY is not mine to say yet. Not run by me:** CI's browser jobs, the emulator suites, `test:rules`, `build:firebase`.

| Full platform suite, on `main` `c31cb695c453` | Tests | Pass | Fail | Skipped |
| --- | --- | --- | --- | --- |
| after 18 (1 to 16 and 18) | 22,549 | 22,547 | 0 | 2 |
| after 4C (1 to 16, the shuffle pair, 4B, 4C) | 22,565 | 22,563 | 0 | 2 |

- **`main` has moved to `6cfea1a5890e`.** Every file applies strictly there and every tree is the README's; the product code laid on it is the same. The three tests that `main` changed, `switchLedger.test.mjs` and `mathLiveCompat.test.mjs`: 54 of 54 after 18 and after 4C. Whole stack with each join: exit 0.
- **13 and 17 were in neither full suite.** On `6cfea1a5890e` their worksheet tests pass, 295 of 295 and 294 of 294. 4D was not either; its worksheet tests passed on `c31cb695c453`, 296 of 296.
- What was read, printed and planted is in the next section.

## 9.R12 on `main` `c31cb695c453`, earlier the same day: before the full suite had ended

**9-KEY-WORDS.R12, and 10 to 18, 13, 4D, 4B.R9 and 4C laid on it (`8bef0cdbf`): NOT YET, only because the full platform suite is still running here, after 18 and after 4C.** All else below is through and speaks for TAKE. 1 to 8, P.R5 and PT: TAKE stands.

- **Rebuilt on `c31cb695c453`:** every file applies strictly, same sha256; after 16 `be16553e9f17`, after 18 `2ac66dcc6040`, after 4C `d48641082d26`. On `dc8f618d28a3`, the lane's base, the trees are the README's.
- **Only 9 has new code.** It measures how high each formula of an answer line is drawn, once the page's fonts are here, and names nothing of MathLive's. The others carry the same lines as before; 10 and 17 meet 9's lines and hold the same rule.
- **Seven faults planted in the rule, six red:** never measured, the limit too high or too low, measured with a line height, no air, air for all. Not caught: the line height left at 0 after measuring. I did not print with that fault; a note, not a condition.
- **On every cut from 1 to 4C:** `audit:theme-colors`, the ledger against the patch before, `switchLedger.test.mjs` and `mathLiveCompat.test.mjs` exit 0. Whole stack with each of the three joins: exit 0.
- **Worksheet tests** after 9: 271 of 271; after 4D: 296 of 296. **`tests/tools`** 2,031 of 2,031 and CI's plain checks exit 0 on 1 to 16 with its join, and after 18 but for the whole-stack ledger, which has no join there.
- **First load by content:** 0 bytes after 4E, 16 and 18; +1 on each Home after 4C, the shuffle pair's. Build, budget, lint exit 0.

| All 171 sheets, CI's fonts, real titles, this `main` | Student | Teacher | Key | Cannot be printed | Box at or over the foot's line |
| --- | --- | --- | --- | --- | --- |
| `main` | 751 | 902 | 627 | 8 | 0 |
| after 4E | 1034 | 1441 | 789 | 0 | 0 |
| after 16, and after 4C | 1087 | 1285 | 738 | 0 | 0 |
| after 18 | 1087 | 1287 | 740 | 0 | 0 |

- **Between answer lines,** from the ink of the 57 printed keys after 16: 3,833 pairs, one under 3 pixels, the harmless one named below. √15a stands clear of √y on paper. The formulas' fonts were asked of the browser: loaded.
- **18's graph lines** were compared again with the changed lessons, by my own arithmetic: all 42 right, 36 different answers.

## 9.R10 is withdrawn, earlier the same day

**9-KEY-WORDS.R10: NOT YET. I gave it TAKE before my full suite had ended, and it is red.** `main`'s own test "no module outside the adapter reaches into MathLive internals" (`tests/platform/mathLiveCompat.test.mjs`) fails: 9's rule reads MathLive's markup in `assignmentWorksheetPdf.js`, which only `src/platform/math/mathLiveCompat.js` may do. Exit 0 on `main`, on 8 and on 9.R9; exit 1 on 9.R10 and all above it. **Nothing from 9 up can land on this cut.** The code of 10 to 18, 13, 4D, 4B and 4C stays as read; they need laying again on a new 9.

**4B.R7 (`ce27c18b`) and 4C.R6 on the shuffle pair's 2C-MIN:** the two test lines are in, 14 of 14, red with the prop taken out; code unchanged. TAKE once 9 is, and only with that pair.

**Page counts, and why they differ from the lane's.** Tree after 16 at `2532476b7`, `main` `0d0883f236ff`, 171 sheets, one setting changed at a time:

| Fonts | Lesson titles | Made-up viewer | Student | Teacher | Key |
| --- | --- | --- | --- | --- | --- |
| CI's | real | `sample-viewer` | 1086 | 1282 | 739 |
| Inter | real | `sample-viewer` | 1086 | 1282 | 739 |
| CI's | missing, as in my runs until now | `sample-viewer` | 1085 | 1279 | 739 |
| CI's | missing | `viewer-one`, other lesson ids | 1084 | 1279 | 739 |

- **The fonts move no sheet.** The titles move 4 sheets by a page, the viewer 1. The lane's 1,083 and 1,280 fit that: each student gets their own numbers, so an exact total holds for one viewer only.
- **My page counts in the sections below were made without the real titles and in Inter.** They compare one patch with another; the table that follows is the one to use.

**The layout again, in CI's fonts and with the real titles,** all 171 sheets, `main` `0d0883f236ff` and the cuts at `2532476b7`:

| Tree | Student | Teacher | Key | Sheets that cannot be printed | Box at or over the foot's line | Student questions that go on without their graph |
| --- | --- | --- | --- | --- | --- | --- |
| `main` | 751 | 902 | 627 | 8 | 0 | 0 |
| after 4E | 1034 | 1441 | 788 | 0 | 0 | 23 |
| after 16 | 1086 | 1282 | 739 | 0 | 0 | 21 |
| 13 on 16 | 1086 | 1282 | 739 | 0 | 0 | 21 |
| 18 on 16 | 1086 | 1284 | 741 | 0 | 0 | 21 |
| 4B.R7 and 4C on 16 | 1086 | 1282 | 739 | 0 | 0 | 21 |

- `main`'s totals are for the 163 sheets it can print, and without the parts and most of the answers.
- **Between answer lines,** from the ink of the 57 keys after 16, printed again in CI's fonts: the same 3,833 pairs and the same one under 3 pixels. Pages of the DOL1 and DOL5 reviews read again, the long titles on two lines among them: clean.
- **The mathematics is drawn in its own fonts here.** My worktrees share one `node_modules` through a symbolic link, which the lead warns of. Asked of the browser on a built sheet, on `main` and after 16: every formula is set in the KaTeX files the page loads, and no request failed. My pages are built, not served by the development server.
- **Not run again in CI's fonts:** the trees between, the comparison with the student's screen, light against dark, and nothing lost where a question splits. They read words, order and colours, not sizes. 17 was measured in Inter only; it moves the answer lines alone, whose font is the same in both.
- **Nothing was held for a layout red seen in Inter alone.** The crowded roots and fractions stand in the body's font and the formulas', the same in both.
- The next 9 changes these lines, so the key's pages and gaps are measured once more on it.

**The full platform suite after 18, with 9.R10,** on `0d0883f236ff`: 22,387 tests, 22,384 pass, 1 fail, 2 skipped. The one failure is `mathLiveCompat.test.mjs`, above. CI's plain checks on the same tree: exit 0, but the ledger of the whole stack, which has no join with 18.

## 9.R10 and all laid on it, at `2532476b7`: the TAKE of 9 is withdrawn, see above

**9-KEY-WORDS.R10: TAKE. With it TAKE:** 10.R10, 11.R10, 12.R9, 14.R7, 15.R6, 16.R5, 13.ON-16.R9, 4D.ON-16.R7, 17.R2, 18.R2 and the joins 1 to 15 and 1 to 16, under the conditions already named. **4B.R6: still NOT YET** on the shuffle pair's new form, for its two test lines; 4C waits with it.

- On `main` `0d0883f236ff` every file applies strictly and every tree is the README's; 4B and 4C apply on 2C-MIN.
- **Only 9 has new code.** The other patches add and take away the same lines of code as before; 17 is the new rule with 4 pixels for 2.
- **The rule is better than the one I asked for:** it does not list fractions and roots, it reads how tall the mathematics is drawn.
- **Counted my own way,** from the ink in the printed PDFs of all 57 keys after 16: 3,833 pairs of neighbouring lines. One is closer than 3 pixels, a question mark over plain words, clear on paper. 3 Radical Expressions, practice 2, was at 2.5 pixels by this count and is no longer among the close ones; I had written that it touches, it was nearly so.
- **Pages after 16:** key 739, teacher 1279, student 1085. No box at or over the foot's line on student and teacher sheets, no sheet stopped.
- **Four faults planted in the rule:** three red. With the part that reads the depth below the line taken out, no test goes red: every example in the test is tall above too. A note for the lane, not a condition.
- `audit:theme-colors`, the ledger against the patch before, `switchLedger.test.mjs`: exit 0 on 9, 16, 13, 4D, 18 and 17. Whole stack with each of the two joins: exit 0. Worksheet tests: 271 of 271 after 9, 296 of 296 after 18. First load by content after 18: 0 bytes; build, budget, lint exit 0. `tests/tools` after 18: 2,031 of 2,031.
- **Running:** CI's plain checks and the full platform suite after 18, on this `main`.

## 4B and 4C on the shuffle pair's new form, earlier the same day

**4B.ON-16.R6 and 4C.ON-4B-16.R6: NOT YET on the new form.** The shuffle lane replaces its second patch, 2A, by 2C-MIN (`39ca8017`) or 2C (`3a71548a`), whichever the integrator takes. Checked on `main` `0d0883f236ff` over the worksheets to 16:

- **Both files apply unchanged on both forms.** Trees after 4C are the ones that lane names: `730be6f8425d` on 2C-MIN, `42bed6c60b41` on 2C.
- **One of 4B's own tests is red on both:** `worksheetPrintsWhole.test.mjs`, "the question screen takes the date and the key the sheet is compared with". It names the old prop. The screen reads the same date from the same assignment, so the sheet's order and the screen's still agree. With the two names changed the file passes, 14 of 14, and is as strict. A new cut of 4B, tests only, mends it.
- **First load by content after 4C:** +1 byte on student Home and on teacher Home with 2C-MIN, 5 fewer with 2C, 0 on sign-in; it was +12 with 2A.
- The shuffle pair itself is another audit's.

**The full platform suite is green** on 1 to 16, the shuffle pair with its old 2A, 4B and 4C, on `474dd9eef5ed` with P's import joined by hand: 22,378 tests, 22,376 pass, 0 fail, 2 skipped, four shards exit 0. `tests/tools` 2,031 of 2,031 and CI's plain checks exit 0 on the same tree, but the ledger of the whole stack, which has no join after 4C. Not in it: 18, 13, 4D, 2C-MIN or 2C, the changes still asked of 9 and 4B, and what `main` gained in `0d0883f236ff`.

**1 to 16 on `0d0883f236ff` with their join:** `tests/tools` 2,031 of 2,031 and every one of CI's plain checks exit 0.

## Patch 18, earlier the same day

**18-KEY-GRAPHS-IT (`d0299584`, on 16, `main` `0d0883f236ff`): TAKE,** the owner's to decide. It will be laid again with 16 once 9 is cut again (see the next section); its code need not change.

- **What it does:** where a question says "Then graph its solution", the key and the teacher copy also say the graph, in the words the key already uses for number lines. 42 questions. Nothing else on any sheet changes, and no student sheet.
- **Right in all 42:** 36 different answers, each compared with the inequality the question gives by my own arithmetic, not the lane's reader: 36 of 36 agree, at both ends and on either side.
- **Edge cases tried by hand:** fractions, two ends, intervals, numbers written on the other side, other letters: right. What it cannot read (a typed `\frac`, a mixed number, a root, 1,000, x ≠ 3) gets no graph line, never a wrong one.
- **Five faults planted, all red;** one of them, a graph said for every inequality, only in `worksheetGivesRoomToDraw`.
- **Pages:** key 738 to 740, teacher 1279 to 1281. No box at or over the foot's line. Two pages of the Honors packet's key read.
- Build, first-load budget, lint, `audit:theme-colors` and the ledger against 16: exit 0. First load by content: 0 bytes. Worksheet tests, `switchLedger.test.mjs` among them: 295 of 295.

## Two roots under each other on the key, earlier the same day

**9.R9 (`5c020f2b`): TAKE WITH CHANGES.** I passed it from its fractions and missed its roots. It takes all the air from a line without a fraction, and a square root is tall too.

- **What is seen:** 3 Radical Expressions, practice question 2, answer key. The answers 4x²y⁵√y and 4ab²√15a stand on two lines, and the bar over 15a touches the root sign of √y above it, so it reads like y over 15a. It nearly touched in the cut before; `main` types these roots out in one line of text and has no such place.
- **How many:** 187 pairs of neighbouring lines without a fraction whose lower line holds a root, 100 questions, 16 keys. How many of them stand right under each other and touch was not measured.
- **Change asked:** the same 2 pixels for a line that holds a root, and the test to hold that. Tried here on the tree after 16: the keys go from 738 to 742 pages, none stopped. Teacher copies were not laid out with it.
- **The lead's question, can two stacked fractions be taken for one tower at 2 pixels, on the three tightest keys (L3 Rational Exponents, 3 Radical Expressions and its Honors): no.** Read on my own prints: each fraction has its bar and stands on its own line behind its own "=". The closest call is L3 warm-up 2, and there too the two lines are seen apart. So 17 stays the owner's choice.

## P cut again, on `main` `0d0883f236ff`, earlier the same day

**P-PRINT-CODE-APART.R5 (`dbe2aafd`): TAKE, with the integrator's yes to `vite.config.js`.** With it, every patch in the lane's README at `3183e2bd2` is TAKE again, under the conditions in the sections below. The lane has set 17 aside, outside the order; its verdict stands if it comes back.

- Every file applies strictly on `0d0883f236ff`, and every tree is the README's: after 16 `151f58adc6f0`.
- My tree with P added by hand differs from the lane's in one thing: the place of one import line. The two built sites are the same, file for file, 792 files. So what I ran on the tree joined by hand stands for this cut.
- First load by content after 16: 0 bytes, no file changed. Build and budget exit 0.
- `audit:theme-colors`, the ledger against the patch before, and `switchLedger.test.mjs` exit 0 on P, PT, 9 and 16. The same for 13, 4D, 4B, 4C and the joins, the worksheet tests, `tests/tools` and CI's plain checks are running there.

## Patch 17, earlier the same day

**17-FRACTIONS-APART (`eafd8b15`, on 16): TAKE,** the owner's to decide, with its join 1 to 17. One line: 4 pixels of air above and below an answer line that holds a fraction, from 2.

- Tree `c0dae8374116`, as the README says. All 171 sheets laid out: stacked fractions right under each other stand at least 8 pixels apart, from 4. Pages: key 738 to 742, teacher 1279 to 1287, student 1085 as before. No box at or over the foot's line. The lane counts more such places than I do because I count only fractions that overlap from left to right.
- On `0d0883f236ff`: `audit:theme-colors`, the ledger against the patch before, `switchLedger.test.mjs`, and the whole stack's ledger with its join, all exit 0.
- **P still needs its new cut.** On `0d0883f236ff`, with P's import added by hand, every other file applies strictly: after 16 `b5b81b2901ab`.
- On `474dd9eef5ed`, P by hand: worksheet tests 270 of 270 after 9, 293 of 293 after 16, 295 of 295 after 4D, 302 of 302 after 4C. The full platform suite after 4C is running there.

## The cuts at `bc6807b5e`, earlier the same day

**P-PRINT-CODE-APART.R4: NOT YET.** It does not apply on `474dd9eef5ed`: the pull request that moved `main` reordered imports in `vite.config.js` beside P's own. Two neighbouring lines meet, not the code. It needs a new cut, and the integrator's yes to that cut.

**Every other patch in the lane's README at `bc6807b5e` is TAKE,** under the conditions named in the sections below; those from PT on cannot be applied before P. On `480698680928` every tree and sha256 is the README's.

- **With P's import added by hand** in a scratch tree, every file after it applies strictly on `474dd9eef5ed`, the shuffle pair among them: after 16 `e106b9aa22dd`, after 4C `29b0155e3ace`. 1 to 4E apply as they are.
- **9.R9 (`5c020f2b`): TAKE.** Air stands only round an answer line that holds a fraction. Stacked fractions under each other are now at least 4 pixels apart, most of them 4.1, from 2.1; on `main` 0.5. Seen on paper in two keys: 1/8 and 1/x⁸ are two answers again.
- **Pages, all 171 sheets, student, teacher, key:** after 16: 1085, 1279, 738. Key after 9: 823. No box at or over the foot's line, no sheet stopped.
- **On `474dd9eef5ed`, P by hand:** build, first-load budget and lint exit 0; first load by content 0 bytes after 16, and 12 after 4C, all of them the shuffle pair's. `audit:theme-colors`, the ledger against the patch before, and `switchLedger.test.mjs` exit 0 on P, 9, 10, 11, 14, 16, 13, 4D, 4B and 4C. Whole stack against `main`: exit 0 with the joins to 4E and to 15.
- **Running there:** worksheet tests, `tests/tools`, CI's plain checks, and the full platform suite after 4C.

## 16.R3, earlier the same day

**16-FEWER-PAGES.R3 (`1edbe0be`): TAKE.** With it, every patch in the lane's README at `304f8af10` is TAKE, under the conditions named in the two sections below. Not READY: see there for what was not run.

- Only tests moved since 16.R2. Both faults it could not see are now red: a teacher's copy without its planes, and "Solved graph" lost.
- Trees on `5e709c6d28ac` are the README's, 16 is `b0e022d9a867`. On the newest `main`, `480698680928`, every file applies strictly; 16 is `f52484af5309`. No patch touches `functions/` or the rules, so the server changes that moved `main` meet nothing here. No emulator suite or emulator-backed browser job was run here.
- On `480698680928`: worksheet tests 270 of 270 after 9, 293 of 293 after 16.R3, 300 of 300 after 4C (cut on 16.R2). On 1 to 16.R2 with its join: `tests/tools` 2,031 of 2,031 and every one of CI's plain checks exit 0, the ledger of the whole stack among them. `audit:theme-colors` and the ledger against the patch before: exit 0 on 16.R3 and on 13, 4D and 4C over it; `switchLedger.test.mjs` exit 0 on 16.R3.

## The cuts at `033e91da7`, earlier the same day

Rebuilt on `main` `5e709c6d28ac`: every tree and sha256 is the README's. On the newest `main`, `480698680928`, every file applies strictly; after 16 the tree is `f7340b81b9ba`.

**TAKE:** 9.R8 (`3cd5acc5`), 10 to 15 as laid again, 13, 4D, 4B and 4C on 16, the three joins, and 1 to 8 with 4E.R3 as before. **TAKE WITH CHANGES, tests only:** 16.R2 (`2df1e09b`). 4B and 4C land only with the shuffle pair. The conditions of the section below still hold.

- **The code after 16 is the code I passed, line for line.** The height of an answer's line moved from 16 into 9, with its test.
- **4B's hand merge** in `visualsOf` is right: 16's filter that keeps empty planes off a key, and 4B's order of the choices, both stand.
- **16.R2 still lacks the two tests asked for:** a teacher's copy keeps its planes, and a heading that says something stays.
- **Pages, laid out here, student, teacher, key:** after 9: 1164, 1601, 839. After 15: 1153, 1345, 859. After 16 the code is unchanged: 1085, 1297, 752. No box at or over the foot's line.
- **Corrected: I wrote below that nothing is crowded after 16. In the keys, stacked fractions are.** In Rational Exponents, warm-up 2, 1/8 stands almost on 1/x⁸ and can be read as one tower. The space between two such answers is 2.1 pixels, against 7.7 before the line was lowered, and 0.5 on `main`. So it is better than `main` and no reason to hold 9. 66 places, 50 questions, 26 keys. Two pixels more above and below every line cost 36 pages (752 to 788); given only to lines that hold a fraction it should cost far fewer, not tried.
- **On `480698680928`, every cut from 4E on:** `audit:theme-colors`, the ledger against the patch before, and `switchLedger.test.mjs` exit 0. Whole stack against `main`: exit 0 with each join, exit 1 without.
- **The full platform suite** on 1 to 15 with the interval patch, 4D and 13, as cut at `89b08830b`, on `5e709c6d28ac`: 22,320 tests, 22,318 pass, 0 fail, 2 skipped. The full suite on the tree after 4C, on the newest `main`, is running.

## The final order at `bfc731f9e`, earlier the same day

**TAKE:** 1, 2.R2, 2B, 3, 4.R2, 6, 4T, **4E.R3**, P.R4 (with the integrator's yes), PT, 5.R6, 5B.R7, 7.R6, 7G.R3, 8.R7, 9.R7, 10.R7, 11.R7, 12.R7, 14.R4, 15.R4, 13.R6, 4D.ON-15.R4 (with the interval patch), 4B.ON-15.R5 and 4C.ON-4B-15.R5 (only with the shuffle pair; 4C with the integrator's yes too), and the three joins. **TAKE WITH CHANGES, a test only:** 16.

**Not READY.** Still running here: the full platform suite, half of it through with 0 fail, and then the same on the tree after 4C. Not run by me: CI's browser checks, the emulator suites, `build:firebase`.

- **Trees:** every tree and sha256 is the README's. Code and tests of 4E to 13, 4B and 4C are those I passed before, but for 4E's test. 15 with the interval patch and 4D was, before that test changed, the tree of the round below outside `docs/`, byte for byte.
- **4E.R3** (`14635698`): the change asked is made. Nine faults planted, all red, the near-white page ink among them.
- **16-FEWER-PAGES** (`edff21c8`, on 15):

| All 171 sheets | Student | Teacher | Key | Box at or over the foot's line | Student questions that go on without their graph |
| --- | --- | --- | --- | --- | --- |
| after 15 | 1153 | 1449 | 954 | 0 | 22 |
| after 16 | 1085 | 1297 | 752 | 0 | 21 |

  - The long Honors packet is 41 student pages, from 50. I looked at pages of it and of the DOL1 review, student and key: nothing crowded. Where a question splits, 15 exports: no word and no picture lost.
  - The only content it takes away is 31 empty planes on answer keys; each of those questions still has its written answer.
  - Seven faults planted. Five red, one of them only in `worksheetGivesRoomToDraw`. **Two caught by no worksheet test:** the teacher's copy losing its planes as the key does, and headings that say something ("Solved graph") lost with those that do not. **Change asked:** one test that a teacher's copy keeps its planes, and one that such a heading stays.
- **The joins:** records only. Whole stack against `main`: exit 1 without, exit 0 with, at 4E, 15 and 16; `switchLedger.test.mjs` exit 0 on each. With JOIN-1-TO-15 in, a changed line of code or a dropped row gives exit 1 again. All their new rows carry one general sentence, which tells a reviewer little.
- **On every cut from 4E on, and on 4D, 4B and 4C:** `audit:theme-colors`, the ledger against the patch before, and `switchLedger.test.mjs` exit 0. For all but 16 this ran on the same cuts before 4E's test changed.
- **`tests/tools` and CI's plain checks** on both older joins' trees and on 4C: exit 0, but `ledger:switches` on 4C, which has no join. Not run on 16.
- **Worksheet tests:** 288 of 288 after 15, 290 of 290 after 16, 297 of 297 after 4C.
- **First load by content:** 0 bytes after 16. With 4B, 12 bytes on student Home and teacher Home; all 12 are the shuffle pair's, not the worksheets'.

## The cuts at `89b08830b`, earlier the same day

**4E.R2 is TAKE WITH CHANGES, in its test only. Every other patch in the table is TAKE.** None is READY: the full platform suite on this stack is still running here, and CI's browser checks and the emulator suites were not run by me. All of it waits for the owner's yes, and P for the integrator's.

| Patch | Verdict | sha256 begins |
| --- | --- | --- |
| 1, 2.R2, 2B, 3, 4.R2, 6, 4T | **TAKE**, files unchanged | as in the lane's README |
| 4E-INK-IN-EVERY-THEME.R2 | **TAKE WITH CHANGES**, a test only: hold the page's own ink | `99a4e068` |
| 4D-INTERVAL-ENDS.R3 | **TAKE**, behind the interval patch | `1df83642` |
| P-PRINT-CODE-APART.R3, PT | **TAKE**, with the integrator's yes | `9c72008b`, `a8cc5361` |
| 5.R5, 5B.R6, 7.R5 | **TAKE** | `bb45676d`, `24693a19`, `5647348c` |
| 7G-GRAPH-WITH-PARTS.R2 (new) | **TAKE** | `4e46a72a` |
| 8.R6, 9.R6, 10.R6 | **TAKE** | `4ff8620d`, `c2c3cef2`, `d653de7a` |
| 11-THE-PAGE.R6, 12.R6 | **TAKE** | `7b1a6986`, `024c5c5b` |
| 14-NO-EMPTY-BOX.R3, 15-GRAPHED-SYSTEM.R3 (new) | **TAKE**, the owner's to decide | `4a287cad`, `a4ac3b3b` |
| 13-WRITING-LINES.ON-15.R5 | **TAKE**, the owner's to decide | `6f616e95` |
| 4B and 4C | none: they have no cut for this `main` | |

- **Trees.** All rebuilt on `c9734b4b6bbe`: every tree and sha256 is the README's. On `5e709c6d28ac` every file applies strictly; the last tree, after 13, is `d63709dd376c`.
- **What 4E.R2's test misses.** The title now says `inherit`, so everything rests on the page's own ink, and the test asks only that it be some six-digit colour. A page ink of near white (`#e8eaed`) leaves it green, and six other worksheet tests, and the theme-colour check. **Change asked: name the ink, `#202124`, or hold its contrast on white.** Red as they should be: the title with no colour, a named white or a theme token; the page with no ink, `inherit` or a token. A title fixed at `#ffffff` leaves the test green, and the theme-colour check goes red.
- **I had never run CI's theme-colour check, on any tree, before this round.** It was red on every tree from the first 4E on, under TAKEs of mine. It is exit 0 on every tree of these cuts, 4E to 13.

### On paper

All 171 sheets laid out in a browser, and pages of seven lessons' PDFs looked at: DOL1 graph review, DOL5 STAAR practice, DOL3 Review, T2 L5, T1 L3, both L1 Day 2 and T2 L3 of Algebra 2 Honors, on this stack or the one before its colours changed.

| After | Pages: student, teacher, key | Box at or over the foot's line | Questions that go on without their graph: student, teacher, key |
| --- | --- | --- | --- |
| 12 of the morning's cut | 1162, 1597, 936 | 249 | 58, 107, 4 |
| 7G | 1142, 1543, 826 | 0 | 4, 15, 2 |
| 10 | 1165, 1703, 935 | 0 | 24, 70, 2 |
| 11 | 1151, 1576, 952 | **0** | 20, 41, 2 |
| 15 | 1153, 1449, 954 | **0** | 22, 46, 4 |

- **What is left, 22 student questions on 11 sheets.** Those I looked at are planes to draw on, cards to sort, or four graphs in two rows. Printing these twice would be wrong or fill every page. I count six more questions than the lane's README names.
- **No empty box under a printed answer:** 0, from 1,555.
- **The graphs lesson:** 31 student pages, from 40; each graph stands beside its parts.
- **Nothing lost** where a question goes over pages: 24 exports, 804 questions, 64 parted. Each word is there and no picture is missing.
- **15:** the two lines, both shaded sides and the marked point agree with the inequalities the question states, worked by hand. Not compared with the student's screen.
- **Key words:** "figures" and "cards" agree with what the sheet calls them, 20 of 20.
- **Light and dark are the same:** 186,104 pieces of text on 3,556 pages, not one colour, background or line differs. The reading does see a fault: before 4E, the dark title is near white.
- **The colour change moved no page.** Now darker: axis names and notes under a graph (contrast 10.5 to 16.1), captions and titles of matrices (6 to 16.1). The heads of tables to fill in lost their pale grey and are told by their bold type alone. None is harder to read. The faintest text is the foot, 3.7, as on `main`.

### Tests and checks

- **Planted faults, 17 on 7G, 10 with its merge, 11, 14 and 15: all red.** Planted on the cut just before; its code differs from this one by colours, one line's layout and the interval fix.
- **Worksheet tests** on the tree after 13: 291 of 291, `switchLedger.test.mjs` among them.
- **`tests/tools`:** 2.R2, 3, 4D.R3 and 13.R5 on this `main`, 2,031 of 2,031 each. **CI's plain checks** on the same four: exit 0, but `ledger:switches`.
- **`ledger:switches` on the whole stack against `main`: exit 1** from patch 2 on, because later patches change lines that earlier ones recorded. Each patch against the one before it: exit 0.
- **Landing one at a time passes.** All 24, the interval patch among them, applied and merged one by one on a scratch branch: exit 0 before and after every merge. **Do not move the records to `on-main/` in between:** patch 2's file then no longer applies.
- **First load:** 0 bytes on sign-in, student Home and teacher Home, no file changed. Build, budget and lint exit 0.

## Earlier the same day: three faults seen on paper, and the three re-cuts

**Verdicts now:** 2.R2, 4.R2 and 5B.R5 are **TAKE** for their test edits. 11 and 8 become **TAKE WITH CHANGES**. Every other verdict stands. 1 to 4E are still not ready: the lane reports one browser check red (`studentShellLargeText`) and is tracing it.

### Three faults on paper

The real-text lane printed every sheet with the stack to 12 and reported three layout faults. All three are real. I printed three unlike lessons to PDF on `main` `2e9ff54b9927` and on the stack to 12, in all three exports (District DOL1 graph review, DOL5 STAAR practice, Rational Exponents), and looked at pages of each. I then laid out all 171 sheets on `main` and after patches 3, 4, 5, 10, 11 and 12, without drawing them; after 7 and 8, the DOL1 review only.

| Laid out, 171 sheets | `main` | after 3 | after 4 | after 5 | after 10 | after 11 | after 12 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Sheets that cannot be printed at all | 8 | 0 | 0 | 0 | 0 | 0 | 0 |
| Pages: student, teacher, key | 751, 902, 627 (163 sheets) | 786, 1159, 788 | 1033, 1441, 788 | 1125, 1519, 829 | 1202, 1739, 939 | 1162, 1597, 936 | 1162, 1597, 936 |
| Pages where a question's box meets or crosses the foot's line | 0 | 0 | 0 | 0 | 0 | **249** | 249 |
| Questions that run on to a page without their graph: student, teacher, key | 0, 0, 0 | 2, 8, 4 | 23, 47, 4 | 23, 50, 4 | **63, 126, 4** | 58, 107, 4 | 58, 107, 4 |

- **The box over the foot's line: patch 11, not on `main`.** 11 raised the foot (`FOOT_MARGIN` 36, its line now at 987) and left `CONTENT_BOTTOM` at 995, so a box can end 8 lower than the line. 249 pages of 3,695, on 110 of 171 sheets (45 student, 47 teacher, 18 key); the other lane counted 242 on 109. **Change asked: `CONTENT_BOTTOM` no lower than 979, and a test that ties it to the foot.** Tried here at 979: 0 pages, no sheet stopped, 3,763 pages in all against 3,695 (3,880 after 10).
- **The graph left behind: made possible by 3, begun by 4, mostly 8.** In the DOL1 review it is 12 questions of the student sheet, from 8 (pages: 28 on `main`, 34 after 7, 41 after 8, 40 after 11). `main` never splits a question, for two reasons: it stops the whole export at one taller than a page (8 sheets), and it prints none of these parts, so there the same 12 questions show a graph, a box and nothing to answer. Nothing is lost on the stack, but a student turns back and forth. **Change asked before 8: print the graph again on the page where the question goes on.** One patch on the page flow would mend 4's too. I do not hold 1 to 4E for it: 23 questions on 12 student sheets, for the lead to weigh.
- **The empty box under a printed answer: on `main`.** 966 of the 974 questions whose answer `main`'s teacher copy prints. The stack prints an answer for all 1,729 and has the box under 1,565 (1,677 before 11). No verdict changes. Leaving it off the teacher copy would be a small patch of its own.
- **Did I look at made pages? Too few.** Before today I had read about 60 pages of real PDFs out of thousands, 15 of them from the R4 cut. The rest was layout measured by program, models and tests. My "none over the foot" compared a box with the sheet's own limit, 995, not with the line that is drawn, so it could not see patch 11's fault. I had noted near-empty pages and higher page counts, but not the missing graph as a fault.

### The re-cuts of 2, 4 and 5B

At `36f8fa593` on the worksheet lane's branch. Rebuilt on `main` `2e9ff54b9927`.

| Patch | sha256 | Verdict |
| --- | --- | --- |
| 2-ANSWER-KEY.R2 | `3acdf64ebbfb18f9dadc3d5f42d42e2437ad70e08406d3e9c86977dd74401260` | **TAKE** for the test edits; its code was another audit's |
| 4-PARTS-AND-CHOICES.R2 | `5a23ca6356e2bf3cc30000809ecd565dc88ded07f783730f67ed1ae1e8a6e2f3` | **TAKE** |
| 5B-GRAPHS-SAY-ALL.R5 | `711b7c0d993b1e668330eeb60236613e2b9761af5990a3ee9f07eea7c90e720d` | **TAKE** |

- **Product code** (`src`, `functions`, `scripts`, `vite.config.js`) is identical to what I passed at every step, 1 to 13, 4D, 4B and 4C.
- **The edits, read line by line,** hold only `await`, async, `assert.rejects`, the answers handed in, one title line more, and in 5B the marks read in the file the lines moved to while `GraphDisplay.jsx` must make both calls.
- **`main`'s own copies** exit 1, red only at the tests that need those changes: 2 of 3, 1 of 9, 3 of 7 and 2 of 12 for 2; 2 of 11 and 1 of 6 for 4; 1 of 13 and 1 of 5 for 5B.
- **Planted faults on the edited tests alone, all red:** four on 4's export, three on 2's, two on 2's worker, four on 5B's ends, each of those in both of its files.
- **Every later file applies unchanged.** Trees on `2e9ff54b9927`: 4 `7ed747d83de8`, 4E `c6ac4099d6ec` (replaces `82627f833675`), 4D `254b6a183f6d`, 5B `b0e6d465f9b5`, 12 `f6b8c2ac0079`, 13 `0e43cb7bdf73`, 4B `4e7f233bc6ce`, 4C `7742029d8090`. Switch ledger exit 0 at every step, 4D and 4B included. The nine edited files: 74 of 74 after 12 and after 4C.
- **Not run by me:** the full suite on the re-cut trees, `test:rules`, `build:firebase`, CI's browser checks.

## Look-back at edited checks, 23 December (2, 4 and 5B since cut again, above)

The lead asked every audit to go back over each EXISTING test a TAKE edits: run `main`'s own copy against the patched code, break the edited check by itself, and say whether it is as strict. Done on `main` `2e9ff54b9927` (1 to 4E is tree `82627f833675`, through 4D `a05a3c92852f`). **Two of my TAKEs hold a weaker edit. I had passed both as harmless.**

| Patch and file | Old | New | `main`'s own copy on the patched code | Broken by itself |
| --- | --- | --- | --- | --- |
| **4** (`ccd65b15…`), `tests/platform/assignmentWorksheetPdf.test.mjs` lines 4, 61, 96, 101, 106 | calls `buildAssignmentWorksheetModel`, which the export calls | calls `assignmentWorksheetModel`, a new inner function | exit 1, 2 red of 11, only the tests that call it | **WEAKER** |
| **4**, `tests/platform/assignmentV5LifecycleSmoke.test.mjs` lines 26, 273, 279 | the same | the same | exit 1, 1 red of 6 | **WEAKER** |
| **5B** (`25159114…`), `tests/platform/assignmentToolFidelity.test.mjs` line 414 | reads `GraphDisplay.jsx` | reads it joined with `staticGraphEnds.js` | exit 1, 1 red of 13 | **WEAKER** at one fault |
| 5B, `tests/platform/assignmentGraphAnalysisV5Repair.test.mjs` line 36 | reads `GraphDisplay.jsx` | reads `staticGraphEnds.js`, and holds that the screen calls and imports it | exit 1, 1 red of 5 | stricter: 4 of 4 faults red, `main`'s 2 of 4 |
| 7 (`5dde4c6b…`), `tests/platform/openSortStudentClarity.test.mjs` line 38 | reads `previewLayers` in the board | reads it in `sortCardGraph.js`, and holds that the board imports and uses it | exit 1, 1 red of 8 | stricter: 4 of 4 faults red, `main`'s 3 of 4 |

**2B, 6, 4T, 4E, 4D.R2, P, PT, 5, 8, 9, 10, 11, 12, 13, 4B and 4C edit no test that is on `main`,** and nothing in `.github/`.

- **4, what gets through.** The export became an async wrapper, and the edited tests no longer touch it. Broken four ways, they stay green each time. The stack's own new tests catch three (a student sheet built as the teacher's, answers on it; title and student lost; questions reversed). **None catches the fourth:** entries marked not available let through.
- **4, the strict edit.** `main`'s tests with `await` added pass on the patched code (11 and 6), and all four faults turn them red.
- **5B, what gets through.** `GraphDisplay.jsx` calls neither the open and closed ends nor the arrows: `main`'s copy goes red, the edited one stays green, because the words it looks for are now in the other file. The second edited test does catch it. The strict edit reads `GraphDisplay.jsx` alone and asks for the two calls.
- **2 (`13b236a0…`, the other audit's) has the same swap** in `currentContentExport`, `reducedWorkloadTeacherSurfaces` and `teacherAssignmentWorksheetExport`. With the wrong student's sheet printed, a question lost, or the sections named wrongly, the first three edited files stay green. `main`'s first two with `await` go red on all three faults. Of three new worksheet tests run on patch 2's stack through patch 3, only the lost question is caught. The third file also needs the answers handed in: there is no `Worker` in Node. Patch 2's two edits to `questionEditorPreflightFindings` hold: a worker that answers the editor with nothing, and a third file that starts the worker, each turn it red.
- **Within the stack,** later patches also change tests that earlier ones brought. One floor is lowered: 8 asks for 55 planes without numbers where 5 asked for 58, because it prints none where no step asks for a graph. Patch 4 makes the same swap to the inner function in two of the stack's own tests.
- **Verdicts then: 4 and 5B are TAKE WITH CHANGES, tests only.** Their code is as audited. The other TAKEs stand, but everything from 7 on waits behind 5B.

## Round four: the finished cut, R4

Rebuilt on 4E, in the README's order. Every sha256 and tree matches it. **Every patch in it has a verdict.**

| Patch | Verdict | sha256 | Tree after |
| --- | --- | --- | --- |
| P-PRINT-CODE-APART.R2 | **TAKE, only with the integrator's yes** to `vite.config.js` | `c267a4aea5c50c62c183016f9defba1918573d90a798a1722828c7d809f3139d` | `cf5800a93e50` |
| PT-LOADS-ARE-LISTED (a test; replaces 12T) | **TAKE**, with P | `a8cc5361b061ef85ca1660056fb4ac7f8b060095151c83e53128e08fbd357419` | `f21e9ed3d5c4` |
| 5.R4 | **TAKE**, behind P and PT | `ed1fc06a301fa153d247468e79f94abd5857ad2ad352de6bbb5275af9d27988a` | `425ba985c424` |
| 5B.R4 | **Replaced by 5B.R5, TAKE** | `2515911473736d1a87aae3f851d70e956211a01eb12582943a57b074cea89247` | `f0f3ea4023af` |
| 7.R4 | **TAKE**, behind P and PT | `5dde4c6bc5cc9b154bcbc8330570aba2bf3f04be5dd5487bb775c4782daa0bdb` | `7d8eafbe1369` |
| 8.R4 | **TAKE WITH CHANGES**: the graph again where a question goes on (see the top) | `f6602fd83eadcc4391ed68719fe0580b50236c581cfa01061374ba95683c5b7d` | `bdd4bdb16f1f` |
| 9.R4 | **TAKE**, behind P and PT | `d45a8aa574616e581224cd9f5e2b94e5fa6f7f97251ad4c35ec709caecdc5839` | `c827d6440886` |
| 10.R4 | **TAKE**, behind P and PT | `592fca0871d49eade505f4f70e47c8c26e5ad61a11d27db7bbc48f462502188a` | `04211515bb2b` |
| 11.R4 | **TAKE WITH CHANGES**: the box over the foot's line (see the top) | `cdff90a5f282d2cf0315477c7177b66b7b9938886aad88a7b692a1483e820856` | `2f289c58d1c9` |
| 12.R4 | **TAKE**, behind P and PT | `be5f4b31fcfae50d9c75c2b40f285d70d1cc00dedc659c6edd0dee0e0ec088f3` | `707558cad285` |
| 13.R2 | **TAKE**; a visible change for the owner to decide by itself | `ad3498da5986b0560b56a29d821e7da010c6a3b092e0c4227238abc0dcbdd041` | `be98ef0e1b7b` |
| 4B.ON-12.R4 | **TAKE**, only together with the two EVEN-CHOICE-SHUFFLE patches | `fc2eb0aecf704c89cc7246459d88d0ff0cc19bf0136eb759c5a38c49b239fd2e` | `c532de8c419e` |
| 4C.ON-4B-12.R4 | **TAKE**, behind 4B, with the integrator's yes to `src/app/student/studentWorksheetExport.js` | `8ab02f80d13388cea1e889e0b3192484625ec9611316bd2925ddccea627b362a` | `3db7746b3061` |

- **Full suite on 1 to 13 with P and PT** (tree `be98ef0e1b7b`): 24,273 tests, 24,270 pass, 0 fail, 3 skipped; four shards at exit 0. Lint exit 0. No separate full suite on the trees between.
- **Full suite on 1 to 12 with P, PT, the shuffle pair, 4B and 4C** (tree `3db7746b3061`): 24,290 tests, 24,287 pass, 0 fail, 3 skipped; four shards at exit 0. Lint exit 0. Six faults planted, all red: 7's graph choices and 8's steps now follow the even order too. The shuffle pair itself is another lane's and was not audited here. 13 and 4B were never put in one tree together.
- **On newer `main` `2e9ff54b9927`:** 1 to 4E apply unchanged (tree `82627f833675`), and so do P to 13 behind them (tree `01aa1f262c95`). I ran no tests there. The interval patch, 4D, the shuffle pair, 4B and 4C were not tried on it.
- Four more faults planted in what is new in R4 (9's rounding, 7's arrowheads, 13's lines): all red.
- **Real PDFs of this cut, all 57 lessons in the three exports,** on the tree after 12.R4: 171 files, 3,695 pages, none stopped, none over the sheet's own limit. (**Wrong as first read:** 249 pages meet or cross the foot's line; see the top.) I read 15 pages taken at random, and four single questions earlier.
- Seen on the real student screen for the first re-cut of 7 and 8, not again for R4: choices and cards in the same order. 25 lists that come at a later step of a question were never seen on screen.
- **What round two asked for is done.** The three red tests pass, their files untouched. 9 rounds on the decimal digits: 1.005 gives 1.01, −0.04 gives 0.0. The figures to match and the graph choices have arrowheads.
- **First load: 0 bytes by content at every step,** no file changed. Check and ledger exit 0 at each. P put on `main` alone leaves the built site identical, 784 files. On 4E, where it stands in this stack, it adds 5,997 bytes on disk and none to the first load. (I first wrote here that it left the site the same on 4E. I had not seen that; it was wrong.)
- **For whoever clears P: its list can fall behind the source, and nothing goes red.** The plugin now names the sheet's loads in a list.
  - A new load of a shared module written into `assignmentWorksheetVisuals.js` and not listed: student Home +601 bytes, the budget check still passes, no test red.
  - One of today's names (`staticGraphEnds`) taken off the list: +32 bytes, nothing red.
  - `Workspaces` taken off the list: +737 bytes; the budget check passes, but a test goes red.
  - Advised: a test that reads the imports of the three files and fails on any that is neither listed nor known to be shared today.
  - **The lane has made that test: PT, right behind P** (first cut as 12T, now withdrawn; the trees above count PT in). Two names taken off the list and five ways of writing a new load (plain, for its effect only, re-exported, on demand, over several lines) each turn it red. It reads the three files only, not what they load in turn.
  - With PT before 5, everything from 5 to 13, and 4B and 4C, goes on unchanged. PT does not fail on a listed load that is gone.
- **All 171 exports laid out on the tree after 12.R4:** 3,695 pages, none stopped, none over the foot, no notices. Real pages and one endless page compared again on 29 exports (896 questions, 44 parted): nothing lost or doubled.
- **Paper, screen and key:** all 145 figures to match still agree with the key. From R2 to R4 the student sheets differ in 17 built-in questions: 7 gained arrowheads, and 10 with graphs to choose from are now ordered by the screen's rule, the four looked at with the same names in the same order.

## Round three: the lane's R3 cuts (withdrawn, but 6, 4T, 4E and 4D stand)

The lane re-cut once more. Every R2 file below is withdrawn. All sha256s and trees match its README.

**To audit now, on `main` `e9327740ce0d` with 1, 2, 2B, 3 and 4:**

| Patch | Verdict | sha256 | Tree after |
| --- | --- | --- | --- |
| 6-FIRST-PDF.ON-4 | **TAKE** | `7543fcfa955cdfc043714f198321ebdc016d8eadb222bdd627c4b73edb7c4db4` | `918f1e35da28` |
| 4T-DRAWN-PARTS | **TAKE** | `d7c0523f28e4bed92ec3a526dd2c0afda8cbfb9e34154255717f98c86e069ae6` | `4dda47fca5d6` |
| 4E-INK-IN-EVERY-THEME | **TAKE** | `579e2fe4fea47ba33999834db81a7f91ff3c4280abdb0ece55bd9b8f048309ab` | `8790a1da8016` |
| 4D-INTERVAL-ENDS.R2 (replaces `e9ab59fc…`) | **TAKE**, behind the interval patch | `f629434960037fda1e2e830b5fb4c6e233d5e765df37f184653de1001432ee46` | `8dc68b032d71`, on `INTERVAL-KEEPS-BOTH-ENDS` `b56985893d5c43bf123b2d8369c8b93cef7dfecbeba01506d906805ad3f026f4` |

- **Full suite on 1, 2, 2B, 3, 4, 6, 4T, 4E, the interval patch and 4D** (tree `2ba140695e71`): 24,224 tests, 24,221 pass, 0 fail, 3 skipped; four shards at exit 0. 4D.R2's tree differs in two test files, which were run on it and pass.
- **Patch 4 (corrected: see the look-back, its edits to two tests are weaker) was TAKE when 4D and the interval patch land with it.** They are the change it was waiting for. The interval patch itself is the student-screens lane's; I checked what it does here, not everything it touches.
- **Which interval patch.** 4D was cut on `INTERVAL-KEEPS-BOTH-ENDS` `42d5776b…` (tree `ecf9223ddeed`, as the README says). The student-screens lane has replaced that with `d7e5a7de81ba…`, and then with `b5698589…`, which adds only test cases. **Use the newest:** by its own notes the older draws mended brackets a little heavier than the rest, which can point at one choice. The code I audited, `e9ab59fc…` on `d7e5a7de…`, is the same in 4D.R2 on `b5698589…`; two test files differ.
- **4D:** every half-open interval among the built-in choices prints right, and shows right on the student's screen. Of 890 typeset labels and choices, only the five broken ones changed.
- **4E:** the first questions of one lesson, printed in all three exports, are the same file byte for byte in the light and the dark theme. Before, all three differed; on the student sheet looked at, the title was nearly invisible in dark.
- First load by content 0 for each; check and ledger exit 0. Its own tests and the three existing tests that 5 and 10 turn red all pass here. Four faults planted, all red.

**R3 is withdrawn too;** the lane is making R4 with the findings of round two. What follows was read on R3.

**To read only, until the integrator clears the build plugin:** P, 5 to 12 (R3) and 13 rebuilt in order; trees match. 4B and 4C (R3) not rebuilt.

- **5B: the screen draws exactly as before on every question with a graph.** All 267 built-in questions that carry a graph were mounted on the real question screen, before and after: alike, 204 of them drawing curves. The two files are the same in the R2 and R3 cuts.
- Besides the print code, the whole stack changes two files of a student's screen: `GraphDisplay.jsx` and `OpenSortBoard.jsx`. Both draw the same.
- **What round two found is still in R3,** which was cut before the lane had read it: the three red tests (one from 5, two from 10) and 9's rounding. Those verdicts stand.
- 13, the writing lines, is a visible change for the owner. I read it and ran nothing on it.

## Round two: the R2 cuts (withdrawn; the findings stand)

The lane withdrew its first cuts of 5 to 10. These replace them, rebuilt on `main` `e9327740ce0d` with 1, 2, 2B, 3 and 4. Every sha256 and tree matches the lane's README. The code of all of them, 1 to 11, also applies unchanged on `main` `2e9ff54b9927`; nothing was run there.

| Patch | Verdict | sha256 | Tree after |
| --- | --- | --- | --- |
| WORKSHEET-6-FIRST-PDF.ON-4 | **TAKE** | `7543fcfa955cdfc043714f198321ebdc016d8eadb222bdd627c4b73edb7c4db4` | `918f1e35da28` |
| WORKSHEET-4T-DRAWN-PARTS (a test) | **TAKE** | `d7c0523f28e4bed92ec3a526dd2c0afda8cbfb9e34154255717f98c86e069ae6` | `4dda47fca5d6` |
| WORKSHEET-5-ROOM-TO-DRAW.R2 | **TAKE WITH CHANGES** (first posted as TAKE; corrected), and the integrator's yes to `vite.config.js` | `1bbcf1552c96654548a4ee74af845b4bec9b5f1b68eaa28c1109dfdb079a3f32` | `7663de3a5a97` |
| WORKSHEET-5B-GRAPHS-SAY-ALL.R2 | **TAKE**, behind 5 | `97919bd8e12dd1868e5d162cc3a4f8d31446cf675280b99ba0dce4e8a15b323e` | `9127e6cca8d3` |
| WORKSHEET-7-CARDS.R2 | **TAKE**, behind 5B; a small change advised | `1126f55bcb20dddecd9ae8e9ca946cea5af34e1658e853993547d190765298e2` | `a1ebedd3bed8` |
| WORKSHEET-8-STEPS.R2 | PENDING | `c6767a956740dd8709cf9b42b07d7becfb3ac870466720789a9f42990bdf7d80` | `0a880444ae43` |
| WORKSHEET-9-KEY-WORDS.R2 | **TAKE WITH CHANGES** | `85c7fb5a70aa293c6b3731bef1b66c5d356aa2a0458542caa8018482d543c927` | `7965cfa9f954` |
| WORKSHEET-10-ANY-LESSON.R2 | **TAKE WITH CHANGES** | `c2d5d7071ae45ce05d55bf045d29cd4610020038b2637fa8a2e7af585598b331` | `99a5c718eab9` |
| WORKSHEET-11-THE-PAGE.R2 | PENDING | `6e8b1b44…1449` | `eacacc39280b` |
| WORKSHEET-12-GRAPH-ORDER | PENDING | `224c75ab20108291f69cc4b68d964e9ddf1968102c7bb8205b77b0b626fee104` | `dd68e93ab967` |
| WORKSHEET-4B-SCREEN-ORDER.ON-12 (ON-11 is withdrawn) | PENDING | `2ccce38e13e36d8dc859a67c0fbdb8ee1ec67a800e54d748382b99b12d69390b` | `9903a452a19f` |
| WORKSHEET-4C-ONE-VALUE.ON-4B-12 | PENDING | `46a1c3d24a263c0e14f852782f7a8f7fde2cc2fb5270fb3ca43c50f875b7cf33` | `890c476e3984` |

**First load: 0 bytes by content for every patch, 12, 4B and 4C included,** on sign-in, student Home and teacher Home, no file changed. The check passes and the ledger exits 0 at each. The site on disk grows by 331 KB from 4 to 11.

- **4 is not mended.** Its hash is the same, and "[0, ∞)" still prints as "0, ∞)" on the newest tree. TAKE WITH CHANGES stands. The change can be a small patch on top.
- **5 needs the integrator's word.** It adds one line to `vite.config.js` and a new `scripts/lib/printedOnItsOwn.mjs`. That file is on the integrator's list.
- **5 turns an existing test red:** "every relative load from a file under scripts/ resolves, by Node's own resolver: none is left unread", `tests/platform/operatorToolsOneOpener.test.mjs`. Its reader cannot follow `?printed`. It is the test that knows which scripts can open the live database, so its reader must drop the mark and follow the file, never skip it. Everything behind 5 is red until then. I first posted TAKE, before the full suite had finished.
- **5: the plugin is sound.** 84 modules are copied for print. Six keep anything at module level: four are caches or lists they fill themselves; `answerUtils.mjs` keeps a register only grading uses, and the sheet does not grade; `followThroughNames.mjs` keeps loaded rules the sheet does not ask for. None is state a screen shares.
- **5: the finished answer is gone.** All 7 match questions were printed and looked at. Three show the starting graph alone. Four name a dashed or target graph and show both, as the screen does. I found no question the rule gets wrong.
- **5B: the screen draws the same.** 102 questions with a graph or a plane, before and after on the real question screen: alike, apart from ids the browser makes up.
- **7: the first round's checks hold on the new tree.** 145 of 145 figures agree with the key by what they show, and paper and screen agree on all 91 card questions. **Advised:** its figures, sort cards and graph choices still have no arrowheads, where the screen has them. Seven built-in questions, none about domain, range or rise.
- **10 turns an existing test red:** "the printable student worksheet / teacher copy / answer-key PDF stacks plain-prose fractions before rendering", `tests/platform/noRawSlashFractionOnStudentSurface.test.mjs`. It counts two calls of the typesetter inside `appendRichText`, and 10 moved them into `setFormula`. What it protects still holds. The test must read the new place.
- **10 turns a second one red:** "the worksheet visuals are paper: print-only, sized in px, drawn only by the PDF", `tests/platform/pxToRemCodemod.test.mjs`. It pins the table's `12px`, now worked out from the table's width. It is still px.
- **8: the screen's order holds.** All 112 lists of choices or tiles that the real question screen shows at first stand in the same order on paper. 25 lists come at a later step, and were not seen.
- **9 rounds wrongly in some cases.** It uses `toFixed`: 1.005 "to the nearest hundredth" prints 1.00, not 1.01, and −0.04 to the nearest tenth prints "−0.0". No built-in question is touched. Of the key's 5,479 lines, six change a number, and all six are right.
- **10: nothing is lost at a page break.** Each question's words and pictures were compared on real pages and on one endless page: 29 built-in exports (896 questions, 44 parted) and a made-up lesson of 13 oversized questions as student sheet and teacher copy. Nothing lost; only a parted table's headings repeat. The comparison was seen to fail when a piece was taken away. One choice, answer or solution line taller than a page ends in "This question could not be printed whole", after the part that fits.
- **Faults planted: 11, all red,** among them the one that had stayed green in patch 4.
- **Student sheets:** 1,162 pages in 57 exports, none stopped, none over the foot. The lane's count is now the same.
- **12, 4B.ON-12 and 4C.ON-4B-12:** first load 0 bytes by content, check and ledger exit 0 for each; four faults planted, all red. 12 orders and names the graphs to choose from by the screen's own rule, and 4B's rule for them is the screen's word for word.
- **Full suite on the tree after 11** (R2, tree `eacacc39280b`): 24,263 tests, 24,256 pass, **3 fail**, 4 skipped. The three are the ones named above, one from 5 and two from 10; nothing else. No suite was run on 12, 4B or 4C of R2, which are withdrawn.

## Verdicts, round one

| Patch | Verdict | sha256 | On | Tree after |
| --- | --- | --- | --- | --- |
| WORKSHEET-2B-WHOLE-ANSWERS | **TAKE** | `c347263321c688aea1080e75c47f0cb54247dac1903b96b3450058e92f53f17f` | patches 1, 2 | `5d637b42e351cfe7ccb75c0688748e71d169ad00` |
| WORKSHEET-4-PARTS-AND-CHOICES | **TAKE WITH CHANGES** (first posted as TAKE; corrected) | `ccd65b1557e6a5f6716929d54a66f212e4c7c83809f8d43111faba04e90d9f72` | patches 1, 2, 2B, 3 | `e5b92365d535c83f03139e3f0af56f0682db29d9` |
| WORKSHEET-4B-SCREEN-ORDER | **TAKE** if it lands right after 4; replaced by the ON-11 cut otherwise | `a919f2b45033972b317f2210eb0a3493f109b6fc2afe9cc61990b925b54e741f` | patch 4 with EVEN-CHOICE-SHUFFLE-1 (`740599b1…2f66`) and 2A (`f2f1994a…157c`) | `2c63f39d26595130ef94f4b9ce753606305aded8` |
| WORKSHEET-4C-ONE-VALUE | **TAKE** behind that 4B, with the integrator's word on `src/app/student/studentWorksheetExport.js` | `53523d2019039640ad09985ea91f323bcf7c9d89f4033a0c2327b8845d0a69d9` | 4B | `e2370cc9a78c639794b571dd58b7a269e7e3a9b9` |
| WORKSHEET-5-ROOM-TO-DRAW | **NOT YET** | `ccc2ae5bd778a92b846f02ffcf4f14d2aa66d0bab28cba80adb75ea36059e4d9` | patch 4 | `f5ace87353d6809c44fd6cc1d65e3cb898f71240` |
| WORKSHEET-5B-GRAPHS-SAY-ALL | **TAKE WITH CHANGES** | `9725b95f91e4ed8a22ac0573e6fe9ba9ab3acddfa2c79b42c7f8c4f33d0fae4b` | patch 5 | `a49855898fcf605b368937f67c7904c7029178a4` |
| WORKSHEET-6-FIRST-PDF | **TAKE** | `df0e08aa38c8dca929baf9e55ca276109c60507c0ccc9e6a7b670f3bfa9ac99e` | patch 5B | `14a048aac02128482d46f123f0ec12a3b0f5e572` |
| WORKSHEET-7-CARDS | **NOT YET** | `f917c143835f377ff5af66799b0213ab95a8e483855aa0c74e86606a3736d414` | patch 6 | `07f2de645a1bc2863e74040d9b4d080c34d58409` |

## Why, patch by patch

**2B: TAKE.** Thirteen questions change on the answer key and teacher copy, none on a student sheet. I read all thirteen against their questions: right. On patch 2, 16 things asked for in 10 questions were missing from the key; now none is, apart from graphs, which the key does not draw. Six faults planted, all red. Cosmetic only: `(10, 125/2)` where a teacher would write $62.50.

**4: TAKE WITH CHANGES.** I first posted TAKE. A look at the printed pages changed it.
- **To change: a half-open interval prints wrong.** The choice "[0, ∞)" prints as "0, ∞)", and "(−∞, 1]" as "(−∞, 1])". Seven built-in questions, all on domain and range: `L1_Absolute_Value_Transformations_Bridge_20260828` stored questions 12 and 18, `L2_Day1_Parent_Functions_Key_Attributes` 2, 11 and 12, `L2_Day2_Transformations` 1, `L3_Inverse_Linear_Functions` 2.
- **It is on the student's screen today, on `main`,** seen on the real question screen for the last of these. The patch copies it to paper faithfully. The cause is MathLive's reader of plain-text mathematics, `convertAsciiMathToLatex`, which wants brackets in matching pairs. "[0, 20]" is right. The patch can mend the paper in `appendPrinted`; the screen needs a patch of its own.
- All 1,652 labels, choices and cards the sheet typesets were compared with their source for lost brackets, digits and signs. These intervals are the only ones wrong.

One gap in its tests: take the line that draws the parts out of `assignmentWorksheetPdf.js` and every worksheet test stays green. My prints would show it; the suite would not. Worth a test, not worth holding the patch.

**5: NOT YET.** Two changes needed.
1. **It adds to the first load:** 184 bytes on student Home, by content. `assignmentWorksheetWorkspaces.js` imports `systemsWorkspaceMode.mjs`, which a first-load file also uses, so the bundler splits it into a file of its own.
2. **It prints the answer in place of the graph the question gives.** "Below is the graph of y=−x³. Translate it to make the graph of y=−(x+3)³+2." prints only the dashed target, which is the finished graph, and not y=−x³. The screen draws both. The same with y=|x|. (`L1_Absolute_Value_Transformations_Bridge_20260828`, stored questions 5 and 13.) All 7 "match" questions lose the starting graph. Its own test pins the target alone, so it holds the fault in place.

**5B: TAKE WITH CHANGES.** The ends, names and axis titles are right. **What it leaves out is the arrowheads.** The screen puts them on a graph that goes on past its window; the paper stops the curve at the edge with nothing. That is so in 41 of the 68 graph-reading questions, and 39 of those ask for domain, range or where the graph rises or falls. It is so on `main` too, but now that true ends have dots, a bare end is easier to misread. It sits on patch 5, so it waits for 5.

**6: TAKE.** In a fresh browser, two of three questions tried printed a first PDF that differed from the second on patch 4; with patch 6, the first, second and third are the same file, byte for byte. **It need not wait for 5:** its code and tests go on patch 4 unchanged and pass. Only its ledger records and notes must be cut again.

**7: NOT YET.** What was pressed hardest holds; two things do not.
1. **It adds to the first load:** 517 bytes on student Home, by content. `assignmentWorksheetCards.js` imports `choicePreview.mjs`, which is part of a first-load file today, so it is split out.
2. **It undoes 4B.** Its `partsOf` takes the question alone, so the date and key 4B hands on are dropped, and questions in parts go back to the earlier order. Its 7 graph questions never take the even order at all, though their screen will. On a careful merge with 4B, 5 tests go red, so it is not silent. Handing the second argument on leaves one red, the graph choices.

What holds in 7:
- **Paper, screen and key mean the same figure.** Every card question (91) was opened on the real student question screen and compared with the paper: each curve point by point, each card's words, each option in its place. No disagreement. All 145 figures to match were then checked against the key by what the figure shows, not by its place: none wrong.
- **The sort board draws the same.** All 32 boards, before and after: the page is the same apart from ids the browser makes up and labels MathLive adds late. The same page opened twice differs in the same way. The moved lines are the old lines word for word.
- **No key value is on a student sheet.** All 1,729 were compared with their own key. No axis is fitted to an answer. Tiles stand in number order.
- **For the owner: seven sorts stand in answer order,** on screen today as well as on the new sheet. Cards 1 to 3 are the first group, 4 to 6 the second, with the groups listed in the same order: `opp-cw-1`, `opp-pr-15`, `l2-pr-8`, `fph-cw-10`, `rxh-cw-11`, `reh-cw-10`, `srh-cw-10`. Paper shows it all at a glance. Mending it means mending the screen's order too.

## Worksheets 8, 9 and 10: an early look, not verdicts

They stand on patch 7, which is being cut again, so their hashes will change. Built as pushed on patch 7: trees `b1d984770248`, `4957a759c2bc` and `057eba053ea3`, as the lane's README names them. Switch ledger exit 0 for each. I ran none of their tests and printed nothing from them.

- **Patch 8 fails the first-load check.** By content it adds 946 bytes to student Home and 988 to teacher Home. `scripts/check-first-load-budget.mjs` exits 1: "studentHome … is 9.0 KB over its baseline (allowance 8.0 KB)". 9 and 10 fail with it. By content, 9 adds nothing to student Home and 10 adds 24 bytes; teacher Home +8 and +47.
- **As built, 1 to 10 together add 1,929 bytes to student Home.** `main` has 934 to spare.
- **Patch 8 needs the even choice order too.** It shuffles the choices of steps, relations and the line board without 4B's key, as patch 7 does for its graph choices. The same is true of its `partsOf` line, which drops the second argument.

## First load

By content, file names held still, each patch against the one before. Two builds repeated came out byte for byte the same.

| Patch | Sign-in | Student Home | Teacher Home |
| --- | --- | --- | --- |
| 2, 2B, 3, 4 | 0 | 0 | 0 |
| 5 | +8 | **+184** | +231 |
| 5B | 0 | +1 | −2 |
| 6 | 0 | 0 | 0 |
| 7 | +14 | **+517** | +561 |
| 4B, 4C | 0 | 0 | 0 |

The check passes at every step. As built, `main` is 934 bytes under the failing line on student Home; the whole stack leaves 78.

## What ran

- **Full platform and tools suites on the tree after patch 7** (`07f2de645a1b`): 24,228 tests, 24,223 pass, 0 fail, 5 skipped; four shards at exit 0. No separate full suite on the trees between.
- Lint on that tree: exit 0. Switch ledger against each patch's parent: exit 0 for all.
- **All 171 exports laid out by the product's own code with the site's stylesheet loaded:** 3,555 pages. None stopped, none over the foot, no heading alone at a foot, no notice, no unreadable mathematics.
- **The lane's page counts are low, because the site's stylesheet makes pages longer.** Student sheets in all 57 lessons: 1,032 after patch 4 (the lane says 1,002), 1,124 after 6 (1,070), 1,163 after 7 (1,103).
- 30 faults planted in 2B, 4, 5, 5B, 6, 7, 4B and 4C, 24 red. Of the six that stayed green, one is the gap named under patch 4, and five touch something no built-in question has.
- Browser: the shared rig, proved first; every request that was not local blocked.
- **Not run:** `npm run test:rules`, `npm run build:firebase`, the browser workflows, a real printer, teachers' own lessons.

- **Real PDFs of all 171 exports on the tree after patch 7:** 3,555 pages, made by the product's own renderer. None stopped, none over the foot. I looked at some 45 pages, not every page.
- Real answer keys on patch 2B's tree: 55 of 57. The other two (`T2_L5` and its honors version) stop at a question taller than a page, which patch 3 mends.
- **Full suite on 4B and 4C** (patch 4, the two EVEN-CHOICE-SHUFFLE patches, 4B, 4C; tree `e2370cc9a78c`): 24,225 tests, 24,220 pass, 0 fail, 5 skipped; four shards at exit 0. Five faults planted in them, all red.

## Polish notes

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Teacher > Assignments > Library copies > ⋯ > Print / Answer Key, answer key, 3 Radical Expressions, practice question 2, with patch 9.R9 | The bar of √15a touches √y on the line above: it reads like y over 15a | yes | teacher | `src/platform/resources/assignmentWorksheetPdf.js`, the rows of the answer box | built-in lesson, "Sample Student" |
| Teacher > Assignments > Library copies > ⋯ > Print / Answer Key, answer key, Algebra 2 Honors L3 Rational Exponents, warm-up 2 | Two answers that are fractions stand almost on each other: 1/8 over 1/x⁸ reads as one tower. Tighter still on `main`. 50 questions on 26 keys | yes | teacher | `src/platform/resources/assignmentWorksheetPdf.js`, the rows of the answer box | built-in lesson, "Sample Student" |
| Teacher > Assignments > Library copies > ⋯ > Print / Answer Key, student sheet, T1 L3 classwork 12 and DOL3 Review 2, with the stack | "Build the graph of the relationship" on a page with no plane; the plane is on the page before and nothing says so | no | student, teacher | `src/platform/resources/assignmentWorksheetPdf.js`, `continuedCard` | built-in lesson, "Sample Student" |
| The same, Algebra 2 Honors T2 L3, classwork 1 and 3, live on `main` | Paper says "click or tap it, or Tab to it and press Enter" | yes | student, teacher | lesson wording | built-in lesson, "Sample Student" |
| Teacher > Assignments > Library copies > ⋯ > Print / Answer Key, any export, with patch 11 (page 2 of DOL5 STAAR practice) | The bottom edge of the question's box is drawn across the line above the page foot | yes | student, teacher | `src/platform/resources/assignmentWorksheetPdf.js`, `CONTENT_BOTTOM` and `FOOT_MARGIN`, lines 17 and 19 | built-in lesson, "Sample Student" |
| The same, District DOL1 review, classwork 7, student sheet, with patch 8 | The last three parts, "axis of symmetry" among them, stand on a page of their own with no graph, and the rest of the page is empty | yes | student, teacher | `src/platform/resources/worksheetPageFlow.js`, `carryOver` | built-in lesson, "Sample Student" |
| The same, teacher copy, live on `main` | An empty box to work in under an answer already printed | yes | teacher | `src/platform/resources/assignmentWorksheetPdf.js`, `questionNode` | built-in lesson, "Sample Student" |
| The same, District DOL1 review, student sheet, live on `main` | "Use the graph shown to describe this quadratic function completely", a graph and a box: none of the parts it asks | yes | student, teacher | the worksheet lane's patches 4 and 8 mend it | built-in lesson, "Sample Student" |
| **Student's question screen, live on `main`:** Algebra 2 Honors, Inverse Linear Functions, warm-up 3, and six more domain and range questions | The choice [0, ∞) reads "0, ∞)", and [2, ∞) reads "2, ∞)": the opening bracket is gone | yes | student, teacher, visitor | `src/MathDisplay.jsx`, its `ascii-math` format, through MathLive | built-in lesson, made-up viewer |
| Printed worksheet, "Analyze the exponential parent function f(x)=2ˣ" (graph analysis) | The y-axis runs to 2000, so the curve lies flat on the x-axis and the y-intercept cannot be read. The screen's own window is −2 to 6 | yes | student, teacher | `src/platform/resources/assignmentWorksheetPdfModel.js`, `graphBounds` | built-in lesson, "Sample Student" |
| Printed worksheet, District DOL1 review, warm-up question 4 (with patch 7) | A page with one sentence on it and nothing else. The six graphs are on the next page and the two answer lines on the page after | yes | student, teacher | `src/platform/resources/assignmentWorksheetPdf.js`, `cardsNode`: the cards are one block that cannot part | built-in lesson, "Sample Student" |
| Printed worksheet, District DOL1 review, warm-up question 1 | "Build the mapping for this relation" and no relation | yes | student, teacher | mappings, listed by the lane as not whole yet | built-in lesson |
| Print, a long lesson | A 34-page sheet took 85 seconds here, on a busy machine, with "Building PDF…" and no progress | yes | teacher, student | `src/platform/resources/assignmentWorksheetPdf.js`, one drawing per page | built-in lesson |
| Printed worksheet, some questions in parts | A later part gives an earlier one away: part c asks for the sum of "−2y³ − 16y² + 3y − 9", which is the answer to part a. The screen shows the same words | no | student | lesson content: `L1_Operations_on_Polynomials`, stored question 18 | built-in lesson |
| Printed worksheet, controlled sorts | The cards stand in answer order (the seven named under patch 7). The screen does the same | yes | student, teacher | lesson content, and `src/platform/workflow/sortCardOrder.js` | built-in lessons |
| Printed worksheet, domain and range of a graph | "Domain and range … use the All Real Numbers button where it applies": there is no button on paper | no | student | lesson wording | built-in lesson |
| Answer key, geometric sequences, classwork 1 | Stacked fractions touch the lines above and below | no | teacher | `src/platform/resources/assignmentWorksheetPdf.js`, `appendRichText` | built-in lesson |
| Answer key, District DOL2 review | "Domain: (-∞, ∞)" has a short hyphen and the lines around it a true minus sign | no | teacher | `src/platform/resources/assignmentAnswerKeyLines.js`, `setText` | built-in lesson |
| Answer Key, Your turn (Modeling and Solving Linear Inequalities, classwork 17), "Given" box, with patch 9 | "5x + 2 >= 3x − 10": typed signs, where the question above it has ≥ | yes | student, teacher | `src/platform/resources/assignmentWorksheetPdfModel.js`, `structuredGivenLinesFromResolvedQuestion` | built-in lesson |
| Printed worksheet, Rewriting Square Roots (honors), classwork 2, part (d) | Of four choices, two are typeset with real root signs and two are plain text, "√(ab) = √a · √b" | no | student, teacher | `src/platform/resources/assignmentWorksheetParts.js`, `choiceText` | built-in lesson |
| Answer Key, Solving Systems by Substitution (honors), classwork 18 | "Write the equation in x you get.: 2x + 1 = −x + 7": a full stop and then a colon | no | teacher | `src/platform/resources/answerLineWords.js` | built-in lesson |
