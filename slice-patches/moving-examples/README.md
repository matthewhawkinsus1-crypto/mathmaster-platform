# Moving examples (track 13): the form, the player, the first lesson

Base: `225bf1b91d` (the tip of `claude/lane-after-release-set`) with its trial, 02 to 60, applied by `git apply --index` in file-name order: tree `0dfd339e0660`, the trial folder still in it.

**READY: 01 to 25 with the workflow file.** Both auditors said TAKE on 25 as it is here, and nothing is owed; the whole suite is green on that end. **26: TAKE** by both auditors (31 December, 14:21 and 14:25 UTC). **27: TAKE** by both auditors (14:48 and 14:53 UTC), and the whole suite is green on its end. **01 to 27 are READY but for one thing: the integrator's word on `vite.config.js`.** **01 to 26 must never land without 27 where `MOVING_EXPLANATIONS` is on or will be turned on:** they would show then. One landing of 01 to 27 is silent either way. The workflow file needs the owner's yes, which was given. **Lanes that build on these: 01 to 21, tree `fcb982075cc0`, or 01 to 25, tree `0b36847ce1fd`.**

**The red, and what changed (21:10 UTC).** Whole suite on `40b4b467884b`: 28,326 tests, 28,323 pass, 1 fail, 2 skipped; lint 0. The red was `workedExamplePlayedWhenWanted.test.mjs`: it reads the rebuild list in `QuestionEngine.jsx` as a plain list, and 02 had a second list inside it.

- 02, `QuestionEngine.jsx`: two whole lists, one for on and one for off. That test is not changed.
- 02, its own test: it spelled out the old line. It now holds that the two lists differ by the written example alone, and is red with it left out.
- The workflow file: `ciAreas.mjs` names the new driver and its page, so a change to them alone runs the job. `ciDriversInTheirArea.test.mjs` was red without it.
- 03: the same examples; only the tree under it moved.

Each file is one plain change. `git apply --index` and `git am` give the same trees. In this order:

| Patch | sha256 | Tree after | What it is |
| --- | --- | --- | --- |
| `01-PLAN-FORM-AND-CHECKER.patch` | `10461c354bd9f1075362719f15c716b0a433024e45e9418591933354f768050f` | `6dfb800e415c` | the form a writer fills in, and the program that checks it |
| `02-THE-PLAYER-SHOWS-ONE.patch` | `a8f3c856fcae40730504e3db102f4aecf9e0c0c2eda227ad71d33fc4485f36d4` | `d6b829a83459` | a question shows the example written for it |
| `03-ALGEBRA-1-M3-T1-L1.patch` | `d43525c2b66ff466c108a6a2c6564626889d3eb8bfeb756a70bfa88ffb5c7d05` | `f68825d3461e` | 34 examples for 66 questions of Algebra 1, Module 3, Topic 1, Lesson 1 and its Honors copy |

**The audit: TAKE on 01 to 18 and on the workflow file, on the sums here** (31 December, 03:55 and 04:25 UTC). 14 and the lesson of 18 were TAKE WITH CHANGES; the changes are made. 19 was TAKE WITH CHANGES; the changes are made. **TAKE on 19, 20 and 21, on the sums here** (31 December, 07:28 UTC). TAKE on 22 to 24.

