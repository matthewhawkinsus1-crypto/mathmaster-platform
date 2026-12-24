# Lane: demo-sample-work (status)

Branch `claude/lane-demo-sample-work`, from `main` `3c11bfcef`. Newest first.

## 24 December 2026, 07:09 UTC: THE SET IS THROUGH ITS AUDIT, all 25 TAKE

**The audit, 07:08 UTC, in full:** "Everything on 564db06320fa is in: 28 of my 29 browser jobs pass (the one red is the known local teams-family-emails), and all 38 emulator suites pass. The set is through its audit, all 25 TAKE. It applies with the same bytes on the preview's newest head 9e240cb46598, tree 76119df996d0, and 6ebc36392a96 with the Test Cycle. Nothing for you to change."

**The browser rig, the lanes lead, 06:57 UTC:** the next browser run takes the whole rig folder at `c37cab0f2` on `claude/lane-safari-firefox-walk`, at its start; a line `!!! REACHED` or a last column other than 0 is an alarm; `teams-family-emails` is then no known red. Every browser result on this page so far is "old rig".

**Waiting for:** the integrator's word by file on the `HELD-` patches; the owner's answer on the STAAR review; the preview with `main` `df50a21a8c9c` in it.

## 24 December 2026, 06:07 UTC: `main` is `df50a21a8c9c` (nine merges, its CI not finished): no patch changes

**These patches do not go on `main` by itself:** they stand on the preview, and `main` does not hold the preview's files. So they were tried on a scratch join of the preview's `c8b6caff9e92` with `main` `df50a21a8c9c63e1d60e53d56339f216e6e459f3`, for testing only.

- **The join itself clashes in 129 files, with none of these patches.** Three of them are files of this set too: `scripts/lib/ciAreas.mjs`, `fakeFunctions.js`, `fixture.js`. On the scratch join (`main`'s side for the question banks, the server and the docs; the preview's side elsewhere, and both where only one side has lines) **all 25 and the held course Test apply with the same bytes.** Trees there, for this scratch join only: before `557e365b6f2e`, after `ed3a699a91e9`.
- **Shared with the nine merges:** `package.json` and `fakeFunctions.js`, in other lines.
- **For the integrator, at the clash in `fakeFunctions.js`:** keep `main`'s new `reviewLateAnswers`; the preview has no lines there.
- **#959 and #967:** this lane has no form cut "after" either.

| Ran on the join with all 26 | Result |
| --- | --- |
| The demo school's tests | 143 of 143 |
| `switchLedger.test.mjs`; this set's own ledger against the join | green; exit 0 |
| Every teacher screen, both views; the preview's driver | exit 0; exit 0 |
| `lint` | red, one error, in `newStudentViewFold.test.mjs`: a name declared twice by the scratch join itself; no file of this set |
| `ledger:switches` for the whole join | red: it asks for the preview's records to be joined, which is the integrator's work |

**Not run there:** the full suite. It would test the scratch join and not what lands; it runs once more when the preview holds this `main`, if the lanes lead wants it.

## 24 December 2026, 05:55 UTC: THE FULL SUITE IS GREEN with the held course Test on

