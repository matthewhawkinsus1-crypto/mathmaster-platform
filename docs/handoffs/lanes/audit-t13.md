# Audit of track 13: moving examples (the form, the player, the first lesson)

## 31 December, 16:50 UTC: 28, CI tries the moving pictures alone: TAKE

`workflow-28/28-CI-TRIES-THE-MOVING-PICTURES-ALONE.patch`, sha256 `32962bdd3d43`, at `2fb7b5070f`. On `1ceccc9b0b9d`, to `9bd212e2330d`, rebuilt here. **No change is owed. 01 to 27 do not need it, and their READY stands.** It changes a workflow, so it needs the owner's own yes.

- **What it does:** the two older walks of the moving pictures run with `MOVING_EXPLANATIONS` on alone, as they did before 27, which is what may go out first. The written examples' walk gets a server of its own with both switches on. No file of the app moves.
- **The renamed row in `pass3BrowserDriversInCi.test.mjs` loosens nothing.** The row came with file 02 of this track and held that one walk only; what it asks is the same, of the new server. The new test asks more: the two older walks are now held to their server too.
- **Tests:** 695 of 695, none skipped, in the 56 files that name a changed file or read the workflows. Six breaks, each red. Lint: no error. Ledger 0 in one step.
- **The CI job `student-replays`, its own commands taken from the workflow, on the sealed rig:** all eight steps pass. The new server starts in 2 seconds, the written walk takes about two minutes, and the job has 20.

**28 is READY, but for the owner's yes** (17:45 UTC). The whole suite with `tests/tools`, by the lane, on `9bd212e2330d` itself, nothing uncommitted: 28,385 tests in 3,006 files, 28,383 pass, 0 fail, 2 skipped; lint 0. It ran in twelve parts, each file once. I checked the count: 28,384 on 27, and the one new test of 28. None skipped, none removed.

## 31 December, 15:40 UTC: 01 to 27 are READY, but for the integrator's word on two files

**End tree `de14080e211a`; with the CI step `1ceccc9b0b9d`. No change is owed.** The sums are in the entries below; 26 is `bf560f9d01cc`, 27 is `d020b0dc89d6`.

- **The whole suite with `tests/tools`, by the lane, on `1ceccc9b0b9d` itself, nothing uncommitted:** 28,384 tests in 3,006 files, 28,382 pass, 0 fail, 2 skipped; lint 0. I checked the count: 28,380 on 25, two new tests of 26 and two of 27. The same files, none skipped, none removed.
- **The integrator's word:** on `vite.config.js`, which 27 changes, and on the CI step `cf807cce5201`: the owner's yes is recorded (Q885); the integrator confirms it for this cut.
- **It lands switched off.** The built site is then the base's, byte for byte, and it is so too with `MOVING_EXPLANATIONS` on alone.
- **Where 01 landed first,** the records-only file `f7dc0372f4e7` goes on top. Where all land together, it is left out.

**Before `WRITTEN_EXAMPLES` is turned on:** a Spanish-speaking teacher's reading, Safari and Firefox, and a signed-in student. None of these has been done.

## 31 December, 14:53 UTC: 27, a switch of its own: TAKE

`27-A-SWITCH-OF-ITS-OWN.patch`, sha256 `d020b0dc89d6`, at `ea7d2dbc20`. On 26, `773d6556d93e`, to `de14080e211a`; with the CI step `1ceccc9b0b9d`. Trees rebuilt here. **No change is owed.** 01 to 26 have not moved.

**What it does.** The written examples hang on `WRITTEN_EXAMPLES`, off, and work only where `MOVING_EXPLANATIONS` is on too. So that one can be turned on for what main has, and these examples stay out.

| Built site, against the base's | Files that differ |
| --- | --- |
| both off, as shipped | 0 of 746 |
| `MOVING_EXPLANATIONS` on alone, both sides | 0 of 746 |
| `WRITTEN_EXAMPLES` on alone | 0 of 746 |

- **No line was left on the old switch.** The second row shows it, and I looked for each. Seven places in four files of the app ask the new one; no other file that main has was changed in the app, but for the build's own `vite.config.js`.
- **The test's older lines** changed their switch's name and nothing else.
- **On the sealed rig, with `MOVING_EXPLANATIONS` on alone:** the two older walks pass, and a question with a written example shows today's. With both on, the three walks pass.
- **Tests:** 3,347 of 3,347, none skipped, in 287 files. Eight breaks, each red. Lint: no error.
- **Ledger:** 0 in one step from the trial's base, the launch line's posted end and main. The records-only file still fits where 01 landed first.

**To know when `MOVING_EXPLANATIONS` goes on alone:** the CI job's server has both switches on, so its two older walks do not try that one alone. I did, here, and they pass.

**Owed before 26 and 27 are READY:** the whole suite with `tests/tools` on `1ceccc9b0b9d`, which the lane is running, and the integrator's word on `vite.config.js`.

## 31 December, 14:25 UTC: 26, what opens by itself on Classwork: TAKE

