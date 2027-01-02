# Audit seven: verdicts

Independent audit lane for the integrator: the new student view. Audit six keeps everything else; audit nine has the teacher view.
Every number below is this lane's own unless it says otherwise. Product code and tests are never changed here; what is owed is listed for the lane that made the patch.

**22 December.** The student lanes cut their patches again during this audit. The verdicts are for the hashes in this table, on main `53cb8403c`. A later cut needs its difference read.

**Every student view TAKE below SV-0 and TV-1 is on hold** (the integrator, 22 December) until those two are in.

| Patch | sha256 | Verdict |
| --- | --- | --- |
| SV-0 a secure Test takes the frame away | `52fde61b8780` | **TAKE** |
| TV-1 no navigation over a practice test | `6a615e9457ff` | **TAKE**, right after SV-0, with the owner's yes |
| T-1 secure navigation check | `8ae4454d87a8` | **TAKE** (a test only) |
| SV-3-1, 3-2, 3-3, 3-4 Assignments | `3623197e666b`, `196ebec0a674`, `f4905ae2d725`, `3780581b15c4` | **TAKE**, the four together, with 1c |
| SV-4-1, 4-2, 4-2b Home | `615ba8089487`, `d0ad905ecb47`, `13806370ef96` | **TAKE**, after SV-3, with 1c |
| 05-A question frame, on SV-4 | `44420841e744` | **TAKE**, with 05-C, 1c and 05-D |
| 05-C the Up place, on SV-4 | `45e53d65a418` | **TAKE**, with 05-A |
| SV-1c frame, top bar, More, full screen | `0213e3480fe8` on that 05-C (`d1007a094655` on the older one; same result) | **TAKE**, with 05-D |
| 05-D one full screen | `66bbe350fa56` | **TAKE**, together with 05-E |
| SV-2a, 2b, 2c, 2d Grades and Late Passes | `8ee4b5e7bc0c`, `30e81351cde7`, `6278b01a8856`, `57c25ea6fe0c` | **TAKE**, after 1c |
| SV-2b-join-hide | `96080992f76f` (not `7dcd9c134b97`) | **TAKE**, beside 2b |
| SV-2f under a Live Challenge round | `cada5dadb33e` | **TAKE**, after 2d |
| T-2, T-3 (tests only) | `3f7b3f71cfcf`, `86133f85b36a` | **TAKE**, after 2f |
| 05-E, 05-F, 05-G | | With audit eleven; 05-E is in my runs, the verdict is theirs |
| SV-4-3, and the places lane's slice 6 | | With audit eleven |

**Nothing is owed by any lane on the patches above.**

## The whole set together

Order: SV-0, TV-1, T-1, SV-3-1 to 3-4, SV-4-1, 4-2, 4-2b, 05-A, 05-C, 1c, 05-D, 05-E, 2a, 2b, 2c, 2d, the Hide join, 2f, T-2, T-3. On main `3c11bfcef`, tree `83f461913423`.

- **Full platform suite: 22,234 tests, 22,232 pass, 0 fail, 2 skipped.**
- **Browser, switch on: 716 of 716.** Frame 110, Grades 89, Assignments and Home 74, bar text 12, leaving a secure Test 193, the question 238.
- Switch off, the build is identical to main with SV-0 and TV-1. Ledger and lint exit 0.
- **On the newer main, `870b3d781`**, the set applies without a clash and the ledger exits 0. Because #916 there changes Next in a secure Test, I ran both secure Test checks again: leaving a Test 193 of 193, moving inside one 610 of 610. Nothing else was rerun there.
- Not in it: 05-F, 05-G, SV-4-3 and slice 6.

## SV-1c, on main `32a5b9bb4`

Under it: SV-0, TV-1, T-1, SV-3, SV-4, 05-A, 05-C. **Nothing owed.**

- Trees `35261e67ff3b` before it and `9d224385d6fd` after, as stated. Ledger and lint exit 0. Switch off, the build is identical to main with SV-0 and TV-1.
- Full platform suite: 22,183 tests, 22,181 pass, 0 fail, 2 skipped.
- Browser, switch on: frame 100 of 100, leaving a secure Test 193, the question 193, Assignments and Home 70, bar text 12. In one busy run the frame gave 98 of 100, both in "every place opens at its top". That scene alone then passed three times, and the whole file passed again.
- **Four of my planted faults were caught by nothing** until T-2:
  - A phone hides a save problem in the top bar.
  - Log Out forgets the full-screen choice.
  - Log Out leaves the page in full screen.
  - Full screen can be asked for during a secure Test. SV-0 takes the button away then, so this is a second lock.

**Landing slices 3 to 5 on SV-0, TV-1 and T-1.** Plain `git apply` refuses SV-3-2, SV-4-2, 05-A and 05-C there. Only lists clash (`ciAreas.mjs`, the browser-gate workflow, three ledger records). Keep both sides, ours first; that gives `35261e67ff3b`. The frame lane has joined copies in `slice-patches/base-under-1c/`. The ledger's order test is red between SV-3 and 1c.

## 05-A, 05-C and 05-D, cut again

Later the same evening A and C were cut once more, with two ledger records in key order. Nothing else changed, and the tree with 1c is the same (`67efa528a2f0`).

- Trees as stated, to `5860ba17b64d` with 05-D. A and C change one style rule, one browser check and two tests from the cuts I took. With 05-D on top: switch-off build unchanged, ledger and lint 0, 191 related node tests pass, leaving a secure Test 193 of 193, frame 100 of 100.
- **05-D fixes both gaps** (the forgotten full-screen choice, two ways out). Five faults of mine in it are all caught in the browser.
- **Land 05-D with 05-E.** On 05-D alone, in a 683 by 384 window, Log Out in the strip's More starts at the bottom edge and must be scrolled to, so 05-D's own browser check fails (82 pass, 1 fail). The account menu in the top bar still has Log Out. With 05-E it is on the screen and the whole part passes.

## Slices 3, 4 and 5 in landing order

SV-3-1 to 3-4, SV-4-1, 4-2, 4-2b, 05-A, 05-C on main `53cb8403c`, last tree `004cd7c1f6f6`, all as stated.

- Full platform suite: 22,146 tests, 22,144 pass, 0 fail, 2 skipped.
- Switch off, the build is main's, file for file. Ledger and lint exit 0.
- Browser, switch on: the question frame 193 of 193, Assignments and Home 70 of 70.
- Leaving a secure Test, with SV-0 and TV-1 added: 150 checks pass. One run could not start: a practice test on a phone, because without 1c a phone has no way to Tests.

## Leaving a secure Test (SV-0 and TV-1, on main `4d3a1e29f206`)

**The fault is on main today, in both views.** I pressed every place during a practice test, on a laptop and a phone.

| | New view | Today's view |
| --- | --- | --- |
| Main | The rail, the phone's bar and the older navigation all leave the test | The navigation leaves the test |
| With SV-0 | The older navigation still leaves it | The same |
| With SV-0 and TV-1 | Nothing left to press | Nothing left to press |

Each time a student left, nothing was asked, no integrity event was recorded and the test stayed in progress. In today's view this is every student, now. A course Test opened from its card never had the older navigation.

- Both trees match (`5557e42eefdd`, `cffb636a9802`). Ledger and lint exit 0. SV-0's switch-off build is identical to main's. TV-1 changes one built file, five bytes more for a student as written.
- The lane's browser check, at 1366 and 390 wide: 34 checks fail on main; SV-0 passes 156 of 156; with TV-1, 192 of 192. It covers what can be pressed, the Tab order, Back and Forward, a typed address, both kinds of pause, and integrity events counted against today's view.
- My planted faults: the old check put back turns the node test red; TV-1's condition removed turns 8 of 24 browser checks red.
- Full platform suite on the two together: 22,093 tests, 22,091 pass, 0 fail, 2 skipped. Both also apply on the newer main, `32a5b9bb4`, ledger exit 0; nothing else was rerun there.
- TV-1 is seen by today's students, so it needs the owner's yes. The lane says it was given (Q189).

