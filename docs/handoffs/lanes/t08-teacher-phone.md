# Track 8: a phone's own layout for the teacher's pages

**Lane A is READY, switched off, 30 December, 21:01 UTC: five pieces in `slice-patches/t08-teacher-phone/on-the-line-afc3f8d44/`, end tree `da09958ff70c`. Turning it on waits for the owner (PH1 to PH6). Older sections below say what stood when they were written.**

Branch `claude/lane-t08-teacher-phone`. **Base: `ad2e1ba374aa` (tree `e0e6a530627c`), the tip of `claude/lane-after-release-set` when this lane started, 30 December 2026.** Patches: `slice-patches/t08-teacher-phone/`.


## 2 January 2027: what is in hand

- **FS3, MathMaster from a phone's Home Screen,** switch `HOME_SCREEN_APP`, off: `slice-patches/t08-home-screen/`, `fec050a81be4`, tree `a709300a41d6` to `5e71d270c3f8`; its CI steps apart, `5028df83c750`. NOT READY: audit and whole suites owed.
- **The five on Monday's end tree:** `slice-patches/t08-teacher-phone/on-monday-a709300a41d6/`, end `a95d77f4fdf6`. NOT READY: a read of what differs, and the whole suites.
- **Owner question FS3a:** "Opened from an iPhone's Home Screen, MathMaster has no reload button. May the account menu have 'Reload' there?" Recommended: yes, as a small piece after the trial on a real iPhone. Not built; on a recommendation, not yet the owner's.

## Step 1: the walk

Sealed rig `8590bdb9345e`, ended "proved". Made-up school only, Chromium imitating a phone (touch, phone width), light theme. A real phone, Safari, dark theme and large text were not looked at.

- **Every tab, all classes, at 390 by 844 and 360 by 740:** 32 in the new view, 23 in the usual view, each size. Pictures: `new-view-a`, `new-view-b`, `new-view-360`, `usual-view`, `usual-view-360`.
- **One class chosen, or a thing opened:** pictures `new-view-opened-a` to `-d`, most at 390, seventeen at 360.
- **Not reached, so not ranked:** the question editor (the made-up lessons have no course and the app refuses); the five TEAMS tabs with a linked class; an exam or Live Challenge in progress; Attendance's reason box and the Points box with a keyboard up.
- **The keyboard** was stood in for by a shorter window (508 of 844), in two places: Conduct's Find and Contact's notes. Neither box was covered. The bars at the top and foot took 178 of the 508 pixels. A real keyboard is still to be tried.
- No page of either view scrolls sideways as a whole. Tables slide inside their own boxes.

### The new view, worst first (390 by 844)

| # | Page | What a thumb cannot do | Measured |
| --- | --- | --- | --- |
| 1 | Gradebook, one lesson's scores | See a student's Warm-Up, Classwork, Practice and DOL together, or reach "Details", where grades are acted on, without sliding | 366 of 823 px shown; 7 of 9 columns off, "Details" the last. The table starts most of a screen down |
| 2 | Library, "Assign to class" | See the form as one thing. It opens inside the lesson's card far down Assignments, under a message, with classes and "Save Dates" below the screen | page moved 3,834 px down; the classes and "Save Dates" are off the screen |
| 3 | Class grid | Compare or find a lesson; nothing says the grid slides | 364 of 4,470 px shown; about 2 of 36 lessons |
| 4 | Schedule | Set a bell's Start or End, or a course level, without sliding | bell times 328 of 560 px, both time boxes off; courses 328 of 640 |
| 5 | Students | See Mastery, Supports or Math Path, or press "Open", without sliding (the name opens the student too) | 364 of 640 px; 17 screens for 169 students |
| 6 | Mastery: Item Analysis and Student Matrix | Read a question beside its numbers | Item Analysis 326 of 1,080 px, 9 columns off |
| 7 | Files (CSV) | Find one lesson; tick boxes are small | 52.6 screens with all classes, 10.1 with one; 209 controls under 32 px |
| 8 | Live room | See the class: the lesson controls come first | 11.7 screens |
| 9 | Tests, the live proctor table | Reach the proctor's actions | 366 of 760 px; that column is off (the table was empty) |
| 10 | Class page, Readiness, Accounts | Get to one student quickly | 10.5, 24.9 and 43.3 screens |
| 11 | Lesson review | Start reading: a message covers the steps at the top | 7.1 screens; Back and Next stay in reach |
| 12 | Weekly Path | See a student's grade and engagement without sliding | 332 of 640 px |
| 13 | Conduct, Attendance | Nothing is out of reach; they are long | 6.1 and 6.6 screens |