`26-OPENS-ONLY-WHERE-TODAYS-DOES.patch`, sha256 `bf560f9d01cc`, at `d3b2f21000`. On 25, `0b36847ce1fd`, to `773d6556d93e`; with the CI step `6640cd1bc5eb`. Trees rebuilt here. **No change is owed.** 01 to 25 have not moved and stay READY to land switched off. **The switch waits for 26 too.**

**What it mends.** On the second Classwork question of a skill, a written example opened by itself, its first step only, where today's stays closed: 12 questions of the three lessons. I had not seen it. With 26 a written example opens by itself only where today's does. One word turns that round, for the owner to decide.

- **By my own count,** over 10 assignments: 12 such questions with 25, none with 26. Asked for by the student, the example is whole.
- **On the sealed rig:** all 76 Classwork questions of the three lessons that have a written example, each with it and without. 10 open, as today; 66 stay closed, as today.
- **A lesson's own card made to move** follows the same rule. Nothing else in the app reads this number but the opening and the fading.
- **Tests:** 2,982 of 2,982, none skipped, in 251 files. Four breaks, each red, and the walk is red with the word turned round. Lint: no error. The walk is green as CI runs it, for another unit, and without Lesson 1's file.
- **Switch off:** the built site is the base's, byte for byte, 746 files.
- **Ledger:** 0 in one step from the trial's base, the launch line's posted end and main. The records-only file still fits where 01 landed first.

**Owed before 26 is READY:** the whole suite with `tests/tools` on `6640cd1bc5eb`, which the lane is running.

## 31 December, 13:00 UTC: 01 to 25 are READY

**End tree `0b36847ce1fd`; with the CI step `fe21c58b1ed9`. No change is owed.** The sums are in the entries below; 25 is `7a7b07934fee`.

- **The whole suite with `tests/tools`, by the lane, on `fe21c58b1ed9` itself, nothing uncommitted:** 28,380 tests in 3,006 files, 28,378 pass, 0 fail, 2 skipped; lint 0. I checked the count: 28,379 on 24, and the one new test of 25. The same files, none skipped, none removed.
- **The CI step, `cf807cce5201`:** the owner's yes is recorded (Q885); the integrator confirms it for this cut.
- **Where 01 landed first,** the records-only file `f7dc0372f4e7` goes on top. Where all land together, it is left out.
- **It lands switched off,** and the built site is then the base's, byte for byte.

**Before the switch is turned on:** a Spanish-speaking teacher's reading, Safari and Firefox, and a signed-in student. None of these has been done.

## 31 December, 12:40 UTC: 25, cut again: TAKE

`25-THE-BOX-UNDER-AN-ANSWER-PAGE.patch`, sha256 `7a7b07934fee`, at `6c0e11de7d`. On 24, `f253880512ab`, to `0b36847ce1fd`; with the CI step `fe21c58b1ed9`. The one change is made, and **no change is owed.** 01 to 24 have not moved.

**The whole suite runs on the final tree itself, `fe21c58b1ed9`** (the lanes lead, 12:38 UTC), so no earlier run is needed. What I looked at before I knew it still holds:

1. **One file moved.** From `978c0ec923c3` to `fe21c58b1ed9`, and from the cut between, `48a86eac203a`: `tests/browser/movingExamplesWritten.mjs`, and nothing else.
2. **The suite never runs that file.** I looked for its name in `tests`, `scripts`, `src`, `package.json` and `.github`: only the CI job `student-replays` starts it. Seven test files open it to read its text. I found them by running the 833 test files that look into folders or name `tests/browser`, and noting who opens it.
3. **What is around it passes on `fe21c58b1ed9`:** 299 of 299 tests, none skipped, in 13 files: those seven, the three asked for, and three more.

**The walk itself, on the sealed rig, on `fe21c58b1ed9`:** green as CI runs it, and green for every unit: Lesson 1, 78 watches; Lesson 4, 62; Lesson 5, 52. Where Lesson 1's file is missing it says so in one line and passes. Two breaks, each red: the walk's lines as they were, and the app's own line taken away. "Outside of Vite" 0.

**The CI step:** the owner's yes is recorded (Q885); the integrator confirms it for this cut.

## 31 December, 11:35 UTC: 25, the change that was owed: TAKE WITH ONE CHANGE, in the browser walk only

**The walk stops with an error at its end when it is told to walk any unit but Lesson 1.** Another auditor found it. I had run it only as CI does, without a unit, and there it passes; I have read the lines, and they are right. **The app's own change stands as it is.** The walk's last cases must open their own lesson.

`25-THE-BOX-UNDER-AN-ANSWER-PAGE.patch`, sha256 `9b3a4849bbc9`, at `560a4605cc`. On 24, `f253880512ab`, to `ab90ca050b01`; with the CI step `978c0ec923c3`. Trees rebuilt here. 01 to 24 have not moved.