**T-1, the older check of moving inside a secure Test** (`secureExamNavigation.mjs`). Tree `27fb767f80d0` matches. On main it stops early, twice: 562 pass, 2 fail, because this Chromium refuses to resize a full-screen window. With T-1, 610 pass, 0 fail, and every check main passes is still there. The old focus fault put back in the app: 2 red. No platform suite was run for it.

**The check of leaving a secure Test is now part of every student view gate.**
- SV-3 and SV-4 do not mount the frame and add no way out of a Test.
- 1c, 05-A and 05-C change the frame or sit in it. The thirteen-patch stack below, with TV-1, passes 192 of 192. A new cut needs it again.

**SV-3 and SV-4 must land with 1c.** Without it, a phone's Home and Assignments have no way to Tests or Rewards: the older navigation is gone and "More" is not there yet.

## All of them together, on the earlier cuts

Order: SV-3, SV-4, 05-A, 05-C, 1c, 2a, 2b, the Hide join, 2c, 2d. All thirteen patches apply, and every tree matches the one stated (last: `51049540110f`).

**My first joined tree did clash, and the lanes have fixed it.** On the earlier cuts the full suite gave 22,209 tests, 22,189 pass, 18 fail, 2 skipped. None of the 18 came from the teacher patches. Ten were two lanes' different ways to put a new screen in today's place. The new stack has one way.