The rest (Home, To review, Differences to TEAMS gradebook unlinked, Contact, Failure notices, Points & passes, Library's list, Pacing, Class settings, Google Classroom, Math Tools, Path Simulator, Demo) has nothing out of reach in what was seen. Everywhere, most buttons are 32 to 43 px high; 44 is the usual size for a thumb.

### The usual view

- The heading and class box take the first 303 px of every page, and the menu shows under 3 of its 23 names and stays at its start when a later one is chosen.
- Action Center: 35.1 screens; its button column is off the edge (274 of 640 px).
- Grades: 320 of 797 px, "Details" off. Students, Schedule and Secure Exams: as in the new view, a little narrower.
- Home: 11.9 screens, against 2.9 in the new view.

## The three worst: designs

Picture: `t08-teacher-phone/three-worst-today-and-proposed.jpg` (today, then drawn; the drawn numbers are invented).

1. **Gradebook.** Each student is one line: name, overall grade, the four part scores beneath. The whole line opens the student's details. The counts become three buttons that filter. ID, activity and condition move to the details.
2. **Assign to class.** A page of its own: classes, due, late, DOL day, with Cancel and Save always at the foot. The same boxes and the same save.
3. **Class grid.** One lesson at a time, students down, arrows to the lesson before and after, and a list to jump. A press opens the same work as today.

## Overlaps

| With | What | So |
| --- | --- | --- |
| Visitor walk of the new view, W7 | shades a table's edge; makes the bell times fit | #4's bell times are that patch's. This lane starts from it if the owner says yes |
| The same, W9, W11, W12 | the message after "Assign to class"; Mastery's part and the math tool brought on screen | not redone here |
| Row 167 | the usual view's Action Center as cards on a phone (`c74ca7383ddc`, the owner's yes, Q347, held); the bell schedule | not redone here |
| Teacher view lane, P5 and T1 | the bottom bar, 32 px controls, tablet widths | kept as the start |
| Track 9 | full screen and a desktop view on a phone | **the one mark agreed is the page's width.** Desktop view makes the page report a laptop's width. Every rule here is under `@media (max-width: 600px)`, never by the device's name or by touch, so this layout goes away by itself. Track 9's control is one row in the teacher's account menu |

## Proposed split

- **A (this lane):** the switch, the shared list-row and full-page form, Gradebook, Class grid, Students, Mastery, Tests.
- **B:** making and giving work: Assign to class, Assignments, Library, Lesson review, question editor, Weekly Path, Pacing.
- **C:** the live day and the rest: Live room, Class page, Attendance, Conduct, Live Challenge, TEAMS, Files, Families, Setup.

B and C start once A's switch and shared parts are pushed.

## Owner questions, sent to the lanes lead