| File | sha256 | Tree after | What it is |
| --- | --- | --- | --- |
| `04-TEST-BELOW-MINUS-60.patch` | `0008e4ca0e0f4d6ada05991377f9325f8abba5c436a30037e027b67460b6a97e` | `b207024dc7dc` | tests only: the gap the audit named |
| `05-FORM-READS-A-LETTER-BEFORE-A-BRACKET.patch` | `a0472bec8afb4901152bccd8d959d24b0aa6021591c191c72e44d22040188b09` | `24137b721f5d` | `4x(x - 1)` multiplies. `f`, `g` or `h` before a bracket with no rule is a fault. The checker is no longer slow on roots |
| `06-A-NUMBER-ONLY-WHERE-IT-IS-ONE.patch` | `1cbbcf99b349c5dd4e65d65ffc625f2393e7f5efcd3c642faa076c5c912ea1f7` | `e51b0da8ae9b` | **the guard: please read closely.** An answer is looked for in every line a student reads, by what it comes to and as it is written. The answers are the platform's own list, or worked out from the question (`knownAnswers.js`); where neither can tell, no written example is shown. An example that states a rule or an equation of the student's own work is passed over |
| `07-WHAT-IS-DRAWN-RIGHT.patch` | `d0e05e28bde4580a33337b11622641c83c9736a918d2a541aa765f0166c450fe` | `829e07d278b9` | matrices stay on one line, fractions do not touch, a half-open interval must be written so that the app draws it right. A long formula of the problem or the answer is broken after its sign, so that the opening page fits 360 px |
| `08-THE-WALK-SEES-MORE.patch` | `16264da061178bd39ae371d24f6932c63bda48b5eef7fb68f2effc7d1c93aa79` | `2a2fe2c54947` | the browser walk compares each formula with its text, sees a bracket with no other half, a line that sticks out of its frame, and an opening or answer page that is cut |
| `09-SECOND-EXAMPLES-FOR-WARM-UPS.patch` | `9fd3754c5872a049f6683715c6c47299d98ae1b9dca6e15f60764e85725f7fe4` | `aeb205b8cd19` | three more examples: one was not enough for four Warm-Up questions |
| `10-THE-PARTS-OF-A-PLAN-AGREE.patch` | `8f3342370d93237d180759ea4363a6be0d6af60d24d7f91c44c581b307748564` | `635a252a2b22` | the checker ties the problem, its working and the spoken answer; tries 60 assignments where a class shares its numbers; follows a borrowed card; keeps an example away from the lines of its own lesson; names the questions whose answer nothing can tell |
| `11-NOT-NEAR-ANOTHER-QUESTION-OF-THEIRS.patch` | `3e451a7792e09c8810d5b18ea784382c1fed4be90002bce48d740fa192a675fe` | `0d738981c595` | **new.** The player passes over an example that has a side of an equation, worked out or not, and the answer of another question the student is given, exit ticket too. It asks about the questions that are the same for every student and the one on screen |
| `12-WHAT-A-PLANE-SHOWS.patch` | `6c2d906b7ffe3951561a72d93bdf89ea3a3113718edb62cc3bcafc2c6cf71574` | `17d7849718ee` | **new.** Checker and guide: arrows, shading and words that draw are held to the drawing. `>=` is read as one sign |
| `13-WHAT-IS-NO-ANSWER-TOLD.patch` | `37ab023d547cb4fd2c52cb5047b3eef326e3a69d65d57163d7431ede16daec71` | `8693be0a34ee` | **new, asked for by the writers.** A root's index, an exponent of -1 and a side that is only 0 are not taken for the answer. Nor is a figure's or a card's number. Two answers a review gives in brackets are now read |
| `14-STACKED-LINES-READ-ALOUD.patch` | `0f0a771e67fc5fb6609926e56722dd4cf184477fa4128e533c4fa49210073f2d` | `e5d98803cb37` | Equations one under the other are read aloud one after another, not as "a 2 by 1 matrix", in English and Spanish. `speechText.js`, only with the switch on. Cut again: with the switch off nothing of it is left in the site |
| `15-MORE-ANSWERS-ARE-READ.patch` | `326627c77fbb2695b60181c3b433b4572ea3337cdb8369df2eef00e6a9ea4f93` | `e97a6ea3ac5c` | the guard: more ways of writing a number are seen, asked for by the audit; a system of inequalities in standard form and two inequalities on one card are read. A value put in with a decimal comes out as a decimal |
| `16-LABELS-STAY-READABLE.patch` | `0fcde8d56c7590e1bceec251f038ee64aeb7ff74b208e3e2826e7654dfa800a4` | `edcf21df69fc` | the checker refuses labels of a plane that cover each other or a dot, or do not fit, and a plane of more than 40 squares. The walk asks up to six students before it says that an example was not watched |
| `17-A-STAND-IN-FOR-A-CARD.patch` | `3d745c5aa12cb64758d138a223dd3bcb688793705b4fb72bb4ff5b06cbafd4c2` | `f4d827c0a726` | a plan marked `standIn` may be shown where the lesson's own card is withheld (track 14's switch decides that), and nowhere else |
| `18-ALGEBRA-1-M3-T2-L4.patch` | `26a562eb4354b3746f0883bd45b52797b8328bf65915857c8e80fa3fd562a02b` | `08bb49665511` | **a lesson:** 31 examples for 46 of the 48 questions of Module 3, Topic 2, Lesson 4 and its Honors copy. Two Warm-Ups need a number line, which the board cannot draw |
| `19-ALGEBRA-1-M3-T2-L5.patch` | `5c0984b0cbec07f98889e4d787bd7b38ec74c61ebe078bfe27ea00621bfc00d4` | `5ffa71303cd0` | **a lesson:** 26 examples for all 43 questions of Module 3, Topic 2, Lesson 5 and its Honors copy. Cut again: a list too wide for a phone, dotted lines that lay on an axis, and other numbers for a triangle |
| `20-THE-MIDDLE-LINE-AND-WHAT-WRITERS-MET.patch` | `23a64fa3fa99e3ece69e7f1c6f25568590a390e4c440a76fc2384cacf3072fc7` | `df544886147e` | **TAKE.** The guard reads the middle line of a step in three more cases, and two more kinds of question. A lesson's own card made to move is not refused for its problem. `withoutWritten` gives what is behind the written ones. The walk does not take a price for a formula, and proves its fonts |
| `21-THEIR-LINE-AND-ONE-SPELLING.patch` | `1afeb836c6ded14857569cf10fc8a587895ad3b30390d4afb73f1996dae1df8f` | `fcb982075cc0` | **new.** The guard knows the student's own line of the plane when it is written another way, and a number in every way an answer box, a step or a sentence writes it. Two lines of the guide say what no program sees |
| `22-ASK-400-TIMES.patch` | `d69f2c4319bdd622b1c0ecb5f5257a35109e541d1836a9f45d1ddb93daeb7cd1` | `3b147cf4e5cf` | **new, asked for by the lanes lead.** `check-moving-examples --times=400`: once before a lesson is called ready. It prints for each question how often no example was safe; more than 1 in 100 is a fault. Tests, checker and guide only |
| `23-TWO-MORE-FOR-LESSON-ONE.patch` | `b10027a8d398436a733ccbda2b21f372e0d0f8e9e9b9f969fa99e5b6f029a626` | `c259265803b4` | **new.** Two more examples for the first lesson. With 22's run three of its questions were over the limit; now none is |
| `24-FOUR-MORE-FORMS-AND-WIDE-ANSWERS.patch` | `191d093cf5e0dd6d419b8188623b5af8fd4c6e35fef1a842afecba484d816032` | `f253880512ab` | **new, asked for by the audit and by a writer.** The guard reads four more ways of telling an answer. The checker holds the answer page to a phone's width too. The guide says what to write down after the run of 400 |
| `25-THE-BOX-UNDER-AN-ANSWER-PAGE.patch` | `7a7b07934feea874ae274c3aa8a1272036c82ff0d1660862310ea22cad38c630` | `0b36847ce1fd` | **new, asked for by the lanes lead.** The box under an answer page stays closed after a written example where today's app plays none. Everywhere else it is as it was. One line of `WorkedExamplePlayer.jsx`, its test, two cases in the browser walk, one line of the guide |
| `26-OPENS-ONLY-WHERE-TODAYS-DOES.patch` | `bf560f9d01cc2c4d86eef0b9e2062c841595a8211c0dbbeba0c814e1d5effdee` | `773d6556d93e` | **new, asked for by the lanes lead.** On the second Classwork question of a skill a written example stays closed where today's stays closed. Asked for, it is whole. By a rule, in `writtenExamples.js`; no file that must be asked for. One word turns it round: `OPENS_WHERE_TODAYS_STAYS_CLOSED` |
| `27-A-SWITCH-OF-ITS-OWN.patch` | `d020b0dc89d6e4353537b0f2f836114e3861d785e966a4af4cd77e2133d1811a` | `de14080e211a` | **new, asked for by the lanes lead. Waits for the integrator's word on `vite.config.js`** (an import, a line and two comments). The written examples hang on `WRITTEN_EXAMPLES`, off, in a small file of their own, and only with `MOVING_EXPLANATIONS`. The app's own lines keep the old switch |
| `workflow/WORKFLOW-WRITTEN-MOVING-EXAMPLES.patch` | `cf807cce5201b0b647220e6ba39ededed65127170d2eeeda4991e1cf83eacf17` | `4245bb23514c` on 21, `8c1a565ce579` on 24, `fe21c58b1ed9` on 25, `6640cd1bc5eb` on 26, `1ceccc9b0b9d` on 27 | **for the integrator to place, not before 02; the owner said yes.** One step more in job `student-replays`, about a minute, its row in `pass3BrowserDriversInCi.test.mjs`, and its driver in `scripts/lib/ciAreas.mjs` |