**On that thirteen-patch stack** (the frame lane's `776ada462`):
- **Switch off:** every built file is main's own except My Rewards, which is 2a's stated move. First load is the same to the byte as written, and compressed with file names held still.
- Ledger, lint and exact build exit 0.
- 467 student-area test files: 4,698 tests, 4,696 pass, 2 fail (`staarShell`, `workViewOpenerCover`). Both come from the older 05-A in the stack and pass on the newest one.
- **Browser, switch on:** frame 70 checks, Grades 87, Assignments and Home 73, all pass. Laptop and phone, light and dark, by keyboard, with the accessibility audit. A grade hidden once is hidden on Home, Assignments and Grades.

## SV-3, Assignments and the assignment page

**Nothing owed.** SV-3-4 answers both findings. The untrue sentence now reads "Questions you have not answered yet count as 0 for now", which is how the grade is figured, and shows only while some are unanswered. Ten faults of mine, all red; five were green before.

**Reads, counted:** Assignments asks for two things today's view does not, the student's own Late Pass uses and the class's Late Pass policy. The lane says so.

## SV-4, Home

**Nothing owed.** SV-4-2b puts the word "estimate" beside the projected TEAMS grade on every size.

- **Reads, counted:** one more than today, the student's own Late Pass uses, after Home has painted.
- **Suggested tests** (green faults; the lane plans them for its next Home patch): a hidden projected grade shown; the Class Points celebration missing on a phone; the Live Challenge invite never drawn.

## 05-A, the question frame

**Nothing owed on 05-A itself.** Its tests now catch Classroom's grade shown while held, or while Classroom hides it.

- **05-D must land with 1c.** Without it, leaving a question forgets a student's full-screen choice, and two ways out show whenever the top bar's file arrives after the question's. I made both happen, and the earlier 05-D fixed both. The lane lists both.
- **The new source for a frame that arrives late:** two faults of mine. The browser check catches both, the platform tests neither.
- **Suggested test:** the lesson handing the frame the wrong Next is caught only in the browser.

## 1c to 2d, the frame, Grades and Late Passes

**Nothing owed.** The recut answers everything I had on the earlier cuts: a held or hidden grade shown in any place I could plant it now fails a test, and 2a no longer touches today's My Rewards.

- Trees as stated, 2a `ffa10c5e0964` to 2d `9becfc4fb82a`, then 2f, T-2 and T-3 to `ef288afe8898`.
- Seven faults of mine that nothing caught (four on 1c, three on Grades) are all red with T-2 and T-3.
- **The first Hide join failed its own browser check on 2b.** It looked for "Show grade" in the button's text, which 2b's phone button splits over two lines. The page was right. Fixed in `96080992f76f`.
- **2f:** Tab no longer reaches the places behind a round, and the account menu opens over it. With its first rule removed, 4 checks fail. The check draws a plain box with the games' own position rule. No one has opened a real Graph the Line round in the new view.
- **Departures from the design** are now on the lane's page, with its questions for the owner. The numbers on a phone are one line, as in the picture.

## Joins on main `5f52032a5c5c` (23 December)

I made both merges again from the pull requests themselves. Git stops exactly where the teacher view lane's page says, both trees match, and no line from either side is lost. When one really lands, make the merge again for that exact main.

| Join | Tree | Verdict |
| --- | --- | --- |
| #901 (`b73bf72a2`) with #923 (`bac61c04a`) | `a2bb28ff85d4` | **TAKE** |
| #926 (`f22aa60c6`) after #901, with the lane's `new-home-roster-fix.diff` (`360481a815bb`) | `1f359cc5e13c` | **TAKE**, with that fix in the same merge |

**Main has moved since: it is now `44403d0d1` (#908, #911, #918, #919 and #927 landed).** #901 (`42522b455`) and #923 (`978199603`) have each merged it in and changed nothing else; I compared their own lines before and after. Git stops at the same files in both joins. So the verdicts hold for the changes, **but the trees above will not be the ones that land.** The real merges need the lane's steps again on that main, and their own full suite and browser journeys. I have run nothing on `44403d0d1`.

### #901 with #923

- Full platform suite: 22,154 tests, 0 failed, 2 skipped.
- Build and lint exit 0. The ledger exits 0 when each pull request is measured as it lands, in either order. It exits 1 if both are measured together against main, so land them one after the other.
- Browser journeys, all pass: `colleagueClassJourneys` (C1 to C12), `classworkNotes`, `planeReplay`, `planeReplayMoving`, `stepAlgebraReplay`, `stepAlgebraReplayMoving`, `radicalReplay`.

### #926 after #901

**Do not take this join without the fix.** Without it (tree `30df46165577`), the new view's Home stops saying that a student is on no class roster, when the student has no class of their own and their period is used by this teacher's class and a colleague's. No roster shows that student.

- **Cause:** #901 makes `classes` mean the teacher's own classes, and the new Home still looked for the shared period in that list.
- **Fix, from the teacher view lane:** Home gets every class as its own input, for that one row only. It cannot go into #926 earlier, because `allClasses` arrives with #901.
- **Seen on the real page:** without the fix the classic view says it and the new Home does not. With it, both do. With no shared period, neither does.
- **The new tests work:** I broke the fix in three ways. The unit test catches the row reading only the teacher's classes, and follow-ups reading every class. Only the browser journey (C11) catches Home not passing the list on.
- **Looked for the same fault elsewhere** in the new view and found none. Follow-ups for a colleague's class do leave Home, but by the classic Action Center's own rule.

**Ran on the fixed tree, all pass**

- Full platform suite: 22,175 tests, 0 failed, 2 skipped. The lane reports the same totals from its own run.
- Build and lint exit 0. The ledger exits 0 against main with #901 in it, which is what #926 will land on.
- Browser journeys: `colleagueClassJourneys` (C1 to C12), `newTeacherViewParityJourneys` (96), `newTeacherViewWidths` (13 widths, 8 places), `plainDistrictWalk` (72 screens), `districtIdJourneys`.

**Not done, for either join:** first-load sizes (the lane and audit nine report them), a real Chromebook, a live account, or all three pull requests together on one tree.

## Content fixes, second reader (23 December)

Patches from `claude/lane-content-fixes` at `d98330be2`. I rebuilt the chain on main `4d3a1e29f206`, from 1-LESSON-MARKING to 13-EMPTY-BOXES, and every tree matches the lane's list.

| Patch | sha256 | Verdict |
| --- | --- | --- |
| 3-WORDING | `e6867112f622` | **TAKE** |
| 4-EXPLANATIONS | `fe6c079eb7ba` | **DO NOT TAKE.** I had written TAKE; that was wrong, see below |
| 2-EXAM | `55da3012f078` | **TAKE, only together with 3-TO-5-EXAM** |
| 3-TO-5-EXAM, cut again | `d12a05502937` | **TAKE**, with 2-EXAM |

The earlier 3-TO-5-EXAM, `cb8cab550dcc`, is void.

**A wrong worked answer I passed.** In 4-EXPLANATIONS, practice question 8 of Absolute Value Transformations Bridge told every student "|−3| = 3 and |6| = 6. The maximum is 6.", though each student has their own numbers. It was wrong in 24 of my 30 draws. Audit two found it. I read one draw of each question, and a sum that is true by itself looks right in one draw. The fault is not on `main`.

- **The replacement:** `PR-3-WORDING-AND-EXPLANATIONS` `be117d605e63` holds patches 3 and 4. Against the earlier cut it changes only those two lines and adds one test. **TAKE.** The lane reports one full run on the tree that holds all eight pull-request files, `3068b8144`: 22,560 tests, 22,558 pass, 0 fail, 2 skipped. I did not repeat that run. I rebuilt all eight on `main` `06dfdc163` with pull request 931, and every tree matches the lane's list.
- **A wider look:** I drew every generated question in the lessons and the question banks, 4,198 versions, and looked for solutions, hints and feedback with numbers that do not change. The old tree showed this fault and the new one does not. I found no other. This covers fixed numbers only, not every way an explanation can be wrong.
- **What the new test cannot see:** it catches this fault when I put it back in the summary line. It reads solutions in the lesson files only, so not hints, feedback or the question banks. A line that mixes a drawn number with a wrong fixed one also gets past it, except in this one question.

- **2-EXAM and 3-TO-5-EXAM:** as separate files they sit on top of 4-EXPLANATIONS, so take them as `PR-5-TEST-PREP` `1e36559679ed`. It makes the same changes line for line in every file but three ledger files, which have records for the new base.

**Full suite.** I ran it on 3-TO-5-EXAM's own tree, `c10508885`: 22,378 tests, 22,376 pass, 0 fail, 2 skipped. The lane ran it on the tree with patches 6 to 13 as well and reports 22,460 tests, 22,458 pass, 0 fail, 2 skipped. I rebuilt that tree and it matches (`426fd3b94`), but I did not repeat that run.

**A second right answer I missed.** In `mm_asvab_mk_A_2D_constant_taken_upside_down`, the option "the two letters should be swapped" gives the right rule. It is on `main` today, and 2-EXAM and 3-TO-5-EXAM leave it there. 12-NUMBERS `805410aeafb7` corrects it. I had read this question and passed it. I then read the other worded wrong options in the question banks that speak of swapping or reversing, and found no other that is true.

**Why 2-EXAM cannot land alone.** By itself it leaves two ASVAB questions, 8.5F and 8.6B, with two right answers. The new 3-TO-5-EXAM corrects both. I missed those second answers on my first reading; the lane's page credits the audits for one, and the lane told me of the other.

**What I had found, now fixed**

| Question | What a student read | Now |
| --- | --- | --- |
| `mm_sat_A_10A_challenge_2_equivalent-sum-parameter_v21` | "(-5x+ 3)+ 5x+ 8)=kx+ 11", a bracket missing | Both brackets are there |
| `mm_asvab_mk_A_12A_a_relation_described_in_words` | "Which distance around is the relation being read?" | "Which is the input here, the locker or the student?" |
| `mm_asvab_mk_A_2D_constant_taken_upside_down` | "x = 7 into the wrong rule gives 7 back", which is false | It says the rule does not give y, true in all 400 draws |
| `mm_asvab_mk_8_6B_thirding_the_radius` | The right choice read as if the right method gave the wrong volume | "The volume is 864π, not 288π" |
| `mm_asvab_mk_7_7_what_the_constant_stands_for` | "there whatever 3 is" | "the same for any number of days" |
| Five Grade 8 questions (8.5A, 8.5B, 8.5C, 8.5G, 8.5H), in 12-NUMBERS `8256130ebdff` | "The first list" and "the second", about shuffled choices | Each names the list, equation or situation itself |

**Checked on the new cuts**

- Every changed line in the question banks, old cut against new. No key changed.
- 16 of the changed questions, 400 draws each: no lost bracket, no "1x", no "+ 0", and no explanation that names the wrong choice.
- The changed platform tests of patches 3 to 13, on the whole chain: 705 pass, 0 fail.
- The two new checks work: I put the lost bracket and "the first list" back, and each turned its own test red.
- **What the new checks still cannot see:** I put the second right answer back in 8.6B and every one of them stayed green. The grader only knows the keyed choice, so a true "wrong" choice still needs a reader.

**First reading, on the earlier cuts:** one draw of each of the 1,005 question versions whose words changed, with figure, choices, key, hints and feedback, and every changed line in the lesson files. Also 2,361 identities with letters and 15,083 number equalities.

**The three old faults I listed are fixed in 12-NUMBERS `805410aeafb7`:** `mm_A2_7A_v2_conjugate-product-minus-real-pure-real`, `mm_gen_7_7_9C_decomposition-choice` and `mm_A_12B_v2_evaluate-negative-input`. I drew every version of these and of the ASVAB question above 400 times, and none of the old faults came up.

**Not done:** the questions on a real screen, or a full reading of patches 5 to 13.

## Former teachers (23 December)

A former teacher keeps access to some of a student's records: confirmed.

## Teacher view: handed to audit nine

What I had found when it moved, on `c77467689`. Later cuts (P8, P9, the new flip) I have not seen.

All trees match on `c874fbe1d87f` (last: `32bf934d5303`; the held flip `716f8f06dae3`). Ledger, lint and first-load check exit 0. The earlier P3 to P5 and flip are void: P3 turned two platform tests red.

**P7, owed.** A lesson that reached only one of a class's two TEAMS sections is shown as "In TEAMS" and leaves "To export" (`lessonsSynced` in `filesModel.js` drops the section). I ran it: true. The other section's students then have no grade in TEAMS and nothing says so. Every linked section with a grade must have the lesson, with a test.

**P2, owed: two tests, because both write to the record.** I made a correction on a past day save under today, and I made "Shorten it" keep the extension. Every platform test stayed green for both. The code is right today. Also suggested: the reason a teacher types is not checked as saved.

**P1, suggested:** a test that "No recent session meets the threshold" is not drawn while the sessions are still being read.

**P4, two departures the page should name:** the plan says one filter and *one count*, and only the Library shows a count; the plan moves internal labels into the assignment's details, and P4 writes them on the card in words. Read on the earlier cut; the new one differs in two callback lines.

**Ran on the earlier cuts:** `newTeacherViewParityJourneys.mjs`, both sizes, light and dark: 34 journeys pass, 3 findings on the first run (the lesson strip over its height limit at 1366, in light and dark; one message measured while fading in). Both passed when run again in light. The strip's cause is not established.

**P6 and P7, faults that stayed green:** P6, the notice after a save is not drawn; the classic view is given the new list. P7, an exported lesson moves to "In TEAMS"; the classic view is given the new group; the classic view loses "Loading your classes' grades". The flip's two faults were red.

X1 (`4cc822a9ca43`): the build is identical, and both my faults were red.

## The student purge: plan and run counted differently

Read at main `0d0883f23`; run in the emulators with made-up students, through the real tool as well as the batch.

**Cause confirmed.** The dry run previews each student alone, so a Live Challenge award job shared by two planned students is "rewritten" for each. In the run they go one after another, and the last one empties the job, which is deleted. The claim in `functions/lib/studentDeletionBatch.js` that the two counts are equal is false for this case.

**The run is right.** A job is deleted only when no award is left. In every mix tried, jobs with an award of a student outside the plan stayed, with that award unchanged.

**`--verify` fails too.** Line 4 compares with the plan's count, reports lost documents, and suggests a missing receipt from another plan. The fix has to reach it.

**One more point** went to the lane and the lead by message.

**Other shared records.** 24 other kinds were seeded with two planned students and one outside. Plan and run agreed on all of them. This does not show that nothing is left behind. The copies under `teamsSyncClasses` (gradebook, report card, mirror) are the only others that can be deleted or rewritten; they differ only if one planned student's row names another.

## The student deletion

The deletion leaves some Live Challenge and sync records behind.

### The fix for the plan: take it, with one test owed

`PURGE-SHARED-RECORDS.patch`, sha256 `d0e19e44da46`, on main `0d0883f23`: tree `fd0f189de171` as stated. It also applies on `dc8f618d2`.

- **Plan equals run** in every mix I tried: two planned and one outside, either order, the whole roster with and without kept records, one alone, an unknown student in the plan, doubled awards, an award with no student, one address on two rows, and forced rows in all three TEAMS copies.
- **The point sent by message** is fixed, and I tested it.
- **The real tool:** plan, run and `--verify` all pass. With a job that has no student list, the plan warns, and line 3 fails.
- **Suites:** deletion 55 of 55, purge 40 of 40, the two changed platform files 67 of 67. The full platform suite was not run by me.
- **Owed, one test:** the run must end with a failure when it deleted a job that held an outsider's award. I removed that stop from `scripts/purge-students.mjs`; the deletion and purge suites and the platform tests that use these files stayed green (one test fell, for a different fault put in at the same time).
- **Suggested, one test:** the warning for a job whose list names a planned student with no award. I removed that half and nothing went red.
- **Line 4 should keep failing** when a run deleted more than its plan. The plan is now right, so a difference is a real one.

It does not touch what the deletion leaves behind.

### The fix for what is left behind: take it

Ninth cut of `PURGE-DELETION-LEFTOVERS.patch` at `cdabf7693058`, sha256 `60a7cf7d0799`, on main `5083a3cd6aac`: tree `2f1f8237f919` as stated, `f9d00e4ac763` with audit four's test file, on which I ran everything below.

- Full platform suite: 22,491 tests, 22,489 passed, 0 failed, 2 skipped. Deletion 75 of 75, purge 55 of 55.
- 50 stops part way, each finished by a second run with nothing left behind, and the plan equal to the run. Run on the eighth cut; no product code differs from the ninth.
- 14 planted faults, six on the seventh cut and eight on the ninth: 12 red. The two that stayed green are tests to add with the speed patch that follows. In both the code does the right thing; I ran each case.

**The cut for today's main: take it.** `PURGE-DELETION-LEFTOVERS-after-926.patch` at `362055e42e89`, sha256 `348d31e63c22`, on main `498674247c56` (after #964, #925 and #926): tree `5a33825bfdab`. The same 48 files and the same added and removed lines as the ninth cut, apart from one switch-ledger record that keeps both sides' rows; nothing it touches under `functions/`, `scripts/` or `tests/integration` was changed by the three merges, so the deletion, purge and stop runs above stand. Full platform suite on this tree: 22,555 tests, 22,553 passed, 0 failed, 2 skipped. Lint 0. Switch ledger 0.

### Counting the shapes of roster ids: safe to run

`ROSTER-ID-SHAPES.patch`, sha256 `52ffa6fd5ff4`, tree `78d9393b0d47`: it makes one read, writes nothing and prints counts and the project name only. Read in full and run on the emulator with made-up people; not run on a real project.

## Test addresses: take it

`0-test-addresses.bundle`, commit `17712424926b`, tree `c0ff45386f5b`, on main `5083a3cd6`. 55 files, tests and two certification scripts, no program code: made-up people get `example.com` addresses. Every hunk checked. Run by me: 433 platform tests, 136 rules tests and 144 integration tests around the changed files, all passed; a changed administrator still turns the tests red. The full platform suite and the browser files were not run by me on it.

## The administrator's address out of the browser: take it

Files 0 and 1, joined to main `60a4f37aa616` (after #965 and #966): tree `e33eb1b3ddb4`. Take it. It shares no file with either pull request.

| Check | Result |
| --- | --- |
| Full platform suite, joined to `53bbd182c092` (tree `5e26faef43ce`) | 22,561 tests, 22,559 pass, 0 fail, 2 skipped |
| On `60a4f37aa616`: the tests this change and #965 touch | 420 pass, 0 fail |
| Lint, switch ledger, on both | 0, 0 |
| Production build on `60a4f37aa616` | 788 files, the address in none |
| My planted faults | 10 of 10 caught, the lock-out one included |

The browser check was on the cut before this one: the way in opens on the server's answer alone, on the sign-in's labels alone, and is absent for an ordinary teacher. I did not repeat it in a browser; tests now hold all three. If another pull request that touches these files merges first, this needs comparing again.

## The student purge, faster: take it

`STUDENT-PURGE-SPEED.patch` at `1c4551cc7`, sha256 `faf206cc9aef`, on main `df50a21a8`: tree `13100cd30555` as stated. The program code is the first cut's, line for line; the second cut adds tests and a longer note.

| Check | Result |
| --- | --- |
| My own comparison with main: 9 made-up students, 2,164 records, seven kinds of run (first cut) | 0 differences in plans, runs, counts, what is left and traces |
| Full platform suite, the same program code (first cut, tree `de76b15092f6`) | 22,901 tests, 22,899 pass, 0 fail, 2 skipped |
| Full platform suite, this cut | 22,904 tests, 22,902 pass, 0 fail, 2 skipped |
| Deletion suite and purge suite, this cut | 77 of 77, 49 of 49 |
| Account merge, outside ids, roster links, this cut | 14, 11 and 20, all passed |
| Lint, switch ledger | 0, 0 |
| The three tests I asked for, each with its fault planted | 3 of 3 red |
| One of audit four's (several private rounds), with its fault planted | red |

The times in the patch's note are an estimate from the emulator, and the note says so. The plan for 200 students is put at 68 minutes. The rehearsal on a scratch copy is the measurement.

## Late answers go with their student: take it

`LATE-ANSWER-MOVES.patch` at `9eb93cbdb`, sha256 `7d2f2210507c`: base tree `1429c922c794` rebuilt from its parts, tree after `d93a0fae5d46`, both as stated.

| Check | Result |
| --- | --- |
| Full platform suite | 23,037 tests, 23,035 pass, 0 fail, 2 skipped |
| Callable boundaries, callable isolation | 151 and 5, all passed |
| Three browser journeys at two sizes, light and dark (the cut before; the page is unchanged since) | 12 of 12 |
| Lint, switch ledger | 0, 0 |

One test and one small change were owed on the cut before; both are in.

## Home says when late answers wait: take it

`HOME-SAYS-LATE-ANSWERS-WAIT.patch` at `621ffc538`, sha256 `7453e1fca5ec`, on `3ba4f7794bd6` (main `df50a21a8` with #928, #954, #988, the faster purge and the late answers above): tree `a41397f0590a` as stated.

| Check | Result |
| --- | --- |
| Full platform suite, the cut before (tree `262bcd486071`; since then 12 lines of one test) | 23,047 tests, 23,045 pass, 0 fail, 2 skipped |
| The changed test file, this cut | 3 of 3; red with the fault it was written for |
| Four browser journeys at two sizes, light and dark, the cut before | 16 of 16 |
| Lint, switch ledger | 0, 0 |

The faster purge for that base, `STUDENT-PURGE-SPEED-after-988.patch`, sha256 `60d19b1ca49c`, tree `e22434cfb1c2`: take it. Its code and tests are the cut above; only ledger files are joined. Deletion 78, account merge 15, outside ids 11, roster links 20, purge 49, all passed.

## The administrator, files 2 and 3: take them, once joined to the newer work

`xadm-2` (`e9231660a0b5`, tree `f8ce17487e41`) and `xadm-3` (`f746bac24379`, tree `966d8097b3f8`), on `main` df50a21a8. No fault as cut. Nobody is shut out and nobody new is let in.

| Check | Result |
| --- | --- |
| Full platform suite, file 3 | 22,906 tests, 22,904 pass, 0 fail, 2 skipped |
| Database suites, file 3 | integration 710, rules 481, boundaries 132, isolation 5, deletion 75, account merge 14, Path release 4, unverified sign-ins 4, export and purge 6: all passed |
| Faults planted in both functions codebases | 18 of 18 caught |
| The pre-production reset, before and after, on the same made-up accounts | the same accounts protected; the removed test line is not a loosening |
| The record made again | the code before gives the same bytes |
| Lint, switch ledger, each file | 0, 0 |

Owed at the next cut: the newer test files move to the made-up administrator, and one test refuses the old name in any server file (written, not yet run by me). The joined cut needs its own read.

## The audit's server-marked check, cut again: the same change

`AUDIT-SERVER-MARKED-ONLY.patch` at `bfb8712b4`, sha256 `4045252e2d64`, against the cut before, `99b1e9ec8a5a`. Outside the switch ledger all 206 added and removed lines are the same, and so are the lines around them. In the ledger one record is joined.

I rebuilt its base step by step: `e27e20318380`, `970b418ca9c1`, `e430e057adf8`, `7227db2fee12`, `fe80a054c4ce`, `c8c7f3daa0b0`. The tree after the patch is `844bb580283b`, as stated. Lint 0, ledger 0, its platform file 4 of 4. The full suite is the lane's run, not mine.

**Corrected, `aebe8d7cb`, sha256 `531187fc7358`, tree `1561596618f3`: use this one.** The lane's full run on the cut above found six ledger rows out of key order. I had missed them: the ledger script does not check the order, and I had not run `switchLedger.test.mjs`. The new cut holds the same 29 rows, now in order, and nothing else differs. The ledger tests and the patch's own pass, 18 of 18. The lane's full run before the sort: 23,254 tests, 23,251 pass, 2 skipped, and that 1 failure.

## Not run

A real Chromebook, a screen reader, a live account. The browser checks used the development build. My faults for 05-A were judged by its own platform tests.

## Polish notes

Raised only; none of these holds a patch.

| Screen | What a person sees | Why it reads unfinished | Who meets it |
| --- | --- | --- | --- |
| The same, sideways order (05-A) | On a browser without the newer focus-order rule, Tab reaches the tools before Submit | The order on screen and by keyboard differ | Keyboard students on older browsers |
| Attendance, any press (P2) | "Student support note recorded. The event was added to the append-only student support history." beside "Attendance correction saved" | Two messages for one press, one in a programmer's words | Teachers |
| Attendance on a laptop (P2) | The messages cover "Reason and earlier marks" on the rows under them | The next thing to press is hidden | Teachers |
| Attendance on a phone (P2) | An empty band under "Reason and earlier marks" in every row | Long list for few students | Teachers |

## 24 December 2026, 13:20 to 14:15 UTC

| Patch | sha256 | Tree | Verdict |
| --- | --- | --- | --- |
| TWO-GUARD-TESTS-BACK (#992) | `243a5f2aaab5` | `8014755c2368` on `8397800f1` | TAKE. Word for word the two tests #988 dropped; 17 of 17; two planted faults red. |
| FT-11, tests only | `d1fb328b64ea` | `2fcb2aa4c0b1` on `970b418ca9c1` | TAKE. 15 of 15 on the emulator; with the check it guards turned off, only the new test fails. |
| JOIN-974-after-961 | `fd638f8fd91a` | `08de44113bd6` on the firm base `62ee00308b54`, after #961 | TAKE. Changed lines outside the ledger are #974's own. Rules 481 of 481 (before #993). The lane's full platform run on the earlier order (`21cb00fd8a00`): 23,258 pass, 0 fail, 2 skipped. Follow the lane's README: `tests/rules/securityRules.test.mjs` is joined by hand. |
| LATE-ANSWERS-ON-RESULTS | `770f174d30e3` | `465e2491bbad` on `e4e4a26f5046` | TAKE. Replaces `11ef2f871f7b`, which owed a row in the district query inventory and two tests; no program line changed. Rules 481 of 481; both faults that got through before are red. On the first cut: callable emulator tests 152 of 152. Full platform suite not run by me; the lane's run on the new end tree is going. |
| Administrator file 2, `fadm-2` | commit `71fcc7583` | `0447c3dce59a` on `08de44113bd6` | TAKE. The version audited before, with the two points owed at the join folded in and nothing else. Same administrator as today, by comparison. The guard test is red when a server file names the old constant. Test names: 3 removed, all rewritten; 7 added. |
| Administrator file 3, `fadm-3` | commit `ef7ca4b09` | `23e9bac374fe` on file 2 | TAKE. Line for line the version audited before. Callable emulator tests on both files 152 of 152; ledger and lint 0. The lane's full run: 23,282 pass, 2 skipped, 1 failure from log files its own run left; that file passes on a clean checkout, checked here too. |
| LATE-ANSWERS-ON-LISTS, first cut | `8e8959e6b774` | `10d8606e6bec` on the firm base | NOT YET. One fault and two tests were owed; all three are done in the second cut. |
| LATE-ANSWERS-ON-LISTS, second cut | `c8732b1ceb62` | `1930e99c9777` on the firm base | NOT YET. One new fault and one test were owed; both are done in the third cut. |
| LATE-ANSWERS-ON-LISTS, third cut | `f3089eb0178f` | `6523f5d8a6ef` on the firm base | TAKE. |
| PRACTICE-WHILE-LATE-ANSWERS-WAIT | `7477af866fc3` | `e7ccc596b76e` on the row above | TAKE. Isolation 5 of 5 on this tree; the sign-in suite passed 152 of 152 on the cut before, which differs by three small changes. |
| LATE-ANSWERS-KEEP-PLACE | `84751ef6960f` | `c53791334af1` on main `beb802c0ca0a` | TAKE. 144 of 144 click cases of my own, on both teacher views, laptop and phone. |
| LATE-ANSWERS-ON-LISTS and PRACTICE-WHILE-LATE-ANSWERS-WAIT, recut for place 7 | `e32cf74fb915`, `3f82ed27308c` | `6d79e16a2858`, `155c9526a419` on `91fc4cd254de` | TAKE both. One ledger record differs from the cuts taken before; an empty late answer is never counted as waiting. |
| Administrator set (#974 with main merged in, then files 2 and 3) | `0e133ef4813c` (bundle) | `00dabb13b18e`, `7a6452c5eb02`, `9e2ee655230e` on main `ec2d0ec5700a` | TAKE each. The joins made by hand are right; files 2 and 3 carry the same lines as the cuts taken before. |
| The two late-answer patches again, place-7-series 3 and 4 | `2568e6061438`, `20de1b3083bc` | `560709f8c425`, `71afa3dc37ac` on `3ddc815015ae` (#1013) | TAKE both, to merge together. One ledger file joined with main's record, nothing lost. |
| Restore and deletion set, 1 to 3 | `61d513ef8b94`, `def17e1e65ea`, `58b3c909aa1d` | end tree `7ecd0cccc873` on main `7205e19b49f0` | 1 and 3: TAKE, the same lines as audit four took. 2: CHANGES, sent to the lane. |
| Restore and deletion set, 2 cut again | `fd9c1af65d05` | end tree `b8dda8d340d6` on main `7205e19b49f0` | TAKE; so all three are TAKE. It cleans recognition lists only, and says so. |
| Scheduled run record, and its index | `076dab41cf24`, `bbda63b8e5da` | trees `4dc78fb17404`, `701593c43b54` on main `7205e19b49f0` | Record: CHANGES, sent to the lane. Index: TAKE. |
| Scheduled run record cut again, and its index | `56a78693f12a`, `bbda63b8e5da` | trees `7a8786d9e988`, `f51ae8862560` on main `7205e19b49f0` | TAKE both. |
| Account forms keep typing | `7e8ff0c71fde` | tree `2c165c407f09` on main `7205e19b49f0` | TAKE. |
| Real-rules journeys in CI | `7598d1838906` | tree `7efb2d0d7d83` on R4 `6e843e9a8228` | CHANGES, sent to the lane. |
| Administration's forms keep typing | `191c4827cefa` | tree `88fd75cd47c5` on main `7205e19b49f0` | TAKE. |
| Real-rules journeys in CI, cut again | `3c5106a197b9` | tree `681c94d18944` on R4 `6e843e9a8228` with the forms patch | TAKE, after the forms patch. |
| Scheduled run record, a list of districts that fails | `f75663d61bc3` | tree `e002fdcc9914` on `26c1c1a7f` | TAKE. |
| Eight test-and-check pull requests as one set (#981, #980, #979, #976, #973, #975, #977, #953) | `slice-patches/ci-set` at `bd3b0ab2a` | tree `037ea98fa34a` on main `7205e19b49f0` | TAKE. Owed before the package scripts load #977's guard: loaded before main's guard, it does not fail the test that tried. For #953, the owner's yes to the Playwright cache and the server log is to be named. |
| The same set, patch 09 (order of the two guards) | `db0f03796e12` | tree `dc96ea62a77b` after 08 | TAKE. It mends the guard fault in the row above. |
| The same set, patch 10 (emulator browser scripts by rule) | `a3127654be04` | tree `7c4ba5cc43bf` after 09; `e40c085483c5` on `54ecf00dc` | TAKE. Its scan for the Admin SDK misses most ways of loading it; the scan is not what protects the scripts, so it does not hold the set. |
| The same set, patch 11 (the switch is read when asked) | `43668f761f38` | tree `a89c5d5085df` after 10; `a50f34838cc9` on `54ecf00dc` | TAKE. It takes out the scan named in the row above. |
| The same set, patch 12 (the Work View matrix waits for the step) | `5e0fc46ff826` | tree `e6153852a53b` on main `7205e19b49f0`; `753b996ec67b` after 11 | TAKE. Closing Work View mid-step loses and gains nothing. Found beside it on main: leaving the question within 0.6 s of keeping a step saves the step but not the device's draft, so the board comes back one step behind. |
| The same set, patch 13 (the secure Test's driver reads settled pages) | `0a2e63bd9718` | tree `6f05dfb5db8b` on main after 12 | TAKE. The wording of the Back notice is not compared between the views, before or after; one line would add it. |
| The same set, patch 14 (a step never committed is named) | `3ec653b1ab4b` | tree `e62d38a52a00` on main after 12 and 13; `f1d5f922407a` after 01 to 13 | TAKE. |
| The same set, patch 15 (the Back notice's words compared) | `e0afbf760ca4` | tree `d07db177f440` on main after 12 to 14; `9ff64e9b6d70` after 01 to 14 | TAKE. It adds the comparison named in patch 13's row. |
| A step kept as the student leaves (polish fixes lane) | `c674d882aba7` | tree `2d7a5e851132` on `54ecf00dcbd1` | TAKE. Read by the whole App: left at 0 to 900 ms, by Next, Previous and Back, with step algebra on both sides and with a pair cancelled on its own: one save, for its own question, and the draft equals the one a student who stays gets. Four planted faults, each found by its browser journey and its unit test. ONE JOIN NOTE: patch 12 of the set above pins this timer as `window.setTimeout`; with both in, `workViewMatrixFindings.test.mjs` is red until that pin says `settleStep`. With it so, that file and the Work View matrix pass. |
| CI set, patch 17 (the log-out check waits for full screen to end) | `4e7128cff6e2` | tree `a33d984725ab` on main `7205e19b49f0` | TAKE. Red on main in the headless shell, green with it, red again when the product no longer ends full screen. Full screen ended after logging out in every case tried: from a question at 1, 6 and 20 times slower, from Home, and with the choice remembered. |
| CI set, patch 18 (platform tests' limit, 25 minutes to 40) | `c88bc737186c` | tree `f701f37f9ca2` on main `7205e19b49f0` | THE NUMBER IS RIGHT, THE REASON IS NOT: words to mend before the owner is asked. Nothing hung. But the third part was not on a slow runner: on that tree the split by file order puts the slowest files in it (about 44 minutes of test time against 20 to 24 in each other part), and its re-run on another runner was slow too (22.8). |
| CI set, patch 18, recut | `df4b194948d7` | tree `07e3590e08f7` on main `7205e19b49f0` | TAKE. It replaces the cut above. Only the words changed, and the test now counts from 25.2 minutes; the reason given is now the right one. A workflow change: the owner's yes is still needed. |
| node-forge 1.4.4 to 1.5.0, two lockfiles (CI repair lane) | `a56de4a44ed2` | tree `6f73715fd972` on main `5196b9014aee` | TAKE. The advisory check is red on main and green with it; the packages from the registry match the checksums written. 30 made-up keys read the same as before. One sentence on the lane's page to mend: operator scripts run with a key file also read it through node-forge (reading only, not the affected part). |
| The two joined: node-forge, then CI set patch 18 | `a56de4a44ed2`, `df4b194948d7` | tree `8d3d2cf1237d` on main `9c66336b559e` | Both TAKEs stand on this base. The part of the platform tests that is then the heaviest (the third) holds less test time than the one that was cancelled. |
| Two middle school keys held by a test (polish fixes lane) | `7ff01b714d22` | tree `e797a88e8ed6` on main `9c66336b559e` | TAKE. Both keys on main are right, and each old record turns its test red. One tightening advised: both tests can pass with a wrong key after a later rewording of the prompt, until the prompt's sentence is matched whole (tried: every such plant is then red). |
| The same test, recut | `932b94e29889` | tree `156cf75ef96d` on main `9c66336b559e` | TAKE. It replaces the cut above and takes the tightening; every plant is red. |
| The switch ledger's record for node-forge 1.5.0 (CI repair lane) | `ec9594385d6b` | tree `7df50e3edc6e` on `d0691f3778bc` (pull request 1033) | TAKE. The ledger is red without it (one hunk with no box) and green with it. My two rows on node-forge above did not run the ledger, so they did not say this. |
| Two ASVAB questions marked right (polish fixes lane, 01) | `d7a90ceef220` | tree `9f3682cb7f4d` on `d0691f3778bc` | TAKE. 4,000 draws of each question, no wrong mark. Tests red without it. |
| 57 ASVAB tables served (polish fixes lane, 02) | `d7a90ceef220` | tree `fcfe88073b12` on 01 | CHANGE. Only the table's shape and the version move, and the marked answers stay the same. But nine of the tables only list the choices, with the right one always in the first row. Those nine should go without the table. Sent to the lane with the names. |
| 57 ASVAB tables served, recut (polish fixes lane, 02) | `29a14a1bf4d7` | tree `21d136fd2416` on 01; `016765cae1a3` on `f65ef8a4c561` | TAKE. Three tables are gone. In the twelve questions whose table lists the choices, each row is now right three times. Open, not holding it: within one question the right row stays the same, so a student who meets it again could remember it. |
| ASVAB 7.10C and A.3F (polish fixes lane, 03) | `95507383bc0c` | tree `1dc3a2343e14` on main `98d633ee78cd` + 01 + 02 | TAKE. 3,000 draws of each, one right choice each time, the crossing in all three gaps. One test rule got weaker; the mend is asked for in 04. |
| Grade 6 6.4B and Grade 7 7.11B tables (polish fixes lane, 04) | `95507383bc0c` | tree `ffd465041ff5` on 03 | CHANGE, tests only. The questions are right, and each row is right equally often. But `choiceBoxKeysAreOptions` turns red: it counts 88 choice boxes in Grade 6 and there are now 89. |
| Grade 6 6.4B and Grade 7 7.11B tables, recut (polish fixes lane, 04) | `ff820fb7800e` | tree `6a017329c389` on 03 | TAKE. Only the two test files moved. 3,308 nearby tests, 0 fail, and the weaker rule is mended. |
| A failed set-up counted against a class code does not stop a district's export (after-release lane) | `5e8730b0c` | tree `161744ee3268` on `4be36a3b6` | TAKE. On the emulator: without it the export is incomplete and the deletion is refused; with it both finish, and only the district's own counts go. A count whose code is gone is left, which is right. |
| AUDIT-SERVER-MARKED-ONLY and REPLACEMENT-ASKS-THE-SECTION on the launch line (blank-submit lane, 1 and 2) | `1d6212476` | trees `f21a92438414`, `33c8bcc5c3fc` on `7e54fc738` | TAKE both. Outside the ledger every added and removed line is the audited cut's. |
| A live content upgrade and Repair from Library refuse a question MathMaster cannot mark in a DOL or a Quiz (blank-submit lane, 3) | `1d6212476` | tree `891e281e6882` on 2 | TAKE. 17 emulator tests pass; seven planted faults are all caught. Its three choices are right. |
| A roster row: two fields only the server may set (rules lane) | `8909fbc72` | tree `add22b0e602a` on `b094128cc` plus 1b | TAKE. |
| The blank-submit lane's six on the launch line's list (1 to 3 again, 4 Teacher Review's repair, 5 Test sections, 6 one ledger record) | `81fbe0a9a` | end tree `1030053a3fef` on `cf29e8ada983` | TAKE all six, in order and together. 25 emulator tests pass. Teacher Review's screen passes a correction the server refuses in two cases, and the server is right in both. |
| The blank-submit lane's four, new rule: one already there may be changed (replaces the six above) | `adff465d0` | end tree `58ca97bc4110` on `e8cce7e568fe` | TAKE all four, in order. 38 emulator tests pass; ten planted faults are all caught. A reworded question can lose its only equation: the upgrade's preview passes it, the save refuses it, nothing is written. |
| Records lane, pilot patch 1: minutes on My Math Path are recorded | `25c9596aa` | `679052a1d7f0` on `23f5bdcca7c9` | RECUT, words only. The code change is right: the time caps hold, grades are the same with the switch on and off, and the 54 Path journeys pass. Two things to mend. `switchLedger.test.mjs` is red, because the switch page still says off. And the two new fields are also stored on `pathSubmissions`, inside the stored reply, which the data map does not say. |
| Records lane, pilot patch 1, recut | `d0b9fc77a` | `e1cf49027e81` on `23f5bdcca7c9` | TAKE. Only words changed since the first cut, and both faults are mended. 333 near tests pass. |
| Records lane, pilot patch 2: a pilot's record, its weeks and the report | `e3747470d` | `6ebeadf93e14` on `23f5bdcca7c9` | TAKE. Deleting a student takes their id out of every pilot's record after the mark is written. If that step fails, the deletion stops, and running it again finishes. The report's 32 emulator tests and the deletion's 83 pass. |
| Records lane, pilot patch 3: the start check and the end check | `e3747470d` | `d67a87ced617` on `6ebeadf93e14` | RECUT. No score reaches a gradebook or a send, and a Test's rules are the same with the switch off. To mend: the start check waits for the classes' end check, not for each student's own; one guard test is red; one heading changed for every Test; and a copied check made a Test again has no Review. The second cut (`cddba040b`, tree `16733e9b4d1f`) changes one test only, so this stands. |
| Records lane, pilot patch 4: which days a student opened MathMaster | `cddba040b` | `171bc2df6f8c` on `23f5bdcca7c9` | RECUT, small. Off, it writes nothing; a student being deleted is not written back; and a failed write costs the student nothing. To mend: a district's export file writes when each record was made, so it would show the time of the day's first opening, and the page says it does not; and one emulator test of the capture switches is red. |
| Records lane, pilot patch 5: growth between the two checks, in the report | `cbc5d867d` | `b1ccdaa049d5` on `16733e9b4d1f` | RECUT. A teacher never gets the no-names growth, and an end check counts only where the server's record lists it. To mend: the averages print as whole percents, so two printed groups that differ by one student give that student's scores closely; and a class whose start check was archived is left out for good without a word. |
| Blank-submit lane, when the platform pauses a Test (01, 02, 03) | `ed2ac4e7b` | `6eacd0e613c6` on `23f5bdcca7c9` | 01 RECUT, 02 TAKE, 03 RECUT, small. A paused Test keeps its time, extended and added time included, and is not turned in while it waits. To mend in 01: a Test that is paused and let back in while the release is going out can keep a stopped clock. The mend in 03 went to the lane by message. The launch-list copies were compared with these, not run. |
| Records lane, pilot patch 3, third cut: the start check and the end check | `0653dc16d` | `2af7fe4f16aa` on `6ebeadf93e14` | TAKE. All four mends are in: a student sees nothing of their start check, on the card, in the review or by a release, until their own end check is turned in or the teacher has opened it for them by name. One suggestion went to the lane, about when that opening is offered. |
| Records lane, pilot patch 5, second cut: growth | `0653dc16d` | `85ff5af45e58` on `2af7fe4f16aa` | RECUT. The two mends of the first cut are still open. New: a start check opened for one student stops the count waiting for any other class that shares it. |
| Records lane, pilot patch 6: the tool for the switches that keep every answer | `0653dc16d` | `8675e9f50288` on `23f5bdcca7c9` | TAKE. It reads by default, changes one switch at a time, and leaves what the server's own function leaves. |
| Blank-submit lane, when the platform pauses a Test (01, 02, 03), second cut | `2127477ad` | `4df734c5ff94` on `23f5bdcca7c9` | TAKE, all three. The mends of the first cut are in, each with a test. The copies for the launch list hold the same change; they were compared, not run. |
| Records lane, pilot patch 4, second cut: which days a student opened MathMaster | `20d43aaa1` | `3241a0730666` on `23f5bdcca7c9` | TAKE. Both mends are in: a district's export carries no time of day. New: each school year's days are deleted on 31 July. |
| Records lane, pilot patch 3, fourth cut: the start check and the end check | `20d43aaa1` | `a161a901aaf1` on `6ebeadf93e14` | TAKE. The confirm names an end check already made, and the missing test is there. |
| Records lane, pilot patch 5, third cut: growth | `20d43aaa1` | `f3aa234fd4fd` on `a161a901aaf1` | TAKE. All three mends are in. |
| Records lane, pilot patch 7: the Monday command | `20d43aaa1` | `0fa4a3871beb` on `f3aa234fd4fd` | RECUT, small. The run that stores the pilot's last week can also count its growth, once and for good, when the dry run said growth would wait. |
| Records lane, pilot patch 7, second cut: the Monday command | `7834ee362` | `7ee99bdaccfb` on `f3aa234fd4fd` | TAKE. Growth is never counted in the run that stores the last week, so the dry run always says it first. |
| Records lane, pilot patch 8: the command that starts a pilot | `7834ee362` | `90bd3c8fd953` on `7ee99bdaccfb` | TAKE. It writes only what its dry run said, once. |
| Records lane, the eight pilot patches in their order | `7834ee362` | `1f1dd4aa2def` on `4c57c407a3e5` | MATCHES. Each is the same change as in its own folder; only the data map differs, in the seventh. |
| Records lane, pilot patch 5, fourth cut, with 7 and 8 on it | `73fd0293e` | `6bbb26eeff1d`, `a5fca319ec2d`, `9eb58c6e5d1b` | TAKE. One lookup of a class's students now asks the shared way; it reads the same students. 7 and 8 are unchanged. |
| Records lane, the eight pilot patches as two releases | `73fd0293e` | `c12a184ed502` on `666581f983f9` | MATCHES. Each is the same change as in its own folder; only the data map differs, in the fourth. |
| Records lane, pilot patch 9: the pilot report on for today's district | `73fd0293e` | `fc2a79fac0e6` on `c12a184ed502` | TAKE as code. It waits for the owner's yes. No test that held the switch off lost what it held. |
| Records lane, pilot patch 10: only a pilot's teachers make or give a check | `14e8bc05f` | `56094417bfb8` on `c12a184ed502` | TAKE. The box, making one and giving one each ask, and the server refuses everyone else. Replaced by the next cut. |
| Records lane, pilot patch 9, second cut: the pilot report on for today's district | `14e8bc05f` | `ab30252eb5b6` on `56094417bfb8` | TAKE as code. The same one line. Replaced by the next cut. |
| Records lane, pilot patch 10, second cut: only a pilot's classes can have a check | `626a59a0f` | `a54df087b340` on `c12a184ed502` | TAKE, one note. The box, making, giving and adding each ask about the classes. |
| Records lane, pilot patch 9, third cut: the pilot report on for today's district | `626a59a0f` | `b39e96ff1023` on `a54df087b340` | TAKE as code. The same one line. It waits for the owner's yes. |
| Records lane, pilot patch 10 with one test line mended, and patch 9 on it | `35c06fce9` | `99a54e97913b` on `c12a184ed502`; `754d05d269ab` on it | TAKE, both. The program is the same as in the row above; patch 9 still waits for the owner's yes. |
| After-release lane, main-1: browser scripts stay on this machine (tests only) | `669f8752f` | `9ae3e8efea6f` on `06614a7ee2e2` | TAKE, with two small tightenings offered. No check tests less than it did, in the ones run beside main. |
| After-release lane, main-1b: the ways round that guard closed (tests only) | `b3206e7c0` | `f70651034d34` on `9ae3e8efea6f` | TAKE, one character offered. |
| After-release lane, main-1c: one spelling more in that guard (tests only) | `6f7d3ccfd` | `27247dff8d4e` on `f70651034d34` | TAKE. |
| Records lane, the switch-on set: 0001 to 0011, with 0012 for after the keypad set | `7b73f2e01b` | nine: `5d1d63690d27`, eleven: `caa8338bd4b3` on `39c9edb0c258` | **TAKE**, 0001 to 0011, **0009 only together with its mend 0011b** (`6571a0980913`): tree `35e1a291921c`, ledger and lint clean. Without 0011b, 0009 turns two of CI's browser checks red, so the two go on together or not at all; the set without both is `fe7395de72a0`. With 0011b: the student-replays job passes whole, the still example's two checks with as many checks passed as on main (169 and 905); the moving example's own checks cover the same things, and three planted faults were caught; a crossed-out term ends at 5.00:1 in the light theme and 7.36:1 in the dark. CI's accessibility and theme jobs, run here on the set: every check of the app passes but the Math Tools Lab's two contrast checks, and those and the forced-colours self-test fail the same way on main in this container, while CI passes them on main. Nine sets with one of 0001 to 0009 left out also go on, ledger clean. 4,067 platform tests near the switches, 0 fail; emulator: blank answers, harder right, 30 jobs tests, 5 isolation tests; six browser journeys, 0 findings; 17 of 17 planted faults caught. For the release: check that the 14-day deletion rule is ACTIVE before the functions go out, because the release command puts the index file out only if it changed since the live build. |
| Records lane, look-alike characters (Q916), third cut, 0001 to 0004, not for 4 January | `58559452725b`, `35d34a33dabd`, `a15bc0330074`, `54aa03243726` | `1520cdebaf27` as cut; `0493a0766440` once 0003 is recut without two scratch files (`511f07ffb353` on `39c9edb0c258` alone) | **TAKE**, all four, once `zz-diff.mjs` and `zz-one.mjs` are out of 0003 and the tree is the one named here. Both faults that held the earlier cuts are mended: no wrong answer typed with look-alike characters is marked right, nothing right today turns wrong, and the division sign is not folded. Switch off, 48,000 verdicts, none changed. Six of six planted faults caught. The lane's whole-suite result on this cut is still to come. Functions and website go out together. |
| Records lane, an unworked division as an answer (Q928), third cut, one patch, not for 4 January | `cc8f2232d516` (sha256) | `1c119c647349` on `261cd45ad920` (main `f53ee8e72f1d`) | **TAKE**, released while no test is open. The first cut (`eba46c2091ae`) was held: the new `divisionKey` was lost when a stored question was sent again, so in two grade 7 question families a box held back an answer written like its key, which the grader takes. Now all 25 boxes of the banks that have it keep it, and 0 of 257 such draws are held, in My Math Path or in a test; questions already open at release are covered too. The rule is right: 26,136 answers before and after, only number boxes change, no grader newly disagrees with another, and every newly refused answer is said on the screen. Ledger and lint clean; nearby tests 3,231 pass; every planted fault caught, the one missed on the first cut included. Browser check and whole suite not run here: the lane's browser check was on the first cut, and its whole suite had one red on the second cut: an older test typed a whole-number slope as rise/run. The third cut changes that one test and nothing else (14 of 14 here). |

An answer that a grader never finishes: mend audited, TAKE, sum c5ec1b42c8bf3ff7a3fc7ec37fcfc1b7210c9d2e9525fde29b1e83e7b8b67c7b.

**Tests lost in #988** (`45f9341d7` to `8397800f1`, everything under `tests/`): the two above, and one check left without a test,
now FT-11. I had approved the patch that dropped them. Every other test or assertion removed there has an equal or stronger one in its place.
From here on, each patch read gets a count of the test names it removes.

**Corrected:** I first gave the tree `2f840d1cf8cc` for the #974 join. It is wrong: it loses #974's change to one test file.