| Ran on `e5a68f675ed1dc694b963b87ff776af98ee99210` (the 25 and `HELD-DEMO-TEST-CYCLE` `da3c2cda7663`, on the preview's `00ad99a0daa2`) | Result |
| --- | --- |
| Platform suite | 22,884 tests: 22,882 pass, 0 fail, 2 skipped (they skip themselves) |
| `tests/tools` | 2,031 of 2,031 |
| CI's 18 plain checks | 17 exit 0; `audit:theme-colors` red, the same output as on the bare preview |
| Every teacher screen, classic and new, 64 at 1366x768 | exit 0 |
| The preview's driver, laptop and phone | exit 0 |

**The lanes lead, 05:08 UTC, from the goal lane:** the line in `demoEveryScreen.mjs` that let the "0 of 4 sessions complete" screen wait can go. It had already gone: the check asks that screen for 1 to 4 of 4 sessions, and it passed above, on a preview that holds #964.

**Not run by this lane:** the emulator suites and CI's browser jobs on the final cut (the audit has them). If the integrator changes the course Test's design, its suite runs again.

## 24 December 2026, 05:07 UTC: the preview's head `c8b6caff9e92`: every patch applies, same bytes

Two files under `slice-patches/` are all that differ from `00ad99a0daa2`, so the runs on that cut stand. **Trees on `c8b6caff9e92c3bcacb253616f7ed56f708e8668`:** the 25, `ccad23f3c20946c5054d7d38b2b2f32ee2b30dfa`; with the held course Test, `dd00fc61b9f770f3dc1a9286561362873c9a1da3`. There: `ledger:switches` exit 0, `switchLedger.test.mjs` green.

**Running, on the lanes lead's word of 04:50 UTC:** the full suite with `HELD-DEMO-TEST-CYCLE` on, tree `e5a68f675ed1dc694b963b87ff776af98ee99210`, and after it every screen and the preview's driver.

## 24 December 2026, 04:46 UTC: THE FULL SUITE IS GREEN on the final cut `564db06320fa`

| Ran on `564db06320fa746f704449c2cf0c758062215c64` (the 25, on the preview's `00ad99a0daa2`) | Result |
| --- | --- |
| Platform suite | 22,868 tests: 22,866 pass, 0 fail, 2 skipped (15323 and 15324, "real callable ...", which skip themselves) |
| `tests/tools` | 2,031 of 2,031 |
| CI's 18 plain checks | 17 exit 0; `audit:theme-colors` red, with the same output on the bare preview `4a1b7f517170` |
| Every teacher screen, classic and new (`demoEveryScreen.mjs`, the new-view preview, in the rig with CI's fonts), 04:49 UTC | exit 0 |
| The preview's driver, laptop and phone | exit 0; "asked nothing of any other machine" |

**Verdicts:** the audit's TAKE on all 25 and on the held course Test. **Running:** 29 teacher-side browser jobs and the emulator suites (the audit). **Not run:** the full suite with the course Test on. **Waiting for:** the integrator's word by file on the `HELD-` patches; the owner's answer on the STAAR review.

## 24 December 2026, 03:52 UTC: THE FINAL CUT, on the preview's newest head `00ad99a0daa2`; the full suite is running on it

**NOT WITHOUT `DEMO-OWN-LESSONS` AND `HELD-DEMO-OWN-LESSONS-PLACES`.** **Base:** `00ad99a0daa2b63ee0a6382955db4c435bc83c85` (one note differs from `4a1b7f517170`). **Trees:** the 25, `564db06320fa746f704449c2cf0c758062215c64`; with the course Test, `e5a68f675ed1dc694b963b87ff776af98ee99210`.

**One patch changed: `DEMO-OWN-LESSONS`, now `3e21ead39bfa6ed1a51a01e394ef28aa2244b5798579978a9bbc1e5dd7e0e1f7`.** Three lines, compared with `1532b4cb0447`: the words of `own-div-w3`, its line in the test, and the pin, now `702 97c598c9b2fe7c7ed279918824492a84a4871e412814f44c9dffe5d840cd7413`. All others have the bytes of the 03:33 cut.

**The audit, 03:45 UTC:** "everything is right but one sentence, and that one is my fault. own-div-w3 without 'exactly' is drawn as '8 goes into 91 11 whole times', which reads as 9111 ... All else is confirmed: the eleven new questions, the two new Test ones, 0 of 164 and 0 of 15 over the likeness line by my own script, the pin 1731ef93eb08, and 37 questions seen on a student's page, the closed lessons among them. The two README changes are right. HELD-DEMO-TEST-CYCLE da3c2cda7663: my two changes are in and right; TAKE follows when my run of the tests is in. If only that one sentence, its test line and the pin move, your new DEMO-OWN-LESSONS is TAKE."

**The audit, 03:57 UTC:** "HELD-DEMO-TEST-CYCLE da3c2cda7663: TAKE. HELD-DEMO-OWN-LESSONS-PLACES 039f18bef01e and HELD-DEMO-WORDS-ON-f799e4274 3187e9049eb9: TAKE. DEMO-OWN-LESSONS waits only for the one sentence I sent". It also found the worked example over the board in shot 1, and asked for "Skip to my question" in the shot list and in `demoSchoolJourneys.mjs`, if the lanes lead agrees. **Not added:** on the video's own build the example does not open and the check is green (below), and those two files are the integrator's.

**The audit, 03:59 UTC:** "DEMO-OWN-LESSONS 3e21ead39bfa: TAKE. Trees 564db06320fa and e5a68f675ed1 confirmed, and the pin 97c598c9b2fe by my own making." It drops the shot 1 request ("I had run the new-view preview's build as well"). It runs 29 teacher-side browser jobs and the emulator suites on `564db06320fa`; this lane keeps the full platform suite. **So every patch of the 25, and the held course Test, has the audit's TAKE, and the cut does not change while these run.**

**Ran on this cut:** the own lessons' tests and the video school's, 9 of 9. **Running:** the full suite on `564db06320fa`; the one started on `e14fb6a2ce51` was stopped after a few minutes for this cut. **Not run yet:** the emulator suites, every screen, the preview's driver.

## 24 December 2026, 03:49 UTC: SHOT 1 WORKS. My red on it was a false alarm

**`demoSchoolJourneys.mjs` is green, every shot, on the video's own build** (`node scripts/demo-school.mjs --production`, 1280x720): on the bare new head `4a1b7f517170`, on the bare old head `770b4fa5a3aa`, and on this set (tree `e14fb6a2ce51`). Exit 0 all three times.

**What was wrong was my run.** I ran the video's check against the build of the new-view preview (`--new-student-view`). There a worked example opens by itself before a new kind of question ("A similar problem, worked out"), so that a visitor sees it; it lay over the board and took the click on "Subtract". A person presses **Skip to my question**. In the video's build it does not open in this check. So the "same two on the bare preview" of the sections below says only that both were run the same wrong way.

**By hand, in steps, on the bare new head (video build, Devon Hale, 1280x720):** Subtract, 7, Pick up, the left side: "Balance not restored"; the right side; cancel; 24; divide by 4; 6; Submit: "Correct!".

**One thing for whoever films from the preview's page of links and not from `npm run demo:school`:** the worked example opens first there.

**Running:** the full suite on `e14fb6a2ce51`, once.

## 24 December 2026, 03:33 UTC: ONE NEW CUT on the preview's head `4a1b7f517170`, with the audit's six changes and the course Test's

This takes the place of the two sections below it where they name hashes and trees. **NOT WITHOUT `DEMO-OWN-LESSONS` AND `HELD-DEMO-OWN-LESSONS-PLACES`:** every patch of the set and every tree before the last.

**Base:** `claude/preview-new-student-view` at `4a1b7f517170280ec648bb0bf926f632fc659fec` (it holds `main` up to `53bbd182c`, #966). **Trees:** the 25, `e14fb6a2ce51d3ddaeddef3422603020161fd288`; with the course Test, `37fe0618dd9b1e1dfc0eaa3168590e95a41be226`. Every step's tree is in `slice-patches/README.md`.

| Patch | sha256 | Against the form the audit last saw |
| --- | --- | --- |
| 22 of the 25 | as before | the same bytes |
| `HELD-DEMO-WORDS-ON-f799e4274` | `3187e9049eb97d4ebb01260d374eb39555cfe37c9dbef973269fde47d865a029` | one paragraph of `docs/preview/README.md` clashed (number 9); the preview's new sentence stays |
| `DEMO-OWN-LESSONS` | `1532b4cb04476c1214cd9a17d1aa3f847c96d7ad81bb2c4f6b93110dd6976440` | **SECOND FORM, for the audit:** its six changes |
| `HELD-DEMO-OWN-LESSONS-PLACES` | `039f18bef01ee1b4ad56d85da0ca6420c51642e9704ffe1078f0da71c6e92536` | the same paragraph; one comment in `demoSchoolLessons.js` |
| `HELD-DEMO-TEST-CYCLE` (in no landing order) | `da3c2cda7663ab3a2d73b394f4004d5fad5b5ff197910f604a0556877caedc87` | **SECOND FORM, for the audit:** its two changes, and two questions written again |

**The audit on `DEMO-OWN-LESSONS` `e39d98faf1c1`, 03:06 UTC: TAKE WITH CHANGE, six; `HELD-DEMO-OWN-LESSONS-PLACES` `a41675770bfe`: TAKE, with it.** "All 164 questions read and worked: every answer is right." What was done, in its order:
1. `own-mse-c5`, `own-gro-c5`, `own-gro-c6`: a plain $25. A new test: no backslash, and no words taken for a formula, by the product's own splitter.
2. `own-sys-p5`: the third equation is x + 4y + 8z = 44; answer still 4, 6, 2; the hint is the audit's.
3. The teacher's answer (`people.js`): the audit's words, with "look for a difference of two squares".
4. `own-sys-c3`: "You found three numbers. Where is that in the model?"
5. `own-div-w3`: "exactly" is gone.
6. The nine questions are written anew. The audit's rule is now a test (`helpers/demoLessonsOut.mjs`), against the eight old lessons and the stored questions, figures only. It reads every prompt inside the old files, more than the audit's list, and so found two more: `own-div-c4` and `own-fac-w1`, also written anew. None of the 164 is over the line now. The audit's look for the eight lessons, by a print of each sentence, is in the test too, over both schools.

**The video school's pin moved with these:** `702 1731ef93eb083296f5e69d9bfb93f5051591577a1e00f4a1e2caf4a89678cec6`, for the audit to confirm.

**The course Test:** the two changes of 02:32 UTC, as told in the section below. `demo_test_trinomials_2` and `demo-test-review-1` are written anew, and all 15 questions are held to the same rule by a test.

**The lanes lead, 02:46 UTC:** "a full suite on the old head 5e16cba5cead proves nothing that lands: STOP it now ... cut the whole set once ... and run the suite ONCE on that exact cut. Order: (1) the cut ... (2) shot 1 looked at on the bare new head ... (3) the suite." The old suite was stopped at 15,453 passed, none failed; it counts for nothing.

**Ran on `37fe0618dd9b` (all 25 and the course Test):** the demo school's tests, 143 of 143; `switchLedger.test.mjs` green; `ledger:switches` and `lint` exit 0. **Not run yet on this cut:** the full suite, the emulator suites, every screen, the preview's driver, the shots, and any look at the changed questions on a screen.

## 24 December 2026, 03:05 UTC: the set on the preview's new head, the course Test's two changes, and shot 1

**NOT WITHOUT `DEMO-OWN-LESSONS` AND `HELD-DEMO-OWN-LESSONS-PLACES`:** every patch of the set and every tree before the last.

**The preview's head is now `f799e427476d`** (it holds `main` `498674247c56`). 23 of the 25 patches apply with the same bytes. Two are cut again, both for one paragraph of `docs/preview/README.md` (number 9, whose last sentences the preview changed). My message of 02:45 UTC to the lanes lead named three clashes; the other two only failed because the first was missing.

| Patch | sha256 | Change |
| --- | --- | --- |
| `HELD-DEMO-WORDS-ON-f799e4274` | `3187e9049eb97d4ebb01260d374eb39555cfe37c9dbef973269fde47d865a029` | takes the place of `HELD-DEMO-WORDS-ON-58fc4d254`; the preview's new sentence stays, the one about holidays goes as before |
| `HELD-DEMO-OWN-LESSONS-PLACES` | `039f18bef01ee1b4ad56d85da0ca6420c51642e9704ffe1078f0da71c6e92536` | the same paragraph; and one comment in `demoSchoolLessons.js` that still named the old Algebra II lesson |
| `HELD-DEMO-TEST-CYCLE` | `ee402bd52e97a071a7f5e265a0138ff5d10c6e3cd6456d3880fab30dc388290b` | the audit's two changes, below |

Trees: the 25, `a641c956945a595bb1b512fef243f67ca2c60336`; with the course Test, `2069c39f9f0c0148afd7fbf81a5d2222e1d90d18`. Every step's tree is in `slice-patches/README.md`. Applied once more, in order, on a clean checkout: the same trees.

**`main` `60a4f37aa616`:** none of its 54 changed files is in any of these patches.

**The audit's verdict on `HELD-DEMO-TEST-CYCLE` `388ff1bab338`, 02:32 UTC, in full:** "TAKE WITH CHANGE, two ... 1. Quinn Ibarra: good-news call on 14 December as best of the class, and 50% on the Test released a week before, no Correction begun. Wren Quade is 94% in lessons and 50% on the Test. RIGHT goes by place; give its rates out in the order of the students' planned lesson work, with one or two surprises, never in the top quarter. Add a test, on more than one date, that the good-news student passed. 2. With courseTest taken out of spansOf, every test stays green, because the check reads the same list. Add one from the made records: between a sitting's startedAt and submittedAt, no answer to anything else. (Nothing overlaps today.) Advice only: the file takes 296 s alone; one extra school instead of two in 'made on other days' saves about 50 s. Your 12 questions and the three Review ones pass the likeness check; none to write again. Your three points are all right as they are."

**Done:**
1. How many of the eight a student misses now follows how their lessons went. Two surprises: one in the middle who did not pass, one near the end who did well; none in the best quarter. On 16 December the best eight have 75 to 100, the good-news student 100. Test, on three dates: whoever the good news was about passed, so did the best quarter, and the best quarter is at least 20 points above the last.
2. Two tests: from the finished records on three dates, nothing else answered and no other session open between a sitting's start and its hand-in; and from the plan's own steps, on every day the school can open. The second does not read `spansOf`.
3. Found on the way: with the new scores a student had a Retest waiting and a practice test open. Whoever has a practice test open is now never the one a Retest waits for, nor the one who was away.

**Shown red:** the course Test out of `spansOf` (the audit's own fault), three tests; scores by anything but the lessons, two; scores the wrong way round, two, by the good-news student's 38. The advice on time is not taken: the two other schools now carry the new checks too, and the file takes 3 to 4 minutes.

**Shot 1, for the lanes lead's board.** `demoSchoolJourneys.mjs`, the bare preview `770b4fa5a3aa`, 1280x720: "could not reach it (locator.click: Timeout 30000ms exceeded.)" on the student's step, and "(locator.click: Timeout 10000ms exceeded.)" on the teacher's, which follows from it. The lesson opened on 4x + 7 = 31, and then a click on the board was not possible. I have not looked at the screen yet; that comes after the full suite, on the new head.

**The lanes lead's ruling on the STAAR paragraph, 02:42 UTC:** "no, do not edit docs/plans/2026-12-12-demo-school.md or demoSchoolJourneys.mjs; they are the integrator's. Write the two removals into the HELD places patch's list as a proposal (file, line, what goes), marked 'only if the owner says the STAAR review may not stay'". **The proposal, ONLY IF THE OWNER SAYS THE STAAR REVIEW MAY NOT STAY** (lines on tree `a641c956945a`; in no patch):

| File | Line | What goes |
| --- | --- | --- |
| `docs/plans/2026-12-12-demo-school.md` | 66 | the whole paragraph "**STAAR mode** (a student tab)" |
| the same | 58 | in the heading of shot 3, ", and a lesson in STAAR mode" |
| `tests/browser/teacherWorkflow/demoSchoolJourneys.mjs` | 261 to 270 | the page opened for it, the step "Shot 3: the STAAR review in STAAR mode", and that page's close |
| the same | 22, 23 | in its head, "a student in the STAAR review's STAAR-mode Practice" |

**Ran on the new trees:** `ledger:switches` and `lint` exit 0 with and without the course Test (before the one comment was changed). **Running:** the demo school's tests on `2069c39f9f0c`; the full suite on the earlier cut `5e16cba5cead` (15,348 passed, none failed, at 03:04 UTC). **Not run yet on the new head:** the full suite, the emulator suites, every screen, the preview's driver, the shots.

## 24 December 2026: DEMO-OWN-LESSONS: eight lessons of our own; the full suite is running on the cut

**NOT WITHOUT `DEMO-OWN-LESSONS`:** every patch of the set and every tree before the last (`slice-patches/README.md`).

**The lanes lead's rulings, 24 December, 01:43 UTC:** the five go too, eight in all; one last patch, on three conditions (marked everywhere and tested inside the patch; written from the TEKS text alone, every answer through the server's grader with three wrong ones, the audit reads the mathematics, nothing copied or adapted; the preview's own files as a held part); the STAAR review is the owner's to say, and until he does it "stays out of the shot list and off camera; do not write a replacement yet".

| Patch | sha256 | What |
| --- | --- | --- |
| `DEMO-OWN-LESSONS` | `e39d98faf1c19be85933da71f62e248ea60d9da251d6f6280d086f449c1ee25b` | the lessons (`demoOwnLessons.js`), their test, and this lane's own files |
| `HELD-DEMO-OWN-LESSONS-PLACES` | `a41675770bfe1a5c39bb067ddf8b77624897fac329ccd7856fc34c3d86260c24` | the lines in files that are not this lane's; needs the integrator's word by file |

Tree after both: `5e16cba5cead07a50ec5e11a90dfd6ec541379f6`, on the preview's `770b4fa5a3aa`.

**The eight, with the words a visitor reads (working titles, for the owner):**

| Was | Is | Standards | Questions | Where |
| --- | --- | --- | --- | --- |
| Solving Linear Equations | **Multi-Step Equations** | A.5A | 14 | both schools |
| 3×3 Systems: Planes & Elimination | **Three Equations, Three Unknowns** | A2.3A, A2.3B | 13 | both schools; shot 4 |
| Remainder & Factor Theorems | **Polynomial Division and Zeros** | A2.7C, A2.7D | 29 | both schools |
| Properties of Integer Exponents | **Powers and Exponents** | A.11B | 21 | the preview |
| the same, Honors | **Powers and Exponents, Honors** | A.11B | 23 | the preview |
| Geometric Sequences and Exponential Functions | **Growth Patterns** | A.12C, A.12D, A.9C | 18 | the preview |
| Factoring Polynomials | **Finding Polynomial Factors** | A2.7E | 24 | the preview |
| Radical Expressions | **Working with Radicals** | A2.7G | 22 | the preview |

**How it is known that they are ours:** written on 24 December 2026 from the text of the standards the platform keeps (`functions/shared/texasStandards.mjs`); the file's head says so and lists each standard; the record is that file and the commit that adds it. For the tools' format, and for the counts of questions the school's own plan needs, the old files were read by program with every word and number masked. No old question was read to write a new one. (While moving the shot list I did read the old system of three equations there; the new one was already written.)

**What the test holds (`demoOwnLessons.test.mjs`, 5):** all 164 questions; each answer worked again apart from the lesson, marked right by the server's grader, and three wrong ones marked wrong, those with numbers of their own twelve times over; neither school holds any of the eight by title, id or a question's words; no question shares a run of six words with an old one, or its wording with other numbers. Shown red: a wrong key; a right answer among the wrong; a system that does not hold; the set without the held part.

**The audit's `lessons-out.mjs`** on the made and the built school: nothing of the eight but the skill's name "Solving linear equations", also in two of the preview's files (`demoSchoolStates.js`, `fixture.js`), as a skill and not a lesson.

**What moved with them, and why:**
- **The video school's pin**, once, on the owner's "Accept Q359 to Q363": `702 9fdc22fa5874…`. Its 702 records compared with the old ones: every one that changed holds one of the three lessons. The grader's hidden note is in it, so `DEMO-VIDEO-SCHOOL-STEP-CREDIT` is folded in and is not landed.
- Last week's class average, 88% to 89%: the same answers right and wrong, on questions that weigh differently (`preview-new-student-view-drive.mjs`).
- Shot 4: x + y + z = 4, 2x − y + z = 0, x + 2y − z = 9; the step gives 3x + 2z = 4.
- Wrong answers in the made-up work are now the lessons' own three for each question.

**The held part, file by file:** `demoSchool.js` (three ids, four titles); `demoSchoolPage.js` (three imports, three names, its head); `demoSchoolSeed.js` (its head); `demoSchoolAlgebraTwo.js` (its head, two comments, one message, the solutions now read from the lesson); `demoSchoolJourneys.mjs` (seven lines: titles and shot 4's numbers); `demoSchoolSeed.test.mjs` (where it reads the lessons); `docs/plans/2026-12-12-demo-school.md` (shot 4, four lines); `docs/preview/README.md`, `scripts/lib/demoSchoolPreviewPage.mjs` (one title each); `scripts/preview-new-student-view-drive.mjs` (one title, the average).

**Ran:** all the demo school's tests, 126 of 126; `ledger:switches`, `lint` exit 0; 64 teacher screens in both views; the preview's driver exit 0. **`demoSchoolJourneys.mjs`: two steps red, both of shot 1 (the balance board), and the same two on the bare preview `770b4fa5a3aa`;** shots 2 to 4 pass. **Running:** the full suite.

**The STAAR review, by program:** one lesson of 8 questions in each school, assigned to Algebra I, Period 1; no student's work or grade is on it. It is on Period 1's lists (teacher and student), and in the shot list once: shot 3, the paragraph "STAAR mode", line 66, which `demoSchoolJourneys.mjs` line 264 follows. By the ruling that paragraph should leave the shot list; it is a line in the integrator's file, so I have not changed it.

**A leftover:** the head of `demoSchoolLessons.js`, lines 18 to 20, still says that the Algebra II lesson is the one in `docs/assignments`. A comment only; to be mended with the STAAR ruling, so that the suite's cut stands.

**`HELD-DEMO-TEST-CYCLE` is cut again** on this top: `d26d652fad34d793ac6fe08bd49bdac8ffd88a57c4e0b2ad01c5fd73163d4a68`, tree `d84b23924b10a78f496d166d6f811081c3935e3e`. Its questions are unchanged. Its head no longer names the old lessons, and the preview's driver counts 20 lessons, which the first cut missed. All demo tests with it: 139 of 139.

## 24 December 2026, 01:45 UTC: the owner's lesson swap (Q359): the places, and a proposal; nothing changed yet

**The order, from the owner through the lanes lead, 01:18 UTC:** the made-up school and the demo video must not show "Solving Linear Equations" or "Remainder & Factor Theorems"; the source of the 3x3 systems lesson is not recorded, so another lesson takes its place. "Swap them for lessons we wrote ourselves ... Do not guess at a lesson's source."

**It is eight lessons, not three.** The legal lane's page 23 (`docs/commercial/legal-research/23-bluebonnet-credit-lines.md` on `claude/lane-legal-research`) also names five that `DEMO-WORK` put into the preview's school: Properties of Integer Exponents, regular and Honors; Geometric Sequences and Exponential Functions; Factoring Polynomials; Radical Expressions. They were taken from `teacher-import-jsons` without a check of their source.

| Where | Which of the eight |
| --- | --- |
| The video school | the three named |
| The preview's school | all eight; the three named hold 114 questions, and stand in 10 kinds of record (the audit's `lessons-out.mjs`) |
| `docs/plans/2026-12-12-demo-school.md` (the shots) | the 3x3 lesson, twice |
| Patches of this lane | DEMO-TRUE-SCREENS-2, DEMO-WORK, DEMO-GOALS, DEMO-CLASSROOM, DEMO-FULL-CLASS, DEMO-PATH, DEMO-ONE-PLACE, DEMO-PEOPLE; held: DEMO-WORDS, DEMO-CI-LIST, TEST-CYCLE |
| Files of the preview | `demoSchool.js`, `demoSchoolSeed.js`, `demoSchoolAlgebraTwo.js`, `demoSchoolJourneys.mjs`, `docs/preview/README.md`, and under `scripts/` `demoSchoolPreviewPage.mjs`, `preview-new-student-view-drive.mjs` |

**Proposed:** new short lessons written from the state standards alone, in one demo file whose head says so; one last patch, `DEMO-OWN-LESSONS`, with a held part for `scripts/` and `docs/preview`. No lesson file in the repository was found with a record that it is our own. **Waiting for the lanes lead on three points:** whether the five go too, whether one last patch is right, and the STAAR review (`staarLesson.js`), which has no record of a source either way.

**The question about the hidden note is struck** (the lanes lead, 01:40 UTC): "the owner's order of Q359 changes the video school and its records are pinned once after the swap, the note among them ... DEMO-VIDEO-SCHOOL-STEP-CREDIT is folded into that one re-pin". So that patch is not landed by itself; the audit confirms the new pins.

**`main` `498674247c56`, tried in minutes:** none of these patches is on `main`. Two share a file with what it changed: DEMO-TRUE-SCREENS-2 (`fakeFunctions.js`, `fixture.js`) and DEMO-WORK (`vite.config.mjs`). `main` does not go onto the preview by itself: 18 files clash, the same without these patches, and by the audit none of these lines is inside a clash. So the set still stands on the preview's `770b4fa5a3aa`, and no ledger was run on the new `main`. The full suites wait for the lesson swap, so that they run once on the exact cut.

**Which teacher view was checked:** both, for every row, by `demoEveryScreen.mjs` (every screen of the new view and of the classic one). That was on the preview's own new view, not on the one `main` gained with #926.

## 24 December 2026, 01:40 UTC: HELD-DEMO-TEST-CYCLE delivered to the audit, and the four browser jobs

**`HELD-DEMO-TEST-CYCLE`**, sha256 `388ff1bab33843f51d4f5344e4c1e6cd596dcfabfa9faeda7d58fd08a7719b32`. **HELD, in no landing order, and in no tree of the set, until the integrator's word on the design.** Cut on the set's top `1c0b277a54dd` (preview `770b4fa5a3aa`); with it, tree `ef42f66d74a8c563d1a50c0ce503f41bdb16a1fc`.

**What a teacher sees, both views, 1366 by 768:** Grading → Tests (new) and Secure Exams (classic): "Test Cycle · Demo Test: Unit 2", its preflight passed, the Test's window closed, 30 students by stage, one Retest to release. **What Oakley sees:** Home still leads with the exit ticket; the second card is the Test's Corrections, 63%. A Corrections question was opened, answered wrong, and gave its hint.

**The audit's seven changes:**
1. The title is "Demo Test: Unit 2". The four skills keep their plain names inside it.
2. The Test, the Corrections and the Retest count as being there, and go through `oneAtATime`. Checked on every day the school can open. The student who was away has nothing at all on the Test's day.
3. **Before and after, the school of 16 December:**

| What | Before | After |
| --- | --- | --- |
| The five family contacts | Val Jensen, Blake Ortiz, Uri Flores, Quinn Ibarra, Quinn Tran | the same five |
| Averages on Home, the gradebook, the class grid, Students | none is shown there | none; the class grid gains one column |
| Home, Grading | 2 (questions from students) | 4 (and 2 Retest follow-ups) |
| Grading → To review | | Uri Flores (Retest), Wren Quade (Retest submitted) |
| TEAMS → Files | 10 assignments to come | 11; nothing more is ready to export |
| Plan → Assignments, Library | 19 lessons | 20 |
| Grading → Mastery | | levels move on the two skills the Test asks about |
| Goals set | 23 | 23 |
| Pinned figures of the earlier patches | | none moves |

4. Oakley's plan does not list fewer questions, so the server leaves the Test whole; it has no clock; the calculator is there. No screen of the Test names a condition.
5. Nobody has two tests open. In the list the practice tests say Digital SAT, ACT, TSIA2 or ASVAB, and this one says "Demo Test".
6. The page was opened. The school was also made on 9 December, 6 and 13 January and 19 May: every stage is there each time.
7. The page's bank is the 12, every id `demo_test_`; the calls are answered only in the preview's school; every call the page may make is made in a test.

**Edited checks, named:** `demoSchoolPracticeTests.test.mjs`, lines 21 and 45: they read every exam session, and now read the practice ones; the numbers are the same. `demoEveryScreen.mjs`: four facts more on the Tests screen; nothing taken out.

**Its own promises, in its test (13):** a student is never sent a key (on the Test and the Retest nothing at all; in Corrections the worked solution of a finished question, which is the product's own rule); every answer is worked again from the words the student reads; each stage and grade is the server's, and the cap of 70 holds.

**Ran:** all the demo school's test files, 107 of 107; `ledger:switches` and `lint` exit 0; 64 screens, exit 0. Ten breakages, each red; two stayed green at first, and each got a check of its own. **Not run:** the full suite, CI's browser jobs.

**The 12 questions, for the likeness check:**

| Id | Prompt |
| --- | --- |
| `demo_test_trinomials_1` | $x^2 + {{s}}x + {{p}}$ is $(x + {{m}})(x + n)$ when it is factored. What number is $n$? |
| `demo_test_trinomials_2` | One factor of $x^2 - {{d}}x - {{p}}$ is $(x + {{m}})$. The other is $(x - k)$. What number is $k$? |
| `demo_test_trinomials_3` | A garden is $x + {{m}}$ feet wide, and its area is $x^2 + {{s}}x + {{p}}$ square feet. Its length is $x + c$ feet. What number is $c$? |
| `demo_test_squares_1` | $x^2 - {{q}} = (x - k)(x + k)$, and $k$ is positive. What number is $k$? |
| `demo_test_squares_2` | ${{q}}x^2 - {{r}} = (ax - b)(ax + b)$, and $a$ and $b$ are positive. What number is $b$? |
| `demo_test_squares_3` | A sheet of card is a square with sides of $x$ inches. A square with sides of ${{k}}$ inches is cut out of one corner. The area left is $(x - {{k}})(x + m)$ square inches. What number is $m$? |
| `demo_test_roots_1` | $\sqrt{ {{n}} }$ is $k\sqrt{3}$ in simplest form. What number is $k$? |
| `demo_test_roots_2` | For $x \ge 0$, $\sqrt{ {{n}}x^2 }$ is $kx\sqrt{5}$ in simplest form. What number is $k$? |
| `demo_test_roots_3` | $\sqrt[3]{ {{n}}x^3 }$ is $kx\sqrt[3]{2}$ in simplest form. What number is $k$? |
| `demo_test_radicals_1` | ${{a}}\sqrt{2} + \sqrt{ {{n}} } = m\sqrt{2}$. What number is $m$? |
| `demo_test_radicals_2` | $({{a}} + \sqrt{ {{b}} })({{a}} - \sqrt{ {{b}} })$ is a whole number. Which number? |
| `demo_test_radicals_3` | $\sqrt{ {{p}} } \cdot \sqrt{3}$ is a whole number. Which number? |

**The four browser jobs on `a6f45dbcc82e`:** student-runtime, student-runtime-4 and pass3-secure-screens pass. pass3-student-screens-2 is red in `newStudentViewGrades.mjs` only, as on the bare preview `53f3d9fc310c` and `1e4c476c2673` without these patches; ruled on 23 December.

**Next, by the owner's order:** three lessons leave the made-up school (below, when done). Then the set on `main` `498674247c56`.

## 24 December 2026, 00:55 UTC: one more small patch, the order with it, and the verdicts

**`DEMO-BUILD-KEEPS-OUT-TEST`**, sha256 `4580b721a413d2ddf0c594b3071f5a04425416f5ef8e212829263d6b9fd3a20f`: a test that the preview's build keeps what it must out of its page files. One new test file; directly after `DEMO-PRACTICE-TESTS`. 3 of 3, and shown red.

**Verdicts, the demo audit:** `DEMO-PEOPLE` `390c7b9e7134`, 24 December, 00:28 UTC: "TAKE. Your trees are confirmed, up to 10bbf0b3f92a; 91 of 91 there. I traced your 31 jobs independently and agree with your split: 27 stand, your four run again." `DEMO-SCRATCHPADS` `2c5eeaf9c1cd`: TAKE. `DEMO-VIDEO-SCHOOL-STEP-CREDIT` `ccf99c2510e5`: TAKE, and it still needs the owner's word.

**The order from `DEMO-PRACTICE-TESTS` on, and the trees on the preview's head `770b4fa5a3aa`** (every other patch with the same sha256 as before):

| After | Tree |
| --- | --- |
| `DEMO-PRACTICE-TESTS` (18) | `b052847c8e1c1fc141c1b27f9a63a6cd030699d6` |
| `DEMO-BUILD-KEEPS-OUT-TEST` (19) | `3ab6e8428e54134682f35ac2c7f0133b3c47f7ae` |
| `DEMO-ONE-PLACE` (20) | `485fb67755a1942e4e0fc6491dd1baa5fb8ce386` |
| `DEMO-ONE-AT-A-TIME` (21) | `1313798cb374137e90a57ea3993fa5abce7fffd3` |
| `DEMO-PEOPLE` (22) | `db298e2a70bc7c88013111d02dfd0de7a382647c` |
| `DEMO-SCRATCHPADS` (23) | `99e61bb3dd53e43b0943eff18b8cb67a0fe88d8d` |
| `DEMO-VIDEO-SCHOOL-STEP-CREDIT` (24) | `1c0b277a54dde69346f619b33f3ef1cee99021df` |

**`pass3-student-screens-2` on the bare preview, inside the shared rig** (the lanes lead's point 1 of 21:29): tree `35974a8b6fd3`, head `1e4c476c2673`, none of these patches, CI's fonts: red in `newStudentViewGrades.mjs` only, the same two checks with the same numbers, 2 of 89.

**The four browser jobs on `a6f45dbcc82e`:** student-runtime, student-runtime-4 and pass3-secure-screens pass; pass3-student-screens-2 is running.

**To do:** the platform and emulator suites once on the last tree above; then the Test Cycle, with the audit's seven changes.

## 24 December 2026, 00:15 UTC: DEMO-PEOPLE cut again for the audit; the trees on the newest preview

**Verdicts, the demo audit, 23 December, 23:54 UTC:** "DEMO-SCRATCHPADS 2c5eeaf9c1cd: TAKE. DEMO-PEOPLE c55b0fd872de: TAKE WITH CHANGE, two: 1. build.mjs, `worked`: a reward asked for or handed out does not count as being there. Open the school at 2026-12-09T17:00Z: Quinn Adler is absent on 4 December and handed the pens at 10:30 that day ... Count both steps, with a test on 9 December. 2. people.js, the email to the lowest student's family: 'asked for a check-in this week' is written on 9 December and its follow-up is 17 December. Say 'after the next lesson'. ... Polish only, no need to cut: 'one student's hand is their own' stays green if every student has the same slant, size and ink."

**`DEMO-PEOPLE`, new sha256 `390c7b9e71342ef63e4151aa0f4b630869703ff9d8b32c61f4591d45a2ed6308`.** Both changes made, written here first and then compared with the audit's `CHANGE-9-REWARD-DAY.patch`: the same effect. The new test (9 December) is red before the change, on the student and day the audit named, and green after. 13 of 13 in its two test files.

**The trees, on the preview's head `770b4fa5a3aa`, which holds `main` `5083a3cd6aac`.** The audit's three are confirmed here (`a6f45dbcc82e`, `880065e44b3c`, `60e07ceab9fb`). With the new cut:

| After | Tree |
| --- | --- |
| the twenty | `a6f45dbcc82ede14bf1c82844c5f53cc7d707b94` |
| `DEMO-PEOPLE` | `e5ded2538c337f82c3acc74f2cf85b03576de025` |
| `DEMO-SCRATCHPADS` (same sha256) | `0a453713b53a3ae6ae27c4d8ff083871850e0401` |
| `DEMO-VIDEO-SCHOOL-STEP-CREDIT` (same sha256) | `10bbf0b3f92a776758a753e41c8a28d04ae1cc55` |

**Ran:** all the demo school's test files on that last tree with the held Test Cycle on top, 98 of 98; `ledger:switches` exit 0. **Not run yet on it:** the platform and emulator suites, once each, as the lead asks.

**The lanes lead, 23:23 UTC, on the Test Cycle design:** "The design is good and my check of it is yes. Build it as a HELD patch, in no landing order, named up front (for example HELD-DEMO-TEST-CYCLE): the integrator's check of the design is still owed ... it does not land, and is not added to the twenty-two's tree, before the integrator's word." The likeness check goes to the demo audit, by program. Being built.

## 23 December 2026, 23:22 UTC: DESIGN, slice 7, a Test Cycle in the demo school (nothing built; for the demo audit, the lanes lead and the integrator)

**The lanes lead's conditions, 23:19 UTC:** "every question is made up for the demo and resembles none of the stored ones (do not open, copy from or name the two files in functions/seeds/secureAssessments/, and write no numbers or wording taken from them anywhere); only the demo school's own files and tests change; no Test Cycle callable, no ownership check, no rules or server function is touched ...; nothing that looks like a real Test's name. Before you build, put the design in ten lines on your page ... and send it to the demo audit and me."

1. **A visitor sees, as the teacher, under Secure Exams:** one Test Cycle for Algebra II, Period 3, "Demo Test: Factoring and Radicals", with 30 students at the stages a class is really at: passed, in Corrections, ready for the Retest, retested, one who was absent. The same grades show in the gradebook. Every button there works.
2. **As a student:** Oakley Garza has passed Review, got below 70 on the Test, and is at Corrections, for the visitor to go on with.
3. **When:** a Test two weeks before the school opens, released the next class day; Corrections and Retests on the days after. Placed by the plan that keeps each student doing one thing at a time.
4. **Questions:** 8 on the Test, on 4 skills of the two lessons this class already has here (`Kb4wM9hZ5tUg2JrC7oYs`, `Vx2qF6eN8dTi3SaP5kGm`). 12 are written, 3 a skill, each with numbers drawn for each student, so a Retest is never the same question.
5. **Where they live:** one new file, `tests/browser/teacherWorkflow/demoWork/courseTest.js`, in no bank, seed or `functions/` file. They reach the preview's page and its build only.
6. **What marks them:** every id begins `demo_test_`, and the title begins "Demo Test". They are typed-answer questions, no picture, no Rich Tool.
7. **How they are kept apart from the stored ones:** written from the two lessons' skills with the stored files unopened. The server's own hold is asked when the school is built, and it refuses a Test that would draw a stored question's text, so a copy stops the build. **What that does not prove:** for a question with a new id the hold finds the same text, not a likeness or the same numbers in other words. Someone who may read both should compare them before it lands; I should not.
8. **Who marks it:** `functions/testCycleFunctions.js` as it is. Every answer, release, correction and Retest goes through its own callables, as that student or the teacher.
9. **Files that change, all the demo's own:** `demoWork/courseTest.js` (new), `demoWork/build.mjs`, `previewServer/tests.js` (hands the page these 12 questions as its bank), `previewFunctions.js` (lets the page call the Test Cycle callables), `demoEveryScreen.mjs` (its screens), and a new test. No rules, no server file, no `scripts/`, nothing under `src/`.
10. **Not shown:** item analysis (behind a feature no district has on), a Google Classroom return, and TEAMS. Nobody's Test is on hold in this school.

**Tried in scratch, with sums in place of questions:** the unchanged server ran the whole cycle over the made-up school: 30 given the Test, 3 sat it, results released, 52 sent one student to Corrections, 9 correction answers opened the Retest, and a raw 84 was recorded at the cap of 70. **Not tried:** the page itself, the Test's class-time window, Oakley's support plan on a Test.

**The plain check that is red on the bare preview, for the integrator:** `npm run audit:theme-colors`, exit 1. Its first lines:

```
New hard-coded surface/text colors detected. Use --mm-* semantic tokens or document the exception in scripts/theme-color-baseline.json.
  src/components/teacher/goals/GoalEvidencePage.jsx:#000: 1 (baseline 0)
  src/components/teacher/goals/GoalEvidencePage.jsx:#fff: 1 (baseline 0)
  src/components/teacher/guides/teacherHelp.css:#fff: 1 (baseline 0)
New light-palette colors detected — each one renders as a light island in dark mode. Use the token instead:
  src/components/teacher/goals/GoalEvidencePage.jsx: color: #000 -> var(--mm-text-strong)  (1, baseline 0)
  src/components/teacher/goals/GoalEvidencePage.jsx: background: #fff -> var(--mm-surface)  (1, baseline 0)
```

## 23 December 2026, 23:20 UTC: DEMO-PEOPLE and DEMO-SCRATCHPADS DELIVERED; the full suite is green on all twenty-two

**Tree `de03ce9fd08edc25990314b6c7c5b411fe1b52f9`:** the preview's head `1e4c476c2673` with the twenty (`e3e8488f8e48`), then:

| Patch | sha256 | What it is |
| --- | --- | --- |
| `DEMO-PEOPLE` | `c55b0fd872de62e8a2fb4d5d76b2d10bf429eb95c083613d4be81da4e601a012` | family contacts, attendance, questions, points; its note is at 17:55 UTC below |
| `DEMO-SCRATCHPADS` | `2c5eeaf9c1cd20e07d3c4abcba9da8c9dea87af9e2a8c74789ea3934d68969f2` | drawn working behind "View Student Work"; its note is at 20:42 UTC below |

- **`npm run test:platform`:** 22,640 tests, 22,638 pass, 0 fail, 2 skipped. The twenty had 22,621; the 19 more are these two patches' own (12 and 7).
- **`node --test tests/tools/*.test.mjs`:** 2,031 of 2,031.
- **CI's 18 plain checks:** 17 exit 0, `lint` and `ledger:switches` among them. `audit:theme-colors` exit 1, red on the preview by itself (`GoalEvidencePage.jsx`, `teacherHelp.css`); these patches touch neither.
- **Server functions:** none. **First load:** nothing under `src/`, `functions/` or `scripts/` is changed, so the built site is the same; not measured by content for these two.
- **Not run for these two:** CI's browser jobs, except that the 64-screen check and the preview driver passed on their built preview (tree `64a28c178089`). Nothing here ran on `main` `5083a3cd6aac` but the demo tests.

**Running:** the bare preview's `pass3-student-screens-2` inside the shared rig.

## 23 December 2026, 22:20 UTC: all 31 browser jobs of this lane are in: 30 pass, 1 red on the preview without these patches

On tree `93711aa2e37cc9257fae8a64bf50deb5986fbc6f`, the twenty with `main` `7ce89961f5ce`; the shared rig, CI's fonts, two jobs at a time.

| Jobs | Result |
| --- | --- |
| student-runtime-browser-gates, 12 | 11 pass; `pass3-student-screens-2` red (`newStudentViewGrades.mjs` only, 2 checks of 89), the same on the bare preview; ruled below |
| student-pass3-emulator-journeys, 6 | 6 pass |
| live-challenge-option-b | pass |
| work-view-stage-4-certification, 8 | 8 pass |
| systems-substitution-browser, question-family-cases-browser, path-tool-browser-contract, interactive-capability-certification | 4 pass |

Not in this list: `main` `5083a3cd6aac` (#901), `DEMO-PEOPLE` and `DEMO-SCRATCHPADS`. The two patches change only the demo school's own files and tests.

**Now running:** the full suite, tests/tools and CI's plain checks on the preview's head `1e4c476c2673` with all twenty-two, tree `de03ce9fd08e`. After it, the bare preview's `pass3-student-screens-2` inside the shared rig.

## 23 December 2026, 21:35 UTC: one browser job is red, and it is the preview's own

On tree `93711aa2e37c` (the twenty with `main` `7ce89961f5ce`): **13 of 31 pass, 1 is red, the rest are running or to come.** All of student-runtime-browser-gates is in, 11 of 12; pass3-test-cycle-rich-tools and live-challenge-option-b pass.

**The red: `student-runtime-browser-gates/pass3-student-screens-2`, one file of it, `tests/browser/newStudentViewGrades.mjs`** (My grades in the new student view), two checks:
- "phone: the three numbers are one line [74,74,142,74]"
- "text, laptop at 100%, a grade open: no sideways scroll 6"

| Where | Result |
| --- | --- |
| first run, in the job | both red |
| the job again, alone | the same two red, the same numbers |
| `main` `7ce89961f5ce` alone | the file is not on `main`, so there is nothing to compare |
| the bare preview `53f3d9fc310c`, none of these patches | **the same two red, the same numbers** |

So it is not these patches: they change nothing under `src/`. It is for whoever holds the new student view. All runs in CI's fonts. The run on the bare preview was that one file outside the shared rig, behind the network block; there a third check, "app: the scene ran to its end", timed out too. It passed in the rig, so I take it for my quicker set-up and have not looked into it.

**The lanes lead's ruling, 21:29 UTC:** "it does not count against the demo set, provided the row is written exactly as what it is: red on the bare preview 53f3d9fc310c with none of your patches, the same two checks with the same numbers, CI's fonts; and red with your set. It goes on my board for the integrator, whose file it is. Two things to make it firm, in a pause: (1) run that one file on the bare preview INSIDE the shared rig as well ... (2) look at CI itself for the preview branch's head ... Change nothing in that file; the new student view is the integrator's."
- **(1) To do**, when the browser jobs leave the rig free.
- **(2) CI is neither green nor red: it has never run this file.** On 23 December, 21:35 UTC, `claude/preview-new-student-view` (head `1e4c476c2673`) has no workflow run, no check and no pull request; nor have the two commits that touch the file (`c530879bf`, `37c6efc87`).

**The preview's head moved to `1e4c476c2673`:** three files under `slice-patches/`, nothing else. All patches apply with the same sha256: the twenty end at `e3e8488f8e484da24cd31e7d936cd223c423c98d`, with `DEMO-PEOPLE` and `DEMO-SCRATCHPADS` at `de03ce9fd08edc25990314b6c7c5b411fe1b52f9`.

The wait for the jobs was stopped at its two-hour limit at 21:25 UTC and started again; what had passed was kept.

## 23 December 2026, 20:42 UTC: the red on the newest `main`, and slice 6, scratchpads

**A correction to the entry of 20:05 below.** Its tree `fae5ad1f2ae1` held the preview and #901 only, not `main`'s two changes between them (`716113f5d045`, `7ce89961f5ce`). So its 83 of 83 did not show the red the audit then found. The whole join is now tree `a8663cdc37b7d2e19bbf21d0fbd197cbbfb055d6` (the twenty-one with `main` `5083a3cd6aac`): 83 tests, 82 pass, 1 fail, the one below. What that entry says of the clash and of the patches applying stands.

**The audit, 19:55 UTC, in short:** "Since main 7ce89961f5ce (#951), 'the video school keeps every record it had' in demoSchoolSupportWords.test.mjs is red. ... Take that field out and the records are the old ones exactly, and the change is there without your patches too. Please cut a small patch of its own, last ... Please work the value out yourself and do not copy mine ... I would not drop the field inside the test: that would loosen it."

**`DEMO-VIDEO-SCHOOL-STEP-CREDIT`**, sha256 `ccf99c2510e5c0f424f6d93523f7a7b8d416e1029c916394508a36347f43fe3b` (first cut `a56f96d12fac`, one sentence of its comment changed for the audit). **Only with `main` `7ce89961f5ce` or later; the last of the set.** Tree after it, with the twenty-two on that join: `57d03bd3303bd4fd6bf5a2df2658daec322b1a44`.
- **The audit's verdict, 20:43 UTC: TAKE WITH CHANGE, one sentence.** "Do keep the two numbers: that is stricter than the one I asked for. ... 'No screen reads it.' is not so. No screen shows the field, but the step solver uses it when a student makes the next step (StepByStepAlgebraCore.jsx, saveStep, equationStepWithProgress). Please put: 'No screen shows it; the step solver uses it to credit the next step.' Send me the new sha256; if only that sentence moved, it is TAKE." It ran 3 of 3, and three breakages red. Checked here: it is called at lines 1151 and 1349. Only that sentence moved.
- **The audit's final verdict, 20:44 UTC: TAKE.** "DEMO-VIDEO-SCHOOL-STEP-CREDIT as cut again (ccf99c2510e5) is TAKE. I compared it with the old cut: only that sentence moved. Tree on my scratch merge with the twenty 038930edb1d1, 3 of 3. DEMO-PEOPLE and DEMO-SCRATCHPADS I will read when you say they are delivered."
- **Worked out here, and the same as the audit's:** `702 0a6112725da4…`. The records before and after, compared field by field: `algebraState.progress` added on 25 answers in 11 records, and nothing else. No screen shows it; the step solver and the server's grader use it to credit the next step. (This line first said that nothing under `src/` reads it. That was wrong.)
- **An edited check, named:** `tests/platform/demoSchoolSupportWords.test.mjs`, line 41 and its last line. Old: one value, `702 4e145dc1cb29…`. New: two values, both held: `702 0a6112725da4…` for the records as they are, and the old value, unmoved, for the records without that one field. Stricter than moving the number.
- **Ran:** 3 of 3 on that tree. Red with the field left in the second value; red, on both values, with another word of the video school changed.
- **A ruling it needs.** The comment beside the number says the video school's records change only after the owner says so. See the questions for the owner.

**Question for the owner.** The marking change you approved (step credit is for progress toward the answer) makes the grader keep one more hidden note on 25 step-by-step answers in the school you record your video in. No mark already given, name or screen in it changes. If you carry on one of those answers in the video, the next step is credited by the marking you approved, and the note is what that marking uses. May the check that guards that school accept the note? **Recommended: yes.** Without it the check stays red on every newer `main`.

### Slice 6, scratchpads: `DEMO-SCRATCHPADS`, cut and NOT YET DELIVERED (the full suite waits for the browser jobs)

sha256 `2c5eeaf9c1cd20e07d3c4abcba9da8c9dea87af9e2a8c74789ea3934d68969f2`, after `DEMO-PEOPLE`. On `228a31147a2d` with the twenty-one (`d99417d34f6e`): tree `64a28c17808950af01f06a1c4aa4ac6617beba17`.

- **What a visitor sees:** in the gradebook, a student's Details, "View Student Work" opened "No saved scratchpad is available" for every student. Now 319 pages of drawn working are there, on the 13 questions of four lessons that are one written equation: One-Step Equations, Variables on Both Sides, Distributing to Solve, Solving for a Variable. About one in five of those questions was done with no paper, as in a class.
- **It agrees with the answer beside it.** A right answer has a right working. A wrong one shows where the student slipped, and ends in the answer they gave.
- **Better wrong answers.** On these questions a student out of tries had last answered 27 to `x + 8 = 15` and 215 to `x − 11 = 4`: marked truly, and a slip nobody makes. Now 23, −7 or 8, and −7, 7 or 14. No mark changes: 4,009 answers as before.
- **Made by the page's own code:** the student page's save (`src/app/student/scratchpadControls.js`) writes the record. One difference from a real one: the picture is an SVG, not a WebP. The Scratchpad's own canvas draws it and can save over it (tried in Chromium).
- **Still "No saved scratchpad":** every other lesson, Remainder & Factor Theorems and Factoring among them.
- **Files:** `demoWork/workings.js`, `demoWork/handwriting.js`, `demoSchoolScratchpads.test.mjs` (new); `demoWork/answers.js`, `build.mjs`, `pageRecords.mjs`, `demoEveryScreen.mjs` (the new screen, in both views; nothing taken out). Nothing under `src/`, `functions/` or `scripts/`, so no server function and nothing in the first load.
- **Ran:** its 7 tests, and all the demo school's test files together, 90 of 90. Eight breakages, each red at the test meant for it. `ledger:switches` exit 0. On its built preview at 1366 by 768, behind the block, in CI's fonts: 64 screens (62 and the new one in both views), exit 0; the preview driver, exit 0.
- **Not run:** the full suite, tests/tools and CI's plain checks, for it and for `DEMO-PEOPLE`.

**Browser jobs, 20:42 UTC:** 5 of 31 in on `93711aa2e37c`, all pass (student-runtime, -2, -3, -4, and pass3-student-screens); two running.

## 23 December 2026, 20:05 UTC: `main` `5083a3cd6aac` (#901) and these patches

**All twenty-one patches apply with the same sha256, but only after `main` and the preview are joined, and that join does not go through by itself.**

- **The clash is between the preview and `main`, with or without these patches.** Laying `main`'s changes on the bare preview (`53f3d9fc310c`) stops in `tests/browser/teacherWorkflow/fixture.js`, in two places, and in five switch-ledger records: `App.jsx`, `TeacherHome.jsx`, `TeacherWorkspace.jsx`, `assignmentsTabView.jsx`, `LessonPreflightModal.jsx`.
- **How `fixture.js` joins:** both sides stay. Keep the preview's `TEACHER_EMAIL` line (it knows the demo teacher), not `main`'s, and add `main`'s `COLLEAGUE_CLASS` under it. In the second place keep the preview's `parity` block and `main`'s `colleague` block.
- **Files shared with #901:** DEMO-TRUE-SCREENS-2 (`fixture.js`); DEMO-WORK and DEMO-KEEP-ON-RELOAD (`fakeFirestore.js`, which joins by itself). No patch here touches the five records or a class list.
- **Tried in scratch on that join:** tree `fae5ad1f2ae1f8450a1faaba2999ed68ace6c92a`; all 21 apply in order; the demo school's own test files, 83 tests, 83 pass.
- **Not run there:** `ledger:switches` (the five records were left as the preview has them, so its answer would mean nothing), the full suite, any browser job. The real join is the integrator's; if it writes `fixture.js` differently near `TEACHER_EMAIL`, DEMO-TRUE-SCREENS-2 is cut again from that file and goes back to the audit.

**The 31 browser jobs** run on tree `93711aa2e37c` (the twenty with `main` `7ce89961f5ce`), begun 19:39 UTC. One is in: student-runtime, pass. Ten more passed before that on `66fc479d4302`; they run again so that all 31 are on one tree.

## 23 December 2026, 18:05 UTC: CI's browser jobs for the twenty, shared with the audit

**The lanes lead, 17:23 UTC:** "CI's browser jobs for the demo set are yours to carry, not only your audit's. Unfiltered, CI would run 84 for the twenty ... Nothing of the demo set is ready before all 84 are in." So the twenty are not ready yet.

**The tree, for both of us:** `f1fab3376ebe82c1fd3040851b78f86d98a7d308`, the twenty (`85d705954692`) with `main` `c31cb695c453` laid on; rebuilt here and the same. The shared rig at `8893149f8`, through `ci.mjs`, CI's fonts, two jobs at a time.

| Jobs | Who | Result |
| --- | --- | --- |
| student-pass3-emulator-journeys, 6 | this lane | **6 of 6 pass** |
| work-view-stage-4-certification, 8 | this lane | **8 of 8 pass**; to run again on the newer tree below |
| interactive-capability-certification, live-challenge-option-b, path-tool-browser-contract, question-family-cases-browser, systems-substitution-browser | this lane | **live-challenge-option-b and path-tool-browser-contract pass**, the second to run again; the other three run once, on the newer tree |
| student-runtime-browser-gates, 12 | this lane | running, on the newer tree |
| accessibility-certification 24, student-teacher-journeys 22 | the audit | on its page |
| work-view-browser-matrix 2, browser-readability | the audit | pass, by its message of 17:19 UTC |
| forced colours, 4 | the audit | red on `math-fixed-colour` only, the same as on `main` `dc8f618d28a3` alone, by the same message |

**`main` moved to `716113f5d045`** (18:02 UTC; step algebra marking). No patch here touches its files. Its changes since `c31cb695c453` apply on `f1fab3376ebe` with nothing to mend: tree `66fc479d43021e904ba737338c47260489afb435`. There, `main`'s new test and three demo test files that mark answers (`demoSchoolWork`, `demoSchoolSeed`, `demoSchoolPath`) pass. 

**The lanes lead's ruling, 18:25 UTC, and what it moves here.** A job not started runs once on `716113f5d045`; a finished one that marks or opens step algebra, the systems workspace or the Representation Bridge runs again there. So, on the newer tree `66fc479d43021e904ba737338c47260489afb435` (the twenty with `main` `716113f5d045`):
- **Once:** systems-substitution-browser, question-family-cases-browser, interactive-capability-certification, student-runtime-browser-gates (12). Two of these had just begun on the older tree and were stopped.
- **Again:** pass3-test-cycle-rich-tools (a step algebra answer), path-tool-browser-contract (the Representation Bridge), work-view-stage-4-certification (8; `workViewCertification.mjs` opens the step solver).
- **Again as well, so that all 31 are on one tree:** the other five of student-pass3-emulator-journeys, and live-challenge-option-b. The lead's 18:27 word is "A job you cannot place: run it again, do not guess", and the audit does the same with its jobs. The 16 passes on `f1fab3376ebe` stay as evidence for `main` `c31cb695c453` only.

**`main` moved to `7ce89961f5ce`** (19:13 UTC; step credit). The browser list stays on `716113f5d045`, by the lanes lead's rule of 19:20 UTC, "STOP NOTHING".
- No patch here touches a file it changed. Its changes apply on `66fc479d4302` with nothing to mend: tree `93711aa2e37cc9257fae8a64bf50deb5986fbc6f`. There, `main`'s `stepProgress` test and `demoSchoolSeed`, `demoSchoolWork`, `demoSchoolClassroom` and `demoSchoolResults` pass, so none of the marks they hold has changed.
- **`ledger:switches` on that trial tree: exit 1, and it is not these patches.** The 30 entries without a box are all under `functions/` and `src/`, in files `main` has changed since the preview last took it. The patches change nothing there. It comes from laying `main`'s files on by hand, without a merge.
- **The preview is at `53f3d9fc310c`** (two commits for the student deletion patch; its server files are still those of `main` `0d0883f236ff`). All twenty-one apply, same sha256: the twenty end at `61a2f1692b0ad1e87f0690366d005f4203c443bc`, `DEMO-PEOPLE` at `c9facace248dd07593a4dc7a50aaebbd41099bd5`.

**The list moves, by the lanes lead's rulings of 19:24 and 19:28 UTC:** a job not started that opens the step solver, multi-relation algebra or linear intercepts, or marks a step through a server, runs once on `7ce89961f5ce`, and finished ones of that kind run again there. I searched each job's driver, its helpers and the pages it opens, ignoring case, for step algebra, step solver, multi-relation, linear intercepts, `equationWorkspacePlanner` and `stepAlgebraDriver`.
- **Of the 24 jobs not started or not finished, 3 have none of them:** pass3-graph-feature-rush, pass3-systems-rush-screens and pass3-graph-the-line.
- **So all 31 run on one tree, `93711aa2e37cc9257fae8a64bf50deb5986fbc6f`** (the twenty with `main` `7ce89961f5ce`), those 3 too, because they had not run on any main later than `c31cb695c453`. student-runtime-3 and -4 were running, and finish on `66fc479d4302` first.

**On `66fc479d4302`, evidence for `main` `716113f5d045` only: 10 done, 10 pass.** student-runtime-3, student-runtime-4 and pass3-student-screens, and these seven: path-tool-browser-contract, question-family-cases-browser, interactive-capability-certification, pass3-test-cycle-rich-tools, systems-substitution-browser, student-runtime and student-runtime-2.

## 23 December 2026, 17:55 UTC: `DEMO-PEOPLE`, the twenty-first. NOT YET DELIVERED: its full suite is running

sha256 `c55b0fd872de62e8a2fb4d5d76b2d10bf429eb95c083613d4be81da4e601a012`, last, after `DEMO-ONE-AT-A-TIME`. Tree on the preview's `228a31147a2d`: `d99417d34f6ecaf552f5bad38eadbb045434026e`. Ten files, all under `tests/`. No product or server file changes; nothing in the first load. **With it, no teacher screen in `demoEveryScreen.mjs` waits for made-up work.** The six still listed wait for the product (decision 69 (B)).

**What a visitor sees**
- **Families:** five contacts, two of them good news; follow-ups one closed, one late, one due tomorrow.
- **Attendance:** the last five school days marked for every class, and today's roll for the class in the room, late for the two with a tardy. It said "Not marked".
- **Questions to the teacher:** two waiting, one answered.
- **Points & passes** ([picture](demo-sample-work/points.png)): eleven awards, three rewards a class can buy, one handed out, one request waiting. No Late Pass is used, and the screen says so.

**How.** Points and rewards are the server's own functions, in the school and in the page: `awardClassPoints`, `saveClassRewardCatalog`, `redeemClassReward`, `resolveClassRewardRequest` (`functions/rewardsFunctions.js`, unchanged; also `reverseClassPointAward`, `awardRewardGrant`, `revokeRewardGrant` in the page). Contacts, attendance and questions are not server functions: the page's own files write them (`parentContactStore.js`, `studentSupportStore.js`, `askTeacherStore.js`), run here as they are. The words of the contacts and questions are mine and made up; who they are about is picked from the student's real work.

**Edited checks, named:** `demoEveryScreen.mjs`. Four screens leave the waiting list. To review: old "Questions from students (n" or "Integrity reviews (n"; new, exactly two questions and one family follow-up. Points & passes: old, any points or passes used; new, a request waiting and a rewards list. Both stricter.

**Also in it, the audit's owed follow-up:** `isDeepStrictEqual` compares dates and kinds, held against Node's own on every pair of 42 values (`demoSchoolStandIns.test.mjs`).

| Ran | Result |
| --- | --- |
| `demoSchoolPeople.test.mjs`, `demoSchoolStandIns.test.mjs` | 10 of 10, 2 of 2 |
| The first nine tests, broken nine ways; the stand-in, three ways | red each time. The tenth, today's roll, with nobody late: red |
| `demoEveryScreen.mjs` and the preview's driver, on `d99417d34f6e`, CI's font | exit 0, both |
| On screen, by hand: a request marked fulfilled, a point given, yesterday's attendance | all work |
| Full platform suite, `tests/tools`, plain checks | not run yet: stopped for the browser list above |

## 23 December 2026, 17:35 UTC: THE TWENTY PASS THE FULL SUITE (numbers in the 16:50 section). `main` is `6cfea1a5890e`

No patch here touches the six files of `main`'s newest merge (`authoringFunctions.js`, its records and three tests). They are not on the preview yet, and I ran nothing on them. The preview is still at `228a31147a2d`, where the twenty end at `b05fa009b742`.

## 23 December 2026, 17:00 UTC: base change. `main` is `c31cb695c453`, the preview is `228a31147`

- **No patch here touches a file `main` changed** since `dc8f618d28a3`, `fakeServer.js` and the lesson files among them.
- **But the demo school is built from some of them:** four of its lessons changed, and so did the Path bank and the server's answer intake. With `main`'s changes since `0d0883f236ff` laid on the twenty: eleven demo test files, 67 of 67, so the school still builds and every mark is as planned. The twelfth, `demoSchoolOneAtATime`, was not run there. One file clashes, the ledger record `LiveChallengeStudent.jsx.json`, which is not in these patches.
- **The preview's `228a31147a2d` adds a patch for the audits and no change to the app.** All twenty apply there, same sha256, ending at `b05fa009b74276f998584146e1bf76db5838ca0a`.
- The full suite on the twenty finishes on `68fc34b566df`, which holds `main` `0d0883f236ff`. **To run again when the preview takes the new `main`:** `demoEveryScreen.mjs` and the preview's driver, for a better reason than the one I first gave. The lanes lead (16:52 UTC): one built file differs, Administration's Path coverage, which neither opens. But the demo school is made from the changed lessons and Path bank, and its pages mark answers with the changed `functions/shared` code: the ruling's kinds (b) and (c).

## 23 December 2026, 16:50 UTC: `DEMO-ONE-AT-A-TIME`, the twentieth

Asked by the lanes lead, 15:53 UTC, from audit two's finding. sha256 `578154d810e51194d177192391c4630d967fded880f6f21a53546ae6e10c2d07`, last. Tree on the preview's `68fc34b566df`: `85d7059546920591ac5986a696ede5188783a6da`; on `ed15adbac2ef`: `11e38a0c30c7116e0e94925bf73ea86f0037bfc2`. Four files, all under `tests/`. No audited hash changes.

**The cure is a rule, not audit two's fixed offsets.** Each student's things are put in a row: what would begin before the last has ended waits until it has. What has a time of its own keeps it: a Warm-Up, an exit ticket, a practice test, the lesson under way as the school opens. I did it this way because it also cures the leftover that audit two's offsets left, an evening on 18 December.

| Records that share a moment, 16 December | Pairs | Students |
| --- | --- | --- |
| Before this patch (the build was without `DEMO-ONE-PLACE`, so 2 of these are that patch's) | 39 | 37 |
| With it | 1 | 1: Quinn Tran's two sessions, the preview's own data (`demoSchoolStates.js` line 132, below) |

**The test** (`demoSchoolOneAtATime.test.mjs`, 4 of 4, about 3 minutes):
- **Every day the preview can open its school,** found from `schoolMorningBefore` itself, all of them Wednesdays: nobody is planned to do two things at once, before 07:00 or after 22:00. It reads the plan, not a finished school.
- **Any weekday,** the same, on days in December and February, 18 December among them. The preview cannot open on these today.
- **One finished school,** 16 December: every record of lesson answers, My Math Path, practice tests and the Live room. The two hand-written sessions are left out, by name.
- With the rule taken out, which is the nineteen's plan: red, 3 of 4. A session planned shorter than it takes: red.

**Not held by a test of its own:** that a moved exit ticket would be wrong. The server refuses an answer sent after its section has closed, and the school then does not build.

| Also ran | Result |
| --- | --- |
| Six more finished schools (2 September, 2 December, 13 January, 3 February, 24 March, 19 May) | made; only Quinn's pair left in each |
| The other eleven demo test files | 67 of 67 |
| `demoEveryScreen.mjs` and the preview's driver, on `85d705954692`, CI's font | exit 0, both |
| **Full platform suite, on `85d705954692`** (the twenty on the preview's `68fc34b566df`, `main` `0d0883f236ff`) | **exit 0: 22,621 tests, 22,619 pass, 0 fail, 2 skipped** |
| `tests/tools`; plain checks, the same tree | 2,031 of 2,031; exit 0 each, but `audit:theme-colors`, the preview's own |

## 23 December 2026, 16:05 UTC: THE NINETEEN PASS THE FULL SUITE. A twentieth is coming

| Ran on `4ec66e77fb74` (the nineteen, on the preview's `ed15adbac2ef`, which holds `main` `0d0883f236ff`; on UTC) | Result |
| --- | --- |
| Full platform suite | exit 0: 22,617 tests, 22,615 pass, 0 fail, 2 skipped |
| `tests/tools`; CI's plain checks | 2,031 of 2,031; exit 0 each, but `audit:theme-colors`, the preview's own |

**Audit two: `DEMO-ONE-PLACE` `963eedc7f70d`, TAKE** (told by the lanes lead, 15:53 UTC). Its search found two older overlaps in the demo's data, and the lead rules that they do not hold the nineteen:

1. **37 made-up students answer two lessons in the same minutes,** "One-Step Equations" and "Solving for a Variable". This is in my patches (`demoWork/plan.js` gives both the same days, `demoWork/build.mjs` starts both at the same bell). I am curing it in a twentieth patch, with a test over every day the school can open. It opens only on a Wednesday (`schoolClock.mjs`, `schoolMorningBefore`): 37 of them this school year.
2. **Quinn Tran finishes two My Math Path sessions at the moment the school opens, while in the Live room. This is in the preview branch's own hand-written data, not in my patches.** For the integrator: `tests/browser/teacherWorkflow/demoSchoolStates.js`, `addWeeklyPath`, `completedAt: now`. Audit two tried `completedAt: now - (60 - index * 20) * 60_000`, which puts them at 10:00 and 10:20. By the lead's ruling of 12:05 UTC I do not change that data.

## 23 December 2026, 15:35 UTC: base change. `main` is `dc8f618d28a3`, the preview is `68fc34b56`

- **The preview's `68fc34b566df` adds only two files under `slice-patches/`.** All nineteen apply there as they are, same sha256, ending at `c7d827a7d656e5d4ab47fc87b4a5936aeb716066`. The full suite, on `4ec66e77fb74` (`ed15adbac2ef`), finishes where it is.
- **`main` `dc8f618d28a3` changed answer checking,** and the demo school stops if the server marks an answer otherwise than the plan says. With `main`'s 61 files laid on the nineteen: the eleven demo test files all pass, 67 tests, so no mark in the school changes. One file clashes, a ledger record, `LiveChallengeStudent.jsx.json`; it is the preview's and `main`'s, no patch here touches it.
- No patch here touches a file `main` changed. Not run on `main`'s new files: a browser, the full suite, the ledger check.

## 23 December 2026, 15:05 UTC: `DEMO-ONE-PLACE`, the nineteenth, the audit's change to the practice tests

The audit's `CHANGE-8-ONE-PLACE.patch`, byte for byte: sha256 `963eedc7f70dfbd387f5258fee27c43d37355362ba79ab09443c32df6abb983f`, last, after `DEMO-PRACTICE-TESTS`. Tree on the preview's `ed15adbac2ef`: `4ec66e77fb745b0303448b072a967f2342a03d1c`, as the audit has it. **`DEMO-PRACTICE-TESTS` is not to be landed without it.**

The two tests being taken now belong to Devon Ellis and Casey Brooks, who have not started the Period 3 lesson. A new test holds that a student taking a test in class is not at work in the Live room; the audit saw it red without the change.

**The audit, 14:50 UTC, in short:** the edited check is exit 0 with the change, and exit 1 on a build without practice tests, on the two Tests screens only. Unlock, Pause and Release work. A TSIA2 test set for Devon Hale was taken on screen, all 5 questions, and the teacher read 5/5, Released. Its claim-by-claim reading holds that no session or mark is written by hand. "The lanes lead wants no verdict word before the full suite is through, so this is not one."

Ran here: `demoSchoolPracticeTests.test.mjs`, 6 of 6. The full suite, `tests/tools` and plain checks are running on `4ec66e77fb74`. The run on `4033372bb9ef` was stopped for it, at about 4,500 platform tests with no failure.

**An owed follow-up from the audit, 15:02 UTC** (it does not hold `DEMO-PRACTICE-TESTS`), in short: "BEFORE THE DEMO GAINS A COURSE TEST, please hold isDeepStrictEqual in previewServer/node.js with a test. I made it always answer 'equal': demoSchoolPracticeTests stayed 6 of 6 green. ... Against Node's own on 400 pairs of values it differs on 6, all with a Date." **Cured in scratch, and coming in the next patch:** the dates are compared, and a new test holds the stand-in against Node's own function on every pair of 42 values. Always "equal", dates left out, or kinds left out: red each time. Another audit reads `DEMO-ONE-PLACE`, because the demo school audit wrote it.

## 23 December 2026, 14:50 UTC: the audit's early word on `DEMO-PRACTICE-TESTS`. A change is coming

**In full:** "early word on DEMO-PRACTICE-TESTS (9d0e492417f0); the verdict comes when the screens are done. DEMO-ONE-SKIP (a585d3c10802) is already TAKE. All eighteen rebuild to 4033372bb9ef on ed15adbac2ef. One contradiction needs a change: two students are in two places at once. On 16 December, Devon Mercer (910004) starts a test at 10:40:00 and answers a Period 3 lesson question at 10:40:18. Gray Ellis (910008) starts a test at 10:38. Both are still 'at work' on 3x3 Systems in the Live room at 10:59, while the Tests screen says one is under way and the other is locked. The change I am trying: in PLAN, place 2 becomes 16 (Devon Ellis) and place 6 becomes 25 (Casey Brooks). Neither has started that lesson and neither is in the Live room, so nobody is in two places. With it, a test that says a student taking a test in class has no presence record and no work on that lesson. I will send both as one patch once they have run. Your claim (c), that no session or mark is written by hand, holds on reading: practiceTests.js only reads the school, and every write is a server call."

**It is right, and I missed it.** I take its patch when it comes. **Until then, `DEMO-PRACTICE-TESTS` is not to be landed; the seventeen before it are TAKE.**

## 23 December 2026, 14:35 UTC: `DEMO-PRACTICE-TESTS` DELIVERED, the eighteenth; and CI's font

**One patch, last, after `DEMO-ONE-SKIP`.** sha256 `9d0e492417f0ce1f45f40dbbcc5066c00020fdada50873473873d29cc13525e9`. Tree `275c33958cb7af22165379daa3ce6870a1066e91` on the preview's `2c206ff76`; `2f3321b0fc567a157df030c3c6f53f76d2ffe1f9` on `58fc4d254`. Nine files, all under `tests/`. No product or server file changes; nothing in the first load.

**What a visitor sees.** Grading → Tests ([teacher](demo-sample-work/tests-teacher.png)) lists nine practice tests of Algebra II, Period 3: five handed in and released, one handed in and waiting for the teacher, one under way, one locked after the student left it three times, one not started. Unlock, Pause, Release and Create session work. A test set for Devon can be taken as Devon ([student](demo-sample-work/tests-student.png)). The two being taken have no time limit, so none runs out while a visitor looks.

**How.** All nine were set, dealt, answered and marked by the server's own functions, and the page runs the same file: `createSecureExamSession`, `startSecureExamSession`, `issueSecureExamQuestion`, `saveSecureExamDraft`, `submitSecureExamResponse`, `recordSecureExamIntegrityEvent`, `finalizeSecureExam`, `getStudentSecureExamReview`, `listStudentSecureExamSessions`, `listProctorExamSessions`, `proctorExamAction` (`functions/testCycleFunctions.js`, unchanged). The file and the exams' questions load only when a Tests screen asks for them: 2.4 MB, and 10 MB when a question is dealt, in the preview's build only.

**Edited check, named:** `demoEveryScreen.mjs`. Old: both Tests screens could be empty ("slice 4"), and otherwise needed only the word "Released" or "In progress". New: they must show at least six handed in, one under way, one not started and one locked. Stricter.

| Ran on `275c33958cb7`, all eighteen | Result |
| --- | --- |
| Full platform suite | exit 0: 22,579 tests, 22,577 pass, 0 fail, 2 skipped |
| `tests/tools`; CI's plain checks | 2,031 of 2,031; exit 0 each, but `audit:theme-colors`, the preview's own |
| `demoSchoolPracticeTests.test.mjs` | 5 of 5. Broken seven ways, red each time |
| `demoEveryScreen.mjs`, 1366 by 768, **CI's font** | exit 0, 62 screens. On a build without the tests: exit 1 |
| The preview's own driver, **CI's font** | exit 0 |
| Tests screens worked by hand, both views, **CI's font** | no error on the page or in its log |

**Not run:** submitting a whole test by hand on screen (the test file does it, for all four exams), phone sizes, Firefox, Safari, the emulator suites, CI's browser jobs.

**The preview moved again, to `ed15adbac2efb4e13d469bde2be553210eea8182`, which holds the newest `main`, `0d0883f236ff`.** All eighteen apply there as they are; no patch needs a new cut. The sixteen end at `7fca5343541c4a7141a13ba3be4ec11a11d6dbb3`, `DEMO-ONE-SKIP` at `de142f11a5025461b24ab4646912216ff2f7f43e`, `DEMO-PRACTICE-TESTS` at `4033372bb9ef048f9d1cd25d8076652911cc5c92`. Ran there: the eleven demo test files, 66 of 66; `harnessSchoolClock` 3 and `ciPlan` 23; and in CI's font, `demoEveryScreen.mjs` (62 screens) and the preview's driver, exit 0 both. So the practice tests run on `main`'s newer server files in a browser too. The full suite, `tests/tools` and plain checks are running there.

**CI's font** (the lanes lead's ruling, 14:12 UTC). Until now every browser run and picture here was drawn in Inter.
- **Not counted, and run again:** the preview's driver, because it also fails a page that scrolls sideways. Again in CI's font, on all eighteen: exit 0.
- **Kept, "drawn in Inter":** `demoEveryScreen.mjs` reads only words. It was run again all the same: exit 0.
- **The ruling settled, 14:36 UTC:** the repository's font file draws what CI draws; mine is that file, in my own sealed runner and not the shared rig's newest copy, so the browser was not asked which fonts it drew. I changed, held or blocked nothing because of a layout red in Inter.
- **The second font fault** (the lanes lead, 14:58 UTC: with a symlinked `node_modules` the harness's dev server refuses the math fonts). My trees do use a symlink, but no browser run here used that dev server: all were on the preview's built pages. Asked of the built page itself, on a question with a formula: `KaTeX_Main` and `KaTeX_Math` came as real font files (200, `font/woff2`) and were loaded, none failed. **No result here waits.** MathLive's fonts were not asked for on that page, so they are not proven; the only layout check I run, the preview driver's "scrolls sideways", is the one that could touch them.
- **Nothing went red.** Every earlier picture on this page is in Inter. The two linked above are in CI's font.

## 23 December 2026, 13:40 UTC: base change. `main` is at `0d0883f236ff`

The lanes lead's rulings of 12:55, 12:59 and 13:16 UTC: finish a run in progress and label it by its base; then look again on the new `main`. (`480698680928` is the third move, `474dd9eef5ed` the fourth. I found a fifth, `0d0883f236ff09ea0276b275b392b8e7cb9c8619`.)

- **These patches sit on the preview, not on `main`,** and the preview holds `5e709c6d28ac`. None of the eighteen touches `src/App.jsx`, `src/app/lazyScreens.js`, the root `vite.config.js`, `functions/` or the rules. None adds to the first load.
- **For the integrator, tried in scratch only:** `main`'s changes from `5e709c6d28ac` to `0d0883f236ff`, laid on the preview's head `2c206ff76`, clash in **32 files, the same 32 with my eighteen and without them.** Two of the 32 are files my patches also edit: `scripts/lib/ciAreas.mjs` (`HELD-DEMO-CI-LIST`) and `tests/browser/teacherWorkflow/fakeFunctions.js` (`DEMO-TRUE-SCREENS-2`). Nothing resolved.
- **`main`'s new `testCycleFunctions.js` and `functionsCommon.js` matter to the practice tests,** which run them in the page. With `main`'s four changed `functions/` files on all eighteen: `demoSchoolPracticeTests` 5 of 5, Path 8, Work 13, Goals 5, Results 1, all pass. Not opened in a browser with them.
- **For the next slice, a Test Cycle:** since the owner's hold of 23 December, a Test whose questions are the ones stored in this repository cannot be given (`functions/shared/heldSecureQuestions.mjs`). The demo's Test needs questions of its own.
- Emulator suites, rules suite: not run. No patch here changes a file they read.

## 23 December 2026, 13:35 UTC: the sixteen pass the full suite; the preview's head is now `2c206ff76`

| Ran | On | Result |
| --- | --- | --- |
| Full platform suite | the sixteen on `58fc4d254`, tree `b9cef88c9c5c` | exit 0: 22,572 tests, 22,570 pass, 0 fail, 2 skipped |
| `tests/tools`; CI's plain checks | the same | 2,029 of 2,029; exit 0 each, but `audit:theme-colors`, which the preview fails by itself |

**The preview moved to `2c206ff76bd38ada42d8978fa4b0657b327dda2d`** (it holds `main` `5e709c6d28ac`; `main` itself is at `474dd9eef5ed`). All seventeen apply there with nothing to mend: the sixteen end at `97b1e18c5e0b27b2ba79a8e874971c3a22833cd6`, and with `DEMO-ONE-SKIP` at `2d545ebe947cba0b347d0e76148a1cf37361ae77`. The preview's own driver there, with the practice tests on as well: exit 0.

**`DEMO-PRACTICE-TESTS`, cut again, NOT YET DELIVERED:** sha256 `9d0e492417f0ce1f45f40dbbcc5066c00020fdada50873473873d29cc13525e9`; after the seventeen, tree `275c33958cb7af22165379daa3ce6870a1066e91` on `2c206ff76` and `2f3321b0fc567a157df030c3c6f53f76d2ffe1f9` on `58fc4d254`. Any other hash for it on this page is out of date.

- **What was wrong with the last cut:** its check of the Tests screen in `demoEveryScreen.mjs` expected the rows in one order. The order changed, and it went red on a right screen. It now asks for each kind of test by itself: six handed in, one under way, one not started, one locked.
- With the tests: exit 0, 62 screens at 1366 by 768. On a build without them: exit 1, on both Tests screens. Each of the four taken out by itself: red.
- Its full suite, `tests/tools` and plain checks are running on `275c33958cb7`, so on all eighteen at the preview's newest head.

## 23 December 2026, 13:10 UTC: `DEMO-ONE-SKIP`, a seventeenth, a test only

**The lanes lead, 12:51 UTC, in full on the point:** "Two audits now say TAKE on your sixteen for preview 58fc4d254 (demo school audit: all sixteen; student-polish audit, as second reader: DEMO-WRITTEN-WEEK fdb9aaf0). One gap the second reader found and does not hold the patch for: no test would notice the skip growing wider; it tried three wider skips and all stayed green. Close it WITHOUT changing any audited hash: one test-only patch on top (a seventeenth), asserting that exactly one student and one week are skipped and every other student still gets server-made sessions; it must go red on each of a wider skip by student, by week, and by class."

sha256 `a585d3c108029192c7d049a2a1f3aae835fc4e53573e1819416bed6dfc01a53d`, last, on `b9cef88c9c5c`; tree on `58fc4d254`: `209f5e7db9262682b29b013a86c65790912f3418`. One file, `demoSchoolPath.test.mjs`; it only adds. No audited hash changes. `ledger:switches`: exit 0.

- **The plan:** the same rosters are planned twice, once under made-up names and classes that no rule can know. The two must agree but for four: Quinn Tran's one week, and this week for the three a visitor plays.
- **The school as made:** every student with a session planned by now has one the server made in that week, but Quinn's one week.

| The skip made wider | Red |
| --- | --- |
| One more student; every student 91001x | test 7 |
| Quinn's last week too; everyone last week | tests 7 and 8 |
| Everyone this week | tests 2, 5 and 7 |
| Quinn's whole class; another class last week | test 7 |
| The same made where the sessions are done, not in the plan: a class; one student | test 8 |
| No skip for Quinn at all | tests 6, 7 and 8 |

8 of 8 pass on the real tree. `DEMO-PRACTICE-TESTS` (`5c1a6ec13879`, not delivered) applies after it with no change, and then ends at `bf0878acdc003b6bca63846914fba6e5023dd766`.

## 23 December 2026, 12:15 UTC: the last of the sixteen is now `DEMO-WRITTEN-WEEK`. FINAL

**The lanes lead's ruling, 12:05 UTC, in full:** "keep 67.33. The hand-written week and its picture are the integrator's on the preview; our patches go on top of its files and do not undo them or put one of its pictures out of date. Take the audit's approach (the server skips that one student; the preview's two sessions stay), cut it as your own last patch in place of DEMO-GIVEN-WEEK 31de0ac81489 (withdrawn), keep the stricter demoEveryScreen edit, and say in the note plainly that this one student's sessions are written by the preview, not by the server's functions."

**Use the table in the next section, with its last row replaced by this one:**

| Patch | sha256 | Tree after, on `58fc4d254` |
| --- | --- | --- |
| `DEMO-WRITTEN-WEEK` | `fdb9aaf068fba1be39e81403fad85ac5e0c032e9ebde2ead634608a2514dcbaa` | `b9cef88c9c5c81d813f0b6578a91ca1a20057e31` |

`DEMO-GIVEN-WEEK` is withdrawn and taken off the branch.

- It is the audit's `CHANGE-7-QUINN.patch`, byte for byte.
- **Plainly: Quinn Tran's two My Math Path sessions of this week are written by the preview, not by the server's functions.** Every other session in the school is the server's own.
- **One file differs from the audit's `affaebbd76da`:** `scripts/lib/demoSchoolPreviewPage.mjs`, the order of one line. "Waiting for your yes" stays where the preview has it, first of the three; the audit has it last. The words are the same.
- **The preview's picture `laptop-teacher-sees-the-given-week.jpg` goes out of date all the same,** and not through this patch. The count and 67.33 stay. But the set gives Quinn the work of a whole class, so the page now also shows a filled skills map, "Quick retention check due", and a skill to verify. The picture shows an empty map. Any landing of the set needs the preview's pictures retaken.

| Ran on `b9cef88c9c5c` | Result |
| --- | --- |
| The ten demo test files | 59 of 59 |
| The server not skipping Quinn; the sessions' old skill name | Red, each |
| `demoEveryScreen.mjs`, 1366 by 768 | exit 0, 62 screens |
| Its edit by itself: the same check on a build where that tab still has the fault | exit 1, on "A student, My Math Path" only |
| The preview's own driver | exit 0 |
| `ledger:switches`, the sixteen as one | exit 0 |
| Full platform suite, `tests/tools`, plain checks | not run yet: stopped for the browser list above |

**Confirmed.** The lanes lead, 12:06 UTC: "My ruling stands for reason 2 ... For reason 1, keep YOUR placement of the 'Waiting for your yes' line, where the preview has it". The audit, 12:06 UTC: "Your first fifteen on 58fc4d254 are good. I rebuilt every step and each tree matches your table, up to 0655eaf45b6a. HELD-DEMO-WORDS-ON-58fc4d254 adds and removes the same lines as the cut I took, and I agree HELD-DEMO-LAST-TWO needs no new cut. If your last patch is my CHANGE-7-QUINN.patch as it stands, laid on 0655eaf45b6a, the final tree is b9cef88c9c5c81d813f0b6578a91ca1a20057e31." It is.

**`DEMO-PRACTICE-TESTS`, cut again after this patch, NOT YET DELIVERED:** sha256 `5c1a6ec13879c3e5707a7e36591d9e97fb1e76ea8a7afeeeff50a09316f90025`, tree `4cf68b620619ddd678dfc7b73ad8a3bbff9e1a64`. The hash in the sections below is out of date. The ten demo test files and its own pass on that tree. Its full suite and browser run follow the sixteen's. **Do not take the cut at `7b10dcc44`** (sha256 begins `b18cbe707779`): I pushed it by mistake with an unjoined file in it, and the demo school does not build with it. It was up for a few minutes and was sent to nobody.

## 23 December 2026, 12:00 UTC: SIXTEEN, on the preview's head `58fc4d254`

**Use this table.** Head `58fc4d2547b62203fd741772b99082a004cbbe2c`: the goal lane's given-week corrections are on it now, for trying. Take all sixteen together, in this order.

| Patch (`slice-patches/`) | sha256 | Tree after, on `58fc4d254` |
| --- | --- | --- |
| `DEMO-TRUE-SCREENS-2` | `fad337501ef821d219dc48224fbcb8815bd495b17f84e00aaa89ee49beb97d77` | `af92451b7df37a1f34a2a18749d5ed0c04b9cae7` |
| `DEMO-WORK` | `d3ad1cbdef0c474c03fbd868e1e2d23e81455ae9b51c74049d6cbda7659355f8` | `0d092dd4b5212a050d1585db396a2922c0e96535` |
| `DEMO-GOALS` | `da5f1bc7cb5797db7df928680f5806f4baa5d037267df5272b717a444e454b8a` | `dffd1d1eb1fdd9ef0172d10ae15b12d532c4fce7` |
| `DEMO-CLASSROOM` | `052b5a1bee4bec22fc07659c72cd38b271c8d21d89ae2cc2d44dff3cbce8859a` | `d1a70857893b3eea7a654a2aafc457703ffcb3ee` |
| `DEMO-FULL-CLASS` | `d959bfb9f6b037341ffa0a6dcbf985722707b3d9d6e8a468f2f0a40f33dfba10` | `47c330174070b0e210a0944d0cd6c8c426e00118` |
| `HELD-DEMO-WORDS-ON-58fc4d254` | `dd0e6835e80260457045d0b549f9db67342637187525ee6d2cb548f71a12d9a4` | `efb7718da3d7bf202671007ea56baddb0b3ff095` |
| `HELD-DEMO-CI-LIST` | `c631f302f942f69bcfab2a742de4a5dd7e14f5f272fab7ebb2a3f5b9d72caad3` | `9128c5ac6967afe20414ac4d6aa7f1065877cc89` |
| `HELD-DEMO-RESULTS` | `87cb3c6c06996618afc48bfeded30bc4b6b689c4d507095c78fe4f7a7ec51fb4` | `4471d11778d5d8f8e0d8efdeb45821b30dd3ad4b` |
| `HELD-DEMO-LAST-TWO` | `b1c80469451d13c7cf997277d2fb7603de09f94181da950fecd8b8a9b51699c2` | `a9a1778bf5d7cb3c521498a4f009ac998ed7a342` |
| `DEMO-KEEP-ON-RELOAD` | `3d585217b815671e3770ea3ef0477f2855303b5f71b2db8a2711ab59c3110813` | `382fee9ea2b0396b6ee0087ce310c5bda615b1cd` |
| `DEMO-TWO-CHECKS` | `284f5044b04076a39b4220ee55278449cb3536088d2ce9abe0e175b1c3ce2d95` | `e44c592f19d64ce93fa4b919b65d6534547de39e` |
| `DEMO-PATH` | `f944660402862dd923f8e0897f1453d5232d4d1047be729bbc34efbe82f73003` | `d2044e9787948307707cef0f3d5429a1392e355e` |
| `DEMO-COUNT-STUDENTS` | `db9029354be789f731cfcfe10778869cacbfb5aa5c9148a8c66ce9e7b6bf3769` | `a8c5760ea67edd0ff7068210d6cdfb5e063e0034` |
| `DEMO-TWO-TARDIES` | `208c7c8cdbf6ae780a3670581d5bbbe0c94aade0fb5bd2021eb9e94d52bfc155` | `e1459e2e17cc94c0c8db3cea9220d406e276ec46` |
| `DEMO-REAL-MIX` | `da4b916796e7884eb7db592a1ccc9a55f293abd48e5f053233b7ed409150e8f4` | `0655eaf45b6aa695287b0bec6805d09547fff9c3` |
| `DEMO-GIVEN-WEEK` | `31de0ac81489f3e9d75b10b8a12651ea8c036c4454f7a5c8ae678fbf380edc0c` | `4655ff5645ef78a8195fa7ddda9b0a385e77a7e6` |

- **New: `DEMO-GIVEN-WEEK`,** and the set needs it on this head. The preview now writes a week by hand for Quinn Tran, three sessions given and two done, and its README says "2 of 3". The patch keeps the week as given and has the server's own functions do those two sessions, so no session in the school is written by hand. **Without it 4 tests of `demoSchoolPath.test.mjs` are red.**
- **Edited check, named:** `demoEveryScreen.mjs`, the `WAITING` list. Old: a student's My Math Path tab may be empty. New: it must show "1 to 4 of 4 sessions complete". Stricter. It went because the product fault is mended on this head.
- **`HELD-DEMO-WORDS-ON-58fc4d254`:** cut again beside a new line of the start page, which is kept. Its own added and removed lines are the same as in `HELD-DEMO-WORDS`.
- The other fourteen have the same bytes as the audit read.

| Ran | On | Result |
| --- | --- | --- |
| Full platform suite | the fifteen on `6816b351a` (which holds `main` `c9734b4b6bbe`), tree `c57a795bc1d2` | exit 0: 22,563 tests, 22,561 pass, 0 fail, 2 skipped |
| `tests/tools`, CI's plain checks | the same | exit 0, each, but `audit:theme-colors` |
| `demoEveryScreen.mjs`, 1366 by 768, and the preview's own driver, with its "2 of 3" for Quinn on both pages | the sixteen on `58fc4d254` | exit 0, both |
| The ten demo test files | the same | all pass |
| `tests/tools` (2,031), CI's plain checks, `switchLedger.test.mjs` (14), `algebra2RichReviewTools.test.mjs` (7, the one platform test that names `functionOperationsMath`) | the sixteen, with the four files of `main` `5e709c6d28ac` laid on: tree `35147643f01762cea1f64a3e36e302ac3e1bea26` | exit 0, each, but `audit:theme-colors` |

`audit:theme-colors` is red on `58fc4d254` by itself. **Base change:** `main` moved to `5e709c6d28ac`; the preview does not hold it yet. No patch here touches its four files.

**The audit's verdict on `58fc4d254`, 11:52 UTC, in short** (in full on its page): twelve of the fifteen TAKE as they are. `HELD-DEMO-WORDS-ON-115ca35d2` and `HELD-DEMO-LAST-TWO`: TAKE WITH CHANGE, "cut both again, for scripts/lib/demoSchoolPreviewPage.mjs only. Keep the lane's Class grid and Goals lines and the preview's new line; the preview's old Goals line goes." `DEMO-PATH`: TAKE WITH CHANGE, "needs CHANGE-7-QUINN.patch (fdb9aaf068fb) after the fifteen". Its tree: `affaebbd76da`. The lanes lead asked for the change folded into my own cut, or the reason for a difference.

**My tree is `4655ff5645ef`, not `affaebbd76da`, on purpose.** The two crossed. All the audit asked for is met, by another way:
- **The start page** is as asked. `HELD-DEMO-LAST-TWO` needed no new cut: it applies as it is once the words patch is cut again.
- **Quinn's week.** `CHANGE-7` keeps the two sessions written by hand and has the server skip Quinn. `DEMO-GIVEN-WEEK` keeps the week as given, takes the two hand-written sessions out, and has the server do them, so every session in the school is still the server's own. There is one record of each, not two.
- **What a visitor sees differently:** the count is "2 of 3" both ways. Quinn's grade so far is 73.33, as both sessions were all right, where the hand-written ones made 67.33. No words of the preview state that grade, but **its picture `docs/preview/laptop-teacher-sees-the-given-week.jpg` shows 67.33, so it must be retaken when the set lands** (the preview's driver takes it).
- **The moved expectation, broken:** with `DEMO-GIVEN-WEEK`'s two demo files taken out, 4 of 6 tests are red, among them the new one, which wants exactly slots 1 and 2 done and no hand-written record.

**The two trees, settled file by file** (asked by the lanes lead, 12:03 UTC). I rebuilt the audit's `affaebbd76da` exactly from my fifteen. Five files differ from `4655ff5645ef`, and for two reasons only:

| File | The audit's | Mine |
| --- | --- | --- |
| `scripts/lib/demoSchoolPreviewPage.mjs` | "Waiting for your yes" is the last of the three lines | It stays where the preview put it, first. The words are the same |
| `demoSchoolStates.js`, `demoWork/build.mjs`, `demoWork/path.js`, `demoSchoolPath.test.mjs` | Quinn's two sessions stay hand-written; the server skips Quinn | The server does the two sessions; the hand-written ones go |

`demoEveryScreen.mjs` is the same in both, to the byte. `HELD-DEMO-LAST-TWO` needs no new cut: `b1c80469451d` applies with no change once the words patch is cut again. **My recommendation: `4655ff5645ef`,** so that every session in the school is the server's own. The audit decides.

`npm run ledger:switches` on the sixteen as one commit: exit 0, none unexplained, none without a box.

**Next, cut and not delivered: `DEMO-PRACTICE-TESTS`,** sha256 `e9f5af100c5ebc3596d9f5dcc44dad7815e95f2be6f16f4df5deaabc0070a212`, from `4655ff5645ef` to `45eec0e36bce76fd663c82ce6cd15824626bfe16`. The full suite is running on all seventeen.

## 23 December 2026, 11:15 UTC: the final FIFTEEN, on the preview's new head

**Use this table.** The preview moved to `115ca35d26012fdd6fdef930eb950561e98a0aab`, tree `baffcf2b42c71847385b0b94ca86f241e6da54b7`, and now holds `main` `2e9ff54b9927`. Take all fifteen together, in this order.

| Patch (`slice-patches/`) | sha256 | Tree after, on `115ca35d2` |
| --- | --- | --- |
| `DEMO-TRUE-SCREENS-2` | `fad337501ef821d219dc48224fbcb8815bd495b17f84e00aaa89ee49beb97d77` | `57eb6b3d9c624e11e2e28f1c7653beeb940fd238` |
| `DEMO-WORK` | `d3ad1cbdef0c474c03fbd868e1e2d23e81455ae9b51c74049d6cbda7659355f8` | `7edcf4c20e98c2daa956ae51074fcaf1337cec99` |
| `DEMO-GOALS` | `da5f1bc7cb5797db7df928680f5806f4baa5d037267df5272b717a444e454b8a` | `ea9989cdb5bb255f3e2a1d83194455efc64d6441` |
| `DEMO-CLASSROOM` | `052b5a1bee4bec22fc07659c72cd38b271c8d21d89ae2cc2d44dff3cbce8859a` | `2253f941e5be8d8941c8f3d1259672757270aa27` |
| `DEMO-FULL-CLASS` | `d959bfb9f6b037341ffa0a6dcbf985722707b3d9d6e8a468f2f0a40f33dfba10` | `54d9f4876f24fb2bc674876a3d974e8fdfbd94b1` |
| `HELD-DEMO-WORDS-ON-115ca35d2` | `fed0aebc5e178dc7e77bdfd434bb11794cda515d0ad54c70f509cd7b6ef22c2d` | `143db5bcc09e23bda0b21dcb448dad24a6543cc7` |
| `HELD-DEMO-CI-LIST` | `c631f302f942f69bcfab2a742de4a5dd7e14f5f272fab7ebb2a3f5b9d72caad3` | `fe007b3a389ee6160a6865b4f2f6106485d8cdbc` |
| `HELD-DEMO-RESULTS` | `87cb3c6c06996618afc48bfeded30bc4b6b689c4d507095c78fe4f7a7ec51fb4` | `0d301256707c7cc3cd90305b4c494627a80d756c` |
| `HELD-DEMO-LAST-TWO` | `b1c80469451d13c7cf997277d2fb7603de09f94181da950fecd8b8a9b51699c2` | `dec2ced621d7f702b1db1ce204f0de3ff8ca3e24` |
| `DEMO-KEEP-ON-RELOAD` | `3d585217b815671e3770ea3ef0477f2855303b5f71b2db8a2711ab59c3110813` | `d3f21e22e803502340f1b72ec86229cdf27a27e6` |
| `DEMO-TWO-CHECKS` | `284f5044b04076a39b4220ee55278449cb3536088d2ce9abe0e175b1c3ce2d95` | `20bbdd875ec9f3118c16b14fbe3b1a8bb5196cee` |
| `DEMO-PATH` | `f944660402862dd923f8e0897f1453d5232d4d1047be729bbc34efbe82f73003` | `ceaa0669d53960ea582bac03458230365e73fe97` |
| `DEMO-COUNT-STUDENTS` | `db9029354be789f731cfcfe10778869cacbfb5aa5c9148a8c66ce9e7b6bf3769` | `da90991a718b9ce190cb46110bd5b7b50d9a77ba` |
| `DEMO-TWO-TARDIES` | `208c7c8cdbf6ae780a3670581d5bbbe0c94aade0fb5bd2021eb9e94d52bfc155` | `e75438128910ee882b046390e71ad63b96f4c257` |
| `DEMO-REAL-MIX` | `da4b916796e7884eb7db592a1ccc9a55f293abd48e5f053233b7ed409150e8f4` | `7d23a7ed04611989064997dd34813c4cb8098d55` |

On the older head `e8dc866bb163`, with `HELD-DEMO-WORDS` as it was, the last two end at `a906856a2cb38e431bcd489615478a185149b77f` and `a1381f75117c9d6d95a256d2a9e5d8696b2958a7`.

- **`HELD-DEMO-WORDS-ON-115ca35d2` is `HELD-DEMO-WORDS` cut again,** because the preview's README changed a line beside it. Every added and removed line is the same. The other fourteen have the same bytes as before.
- **`DEMO-TWO-TARDIES` is the audit's `CHANGE-6-TWO-TARDIES.patch`,** byte for byte.

**The audit, in full:** "Your Discipline check in demoEveryScreen.mjs (DEMO-CLASSROOM) passes with one tardy and one dress code, with nobody listed, and with a third mark. CHANGE-6-TWO-TARDIES.patch (sha256 208c7c8cdbf6) counts the class, both tardies and nothing else. It goes on after CHANGE-5-COUNT-STUDENTS.patch. With both on, the check is green in both views. I also confirmed that all 184 Path sessions were written by the server's own functions."

| Ran on the fifteen, on the new head | Result |
| --- | --- |
| `demoEveryScreen.mjs`, 1366 by 768, on the preview's own build | exit 0, 62 screens |
| The preview's own driver | exit 0 |
| `tests/tools`, CI's plain checks and the full platform suite | running now. The runs on the older head were stopped for this one, at about 5,200 tests with no failure |

**On the preview's newest head, `6816b351a`** (asked by the lanes lead, 10:50 UTC): the fifteen apply as they are and end at `c57a795bc1d2bc323f3c33bdaea4c078cdf6ac07`, confirmed here. `demoEveryScreen.mjs`: exit 0, 62 screens. `audit:theme-colors` is red on that head by itself, with the same lines. The goal lane's given-week patch does not apply whole there: `MyMathPathApp.jsx.json` (ledger), `fakeFunctions.js` line 1320 and `inertFirebase.mjs` line 6 stop it. The platform suite, `tests/tools` and the plain checks are running on that tree; the run on `115ca35d2` was stopped at 4,474 platform tests with no failure, its `tests/tools` and plain checks done, all exit 0 but `audit:theme-colors`.

**The audit's verdict on the fifteen, 10:50 UTC, in full:** "all fifteen are TAKE, DEMO-REAL-MIX (da4b916796e7) and HELD-DEMO-WORDS-ON-115ca35d2 (fed0aebc5e17) included. Every tree on 115ca35d2 matches. The preview has moved again, to 6816b351a, on main c9734b4b6: your fifteen apply there as they are and end at c57a795bc1d2. I am running the suite and CI's checks on that head, so yours on 115ca35d2 can finish as it is."

So the preview now holds that `main`, and the trial merge below is history.

### For the integrator: `main` `c9734b4b6bbe` into the preview, tried in scratch only

**22 files conflict, with these fifteen or without them: the same 22.** On the older head it was also 22. Sixteen are ledger, plan or workflow records and check lists. The code ones are `vite.config.js`, `src/app/student/next/StudentFrameChrome.js`, `src/components/liveChallenge/LiveChallengeStudent.jsx`, `scripts/lib/ciAreas.mjs`, and two tests, `newStudentViewSecureTest.mjs` and `teacherGuides.test.mjs`.

**Of the fifteen, only `HELD-DEMO-CI-LIST` touches a conflicted file,** `scripts/lib/ciAreas.mjs`. The clash there is near line 321; the patch's four lines are near line 50 and merge by themselves. I have resolved nothing.

### The goal lane's trial: `WEEKLY-PATH-TEACHER-SEES-THE-GIVEN-WEEK` cures the "0 of 4" tab

sha256 `05bde29887c0fcd6c7631c3dc354b0275f47b48a0ee264c1cc9a34416a10396d`. I put only its two files under `src/` on this build; its tests and the harness's `fakeFunctions.js` clash with the preview and were left out. `demoEveryScreen.mjs` then says "shows its fact now, so take it out of WAITING", and nothing else changes. The demo's stand-in already sends `goalsByStudentId`. When that patch lands, one line leaves the waiting list. **Its cut for the preview,** `WEEKLY-PATH-TEACHER-SEES-THE-GIVEN-WEEK-ON-PREVIEW-6816b351a` (sha256 begins `eca02b5eafe6`), applies whole on `6816b351a` with the fifteen on it; not built or tested here. It is held for the owner. **Whoever lands it must take the `'new A student → My Math Path'` line out of `WAITING` in `demoEveryScreen.mjs`, or that check goes red.** That lane's two held wording patches touch no words my checks read.

## 23 December 2026, 10:40 UTC: the whole set of FOURTEEN, and CI's other checks

**The set, in order:** the ten in the 08:05 table, `DEMO-TWO-CHECKS`, `DEMO-PATH`, `DEMO-COUNT-STUDENTS`, `DEMO-REAL-MIX`.

| Last two | sha256 | Tree on `19a69d6ac337` | Tree on `e8dc866bb163` |
| --- | --- | --- | --- |
| `DEMO-COUNT-STUDENTS` | `db9029354be789f731cfcfe10778869cacbfb5aa5c9148a8c66ce9e7b6bf3769` | `7aafc730a7ec9233b4b8bc690793d29b15798c70` | `9ef0162130065145bcf0763d0be4f42d81387cfe` |
| `DEMO-REAL-MIX` | `da4b916796e7884eb7db592a1ccc9a55f293abd48e5f053233b7ed409150e8f4` | `430e4e749fd52f212be6e2fb2a9db34f1dac98d7` | `48d2c15d0ba6e75a1e369b9498934218481b42e8` |

`DEMO-REAL-MIX` is the audit's fifth fault, cured now and not in the practice tests patch: two lines of `demoSchoolPath.test.mjs`, and it only adds. At least five students must have done just one session. Every student planned the whole week: red.

**Ran on all fourteen** (base `19a69d6ac337`, on UTC as CI does):

| Check | Result |
| --- | --- |
| `node --test tests/tools/*.test.mjs` | exit 0: 2,029 tests, 2,029 pass |
| `release:path:verify`, and the ten seed and release checks of `full-platform-suite.yml` (lines 493 to 531) | exit 0, each |
| `validate:authoring-v5`, `audit:assignment-authoring-boundary`, `audit:legacy-assignment-source`, `audit:answer-acceptance`, `lint`, `ledger:switches` | exit 0, each |
| `audit:theme-colors` | **exit 1, and exit 1 without these patches too,** on `19a69d6ac` and on `e8dc866bb`, with the same lines: fixed colours in `GoalEvidencePage.jsx` and `teacherHelp.css`. It is the preview's own. No patch here touches either file |
| `demoEveryScreen.mjs`, 1366 by 768, with the audit's name pattern | exit 0, 62 screens |
| Full platform suite | running now. The separate run on the eleven was stopped for this one |

**Not run by me:** CI's browser jobs and its emulator suites. For these files CI's planner names 84 browser jobs, because `ciAreas.mjs` changes. The audit is replaying the 22 of `student-teacher-journeys` first.

## 23 December 2026, 10:15 UTC: `DEMO-COUNT-STUDENTS`, the audit's change to `DEMO-PATH`

**Verdict, in full:** "DEMO-PATH f94466040286 is TAKE WITH CHANGE, for the pattern you asked me to break. You were right to doubt it: the false count is the 'Sessions per week' buttons, '4' then '5'. With them, 14 students pass as 15. My patch puts a student's name before the 4: it counts 0 with no sessions and 21 here, and the check is green in both views. CHANGE-5-COUNT-STUDENTS.patch, sha256 db9029354be7, put on last. Not a condition: your 'real mix' test still passes when every student is planned to do the whole week. I confirm the My Math Path tab fault on screen, and have told the lanes lead it is the product's."

Taken as it is: one line of `demoEveryScreen.mjs`, stricter than both older patterns. sha256 `db9029354be789f731cfcfe10778869cacbfb5aa5c9148a8c66ce9e7b6bf3769`, last, after `DEMO-PATH`. Tree on `e8dc866bb163`: `9ef0162130065145bcf0763d0be4f42d81387cfe`. On `19a69d6ac337`: `7aafc730a7ec9233b4b8bc690793d29b15798c70`. The green run in both views is the audit's; mine waits for the suite now running.

The "real mix" test is made stricter in the next patch (practice tests): at least five students must have done only one session. Every student planned to do the whole week is then red.

## 23 December 2026, 09:45 UTC: the audit's look back, `DEMO-TWO-CHECKS`

**Verdict, in full:** "Two of yours are weaker than they should be; tests only. One patch tightens both: CHANGE-4-TWO-CHECKS.patch, sha256 284f5044b040. It goes on last, on d69e00384b0c or fcb2b669ff6f. 1. harnessSchoolClock.test.mjs (DEMO-WORK): the entry for demoEveryScreen.mjs matches only the comparison's words, so turning the throw into a message, commenting it out, or adding '&& false' all pass. The patch matches the whole statement. 2. demoSchoolClassroom.test.mjs (DEMO-FULL-CLASS): the check that the live room shows each student's own tries was dropped. The patch puts it back. Please also name on your page that the preview's own copy of harnessSchoolClock.test.mjs is red on your tree (exit 1, demoEveryScreen.mjs only), and why the edit is the asked change. DEMO-WORK and DEMO-FULL-CLASS are TAKE WITH CHANGE until that patch is on; the other eight are TAKE."

**Both are right, and the patch is taken as it is.** Dropping the tries check was my mistake. The order is now: the ten, `DEMO-TWO-CHECKS`, then `DEMO-PATH`.

| Patch | sha256 | Tree on `19a69d6ac337` | Tree on `e8dc866bb163` |
| --- | --- | --- | --- |
| `DEMO-TWO-CHECKS` | `284f5044b04076a39b4220ee55278449cb3536088d2ce9abe0e175b1c3ce2d95` | `191390083c9839afa5e7a8e354cc5151ba72950f` | `eea9762b1497f169bdefeab6925d15003c7e6a73` |
| `DEMO-PATH` (same bytes) | `f944660402862dd923f8e0897f1453d5232d4d1047be729bbc34efbe82f73003` | `96a048edba2ce8309bedf1a2cafd676f639aa9cd` | `d3593f35f608d1b651d30b80165676ed03ca216b` |

Ran on the last tree: 3 of 3 and 7 of 7. The throw made a message, commented out, or given `&& false`: red each time. One try added to what the live room shows: red.

**An edited check, named:** the preview's own copy of `harnessSchoolClock.test.mjs`, before these patches, is red on this tree (exit 1), for `demoEveryScreen.mjs` only. That test wants every browser journey on the harness's school clock, or its own clock with a stated reason. `demoEveryScreen.mjs` sets no clock on purpose: it opens the preview as a visitor does, and stops unless the page itself reads a Wednesday at 11. So it is entered in the test's own list of exceptions, which is what the test asks for. Nothing else in the test is changed.

**Edits to checks, named patch by patch** (the lanes lead's rule of 09:21 UTC, "EDITING A CHECK").

Already on the preview: `harnessSchoolClock.test.mjs` line 33 (`DEMO-WORK`). Old: every browser journey uses the harness's school clock. New: `demoEveryScreen.mjs` may instead stop unless the page reads a Wednesday at 11, matched as a whole statement by `DEMO-TWO-CHECKS`. The preview's own copy on this tree: exit 1, at that one file and nowhere else.

`demoEveryScreen.mjs` is new in `DEMO-TRUE-SCREENS-2`, and these edit it:

| Patch | Old | New | As strict? |
| --- | --- | --- | --- |
| `DEMO-WORK` | Opened on the harness's clock | Opened on the real date; stops unless the page reads a Wednesday at 11 | Stricter: it checks the school's own clock |
| `DEMO-WORK` | Home in both views and Class grid could be empty | They must show their fact | Stricter |
| `DEMO-GOALS` | Goals could be empty | It must show its fact | Stricter |
| `DEMO-CLASSROOM` | Discipline: at least 20 students' names | "2 violations", and one tardy | **Different, not stricter: the names are no longer counted there** |
| `DEMO-CLASSROOM` | Lab students' names allowed | Not allowed, nor the Lab class, nor a condition on a student's page | Stricter |
| `DEMO-CLASSROOM`, undone by `DEMO-FULL-CLASS` | The class looked at: Period 3, then Period 1 for the live screens | Period 3 again | Same as first written |
| `DEMO-KEEP-ON-RELOAD` | | A reload keeps the work | Adds |
| `DEMO-PATH` | Weekly Path and one student tab could be empty | Weekly Path must show 15 students with a session; the tab still waits, for a stated product fault. The pattern that counts them now allows any white space | Stricter, but for the looser white space |

**The lanes lead also asked for the full suite on the eleven.** It is running now.

## 23 December 2026, 10:00 UTC: `DEMO-PATH`, My Math Path sessions. DELIVERED, to go after `DEMO-TWO-CHECKS`

One patch. **Its trees with `DEMO-TWO-CHECKS` under it are in the section above;** the table here is on the ten alone. sha256 `f944660402862dd923f8e0897f1453d5232d4d1047be729bbc34efbe82f73003`. Nine files, all under `tests/`; no server function changes, no first-load change.

| Base, with the ten applied | Tree before | Tree after |
| --- | --- | --- |
| `19a69d6ac337` | `fcb2b669ff6fb3eb956b480d25d2a9b43db63394` | `61ff406e8de0e7b5b3f6eb901aa9d2b5a7811ad9` |
| `e8dc866bb163` | `d69e00384b0c3342a598742b9bc9b81ea01855ab` | `9e24282da5d271a0002feda97f9d82bdd19da79e` |

- 184 sessions on 16 December, planned, dealt and marked by the server's own functions (`resolveWeeklyPathGoalSnapshot`, `startMyMathPathSession`, `issueNextQuestion`, `submitPathResponse`; read by the rules of `getTeacherWeeklyPathCompletions`). 160 on 13 January and 157 on 24 March.
- **Ran:** `demoSchoolPath.test.mjs`, 5 of 5. Six mutations red. A seventh, another publish day, changed nothing because the product always publishes on a Monday; the value itself removed is red. `demoEveryScreen.mjs` passes, 62 screens at 1366 by 768. Lint and the switch ledger exit 0.
- **Full platform suite, on the ten and this patch:** 22,508 tests, 22,506 pass, 0 fail, 2 skipped. It was not run with `DEMO-TWO-CHECKS` under it; the two test files that patch changes were (3 of 3 and 7 of 7).
- **The edited pattern was broken by itself:** the new `demoEveryScreen.mjs`, on an earlier build of the school without sessions, is red on Weekly Path in both views, "1 students with a session done, at least 15 expected". So the looser white space counts one student too many at most there. (That build also lacks the later patches, and the check is red for those too.)
- **Not run:** Firefox, Safari, phone sizes, the emulator suites, and Weekly Path's own buttons.
- **Still empty after it:** the teacher's My Math Path tab for one student (a product fault, in the polish notes), tests, contacts, questions, points.

**The audit's verdict on the ten, 23 December, in full:** "all ten are TAKE, read at 5ac5f6ef7. DEMO-KEEP-ON-RELOAD works on screen: a goal set as Devon stays through two reloads and the Back button, and Start fresh still begins a new day. HELD-DEMO-LAST-TWO is my patch line for line. Nothing is left from me. The lanes lead has the verdicts."

## 23 December 2026, 08:05 UTC: the audit's last two lines, and a reload keeps the work. The final ten

**Use this table.** The eight in the section below are unchanged; two follow them. **Take all ten together, in this order.**

On the preview's present head, `e8dc866bb163cac4f30ba8b0657a284ffa73b1c5`, tree `bdb38e843e613825e4cb472fdce22689d27a1e7c`:

| Patch (`slice-patches/`) | sha256 | Tree after |
| --- | --- | --- |
| `DEMO-TRUE-SCREENS-2` | `fad337501ef821d219dc48224fbcb8815bd495b17f84e00aaa89ee49beb97d77` | `e92e68132a7c30fa4250fe014f3d012e8678fb88` |
| `DEMO-WORK` | `d3ad1cbdef0c474c03fbd868e1e2d23e81455ae9b51c74049d6cbda7659355f8` | `e96614d8dcd4880779c7cd039b2ee7617cf60e65` |
| `DEMO-GOALS` | `da5f1bc7cb5797db7df928680f5806f4baa5d037267df5272b717a444e454b8a` | `9b270fee2f30b3fad3a7494475039201314ae7bf` |
| `DEMO-CLASSROOM` | `052b5a1bee4bec22fc07659c72cd38b271c8d21d89ae2cc2d44dff3cbce8859a` | `45877a385d22b07a506d59886d57688f21109cc6` |
| `DEMO-FULL-CLASS` | `d959bfb9f6b037341ffa0a6dcbf985722707b3d9d6e8a468f2f0a40f33dfba10` | `ed81769324e838b6773ec972669a5d01624482a0` |
| `HELD-DEMO-WORDS` | `644e10e206ffdeec3ea7c41af0b4709aae42ec5faa8feafebfc1b30a67e75b74` | `b04bbb5aa623ed85c918a752a11eff06fde0c373` |
| `HELD-DEMO-CI-LIST` | `c631f302f942f69bcfab2a742de4a5dd7e14f5f272fab7ebb2a3f5b9d72caad3` | `f96ea89e70727579f94846ab0b5d2d08e095d3b5` |
| `HELD-DEMO-RESULTS` | `87cb3c6c06996618afc48bfeded30bc4b6b689c4d507095c78fe4f7a7ec51fb4` | `d749cf4fd17546ac3d0b02a231598797c7693ad6` |
| `HELD-DEMO-LAST-TWO` | `b1c80469451d13c7cf997277d2fb7603de09f94181da950fecd8b8a9b51699c2` | `fe5bad927363f784bc448e7adbc8a6cefe3c8a35` |
| `DEMO-KEEP-ON-RELOAD` | `3d585217b815671e3770ea3ef0477f2855303b5f71b2db8a2711ab59c3110813` | `d69e00384b0c3342a598742b9bc9b81ea01855ab` |

On the audited base `19a69d6ac337`, the last two give `376f066c1a20447b3189d774747007d160005a21` and `fcb2b669ff6fb3eb956b480d25d2a9b43db63394`.

- **`HELD-DEMO-LAST-TWO` is the audit's `CHANGE-3-LAST-TWO.patch`,** line for line, and ends at its tree `fe5bad927363`. The start page now says "who has not started", and a goal set as Devon is on the teacher's Goals page at once. It is held because of the start page.
- **`DEMO-KEEP-ON-RELOAD`** (not held; four files under `tests/`). Start fresh now happens once, and then its word leaves the address. So a reload, or going back to that tab, keeps what the visitor has done.

| Run | Result |
| --- | --- |
| `demoEveryScreen.mjs`, with a new step: start fresh, do something, reload | Green. **Red on the build before it:** "what was done before it is gone" |
| `demoSchoolClock.test.mjs`, the same rule in Node | 3 of 3. Red with the rule taken out |
| The preview's own driver | Passes |
| The nine demo test files | All pass |
| Full platform suite, on all ten | 22,503 tests: 22,501 pass, 0 fail, 2 skipped |

### The lanes lead's questions, answered

1. **TEAMS, "five of six tabs empty": cured by `DEMO-CLASSROOM`, for Algebra II, Period 3 only.** All six tabs were opened there. **Routes & make-ups** lists 24 lesson parts and **Files** lists 10 lessons. **TEAMS gradebook** lists what the sync would send. **Sync** says "Linked, nothing sent yet". **Differences** and **Outlook** say that TEAMS has not been read yet, and what to press: with nothing read back, that is all a real district would see. Periods 1 and 5 still say "Not linked".
2. **Files, "Variables on Both Sides", all 30 with no grade: cured by `DEMO-WORK`,** not by `HELD-DEMO-RESULTS`. The class has now done it: 54 finalized grades, ready to export, and 3 held back.
3. **The Schedule change is in `DEMO-FULL-CLASS`,** not in `DEMO-CLASSROOM`. They land together.
4. **Under the held patch `CLASS-PAGE-COUNTS-ALL-SUPPORTS` the Class page's box should read 1** for Algebra II, Period 3, and 0 for the others: Oakley Garza alone has supports. That is worked out from the records; I have not run the two together.

## 23 December 2026, 07:10 UTC: the audit's two changes are in. The final eight

**Use this table. The hashes of `DEMO-FULL-CLASS` and `HELD-DEMO-WORDS` in the sections below are out of date.**

Base `19a69d6ac337a8436b14f5acb0e360b5da55474e`, tree `2218ea57057229eabe2fd875af909754431afdaa`. **Take all eight together, never part.**

| Patch (`slice-patches/`) | sha256 | Tree after |
| --- | --- | --- |
| `DEMO-TRUE-SCREENS-2` | `fad337501ef821d219dc48224fbcb8815bd495b17f84e00aaa89ee49beb97d77` | `8be2b67d0342317310b3ece665fcba40f62a6e3b` |
| `DEMO-WORK` | `d3ad1cbdef0c474c03fbd868e1e2d23e81455ae9b51c74049d6cbda7659355f8` | `9ac7420e5a14008194b489cd19ae6e6a4eeca9bf` |
| `DEMO-GOALS` | `da5f1bc7cb5797db7df928680f5806f4baa5d037267df5272b717a444e454b8a` | `7def53f690d789837459b72fdbf65c8fb4512e69` |
| `DEMO-CLASSROOM` | `052b5a1bee4bec22fc07659c72cd38b271c8d21d89ae2cc2d44dff3cbce8859a` | `cc43451faf397a656c2542f72128c5d305e7436d` |
| `DEMO-FULL-CLASS` | `d959bfb9f6b037341ffa0a6dcbf985722707b3d9d6e8a468f2f0a40f33dfba10` | `9741992a65339827477cbd16141c383dcdca3d1f` |
| `HELD-DEMO-WORDS` | `644e10e206ffdeec3ea7c41af0b4709aae42ec5faa8feafebfc1b30a67e75b74` | `9d85bf15baac13cd2409c10277394fa1239a6647` |
| `HELD-DEMO-CI-LIST` | `c631f302f942f69bcfab2a742de4a5dd7e14f5f272fab7ebb2a3f5b9d72caad3` | `5ba6bec3ed9127597ba56ea9ebed9c91179fa845` |
| `HELD-DEMO-RESULTS` | `87cb3c6c06996618afc48bfeded30bc4b6b689c4d507095c78fe4f7a7ec51fb4` | `af3ed81819575fb7e414f67acdbf4cc6b247a0ad` |

The preview has moved one commit, to `e8dc866bb163`, a line of its README. All eight apply there too, in order, and end at tree `d749cf4fd17546ac3d0b02a231598797c7693ad6`.

**What changed since the audit read them**
- **Change 1 is in `DEMO-FULL-CLASS`,** as the audit allowed, so `DEMO-CLASSROOM` keeps the hash it read. Setup → Schedule now reads Period 3 Algebra II and Period 5 Honors, opened at 1366 by 768. Both plan notes are held empty.
- **Change 2 is in `HELD-DEMO-WORDS`, with new times.** The bells moved, so the exit ticket now does follow the Warm-Up: the Warm-Up is open until 11:20, and the exit ticket from 11:20 to 12:05. One more stale line went: "the same made-up ones for every student", about goal skills.

**Why the chain does not end at the audit's tree `29ba8c245491`:** that tree is without the fifth patch, and has the old times.

**The suite cannot run on `main` at `2e9ff54b9927`.** The demo school is not on `main`, and the preview does not hold that `main` yet: a trial merge of the two stops on 20 files, all of them without these patches as well. It is the integrator's merge. The suite runs on the preview's base instead.

| Run | Result |
| --- | --- |
| The five demo test files that build the school or hold its words | 7, 13, 5, 1 and 3, all pass |
| Period 5 set back to Standard; a note reading "Has ADHD." | Red each time |
| `demoEveryScreen.mjs`, and the preview's own driver | Pass |
| Switch ledger, `--base 19a69d6ac` | Exit 0 |
| Full platform suite, on these eight | 22,503 tests: 22,501 pass, 0 fail, 2 skipped |

## 23 December 2026, 06:15 UTC: the class of thirty is at work as the demo opens

**Ruled by the lanes lead:** different times for Periods 1 and 3 stay, and the class a visitor finds at work must be the full one.

| | |
| --- | --- |
| Home, at 11:00 | Algebra II, Period 3 (10:15 to 11:10): 30 students, 26 at work, 4 not started |
| Period 1 | 11:15 to 12:10. **Its Warm-Up is open already,** from 10:55 to 11:20, and then its exit ticket, so Devon's walk on the start page still works at once |
| Conduct | The two tardies are Period 3's, at 10:17 and 10:19, before those students answered anything |

**Why not simply swap the two:** a Warm-Up cannot be opened outside its own class period, not even by the teacher (`resolveWarmupClose`). Devon's first step would have failed. A Warm-Up may open some minutes before the bell, so Period 1's does.

**The cost:** the big class has 10 minutes left when the demo opens. From 11:15 Home shows Period 1, with four of twelve started.

### All the patches now, in order

Base `19a69d6ac337a8436b14f5acb0e360b5da55474e`, tree `2218ea57057229eabe2fd875af909754431afdaa`. The first four are unchanged. **`HELD-DEMO-WORDS` is cut again; its hash in the sections below is out of date.** The other two held patches have the same hashes and new trees.

| Patch (`slice-patches/`) | sha256 | Tree after |
| --- | --- | --- |
| `DEMO-TRUE-SCREENS-2` | `fad337501ef821d219dc48224fbcb8815bd495b17f84e00aaa89ee49beb97d77` | `8be2b67d0342317310b3ece665fcba40f62a6e3b` |
| `DEMO-WORK` | `d3ad1cbdef0c474c03fbd868e1e2d23e81455ae9b51c74049d6cbda7659355f8` | `9ac7420e5a14008194b489cd19ae6e6a4eeca9bf` |
| `DEMO-GOALS` | `da5f1bc7cb5797db7df928680f5806f4baa5d037267df5272b717a444e454b8a` | `7def53f690d789837459b72fdbf65c8fb4512e69` |
| `DEMO-CLASSROOM` | `052b5a1bee4bec22fc07659c72cd38b271c8d21d89ae2cc2d44dff3cbce8859a` | `cc43451faf397a656c2542f72128c5d305e7436d` |
| `DEMO-FULL-CLASS` | `dc85d1bca27aeba7ac900ff4718a97eadbe14426ba125cc028185713a72d4510` | `90cec631c48bdf7cffe76d43cc2c2b69543ec624` |
| `HELD-DEMO-WORDS` | `2df7d09d6b40dc94d9168b35092986e388734f597b6c98c99fc6b6622ac9acc2` | `ef0014d9ac5eb4094c58f7845df2ac2007c6012b` |
| `HELD-DEMO-CI-LIST` | `c631f302f942f69bcfab2a742de4a5dd7e14f5f272fab7ebb2a3f5b9d72caad3` | `ec986c1ef4392986716d8b5ab0b5bb8fca3e580e` |
| `HELD-DEMO-RESULTS` | `87cb3c6c06996618afc48bfeded30bc4b6b689c4d507095c78fe4f7a7ec51fb4` | `c280a7746c7703b94dba0022b6994f3c4c72c815` |

### The supports count on the Class page reads 0, not 1

I opened it, as asked. The two counts measure different things:
- **Readiness, "Students with supports": 1.** It counts any support.
- **Class page, "Inclusion supports": 0.** It counts only students marked for **inclusion** (`inclusionStatus`).

Making it read 1 would mean marking Oakley Garza for inclusion, which the ruling on 5.3 took out. **Recommended: leave it. 0 is true.**

### What ran

| Run | Result |
| --- | --- |
| `demoEveryScreen.mjs`, 62 screens, 1366 by 768 | Green |
| The preview's own driver, Live Challenge included | Passes |
| `demoSchoolClassroom` 6, `demoSchoolWork` 13, `demoSchoolGoals` 5, `demoSchoolResults` 1, `demoSchoolSupportWords` 3 | All pass. The video school's records are unchanged |
| The two classes swapped back; the early Warm-Up taken out; the exit ticket opened too soon | Red each time |
| Full platform suite, on all eight | 22,502 tests: 22,500 pass, 0 fail, 2 skipped |

## 23 December 2026, 05:55 UTC: two faults the lanes lead passed on

| Patch, on top of the six below | sha256 | Tree after |
| --- | --- | --- |
| `HELD-DEMO-RESULTS`, **held for the integrator** (`scripts/lib/previewReviewMyWork.mjs`, with its test) | `87cb3c6c06996618afc48bfeded30bc4b6b689c4d507095c78fe4f7a7ec51fb4` | `9efff05a0d6526e790d94c24a1618810500533d3` |

1. **"Your answers could not be loaded right now": fixed.** It hit every student with a closed lesson that has Practice, not one. The bundle had no `createHash`; it now uses the one Live Challenge uses. `demoSchoolResults.test.mjs` opens every closed lesson's results for every student who was given it: red before, green after. On screen, Quinn Adler's Remainder & Factor Theorems shows its answers (Assignments → Can reopen → › → My answers, 1366 by 768).
2. **Families → Message a family: no error on the preview's own build.** The preview has answered `familyOutreach`, sending nothing, since `19a69d6ac`. The error is what the harness says when it is built any other way. If it was seen on the preview's own command, please send the address.
3. **TEAMS:** with `DEMO-CLASSROOM`, Algebra II, Period 3 is linked. All six tabs were opened: Routes lists 24 lesson parts, Files lists 10 lessons, and Differences, Outlook and the TEAMS gradebook say TEAMS has not been read yet and what to press.

Ran after this change: the new test, `ciPlan`, `testsAffected`, lint on both files, and the pages above. **The full suite was not run again.**

## 23 December 2026: group 5 is built, in four patches and two held

**Everything the owner approved for the demo school in group 5 is in these patches.** All of it is in the preview's school only. His video school keeps every record it had: 702 records, one hash, held by a test.

### What a visitor now finds

| Question | On screen |
| --- | --- |
| 5.1 | The demo opens on the most recent school Wednesday, 11:00, Texas time, on any date and from any time zone. The next day it starts fresh by itself |
| 5.2 | Goals shows the chosen class. Algebra II, Period 3: 30 students, 18 set a goal, 1 reached it, 6 not yet, 11 running. A goal a visitor sets as Devon is there too |
| 5.3 | One student with a support plan, Oakley Garza: the five supports, by name. The report reads "Service expectations: None recorded" |
| 5.4 | Conduct, Period 1: two tardies, nothing else |
| 5.5 | No Algebra II Lab class anywhere |
| 5.6 | Algebra II, Period 3 has TEAMS section 21013/03, typed. Sync says "Linked, nothing sent yet"; Differences says it "has not been read yet" |
| Slice 2 | Home opens on a class at work (10 working, 2 not started). Six earlier lessons and the preview's seven are done by their whole classes, some students part way |
| Speed | A fresh school opens in 2.5 seconds, where the video school takes 6.3. With the processor slowed four times: 5.6 seconds, against 24 before |

**Nothing here was typed as a result.** Each answer, goal, tardy, grade change and TEAMS section went through the server's own function, dated that day. If the server refuses one, or marks it otherwise than the plan says, the demo does not start.

### The patches, in this order

Base: `claude/preview-new-student-view` at `19a69d6ac337a8436b14f5acb0e360b5da55474e`, tree `2218ea57057229eabe2fd875af909754431afdaa`. Each applies on the one before.

| Patch (`slice-patches/`) | sha256 | Tree after |
| --- | --- | --- |
| `DEMO-TRUE-SCREENS-2` | `fad337501ef821d219dc48224fbcb8815bd495b17f84e00aaa89ee49beb97d77` | `8be2b67d0342317310b3ece665fcba40f62a6e3b` |
| `DEMO-WORK` | `d3ad1cbdef0c474c03fbd868e1e2d23e81455ae9b51c74049d6cbda7659355f8` | `9ac7420e5a14008194b489cd19ae6e6a4eeca9bf` |
| `DEMO-GOALS` | `da5f1bc7cb5797db7df928680f5806f4baa5d037267df5272b717a444e454b8a` | `7def53f690d789837459b72fdbf65c8fb4512e69` |
| `DEMO-CLASSROOM` | `052b5a1bee4bec22fc07659c72cd38b271c8d21d89ae2cc2d44dff3cbce8859a` | `cc43451faf397a656c2542f72128c5d305e7436d` |
| `HELD-DEMO-WORDS` | `fea772f5cd4d778f1e2e8770710f7c9eeec2b32a06c89e314f86a2b15e863ade` | `dc6e9ca51b0e6ce4da7dc9cbfd65664a0d2b8a8a` |
| `HELD-DEMO-CI-LIST` | `c631f302f942f69bcfab2a742de4a5dd7e14f5f272fab7ebb2a3f5b9d72caad3` | `05bc0e98a7450fe9a56ff556da95b01aec40e526` |

`DEMO-TRUE-SCREENS-2` replaces `DEMO-TRUE-SCREENS`, and `DEMO-WORK` replaces `DEMO-EARLIER-LESSONS.draft`. The CI list also applies alone on `main` at `e9327740c`, giving tree `5d2a1b46052c7e40a5c7e1752fcd3ef9232fb3db`.

| Patch | What is in it |
| --- | --- |
| `DEMO-TRUE-SCREENS-2` | Slice 1 again, with everything in it behind one preview-only flag, as ruled. A student's Tests page no longer shows a red error. The pin on the video school's records |
| `DEMO-WORK` | Slice 2, and the clock for 5.1. The school is made when the preview starts, and the page loads it |
| `DEMO-GOALS` | 5.2. The preview runs the server's own two goal files in the page, as it already does for Live Challenge |
| `DEMO-CLASSROOM` | 5.3, 5.4, 5.5, 5.6, and Periods 1 and 3 at different times |
| `HELD-DEMO-WORDS` | **Held for the integrator.** `scripts/lib/demoSchoolPreviewPage.mjs`, `docs/preview/README.md` and one number in `scripts/preview-new-student-view-drive.mjs`. The start page says how the demo opens, and its lines on Goals and Oakley's class become true |
| `HELD-DEMO-CI-LIST` | **Held for the integrator.** `scripts/lib/ciAreas.mjs`: four lessons join `DRIVER_LESSONS`, one of them missing before this work |

`scripts/demo-school.mjs` needed no change. **Until the words are applied, the start page is wrong in three places:** it says class is going on for Oakley, that Goals shows a made-up class, and that Start fresh is needed each day. **Until the number is applied, the preview's driver stops at the Library. Until the list is applied, `ciPlan.test.mjs` stays red**, as it is on the base.

### For the lanes lead to decide

1. **Different times for Periods 1 and 3 cost the full class at work.** Period 3 (30 students, 21 of them at work) now meets at 11:55, so the class a visitor sees working is Period 1, with 12. I followed the ruling. The other way is to let both meet at once, as before.
2. **The whole of slice 1 is preview-only now, not only the six texts.** So the video school still shows our test tool's words on Tests, and the three invented names on Failure notices. If the owner wants the better screens in his video too, it is one flag.
3. **The "most recent" Wednesday is counted when the preview is started.** A preview left running for weeks keeps its day.

### Empty screens: 4 of the 19 now filled

Home as it opens (both views), Class grid and Goals. Still empty: 9 that wait for My Math Path sessions, practice tests, contacts, points and questions, and 6 that wait for decision 69 (B).

### What ran

| Run | Result |
| --- | --- |
| `demoEveryScreen.mjs`, both views, 62 screens, 1366 by 768, on the real evening date in the break | Green, at `DEMO-CLASSROOM` |
| `demoSchoolWork`, `demoSchoolGoals`, `demoSchoolClassroom`, `demoSchoolClock`, `demoSchoolSupportWords` | 13, 5, 5, 3 and 3, all pass |
| Each new test with its piece taken out (20 mutations) | Red every time. One survived at first (the Goals dates), and that test was made stronger |
| The school made for three Wednesdays (16 December, 13 January, 24 March) | Every lesson falls on a day with class |
| The school made twice for one day | Identical |
| Devon answers in one tab, the teacher watches in another | Home went from 10 to 11 working in about 3 seconds |
| Full `npm run test:platform`, with all six patches | 22,500 tests: 22,498 pass, 0 fail, 2 skipped. Run before one line of the driver script below was changed; no test reads that line |
| `scripts/preview-new-student-view-drive.mjs`, with all six patches | Passes: the first hour, both students at laptop and phone size, and a whole Live Challenge. It counts the Library's lessons, 13 before and 19 now |
| Memory of the preview page | 71 MB, against 36 MB for the video school just started. No need to keep fewer answers |
| `npm run lint` | Exit 0 |
| Switch ledger, `--base 19a69d6ac` | Exit 0. No file under `src/` or `functions/` changed |

**Server functions run, unchanged:** `ingestStudentSubmissions`, `overrideStudentResponseGrade`, `setTeamsSyncSections`, `updateMyMathPathMasteryFromEvidence`, `suggestMyGoals`, `setMyGoal`, `getMyGoal`, `getGoalEvidenceReport`, `recordDisciplineIncident`. **First load:** no product file is touched, so it is unchanged; it was not measured.

**The browser runs** were in a network with only this machine in it, so nothing could leave. That is this lane's own block, not the shared rig, and `in.sh` was never used.

**Not run:** the emulator suites, the video-school journeys, Firefox and Safari. The teacher's screens were opened at phone size on Home only.

**To know:** the preview takes about 30 seconds longer to start. The school is 1.5 MB to send and about 20 MB once open.

## 23 December 2026: slice 2, the first part, built in scratch (a draft)

**Not ready to apply: nothing shows it on a screen yet.** That needs files the integrator has not cleared.

**What it makes.** Six earlier lessons, done by the demo's own students over the last five weeks. Each answer is sent, as that student and dated that day, to the server's own `ingestStudentSubmissions`. The grade, the kept answer and the evidence are what the server wrote. If the server refuses an answer, or marks it otherwise than the plan says, the build stops.

| Class | Lessons |
| --- | --- |
| Algebra II, Period 3 | Factoring Polynomials; Radical Expressions; SAT-Style Practice: Polynomials (the demo's own) |
| Algebra I, Period 1 | Properties of Integer Exponents; Geometric Sequences and Exponential Functions |
| Algebra I, Period 5, **now Honors** | Properties of Integer Exponents, Honors |

| | |
| --- | --- |
| Patch | `slice-patches/DEMO-EARLIER-LESSONS.draft.patch` |
| sha256 | `de223b06448c452528133926af370d19d42ebb12a17d09c71ce50c96b0fe7116` |
| Base | the preview at `adf44521d7390b09b664e1530e9fb0ab2689c80a` **plus `DEMO-TRUE-SCREENS.patch`**, tree `52466468d7006f21e100938de62d08b23db9bac5` |
| Tree after | `dba0552e624c69763ed9ecefa1ad752c41784aab` |
| On the preview's newer head | both patches apply, in order, to `19a69d6ac337a8436b14f5acb0e360b5da55474e`. Not run there |
| Files | New: `tests/browser/teacherWorkflow/demoWork/` (`answers.js`, `build.mjs`, `examPractice.js`, `plan.js`, `server.mjs`) and `tests/platform/demoSchoolWork.test.mjs`. Changed: `previewServer/firebase.js`, which was cleared for slice 1 |

**A change from the design:** Slopes of Perpendicular Lines is replaced by Geometric Sequences, because the first asks for hand-drawn graphs, which this lane has no honest way to answer yet.

**A fault found and mended in `previewServer/firebase.js`.** The server may update a record as `field, value, field, value`. The stand-in database took only the other form, and wrote rubbish without an error. Live Challenge, the only server file the preview runs through it today, never uses that form.

**What ran**

| Run | Result |
| --- | --- |
| `demoSchoolWork.test.mjs` | 7 of 7, about 20 seconds |
| The same with each of four things broken (the Honors class, a wrong choice's explanation, the number of tries, the database mend) | Red each time |
| The four other demo test files and `teacherHarnessFakes` | 36 of 36 |
| `oxlint` on the files | Clean |

**Not run:** the full suite, any browser, any emulator.

**To know before it goes in**
- **Size.** The school's records grow from 2.9 MB to about 15 MB, because every student's answers are kept. How a page carries that has not been measured.
- **Time.** About 20 seconds more when the demo is started.
- **`DRIVER_LESSONS`** must gain the lessons, in `scripts/lib/ciAreas.mjs`.

**Still to build in slice 2:** Period 1 at work today, Period 5's lesson of today, evidence for the other 20 students' Remainder & Factor Theorems, the hand-typed grades of `demoSchoolStates.js`, a grade a teacher changed twice, and putting it all on the page.

**Files slice 2 still needs cleared**
- Under `scripts/`: `demo-school.mjs`, `lib/demoSchoolPreviewPage.mjs`, `lib/ciAreas.mjs`
- Under `tests/browser/teacherWorkflow/`: `fakeFirestore.js`, `demoSchoolStates.js`, `demoSchoolAlgebraTwo.js`. They were in the design's list, not in slice 1's.

## 23 December 2026, 03:25 UTC: what audit two asked for on slice 1

**Verdict:** TAKE, for the preview branch (`claude/lane-audit-two`, first row for `b16400051eec`).

### 1. The failing test put down to a built demo folder

- **File:** `tests/platform/deploymentVouches.test.mjs`
- **Name:** "the places this repository ignores are the allowed ones: a checkout as built here has nothing else ignored"
- **Why:** the folder `dist-demo-school/`, which `npm run demo:school` builds, is in `.gitignore` but not in that test's allowed list (`IGNORED_PLACES`). The folder must be at the root of the same checkout, with files in it.

Run again now, that one test only:

| Checkout | `dist-demo-school/` there | Folder moved away |
| --- | --- | --- |
| Untouched base `adf44521d` | **fails**, naming `dist-demo-school/` | passes |
| With slice 1 | **fails**, the same way | passes |

The other two failures, for the record: `tests/platform/ciPlan.test.mjs`, "every lesson a browser driver, fixture or helper names is in DRIVER_LESSONS" (fails on the base too, a real fault, raised for the integrator); and `tests/platform/testsAffected.test.mjs`, "over past pull requests, the affected set includes every test changed alongside the code (known gaps named)" (fails on the base in a short clone, passes with a longer history).

### 2. New words, to apply together with the patch

Line numbers are the preview's at `671bd33de829`. **These are true until slice 3,** when students have goals. They change again then.

**`scripts/lib/demoSchoolPreviewPage.mjs`, line 66.** Today:

```
<li><b>Grading</b> → <b>Mastery</b> → <b>Goals</b>: the goals a class set. That class is made up and the same whichever class you choose. It does not include Devon, Yael or Oakley, or a goal you set as one of them.</li>
```

New:

```
<li><b>Grading</b> → <b>Mastery</b> → <b>Goals</b>: where a teacher sees the goals a class set. No student in this school has one yet, and a goal you set as Devon, Yael or Oakley does not show here.</li>
```

**`docs/preview/README.md`, line 97, the last sentence.** Today:

```
The teacher's page of goals (**Grading** → **Mastery** → **Goals**) shows a different made-up class, the same whichever class you choose.
```

New:

```
The teacher's page of goals (**Grading** → **Mastery** → **Goals**) shows the class you choose. No student has a goal there yet, and one you set as a student does not reach it.
```

**Also out of date, not asked for:**

- `docs/preview/README.md`, line 65. Today: `The goals a class set (Mastery → Goals)`. New: `The teacher's page of goals, with none set yet (Mastery → Goals)`. **Its picture, `laptop-first-hour-6-goals.jpg`, shows the old class** and needs taking again; `after-2-goals.jpg` beside this lane's design is the page as it is now.
- `docs/preview/elements.md`, line 50. Today: `The teacher's page is in: Grading → Mastery → Goals, on a made-up class of its own.` New: `The teacher's page is in: Grading → Mastery → Goals, for the class you choose. No student has a goal yet.`

## 23 December 2026: slice 1 is ready for audit

**What it does.** The demo school stops showing four of its five untrue things. The fifth, Attendance in the school break, is left for the owner (question 2).

| Screen | Before | Now |
| --- | --- | --- |
| Tests, both views [picture](../../plans/2026-12-22-demo-sample-work/after-1-tests.jpg) | Our test tool's error text | "No secure exam sessions yet". **Create session** answers "This is not part of the demo school." until slice 4 |
| Goals [picture](../../plans/2026-12-22-demo-sample-work/after-2-goals.jpg) | Twelve invented students, whichever class was chosen | The chosen class, by the server's own rule: "30 students in the class. 0 set a goal". **True but empty until slice 3** |
| Failure notices [picture](../../plans/2026-12-22-demo-sample-work/after-3-failure-notices.jpg) | Three people not in the school, and a TEAMS reading | "This class is not linked to TEAMS yet", by the server's own rule |
| A support plan, and its report | "IEP amendment (synthetic)" | "Support plan, amended"; no condition named |

| | |
| --- | --- |
| Patch | `slice-patches/DEMO-TRUE-SCREENS.patch` (it holds the every-screen check, so the draft patch is removed) |
| sha256 | `b16400051eec6ffc8304aeaf0fbe7f777259ff65e160af5d74ec824dfccd1a17` |
| Base | branch `claude/preview-new-student-view`, commit `adf44521d7390b09b664e1530e9fb0ab2689c80a`, tree `036f7f6fc50c4cc5aa0903b902b43fdfd427c149` |
| Tree after | `52466468d7006f21e100938de62d08b23db9bac5` (rebuilt from the patch and equal) |
| On the preview's newer head | applies cleanly to `e8a998768344799f0751cbd1fcaae8b3d27a05bb`, giving tree `14173b32e303faea7c8baccb75b36a2e71ec1821`. **Not run there** |
| Files | `package.json` (one script line); `demoSchool.js`, `fakeAdminScreens.js`, `fakeFunctions.js`, `fixture.js`, `goalFunctions.js` and the new `demoEveryScreen.mjs` under `tests/browser/teacherWorkflow/`; the new `tests/platform/demoSchoolSupportWords.test.mjs` |
| Cleared but not needed | `previewFunctions.js`, `previewServer/firebase.js` |
| **Outside the cleared list** | `tests/platform/demoSchoolSupportWords.test.mjs`, a new file of this lane's |
| Server functions | None changed, none added |
| First load | Not measured: nothing under `src/` or `functions/` changes |
| Switch ledger | `node scripts/switch-ledger.mjs --base` the parent: exit 0, nothing to record |

**Why it is not cut on `main` `5f52032a5c5c`, as the last message asked:** the demo school is not on `main`. Its `demoSchool.js` and `goalFunctions.js` do not exist there. The base is the earlier ruling's.

**#901 and `fixture.js`.** Pull request 901 already conflicts with the preview's own demo lines there, in two places, with or without this slice. This slice adds no conflict: the conflicting text is the same. Whoever joins them keeps both blocks.

**What ran** (on the base above)

| Run | Result |
| --- | --- |
| `npm run test:demo-school:screens`: 62 screens, both views, 1366 by 768 | Green. Red before the change, on the first four rows above. 19 screens are still empty, each listed with what it waits for |
| `demoSchoolSupportWords.test.mjs` | 2 of 2. Each goes red with its own fix taken out |
| The check's guard against outside requests | Red when the page calls out |
| The plain test school's records, without `&demo=1` | Identical before and after |
| `npm run test:platform`, whole | 22,399 tests: 22,394 passed, 3 failed, 2 skipped |
| `npm run lint` | Exit 0 |
| `demoSchoolJourneys.mjs`, on the built preview | Two steps of Shot 1 fail; the rest pass. Shot 1 fails the same way on the untouched base |

**The three platform failures** all fail on the untouched base too. `DRIVER_LESSONS` is the fault already raised for the integrator. The other two were this machine (a built demo folder, and a short git history) and pass once those are gone.

**The rig.** Final browser runs were behind two blocks, as the integrator requires: the page's own guard, and a network namespace with only loopback. That lane's `block.mjs` was not used; the check carries its own guard of the same kind. One addition: in such a namespace Chromium says it is offline, and the new teacher view then shows "This device is offline", so the scratch runner tells the page it is online. My runs of 22 December were not behind the rig.

**Not run:** the emulator suites and the other browser journeys. No workflow runs the new browser check until the integrator adds it.

**Words that are now out of date**, in files not cleared: the start page (`scripts/lib/demoSchoolPreviewPage.mjs`) and `docs/preview/README.md` still tell visitors that Goals shows a made-up class. They should change when this is applied. Applying slice 3 soon after matters, because Goals is empty until then.

## 23 December 2026: the evidence lane's three additions are in slice 2

From `docs/handoffs/lanes/demo-evidence-screens.md` on `claude/lane-demo-evidence-screens` at `0c257c87c16a`. In the design, section 2:
- **Evidence events for all 30 students.** Planned.
- **One lesson with SAT-style questions.** Planned as a short practice of the demo's own. I compiled every Algebra lesson in `teacher-import-jsons/`, except the files with "District" in the name: only Honors lessons carry exam-style questions.
- **One Honors class. Waits for the owner** (question 8).

The last two show nothing until product fixes land: the evidence lane's patches 2 and 3.

## 22 December 2026, 23:20 UTC: the teacher-data polish lane's list, answered in the design

- **Algebra II work:** the demo school has it (42 question records, seen on the preview). "0 Algebra II question records" is the plain test school on `main`. Two more Algebra II lessons come in slice 2.
- **Its other states** are placed in slices 2 and 4 (design, section 2).
- **Two faults raised for the integrator, not fixed:** the demo does not open with Plane Space on (reported by together-tester two; not reproduced here), and one lesson is missing from `DRIVER_LESSONS`. That test was run here and is red on the preview `adf44521d` and on the integrator's branch `26175204c`.
- **One file added to the clearance list:** `scripts/lib/ciAreas.mjs`, for slice 2.

## 22 December 2026: the check that opens every teacher screen, built in scratch

**Superseded:** this draft is now part of `DEMO-TRUE-SCREENS.patch`, above, and its own file is removed.

| | |
| --- | --- |
| Patch | `slice-patches/DEMO-EVERY-SCREEN.draft.patch`, one new file: `tests/browser/teacherWorkflow/demoEveryScreen.mjs` |
| sha256 | `340bcddb0f07dd0c3cad2d323ee1cc50dc8e67ba6c8f2fcb80dcd6547a35a256` |
| Base | branch `claude/preview-new-student-view`, commit `adf44521d7390b09b664e1530e9fb0ab2689c80a`, tree `036f7f6fc50c4cc5aa0903b902b43fdfd427c149` |
| Tree after | `20bf6c8c9a27885b22958d8e16229794d2b0c986` |
| Server functions, first load | None changed; nothing under `src/` or `functions/` |
| Switch record | Not made yet; it comes with the finished slice |

**What it does.** Opens 62 screens in both teacher views at 1366 by 768, on a school Wednesday, in about a minute. The list of screens is the app's own, so a new screen with no entry fails. *Untrue* always fails. *Empty* fails unless the screen is on a list that says what it waits for, and a listed screen that fills up fails until its line is removed. It refuses to start if any of its facts would pass on a blank page.

**Run on today's preview: red**, on Tests (both views), Failure notices, Goals and the "(synthetic)" support plan. 18 more are empty and listed as waiting: 6 for decision 69 (B), 12 for slices 2 to 5. No other screen failed. `npm run lint` on the new file: exit 0, no warnings.

*Correction:* this page's first version (`cc74154e0`) said "Lint: clean" before lint had run. It has run now, two style warnings were fixed, and the patch was cut again on the newer preview commit above, built and checked there.

**Not done.** Attendance during the break is not checked (the owner's question 2). Beyond the blank page, no single fact has been broken on purpose yet.

## 22 December 2026: the design page is ready; no seed data written

**Design:** `docs/plans/2026-12-22-demo-sample-work-design.md`, with 26 pictures beside it.

**Found**
- Grades, Class grid, the Mastery matrix and Item Analysis hold real graded work. About half the other teacher screens are empty.
- Untrue, or showing our own machinery: Tests (prints the test harness's error), Failure notices (three names not in the school, and a TEAMS reading for a class that is not linked), Goals (the same invented class for every class), Attendance in the break, and "(synthetic)" on a support plan.
- Students, Readiness, Learning Profile and Demand & Complexity cannot be filled by any seed: decision 69 (B), a product fault still with the owner.
- `claude/lane-demo-district-sample-work` does not exist on the remote.

**Trial, in scratch only:** the server's own mastery, goal, goal report, practice test and Path session functions run unmodified over the made-up school. Not tried: submitting a Path answer, finishing a test, a Test Cycle, a goal over four weeks.

**What ran**

| Run | On | Result |
| --- | --- | --- |
| The three demo test files (`demoSchoolSeed`, `demoSchoolFixture`, `demoSchoolStates`) | preview `11e828a6e` | 20 of 20 |
| `npm run test:demo-district-seed:emulator` (holds the PIN, passcode and hash search) | integrator's branch `bed2fbb92`, with `main`'s functions packages | 7 of 7, 50 s |
| The walk: both teacher views, 1366 by 768, mouse and keyboard, a fresh school | preview `11e828a6e`, built | Done |

**Not run:** the full platform suite, lint and builds of this branch (it changes documents only), and `demoSchoolJourneys.mjs`.

**Waiting for**
1. The integrator's word, by file, on the list in the design's section 4. `scripts/demo-school.mjs`, `scripts/lib/demoSchoolPreviewPage.mjs` and `scripts/lib/ciAreas.mjs` are the ones in his area.
2. The owner's answers.

(The base is settled: the preview branch. See the rulings.)

## Verdicts and rulings received

- **23 December 2026, 07:43 UTC, the lanes lead, the audit's FINAL verdicts at `415b31c50`:** "TAKE: DEMO-TRUE-SCREENS-2, DEMO-WORK, DEMO-GOALS, DEMO-FULL-CLASS d959bfb9f6b0, HELD-DEMO-CI-LIST, HELD-DEMO-RESULTS; DEMO-CLASSROOM only together with DEMO-FULL-CLASS; HELD-DEMO-WORDS 644e10e206ff TAKE WITH CHANGE, one phrase: the start page says Home shows "who is stuck"; it should say "who has not started". Recommended, and I make it required because a visitor will do exactly this: a goal just set as Devon is missing from the teacher's Goals page if you go straight there". This replaces the 07:35 verdicts on the cut before it.
- **23 December 2026, 07:35 UTC, the lanes lead:** "reloading the tab that "Start fresh" opened wipes everything done so far, because its address keeps the reset; a visitor who presses reload loses their work. Cure: the reset happens once and the address no longer carries it; a test that a reload keeps the work."
- **23 December 2026, 07:13 UTC, the lanes lead:** "Message a family" is struck. The Class page's supports count: "agreed, leave the data; 0 is true". "The 10 minutes left in the big class when the demo opens is the owner's to accept, and I tell them."
- **23 December 2026, 06:35 UTC, the audit** (`claude/lane-ll-audit-demo-school` at `f5d279ed0`), at `985a346c1`: **TAKE** for DEMO-TRUE-SCREENS-2, DEMO-WORK, DEMO-GOALS, HELD-DEMO-CI-LIST and HELD-DEMO-RESULTS. **TAKE WITH CHANGE** for DEMO-CLASSROOM ("Setup > Schedule still says Period 5 is Standard on the screen that explains Honors, and calls Period 3 Algebra I: four lines add the missing record; one test line stops a condition being typed in the plan's note") and for HELD-DEMO-WORDS, old cut ("the exit ticket opens at 11:10 while the Warm-Up is still open, not after it; "thirteen lessons" is now nineteen; one page still says Goals shows a made-up class"). The lanes lead: "Landing rule recorded: all seven together, never part. Then the full suite on the final seven on main 2e9ff54b9927." DEMO-FULL-CLASS is not judged yet.
- **23 December 2026, 06:37 UTC, the teacher data screens lane:** "Message a family" works on the preview's own command; its row is struck.
- **23 December 2026, 05:54 UTC, the lanes lead, on group 5:** "(1) Periods 1 and 3 keep different times, but the class a visitor finds AT WORK when the demo opens should be the full one, 30 students, not the 12: move the times so the 30-student class is the one in session at the demo's clock, as a small change on top of DEMO-CLASSROOM, unless that breaks something you can name. (2) The video school stays untouched until the owner says yes; I ask him about the one flag. (3) The two held patches and the fourth file under scripts/ (scripts/preview-new-student-view-drive.mjs) go on my board for the integrator together with the four […] (4) Two demo faults sent to you earlier belong in the next slice […] Say which slice takes each. (5) Open the supports count on the Class page and confirm it reads 1, as Readiness does. Then go on in your order."
- **23 December 2026, 05:31 UTC, the lanes lead:** "(1) Families, "Message a family": a red programmer's error is shown […] the stand-in needs an answer for that call, one that sends nothing. (2) TEAMS: no class is linked, so five of its six tabs are empty […] make that one class linked in the preview so the tabs read true and say plainly what a real district would see there. Also the placeholder students in no class under Failure notices are already on your page: keep them in the list. Tell your audit."
- **23 December 2026, 05:13 UTC, the lanes lead, from the Recovery lane:** a student's results page says "Your answers could not be loaded right now". "The fix belongs in scripts/lib/previewReviewMyWork.mjs on the preview branch. Take it into your next slice (add that file to your ask if it is not cleared), with a check that opens every closed lesson's results for every demo student and fails on that sentence. Tell your audit."
- **23 December 2026, 04:14 UTC, the lanes lead, from the audit of the demo school** (`claude/lane-ll-audit-demo-school` at `9777bf284`): "Slice 1 (b16400051eec) changes the owner's VIDEO school in six stored texts (for example a plan's title). The owner's answer is preview school only; the video school does not change. Re-cut so those six texts change only in the preview school, with a test that the video school's records are byte for byte main's. I am telling the owner he may instead accept the better words for the video school; until he says so, preview only." "Second student's supports (910005, fixture.js line 1100): already ruled, clear in the preview only; Readiness and the Class page must then both count 1, held by a test." "Add to slice 2 or the next slice, your order: Student > Tests still shows the red "This is not part of the demo school."; Home says class is in session late at night with "30 all here" while Attendance says the class does not meet (5.1's most-recent-school-Wednesday should cure both; prove it at an evening clock); the support report's "Inclusion / support status: No" above inclusion minutes (goes away with the inclusion line, check it reads true after); Periods 1 and 3 meet at the same time under one teacher even after the Lab class is removed, so give them different times. Send each slice to the audit with sha256, base and trees." **Done, all of it.** (The video school is not on `main`; it is held to the preview at `19a69d6ac`.)
- **23 December 2026, 04:12 UTC, the lanes lead, on 5.3:** "Student and plan names: yes as written. Supports 1 to 5: yes, in the product's own words. Point 1: take out "Inclusion / provider support present" with its three service-minute records, as you recommend. It names special-education staffing, which is closer to a condition than the owner's words allow. Where the evidence report would show service minutes, it must read true and plain for none (not an error, not a blank); add a polish row if it does not. I will tell the owner he can ask for it back. Point 2: yes, clear 910005's supports in the PREVIEW school only; say in the patch note that the video school is untouched and hold a test on that. Keep your test that searches for a condition, diagnosis, "IEP" and "504"; add "special education" and "SPED"."
- **23 December 2026, 04:11 UTC, the lanes lead:** both groups of slice 2's files are on its board; measure what 15 MB does to the preview page; run the full suite; "ciAreas.mjs moved on main e9327740ce0d (#913); cut on that main".
- **23 December 2026, 04:05 UTC, the lanes lead, passing on the owner's words** ("I approve 5, 3 and 10 of the groups"): group 5, each question answered yes as recommended, "ALL in the preview school only; the owner's video school and every real district do not change". Build all of it, in slices on the preview's head; "The three files under scripts/ still need the integrator's word: put every change to them in its own last patch per slice, HELD, and cut the rest." The posted answers (`owner-answers-groups-5-3-10.md`) say the same.
- **23 December 2026, 03:52 UTC, the lanes lead, passing on the owner's answers.** The owner's words, about 03:45 UTC: "Accept 261-271 and group 1,2,4". Read by this lane on `docs/handoffs/lanes/owner-answers-groups-1-2-4.md` (`claude/lane-legal-research` at `c2659d840`):
  - **Question 8, yes:** Algebra I, Period 5 becomes an Honors class. "Build it in slice 2, in the **preview school only**. The owner's video school does not change."
  - **Question 1, settled:** "Teachers' screens will count lessons. My Math Path and students' bands will not change." The coordinator reports lane builds it, behind its own switch, off.
  - **Not answered:** questions 2 to 7.
- **23 December 2026, 03:21 UTC, the lanes lead:** "Audit two on DEMO-TRUE-SCREENS (b1640005…1a17): TAKE, for the preview branch (claude/lane-audit-two @ 39570c37a). Two things: (1) name the third failing suite test, the one you put down to a built demo folder […] (2) The preview's start page (scripts/lib/demoSchoolPreviewPage.mjs line 66) and docs/preview/README.md still say Goals shows a made-up class, which your patch makes untrue; those are the integrator's files, so write the exact new words for both in your status file for me to offer with the patch."
- **23 December 2026, 01:11 UTC, the lanes lead, passing on the integrator's page (State, 01:10 UTC):** "YES to the listed files under tests/browser/teacherWorkflow/, package.json and demoEveryScreen.mjs. One condition from it: #901 also changes fixture.js; keep both blocks (never take a whole file from either side: main's file and a diff on top). Build slice 1 on main 5f52032a5c5c; any browser run only behind the block-and-log rig (branch claude/lane-safari-firefox-walk), even with the fake modules. Deliver patch, sha256, trees, what ran; it goes to an audit. Slice 2's three files under scripts/ are not yet answered; I ask again."
- **23 December 2026, 01:05 UTC, the lanes lead:** "Take its three additions into slice 2 (they are on its page): evidence events kept for all 30 students; one lesson with SAT-style questions (CCMR Readiness says "met no exam-style question" even for a student who answered six, a product fault held for EV1, but the school still needs such a lesson); and one Honors class, which is the owner's call: mark it "waits for the owner"."
- **22 December 2026, 23:18 UTC, the lanes lead:** passes on the teacher-data polish lane's list ("Add Algebra II sample work to your slice plan and tell me where it sits"), and two faults from together-tester two: "Those two are in the integrator's demo school files: note them in your design, do not fix them."
- **22 December 2026, 21:56 UTC, the lanes lead, on the design:**
  - Base: "yes, cut on the preview branch at a stated commit (name the branch and the full commit in every patch; the integrator applies them there, you never push to it)".
  - "Until its go-ahead: write nothing under scripts/ and change none of the existing tests/browser/teacherWorkflow files; you MAY build the wholly new files in scratch (tests/browser/teacherWorkflow/demoWork/, demoEveryScreen.mjs, tests/platform/demoSchoolWork.test.mjs) and run them there."
  - "Order: slice 1 first (the five untrue screens and the check that opens every teacher screen in both views and fails on an empty or untrue one), leaving its Attendance part for the owner."
  - Decision 69 (B) goes to the owner as one question, with the reports of three other lanes.
  - Four states to add "if they can be made truthfully": a student inside a running secure session; a Test Cycle with students; an Action Center with many rows (18); TEAMS Sync and Differences. Answered in the design, section 2.
  - "Never a real name; "Example, Avery" and the like are exactly what to replace with plainly invented people."
- **22 December 2026, 21:46 UTC, the lanes lead (the owner's standing instruction to every lane):** "While you work, note anything that lacks commercial polish, in looks or in function, on any screen you pass. Do not stop to fix it. Write it on your lane page under the heading `## Polish notes`, one row each." One table shape; newest rows at the top; push the page with each new row; keep the heading even when empty; fix a row only if it is in this lane's own files; a security weakness goes to the lanes lead by message only, never in anything pushed.

## Questions for the owner

In the design, section 6. In short, each with the recommendation:
1. Let graded lessons count on Students, Readiness, Learning Profile and Demand & Complexity (decision 69 (B))? **Answered: yes, for teachers' screens** (23 December).
2. Open the demo on an ordinary school day even in a break? Yes. **Answered: yes** (23 December, group 5).
3. Show the demo's own students on the Goals page? Yes. **Answered: yes** (23 December, group 5).
4. Keep one named student with a support plan? Yes, with no condition named. **Answered: yes** (23 December, group 5).
5. Conduct: empty, or two tardies? Two tardies. **Answered: yes** (23 December, group 5).
6. Remove the empty Algebra II Lab class from the preview? Yes. **Answered: yes** (23 December, group 5).
7. TEAMS: show one class with its section entered and nothing read back? Yes. **Answered: yes** (23 December, group 5).
8. Make Algebra I, Period 5 an Honors class, in the preview school only? **Answered: yes** (23 December).

## Polish notes

Raised only. Rows marked "in this lane's plan" are in the design and wait for clearance. All seen at 1366 by 768.

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Grading → Tests → Live proctor monitor | "Controls require the signed-in teacher role; there is no browser-stored proctor PIN.": a note for programmers, under the title | yes | teacher, visitor | `src/components/assessment/ProctorLiveMonitor.jsx` | preview `6816b351a`, 1366 by 768, practice tests patch (not delivered yet) |
| The same, a test "Not started" | **Pause** is offered. By the server's rule it is refused: "Only an exam in progress can be paused." Read in the code, not pressed | yes, if pressed | teacher, visitor | the same file; `functions/testCycleFunctions.js`, `proctorExamAction` | same |
| The same, a TSIA2 test (no time limit) | **+5 min** is offered. By the server's rule it is refused: "This exam is untimed; there is no time limit to extend." Read in the code, not pressed | yes, if pressed | teacher, visitor | the same two files | same |
| Students → a student → My Math Path | "0 of 4 sessions complete" for a student who has done sessions this week. The tab plans the week again instead of reading the one the student was given: 27 of the 32 students with a session this week no longer have it in the new plan. Weekly Path shows the right count | yes | teacher, visitor | `src/components/student/MyMathPathApp.jsx`, `readOnly` | demo school, with `DEMO-PATH` |
| TEAMS → Files → Needs fixing | "112 finalized grades · exported 1 time · No finalized grade could be produced yet": the line contradicts itself, for a lesson two students never began | yes | teacher, visitor | not looked up | demo school, Factoring Polynomials |
| Class → Attendance → Class day before | All 12 students "Not marked" for yesterday | yes | teacher, visitor | no attendance records in the demo. Demo only; a next slice | demo school, preview `19a69d6ac` with these patches |
| Grading → Readiness | "1 unique students" | no | teacher | not looked up | same |
| Gradebook, any lesson | "RIGOR UNKNOWN" and "Establishing Baseline" beside a finished class | yes | teacher, visitor | known: the evidence lane, and decision 69 (B) | same |
| Class → Conduct | "MathMaster saves the time and sends each student's violations to the district's Campus Violation Tracker form": one district's own form, by name | yes | teacher, visitor from another district | `src/components/teacher/DisciplineTracker.jsx` | same |
| Grading → Tests, new view; Secure Exams, today's view | Red text from our own test tool: "The teacher harness has no fake for the callable…" | yes | teacher, visitor | `tests/browser/teacherWorkflow/fakeFunctions.js` (the missing answer); shown by `src/components/assessment/ProctorLiveMonitor.jsx:36`. Demo only. In this lane's plan | demo school, preview `11e828a6e` |
| Families → Failure notices, new view | "Example, Avery", "Sample, Jordan", "Placeholder, Kai", below 70 in TEAMS, for a class that is not linked to TEAMS | yes | teacher, visitor | `tests/browser/teacherWorkflow/fakeAdminScreens.js` (`NOTICE_STUDENTS`). Demo only. In this lane's plan | demo school, preview `11e828a6e` |
| Mastery → Goals, any class | The same twelve invented students for every class, and "12 students in the class" for a class of 30 | yes | teacher, visitor | `tests/browser/teacherWorkflow/goalFunctions.js` (`MADE_UP_CLASS`). Demo only. In this lane's plan | demo school, preview `11e828a6e` |
| Class → Attendance, new view, on a school holiday | "This class does not meet", while Home says the class is in session now | yes | teacher, visitor | demo bell times against the real calendar. Demo only. In this lane's plan | demo school, preview `11e828a6e` |
| Students → a student with supports → Supports, or Support evidence report | "IEP amendment (synthetic)" | yes | teacher, visitor | `tests/browser/teacherWorkflow/fixture.js` (`sourceLabel`). Demo only. In this lane's plan | demo school, preview `11e828a6e` |
| Students, Readiness, a student's Learning Profile, Mastery → Demand & Complexity | "Establishing Baseline" and "0 of 12" for students who finished a 29-question lesson | yes | teacher, visitor | `src/masteryEngine.js:168`. Decision 69 (B), with the owner | demo school, preview `11e828a6e` |
| A student's work → Inspect Response, on a **correct** answer | A heading that asks "Why was this marked wrong?" | yes | teacher | `src/components/teacher/StudentResponseInspector.jsx:50` | demo school, preview `11e828a6e` |
| A student's work → Inspect Response, the question's text | Raw math code: `$f(x) = 2x^4 - 5x^2 + 8x - 7$` | yes | teacher | `src/components/teacher/StudentResponseInspector.jsx:45` | demo school, preview `11e828a6e` |
| A student's work → Inspect Response, first line | The lesson's database id after its title | yes | teacher | `src/components/teacher/StudentResponseInspector.jsx:45` | demo school, preview `11e828a6e` |
| Gradebook → a student → each question's title | "polynomialWorkshop · Grade ×2": a program name | yes | teacher | `src/app/teacher/gradebookTabView.jsx:246` | demo school, preview `11e828a6e` |
| Home → Algebra II, Period 3, today's view | "class average 100%" beside "9 need a look" | yes | teacher | `src/components/teacher/LiveClassMonitor.jsx:1173` | demo school, preview `11e828a6e` |
| Any screen, today's view, the header | "eight class periods", for a teacher with four classes | no | teacher | `src/app/teacher/TeacherWorkspace.jsx:1042` | demo school, preview `11e828a6e` |
| Plan → Weekly Path | "On Track" beside every student with 0 of 4 sessions and 0% | yes | teacher | not looked up | demo school, preview `11e828a6e` |
| Demo Experience, today's view | A second, separate demo with a different teacher and nine other students | no | teacher, visitor | `src/components/demo/DemoExperience.jsx:263` | demo school, preview `11e828a6e` |
| Math Tools Lab, today's view, then any menu entry | In one scripted run an enlarged tool covered the menu, and clicks on it failed. Not confirmed by hand | yes, if confirmed | teacher | not looked up | demo school, preview `11e828a6e` |