**30 December, 22:50 UTC:** PH3 and PH7 to PH12 (lane B's pages) have the owner's yes, to the direction and for a phone's width only (`docs/handoffs/priority-list.md` on `claude/district-platform-phase2`). PH1, PH2, PH4, PH4a, PH5 and PH6 were sent again in plain words and are open. PH4a: the Class grid's new words, "Lesson 2 of 37", "Open this lesson", and "Newer lesson" and "Older lesson" read aloud.

- **PH1** Phone layout for the new teacher view only, the usual view left as it is? Recommended: yes.
- **PH2** Gradebook on a phone as one line a student, as drawn? Recommended: yes.
- **PH3** "Assign to class" on a phone as a page of its own, as drawn? Recommended: yes.
- **PH6** Item Analysis and the proctor's list on a phone as blocks, as in `pictures/mastery-tests.jpg`? Recommended: yes.
- **PH5** Students on a phone as one block a student, as in `pictures/students-before-after.jpg`? Recommended: yes.
- **PH4** Class grid on a phone as one lesson at a time, as drawn? Recommended: yes.

## Piece 1: the switch and the Gradebook, third cut, NOT READY (audit, whole suite and one browser job owed)

`slice-patches/t08-teacher-phone/01-SWITCH-AND-GRADEBOOK.patch`, sha256 `c190adb215a4afb8095168b4ba6c07d59c4797e60fd8bd5202347c88b840bde4`, tree `b10e609fbc70` from `e0e6a530627c`. **The second cut, `a40cbcd213c7` (tree `db5e19e5c704`), is withdrawn:** it lacked the switch's row in `docs/plans/2026-12-11-what-changes-with-every-switch-off.md`, so `switchLedger.test.mjs` was red; that row is the only difference, and what is said below was run on the second cut's code, which is the same. **The first cut, `20afc3e79ccf` (tree `080a61e5bd47`), is void too:** with large text, or a mark such as "Held" on a 360 phone, it cut words in two, and a tap on a mark did nothing.

- **How:** one stylesheet, fetched when the Gradebook opens. The same table, students, scores and buttons; pressing a student's block presses "Details", the name still opens the student. No page's code is changed but an import and one line in the new view's navigation.
- **Off:** the whole build is the base's, byte for byte (`diff -r`, same stamp). First load, sign-in / student Home / teacher Home: 138,273 / 663,035 / 789,202, change 0 / 0 / 0.
- **On, at 601, 768 and 1366 wide (768 and 600 high), and the usual view at 390:** full-page pictures of the Gradebook are the base's to the pixel. No other page has a layout yet.
- **On, at 390 light and 360 dark:** 37 of 37 browser checks, sealed rig. Among them: text at 100, 150 and 200%, and marks, a Practice Pass, supports and times written in by the check, because the made-up class has none.
- **A cost to weigh:** 30 students take 6.1 screens at 390 wide, against 5.1 for today's table that slides (7.4 against 5.9 at 360). ID, condition and activity are kept; the drawing sent with PH2 left them out.
- **Broken on purpose:** 10 breaks in the code, 10 red in the unit test (made on the first cut; the same code and unit test); 6 in the stylesheet, 6 red in the browser check.
- **Ledger** from the base in one step: 0. **Lint:** exit 0. **Fit:** applies unchanged on the line at `3c48a26ae` (tree `28b5a5d27770`), nothing run there; after the trial folder it stops at one import line of `vite.config.js`.
- **The browser check is in no CI job until `WORKFLOW-TEACHER-PHONE-CHECK.patch` is placed** (sha256 `86f91e8cff32`, tree `8a44e2f028d2` after 01; one workflow file; for the integrator, by the lanes lead's word). 87 of 87 CI tests pass on it; the job passes on the rig with it.
- **A slip, put right:** commit `d5e5f017e` of this branch took in two app files by mistake. The next commit put them back to the base. The branch holds pages and patches only.

## Piece 2: the Class grid, cut, NOT READY (audit and whole suite owed)

`slice-patches/t08-teacher-phone/02-CLASS-GRID.patch`, after 01, sha256 `0139f673ee3ee994bb74715e981ddd4973445a3cb1e1848bf02f3235b55b582a`, tree `d9f030ad8c1e`.

- **On, on a phone:** the class for one lesson, newest first, with arrows, a list to jump and "Open this lesson". A grade, a name and the lesson open what they open on a laptop. New words: "Newer lesson", "Older lesson", "Lesson 2 of 37", "Open this lesson".
- **Off:** the whole build is the base's, byte for byte, so the first load does not change. **Ledger** 0, **lint** exit 0, unit test 5 of 5.
- **Sealed rig:** 27 of 27 at 390 light and 360 dark, text at 100, 150 and 200%, and at 601 and 1366. Piece 1's check still 37 of 37 with it on. Full-page pictures of the Class grid at 601, 768 and 1366 wide are the same off and on.
- **Broken on purpose:** 6 of 6 red (2 in the unit test, 4 in the browser check).
- **Not in any CI job:** its browser check needs a step beside piece 1's.

## Piece 3: Students, cut, NOT READY (audit and whole suite owed)

`slice-patches/t08-teacher-phone/03-STUDENTS.patch`, after 02, sha256 `8d007dfcff5e30822fc521e065289617e4981ec340553de3634c2e87e7ae68e3`, tree `0d7eb59b8c5d`.

- **On, on a phone:** one block a student with the ID, class, band, supports and Math Path in sight. The block presses "Open"; the name and a band open what they did. One stylesheet; no page's code changed.
- **Off:** the whole build is the base's, byte for byte. **Ledger** 0, **lint** exit 0, `switchLedger` and the phone unit test 19 of 19.
- **Sealed rig:** 23 of 23, with 37 of 37 and 27 of 27 for pieces 1 and 2 beside it. Full-page pictures at 601, 768 and 1366 wide are the same off and on. 5 breaks, 5 red.
- **Stood in for, not real:** a band's button, a supports label and a Math Path under way. No made-up student has one.
- **PH5, for the owner:** Students on a phone as one block a student, as in the picture? Recommended: yes.

## Piece 4: the audit's two findings on piece 2, cured; cut, audit owed

`slice-patches/t08-teacher-phone/04-CLASS-GRID-AFTER-AUDIT.patch`, after 03, sha256 `6e8ad69336651a281d473ccf3f07d44519d5c8b4a0eabe09102b49c256e4afcb`, tree `f789ce429a68`. **02 must not land without it.**

- With the switch on, if the phone list's file did not arrive, the whole Class grid was lost, on a laptop too. Now the grid stays.
- At the first or last lesson the arrow in hand was taken away, and the keyboard's place with it. Now it stays and does nothing.
- **Run:** Class grid check 33 of 33, sealed rig; 3 breaks, 3 red; off, the build is the base's byte for byte; 601, 768 and 1366 wide the same off and on; ledger 0; lint exit 0; near tests 109 of 109 (11 files). The whole suite was not run on this tree.

## Piece 5: Mastery and Tests, cut, NOT READY (audit and whole suite owed)

`slice-patches/t08-teacher-phone/05-MASTERY-AND-TESTS.patch`, after 04, sha256 `9c9383ebb58ba0526fe351e49630e2f56e1e43b4eac70e04b1be626c6c0004c5`, tree `1b5fac0853d7`. The last pages of lane A.

- **On, on a phone:** Item Analysis is one block a question, and the live proctor table one block a test with its buttons in sight, 44px, Submit apart from the rest and still asking first. In the Student Matrix the name stays while the standards slide. Two stylesheets; no page's code changed.
- **Off:** the whole build is the base's, byte for byte. **Ledger** 0, **lint** exit 0, `switchLedger` and the phone unit test 19 of 19.
- **Sealed rig, on the repository's development server** (the made-up exam service is only there): 30 of 30. 5 breaks, 5 red.
- **Full-page pictures off and on:** the same at 601, 768 and 1366 wide on Mastery, and at 768 and 1366 on Tests. **On Tests at 601 they differ** in 34 pixels by 1 shade in 255, on the border of the class box in the top bar, which these sheets do not touch. To be repeated.
- **Not seen:** a test under way or paused, "Unlock", "Release results".
- **PH6, for the owner:** Mastery's Item Analysis and the Tests list on a phone as blocks, as in `pictures/mastery-tests.jpg`? Recommended: yes.

## 01 to 04: the audit's TAKE, and the cut on the launch line

- **TAKE, nothing owed,** 30 December, 19:19 UTC, switched off, all four together, never 02 without 04 (`docs/handoffs/lanes/audit-t09.md` on `claude/lane-audit-t09`, `ff88d0cd6`). Its run, with track 9 below: `tests/platform` 25,577, 0 fail; `tests/tools` 2,165 of 2,165; `teacher-new-view` 3 of 3.
- **Cut again on the tip `afc3f8d442e6`:** `slice-patches/t08-teacher-phone/on-the-line-afc3f8d44/`, end tree `847c12d5511c`. No app code differs but the join in `vite.config.js`. **Both suites are green on the end tree with 05, `da09958ff70c`:** `tests/platform` 25,712 pass, 0 fail, 2 skipped; `tests/tools` 2,165 of 2,165. **The audit, 21:01 UTC: TAKE for 01 to 04 and TAKE for 05 on this cut, nothing owed** (`docs/handoffs/lanes/audit-t09.md` on `claude/lane-audit-t09`, `02bd237dd`). With track 9 on top it ran `tests/platform` 25,721, 0 fail, 2 skipped; `tests/tools` 2,165 of 2,165; `teacher-new-view` 3 of 3. **READY, switched off.**

## 05 again, on the launch line: the proctor table seen in every state

`on-the-line-afc3f8d44/05-MASTERY-AND-TESTS.patch`, sha256 `8da7ffdc22a7407cd85b6656dab34520ecde17dd135a2b2d2b6f82138adf068e`, tree `da09958ff70c`. **`9c9383ebb58b` is withdrawn:** one of its checks could not fail. The stylesheets are unchanged.

- **The check now:** a test is started, "Pause" must say "Locked by a teacher", "Unlock" must say "In progress", "+5 min" must add 300 seconds. Each button's action taken away: red, 3 of 3. The whole check: 36 of 36.
- **Seen in every state, the real app on the emulators through the real functions,** seven made-up students, switch on (`walk/proctor-live.mjs`, 32 of 32; picture `pictures/proctor-every-state.jpg`): not started, under way, paused, locked after leaving three times, submitted and held, submitted and released, and a very long name with one leaving.
  - At 390 light and 360 dark, at 100, 150 and 200% text: the same facts and buttons as on a laptop, in the same order; every button on the screen, uncovered and 44px; the integrity count under its heading for every student.
  - By keyboard, Tab reaches every button in order, each in sight. "Submit" by keyboard asks, and ends that test when answered.
  - By touch, "Pause", "Unlock", "+5 min", "Submit" with "Keep it open", and "Release" each did what it says in the database. "Pause" changed that student's test and left the other one under way.
  - Practice tests only: a course Test's longer release button was not seen.
- **The 34 pixels at 601 wide:** not from these sheets. Repeated five times, three off and two on: all the same picture, and the same as the first "on" one. The first "off" picture was the odd one.
- **The rig:** `8590bdb9345e` refuses to start on this tip, as it should (the demo school's build there holds the live settings). `946e22f43098`, named on the lanes lead's board, starts and ends "proved".

## The whole unit suite, on `ad2e1ba374aa`: green

- On the tree of 03, `0d7eb59b8c5d`, alone on the machine, ended before 18:12 UTC: **25,570 tests, 25,568 pass, 0 fail, 2 skipped.**
- On the tree of 05's withdrawn cut, `1b5fac0853d7`, alone: `tests/platform` 25,570 tests, 25,568 pass, 0 fail, 2 skipped; `tests/tools` 2,165 of 2,165.
- **Browser job `teacher-new-view`,** sealed rig: passes on the withdrawn 01 (same code), and with the workflow patch, whose new step runs piece 1's check. Not run on 02 to 04.
- **The launch line at `745464a64`:** 01 stops at one import line of `vite.config.js`; all else applies.

## The one WORKFLOW file for lanes A, B and C: READY, audit TAKE, right after lane C's C7C

`slice-patches/t08-teacher-phone/workflow-for-a-b-c/WORKFLOW-TEACHER-PHONE-CHECKS.patch`, sha256 `fc8570e268e7e865e4a698d5f4fc151dc1876c683f86ac85984e12db398b55af`; its README says what it is, when it may be placed and what was run. Four jobs, 18 checks, 4 of 4 pass on the sealed rig. The audit said TAKE WITH CHANGES on the first cut, `a010106264ec` (withdrawn); on this one, 01:59 UTC, TAKE, to be placed only after lane C's cure for three checks that go red by the clock: C7C, `77fc1316f832`, audit TAKE (`4b80bf07282d` is withdrawn). After all three lanes' pieces, for the integrator to place. Two checks stay out: `teacherPhoneLiveRoomJourneys` (with lane C's C8) and `newViewPhoneFaultsJourneys` (with LC5, on the plain harness).

**With lane B's 15 beneath, another cut takes its place:** `WORKFLOW-TEACHER-PHONE-CHECKS-WITH-15.patch` in the same folder, `aec46f990c19`, one step more. Audit TAKE, 05:46 UTC. READY, once 15 is: with 15's second cut, `9f306264d17f`, all of track 8 together, tree `b0d82998c78a`, the four jobs pass, 20 of 20 checks, `-making` 7.5 minutes.

**And a small one after it, for the Live room (lane C's C8):** `slice-patches/t08-teacher-phone/workflow-for-the-live-room/`, sha256 `19a3cf57b2e1f561c618c20feed3c001379f97a03959dabe963e0a15f90c9a33`. NOT APPLIED, OWNER-GATED; audit TAKE, 02:10 UTC. In the same push as C8, once lane B's 14 (`bf6082d257c7`) is there; the cure of the same test cut here, `3f27672cdb00`, is withdrawn.

## The whole unit suite on ALL of track 8 together, 31 December, ended 03:01 UTC: green

- **What:** lane A 01 to 05; lane B 06 to 12, 12b, 12c, 13; lane C C1, C3 to C7, C7B and C8; both workflow files; on `afc3f8d44`. Tree `81d758585e5c`. The join was committed first, then the ledger: 0.
- **`tests/platform` 25,722 tests, 25,720 pass, 0 fail, 2 skipped** (the two that need an emulator, skipped on the base too); **`tests/tools` 2,165 of 2,165.**
- **With lane B's 14 in place of the withdrawn cure,** tree `0f76c339fb29`, one test file apart: 613 of 613 phone, ledger and workflow tests. Not the whole suite again, by the lead's word.
- **Not in it:** lane C's clock cure (a browser helper, second cut to come). **Not run on this tree:** any browser check, the emulator suites.
- **Off, all three lanes together:** the build is the base's, byte for byte, 744 files. First load 133,820 / 628,908 / 758,421, change 0 / 0 / 0. Lint exits 0; four style warnings more than the base, all in test files.
- **ON, teacher's Home, step by step,** base 758,421 bytes: lane A 0; A and B 0; A, B and C without C8 -1 (758,420); **with C8 +244 (758,665). The 244 bytes are C8's alone,** its part of `src/TeacherHome.jsx`. Sign-in 0 at each; the student's Home 0, once -1. (This line first said they were the list of sheets and not C8's. That was WRONG: the trial behind it had put back only one of C8's files.)

## The four phone jobs on ALL of track 8 together, 31 December, 03:13 to 03:26 UTC: 4 of 4, 19 of 19 checks

- **What:** the tree of the whole suite above, with lane B's 14 (`bf6082d257c7`) for the withdrawn cure and lane C's C7C (`77fc1316f832`): tree `dda85bb4b57f`. Sealed rig, as CI runs them, two at a time: `-grading` 4.6 minutes, `-making` 5.9, `-class` 7.6, `-setup` 6.8.
- **The clock, for lanes A and B:** their eleven checks do not use lane C's helper. With every page made to open 61 seconds later than the one before (a scratch change, not kept), `-grading` and `-making` pass, 11 of 11. They need no cure.
- **Not run:** GitHub's own runners, Firefox, WebKit, a real phone, the emulator suites, the other browser jobs on this tree.

## One landing of all three lanes: the ledger needs one record more

In ONE step from the base, A, B and C together fail the switch ledger (1 without a box, 7 gone), on `afc3f8d44` and on the line's tip `50432559f`: where B and C clash the joined file needs its own record. It is in `slice-patches/t08-teacher-phone/records-for-one-landing/`, sha256 `03318f24002a`; with it, 0 on both. Audit TAKE, 08:34 UTC. My earlier "ledger 0" on the joined trees held because I had made that record by hand.

## All of track 8 on the line's tip `4d25218b4`, 31 December, 08:34 to 08:48 UTC: green

- **What:** A 01 to 05; B 06 to 15; C1, C3 to C7, C7B, C7C, C8; the workflow file with 15; the Live room's step; the record for one landing. End tree `5c1049faeacd`. All by `git am -3`; the only clash is `phoneLayouts.js` and its record.
- **Off:** the build is the tip's, byte for byte, 744 files each. First load 133,811 / 628,899 / 758,412, change 0 / 0 / 0.
- **The four phone jobs,** sealed rig, two at a time: 4 of 4, 20 of 20 checks. `-grading` 4.5 minutes, `-making` 7.1, `-class` 7.2, `-setup` 6.4. No mathematics font refused.
- **The whole suite on this tree,** run by the auditor (09:28 UTC, `docs/handoffs/lanes/audit-t10.md` on `claude/lane-audit-t10`): `tests/platform` 25,903 tests, 25,901 pass, 0 fail, 2 skipped (they need an emulator); `tests/tools` 2,170 of 2,170. **Not run:** the other browser jobs, the emulator suites, Firefox, WebKit, a real phone.

## Run and not run

Not run: the other browser jobs CI's planner names (88 job runs, as `vite.config.js` is touched), `teacher-new-view` on this cut by this lane, the emulator suites, Firefox, WebKit, a real phone, a real screen reader. The walk's scripts are in `t08-teacher-phone/walk/`.