- **It does what was asked.** On the sealed rig I opened all 85 questions of the three lessons that it could touch, each with the written examples and without. In 31 the change works. The other 54 are as they are today.
- **Switch off:** the built site is the base's, byte for byte, 746 files.
- **Tests:** 2,934 of 2,934, none skipped, in 246 files. Three breaks, each red. Lint: no error. The lane's walk of the edges passed.
- **Ledger:** 0 in one step from `9c9f13f819e7`, from the trial's base, from the launch line's posted end and from main `23f5bdcca`. The records-only file, `f7dc0372f4e7`, still fits on top where 01 landed first: 0 on both bases (`530a1a2f5dcf`, `7b5cf2ccb5b6`), red without it.

**Owed before 01 to 25 are READY:** that change, and the whole suite with `tests/tools`. The suite never runs the walk, so the run on `978c0ec923c3` counts, if after it only the walk moves and the two test files that name it pass on the new end. For the CI step, `cf807cce5201`: the owner's yes is recorded (Q885); the integrator confirms it for this cut. **The switch stays off until 25 is in, for every lesson.**

## 31 December, 10:50 UTC: READY is taken back. One change is owed in 02, or in a new file on top

**With the switch on, the player is not safe yet.** Another auditor found it, and I had missed it. I looked at the three lessons here, and it is true of them too. The detail is with the lanes lead and the lane.

- **With the switch off nothing is touched:** the built site is the base's, byte for byte. No student can meet it.
- **The switch must stay off, for every lesson,** until the change is in and read.
- **The mathematics of the examples, the checker and the counts are not in question.** Each verdict below stands for what it says of them.
- **The change is one line.** I tried it: it does what is asked in all three lessons, takes away nothing that a student sees today, and leaves the switched-off site the same, 746 files. It needs a test of its own.

**Then:** I read the change, and the whole suite with `tests/tools` runs once more on the end.

## 31 December, 09:25 UTC: 01 to 24, called READY then (taken back above)

**01 to 21 with the CI step, tree `4245bb23514c`: READY, but for the owner's yes for the CI step.** The lane's own run of the whole suite with `tests/tools`: 28,374 tests in 3,006 files, 28,372 pass, 0 fail, 2 skipped; lint 0. I checked the count: 28,326 in its earlier whole run, and 48 more in the test files changed since. None skipped, none removed.

**22 to 24, read at `f4c195eb12`. No change is owed.** Trees rebuilt here.