**The limit of 11, accepted by the lanes lead on 31 December.** It checks the questions that are the same for every student, and the one on screen. It does not check the numbers a student was dealt in another question: those are known only to the workspace (`src/app/student/assignmentWorkspaceView.jsx`), which is not to be touched for this. The writers' checker refuses such near misses over 30 made-up students. Counted on this lesson, 200 assignments, 13,200 times an example is asked for:

| | Passed over |
| --- | --- |
| by 11 as it is | 0 |
| if the workspace handed those numbers over too | 7 (3 get another example, 4 see today's) |
| no safe example at all, as before 11 | 20 |

- **Switch:** `WRITTEN_EXAMPLES`, off, and only where `MOVING_EXPLANATIONS` is on too (27; before it, `MOVING_EXPLANATIONS` alone). **No server function, no file under `functions/`.**
- **Changed in the app, by 02:** `QuestionEngine.jsx`, `examplePlayer.js`, `WorkedExamplePlayer.jsx`. `MovingBoard.jsx` and `movingStage.js` are not touched. No existing test was changed.
- **The guide for writers:** `docs/plans/2026-12-30-moving-examples-writers-guide.md`.
- **One question has none:** `m3l1h-cw-2` (Honors) asks why both sides may not be multiplied by 0, and any example would answer it.

## What the audit asked, and what was done

Audit of track 13, 30 December, 19:17 UTC: TAKE WITH CHANGES on the cuts before these. It had solved all 34 problems by hand first; all 34 answers agreed. Its nine changes, all made:

1. **01:** `sameSolutions` looks out to a million on both sides, and finds a square that touches zero without crossing it. The audit's four cases are tests, with six more.
2. **All:** one plain change each.
3. **02:** the ledger is 0 in one step from `9c9f13f819e7`, and from the trial base. No joined record was needed: my line stood beside an older change, and now stands elsewhere.
4. **02:** the "file that comes late" check waits until the question has stopped waiting, and is red if nothing is offered.
5. to 9. **03:** six rewordings, in English and Spanish. Which examples and how stays in messages.

Its "not conditions" are made too, but for the CI line, which is with the lanes lead.

**Which forms the guard reads (21).** Fractions, mixed numbers and decimals; roots from the square root to the sixth, with a number or a letter in front; powers; products; thousands with a comma; each in LaTeX, typed as in an answer box, or in the words of a sentence. The list itself is `FORMS` in `tests/platform/movingExamplesPlans.test.mjs`. It is the list of track 14's rule for examples and a student's own questions, so the two read alike. A matrix's size, 3 × 4, is read as a size and not as 12. **Not read:** an answer that is a whole sentence, a unit, or the role of one part. The guide tells writers so.

## For whoever turns the switches on

Tried on 01 to 28 (`9bd212e2330d`) with the tests nearest to the two switches, 411 of them. A test that holds a switch off goes red when it is turned on. That is its work: it moves in the same change, with its reason.

- **`MOVING_EXPLANATIONS` alone: 6 go red, none of them from this lane.** Three in `movingExplanationsOff.test.mjs`; two that hold every Step Algebra example byte for byte; and the list of switches, whose row must say "on".
- **`WRITTEN_EXAMPLES` as well: 2 more, both ours.** "The written examples have a switch of their own, off" in `movingExamplesInThePlayer.test.mjs`; and, with 28 in, "the moving pictures are tried alone" in `pass3BrowserDriversInCi.test.mjs`. For the second, name `'globalThis.__WRITTEN_EXAMPLES__': 'false'` in `stepAlgebraReplayMoving.vite.config.mjs`, so that its server stays with the first switch alone. The switch's own row must say "on" too.
- **With track 14's `EXAMPLES_KEEP_CLEAR` on as well:** the walk's page, `movingExamplesWrittenMain.jsx`, does not call `keepOwnContext`, so it can show an example that the app holds back. Add that call before the walk is run with all three on.
- Only the tests nearest were run so, not the whole suite.

## 28: CI tries the moving pictures alone too. A separate file; 01 to 27 land without it

**READY but for the owner's own yes, through the integrator, as it changes `.github/workflows/student-teacher-journeys.yml`.** Both auditors: TAKE (16:36 and 16:50 UTC). `workflow-28/28-CI-TRIES-THE-MOVING-PICTURES-ALONE.patch`, sha256 `32962bdd3d438c51df2a40cf88b63674e0c46ad04b8a2e19e87b9b14f4224e1f`, on 01 to 27 **and the workflow file**: `1ceccc9b0b9d` to `9bd212e2330d`; on the posted end `68b44b11bd10`.

- **Why:** `MOVING_EXPLANATIONS` may be turned on before `WRITTEN_EXAMPLES`. Since 27 the one moving server of job `student-replays` has both on, so nothing in CI tries the first alone.
- **What:** that server has `MOVING_EXPLANATIONS` alone again, its file as it was before 27, for `stepAlgebraReplayMoving` and `planeReplayMoving`. The walk of the written examples gets a server of its own with both, on port 5197: one step more in the workflow, and the walk's step is sent there. Nothing of the app changes.
- **Ran:** its test is red without the change; four breaks, each red; 380 of 380 near tests; ledger 0 as one commit on both bases. The whole suite with `tests/tools` on `9bd212e2330d`, nothing uncommitted, in twelve parts one after another: 3,006 files, 28,385 tests, 28,383 pass, 0 fail, 2 skipped; lint 0.
- **Minutes it adds, measured** on the sealed rig, the whole job three times, green each time, nothing outside reached: **about 10 seconds.** The walk with its server takes 153 and 149 s with 28, 141 s without. The whole job took 833 and 808 s with it and 787 s without, of a limit of 20 minutes; most of that difference is in steps that 28 does not touch, so it is the machine's own.

## 27: a switch of its own

`MOVING_EXPLANATIONS` may be turned on for what the app has today: the examples it plays itself move. The written examples hung on the same switch and would have come with it. Now they have their own.

Built on the posted end (`d2941fbe7e47`), compared by content, 746 files:

| | Against the posted end | Files that differ |
| --- | --- | --- |
| (a) `MOVING_EXPLANATIONS` on, `WRITTEN_EXAMPLES` off | with `MOVING_EXPLANATIONS` on | 0 |
| (b) both off | as it is | 0 |
| (d) `WRITTEN_EXAMPLES` on alone | as it is | 0 |

**(c) What turning both on costs in the first load,** gzip, by `slice-patches/first-load-bytes/measure.mjs`: sign-in +30, student Home +523, teacher Home +695 bytes; within the budget. Of these the moving pictures alone are 0, +1, +1.

- **Tried first without `vite.config.js`:** a word in a file of our own, read by the app's lines. In each of the three forms tried, a build with `MOVING_EXPLANATIONS` on differed in 719 files. Only a value that the build is given folds away.
- **Tests:** two new ones; four red without the change; ten breaks, each red. In the test of 02 to 26, the lines it holds of the app moved from the old switch's name to the new one's, for this reason and no other. 720 of 720 near tests.
- **Trees:** `git apply --index` and `git am` give the same one. On the posted end `7e2a9820c70f`, `64aedb04b28d` with the workflow file. Ledger 0 as one commit on the trial base, the posted end and main. The file of records for 01 landing first still works on top of 27, and never with 01 to 27 together.
- **CI's own job `student-replays`, whole,** on `1ceccc9b0b9d`, sealed rig, nothing outside reached: 7 of 7 commands pass, the walk with them.
- **The whole suite with `tests/tools`,** on `1ceccc9b0b9d` itself, nothing uncommitted: 3,006 files, 28,384 tests, 28,382 pass, 0 fail, 2 skipped; lint 0.
- **In a browser with `MOVING_EXPLANATIONS` on alone** (the auditors, sealed rig): today's examples play, no written one is shown, and their file is not asked for. `stepAlgebraReplayMoving.mjs` and `planeReplayMoving.mjs` pass so too, 29 and 41 checks. CI's own server for those two now has both switches on; a way to start it with the one alone is owed in a later cut.

## 26: what opens by itself on Classwork

The app opens an example by itself on the first Classwork question of a skill, and on the second one too, with its first steps only, if that example can hand over there. Many of today's cannot, and stay closed. A written one always could. So with 01 to 25 alone, an example opens at **57 questions of all lanes where nothing opens today** (this lane 12, 13b 20, 13c 4, 13d 21; 31 have a card of the lesson, 26 the app's own). None goes the other way.