| Patch | sha256 | Tree after | Verdict |
| --- | --- | --- | --- |
| 22, the checker asks 400 times | `d69f2c4319bd` | `3b147cf4e5cf` | **TAKE** |
| 23, two more examples for Lesson 1 | `b10027a8d398` | `c259265803b4` | **TAKE** |
| 24, four more forms, and wide answers | `191d093cf5e0` | `f253880512ab` | **TAKE** |
| the CI step (owner's yes needed) | `cf807cce5201` | `8c1a565ce579` | **TAKE** |

- **The mathematics:** I solved the two new problems by hand first. Both answers agree, and every step is true.
- **Tests:** 2,933 of 2,933, none skipped, in 246 files. Seven breaks, each red. Lint: no error. Ledger 0. These ran on `4ea1dc3ff18c`; 24 was cut again after that, and I compared the two ends: one line of the writers' guide, no code and no test.
- **Switch off:** the built site is the base's, byte for byte, 746 files.
- **400 askings, by the lane's new program, run here:** Lesson 1 has one question with one asking in 400 that finds no safe example; Lesson 4 has two, with one each; Lesson 5 has none. That student is shown what they see today, or no example.
- **7,920 looks at Lesson 1:** every one found an example, and nobody was shown the answer of the question on screen.
- **Sealed rig:** Lesson 1, laptop and phone, 78 of 78 watches passed, in the mathematics' own fonts.

**01 to 24 with the CI step, tree `8c1a565ce579`: READY, but for the owner's yes for the CI step.** The lane's own run of the whole suite with `tests/tools`: 28,379 tests in 3,006 files, 28,377 pass, 0 fail, 2 skipped; lint 0. I checked the count: 28,374 before, and the 5 new tests of 22 and 24. None skipped, none removed.

**Not run:** the CI job, Safari, Firefox, a signed-in student. No Spanish-speaking teacher has read the Spanish.

## The records-only file, 31 December, 09:40 UTC: TAKE

`records/ONLY-WHERE-01-LANDED-FIRST.patch`, sha256 `f7dc0372f4e7`, at `ce7ad830a`. Two ledger records, no code: each of the 26 lines has its box, and two old records go. 01 to 24 have not moved, and stay READY.

- **01 is on the base already, and 02 to 24 land after it as one:** take the file, last. The ledger is 0 with it, and red without it (26 with no box, 2 gone).
- **01 to 24 land together:** leave it out. The ledger is 0 without it, and red with it (2 with no box, 26 gone).

| Base | 24 | with the file | 24 with the CI step | with the file |
| --- | --- | --- | --- | --- |
| the trial's, `0dfd339e0660` | `f253880512ab` | `409cc9075a82` | `8c1a565ce579` | `f0736cec85c1` |
| the launch line's posted end, `d2941fbe7e47` | `920f75a86564` | `668a7751cbd9` | `d819833a9088` | `bd9247d9adcb` |

I built all eight and counted both ways on each. The tests of `tests/platform` that name the ledger pass on `bd9247d9adcb`, 141 of 141.

# 01 to 21 as they were read

## 01 to 21, 31 December, 07:35 UTC: TAKE on all

**Read:** `b0cac5553`. **No change is owed.** Trees rebuilt here. 01 to 18 have not moved, and 20 is the file I had read; what stands below holds for them.

| Patch | sha256 | Tree after | Verdict |
| --- | --- | --- | --- |
| 19, Algebra 1, Module 3, Topic 2, Lesson 5 | `5c0984b0cbec` | `5ffa71303cd0` | **TAKE** |
| 20, the middle line, and what writers met | `23a64fa3fa99` | `df544886147e` | **TAKE** |
| 21, their line, and one spelling | `1afeb836c6de` | `fcb982075cc0` | **TAKE** |
| the CI step (owner's yes needed) | `cf807cce5201` | `4245bb23514c` | **TAKE** |

- **19:** the four changes are made, and the two better things too. I worked the new numbers by hand, and they are right.
- **Tests:** 2,928 of 2,928, none skipped, in 246 files, on `4245bb23514c`. Six breaks of 21, each red. Lint: no error. Ledger 0, in one step from `9c9f13f819e7`.
- **Switch off:** the built site is the base's, byte for byte, 746 files.
- **120 assignments, seven made-up students across them, 18,600 looks at the three lessons:** nobody was shown the answer of the question on screen, by number or by line.
- **Speed:** to choose an example takes 3.5 ms in the middle and 10 at worst on this machine; before 21 it was 2.8 and 10.
- **Sealed rig:** Lesson 5, laptop and phone, 52 of 52 watches passed, in the mathematics' own fonts.

**Owed before READY:** the whole suite with `tests/tools` on `4245bb23514c`, which the lane is running, and the owner's yes for the CI step.

**Not run:** the CI job, Safari, Firefox, a signed-in student. No Spanish-speaking teacher has read the Spanish.

# 14 to 20 as they were at `9313ee711e`

## 14 to 20, 31 December, 06:40 UTC: TAKE, but 19 has four changes to make

**Read:** `34abe6bdf3`, then `9313ee711e`. They go on 13, `8693be0a34ee`. Trees rebuilt here. **01 to 13 have not moved: their TAKE stands, below.**

| Patch | sha256 | Tree after | Verdict |
| --- | --- | --- | --- |
| 14, stacked lines read aloud | `0f0a771e67fc` | `e5d98803cb37` | **TAKE** |
| 15, more answers are read | `326627c77fbb` | `e97a6ea3ac5c` | **TAKE** |
| 16, labels stay readable | `0fcde8d56c75` | `edcf21df69fc` | **TAKE** |
| 17, a stand-in for a card | `3d745c5aa12c` | `f4d827c0a726` | **TAKE** |
| 18, Algebra 1, Module 3, Topic 2, Lesson 4 | `26a562eb4354` | `08bb49665511` | **TAKE** |
| 19, the same topic, Lesson 5 | `709865e86eb1` | `ab1b5e84987e` | **TAKE WITH CHANGES** (four) |
| 20, the middle line, and what writers met | `23a64fa3fa99` | `7cb499aa1f4b` | **TAKE** |

**A lane that builds on these stands on 01 to 18, tree `08bb49665511`.** 20 comes again on the new 19, as the same file.

**The mathematics.** I solved the 26 problems of lesson 5 by hand before I opened the steps, and again the four of lesson 4 and the one of lesson 5 that have new numbers. Every answer agrees, and every step is true.

**19, four changes:**

1. The truck examples use a line that one of the lesson's own questions asks the student to draw, written with other numbers. New numbers in the three.
2. `hours-at-two-jobs` has the cases of the question beside it, in the same order.
3. `a-strip-that-opens-and-closes` asks about the edge, as its question does.
4. `which-side-of-two-crossed-lines`, step 1: one sentence says what the question asks for in words.

**Better, and not a condition:** `four-parts-of-the-plane` in another order; "infinitely many points" for "no end of points".

## What I ran

- **Tests:** 2,892 of 2,892, none skipped, in 246 files, on `9999870e588a`. After 20, on `3489895e67c8`: 1,054 of 1,054 in the 74 files nearest to the changes. Sixteen breaks, each red. Lint: no error. Ledger 0, in one step from `9c9f13f819e7`.
- **Switch off:** the built site is the base's, byte for byte, 746 files, on both ends.
- **120 assignments, seven made-up students across them:** 7,920, 5,520 and 5,160 looks at the three lessons. By number, nobody was shown the answer of the question on screen. By line, only the truck was: change 1.
- **My own reader of numbers was too narrow, and is mended.** It did not read cube, fourth and sixth roots, mixed numbers or thousands with a comma. Each form is now tested with a case of its own, and all three lessons were counted again: no answer in them is written in such a form, and the verdicts on 01 to 13 stand.
- **Sealed rig,** real fonts, "outside of Vite" 0: lesson 4, 62 of 62 watches passed, the two examples not watched before among them. Lesson 5 at the first cut: 52 watched, one fault, a list too wide for a small phone. A second fault I saw in the pictures: dotted lines that lay on the axis. The lane had found both, and 19 as it stands here mends them; I have not watched that cut.

**Not run:** the whole suite and `tests/tools` (to run once, on the end with the mended 19), the CI job, Safari, Firefox, a signed-in student. No Spanish-speaking teacher has read the Spanish.

# 13 to 15 as they were at `9444913b08`

## 13 to 15, and a second lesson, 31 December: 13 TAKE; 14 and 15 with small changes

**Read:** 31 December 2026, at `9444913b08`. They go on 12, `17d7849718ee`. Trees rebuilt here. **01 to 12 have not moved: their TAKE stands, below.**

| Patch | sha256 | Tree after | Verdict |
| --- | --- | --- | --- |
| 13, what is no answer told | `37ab023d547c` | `8693be0a34ee` | **TAKE** |
| 14, stacked lines read aloud | `8a43d113e507` | `09cb736920a2` | **TAKE WITH CHANGES** (one) |
| 15, Algebra 1, Module 3, Topic 2, Lesson 4 | `9b0d32bad862` | `25b10a8ba49f` | **TAKE WITH CHANGES** (three) |

**The mathematics of the new lesson is right.** I solved its 31 problems by hand before I opened the steps. All 31 answers agree, but for one problem that can be read two ways, and every step is true.

**14, one change.** With the switch off the built site is not the base's: 12 bytes stay in one file, and most file names move with them. Nothing a student sees or hears changes. With the choice put inside the one line that uses it, the site is the base's again, byte for byte: I built it so.

**15, three changes.**

1. `the-wrong-kind-of-line` shows the case of the question it stands beside: the same kind of error, the other way round. It needs another error.
2. `which-side-of-the-line`: say that the line and the half-plane are taken together, in both languages.
3. `two-points-and-a-rule`, step 3: on the graph, one point covers the other's label, and "(8, 8)" cannot be read. Its points must stand farther apart.

**Better, and not a condition:** a false line stands in the result box as if it were found ("8 ≥ 10"); the words under it say that it is false. In Spanish, "x e y".

- **Tests:** 2,832 of 2,832, none skipped, in the 238 files that name a changed file or test what is read aloud. Five breaks, each red. Lint: no error. Ledger 0, in one step from `9c9f13f819e7`.
- **120 assignments, seven made-up students across them, 5,520 looks at the new lesson:** nobody was shown the answer of the question on screen. In four looks the answer was a number that the example's own problem gives; that tells nothing.
- **Sealed rig:** the opening page of all 31 fits at 360 px; 58 watches to the end, laptop and phone. Two examples were not watched, since this made-up student is rightly given another: `put-both-numbers-in` and `put-both-larger-numbers-in`.
- **The widths were measured in the real mathematics fonts.** Looked at again at 05:00 UTC, on a fresh server: `node_modules` is a copy and not a link, "outside of Vite" stands 0 times in the log, and every font file was served. The opening pages of both lessons, 37 and 31, fit at 360 px.
- **Owed before READY:** the changes, then the whole suite and `tests/tools` on the end.

# The cut of 03:23, as read before

## The cut of 03:23 UTC, 31 December: TAKE on all

**Read:** 31 December 2026, at `4377bfb270`. Base `0dfd339e0660`. Every tree rebuilt here with `git apply --index`.

| Patch | sha256 | Tree after | Verdict |
| --- | --- | --- | --- |
| 01, the form and its checker | `10461c354bd9` | `6dfb800e415c` | **TAKE** |
| 02, the player shows one | `a8f3c856fcae` | `d6b829a83459` | **TAKE** |
| 03, Algebra 1, Module 3, Lesson 1 | `d43525c2b66f` | `f68825d3461e` | **TAKE, with 07**, which mends its opening page |
| 04, a test below -60 | `0008e4ca0e0f` | `b207024dc7dc` | **TAKE** |
| 05, the form reads `4x(x - 1)` | `a0472bec8afb` | `24137b721f5d` | **TAKE** |
| 06, the guard | `1cbbcf99b349` | `e51b0da8ae9b` | **TAKE** |
| 07, what is drawn right | `d0e05e28bde4` | `829e07d278b9` | **TAKE** |
| 08, the walk sees more | `16264da06117` | `2a2fe2c54947` | **TAKE** |
| 09, second examples for Warm-Ups | `9fd3754c5872` | `aeb205b8cd19` | **TAKE** |
| 10, the parts of a plan agree | `8f3342370d93` | `635a252a2b22` | **TAKE** |
| 11, not near another question of theirs | `3e451a7792e0` | `0d738981c595` | **TAKE** for what it does; its limit is with the lanes lead |
| 12, what a plane shows | `6c2d906b7ffe` | `17d7849718ee` | **TAKE** |
| workflow, the CI step | `cf807cce5201` | `096248fe5f47` | **TAKE**; needs the owner's yes, by number |

**Owed before READY:** the whole suite and `tests/tools` on `096248fe5f47`. **Owed before some other lessons join:** a small follow-up to 06, for three ways of writing a number; detail with the owner. This lesson uses none of them.

- **Tests:** 2,563 of 2,563, none skipped, in the 211 files that name a file these patches change. Eight breaks of the new parts, each red. Lint: no error. Ledger 0, in one step from `9c9f13f819e7`.
- **Switch off:** the base's site, byte for byte, 746 files.
- **120 assignments, seven made-up students across them, letters renamed: 7,920 looks.** No example shows the answer of the question it stands beside.
- **Sealed rig, on this exact cut:** the opening page of all 37 examples fits at 360 px; before, two did not. 74 watches to the end, laptop and phone, and the edge cases. All passed.
- **The mathematics:** no new problem since the last cut. All 37 are solved by my own hand.
- **Not run by me:** the whole suite, `tests/tools`, the CI job itself, Safari, Firefox, a signed-in student in the whole app. No Spanish-speaking teacher has read the Spanish.

# The cut of 23:51, as read before

## The cut of 23:51 UTC: 01, 02, 04 and 05 TAKE; one change owed in 03; 06 still held

**Read:** 30 December 2026, at `dd9d9f109`. Trees rebuilt here from the files, all the lane's.

| Patch | sha256 | Tree after | Verdict |
| --- | --- | --- | --- |
| 01 and 02 | `10461c354bd9`, `a8f3c856fcae` | `6dfb800e415c`, `d6b829a83459` | **TAKE**, unchanged |
| 03, Algebra 1, Module 3, Lesson 1 | `d43525c2b66f` | `f68825d3461e` | **TAKE WITH CHANGES** (one, below); the two asked for before are made |
| 04, a test below -60 | `0008e4ca0e0f` | `b207024dc7dc` | **TAKE**, the same file |
| 05, the form reads `4x(x - 1)` | `a0472bec8afb` | `24137b721f5d` | **TAKE**, the same file |
| 06, a number only where it is one | `0a6734fbafc4` | `b87919b2495d` | **Held.** Much better; four things left, detail with the owner |
| 07, 08, 09, 10, workflow | `c62e72c5aef7`, `a04a4a662099`, `be3ffebd3342`, `c2d3c1fcef3c`, `cf807cce5201` | `407be586f7b1` after all | read, no fault found; verdicts with the next 06 |

- **03, found after midnight:** on a 360 px phone the opening page of two examples is cut off at the right and cannot be swiped: `decimals-on-both-sides` by 34 px, `a-group-inside-a-group` by 2 px. The other 35 fit, measured on the sealed rig. From step 1 on the whole problem shows. The auditor of track 15 b saw it first; the lane's screen check and my own walk had not measured that page.
- **A second reading:** that auditor's own test found nothing given away in this lesson, in 23,760 looks.
- **03:** the one new problem solved by my own hand first, right. The strict count, 80 made-up students and 5,280 looks, all their questions and exit tickets: no example shows a student's own answer, and none shares a side and the final answer with any of their questions.
- 44 of 44 plan, player and ledger tests with all of them on; ledger 0.
- **Owed before READY:** the whole suite and `tests/tools`. **Not run by me on this cut:** the built site, the sealed rig, the other tests that name a changed file.

# The cuts of 23:29, as read before

## 05 mended, and 06 to 10, cut at 23:29 UTC: 05 TAKE, 06 held

**Read:** 30 December 2026, at `69a312daa`. 01 to 04 are unchanged. Trees rebuilt here, all the lane's.

| Patch | sha256 | Tree after | Verdict |
| --- | --- | --- | --- |
| 05, the form reads `4x(x - 1)` | `a0472bec8afb` | `07179f4a68ea` | **TAKE**; it replaces `93521126f6bb` |
| 06, a number only where it is one | `7f4a23c1ecfa` | `3880981848e4` | **NO, as it is.** Four changes owed; detail with the owner |
| 07, what is drawn right | `fba7765049d9` | `844df934e304` | read, no fault found; verdict on the next cut |
| 08, the walk sees more | `a04a4a662099` | `fa6beb68c799` | the same, and not yet run |
| 09, second examples for Warm-Ups | `14999ad7d90e` | `cf3167aed779` | the same; its three problems solved by my own hand, right |
| 10, the parts of a plan agree | `94bc79a7b8eb` | `8b8b101641a3` | the same |

07 to 10 and the CI step sit on 06, so their trees move when it is cut again. On all of them together: 164 of 164 of their own tests and the ledger's; ledger 0. **Not run yet:** the built site, the sealed rig, the other tests that name a changed file. I run those once, on the next cut.

# The cuts of 21:40, as read before

## The newest cuts: TAKE, but for changes owed in 03 and 05

**Read:** 30 December 2026, at `aba08632b`. Same base, `0dfd339e0660`. Every tree below was rebuilt here with `git apply --index`.

| Patch | sha256 | Tree after | Verdict |
| --- | --- | --- | --- |
| 01, the form and its checker | `10461c354bd9` | `6dfb800e415c` | **TAKE** |
| 02, the player shows one | `a8f3c856fcae` | `d6b829a83459` | **TAKE** |
| 03, Algebra 1, Module 3, Lesson 1 | `7dc9e1be421b` | `fcb58bcf5d27` | **TAKE WITH CHANGES** (two, small) |
| 04, a test below -60 | `0008e4ca0e0f` | `fd9d02ac502c` | **TAKE** |
| 05, the form reads `4x(x - 1)` | `93521126f6bb` | `311f45cf8d69` | **TAKE WITH CHANGES** (one) |
| workflow, the CI step | `cf807cce5201` | `1b6c2ab5696f` | **TAKE**, for the integrator to place; needs the owner's yes |

**The change owed in 05.** Where a plan does not give the rule of its function, `f` is now read as a letter times the bracket, and the checker accepts `f(x + 1) = f(x) + f(1)`, which is false. A whole plan built on it has no fault. Before 05 the checker refused it. `f`, `g` and `h` before a bracket with no rule must be a fault. No example in 03 is touched by it. The rest of 05 held: 14 other false lines refused, 10 true ones accepted.

**The changes owed in 03, found later the same day** when I counted again with a stricter method: `decimals-on-both-sides` needs new numbers, and two Classwork questions are to be given the lesson's second example of their kind. The mathematics of both is right. Detail by message. The counts of "looks" further down this page were made with the older, narrower method.

**Owed before READY:** the whole suite and `tests/tools`, which the lane has not run on these trees.

- **02:** the line that made one test red is now two plain lists, and that test passes unchanged. 03 has the same examples as before.
- **Tests:** 2,380 of 2,380, none skipped, in the 203 files of `tests/platform` that name a file these patches change, on `1b6c2ab5696f`. This is the check I left out last time.
- **Switch off:** the base's site, byte for byte, 746 files, with 05 and the CI step on it. **Ledger:** 0, in one step from `9c9f13f819e7`. Lint: no error.
- **Sealed rig,** on `1b6c2ab5696f`: all 34 examples played on laptop and phone, 68 watches, and the edge cases. All passed.
- **Not run by me:** the whole suite, `tests/tools`, the CI job itself, Safari, Firefox, a signed-in student in the whole app. No Spanish-speaking teacher has read the Spanish.

# The second cut, as read before

## The second cut: TAKE, then taken back for 02 and 03

**Read:** 30 December 2026, at `40212a547`. Same base, `0dfd339e0660`. Each patch is now one plain diff, and `git apply --index` gives the lane's trees.

| Patch | sha256 | Tree after | Verdict |
| --- | --- | --- | --- |
| 01, the form and its checker | `10461c354bd9` | `6dfb800e415c` | **TAKE** |
| 02, the player shows one | `e5430a2d6e25` | `2ece1a6c0cf8` | **TAKE** |
| 03, Algebra 1, Module 3, Lesson 1 | `023cc5802dbf` | `40b4b467884b` | **TAKE** |

**20:55 UTC: my TAKE on 02 and 03 is withdrawn; 01 stands.** The lane's whole suite on `40b4b467884b` has one failure in 28,326: `workedExamplePlayedWhenWanted.test.mjs` reads a line of `QuestionEngine.jsx` that 02 changed. I ran 70 near tests and this one was not among them, though it should have been. The lane mends its line and not the test, and sends new cuts of both.

All nine changes below are made, and I read every changed line. The one new problem I solved by hand before opening its steps: right, and its answer is no number of the question it covers.

- **The checker:** of 18 false pairs I made up, all 16 whose answers are under a million are caught, and none of 11 true pairs is refused. The two past a million still go through (`x = 5000000` against `x = 6000000`), as its own words say.
- **Ledger:** 0, in one step from `9c9f13f819e7`. The lane moved its line in `QuestionEngine.jsx`, so no joined record is needed.
- **Switch off:** the base's site, byte for byte, 746 files. **Near tests:** 70 of 70, none skipped. Lint: no error.
- **Five new breaks:** four red. One is not: with the walk below -60 taken out, no test fails. One more line in the test would hold it. Not a condition.
- **56 made-up students, three versions each (11,088 looks):** none was shown a problem of their own lesson or their own answer. 98.4% had a written example.
- **On the sealed rig, on this exact cut:** 68 watches to the end, laptop and phone, and the edge cases, the late file really late this time. All passed.
- **Not run by me:** the whole suite, `tests/tools`, Safari, Firefox, a signed-in student in the whole app. No Spanish-speaking teacher has read the Spanish. No CI job runs the browser check yet.

# The first cut, as read before

**Read:** 30 December 2026. **Branch:** `claude/lane-polish-fixes-question-screen` at `0e8ccd1a7`, folder `slice-patches/moving-examples/`.
**Base:** `225bf1b91d` with its trial, 02 to 60: tree `0dfd339e0660`, rebuilt from the files.

| Patch | sha256 | Tree after | Verdict |
| --- | --- | --- | --- |
| 01, the form and its checker | `b5df0491a1d7` | `09a6b1dbb8e8` | **TAKE WITH CHANGES** (1, 2) |
| 02, the player shows one | `a2c52ad39e01` | `3a29b7327a52` | **TAKE WITH CHANGES** (2, 3, 4) |
| 03, Algebra 1, Module 3, Lesson 1 | `09e49fd22aad` | `7e942cf58385` | **TAKE WITH CHANGES** (2, 5 to 9) |

**The mathematics is right.** I solved all 34 problems by hand from a sheet with no steps and no answers. All 34 answers agree, and every step shown is true.

## What must change

1. **01: the checker misses a wrong answer above 60.** `sameSolutions` looks from -60 to 60 only. "2x + 10 = 150" worked to "x = 80" (it is 70) comes back with no fault, and so do "x < 70" against "x < 80" and "x + y = 500" against "x + y = 400". The guide asks writers for larger numbers, so this must close before more lessons are written. No example in 03 is touched by it. A squared bracket, which touches zero and does not cross it, is missed in the same way.
2. **01, 02 and 03: cut each as one plain diff.** Each file is two mails. The trial joins patches with `git apply --index`, and 02 joined that way leaves a ledger record for a file that does not exist (`useWrittenExample.js.json`): tree `522ab94d24a3`, not `3a29b7327a52`. With `git am` the trees are the README's.
3. **02: one ledger record to join.** From `9c9f13f819e7` in one step the ledger ends 1, not 0: in `QuestionEngine.jsx` the new line and an older change have become one hunk. One hunk has no box, and two records are gone. The base alone ends 0.
4. **02: the "file that comes late" check never sees a late file.** It looks before the question has stopped waiting, finds nothing offered, and passes. With a wait of 1.9 seconds in place of 0.3 it does see it, and the app behaves rightly.
5. **03, `what-was-done-to-both-sides`, step 3:** its last sentence is the answer to a box of the question it covers. End at "It still works."
6. **03, `what-is-left-after-x`, step 2:** "were different, so" is the rule two of its questions ask for. "An `$x$`-term is still here" is enough.
7. **03, `two-first-steps`, step 3:** its reason is the reason a box asks for. Say what was done, not why it could be.
8. **03, the two examples for error questions.** `clear-a-fraction-from-every-term`, step 1, says the very mistake. `find-the-first-error` points at it in its problem ("Take care with the 5"), and its right answer is the same number as the wrong answer in the question. Plain words, and another number.
9. **03, `find-the-missing-number`, step 3** says "compare" and "test", and shows one side only. Show both sides at `x = 1`.

The Spanish of each changes with it.

## Better, and not a condition

- `decimals-on-both-sides`: the check of a decimal problem ends on `13/2 = 13/2`. `6.5` is what a student would write.
- Two Honors practice questions with a fraction in front of a group are given an example with no such group: `h:m3l1h-pr-3` and `h:m3l1h-pr-6`. The lesson's other fraction examples are nearer.
- `fraction-in-front`, step 1: 5 times 2/5 is 2, and the line shows -2. Say it with the minus sign.
- "The first equation" is unclear where there is only one: "the equation you started with".
- The checker's browser driver is in no CI job yet.

## What I ran

- **Switch off: the built site is the base's, byte for byte,** 746 files.
- **Near tests:** 30 of 30, `switchLedger.test.mjs` among them. No existing test was changed, skipped or loosened. Lint: no error.
- **Ten breaks of mine, each red:** a false step, a wrong answer, an example that opens by itself, the answer guard off, the "already on the assignment" guard off, a lesson's own example replaced, one that moves replaced, a question known by its id alone, Spanish with another number, and words shown while the file is awaited.
- **120 made-up students, three versions each, 66 questions (23,760 looks):** none was shown a problem of their own lesson, exit ticket included, and none was shown their own answer as the result. In 98.3% a written example was there; 241 kept today's words and 162 had none.
- **On a screen** (sealed rig, start "proved", nothing outside reached), on this exact cut: all 34 examples at 1366 by 768 and 360 by 740, 68 watches, every step finished and nothing too wide, the mended step among them. The six edge cases passed.

## What I did not run

- The whole suite and `tests/tools`: the lane's run is on the tree before this one. **It is owed on the final tree.**
- Safari, Firefox, a signed-in student in the whole app. No emulator suite: no server function changes.
- I read the Spanish and found no false sentence. No Spanish-speaking teacher has read it.