- **With 26: 0.** The 158 that open today still open.
- **For the owner (ME2):** may a written example open there, first steps only? Yes is one word changed to `true`, and the test that holds it to `false`.

Ran, 31 December, 14:00 UTC:

- **Tests:** two new ones, over every plan file's Classwork; red without the rule; six breaks, each red. 395 of 395 near tests.
- **Trees:** `git apply --index` and `git am` give the same one. On the posted end `997a143707a7`, `cd7c479ecc4f` with the workflow file. Ledger 0 as one commit on the trial base, the posted end and main. The file of records for 01 landing first still works on top.
- **Switch off, on the posted end, with all 26:** the built site is the base's, byte for byte, 746 files; first load 0 / 0 / 0. One row in the list of switches was added after it.
- **Browser** (sealed rig, nothing outside reached, 1366 by 768): two new cases of the walk. `m3l1-cw-2` opens today and still opens; `m3l1-cw-4` stays closed, and is whole when asked for. With the word turned round, `m3l1-cw-4` opens and the walk is red.
- The whole suite was stopped on this end, as 27 is the final one.

## Ran on 25, 31 December, 10:55 UTC

- **Its test** runs the player's own two lines on every question of every lesson that shows examples. Red without the change; five breaks, each red. 298 of 298 near tests.
- **Trees:** `git apply --index` and `git am` give the same one. On the posted end `0835abdae09e`, `942fa440c1b4` with the workflow file. Ledger 0 as one commit on the trial base, on the posted end and on main. The file of records for 01 landing first still works, on top of 25.
- **Switch off, on the posted end, with all 25:** the built site is the base's, byte for byte, 746 files. One line of the guide and the walk itself changed after it.
- **Browser** (sealed rig, nothing outside reached, 1366 by 768, the real question screen on the check's own page): the walk's two new cases pass, one question with no example today and one with one. Also every question of one lesson of another lane, where today's app plays none: closed at all 30.
- **`QuestionEngine.jsx` is not touched by 25.**
- **Two auditors: TAKE** (31 December, 12:14 and 12:38 UTC). Their one change was in the browser walk only: its two new cases open in their own lesson, whatever unit is watched, and are left out with a printed line where that lesson is not in the folder named. One of them walked all three lessons in full (78, 62 and 52 watches), no unit, and a folder without that lesson: all green.
- **The whole suite with `tests/tools`,** on `fe21c58b1ed9` itself, nothing uncommitted: 3,006 files, 28,380 tests, 28,378 pass, 0 fail, 2 skipped; lint 0.

## How a stored question is recognized, checked on every lesson

An example is found by the stored question's own words. Track 14 asked what happens where a lesson is stored another way. Checked on all 1,664 questions of the 55 lessons: imported as a teacher does, and exported with the app's button and imported again, **every one is recognized.** Only a lesson's text without the export's marker, imported again, differs: 33 equation questions, of which 7 have an example in any lane. No button of the app gives that text. Such a question shows today's example, never a wrong one. Nothing was changed for it.

## If 01 lands before the rest: one file of records, for that way only

01 to 24 in one step need nothing more: the ledger is 0 on the posted end, on main and on the trial base. **Where 01 is in the base already** and 02 to 24 come as one commit, it is not: 26 lines of `planForm.js` and `module3-t1-l1.js` have no box, and two records are gone. Found by lane 13d.

- `records/ONLY-WHERE-01-LANDED-FIRST.patch`, sha256 `f7dc0372f4e7f8e92436c02f48ed3027e8d6e0207ac2f98c6d35bb174467c0c4`, **on top of 24,** with or without the workflow file. Records only: two files under `docs/plans/switch-ledger/`, every line in box b.
- With it, on a base with 01: 0, on both bases, with and without the workflow file. Trees on the posted end: `668a7751cbd9`, `bd9247d9adcb` with the workflow file.
- **Never with 01 to 24 together:** there it makes the ledger fail (1). It fits no other split, such as 01 to 03 first.
- **The auditor: TAKE** (31 December, 09:30 UTC).

## The emulator jobs: which ones CI would choose, and which have run

`node scripts/ci-changed-areas.mjs --base <the posted end>` on the tree of 01 to 24, as one commit on it:

- `git diff --name-only <the posted end> HEAD -- functions firestore.rules firestore.indexes.json storage.rules firebase.json` prints **0 files,** of 41 changed (44 with the workflow file).
- **The planner chooses its emulator jobs all the same.** `full-platform-suite` runs on every pull request, with its Firestore, Auth and Storage certifications. `student-pass3-emulator-journeys`, six jobs, is chosen because `src/QuestionEngine.jsx` changed. With the workflow file every workflow runs, as any change under `.github/` does.
- **The six of `student-pass3-emulator-journeys` ran** on `920f75a86564` (01 to 24 on the posted end), 31 December, 09:22 to 09:54 UTC, one at a time, sealed rig, nothing outside reached. **6 of 6 pass:** `pass3-test-cycle-rich-tools`, `pass3-test-cycle-lifecycle`, `pass3-live-challenge-shell`, `pass3-graph-feature-rush`, `pass3-systems-rush-screens`, `pass3-graph-the-line`. The switch is off in them, so they say that nothing else broke, not that a moving example plays there.
- **The emulator certifications of `full-platform-suite` were NOT run.** The server and the rules are the base's, file for file.

## Ran on 22 to 24, 31 December, 08:05 UTC

- **The 89 tests** of the plans and the player: all pass. Each part of 22 (12) and of 24 (7) was broken once and its test was red.
- **Asked 400 times, every question above 0** (more than 4 would be a fault):

| Question | No safe example, of 400 |
| --- | --- |
| Module 3, Topic 1, Lesson 1, Honors: `m3l1h-wu-3` | 1 |
| Module 3, Topic 2, Lesson 4: `m3t2l4-wu-3` | 1 |
| Module 3, Topic 2, Lesson 4: `m3t2l4-p-5` | 1 |
| Module 3, Topic 2, Lesson 5 | none |

- **Trees:** `git apply --index` and `git am` give the same one. On the posted end: `920f75a86564` after 24, `d819833a9088` with the workflow file. Ledger 0 from both bases.
- **Every lane's pushed plans on 24:** six new faults, five answer pages too wide and one example told in words; the two lanes know them.
- **Switch off, on the posted end, with all 24:** the built site is the base's, byte for byte, 746 files. One line of the guide changed after it.
- **Lesson 1 in a browser,** on `fb7d4c1938a9`: all 39 examples at 1366 by 768 and at 360 by 740, 78 watches, no fault.
- **Ledger as one commit,** on the posted end and on main (`23f5bdcca`): 0 both ways, after 21 and after 24, with and without the workflow file, and with the keypad patch.
- **The whole suite with `tests/tools`,** on `8c1a565ce579`: 3,006 files, 28,379 tests, 28,377 pass, 0 fail, 2 skipped; lint 0.
- **A limit of 24:** its count of width is a little strict where an answer has many brackets. Two answers of 25 were whole on a phone, and it refuses them. Split such an answer in two.

## Ran on 01 to 21, 31 December, 06:55 UTC

- **The 84 tests** of the plans, the player and the form: all pass. Each of the 14 new parts of 21 was broken once and its test was red. The checker finds no fault in the three lessons.
- **Trees:** `git apply --index` and `git am` give the same one. On the launch line's posted end (`d2941fbe7e47`): `d50a0d96f1ec` after 19, `f5a78b1d7da1` after 20, `d4749aeff7ef` after 21, `08386630c586` with the workflow file. Ledger 0 from both bases.
- **Switch off, on that end, with all 21:** the built site is the base's, byte for byte, 746 files.
- **Every lane's pushed plans on 21:** no new fault. 86 stand as before; each lane is told its own.
- **The walk of lesson 5 with the 19 that is here** (tree `1c6874ddb2e5`, sealed rig, nothing outside reached): all 26 examples played to the end at 1366 by 768 and at 360 by 740, 52 watches. Today's own checks pass too. I looked at the changed pictures at both sizes. Not walked again on 21: it changes the guard, its test and the guide, not what an example draws.
- **60 assignments or 400:** 12,000 askings in the three lessons, 47 with no safe example (0.4%), in six questions. 60 finds three of the six, 200 finds five. Such a student sees today's example, so nothing is given away.
- **The whole suite with `tests/tools`,** on `4245bb23514c`: 3,006 files, 28,374 tests, 28,372 pass, 0 fail, 2 skipped; lint 0.

## Ran on 13 to 20 as first cut, 31 December, 05:56 UTC

- The 64 tests of the plans and the player. Each new part was broken once and its test was red. The checker finds no fault in the three lessons.
- **Trees:** `git apply --index` and `git am` give the same one. On the launch line's posted end (`d2941fbe7e47`): `73b99a8416a5` after 17, `ecada909cbf7` after 20, `ad0125b70eb3` with the workflow file. Ledger 0 from both bases.
- **Switch off, on that end, with all 20:** the built site is the base's, byte for byte, 746 files. A first cut of 20 was not (192 files differed), and was mended before it was sent.
- **The walk of all 94 examples,** on 01 to 19 as they were at 05:02 UTC (`3a9e70feaf28`), sealed rig, nothing outside reached: all 94 played to the end at 1366 by 768 and at 360 by 740, 188 watches. **One fault:** a list of eight numbers in lesson 5 was 13 to 17 px too wide on a phone. Mended in 19.
- **Fonts:** the folder the walks run in has its own `node_modules`, not a link, and "outside of Vite" is in none of their logs. From 20 on the walk itself fails where the mathematics is not drawn in its own fonts.
- **Running:** the walk of lesson 5 again; 60 against 400 assignments. **Waiting for the audit:** the whole suite with `tests/tools` on `49e1079abc89`.

## Ran on 01 to 12, 31 December, 03:00 UTC

- **Every test that names a file these patches change:** 7,261 of 7,261, in the files of a wider list than before, on `5508fc9e96ed`. One line of the writers' guide changed after it. The 47 tests of the plans and the player are among them.
- **Each new part was broken once** and its test was red. Two breaks in 11 passed at first (their questions drawn more than once; the lesson's own card): its test now holds both.
- **Trees:** `git apply --index` and `git am` give the same one. Ledger 0 after 12, from both bases.
- **On the launch line's posted end** (`d2941fbe7e47`): all apply as they are, `15ebaed56a1d` after 12, `bce66a336bde` after the workflow file, ledger 0 from main (`23f5bdcca`).
- **Switch off, on that end:** the built site is the base's, byte for byte, 746 files. First load 0 / 0 / 0.
- **Browser, on `17d7849718ee`** (job `student-replays` with the new check, sealed rig `8590bdb9345e`, nothing outside reached): green. All 37 examples played to the end at 1366 by 768 and at 360 by 740, 74 watches. Every opening and answer page is whole at 360. Both edge cases and today's two moving checks pass. Reached by the check's own page, not by a signed-in student in the whole app.
- **Every lane's plans on this checker:** 741 plans in 29 files. This lesson has no fault. The others have 72; each lane is told its own.
- **Cost of 11:** about 25 ms the first time and 9 ms after, on this machine, only when an example is ready to be shown. Not measured on a Chromebook.
- **Not run on these cuts:** the whole suite with `tests/tools` (the audit asked that it wait for its word), emulator suites, Safari, Firefox, the other browser jobs. No Spanish-speaking teacher has read the Spanish.

## Ran on the cuts of 23:50 UTC, 30 December (withdrawn since)

- The 30 tests of the plans and the player. Ledger 0 after 10 and after the workflow file, from both bases. `git apply --index` and `git am` give the same trees. Each new part was broken once and its test was red.
- **Every lane's plans on this checker, 537 in 21 files:** eight faults left; each lane is told its own.
- **On the launch line's posted end** (`d2941fbe7e47`): all apply as they are, `c0718f0f1028` after 10, `65284de127fa` after the workflow file, ledger 0 from main.
- **Every test that names a file these patches change:** 224 files, 2,634 of 2,634.

## Ran on the cuts of 23:20 UTC (before the last changes in 03, 06 and 10)

- **Every test that names a file these patches change:** 224 files, 2,632 of 2,632, before the last line of 10 was mended (the checker looked at an answer that is never drawn). After it: the 28 tests of the plans and the player. Ledger 0 after each file.
- Each part of 05, 06, 07 and 10 was broken once, and its test was red each time.
- **Every lane's plans on this checker, 537 in 21 files:** four faults, each real or answered by one word (`notUsed`).
- **On the launch line's posted end** (`d2941fbe7e47`, `0efb9ca4b`): all apply as they are, `9b8b91820307` after 10, `0cac1333083b` after the workflow file; ledger 0 from `23f5bdcca`, which is main.
- The switch-off build was the base's, 746 files, on the tree before 05.

## Ran on the cuts before (03's tree `40b4b467884b`)

- Near tests on 03's tree: 103 of 103, `switchLedger`, `ciPlan` and `workedExamplePlayer` among them. Ledger 0, from both bases, after each.
- Five more breaks of the checker, each red (11 of 01 and 12 of 02 before).
- **Switch off: the built site is the base's, byte for byte,** 746 files; first load 0 / 0 / 0.
- **Browser, on exactly these cuts** (sealed rig `8590bdb9345e`, nothing outside reached): all 34 examples played to the end at 1366 by 768 and at 360 by 740, 68 watches; every edge case passed; today's two moving checks passed with them.
- **Minutes for CI:** the new check as CI would run it took 57 seconds.
- The whole unit suite, 3,006 files, 164 of them `tests/tools`: **one red**, told at the top.
- **Rehearsed on the launch line's posted end** (`ae1bfe9d3e2f`, `eb49e40c0`): all three apply as they are, end tree `5af9fc001816`, ledger 0 from `23f5bdcca`, 58 of 58 near tests. No browser and no whole suite there.
- **Not run:** emulator suites, Safari, Firefox, the other browser jobs, a signed-in student in the whole app. No Spanish-speaking teacher has read the Spanish.

**Withdrawn:** 20 `b58ebf67b68d`; 19 `709865e86eb1`; 14 `8a43d113e507`; `15-ALGEBRA-1-M3-T2-L4` `9b0d32bad862`; `16-TWO-MORE-KINDS-OF-ANSWER` `9b7717a12bfd`; `17-ALGEBRA-1-M3-T2-L5` `e462ef3b205d`; 01 `5e6276632736`, `628851e9a842`, `b5df0491a1d7`; 02 `a2c52ad39e01`, `e5430a2d6e25`; 03 `62306a5b5cd4`, `09e49fd22aad`, `023cc5802dbf`; workflow `a75c4c924bd2`; 03 `7dc9e1be421b`. 06 `0a6734fbafc4`; 07 `c62e72c5aef7`; 08 `a04a4a662099`; 10 `c2d3c1fcef3c`.
