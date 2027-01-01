# Audit eight: verdicts

Independent audit lane for the integrator, beside audits six and seven. Newest first. Every number below is this lane's own unless it says otherwise.
Product code and tests are never changed here; what is owed is listed for the lane that made the patch.

Queue, by what an evaluator from another district meets first (the owner's order of 22 December, through the integrator):
1. Teacher-facing fixes from `claude/lane-polish-fixes`, `claude/lane-accessibility-fixes` and `claude/lane-content-fixes`, and the guides of `claude/lane-teacher-guides`.
2. `claude/lane-grades-6-8-tools` and `claude/lane-new-courses-geometry-precalc-calculus`, in the order they arrive (the new courses' grading patches under `functions/shared` go to audit six).
3. Fixes to today's student view.

## Verdicts

Every patch below: sha256 and resulting tree match the lane's note on base `d542afea7b2f`; `switch-ledger.mjs` exits 0; lint exits 0. My own full platform run on the teacher guides, both patches together (tree `e53366898928`), is clean: exit 0, 22,103 tests, 22,101 pass, 0 fail, 2 skipped. The same on the three polish fixes together (tree `15b2407337cd`): exit 0, 22,085 tests, 22,083 pass, 0 fail, 2 skipped. The same on Shapes on the plane, second cut (tree `e39ec778a138`): exit 0, 22,099 tests, 22,097 pass, 0 fail, 2 skipped. The same on the second batch of polish fixes (combined tree `793299b273bd`): exit 0, 22,103 tests, 22,101 pass, 0 fail, 2 skipped. The same on grades 6 to 8, all three patches (tree `a44f8d60ff90`): exit 0, 22,163 tests, 22,161 pass, 0 fail, 2 skipped. The same on the three accessibility groups (tree `a458a7adaa5f`): exit 0, 22,105 tests, 22,103 pass, 0 fail, 2 skipped. **My full run on the second Geometry patch is not finished**, so that verdict stands only if it passes. The lesson content patches run after it. The second batch is on base `4d3a1e29f`. Main itself: 22,081 tests, 22,079 pass, 0 fail, 2 skipped.

| Patch | Verdict | What is owed |
| --- | --- | --- |
| CALC-KEYS-IN-ORDER (`2706968ae162`, no switch) | TAKE, with the owner's yes | Nothing. |
| OPEN-FULL-STUDENT-RECORD, first cut (`44cb712cd22a`) | VOID | Replaced by `649f843370f2`, in the table below. |
| SAMPLE-NAME-IN-CREATE-ACCOUNT (`64285ae0e681`, no switch) | TAKE, with the owner's yes | Nothing. |
| Teacher guides TG-B1, second cut (`8a024a9b4795`) | TAKE | Nothing. The first cut (`ff213afbceb0`) was TAKE WITH CHANGES. |
| Teacher guides TG-B2, second cut (`00ee5dbe5f63`) | TAKE | Nothing. |
| Grades 6 to 8, patch 1, third cut (`73b72c77764e`; 25 questions) | TAKE | Nothing. The first cut was TAKE WITH CHANGES. Audit ten took its grading and answer keys. |
| Grades 6 to 8, patch 2, third cut (`8583b5fcb494`; data displays, off) | TAKE | Nothing. The first cut was TAKE WITH CHANGES. Audit ten took everything under `functions/`. |
| Grades 6 to 8, patch 3, sixth cut (`7798778fda40`; place a point, off) | TAKE | Nothing. The fifth cut (`dc8d84458352`) is void. The fourth cut was TAKE WITH CHANGES. Rebase needed: see "Together". Audit ten took everything under `functions/`. |
| Grades 6 to 8, patch 5 (`b8d54e3ab7b5`, third cut; circle graphs, off) | **TAKE** | Nothing. The first two cuts (`ed29b266ca7d`, `1907600ffb59`) are void. |
| Shapes on the plane, second cut (`744a37b42413`, off) | TAKE | Nothing. The first cut (`5f031622f093`) was TAKE WITH CHANGES, then on hold. Its marking under `functions/shared` is audit six's. |

### Found on main: Pre-Flight's guard for lessons students have started does not work

Found while auditing GEOMETRY-B2. It is on main today (`5f52032a5`; the three files are the same on `06dfdc163`), and no patch I have read causes or fixes it.

- **What should happen:** Assignments, a lesson's menu, "Review / Edit Setup". Once a student has work in the lesson, saving a change to its calculator rule, class list, questions, delivery or grading rules is refused: "Student records already exist...".
- **What happens:** it saves. I assigned a made-up lesson, a student submitted, I added the grade record the made-up school leaves out, and then changed the calculator rule to none and added a class. Both were saved, with "Assignment setup updated".
- **Why:** the guard (`workspaceAssignmentActions.js`, `hasStudentData`) looks for grades in the student list the page holds. On Assignments that list is the short one, with no grades (`TEACHER_FULL_STUDENT_DATA_TABS` in `screenScopes.js` leaves Assignments out). So it always finds none. The same test sets `allowQuestionRepair` in `TeacherWorkspace.jsx`, so question repairs there are not locked either; that part I read and did not run.
- **Control:** with Assignments added to that list for the test, the same steps are refused and nothing is saved.
- **A second fault, on the same button:** when the save is refused, the screen says nothing. The review stays open and the reason goes only to the browser's console. A teacher also meets this on a lesson assigned to classes of another course.
- Not run: production, or the database rules. As I read the rules, they do not refuse a teacher's change to these fields.

### Pull request #944: the same code as I audited

Head `09423d74e`, on main `c9734b4b6`. Its setup guard and setup review are the files `8fefaad047b9` and `1ac10b730c8a`. They replace `6ba77ae64d7b` and `7c7e1d5aa777`. **Only text in the switch ledger changed, to record the owner's yes (Q280), which I have from the lane's and the integrator's word.** Taken from the pull request's own commits, the code and tests of both are the ones I audited, line for line. **TAKE for these two. Functions and Hosting go together.** The lane's full runs on this main are clean: the guard 22,228 tests, 22,226 pass; the review on it 22,234 tests, 22,232 pass; each 0 fail, 2 skipped. Those runs do not hold the other three patches; the pull request's own CI does.

- On the head: ledger 0, lint 0, 112 of 112 tests it touches, and the browser checks of the guard, the proctor's Submit, the TEAMS unlink and the names pass.
- The other three patches in it are audit nine's. I ran their checks on the join, and did not audit them.
- `delete-sees-moved-students` is not in it. It goes on top without a clash.

### Delete sees the work of a student who moved (Functions, no switch)

**Second cut `456228c17384` (tree `23d843de185c`), on main `0d0883f236ff`: TAKE.** The lane's full run on it is clean: 22,289 tests, 22,287 pass, 0 fail, 2 skipped. The first cut, `bc3096236256`, is void: its full run failed one test. `functions/authoringFunctions.js` is the same as I audited, line for line. The test, `singleClassGuard`, counts the reads of students by a single class and lets the count only go down. The patch removes one, so 5 becomes 4 for that file and 30 becomes 29 in all. That makes the test stricter. Ledger 0, lint 0, 29 of 29 tests in the files it changes pass. The rest of this section is about the first cut.

`delete-sees-moved-students` (now `bc3096236256`, tree `ebc01b60a448`; since the cut I audited, `864d3cd1c607`, only ledger text and one test differ), on the setup guard, from `claude/lane-grades-6-8-tools`: **TAKE, once the lane's full suite is clean.** It closes a real way to lose student work.

- **I ran it on the Firestore emulator, which the lane does not have,** with 600 other students and lesson names with spaces and full stops. Without the patch, a lesson is deleted although a moved student has work in it: six of six kinds of work, and also for a student with no class on file. With it, all seven are refused and the lesson stays.
- **Nothing the two old reads found is missed.** Both read the `grades` records, and the new read takes all of them. A student in the class, a holder of a Test record, and a Review finished with nothing in `grades` are all still counted. Two students count as two.
- A lesson nobody has worked in is still deleted, with its unused Test records and sessions. Other students' work stays.
- Lint 0, 71 of 71 related tests, the built page is the same.
- **When it lands: the ledger.** On the guard it exits 0. Against main, as one pull request with the guard, it exits 1: 3 hunks without a box, 6 records gone. Merge the guard first, or run `--write-pending --prune` and box the three.
- Four faults of mine, three red. The fourth, looking at only the first of the six kinds of work, was green; the lane has added a test, and it is red now.
- The cost: one read per student in the district when the dialog opens, and again on Delete.
- For the owner to know: the number a teacher sees can be higher than before, and some lessons that could be deleted can now only be archived. No new words.

### The fix for that guard

**Recut on main `c9734b4b6` as one commit, `6ba77ae64d7b`, tree `e024e3a77cf9`: the same code and tests, line for line; only ledger records differ. TAKE. Its full suite is clean (see #944).** What follows is the cut I audited.

**Third cut, `4e9baa68da98`, on main `44403d0d1`, tree `2633f8b6fa40`: TAKE, with the owner's yes on its sentences.** The lane's full suite is clean: 22,170 tests, 22,168 pass, 0 fail, 2 skipped. **It needs Functions and Hosting deployed together.** From `claude/lane-grades-6-8-tools`, no switch.

- **New in it: a student who has moved to another teacher still counts,** as the integrator ruled. The browser may not read that student, so the server answers yes or no, with no name and no count.
- **On the Firestore emulator, which the lane does not have,** I called the real function with 301 records and a lesson id with spaces and full stops. It finds the moved student. It finds each of the other five kinds of work alone. It says no when there is none.
- **Who may ask, looked at hard:** a teacher of one of the lesson's classes, whatever the capitals in the address, and any teacher for a lesson with no class. Another teacher, a student and a signed-out caller are refused, and so is a lesson whose class is gone. `everyStudent` sent as a word gets the old, stricter check.
- **For the owner:** a teacher of none of the lesson's classes can no longer change its rules, classes or questions, their own class included. The new sentence says so.
- Ten faults of mine, eight red. Asked: a test that repairs stay locked when the check fails at the start (saving is still refused), and one for capitals in the address.
- Raised: each opening of the review reads every student record in the district, and again on saving a held thing.
- The walk passes on desktop and phone. Ledger 0, lint 0.

**The first two cuts, now void (`150256d07902`, `f29979c73717`).** What follows was checked on them, and that code is unchanged but for whom it asks. It fixes both faults above. The polish and exam patches also change `LessonPreflightModal.jsx`: its code goes on top of either cleanly, and only that file's ledger record needs joining.

- The server is asked who has work, and only when the save changes something that is held. If it cannot be asked, the save is refused. A refusal shows above the buttons and is read aloud; the review stays open.
- **Its boldest claim holds in the real screen.** The lane says a new title alone was never refused, from a unit test. I imported 24 real lessons, the first and last of every module, gave a class each one, put student work in it, and saved only a new title: 24 of 24 saved.
- The lane's walk passes, desktop and phone. My own, in the dark at 1366 and 390 with the Save button pressed by keyboard: refused, nothing stored, the reason is on the screen, focus stays on Save, and putting the calculator back lets it save.
- During the save, Close, Cancel and Escape are off, so a refusal cannot be lost.
- The question editor reads the same short list. It is safe: it protects every lesson that is not a library copy.
- Planted faults, 4 of 5 red. The fifth, a root administrator asked only about their own students, was green; the second cut adds the test I asked for, and it is red now.
- **Raised then, and settled by the third cut:** a student who had moved to another teacher was not seen. Also, for a root administrator, opening a review now reads every grade record in the district.
- In the build, seven files differ: the assignment actions, the review, and files that list or share them. Ledger 0, lint 0.
- Not run by me: the full suite. The lane's is still to come.

### The fix for the Honors save fault (`setup-review-own-changes`, no switch)

**Recut on the one above, `7c7e1d5aa777`, tree `a94290de4357`: the same code and tests, line for line. TAKE. Its full suite is clean (see #944).**

**Before that, `fad93c1039f2`, tree `efacaa81c0b5`, on the third cut above: TAKE.** The lane's full suite: 22,176 tests, 22,174 pass, 0 fail, 2 skipped. Only 11 lines of tests are new since `94fe576fadaf` (tree `24360edc14b0`). They are the two tests I asked of the guard, and both of my faults are red now.

- **What I owed it is done.** The first cut (`04563ac0f4ad`) let Save open on a saved Test the server would refuse. That half is out, with its row in the note, and nothing else changed. A Test waits for the server again, as on main.
- Two of the tests I asked for are in: a late date after its due date moves, and errors the lesson already had.
- Tests 328 of 328, the walk passes on desktop and phone, ledger 0, lint 0.

Checked on the first cut, and unchanged since:

- **Honors, in the browser:** an untouched review can be saved, and so can a new date. Adding any class holds Save, taking it off again frees it, and the lesson's own class off and on is not taken for a new one. A lesson in a Standard class that is given to the Honors class in the review is held. Create still refuses the lesson.
- **The opening state, which the lane asked about:** sound. What Honors depth a lesson lacks is read from its questions alone, so a class list that arrives late does not change it.
- The lane's browser check passes on desktop and phone. Its unit tests and the guard's, 13 of 13. Ledger 0, lint 0. Three built files differ: Pre-Flight, the Test preview model and the list of files.
- Seven faults of mine, five red. The other two are the tests named above.
- Merges with main `e9327740c` without a clash. Not run by me: a full suite. The lane's is queued.

### The landing set: polish groups 1 to 5 and 7 to 9

From `claude/lane-polish-fixes` (`1c4b0fd3c`), eight files on main `e9327740c` with #937. **Confirmed for the four patches I took.** Audit nine has the others.

- All eight sha256 match and give the eight trees stated, the last `f412fa9b2ff1`. Ledger 0 after each file, against the one before and against the base; lint 0 after each.
- `GRADEBOOK-TABLE` (file 02) and `AI-NOT-SET-UP` (file 05) are there line for line. What differs is ledger punctuation and, in the gradebook file, lines that belong to another patch of the same group.
- `LESSON-FILES-NO-DISTRICT-NAME` and `SYSTEMS-3X3-LESSON` (file 08) give the same files, byte for byte.
- My own full run on the last tree, in 12 parts: 22,254 tests, 22,252 pass, 0 fail, 2 skipped.
- **The set is still not ready to land.** The lane says "The keyboard link is not printed" in file 04, one of audit nine's, fails the large-text browser walk that CI runs. My run has only the platform tests, so it could not show this. The set will be cut again.

### New courses: a check of the printed key (`PRECALCULUS-F3B-KEY-CHECK`, tests only)

sha256 `8cae62057c6a`, on `810158ec519c` (the head of `PRECALCULUS-F3-CIRCLE-ON-PAPER`), tree `43b0f51a0b76`. **TAKE.** Nothing is owed. It settles the one thing I asked for on that patch before the switch goes on.

- It changes two files, both in `tests/browser`. No file of the app changes, so I did not build it again.
- Each printed circle is found by its own question and measured from the drawing: which marks are filled, where the side ends, how far and which way the curve turns, and where the arrow points. The answers it compares with are worked by hand, and I agree with all seven. A student's circle must have none of these, and no empty box under it.
- `newCourseWorksheet` exits 0 in GitHub's font, for the student, key and teacher copies.
- **Seven faults of mine, all red:** the four that were green on the patch before, and three new ones (a whole turn lost, the arrow pointing back, the drawing upside down). Each failed for its own reason.
- Ledger 0 against main `32a5b9bb41f4`; lint 0. The workflow files parse, with the same 99 jobs and steps as its base.
- Not run by me: the full suite on this tree (the lane's: 22,318 tests, 22,316 pass, 0 fail, 2 skipped).

### New courses: the Unit Circle on paper (`PRECALCULUS-F3-CIRCLE-ON-PAPER`, switch off)

sha256 `ef18be474a7c`, on `5d537ebc6b1b` (the head of `PRECALCULUS-F2-UNIT-CIRCLE-FIXES`), tree `6ca81088ff08`. **TAKE while the switch is off. One thing is owed before `NEW_COURSES` goes on.** Nothing I saw printed is wrong.

**Owed before the switch goes on: a check of what the key draws.** A teacher marks from that drawing. The browser check counts the marks filled in on the key, but not which ones, nor where the turn goes. Three of my faults stay green in it: the wrong mark filled, the turn drawn the other way round, and the terminal side drawn three marks off. Each circle on the key should be compared with its question: which marks are filled, where the side ends, and which way the arrow goes.

**What I ran**

- **A student's copy holds nothing of the answer.** Seven circles printed empty, and the ten example questions, brought in as a teacher would import them, pass on only the labels.
- **The key** has the right answer in words for all ten examples, and the right drawing for the seven I looked at on the page.
- **The screen's circle is drawn exactly as before:** the same markup in 12 views (six questions, 1366 and 390 wide), with a turn of more than one whole turn on the turning ones.
- Off build the same as the base, file by file (784 files). Ledger 0 against main `32a5b9bb41f4`; lint 0.
- `newCourseWorksheet` and `unitCircle` browser checks exit 0, in GitHub's font. The 29 related platform test files: 353 tests, 353 pass.
- Nine faults of mine, 5 red. Three greens are above. The fourth is small: an empty answer box printed again under a student's circle is not noticed.
- Not run by me: the full suite on this tree (the lane's: 22,318 tests, 22,316 pass, 0 fail, 2 skipped), courses-on first load (the lane says unchanged), or a real printer.

**For the owner:** the four new sentences on the paper, which the owner has not seen, are printed under the heading "Given", though they say what to do. Each circle question I printed took a page of its own, as the figure questions around it did.

### Edit Setup says the title once (`SETUP-TITLE-ONCE`, no switch)

sha256 `5681f7a34826`, tree `d4ee682500d7`, on main `716113f5d045` with the open pull request #901 merged (tree `e5071da8307f`, rebuilt by me). **TAKE, after #901 and with the owner's yes.** Nothing is owed.

- In Assignments, a lesson's menu, "Review / Edit Setup", the line under the heading reads "title · Existing" instead of "title · Existing · title". On a phone a long title fills that line and is cut short either way, so there the change shows only with short titles.
- One line of the program. The text goes to two places: that line, and the key that tells one open review from another. The key still holds the title. Nothing saved holds it.
- One built file differs, `TeacherWorkspace`, and Vite's own list. Ledger 0, lint 0.
- In GitHub's font: its browser check and `setupGuardJourneys` pass on a laptop and a phone. With the old line back, its browser check finds the fault at both sizes and its platform test is red; with the word "Existing" left out the platform test is red too.
- The 141 platform test files that read what it touches: 1,602 tests, 1,602 pass.
- The lane's runs on this tree: platform suite 22,469 tests, 22,467 pass, 0 fail, 2 skipped; tool tests 2,031 of 2,031; the 16 plain checks of `full-platform-suite.yml` exit 0. I did not run these, and the lane did not run the emulator suites.
- **#901 has landed.** On main `5083a3cd6`, which has it and #951, the patch applies as it is (tree `563e9744390c`): ledger 0, lint 0, 42 of 42 tests in the three platform files closest to it.
- **Order:** it needs #901 first. Against the eight landing files on main it clashes at one ledger record only, `TeacherWorkspace.jsx.json`, and at no program line, so whichever comes second needs that record joined.

### New courses: the Unit Circle's fixes (`PRECALCULUS-F2-UNIT-CIRCLE-FIXES`, switch off)

sha256 `d5f767485681`, on `eba5131be4ee` (the head of `NEW-COURSES-LIVE-TITLES`), tree `5627e75442f4`. **TAKE.** The four things I asked for on `PRECALCULUS-F-UNIT-CIRCLE` before the switch goes on are done, and nothing else is owed on the screen. All browser work here was drawn in GitHub's font.

- **A swipe scrolls:** my own 200 px swipe up the turning circle now scrolls the page at 390x844, 390x664 and 683x384, and turns nothing.
- **One finger only:** a second finger resting on the circle and six small movements leave "2 marks counterclockwise" as it was. Before, they made it two whole turns and 14 marks.
- **Labels are in the names,** and in the turning circle's spoken value.
- **The checks are there:** the drawing upside down and the missing limit, both green last time, are red.
- **The new wide grab area is not drawn** in a Windows contrast theme, light or dark. A press on the mark next to the side still turns to it, Undo takes a turn back, and an arrow key pressed during a drag does not make the drag jump.
- **What was left to decide:** a quarter-turn answer is no longer written on the circle; a press on the start mark goes back to the start; Home and End work on the marking circle. A press keeps the way the student is turning, so mark 6 pressed while turning clockwise gives 18 marks clockwise.
- Off build the same as the base, file by file (784 files). Ledger 0 against main `32a5b9bb41f4`; lint 0. Courses on, a student's Home stays 695.2 KB.
- `unitCircle` and `planeFigures` browser checks exit 0. The 23 related platform test files: 297 tests, 297 pass.
- Eleven faults of mine, 10 red. **The green one is worth a check, and does not hold the patch:** a screen reader can press a mark without saying where on the screen it is. The code handles that, and I saw it work, but no test would notice if it stopped.
- Not run by me: the full suite on this tree (the lane's: 22,317 tests, 22,315 pass, 0 fail, 2 skipped), a real phone, Safari or a real screen reader. The marking file's one change, which labels a question may have, is for a grading auditor too. The owner has not seen the words.

### New courses: titles that arrive late (`NEW-COURSES-LIVE-TITLES`, switch off)

sha256 `c40a8a625851`, on `5e97bb539adf` (the head of `PRECALCULUS-F-UNIT-CIRCLE`), tree `ef6f8e5e9521`. **TAKE.** Nothing is owed. It settles both things I asked for on `COURSES-FIRST-LOAD`.

- A skill's title that is still blank is now read when it is asked for, so a list built before the sentences arrive fills in. I looked for other places that keep a skill's name: the student's own list in `App.jsx` and `StandardBadge.jsx` both start again when the sentences arrive, and no code writes to a title.
- The whole-app check passes: all 177 elements and the keyboard's place stay.
- In GitHub's font, on this tree, all eight new-courses browser checks exit 0: `unitCircle`, `planeFigures`, `proofBuilder`, `exactAnswers`, `newCourseWorksheet`, `diagramLooks`, `newCourseStandards` and `newCourseStandardsApp`.
- Off build the same as the base, file by file (784 files). Ledger 0 against main `32a5b9bb41f4`; lint 0. Courses on, a student's Home is 695.2 KB, 0.1 KB more than the base. The need for a main with #937 is unchanged.
- `newCourseStandardsApp`, `newCourseStandards` and `unitCircle` browser checks exit 0. The 20 related platform test files: 223 tests, 223 pass.
- Four faults of mine, all red: a title copied while blank, a title left out when a skill is copied, App mounted anew (174 of 177 elements replaced), and the CI step removed.
- Not run by me: the full suite on this tree (the lane's: 22,317 tests, 22,315 pass, 0 fail, 2 skipped).

### New courses: the Unit Circle (`PRECALCULUS-F-UNIT-CIRCLE`, switch off)

sha256 `4a36f4319b94`, on `bbd1feda0876` (the head of `COURSES-FIRST-LOAD`), tree `4274f311e60d`. **TAKE while the switch is off. Four things are owed before `NEW_COURSES` goes on.** I took the screen, the words and the build. The marking under `functions/shared` belongs to the grading auditors.

**Owed before the switch goes on**

1. **On a phone, a swipe that starts on the "turn to an angle" circle does not scroll the page, and it changes the student's turn.** The circle is 346 of 390 px wide. A 200 px swipe up its right side, at 390x844, 390x664 and 683x384, scrolled nothing and left "1 whole turn and 4 marks counterclockwise". The "mark every angle" circle is right: at 390x664 the page scrolls and nothing is marked. A drag should start only from the terminal side or its dot; anywhere else, a tap still turns to a mark and a swipe scrolls.
2. **A second finger adds whole turns.** After a tap on mark 2, a second finger resting at mark 14 and six movements of 1 px gave "2 whole turns and 14 marks". The tool should follow only the finger that took hold.
3. **A student using a screen reader is not told the labels written on the circle.** They are hidden from it, and the mark with π/6 beside it is called "Mark 2 of 24". The name, and the turning circle's spoken value, should include the label where one is written. That gives away nothing the drawing does not show.
4. **Two of my faults stay green in `unitCircle.mjs`.** With the whole drawing upside down (counterclockwise drawn down the page) it passes, because it presses where a mark should be and never looks at where it is drawn. With the limit of three whole turns taken out of the turn itself it passes, because only the button is checked, not the arrow keys or a drag. Both need a check.

**For the lane or the owner to decide**

- "270°" with the labels left at their default ("quarters") has 270° written on the circle, although full labels in the angle's own unit are refused because they give the answer. The easy tier of made items can ask for π/2, π and 3π/2 the same way.
- From 3 marks clockwise, a press on the start mark gives "1 whole turn clockwise", not "No turn". The code means it, but a student may not expect it.
- Home and End do nothing on the turning circle. A slider usually answers them.
- The words are new and the owner has not seen them. The printed question has no circle and its key no answer; the lane says that is next.

**What I ran**

- Off build the same as the base, file by file (784 files). Ledger 0 against main `32a5b9bb41f4`; lint 0.
- Courses on, a student's Home is 695.1 KB on this base and was 694.8, so 0.3 KB more, as the lane says. That puts it near 690.7 joined with main (limit 693.0). This last figure is a sum, not a build: I did not join this patch with main. As with its base, it must land on a main that has #937.
- `unitCircle`, `planeFigures`, `proofBuilder`, `exactAnswers` and `newCourseStandards` browser checks: all exit 0.
- The 156 platform test files that are changed by it or name a file it changes: 1,900 tests, 1,900 pass, 0 fail.
- Contrast against the drawing, light and dark: labels 16.1 and 16.0, empty marks 6.1 and 12.3, marked 4.5 and 8.3, the focus ring 4.5 and 10.1. In a Windows contrast theme a marked angle is solid and an empty one a ring. Nothing on it moves by itself.
- Fourteen faults of mine: 11 red. Two of the greens are item 4. The third put only a mark's number in the "not marked" label; the same fault with the angle written out is red.
- Not run by me: the full suite on this tree (the lane's: 22,316 tests, 22,314 pass, 0 fail, 2 skipped), a real phone (touch was sent through the browser), a real screen reader, and other controls pressed while a slow verdict is on its way.

### New courses: step and piecewise graphs (`PRECALCULUS-F5-PIECEWISE`, switch off)

sha256 `be5370a07b51`, on `PRECALCULUS-F3B-KEY-CHECK` (`fa77132fac40`), tree `9ff3f7d2cb4e`. **TAKE while `NEW_COURSES` is off.** Two things are owed before it goes on:

1. **A sentence that can be false.** `twoHeightsAt` gives the left end of the stretch where two pieces overlap, and that end may be an open dot. With an open dot at (1, 3) and a filled dot at (1, -1), both pieces going on to the right, the student reads "Your graph has two heights at x = 1", where the graph has one. Name an x inside the overlap. The mark is not affected.
2. **The keyboard loses its place.** "Add a piece" switches itself off when pressed, and so does "Remove piece 1" on the last piece. Focus falls to the page, and the next Tab lands past the grid. Send focus to the grid. The lane's driver does not see it because it starts each step from the top of the page.

What I ran:

- Off build the same as the base's, all 784 files. Ledger 0 against main `32a5b9bb41f4`; lint 0. Workflow files parse; all 99 jobs kept, no step lost, one added.
- 163 related platform test files: 1,986 tests, 1,986 pass.
- `pieceGraph.mjs` (both sizes, as a lesson and as the server sends it) and `newCourseWorksheet.mjs` exit 0 in GitHub's font.
- **Inside the whole app,** which the lane had not checked: I put the three-piece question into a real lesson and opened it as a student. At 1366x768 and 390x844 the whole grid can be seen at once, with none of its 221 crossings under the task card or the work bar.
- Eight faults of mine, all red: four in the marking and what the server sends, three on the screen, one on the printed key.
- First load with courses on: student Home 695.6 KB, teacher Home 811.7 KB, as the lane says. Both are over the limit on this base, as before, and need a main with #937.
- Not run by me: the full suite (the lane's: 22,332 tests, 22,330 pass, 0 fail, 2 skipped); a real phone, Safari or a screen reader. The owner has not seen the tool's words.

### The fix: the answer box no longer takes the cursor (`STEP-BOX-CURSOR`, no switch)

**The third cut, the one to use (`c64f4df2e7c8`, on `df50a21a8`, tree `1b346cf3542d`; over #978 and `SECURE-ONE-SLIP-2`, tree `2957f3cbad0a`): TAKE.** The lane's full suite on this tree is clean: 22,895 pass, 0 fail, 2 skipped. Only the note differs from the second cut: it now says the rarer form remains in My Math Path and Corrections. Nothing is owed.

**The second cut (`bef17f84669d`, on `df50a21a8`, tree `107992ff6911`; over #978 and `SECURE-ONE-SLIP-2`, tree `e51421661ff5`): TAKE, once the lane's full suite on this tree is clean.** The app's code is the same as in the first cut. The lane had found the red test by itself. The test now asks for the whole old rule and the new condition, and also holds what the condition means, so it is stricter than before: seven of seven faults of mine go red. 1,546 of 1,546 related tests, ledger 0, lint 0. The note's sentence about My Math Path (point 2 below) is still wrong; it can be put right in the follow-up patch and does not hold this one.

What follows is about the first cut.

sha256 `78efce87dbe4`, on main `df50a21a8`, tree `9b9e48427c2d`; over #978 and `SECURE-ONE-SLIP-2`, tree `7ad4114449d2`. The owner's yes: Q449, secure Tests only. **TAKE WITH CHANGES. The fix works; one test is red.**

**Owed:**

1. `answerEntryUx.test.mjs`, test 8, fails with the patch and passes on main. It pins the old text of the line the patch changes. It should pin the new line, not be loosened.
2. The note says My Math Path keeps every key. It does not always (below). Correct the words.

**What I ran, with real keys, at 1366 and 390 wide:** two points (a question of one part, and of two), the pair of numbers, and the table row. On main, 8 of 8 lose digits into the answer; an answer of -2 became 235 when the step was typed again as -135. With the fix, 0 of 8, and the answer stays -2. From the step, one Tab reaches the answer. Secure driver 655 of 655; ledger 0, lint 0, workflow files parse; 1,545 of 1,546 related tests, the one being point 1. The lane's full suite is still running.

**Found beside it, on main, for a patch of its own:** My Math Path and Corrections have a rarer form of the fault. After "Check my step" says the step is right, the box closes when the step is changed, and opens again by itself, with the cursor, when the step is typed back to the accepted text. So with a Run of 1 accepted, clearing it and typing 12 leaves 1 in Run and puts 2 in the answer: 3 of 3 times on each. Corrections was tried on a small page of my own, not in the whole app.

### New courses: sine and cosine graphs (`PRECALCULUS-F4-WAVES`, behind `NEW_COURSES`, off)

sha256 `1bc180aabe42`, on F5B with the no-tracking patch (tree `4da6228a3b8e`), tree `cb3c5e562299`, 5 commits. **TAKE for the screens, the wording, the printed page and the switched-off build.** The marking on the server goes to audit six or ten; I read it and found nothing wrong. Nothing here is on until the owner turns the courses on, and the owner has not seen the tool's words.

- **Off:** the build is the same as the base's, 784 files, and holds none of the tool's words.
- **The privacy test, for Q331.** I read all five listed files in full. Each uses "amplitude" only for the height of a wave, and none can reach the page, the network or a package that sends. Of 43 traces of mine, 20 are refused, the ones promised among them. The other 23 are general ways to run or fetch something (`setTimeout` with text, a picture by CSS, a peer connection, `const l = location`). No file in the app is held to those, listed or not, so a listed file is no weaker for it. My written opinion stands.
- **Read:** the maths, the equation as it is written, the marks part by part, what the server sends (never the wave), and the ten questions for a teacher to import. Each question's wave is the one its words ask for.
- **On screen:** 1366 light, 390 dark, 320 with text at 150%: nothing runs off, the focus ring shows, no button is under 44 px, and a wave can be drawn from the keyboard alone. The label says which point the arrows move and where it is.
- **Browser checks, in GitHub's font:** waves, piecewise graphs, unit circle and the 38 printed questions all pass.
- **Tests:** 1,449 in the 121 files that touch any of this; lint 0; the ledger 0 against main's merge base; the workflow has the same 99 jobs and one more step. The full suite is the lane's: 22,348 of 22,350 pass, 0 fail, 2 skipped.
- **Thirteen faults of mine:** eleven red in the platform tests. A wave drawn half as tall is caught by the browser check. The last, the line that tells the teacher's AI "Not on a DOL, a quiz or a test yet" turned into the opposite, is caught by nothing. A test for that line would be good; it is not owed here.
- **Raised:** the numbers along the axes shrink with the drawing, to about 10 px at 390 wide and 8 px at 320, and a larger text setting does not make them bigger. The piecewise graphs do the same. Worth settling for both tools before the courses are turned on.
- **Not checked:** the join with today's main, a real phone, Safari, a screen reader.

### Language tools keep clear of a fraction (`TOOLS-CLEAR-OF-FRACTION`, no switch)

From `claude/lane-student-view-question-frame`, sha256 `19b14d0047ec`, on main `96734c77e`, tree `d7d88cb0a2c4`. Both match. **TAKE, with the owner's yes. Nothing is owed.**

- **My finding was put too strongly.** I wrote that the button covers the bottom of the fraction. At three times the size it does not: the 8 is whole and the button touches it, 0 px apart. The lane is right.
- **Now 6 px between them,** measured before and after at 390, 360 and 320 wide and on a phone on its side, at 100%, 150% and 200% text, for every student and for one whose plan keeps the tools open. The 200% text the lane had not measured is 6 px too, or more where the line wraps. A laptop does not change.
- **With larger text, high contrast and decluttered interface,** alone and together, on top of accessibility groups 2 and 3: clear in all ten pictures.
- **The cost:** 6 px of the work's height on those questions. Where a task already scrolled inside its panel it scrolls 6 px more; no size I measured began to scroll because of it.
- **Run by me:** `readAloudTranslate` all passed, 210 checks, the four new ones among them; 569 of 569 related tests; ledger 0; lint 0. The lane's full suite: 22,895 pass, 0 fail, 2 skipped. Built files that differ: `ToolShell`'s stylesheet and the manifest.
- **Landing:** it and accessibility group 3 each add the ledger page `MathToolMobileLayout.css.json`, so whichever is second keeps both records. Joined so, the ledger exits 0. The stylesheet itself joins cleanly.

### Pull request #961 does the work of both `STEP-BOX-CURSOR` patches

Head `ec3dded0d`, read for the integrator beside my own failing cases. **TAKE. #961 alone closes Q457; neither `STEP-BOX-CURSOR` patch is needed.** They change the same lines, so only one can land, and #961 is the better one.

- **My cases on #961 joined to main `96734c77e` and the two "one slip" patches, with real keys:** secure Test, 8 of 8 (points, factor pair, table row, one part and two, at 1366 and 390): every digit stays in its step. My Math Path, an accepted step typed again as 12: 3 of 3 stay. Corrections, with the `STEP-BOX-CURSOR-2` lane's own typed check put into the driver: passes on a Chromebook and a phone, and "Check my step" still moves the cursor to the box.
- **Where #961 does more:** the cursor also stays when it is on the plane, not only in a number box. A student who comes back to a step done with no answer yet still finds the cursor in the box, as today.
- **Run on that join:** `secureExamNavigation` 669 of 669; `showTheStep` all passed; `secureResults` 354 of 354; 1,685 of 1,685 related tests; lint 0. No full suite of mine.
- **Owed before it merges:** #961 no longer joins main cleanly. #928 added a record to the same ledger page, `PathResponseFields.jsx.json`; keep both sides' records. Joined so, the ledger exits 0.
- **Worth adding, not owed:** the typed Corrections check from `STEP-BOX-CURSOR-2` (23 lines in `secureResults.mjs`). #961 has no real-key check on Corrections. Two faults of mine in the shared line stay green in its unit tests; the first is held for My Math Path by its browser check.
- **`CORRECTIONS-STEP-CHECK` (`d17b47ad33e8`, test only, after #961; it replaces `56feb789156c`): TAKE.** On #961 joined to main by the lane's `JOIN-961-PathResponseFields.patch` (tree `25a9a45af7ff`) it gives `a2f65f5fc15e`; both match. The join keeps both sides' records. The patch holds the Corrections check I ran above, line for line, and a new check for a My Math Path box that takes a word. `showTheStep` passes with it, and goes red on both screens when that box ignores the mark, the fault that used to stay green. Ledger 0, lint 0. I did not run `secureResults` again: its lines are the ones that passed 354 of 354.
- The question frame lane has withdrawn both `STEP-BOX-CURSOR` patches. The verdicts below on them stand as a record only.

### The step box in My Math Path and Corrections (`STEP-BOX-CURSOR-2`, no switch)

From `claude/lane-student-view-question-frame` at `8adeb4599`, sha256 `c968b6b2d9c2`. Base: main `96734c77e` with `SECURE-ONE-SLIP`, `SECURE-ONE-SLIP-2` and `STEP-BOX-CURSOR` (tree `d20ebea7cb34`); result `62590b02f070`. Both match. **TAKE, once the lane's full suite on this tree is clean. The merge needs the owner's own yes** (Q457 is the yes to build it).

- **It fixes the fault I found.** Real keys, My Math Path, an accepted step's run cleared and typed as 12: before, the 2 went into the answer 3 of 3 times; now 12 stays in the step, 3 of 3, and the answer stays empty. Corrections is held by the lane's new typed check, which passes here.
- **"Check my step" still puts the cursor in the box it opens,** on both screens.
- **The changed test is not looser.** It still holds the whole old definition, with the one new condition in front, and the new condition has a test file of its own. Six of seven faults of mine go red there. The seventh, My Math Path ignoring the mark, goes red in the browser check for a math box. For a box that takes a word it stays green everywhere: nothing tests that line. It is right as written; one check for it can come with a later patch.
- **Run by me on this tree:** 1,630 of 1,630 related tests; `showTheStep` all passed; `secureResults` 354 of 354; `secureExamNavigation` 655 of 655; lint 0; the same 97 workflow jobs. The lane's full suite (22,899 pass) was on an older main.
- **Landing order:** the ledger exits 0 when `STEP-BOX-CURSOR` is already on main. In one pull request with it, against main, the ledger exits 1 (one line with no box, two records gone) and must be written again.
- **Built files that differ:** `checkpointShape`, `PathSessionPlayer`, the test cycles model, and the manifest. Nothing a student is graded on changes.
- **Not covered, as the lane says:** a step finished in Step Algebra on those screens still moves the cursor to the box.

### Mend to the example sets (new courses lane, 113, at `5420a7dcba`): TAKE, nothing owed on 111 to 113

- Sum and tree as stated, `9c5263f8654c`; joined, `with-cone-slice/` 11, `cc8e716d95d4`. One set file and its test; no program file.
- I printed the twelve again: br-01's first row now shows a raised 2, and br-02's new labels ("The hole is where x is") read right on the sheet and the key. 112's new choice is on the sheet too.
- My fault in iv-06's words, not caught before, now goes red; 6 of 6 planted faults caught.
- Tests that name the import folder: 321 of 321, set and join. Ledger 0 alone and whole, and on the join. Lint 0.
- Not run: the questions on a screen, a full suite.

### Two example sets, inverses and breaks in a graph (new courses lane, 111 and 112, at `6fc858e2fc`): TAKE, one small mend asked

- Sums and trees as stated: 111 `e68986290817`, 112 `a55ed08ee2b6`; joined, `with-cone-slice/` 9 `967d48122983` and 10 `d2351b0187d1`. Two JSON files of six questions, a README line for each, and one test file. No program file, so I made no build.
- All twelve keys worked by hand: right. Other right ways to write the rules are taken (`(x+3)^(1/2)`, `1+2/x`, `(x+2)/x`), wrong ones are not (`±√(x+3)`, `x²+3`, `2/x-1`).
- Tests that name the import folder: 319 of 319 on the set and on the join. Ledger 0 against `nv-111`'s base and against `c24eba13a3`, set and join. Lint 0.
- Planted faults: on 111, 5 of 5 caught; on 112, 4 of 5. Not caught: the function in the words of iv-06 changed to 3/(x-1) with its key left alone. The third test's name says "each graph and each rule", but it checks no rule (iv-03, iv-06) against its words. Small.
- Printed by me (111's words): all twelve are on the paper and the three graph keys draw right. My test page does not work out answer lines, so the matching and choose-two questions had no answer on my key; the program's own answer lines for them are right.
- **Mend asked:** br-01 prints its first row as x^2 − 4 with the caret showing. The fault is main's (next entry). Writing `x^{2}` in the file avoids it.
- Not run: the questions on a screen (the lane and audit ten did), a full suite, 112 on paper.

### Found on main (`39c9edb0c2`): a printed table to match shows "x^2" with the caret

- Printed on main's own code, no new-courses switch: a "match in a table" question with the row label `$g(x)=x^2-4$` prints x^2 − 4, caret showing; `$\frac{x^2-4}{x-2}$` the same. `x^{10}` and `2^{x+1}` print right, and so does the same fraction in the question's words and as a multiple-choice answer.
- Why: `appendPrinted` in `src/platform/resources/assignmentWorksheetPdf.js` (line 132) runs `normalizePlainMathTypography` over the whole label, inside the `$…$` too. `x^2` becomes `x²`, and the formula drawer prints that as a caret and a 2. Labels that carry a format are turned back; those without one are not.
- Also without a format, by reading and not printed: tiles, category names, and choices of these tools that mix words and mathematics.
- Who meets it: a teacher who prints such a question with a one-figure power written without braces. Looks only; no mark changes. None of the 63 questions my scan could read in the repository's own JSON files has it. On main since `80e34f2e98` (25 December).

### Mends to the cone and to the names of foci (new courses lane, 105 to 110, at `c3fdc0dc91`): TAKE, 105 only with 109, nothing owed

Both mends I asked for on the cone are made, and so is my small find on the names of foci. The trees match: `9063d0afabcf` for the set, `ff6701120e2c` for the join. Switched off, and both off builds are the same as the base in all 830 files.

- **Every cut is seen.** Once the answer is right, each cut asked for stands on its own cone with its name under it.
- **The smallest circle is a ring.** At 320 wide it is clearly open now, and so is the smallest ellipse. The plane stops at 2 steps from the tip, not 3, and each step is drawn larger.
- **Names of foci.** 105 alone put a name nearer the other focus in 4,978 of my 59,912 questions. With 109 there are none, and no two names touch.
- **On paper** all five cone questions now fit on one page each, answers included.

| Check | Result |
|---|---|
| The cut as named and as drawn, all 21 planes, against my own working | no disagreement; on the curve, no part missing, on its plane |
| `coneSlice.mjs` (Chrome 140 too), on 108 | pass |
| `conicPoints.mjs`, `vectorGrid.mjs`, `movingPoint.mjs`, on 110 | pass |
| By eye: 320 light, 390 dark, 1366 light, dark and high contrast | reads well, nothing goes sideways |
| Switch ledger | 0 for the whole set, the whole join, and 105, 106, 107 and 109 alone |
| Lint, set and join | exit 0 |
| Related tests, folder scans and fingerprints, on 108 | 576 files, 6,442 tests: 6,440 pass, 2 fail |
| The same on the join at 108 | 580 files, 6,487 tests: 6,485 pass, the same 2 fail, red on the base too |
| The tests that name this drawing, on 110 and its join | 27 files, 328 tests: 322 pass. 28 files, 338 tests: 332 pass. The same 6 fail, and all 6 fail on the base in my folder |
| `unfinishedAnswer.mjs --new-courses` on the join at 108 | 946 of 946 |
| Faults I planted | 10 of 10 caught |
| Test names | two reworded, as one now covers 21 planes and the other checks more; none removed |

Five of those six are in `anthropicProvider.test.mjs`, which I had not run here before. This work does not touch that file or what it tests.

**Not run:** the whole suite, the tool tests, `polish-screens` and the long print check.

### A plane through a double cone (new courses lane, 103 and 104, at `684eaa381c`): TAKE, two mends to the drawing owed before the switch goes on

A new screen. The student tilts and moves a plane until it cuts the curve asked, or names the cut of a plane that is drawn. The marking is right. The trees match: `6d5d1b4764a9` for the set, `305e91328b56` for the join. Switched off, and both off builds are the same as the base in all 830 files.

**Owed before the switch goes on, both about what the student sees once the answer is right:**

1. **Only one cut is ever seen.** The cuts are drawn once every answer is right, one plane at a time. But a right answer locks the whole question, and the buttons that change planes lock with it. A student who sets four planes sees the cut of the last one they had chosen, and never the other three. The screen's driver looks only at the plane that is showing, so it passes.
2. **Close to the tip, a circle looks like a dot.** At 320 wide, the circle one step from the tip is a solid blob about 12 by 3, drawn with a line nearly 4 thick. It is hard to tell from "one point". The ellipse at 15° is nearly as small.

| Check | Result |
|---|---|
| The name of the cut, all 28 planes, against my own working | no disagreement |
| The cut as drawn, all 28, against points I worked out on the cone | on the curve, with no part missing, on its plane and inside the drawing |
| Where a plane starts | never at a right answer |
| What the server sends | the prompt and the curves to cut, or the planes drawn; never a name that is asked for |
| `coneSlice.mjs`, Chrome 140 too | pass |
| 320 light, 390 dark, 1366 dark and high contrast | nothing goes sideways, every button at least 44 by 44, the plane is hatched in high contrast |
| Telling planes apart by eye | tilts are clear. Distance 0 and distance 1 look almost the same, but the words beside the cone always give both numbers |
| Keyboard | set every plane in my pictures; the driver goes past both ends |
| On paper, four of the five questions | nothing cut off, no answer on the student copy |
| Switch ledger | 0 for the whole set, the whole join and 103 alone |
| Lint, set and join | exit 0 |
| Related tests, folder scans and fingerprints, on 104 | 576 files, 6,442 tests: 6,440 pass, 2 fail |
| The same on the join | 580 files, 6,487 tests: 6,485 pass, the same 2 fail, red on the base too |
| `unfinishedAnswer.mjs --new-courses` on the join | 946 of 946 |
| Faults I planted | 22 of 22 caught |
| The workflow | the same three jobs, one step more; no test name removed |

**Small, no reason to wait:** on paper, three or four cones fill most of a page. In one sheet the question stood alone on page 1 with its cones on page 2, and in another the key's answer went to a page of its own.

Not for a secure test yet. **Not run:** the whole suite, the tool tests, `polish-screens` and the long print check.

### Mends to conic sections (new courses lane, 101 and 102, at `6f3b400d03`): TAKE, one small thing

The mend I asked for is made: an answer key with a badly written polar point prints again, without the extra line. I ran my own two bad keys through the whole worksheet, and the lane's new test has those two and two more. The three other changes are for audit ten: the last hint for a parabola goes by the directrix's direction, a path with no room for its marks gets one arrow beside it, and the names of two close foci are kept apart. The trees match: `8cfe32337f8d` for the set, `987385598d18` for the join. Switched off, and both off builds are the same as the base in all 830 files.

| Check | Result |
|---|---|
| The marking, by my probe of 30,000 random rules | as before, no disagreement |
| Where the names of the foci go, in 59,912 questions | never off the drawing; 87 pairs touch (below) |
| The arrow beside a path, and two foci one square apart, on screen | both read well |
| `conicPoints.mjs`, `movingPoint.mjs`, `vectorGrid.mjs` | pass |
| Switch ledger, whole set and whole join | 0 and 0 |
| Lint, set and join | exit 0 |
| Related tests, folder scans and fingerprints, on 102 | 575 files, 6,433 tests: 6,431 pass, 2 fail |
| The same on the join | 579 files, 6,478 tests: 6,476 pass, the same 2 fail, red on the base too |
| `unfinishedAnswer.mjs --new-courses` on the join | 860 of 860 |
| Faults I planted | 10 of 10 caught |
| Test names removed | none |

**Small, no reason to wait:** on the finest grids, the names touch when one focus is on the top or right edge and the other is three squares inside it, as with (9, 3) and (12, 3). The name at the edge turns back toward the other. The lane's test, which says the names never touch, stops two squares short of that edge.

**Not run:** the whole suite, the tool tests, `polish-screens`, the long print check, and Chrome 140 for these two.

### Small mends, and conic sections (new courses lane, 98 to 100, at `6bbb387f18`): TAKE, 98 only with 100; one mend owed before the switch goes on

98 mends most of my lists on vectors, parametric graphs and typed points. 99 is a new screen: the student plots points of an ellipse, a hyperbola or a parabola from its rule of distances, or finds the foci from the equation. The trees match: `3a87aed176c3` for the set, `c2b13fe780ad` for the join. Switched off, and both off builds are the same as the base in all 830 files.

**Owed before the switch goes on.** 98 adds a line to the printed key that names another way to write a polar point. If one question's key is badly written, such as `√2, π/4` with no parentheses, that line stops with an error and **the whole answer key does not print**. Before 98 it printed. The checks refuse such a key, so it should be rare. I did not look for a way one could still get into a saved lesson. The other new-course pages print without their extra lines when a question cannot be read, and this one should too.

| Check | Result |
|---|---|
| Rules of distances, against distances I worked out myself | 30,000 random rules; the tool takes 5,048. Every crossing of the grid is judged the same |
| The curve it draws | for an ellipse or a hyperbola, every point fits the rule and is on the grid; for all three, no gaps |
| The same place twice; what the server sends | marked wrong once; never the curve or a right place |
| Equations, written in many ways, against my own foci | 11,044 taken, no disagreement; circles, tilted curves, lines and empty curves are refused with a reason |
| "Another name of this point" on the key | 864 names, each judged right by the marking |
| My earlier probes of vectors and paths, again | no disagreement |
| `conicPoints.mjs` (Chrome 140 too), `vectorGrid.mjs`, `movingPoint.mjs` | pass |
| Dark and high contrast, which the lane had not looked at; 1366, 390 and 320 | reads well, nothing goes sideways, every button at least 44 by 44 |
| The five conic questions on paper | three copies, nothing cut off; I looked at the first two pages of the student copy and the key |
| Switch ledger | 0 for the whole set, the whole join, and 99 alone. **1 for 98 alone**: seven hunks have no box until 100 |
| Lint, set and join | exit 0 |
| Related tests, folder scans and fingerprints, on 100 | 575 files, 6,430 tests: 6,428 pass, 2 fail |
| The same on the join | 579 files, 6,475 tests: 6,473 pass, the same 2 fail, red on the base too |
| `unfinishedAnswer.mjs --new-courses` on the join | 860 of 860 |
| Faults I planted | 24 of 24 caught |
| The workflow | the same three jobs, one step more; no test name removed |

**Small, no reason to wait:** the dashed line, the curve and the dots can cover an axis number, as at x = −1. Still open from my list on 90, as the lane says: a sum covers its terms when the vectors lie on one line.

Not for a secure test yet. **Not run:** the whole suite, the tool tests, `polish-screens` and the long print check of every new-course question.

### Points typed in the answer box, (1, √3) and (2, π/3) (new courses lane, 96 and 97, at `3be548b504`): TAKE, two small things owed

The ordinary typed box takes a point, in x and y or in polar form. Every name of a polar point is right, unless the question asks for a positive or a negative r, or for an angle in one turn. Then another name of the right point is held at the box, and no try is spent. The trees match: `e72ed7c90d80` for the set, `c0043c6fa7c7` for the join. Switched off, and both off builds are the same as the base in all 830 files.

| Check | Result |
|---|---|
| Polar points, against my own sine and cosine | 60,000 random questions. In the 40,188 set up in the right form, right, wrong and "another name" agree every time, in radians and in degrees. A question whose key is not in the form it asks for is always refused |
| Points in x and y, against my own working | 30,000 random tries, no disagreement |
| Ways a student may write it | unfinished, no parentheses, three numbers, a semicolon, the wrong unit, a decimal angle, two points: each is held with a reason, and no try is spent |
| The held sentence gives nothing away | "Use a negative r" shows for any point with the wrong sign, right place or not |
| `compositeAnswer.mjs`, on a laptop and a phone's pad | pass, on Chrome 140 too; `exactAnswers.mjs` passes |
| Dark at 390, light at 320, dark and high contrast at 1366 | nothing goes sideways; the line above the box and the held sentence read well |
| The ten questions on paper, which the lane had not looked at | three copies, nothing cut off; the student's pages I looked at have no answer on them |
| Switch ledger | 0 for the whole set and the whole join, for 96 alone, and for the join's 1 alone |
| Lint, set and join | exit 0 |
| Related tests, folder scans and fingerprints, on 97 | 571 files, 6,382 tests: 6,380 pass, 2 fail |
| The same on the join | 575 files, 6,427 tests: 6,425 pass, the same 2 fail, red on the base too |
| `unfinishedAnswer.mjs --new-courses` on the join | 817 of 817 |
| Faults I planted | 18 of 19 caught |
| The workflow | the same jobs and steps; no test name removed |

**Owed, neither a reason to wait:**

1. The printed key gives one name, such as (√2, π/4). Where any name is right, it does not say so, and a teacher who marks on paper could mark (−√2, 5π/4) wrong.
2. Nothing goes red when an angle with π² in it is read as if it had π.

Like the other exact answers, it is not for a secure test yet. **Not run:** the whole suite, the tool tests, `polish-screens` and the long print check of every new-course question.

### A point that moves, parametric graphs (new courses lane, 92 to 95, at `f9875b760f`): TAKE, a few small things owed

A third kind of question on the square grid: the student plots the point for each t, the points are joined with small arrows that show the way it moves, and the whole path is drawn once it is right. 92 also mends most of my list on vectors, and 94 makes the screen and the paper use the question's own letter, t or θ. The trees match: `ba7031210088` for the set, `ee93183b8689` for the join. Switched off, and both off builds, at 93 and again at 95, are the same as the base in all 830 files.

| Check | Result |
|---|---|
| The points and the path, against my own working | 40,000 random questions, 5,618 taken, the same on 93 and 95: every point right, no path off the grid or with a gap in it, one wrong point always marked wrong, nothing sent to the browser that gives a point |
| Vectors, after the shared pieces moved | 9,680 random questions, every key right; `vectorGrid.mjs` passes, on 93 |
| `movingPoint.mjs`, 1366, 390 and 320 wide, press, keyboard and buttons | pass on 93 and 95; on Chrome 140 too, for 93 |
| My own runs of the screen | moving the marker is not an answer; Undo and Start again work; two values of t at one point are both counted |
| Dark, high contrast, 320 and 390 wide, a grid of 12 | nothing goes sideways; every button 44 pixels or more |
| Printed pages, three copies, on 93 | 99 questions, nothing cut off. I looked at eight pages: no answer on the student's |
| Switch ledger | 0 for the whole set and the whole join, for 92 and 94 alone, and for the join's 1 and 3 alone |
| Lint, set and join | exit 0 |
| Related tests, folder scans and fingerprints, on 95 | 570 files, 6,376 tests: 6,374 pass, 2 fail |
| The same on the join | 574 files, 6,421 tests: 6,419 pass, the same 2 fail, red on the base too |
| `unfinishedAnswer.mjs --new-courses` on the join | 817 of 817 |
| Faults I planted, on 93 | 28 of 29 caught |
| The workflow | the same jobs, one more step; no test name removed |

**My list on vectors:** the tip to tail key no longer lies on a given arrow, the numbers on a grid of 12 stay apart, and both missing checks are there. A sum along one line still covers its terms.

**Owed, none a reason to wait:**

1. A key for a multiple still covers the given arrow: for u = ⟨2, 2⟩, the key to "Draw 2u" starts at (0, 0), and its dashed arrow lies over the whole of u. Only an arrow with the same two ends is kept clear.
2. Where points are one square apart on a grid of 12, the small arrows run into the dots. The way is hard to see there.
3. When a path goes out and back along one line, the arrows of the two ways cross into an X.
4. An equation whose path shoots off the grid, as y = 4/(3t − 2) does, is now refused with "turns too quickly … choose values of t closer together". On 93 it was told how far the grid would have to reach, which was nearer the truth.
5. Nothing goes red when the cost that keeps a name near its own arrow is taken out.

Like the other new tools, it is not for a DOL, a quiz or a test yet. **Not run:** the printed pages again on 95, the whole suite, the tool tests and `polish-screens`.

### Vectors as arrows (new courses lane, 87 to 91, at `7fa5cdbddc`): TAKE, 88 only with 90, five small things owed

A new screen: the student draws vectors as arrows on a square grid, one arrow, or several tip to tail and then their sum. 87 mends the two small things I asked for in the polar tool. The trees match: `a8647a85ece0` for the set, `d39c09dea3a7` for the join, and at 89 `1d9190a32ba5` and `e2436e6abcf3`. Switched off, and both off builds, at 89 and again at 91, are the same as the base in all 830 files.

**90 mends two faults that audit ten found and I missed in my first read.** The terms of a sum may be drawn in any order, but the grid had room only for the order as written. I then tried every order of every question taken: on 89, 1,581 of 17,462 right answers ran off the grid, so they could not be marked right. On 91, none of 16,298 do. And a wrong arrow from the right place no longer gets half the credit.

| Check | Result |
|---|---|
| The maths, against my own sums, on 91 | 20,000 random questions, 9,680 taken: every key right, every wrong arrow I tried marked wrong, nothing sent to the browser that gives the answer |
| `vectorGrid.mjs`, 1366, 390 and 320 wide, press, keyboard and buttons | pass on 89 and on 91; on Chrome 140 too, for 89 |
| My own runs of the screen, on 89 | a tail alone is not an answer; a tip on its tail is refused; Undo and Start again work; the keyboard alone gets a right answer |
| Dark, high contrast, 320 and 390 wide, a grid of 12 | nothing goes sideways; every button 44 pixels or more; a five-arrow answer drawn by press at 320 is marked right |
| Printed pages, three copies, on 89 | 95 questions, nothing cut off. I looked at eight pages: no answer on the student's |
| Switch ledger | 0 for the whole set and the whole join, for 87, 88 and 90 alone, and for the join's 1 and 4 alone |
| Lint, set and join | exit 0 |
| Related tests, folder scans and fingerprints, on 91 | 569 files, 6,361 tests: 6,359 pass, 2 fail |
| The same on the join | 573 files, 6,406 tests: 6,404 pass, the same 2 fail, red on the base too |
| `unfinishedAnswer.mjs --new-courses` on the join | 774 of 774 |
| Faults I planted, on 89 | 26 of 28 caught; the one for 87 is caught too |
| The workflow | the same jobs, one more step. One test has a longer name, as it covers vectors too; none removed |

**Owed, none a reason to wait:**

1. On a key for tip to tail, the first arrow is often drawn exactly on top of the arrow the question gives, as u is in "Show u − 2v". The two look like one arrow with two names. It happens when no place to start is named and the first term is a plain u.
2. When the vectors lie on one line, the sum covers the arrows it is made of, on the screen and on the key. The names and the written answer are still right.
3. On a grid of 12, the −12 and the −10 on the across axis touch.
4. Names touched a number, an arrow or another name in about 9 of 120 random sets on 89 and 13 on 91, nearly all with five arrows close together on a grid of 12. There a name can also land far from its arrow: in one picture the given u's name sat beside w.
5. Nothing goes red when ", drawn" is taken out of an arrow's button, or when `reach` is lost on the way from the teacher's file.

Like the other new tools, it is not for a DOL, a quiz or a test yet. **Not run:** the printed pages again on 91, the whole suite, the tool tests and `polish-screens`.

### Polar points and graphs on a round grid (new courses lane, 79 to 86, at `8f7f452bb3`): TAKE, 81 only with 83 and 85

A new screen: the student plots polar points, or a polar equation point by point, on a round grid. 79 and 80 change browser checks only. Patches 1 to 78 are the files I read before. The trees match: `1de537d518f1` for the set, `30c4af8acf29` for the join. Switched off, and both off builds are the same as the base in all 830 files.

**What I found in 81, all mended in 85:**

- The finished graph could run off the grid and off the picture, as r = 4 + 4cos(θ) did with three angles asked. 176 of the 1,124 equations I tried could do it. Now none of the 1,024 still taken can.
- Space was said to go to the next point, and it also plotted the point at the pole. Four presses gave "4 of 4 plotted" with Submit on. Now Space only goes on.
- Equations with every point at the pole were taken. Now they are refused, with a reason.
- Names covered each other and the angle labels. Now, in 75 random sets of six points on 4 and 8 rings, laptop and phone, no name covers a point, a name or a number.
- Two tests were red: a label no screen reader reads, and a file of the printed sheet that was not on its list. Both are green.

| Check | Result |
|---|---|
| Places, against my own sine and cosine | 2,057 points, none wrong |
| `polarGrid.mjs`, 1366, 390 and 320 wide, press, keyboard and buttons | pass on 86; 81 passed on Chrome 140 too |
| Dark, high contrast, 320 and 390 wide | nothing goes sideways; every button 44 pixels or more; Undo works; a turn alone plots nothing |
| Printed pages, three copies | 89 questions, nothing cut off. I looked at eight polar pages: no answer on the student's |
| Switch ledger | 0 for the whole set and the whole join, and for 79, 80, 83 and 85 alone. 81 alone exits 1: its rows are in 82 |
| Lint, on the join | exit 0 |
| Related tests, folder scans and fingerprints, on 86 | 567 files, 6,339 tests: 6,337 pass, 2 fail |
| The same on the join | 571 files, 6,384 tests: 6,382 pass, the same 2 fail, red on the base too |
| `unfinishedAnswer.mjs --new-courses` on the join | 731 of 731 |
| Faults I planted | 28 of 29 caught, 4 of them by the browser check |
| The workflow | the same jobs, one more step. One test has a longer name, as it covers polar graphs too; none removed |

**Two small things, neither a reason to wait:** nothing goes red when ", plotted" is taken out of a point's button; and the example "Graph one petal of r = 4sin(2θ)" has a key, and a finished screen, with all four petals.

The server sends the names or the angles and never a place. Like the other new tools, it is not for a DOL, a quiz or a test yet. **Not run:** the whole suite, the tool tests and `polish-screens`.

### Graphs that start away from zero, in parametric equations (new courses lane, 77 and 78, at `72632f87d6`): TAKE, nothing owed

These mend the two small things I left on 75, and the older one about √(−x). Patches 1 to 76 are the files I read before. The trees match: `ab0f063ecf5f` for the set, `51935068dd5a` for the join. All still switched off, and both off builds are the same as the base in all 830 files.

- **A piece missing at the start is no longer marked right.** In 2,560 random pairs, 1,080 of them the very ones from last time, no part is marked right and no whole graph is marked wrong. Last time 19 parts were marked right.
- **Good questions are no longer refused at import.** I tried every whole start from −60 to 60, in radians and degrees, for √(x − h), −2√(x − h) + 3, ln(x − h) and 1/(x − h): all taken. √(h − x) is taken for h of 1 and more. For 0 and less the box does not read it, as before.
- **√(−x) gets true words:** "has a root this box does not read". The sentence is on the plan page for the owner. √(−5 − x²) keeps the old words.
- **Two shared files change, `nearValue.mjs` and `exactValue.mjs`, so I compared the other answers.** 30,000 made exact answers have the same verdict on 76 and on 78. Of 9,000 made answers of the "one function from two" kind, none is marked against my separate working.

| Check | Result |
|---|---|
| Switch ledger | 0 four times: the whole set, the whole join, and 77 and its joined copy on the tree under each |
| Lint, on the join | exit 0 |
| Related tests, folder scans and fingerprints, on 78 | 513 files, 5,808 tests: 5,806 pass, 2 fail |
| The same on the join | 517 files, 5,853 tests: 5,851 pass, the same 2 fail |
| `compositeAnswer.mjs` on 78 | pass |
| `unfinishedAnswer.mjs --new-courses` on the join | 645 of 645 |
| Faults I planted | 11 of 11 red, with the one missed on 75 among them |

The two red tests are red on the base too. The slowest answer took 0.7 s. **Not run:** the whole suite, the tool tests, `polish-screens`, the print check, and the phone screens again.

### The mend of parametric equations (new courses lane, 75 and 76, at `3c9e9dce0a`): TAKE, with 73 in it; two small things owed

Patches 1 to 74 are the files I read before. The trees match: `31759dbff400` for the set, `3326db344fbe` for the join. 73 goes only with 75. All of it is still switched off, and both off builds are the same as the base in all 830 files.

**The fault is mended.** The ten kinds of curve I used to find it are now right at all 25 shifts, 1 to 1,000. I then made 2,560 pairs at random: a whole graph, and a part of one or another curve. They were quadratics, lines, cubics, a bell, roots, logs, fractions, ellipses, sideways parabolas and hyperbolas, moved by up to 2,000, in radians and degrees. (Two more kinds, a shifted | | and a shifted sine, are not read by this box at all.) **No whole graph was marked wrong.** Every part was marked wrong or not marked, but for the 19 below. The slowest answer took 0.8 s.

**Owed, both about a graph that starts at a point away from zero, such as y = √(x − 20). Neither marks a right answer wrong.**

- **A piece missing at the start can go unseen.** For y = √(x − 20), x = t² + 28, y = √(t² + 8) leaves out 20 to 28 and is marked right. The places looked at there are 19 and 29, with none between. It happened 19 times in my random roots and logs. Before the mend this one went to the teacher. A student is not likely to type this.
- **Some good questions are refused when they are imported.** In radians, y = √(x − h) with the key x = t is refused for h = 26 to 29 and −29. In degrees it is refused for 16 of the 121 whole h from −60 to 60, 1 to 5 among them. 73 did not refuse these. The author is told that the key does not give all of the relation, which is not so. The key x = t + 4, y = √t is taken. The likely cause, which I did not prove: a place looked at just past the start has no neighbour on its other side.

One more place looked at where the graph starts, and halving down to that start, would serve both.

| Check | Result |
|---|---|
| Switch ledger | 0 for the whole set and for the whole join. 75 alone on 74 exits 1: its boxes are in 76 and are counted over the whole set, so the two go together |
| Lint, on the join | exit 0 |
| Related tests, folder scans and fingerprints, on 76 | 513 files, 5,807 tests: 5,805 pass, 2 fail |
| The same on the join | 517 files, 5,852 tests: 5,850 pass, the same 2 fail |
| `compositeAnswer.mjs` on 76 | pass |
| `unfinishedAnswer.mjs --new-courses` on the join | 645 of 645 |
| Faults I planted in 75 | 13 of 14 red. Not caught: degrees looked at in steps made for radians |

The two red tests are red on the base too. **Not run:** the whole suite, the tool tests, `polish-screens`, the print check, and the phone screens again: 75 changes no screen and no words.

### One function written as two or three, and parametric equations (new courses lane, 68 to 74, at `9090f49ca8`): 68 to 72 TAKE, 73 TAKE WITH CHANGES

Patches 1 to 67 are the files I took before. Every tree matches, `2fe2d89aee34` at the end of the set and `6727c6cbac8a` at the end of the join. 68 goes only with 70.

**What a student sees today: nothing.** Both builds, switches off, are the same as the base in all 830 files.

**73 marks right answers wrong, and needs a mend first.** For y = (x − 50)² + 3, with the key x = t + 50, y = t² + 3, the plainest right answer is x = t, y = (t − 50)² + 3. It is marked wrong. So are others on a parabola when the answer's t is some way from the key's. I tried ten kinds of curve at 25 shifts from 1 to 1,000. Up to 20 all are right. From 22, six kinds are sent to the teacher or marked wrong; four, a line and a cubic among them, stay right. The cause is in `reach()` of `parametricAnswer.mjs`: past 20 the places looked at are too far apart. I told the lane, with a way that puts all ten right here, one of its tests to settle with it, and a test to hold it.

**68 to 72: one function written as two or three.** The screen is the exact-answer box with one new line above it. I made 9,000 typed answers against random keys and worked out each by separate code. Of the 6,771 that were marked, none was marked wrongly. The rest were not marked: the box cannot read them, or the random key was no fit question.

**Exact answers in the questions there are now: no change.** 30,000 made at random had the same verdict on the old code and on 71.

| Check | Result |
|---|---|
| Switch ledger | 0 for the whole set, the whole join, and for 68, 70, 72, 73 and the join's third and sixth from the tree under each |
| Lint, on 74 and on the join | exit 0 |
| Related tests, folder scans and fingerprints, on 74 | 513 files, 5,805 tests: 5,803 pass, 2 fail |
| The same on the join | 517 files, 5,850 tests: 5,848 pass, the same 2 fail |
| `compositeAnswer.mjs` | pass on 71 and on 74, here and on Chrome 140 |
| `unfinishedAnswer.mjs --new-courses` on the join | 645 of 645 |
| A long answer on a phone, 390 and 320 wide | the box moves along with the typing, and nothing goes sideways; f, g, h and t are on the pad; keys 44 pixels tall or more |
| My Math Path, and the held sentences | each shows, and is announced |
| Faults I planted | in 68 and 70, 17 of 19 red; in 73, 13 of 14 |
| The workflow | the same three jobs, one more step |

The faults not caught, none of them a reason to wait: sevenths left out of the places looked at; `isZero` not seeing a nothing hidden under a root; degrees looked at in steps made for radians.

The two red tests are red on the base too.

**A browser check that fails now and then, and did before these patches.** `exactAnswers.mjs` stopped once on 67 at "Element is not visible", at its tap on an empty place (line 107). It also failed once on 71, with a message I did not keep, and passed in the other four full runs there. It can turn the job red for no fault.

**Not run:** the whole suite, the tool tests, `polish-screens` and the print check. None of these patches changes a printed page's code.

### Curved pieces in a piecewise graph (new courses lane, 60 to 67, at `2a2fcc3772`): TAKE, with 64 to 67 in it

Patches 1 to 59 are the files I took before. Every tree matches, `1ccee671f3eb` at the end of the set and `1a1301254fb9` at the end of the join. **61 is not to go without 64 and 66.**

**What a student sees today: nothing.** Both builds, switches off, are the same as the base in all 830 files.

**A fault I found, mended in 64.** A curve that turns exactly on the top or bottom line of the grid could be missing from the picture: only its two dots were drawn. y = (2/3)x² + (4/3)x − 16/3 from −4 to 2 did it, on screen and by the same code on paper, and the question check let it through. Rounding put the turn a hair past the edge. Of 16,270 questions I made that turn on an edge, 978 lost a curve; with 64, none. Of 3,312,880 curves a student can place that stay on the grid, 264 were not drawn whole; with 64, none. I looked at the same question on the last tree: the curve is there.

**A fault I did not find.** Audit ten found that a rule in thirds or fifths could be marked at a turn a hair off. My comparisons did not reach it. 66 mends it, with 990 questions as its test.

**My ideas on 56 and 58 are in** (60 and 62): a height or a zero is no longer asked for with a π, a branch off the grid is left out, and the print check has a job of its own.

**Questions with no curve are as they were.** I compared them on the old code and the new: 80,000 made at random, 6,010 of them usable (what is sent, the rule in words, the marks, the key and the drawing: no difference), and the whole page in 272 states at 1366 and 390 wide, to draw and to read, waves too: no difference.

| Check | Result |
|---|---|
| Switch ledger | 0 for 60, 61, 62, 64 and 66 from the tree under each, for the set to 67, and for the whole join. The join's fourth patch alone gives 1: it is the ledger of the whole join, which gives 0 |
| Lint, on 67 and on the join | exit 0 |
| Related tests, folder scans and fingerprints, on 67 | 498 files, 5,694 tests: 5,692 pass, 2 fail |
| The same on the join | 502 files, 5,739 tests: 5,737 pass, the same 2 fail |
| `pieceGraph.mjs` and `pieceReading.mjs`, 1366, 390 and 320 wide, and as the server sends it | pass on 63 and again on 67; on Chrome 140, on 63 |
| `secantGraph`, `arctanGraph`, `inverseReading` | pass, on 63 |
| `unfinishedAnswer.mjs --new-courses` on the join | 645 of 645 |
| Printed worksheet, run by itself on 63 | 83 questions on 81, 80 and 80 pages, nothing cut off. The table of eleven rows is on the page with its graph; its rows are low, but can be written in |
| By mouse, finger and keyboard | the third point goes down with each; Undo takes back one step at a time, to Straight |
| Dark, on a phone; button sizes | clear, nothing sideways; the shape and point buttons are 44 pixels tall or more |
| Marking, every placing of three points for one rule | right exactly when it should be |
| Faults I planted, on 63 | 20 of 21 red |
| The workflow | three jobs where there were two, the same steps, 20 minutes each |

The fault not caught: rows of eleven at the old height, which would push the table to the next page. `pieceGraph.mjs` stays green. I did not run the print check with it, and its script names no page for that table.

The two red tests are red on the base too.

**Not run:** the whole suite, the tool tests and `polish-screens`; the lane ran them on the join of 63. The print check was not run again after 64 to 67.

### Secant and cosecant graphs, to draw and to read (new courses lane, 58 and 59, at `5dd629018d`): TAKE, two small mends in the next patch

Patches 1 to 57 are the files I took before. Every tree matches, `ff8d728bdf37` at the end of the set and `8dd5fb3b9bc4` at the end of the join.

**What a student sees today: nothing.** Both builds, switches off, are the same as the base in all 830 files.

**The new screens (58).** To draw, the student places where an asymptote crosses the midline and the turning point beside it. To read, they type period, asymptotes, range, relative maximum and minimum, and the rest. The relative maximum is the lower turning point, as it is. The function never goes to the student's browser.

**The older screens are as they were.** The tangent now shares its drawing with the secant, so I compared the whole page before and after, at 1366 and 390: 100 states of wave, arcsine, tangent and arctangent questions and 60 of the piecewise reading screen, all the same, character for character.

**My gap on 54 and 56 is closed.** I took the tangent's hint about brackets away again, and `tangentReading.mjs` goes red.

**Two things to mend, neither a reason to wait. No mark depends on either.**

1. *A branch that is off the grid is drawn as "NaN".* In `secantCurves` (`waveDrawing.js`) the arccosine is taken of a number above 1 when a turning point is past the top or bottom of the grid. On y = sec x, place the asymptote point at (0, 4) and the turning point at (π/2, 1): two of the four curves are "NaN,NaN …", the browser logs an error for each, and as both have the same key one stays behind when the student moves on. The student sees nothing wrong: the branches on the grid are right. An authored graph can never do it, so no check meets it. `Math.min(1, …)` inside the arccosine would leave the branch out, as the line below it means to.
2. *The wrong example for a height.* With "x = 0" typed for the relative maximum the screen says "Use numbers such as 0, π". A height here never has π. It is the same cause as the zeros of an arctangent (56), so one mend by ask, not by kind, does both.

| Check | Result |
|---|---|
| Switch ledger: 58 on 57, the set to 59, the join's first patch, the whole join | 0, all four |
| Lint, on 59 and on the join | exit 0 |
| Related tests, folder scans and fingerprints, on 59 | 497 files, 5,685 tests: 5,683 pass, 2 fail |
| The same on the join | 501 files, 5,730 tests: 5,728 pass, the same 2 fail |
| `secantGraph.mjs`, 1366, 390 and 320 wide, and as the server sends it | pass, on the browser here and on Chrome 140 |
| `tangentGraph`, `tangentReading`, `arctanGraph`, `waveGraph`, `waveReading`, `inverseGraph`, `inverseReading`, `pieceReading`, `pieceGraph` | pass |
| `unfinishedAnswer.mjs --new-courses` on the join | 602 of 602 |
| Printed worksheet, run by itself | 78 questions on 76, 75 and 75 pages, nothing cut off; I looked at two of the eight new questions and their key |
| Dark, 1366 and 390 wide | clear, nothing sideways |
| Faults I planted | 19 of 19 red: 14 in the tests, 5 more in the browser checks |
| The workflow | the same two jobs, one more step |

The two red tests are red on the base too.

**Not run:** the whole suite, the tool tests and `polish-screens`; the lane ran them on this join. The new words wait for the owner.

### The course-level rule starts on 17 January (after-release lane, held patch, at `e8002f3087`): TAKE

`MY-MATH-PATH-RULE-STARTS-17-JANUARY.patch`, read and run on `293a25167f`. Its sha256 matches. The lane's own join is not pushed, so I did not see the tree it gives there.

**What it changes:** one line of code, the date. Sunday 17 January 2027 is a Sunday. The 26 changed lines in the ledger differ only by the date, but for one box's key. The rule itself is as I took it.

**The sample week, 27 January, is right.** With the 20th back in its place the same three checks fail, and for the reason given: the Algebra I calendar has the Module 4 test from 20 to 22 January, and with no new skills in the week those three checks have nothing to compare. No check was loosened.

**So I looked at the real first week by itself**, the week of the 17th, which no check now covers with the rule on in mid-week:

- 64 kinds of week for the failing student (standard and Honors, 3 to 6 sessions, with and without a check due, a skill just mastered and exam practice), first opened on Wednesday the 20th: as many sessions with the rule as without in all 64, no Challenge or exam session left in any, no skill twice, none empty.
- Opened on Monday the 18th, the week still has its two new skills, now at course level. From Wednesday the 20th it is all review, at course level.

**One sentence to put right, not a reason to wait:** the README and the test's comment say no new skill is planned "that week". It is so only for a student who first opens the week on the 20th or later.

| Check | Result |
|---|---|
| `aboveLevelRuleInPath.test.mjs` | 15 of 15 |
| Related tests, and every test that reads the ledger or a fingerprint | 109 files, 1,315 tests: 1,309 pass, 6 fail |
| Switch ledger, against main at `39c9edb0c2` | 0, before the patch and after |
| Lint, on the two changed code files | exit 0 |
| Faults I planted: the date left at the 10th, a Monday, a week late, the first week missed | 4 of 4 red |

The six red tests are red without the patch too: my folder lacks a server package they need.

**Not run:** the whole suite, a build, and the browser. **To remember:** if the release falls on 17 January or later, the date must move again; the release tool and the build refuse until it does.

### Arctangent graphs, to draw and to read (new courses lane, 56 and 57, at `98829dcb08`): TAKE

Patches 1 to 55 are the files I took before. Every tree matches, `f5e3f1bf37d6` at the end of the set and `cebe95e1c6de` at the end of the join.

**What a student sees today: nothing.** Both builds, switches off, are the same as the base in all 830 files.

**The new screens (56).** To draw, the student places the middle point and the point where what is inside is 1 or −1; the graph and its two level asymptotes are drawn. To read, they type domain, range, horizontal asymptotes and the rest. A square bracket at an asymptote is wrong, "none" is the right greatest and least value, and an asymptote on the x-axis is not taken for a zero. The copy sent to the student says only that the graph is an arctangent, which its prompt says too; never the function.

**The older screens are as they were.** I compared the whole page before and after, at 1366 and 390: 83 states of wave, arcsine and tangent questions and 60 of the piecewise reading screen, all the same, character for character.

**Seen, not asked for:**

- When only the zeros box cannot be read, the screen says "Use numbers such as 0, π, or none". An arctangent's zeros are x-values, and its x-axis has no π. Nothing is marked by it.
- The print check takes about three and a half minutes a copy here, near 11 minutes for the three. Its job in the workflow has 20 minutes, with two more checks after it. It fits, with less room each time questions are added.

| Check | Result |
|---|---|
| Switch ledger: 56 on 55, the set to 57, the join's first patch, the whole join | 0, all four |
| Lint, on 57 and on the join | exit 0 |
| Related tests, folder scans and fingerprints, on 57 | 496 files, 5,672 tests: 5,670 pass, 2 fail |
| The same on the join | 500 files, 5,717 tests: 5,715 pass, the same 2 fail |
| `arctanGraph.mjs`, 1366, 390 and 320 wide, and as the server sends it | pass, on the browser here and on Chrome 140 |
| `tangentGraph`, `tangentReading`, `waveGraph`, `waveReading`, `inverseGraph`, `inverseReading`, `pieceReading`, `pieceGraph` | pass |
| `unfinishedAnswer.mjs --new-courses` on the join | 516 of 516 |
| Printed worksheet, run by itself | 70 questions on 68, 67 and 67 pages, nothing cut off; I looked at the five new questions and their key |
| Dark, 1366 and 390 wide | clear, nothing sideways; a dashed line on the x-axis shows as dashed |
| Faults I planted | 16 of 17 red: 12 in the tests, 3 in `arctanGraph.mjs`, 1 in the print check |
| The workflow | the same two jobs, one more step |

The two red tests are red on the base too.

**The fault nothing caught:** this screen's own hint about brackets, the same gap as on 54. The lane says its next patch holds both.

**Not run:** the whole suite, the tool tests and `polish-screens`; the lane ran them on this join. The new words wait for the owner.

### Reading a tangent or cotangent graph (new courses lane, 54 and 55, at `9d57f0dbf6`): TAKE

Patches 1 to 53 are the files I took before. Every tree matches, `ed074186afac` at the end of the set and `5ff63dfe7c95` at the end of the join.

**What a student sees today: nothing.** Both builds, switches off, are the same as the base in all 830 files.

**The new screen (54).** The graph is drawn with its asymptotes, and the student types what they read: period, asymptotes, zeros, range, where it goes up or down, symmetry. Any whole stretch between two asymptotes is right. A square bracket at an asymptote is wrong, and so is a decimal for π. A box that cannot be read is "not an answer yet", not wrong. The function never goes to the student's browser.

**What I saw on y = cot x is mended.** The dashed line on the y-axis now shows as dashed, on the screen, in dark, and on paper.

**The older screens are as they were.** I compared the whole page before and after:

- 14 wave and arcsine questions at two sizes, 72 states: the same, but for one style (`white-space: pre-line`) in 8 arcsine reading states.
- The piecewise reading screen, 60 states: the same, but for that style in 8.
- One tangent question to draw, 6 states: the 4 with a graph on the grid changed, by the line under each asymptote, as the lane says.

| Check | Result |
|---|---|
| Switch ledger: 54 on 53, the set to 55, the join's first patch, the whole join | 0, all four |
| Lint, on the join | exit 0 |
| Related tests, folder scans and fingerprints, on 55 | 495 files, 5,660 tests: 5,658 pass, 2 fail |
| The same on the join | 499 files, 5,705 tests: 5,703 pass, the same 2 fail |
| `tangentReading.mjs`, 1366, 390 and 320 wide, and as the server sends it | pass, on the browser here and on Chrome 140 |
| `tangentGraph`, `waveGraph`, `waveReading`, `inverseGraph`, `inverseReading`, `pieceReading`, `pieceGraph` | pass; these run after the lane's last edit |
| `unfinishedAnswer.mjs --new-courses` on the join | 430 of 430 |
| Printed worksheet | 65 questions on 63, 62 and 62 pages, nothing cut off; I looked at the four new questions and their key |
| Dark, 1366 and 390 wide | clear, nothing sideways |
| Faults I planted | 15 of 16 red: 10 in the tests, 5 more in `tangentReading.mjs` |
| The workflow | the same two jobs, one more step |

The printed run took two goes: my own limit of 700 seconds stopped it in the third copy, so I ran that copy by itself. The two red tests are red on the base too.

**The fault nothing caught:** this screen's own hint about brackets. Without it the student gets the piecewise graphs' hint. Small, and not a reason to wait.

**Not run:** the whole suite, the tool tests and `polish-screens`; the lane ran them on this join. The new words wait for the owner.

### Tangent and cotangent graphs (new courses lane, 49 to 53, at `cd941afac8`): TAKE

Patches 1 to 48 are the files I took before. Every tree matches, `0dda95f04db0` at the end of the set and `15b7e073c7f4` at the end of the join.

**What a student sees today: nothing.** Both builds, switches off, are the same as the base in all 830 files.

**The new screen (49).** The student places the middle point of one branch, then the point a quarter of a period to its left or right. The whole graph is drawn, with a dashed line at each asymptote. Any branch and either side is right, and an asymptote is not taken for a middle. The function never goes to the student's browser.

**The older screens are as they were.** 49 moves code that waves use, so I compared the whole page before and after on 14 wave and arcsine questions, at 1366 and 390: 69 states, all the same, character for character. One question, a plain sine wave, did not load in time at 1366 before the change; it is compared at 390 only.

**My point on the piecewise hints is mended (50).** I took the hints away again, and `pieceReading.mjs` goes red.

**P.2H (52)** is the right name for y = arcsin x and y = arccos x, and P.2F for a tangent. It changes two example questions and the lines a teacher's AI reads; no screen, no marking.

**Seen, not asked for:** when an asymptote is on the y-axis, as for y = cot x, its dashed line lies on the axis and hardly shows, on the screen and on the printed key. The key says "x = 0" in words.

| Check | Result |
|---|---|
| Switch ledger: 49 on 48, 52 on 51, the set to 51 and to 53, the join's first patch, the whole join | 0, all six |
| Lint, on 53 and on the join | exit 0 |
| Related tests, folder scans and fingerprints, on 53 | 494 files, 5,646 tests: 5,644 pass, 2 fail |
| The same on the join | 498 files, 5,691 tests: 5,689 pass, the same 2 fail |
| `tangentGraph.mjs`, 1366, 390 and 320 wide, and as the server sends it | pass, on the browser here and on Chrome 140 |
| `waveGraph`, `waveReading`, `inverseGraph`, `inverseReading`, `pieceReading`, `pieceGraph` | pass |
| `unfinishedAnswer.mjs --new-courses` on the join | 387 of 387 |
| Printed worksheet | 61 questions on 59, 58 and 58 pages, nothing cut off; I looked at three of the four new questions and their key |
| Dark, by keyboard, 1366, 390 and 320 wide | both points placed, graph and dashed lines clear, nothing sideways |
| Faults I planted | 14 of 14 red: 10 in the tests, 4 more in the browser checks |
| The workflow | the same two jobs, one more step |

The two red tests are red on the base too.

**Not run:** the whole suite, the tool tests and `polish-screens`; the lane ran them on the join before 52 and 53. The new words wait for the owner.

### "Write π, not a decimal" (new courses lane, 47 and 48, at `ec681bdebf`): TAKE

One sentence above the boxes of an arcsine or arccosine graph to read. It now ends "Write π, not a decimal: press the π button or type pi." That is what the marking does, so it is fair to say it. 48 is the ledger. 1 to 46 are the files I took before.

- Trees match: `4b11f3c8d02d`, `03eb9e4b113f`, and `1dcad77cdf2e` at the end of the join.
- The build, switches off, is the same as 46's, which was the base's. The ledger exits 0 for 47 on 46, for the set and for the join; lint 0.
- `inverseReading.mjs` passes at 1366, 390 and 320. The new sentence is read out with its box at all three, and nothing scrolls sideways.
- 255 tests nearby pass. Not run: the wider related tests again, or the whole suite.

The words wait for the owner.

### Reading an arcsine or arccosine graph (new courses lane, 44 to 46, at `36ba58b487`): TAKE

Patches 1 to 43 are the files I took before. Every tree matches: `69c2eb380d33`, `a24540cf74bb` and `c5cf6a9ea9e4` for 44 to 46, and `34acfb33b46e` at the end of the join.

**What a student sees today: nothing.** Both builds, switches off, are the same as the base in all 830 files.

**The new screen.** An arcsine or arccosine graph is drawn, and the student types its domain, range, zeros and the rest. The marking holds up: a zero is asked for only where it can be read off the grid, a decimal such as 1.57 is not taken for π/2, and square or round brackets are both right for increasing and decreasing. The function never goes to the student's browser.

**What the lane asked me to look hardest at:**
- **The piecewise screen, now sharing its panel:** exactly as before. I compared the whole page before and after, for five graphs at 1366 and 390, in six states each (opened, buttons pressed, unreadable answers, wrong answers, after the hint button, and its text). All 60 are the same, character for character. The words of its hints I checked by reading.
- **The rule above the boxes:** read out with the box at 1366, 390 and 320.
- **The π button:** writes at the cursor in range, maximum and minimum, and its name says which. Pressed from another box, it goes to the last of those three used, or else the first empty one.
- **The printed rows:** 57 questions on 55, 54 and 54 pages, nothing cut off. The new pages and their key are right.

**My two screen-reader points on 41 are mended (46).** I took each link away again, and both checks now go red.

**To add later, small:** nothing tests the hints of the piecewise screen. I took "An open dot is not on the graph" out of them, and every check I ran still passed.

| Check | Result |
|---|---|
| Switch ledger: 44 on 43, the set to 45 and to 46, the join's first patch, the whole join | 0, all five |
| Lint, on 46 and on the join | exit 0 |
| Related tests, folder scans and fingerprints, on 46 | 493 files, 5,636 tests: 5,634 pass, 2 fail |
| The same on the join | 497 files, 5,681 tests: 5,679 pass, the same 2 fail |
| `inverseReading.mjs`, 1366, 390 and 320 wide, and as the server sends it | pass, on the browser here and on Chrome 140 |
| `pieceReading`, `waveReading`, `inverseGraph` | pass |
| `unfinishedAnswer.mjs --new-courses` on the join | 344 of 344 |
| Faults I planted in 44 | 12 of 13 red: 9 in the tests, 3 more in the browser check; the 1 missed is the hint above |
| The workflow | the same two jobs, one more step |

The two red tests are red on the base too.

**Not run:** the whole suite, the tool tests and `polish-screens`; the lane ran them on the join before 46, which changes tests only. The new words wait for the owner.

### Relative maximums, zeros of a wave, the second cut (new courses lane, 41 to 43, at `31e5b65b07`): TAKE, with one small thing to add later

Trees match: `dfa9130ec12f`, `3f22b3b4144e` and `6b707a0f4dd9` for 41 to 43, and the join's `5b123e3b7bcd`. Outside the ledger, the new cut changes two lines of the marking and adds their tests; nothing else.

**Both points from the first cut are mended.** On a wave with no zeros, all my wrong numbers are now wrong and "none" is right. `{x = 4, x = 6}` is read again.

**What a student sees today: nothing.** Both builds, switches off, are the same as the base in all 830 files.

**To add later, small:** nothing tests that a screen reader is given the rule with its box. I took that link away from the zeros box and then from the relative maximum and minimum boxes, and every check still passed. The link is there and right today.

| Check | Result |
|---|---|
| Switch ledger: 41 on 40, 42 on 41, the whole set, the whole join | 0, all four |
| Lint, on 43 and on the join | exit 0 |
| Related tests, folder scans and fingerprints, on 43 | 487 files, 5,546 tests: 5,544 pass, 2 fail |
| The same on the join | 491 files, 5,590 tests: 5,588 pass, the same 2 fail |
| `waveReading`, `pieceReading`, `waveGraph`, `pieceGraph`, `inverseGraph` | pass |
| `unfinishedAnswer.mjs --new-courses` on the join | 301 of 301 |
| Faults I planted | 12 of 14 red: 11 in the tests, 1 more in the browser check; the 2 missed are the links above |

The two red tests are red on the base too. The printed pages, dark, and the small phone were looked at on the first cut, below; the screens and the paper have not changed since.

**Not run:** the whole suite and `polish-screens`, which the lane had running when it wrote. The new words wait for the owner. 44 and 45 are in the folder and not ready; I have not read them.

### Relative maximums, zeros of a wave, square brackets on the key (new courses lane, 41 to 43, at `3b20527a27`): TAKE WITH CHANGES

**One fault, in 41: a wrong answer is marked right.** On a wave that never meets the x-axis, the zeros are "none". Any number that is not on the grid's steps is marked right there. On y = sin x + 3, "3", "1/7", "0.3" and "1, 2" are all marked right; "0" and "π" are wrong, as they should be. On y = 2 cos + 4 with a period of 12, "π" is marked right. In `waveReading.mjs`, `readingParts`, such a number becomes `null`, and a list of `null` joins to the same empty text as no list at all. The lane's tests add only whole steps to the list, so they pass. Waves that do have zeros were marked right in all my trials.

**A small thing, in 41:** a domain typed `{x = 4, x = 6}` was read on 40, and on 41 is "not an answer yet". It is never marked wrong.

**The rest of what I read is good.** Every tree matches, the join's `7ae99537a575` included. What the lane asked me to look hardest at:
- **The rules beside their boxes:** seen above the box, and read out with it, at 390 and 320 wide; the zeros one at 1366 too.
- **The zeros box at 320:** 200 px wide and 44 tall, with its π button beside it and nothing sideways.
- **The printed rows:** 53 questions on 51, 50 and 50 pages, nothing cut off. "Zeros from x = −π to x = 3π" fits its row, and the key says "Decreasing: (−5, 0), or [−5, 0]", which was my idea.

`waveReading.mjs` and `pieceReading.mjs` pass at every size. My 49 trial answers on piecewise graphs are marked as on 40.

**Not run yet, waiting for the new cut:** the ledgers, the switches-off builds, lint, the related tests, the join and my planted faults.

### Arcsine and arccosine graphs, brackets at a jump, room on paper (new courses lane, 37 to 40, at `fef74076f8`): TAKE

Patches 1 to 36 are the files I took before. Every tree matches: `9702e94856df`, `995423c52ec8`, `9a75922fa91e` and `c37d579cec0b` for 37 to 40, and `332afe2b4916` at the end of the join. Audit ten has the marking and the key.

**What a student sees today: nothing.** Both builds, switches off, are the same as the base in all 830 files.

**Both of my points on the piecewise graph are mended (39).**
- **Brackets:** `[-6, -1]` and `[2, ∞)` are now right in the example I gave. Of the 49 answers I tried last time, those two are the only ones whose mark changed.
- **Paper:** the student's page has a table with a tall row for each answer, on the wave page too, and says "If there is none, write none." where that can be the answer. The lane had not measured the page since its last change to the symmetry choices. I did: 51 questions on 49, 48 and 48 pages, nothing cut off. I looked at the new pages, students' and key, and they are right.

**The new screen (38).** The student places the middle point of an arcsine or arccosine graph, then either end, and the graph is drawn through them. It uses the wave tool's screen, so I checked that drawing a wave is as it was: the grid's markup is the same as before 31, character for character, on four waves at two sizes. The four graphs on the printed key are the right ones by hand.

**One thing worth adding some day, not asked for now:** the printed key gives `(−5, 0)` for a stretch and does not say that `[−5, 0]` is right as well, which the screen takes. A teacher marking paper would not know.

| Check | Result |
|---|---|
| Switch ledger: 37, 38 and 39 each on the one before, the whole set, the join's new rule, the whole join | 0, all six |
| Lint, on 40 and on the join | exit 0 |
| Related tests, folder scans and fingerprints, on 40 | 487 files, 5,541 tests: 5,539 pass, 2 fail |
| The same on the join | 491 files, 5,585 tests: 5,583 pass, the same 2 fail |
| `inverseGraph.mjs`, 1366, 390 and 320 wide, and as the server sends it | pass, on the browser here and on Chrome 140 |
| `waveGraph`, `waveReading`, `pieceReading`, `pieceGraph` | pass |
| `unfinishedAnswer.mjs --new-courses` on the join | 301 of 301 |
| Faults I planted | 12 of 12 red: 10 in the tests, 2 more in the browser check |
| Dark, and by keyboard, 1366 and 390 wide | the graph is clear, and the arrow keys and Space place both points |

The two red tests are red on the base too: `recordsWithoutDistrict`, and one that needs a server package my folder does not have.

**Not run:** the whole suite and `polish-screens`; the lane ran both on the join. The new words wait for the owner.

### Reading a drawn step or piecewise graph (new courses lane, 33 to 36, at `2203a01946`): TAKE, with two small things to mend later

Patches 1 to 32 are the files I took before. Every tree matches: `34b336e1c429` with 34, `927ca6a31b63` with 36, `35341f53985f` for 33 and 34 on the join, `07152094c33f` at the end of the join. Audit ten has the marking and the key. **33 and 34 mend both of my points on reading a wave:** the bracketed numbers I named are read, and a test now goes red if the screen stops reporting what is typed.

**What a student sees today: nothing.** Both builds, switches off, are the same as the base in all 830 files.

**Drawing a piecewise graph is as it was.** I drew on five questions at two sizes, before and after the grid moved to `PieceLines.jsx`: grid, lines, filled and open dots. The markup is the same, character for character. My drawings had no arrow; the lane's `pieceGraph.mjs` has, and passes.

**What I was asked to look hardest at:**
- **The ∞ and ∪ buttons** write in the box last used, at the cursor, and typing goes on from there. I built `(-∞, 2) ∪ {4}` in Range with Domain empty, and Domain stayed empty.
- **The drawing in words** gives each piece, its ends, and filled or open. It matches the picture.
- **The messages** name the part to look at and never the answer.
- **The unfinished rule:** the join's browser check passes, 258 of 258.
- **The printed page:** see point 2.

**Two small things, neither a reason to wait:**

1. **A calculus answer is marked wrong at some jumps.** The screen takes `[1, 4]` as well as `(1, 4)` because calculus classes write it. In the lane's own first example the graph rises to an open dot at (−1, 2), and the filled dot there is higher, at 4. By the calculus definition it is increasing on `[-6, -1]`, and decreasing on `[2, ∞)` in the same way. Both are marked wrong. `(-6, -1)` and `(2, ∞)` are right. This is marking, so it is for audit ten and the lane to settle.
2. **On paper, the answer lines are in the box headed "Given", close together.** They are about 5 mm apart, which is tight for writing `(−∞, 2) ∪ {4}` by hand, and an answer is not a given. The printed wave page I took last time has the same. The paper also does not say to write "none".

| Check | Result |
|---|---|
| Switch ledger: 33 on 32, 35 on 34, the whole set, the join's new rule, the whole join | 0, all five |
| Lint, on 36 and on the join | exit 0 |
| Related tests, folder scans and fingerprints, on 36 | 484 files, 5,509 tests: 5,507 pass, 2 fail |
| The same on the join | 488 files, 5,553 tests: 5,551 pass, the same 2 fail |
| `pieceReading.mjs`, 1366, 390 and 320 wide, and as the server sends it | pass, on the browser here and on Chrome 140 |
| `pieceGraph.mjs` | pass |
| `newCourseWorksheet.mjs` | 47 questions; 45, 44 and 44 pages, nothing cut off |
| Faults I planted | 12 of 12 red: 9 in the tests, 3 more in the browser check |
| Dark, 1366 and 390 wide | the graph's line 8.3 to 1, the words at least 5.6 to 1 |

The two red tests are red on the base too: `recordsWithoutDistrict`, and one that needs a server package my folder does not have.

**Not run:** the whole suite and `polish-screens`; the lane ran both on the join. The new words wait for the owner.

### Reading a drawn wave (new courses lane, 31 and 32, at `a6765209d0`): TAKE, with two small things to mend later

Patches 1 to 30 are the files I took before, unchanged. All six new files match their sha256s, and every tree matches: `5d2f44e3399e` with 32, `fd21c2d10da8` where the two sets meet, `055cc402e700` at the end of the join. Audit ten has the marking and the key.

**What a student sees today: nothing.** Both builds, switches off, are the same as the base in all 830 files.

**Drawing a wave is as it was.** I drew four waves at two sizes before and after the grid lines moved to `WaveLines.jsx`. The drawing's markup is the same, character for character, empty and with both points placed.

**Two small things, neither a reason to wait:**

1. **A minus sign outside brackets is not read.** `-(3π/4)`, `(-3π)/4` and `(-4π)` are ordinary ways to write a number, and each gets "Write one number in each box". `(3π)/4` and `-(1/2)π` are read. With "an unfinished answer uses no try" off, pressing Submit on one uses a try; with it on, it does not.
2. **Nothing in the set by itself checks that typed work is reported to the page**, which is what lets a deadline hand in work not yet submitted. I took `useReportToolWork` out of `DescribeWave.jsx` and the related tests stayed green. Only the join's browser check, `unfinishedAnswer.mjs --new-courses`, went red. One line in `waveReading.mjs` would do.

| Check | Result |
|---|---|
| Switch ledger: 31 on 30, the whole set, the join's third patch, the whole join | 0, all four |
| Lint, on 32 and on the join | exit 0 |
| Related tests, folder scans and fingerprints, on 32 | 483 files, 5,494 tests: 5,492 pass, 2 fail |
| The same on the join | 487 files, 5,537 tests: 5,535 pass, the same 2 fail |
| `waveReading.mjs`, 1366, 390 and 320 wide, and as the server sends it | pass, on the browser here and on Chrome 140 |
| `waveGraph.mjs` | pass |
| `unfinishedAnswer.mjs --new-courses` on the join | 215 of 215 |
| Faults I planted on 32, with five test files | 9 of 11 red |
| Dark, 1366 and 390 wide | the curve 8.3 to 1, the words and numbers at least 5.6 to 1 |
| Keyboard | Tab goes from the period to its π button; the button types π and gives the box back; Undo works |
| Browser workflow | the same two jobs, one step more |

The two red tests are red on the base too: `recordsWithoutDistrict`, and one that needs a server package my folder does not have. The two faults that stayed green are the reporting one above, and letting a wave the student draws off the "is its graph really there" check, which harms no student.

**Read, not run:** the printed worksheet's own browser check. **Not run:** the whole suite, `polish-screens`. The new words wait for the owner.

### Content fixes, the last cut (`claude/lane-content-fixes` at `d017e7e37a05`): TAKE both

On `694dccb80`, the tip of `claude/lane-after-release-set`. All six sha256s and trees are as stated. The two to land, in order:

| Set | sha256 | Tree | Release id |
|---|---|---|---|
| `PR-10-11-12-TOGETHER` | `9e2eca4b9a61` | `a4706dc73366` | `course-path-v2-91ce4df9ffbeedcd` |
| `HINTS-GRADES-6-TO-8-AFTER-PR-10-11-12` | `0514c70c58a1` | `6d2c82de155a` | `course-path-v2-0d41894362598de1` |

`HINTS-GRADES-6-TO-8`, the same hints without the first set (`c9c482e06601`, tree `3a952e3d38e9`), is good too: its ledger and release check pass. Its other tests I ran only in the pair.

**It is what I read.** I compared the question banks, field by field, with the cut of my first reading.
- **Algebra:** 38 new versions, all off. One field differs from what I read: the A.11B hint, reworded as asked.
- **Grades 6 to 8:** 649 questions change, and only in the hint and a version number one higher. Of the 649 hints, 15 differ from what I read, and they are the 15 reworded ones I have read since. Every fault I listed in the first reading is mended.
- `7.11B candidate-table` goes from 4 to 5, because the question itself was mended on the base. Its hint, "Put each value in place of x, one at a time. Which one makes both sides match?", fits the mended question.
- Both copies of each bank are the same.

**The changed test loosens nothing.** `pathRegressionUsesEveryPoint` leaves out one version, by name, and fails if any other leaves the regression tool, or if the named one comes back to it. I planted five faults: another version leaving the tool, the first version leaving it, the named one put back, the slope tolerance at its old 0.2, and the three tolerances gone. All five went red.

**The three tolerances do not reach the version fitted by hand.** I marked all 96 possible questions of it, 16 answers each, through the server's own marking. No mark was wrong: a slope 0.01 or 0.02 off, an intercept 0.04 off, an estimate 0.1 off and each wrong pair of points are refused, and the right forms are taken. One to know: the line without `y =`, such as `3x+2`, is refused. The question asks for "the form y = mx + b".

| Check | Result |
|---|---|
| Live Algebra questions before and after both sets, 30 draws each of 485 families | 14,550 draws, none different but for the hidden record fields; no switched-off version drawn |
| Switch ledger: files 1, 2 and 3 each on the one before; each set, and both together, from the base | 0, all six |
| Release check on four trees | passes |
| Lint, whole tree | exit 0 |
| First load, both sets | sign-in 130.7 KB, teacher Home 740.6 KB, as the base; student Home 614.1 KB, was 614.2 |
| 257 test files, on the tree with both: those that change, those that read the question banks, and those that pin a fingerprint | 2,925 tests, all pass |
| Tests taken away | none |

**Not run:** the whole suite (the lane's, running), a browser, the emulator. The new recorded result in `answerFormKeyServerUnchanged` I read but did not make again: two fingerprints change, both for grade 6 questions with a new hint.

**For the owner:** nothing of the first set reaches a student, because every new version is off. The hints reach students when the question bank is next published, and that yes has not been asked for.

### The import mended (new courses lane, `eddac9b337`): TAKE, both sets and the join

On `c24eba13a3`. The new files' sha256s and every tree are as stated: `unfinished-answer` 1 to 13 `d2caee385929`, the join `bf1405700a61`. `new-courses` is the same 30 files.

Patch 12 gives the default import a line of its own in all three tools, and no test was changed for it. The two tests are red in 10 and 11 and green from 12, so 10 to 13 go in together. 12 also reads more ways of saying "none" in the excluded-values box; that is marking, audit ten's. No words on a screen change.

| Check | Result |
|---|---|
| Switched off, built, against the base: `unfinished-answer` and the join | 830 files, none different, both |
| Switch ledger: 12 alone, the join's first alone, `unfinished-answer` whole, the join whole | 0, all four |
| Lint, whole tree at the join | exit 0 |
| 244 test files on the join: all of `tests/tools`, and those that name a file 12 touches | 3,125 tests, all pass, the two among them |
| `unfinishedAnswer.mjs`; the same with `--new-courses` | 511 and 172 checks, none failed |

**Not run:** the whole suite and `polish-screens` (the lane's), the emulator, a running secure test or Live Challenge with the switch on. No new faults planted: 12 changes no screen behaviour of mine.

### The mended sets (new courses lane, `644117023`)

On `c24eba13a3`. The new files' sha256s and every tree are as stated: unfinished answer `daa6068dd7eb`, new courses `f0bcf58f901a`, the join `c1e41449b1b6`.

| Set | Verdict |
|---|---|
| `new-courses`, the screens, 30 patches | **TAKE** |
| `unfinished-answer`, 11 patches | **TAKE WITH CHANGES**: one import line in two files |
| `new-courses-and-unfinished-answer` | **TAKE** once it is cut again on that |

**To change: patch 10 turns two existing tests red**, and they stay red in 11 and in the join. Green on the base, 8 and 9.
- `submitAndFinish.test.mjs`, "every tool button that spends a try goes through the Submit label", for `FunctionOperationsLab.jsx`.
- `inequalityBuildOutcomePolicy.test.mjs`, "the student-build screen feeds the gate the runtime policy", for `StudentBuildInequalityMode.jsx`.

Both look for `import { … } from '../shared/ToolRuntimeContext';`, and patch 10 put the default import on the same line. The app is right. I put the default import on a line of its own in both files: both tests and `unfinishedAnswerScreen` pass, lint exit 0, and no test needs touching.

**My three points from the section below are mended.**
1. The marks go out only where an unfinished answer is handed back. In a secure test and a Live Challenge the three tools now send exactly the work they send with the switch off.
2. `printLoadsAreListed` is green.
3. `diagramLooks` passes.

**Patch 9, the excluded-values box:** "x = 2 and x = -5", "±2" and "none" are read, and what it cannot read is asked for again without using a try. The marking is audit ten's. Could be better: a student who typed "x = 4 and four" is told "Not finished yet: Excluded x-values (write none if there are none)." It does not say the entry could not be read. Those are the owner's words; a line such as "Use numbers, like 2, -5" would need the owner's yes. The worked solution's new wording already waits for the owner, as the README says.

| Check | Result |
|---|---|
| Switched off, built, against the base: both sets and the join | 830 files, none different, all three |
| Switch ledger: 9, 10, 29, 30 and the join's first, each alone; both sets and the join whole | 0, all eight |
| Lint, whole tree at the join | exit 0 |
| `unfinishedAnswer.mjs`; the same with `--new-courses` | 511 and 172 checks, none failed |
| `diagramLooks`, `newCourseWorksheet` | pass |
| First load with the new courses on | within the limit: student Home 651.3 KB, teacher Home 774.7 KB |
| 568 related test files on the join, with all of `tests/tools` | 6,689 tests, 6,685 pass. Red: the two above, and the two the base has here |
| Planted faults: each of the three marks sent everywhere, the named button ignored, an unreadable value dropped | 5 of 5 red |

**Not run:** the whole suite and `polish-screens` (the lane's), the emulator, a running secure test or Live Challenge with the switch on, Safari, a real screen reader.

### Unfinished answer second cut, the new courses set, the join, and the brackets hint (new courses lane, `7847486d46`)

All on `c24eba13a3`. I ran most checks on the cut at `6d81dfd37`; at `7847486d46` no screen code of those patches differs (compared file by file). Every sha256 and tree I applied is as stated: unfinished answer `ad3237045ec0`, new courses `e23dd5a43c11`, the join `87d184381ba2`, brackets hint `368e747e4113`.

| Set | Verdict |
|---|---|
| `unfinished-answer`, 8 patches | **TAKE WITH CHANGES**: 1 |
| `new-courses`, the screens, 28 patches | **TAKE WITH CHANGES**: 2 and 3 |
| `new-courses-and-unfinished-answer` | nothing of its own to change; it carries 1, 2 and 3 |
| `brackets-hint` | **TAKE**, once the lead has said yes to the words |

**To change before they land**

1. **The new marks in a tool's work are read as an answer where nobody asks "is it finished?"** Behind the switch only. `oneEndPlaced: true` (Number Line) and `excludedAsked: true` (Function Operations) are sent on every screen, including the two kinds the feature leaves alone. I mounted both tools with the switch on and off and gave their work to the real checks:

   | Work | Off | On |
   |---|---|---|
   | Number Line, one end placed: blank? | yes | **no** |
   | the same, in a secure test: counted as answered? | no | **yes** |
   | Function Operations, every box empty, in a secure test: counted as answered? | no | **yes** |

   - **Secure test:** a student who places one end, or types in a quotient box and clears it, is counted as having answered (`payloadHasWork`), and the screen's own gate saves it. The question holds nothing that can be marked. The student and the teacher's table both read the count.
   - **Live Challenge:** by the code, one end placed now opens Submit, and with no message there (the host does not hand unfinished work back) a press sends an empty graph as the round's answer. Off, both the screen and the server refuse it as blank. I did not press it in a running round.
   - **Mend:** send a mark only where the tool is wrapped (`handsBackUnfinished`, and no "Save answer"). One condition covers both. Test it with `payloadHasWork` and `hasMeaningfulRawPathResponse`, on mounted tools. `noCorners` has the same shape, but that tool's empty work is already counted as answered on the base, switch off: an older fault, not this set's.
2. **New courses, patch 9 turns an existing test red, and it stays red to 28 and in the join.** `printLoadsAreListed.test.mjs`: `assignmentWorksheetPdfModel.js` now loads `newCoursesSwitch.mjs` and `newCourseWorksheet.js`, which are on neither of the test's lists. Green on the base. The test says what to do: mark them in `PRINT_LOADS`, or measure and name them.
3. **New courses, `diagramLooks.mjs` fails at the printed sheet, so the set's own GitHub job would be red.** `buildAssignmentWorksheetModel` is asynchronous on this base, and `diagramLooksMain.jsx` (patch 13) does not wait for it: "No currently available assignment questions can be exported yet." With `await` put in, all four printed copies pass, 11 diagrams each. Only the test page is wrong.

**The first cut's four points are mended.** `workViewStage3A` is green; "Save answer" and the lost mark each go red when I break them; the second button is no larger than Submit on any screen the driver opens.

**The Number Line, looked at hardest, in ordinary classwork, laptop and phone:** one end placed uses no try and says "one end is placed. Place the other, or choose a ray."; Undo and Start over bring back "enter an answer first"; a ray makes it a normal Submit; the second button uses exactly one try. Excluded values: "none" is right where there are none, "None" is wrong where there is one, "4" is right for 4.

**Could be better, not held for:**
- On a question with two pieces, a finished piece and one loose end still reads "Submit — uses 1 of 3 tries". That is how it is today.
- "Choose a ray": the buttons say "Shade left" and "Shade right".

**What I ran**

| Check | Result |
|---|---|
| Switched off, built, against the base: both sets and the join at `6d81dfd37`, and the new join | 830 files, none different, all four |
| Switch ledger | both sets whole and the join: 0. Each patch alone: 0, but for the last of each set, which holds records counted over the whole set, as its README says |
| Lint, whole tree at the join | exit 0 |
| `unfinishedAnswer.mjs`; the same with `--new-courses` | 505 and 172 checks, none failed |
| `planeFigures`, `proofBuilder`, `exactAnswers`, `unitCircle`, `pieceGraph`, `waveGraph`, `newCourseWorksheet`, GitHub's font | all pass; `diagramLooks` fails (3) |
| First load with the new courses on | within the limit |
| Workflow file | valid; two jobs, nothing taken away elsewhere |
| 680 related test files of 2,818, on the join at `6d81dfd37` | 7,416 tests, 7,413 pass. Red: (2), and the two the base has here |
| `tests/tools`, `printLoadsAreListed` and the changed tests, on the new join | 2,184 tests, 2,183 pass. Red: (2) |
| The note above each proof (27) | shown on the test page, light and dark, 390 wide, in the owner's words; axe clean; drawn without the switch, its test goes red |
| Brackets hint: its tests and every test that names a changed file | 200 of 200; three planted faults, three red; first load unchanged (135.0, 647.5, 770.7 KB) |

**Not run:** the whole suite and `polish-screens`, the emulator, a running Live Challenge or secure test with the switch on, Safari, a real screen reader, the brackets hint on a real question screen, and the proof note inside the real Pre-Flight. Nobody who speaks Spanish has read the hint's Spanish.

### An unfinished answer uses no try, the screens (new courses lane, `e514c56a3`): TAKE WITH CHANGES

`slice-patches/unfinished-answer/`, on `c24eba13a3`. Mine: 3-SCREEN and the screen half of 5-SECOND-BUTTON. The rule, the server and the close are audit ten's. All six sha256s and trees are as stated.

**To change before it lands**

1. **Patch 3 turns an existing test red.** `workViewStage3A.test.mjs`, "QuestionEngine opens the Undo channel the registry tools reach it through", looks for `const Tool = missingToolDefinition.component`, and patch 3 breaks that line in two. Green on `c24eba13a3` and patches 1 and 2; red on 3 and on 6. The app is right; the test needs the new start of the same place, with nothing it checks taken away.
2. **Nothing goes red if a secure test starts to wait.** On a secure test the only thing that keeps "Save answer" as it is today is `!submitLabel` in `unfinishedToolWork.jsx`. I took it out, and the screen and server tests stayed green. The code is right as written; it needs a test that mounts the wrapped tool with "Save answer" and unfinished work.
3. **Nothing goes red if the second button loses its mark.** I took `submittedUnfinished: true` out of what the screen sends, and the browser driver still passed, because its harness does not refuse unfinished work. On the real server every press of that button would be handed back. The driver should check that the sent work holds the mark.

**Should change:** the button that spends a try is the bigger one. "Submit it unfinished — uses a try" is in 18 px type and 315 wide on a laptop; the tool's own Submit under it is in 13.3 px and 247 wide. On a phone it is 16 px, and Submit is often out of sight below it. It should be no larger than Submit.

**What I ran**

| Check | Result |
|---|---|
| Switched off, built, base against patch 6 | 830 files, none different |
| Switch ledger, each patch on the one before, and the whole set | 0, six patches and the set |
| Workflow file | 10 jobs before and after; steps 111 to 112 |
| Lane's driver, 14 tools, three sizes, Work View | 401 checks, none failed |
| 591 test files (own, those naming a changed file, every folder scan) | 6,350 tests, 6,347 pass. Red: the one above, and the two the base has |
| My own run, both switches on: today's view and the new student view, light and dark, laptop and phone | see below |

In all eight of my runs: Enter in a box used no try; Submit was one Tab away; pressing it named the missing box, put the cursor there and used no try; the second button was the next Tab, and Enter on it used exactly one try and left the cursor on Submit; axe found nothing; no page errors.

**Faults planted, seven:** the press let through, the Work View copy left alone, the second button shown from the start, and a Live Challenge made to wait all went red. The secure test and the lost mark did not (2 and 3 above). The seventh, the press kept open after use, changed nothing a student meets: it is closed again a line later.

I looked at 31 pictures: every tool on a laptop and a phone, and three on a small phone. Known, and I agree it can wait: on a laptop the box the cursor goes to can be off the screen (Function Operations), with the message in view.

**Not run:** the whole suite and `polish-screens` (the lane's to finish), the emulator, Safari, a real screen reader.

### The calculator opened before the frame comes (51-05-M, question frame lane): TAKE, either cut

Two cuts of one change, for two places to land. Their product code, tests and functions are the same; only the ledger records differ.

| Cut | sha256 begins | Tree | Lands on | Ledger |
|---|---|---|---|---|
| First | `694da5cd24e7` | `a9c1282e62ed` | patch 50, or patch 10 alone | 0 from each |
| Second | `f252dfcfc223` | `89dbba56f591` | patch 10's tree `f287cf8a34a6`, counted from `c24eba13a3` | 0 from `c24eba13a3`; 1 from patch 10, as the lane said |

**What it does.** A student who opens the graphing calculator before the new frame's file arrives had it left at 746 to 1350 across, over Submit (1150 to 1340). With this it goes to 122 to 482, beside the work.

**What I ran**, on the first cut:

- Lane's driver, frame part: 168 of 168. On CI's Chrome 140 with its fonts, the calculator scenes: 4 of 4. With the call taken out: 3 of 4, the right one red.
- Switched off, built: 830 files, none different from patch 50's. Lint 0.
- 341 test files (those that read the changed files, and every one that scans folders): 3,666 tests, 3,664 pass. The two red are red on patch 50 without this too: a package this container lacks, and `recordsWithoutDistrict`, which the launch line has since mended.

**What I tried to break**, with patch 50 beside it as the control:

| Tried | Result |
|---|---|
| `y=2x+3` typed, a 7 already in the answer box, then the frame comes | Line, answer, cursor and focus all kept; the next key goes into the same line; the curve is drawn again |
| Full screen on, off, on, off with it open | Same place each time, the line kept |
| Dragged first, then full screen on and off | Its left and top stay where the student put them. Its width follows the frame, as the lane said |
| Settings open and the page scrolled when the frame comes | Settings stay open |
| Keypad calculator | Goes beside the work, as before; no event is sent |
| 1024 wide, 600 high, and a phone | Nothing sent when stacked or on a phone; docked beside the work at 600 high |
| No calculator open | No event is sent |

The event is sent twice as the frame comes and not again unless the calculator is a moved one, so there is no loop. No page errors.

**Not run:** the whole suite, Safari, a touch laptop.

### Grab the Graph, cut again on the launch line (`claude/lane-build-grab-the-graph` at `15d75b799`): TAKE all, in order

| Patch | On `c24eba13a3` | On the trial tip `7e54fc738` | Verdict |
| --- | --- | --- | --- |
| 1a GRADEBOOK-SAYS-WHAT-IT-FOUND | `517581c1f4bb` | `41d5808dc6d4` | TAKE |
| 1b INSPECT-A-RIGHT-ANSWER | `f04cafcb7f0f` | `c9a0425bbd9f` | TAKE |
| 1c GRAB-THE-GRAPH, switch off | `f6006b38bc59` | `0a49a55e973f` | TAKE |
| 1d LEDGER-JOIN, records only | not needed | `b9f0f820fed8` | TAKE |

- Hashes and trees match. Ledger 0 for each patch on `c24eba13a3`, and 0 over the whole join from `9c9f13f81`. Lint 0.
- **1a and 1b** are the cuts I accepted before, but for one note line in 1a, and main's own late-points text and helper in 1b. A failed read stays unknown, and each of its three readers handles that.
- **1c** differs from the accepted cut only in how a touch is claimed, the key in two stacked lines, and a new touch scene. Switched off, its build is identical to the build before it.
- **Built files:** 1a changes the gradebook page and the teacher kit (first load grows by at most 20 bytes); 1b changes the response inspector only.
- **Tests on the trial tip:** 415 files, 4,558 tests, 1 red. That one needs a package this container lacks, and is red on main here too.
- **Browser:** `grabTheGraph` 101 of 101 on this Chromium, and 101 of 101 on Chrome 140 in GitHub's font. Three teacher journeys exit 0. My own touch run in Work View, tablet and phone size: 8 of 8.
- **Faults:** touch listener made passive, every touch claimed, key put back in one line: each turns the driver red.
- **Workflow file:** parses; 10 jobs before and after, one step more.
- **Not run:** a real touch device, Safari, the whole suite. The separate trial cut of 1c (`cfa930dbaf9b`) has the same added and removed lines as 1c, but I could not find the tree it names, so I did not apply it.

### Content fixes, first reading of two sets (`claude/lane-content-fixes` at `74ef54e9805f`): no verdict yet

Both will be cut again, so this is a reading of the content, not a verdict on a hash. Base `c24eba13a3`.

**PR-10-11-12-TOGETHER (`0ed11facb2c3`): 38 new Algebra versions, all marked off. I read all 38 and found no wrong mathematics and no wrong key.**

- **Keys:** I worked each answer from my own formulas, 60 draws a version. The server's marking agreed on all 2,280 draws.
- **Forms, 30 draws each:** a copied product, sum, difference, quotient or trinomial is marked wrong. So are y = mx + b in the standard-form and point-slope boxes, and a half-factored group.
- **Students get the same questions as today:** 43,650 draws over the 485 families, before and after. Only two hidden record fields differ (`coverageKey` and the version's place), in the 17 families whose question is now written as version one.
- **The off mark holds.** I planted three faults: mark ignored everywhere, ignored in the plain draw, and "false" in quotes let through. Each turned tests red. Its own 50 tests pass. Release check 0, ledger 0. The three copies of each bank are equal.
- **One wording point:** A.11B `own-d2b3-numeric-integral-exponents`, hint: "powers with one base" does not clearly say that the bases are the same.

**HINTS-GRADES-6-TO-8 (`fbac8b99dd07`): I read all 649 hints beside their questions.**

- 241, 218 and 234 questions; 649 hints change (222, 210, 217). No other field changes but `familyVersion`, up one in those 649. The 28 remade fingerprints follow from that. Release check 0, ledger 0, its tests pass.

| Weight | Question | What is wrong with the hint |
| --- | --- | --- |
| Fix | `8_8_8A_table-model` | It says to find y when x is 0 and see how y changes in each step. The table has no x or y: its columns are Rule, Start and Rate. |
| Fix | `6_6_3C_elevator-subtraction` | "Past the ground floor" is false in 122 of the 224 possible questions: the elevator stops above it (55), stops on floor 0 (11), or starts on floor 0 or below (56). "Start at the first floor" can also be read as Floor 1. |
| Fix | `8_8_10C_rotation-table` | "Take that number from the point" leads to y. The answer is the opposite of y. |
| Should fix | `7_7_7_table-equation`, `8_8_5B_table-equation`, `8_8_5I_from-table` | "See how much y changes when x goes up by 1." The last two rows are always 2 apart, and the first two are 1 apart only when x is 1. A student who reads the change between rows gets a wrong slope. |
| Should fix | `6_6_4A_table-multiplicative`, `6_6_4A_table-additive`, `6_6_6B_choose-equation` | "One row can fit both": in these tables the first row never does. Any row does only when the number is 2. |
| Their call | `8_8_8B_table-to-story`, `8_8_11A_causation-error`, `7_7_12B_inference-caution`, `7_7_13E_compare-interest`, `8_8_12D_compare-methods` | The hint all but points at the right choice. The rule is that a hint names the first move and never the answer. |
| Small | `8_8_8A_verbal-match` | "Which number is multiplied by the number?" uses "number" for two things, and two numbers fit. |

- **Not run on either set:** a browser, the whole suite, the emulator.

### The question frame's two follow-ups, cut where they land (`claude/lane-student-view-question-frame` at `11980ce788`): TAKE both, in order

Base: `c24eba13a3` and the polish fixes lane's patches 1 to 7 (`9ab56ba18c`), tree `b83684f04120`. `49-05-K` is `f90c897d1bd8`, tree `99bb62ec6e67`; `50-05-L` is `00a2a6faf38d`, tree `2e8d49129485`. All as stated.

By git's own patch-id the code and tests are the same as in the cut audited below; only ledger records moved. Because patches 1 to 7 change the frame's file and the slot under them, I ran the two calculators again on this tree, in the same six situations each: every position, size and typed word is the same as before. 49's own check passes. Ledger 0 for each, lint 0, and switched off the build is file for file the one of patch 7.

**Not run here:** the two whole browser scripts, which the lane runs on this cut; the whole suite. I have not audited the polish fixes lane's patches 1 to 7 in this entry.

### The question frame's two follow-ups (`claude/lane-student-view-question-frame` at `deb204110a27`): TAKE both, in order

New student view only, switch off. On main `7ee7fe4b1e` with `68-05-G` (`e6dd6acc9d1a`) and `48-05-J` (`03c02fbcd403`), tree `85b7de810ba0`, as stated.

| Patch | sha256 | Tree after it | Ledger |
| --- | --- | --- | --- |
| `49-05-K-saved-words-when-closed` | `15eb9a02185c` | `e43020033aaf` | 0 |
| `50-05-L-calculator-place-later` | `f32ad57d431d` | `7b33d3119d97` | 0, and 0 from main in one step |

Lint 0. **Switched off, the build is main's, file for file.** Nothing here touches grading, a key, or who may have a calculator.

**49.** The strip now uses the same words, under the same condition, as the line under the question. Its check passed 3 times of 3, and once with the machine kept busy; with the old line put back, both of its lines go red.

**50, which the lane asked me to try to break. I could not.** I ran both calculators in six situations each, on the tree before the patch and the tree after it:
the frame's file held back with the calculator open; the same with the calculator dragged first; opened and closed before the file came; the file failing; failing with it dragged; and the file on time.
In each I typed, dragged, closed and opened again, and went to another question where the frame was there. Position, size and what was typed were the same before and after the patch in all twelve, with no page error.
`2x + 3` on the graphing calculator stayed, with its graph, when the file came late. With the patch's new line taken out, the lane's calculator checks go red (5 lines), so the place cannot be lost unseen.

**Seen, not of these patches, and the same before them:** on a slow connection, a *graphing* calculator opened before the frame's file comes stays where it opened when the frame arrives, over Submit and the tools (x 746 to 1350 at 1366 wide). It is put right by closing and opening it.
If the student drags it instead, it goes from 604 by 604 to 360 by 562 at the first move. The keypad calculator does move beside the work by itself. For the lane to choose: tell an open graphing calculator when the room changes.

**First load, switch on, both patches together, by my own count of the built files:** student Home 657,287 to 656,638, 649 less; sign-in 19 less. The lane counts another way and reports 333 less as downloaded. Both go down. The budget passes.

**Ran on the end tree:** `newStudentViewQuestion` 300 of 300 and `newStudentViewFrame` 100 of 100 (these hold the light and dark, laptop and phone, keyboard and accessibility checks); 4,035 platform tests, 1 red, the one that is red in this container without the patches.
**Not run:** the whole suite; the coming cut on the polish fixes lane's groups 5 to 9.

### "Practice", the fingerprint as a third patch (`claude/lane-demo-district-rehearsal` at `55ef176b2`): TAKE

`PRACTICE-SPELLING-3-FINGERPRINT` (`fe3686359962`), for `claude/lane-after-release-set`, where the pair was already pushed in its earlier cut. On `fff149971`: tree `89678273d9ab`, as stated. The test change is the same as in the recut below. The pair's product code and tests there are line for line what I audited.

I did not use the lane's script but my own again, on `4864fbd91` (before the pair) and after this patch: 26,175,632 characters each, 4,702 differ, every one "s" to "c". Four test files, 37 tests, 0 red; ledger 0.

**On that branch's newest tip, `5156041d4a`,** the fingerprint test is red without this patch; with it, it and the two spelling tests are green, and the patch applies as cut (tree `9dc2efdff118`).

### "Practice", the first patch recut once more (`claude/lane-demo-district-rehearsal` at `17fea5d9a`): TAKE, in place of every earlier cut

`PRACTICE-SPELLING` is now `683a54264c68`: tree `3bf75616ba67` on `d2f9ed119`. The second patch is the same file (`5ea8449adb66`): tree of the pair `93994c2ba334`. Ledger 0 for the pair, lint 0. The only difference from the last cut is one test file: a fingerprint and two comment lines.

**A red I missed.** `assignmentAverageSecureAtMost.test.mjs` pins a fingerprint of what 600 made-up students are told and given. The last cut turned it red, and the lane's whole run found it. My 424 files did not include it: it reaches the changed files through a fixture and names none of them. From now on I also run the tests that pin a fingerprint.

**Is it right to make the fingerprint again? Yes.** With my own script I wrote out everything it reads, before and after: 26,175,632 characters each. 4,702 differ, every one an "s" that became a "c", in three sentences. The old text with only that spelling changed is the new text exactly. So no score, level or grade in it moved.

**Ran on the pair:** that test, the spelling test and the 12 other platform tests that look to pin a fingerprint: 241 tests, 0 red. **Not run:** the whole suites; the lane's run was still going.

### The four teacher and author sentences, a second patch on top (`claude/lane-demo-district-rehearsal` at `298eb0c58`): TAKE

`PRACTICE-SPELLING-2-TEACHER` (`5ea8449adb66`), on top of the recut below (`8ae2e035fb85`): tree `8872a90e2f8b`, as stated. Ledger 0 for this patch and for the pair; lint 0.

One word changes in each of four files, and nothing else in the product. The test's list of allowed leftovers shrinks to the two keys nobody sees, so it is stricter. It went red for both sentences I put back, one on a teacher's screen and one in the author's warning. No other test or code holds the old sentences.

The lane reports the owner's yes to both patches (Q700); I have not seen it myself. **Ran:** 2,626 tests in the 210 files that name a changed file, 0 red. **Not run:** builds, browser checks, the whole suites, which the lane says are running on the pair.

### "Practice", not "practise", on the student's screens (`claude/lane-demo-district-rehearsal`): TAKE, as recut at `f09ea7825`

The recut, `4809cc16d95e`, tree `8ae2e035fb85` on `d2f9ed119`, makes the one change asked for below and no other: one test line. Both test files pass, 14 of 14; ledger 0. The lane reports the Test Cycle browser check (81 checks) and the hosting build passed on the first cut; the whole platform suite has not been run by anyone. What follows is on the first cut, at `f7eed3166`.

`PRACTICE-SPELLING` (`9494531b37e9`). On `d2f9ed119`, a commit of the "after release" set: tree `fe95452c1fa9`, as stated. Ledger 0, lint 0. It waits for the owner's yes by number.

**The change asked for.** `tests/platform/studentAssignmentsCenterToday.test.mjs:139` forbids the word in what a student reads about closed work: `/\bpractis|\bPractice\b/`. It relied on the spelling this patch retires. "You can still practice it" now gets past it; "practise" did not. With `/\bpracti[sc]/i` it holds both, and its 12 tests pass today, so no closed work says it now.

**The lane's four questions**

1. **Any student-facing place missed? None found.** I read every line with the old spelling left in the website and the server that is not a comment: names in the code, keys, and the four sentences. None in the page templates, the public files or the built-in lessons and question banks, but for one read-me an author reads. Lessons teachers wrote are in the database and were not read.
2. **A key or stored value changed? No.** I compared every changed line by program: each differs only in the spelling of that word, except one test line that now holds both spellings and the new test file. No key, name, class or selector in the product changed.
3. **A test that now checks nothing?** The one above. The new test caught four old spellings I put back: in page text, in a built sentence, in the server's words, and in a file already on its list.
4. **The four sentences left** are rightly not a student's: two teacher screens (three sentences) and a warning to a question's author.

**Joining:** on the tip of the "after release" set only two ledger records clash, as the lane says; the code joins by itself. On main `98d633ee78` it does not apply as cut (two other ledger records), so it goes after that set.

**Ran:** 4,617 platform tests in 424 files, 1 red, the one that is red in this container without the patch; five browser checks (topic list, end of a session, progress, after the last miss, test results), exit 0. **Not run:** builds and first load (the lane reports 0, −5, −5 bytes), the whole platform suite, the Test Cycle browser check, which holds "Start practicing".

### The two patches below, recut (`claude/lane-demo-school-administrator` at `143d84dfc`): TAKE both; the calendar only after the "after release" set

The lane reported its full platform run on both together on 29 December (tree `62b02622863b`): 25,073 tests, 0 fail, 2 skipped. I did not run it again. The patches are unchanged at `5b5f27de2`.

`A-COLLEAGUES-LESSON-IS-ASSIGNED` `6f35be97af4a` (after the new district walk: `06cf45a244ba`) and `PACING-CALENDAR-BY-DISTRICT` `64304cb3ade2`. On `9c9f13f819e7`: `8a3b45a781b1`, `1f86c73ee4bf`, both `62b02622863b`, all six `a9e8d55260db`; the first alone on main `9c66336b55`: `2348f30e92f6`. All match. Ledger 0, lint 0. I checked only the difference.

- **The refused save** keeps the original error for an administrator and for a lesson with no class. A colleague still reads who can change it.
- **The server's week:** the fault that passed is now red.
- **Switched off, one built file still differs, by 33 bytes:** the teacher's Curriculum Pacing puts an empty wrapper (a React fragment) round the same words. The screen is the same, and the new sentence is no longer in the file. Every other file is the same.

**Ran:** 1,247 platform tests in 123 files on both together, 0 fail; two planted faults, both red; the builds. **Not run:** the browser journeys again, the whole platform suite, the emulator suites.

### A colleague's lesson is shown as assigned: TAKE WITH ONE CHANGE. A calendar for each district, switched off: TAKE, but only after the "after release" set (`claude/lane-demo-school-administrator` at `2a34de263`)

`A-COLLEAGUES-LESSON-IS-ASSIGNED` (`d79f19a7629a`; `da3e5c8add91` is the same code for after the new district walk) and `PACING-CALENDAR-BY-DISTRICT` (`dcb1f84f3825`). Trees on the lane's base `9c9f13f819e7`: `8179bfcb6150` with the first, `80ec81d16ebe` with both, `1a5a675e64cc` with all six. On `5196b9014a`: `379c72d2c8df` the first alone, `9e2a64deca9d` the second alone. All match. Main has moved to `9c66336b55`: they apply unchanged, `e5abe1d3d45c`, `1c5c025b6bc0` for both, `cbef84ea9d9b` for all six. Ledger 0 on main, lint 0, every hunk read. Both also wait for the lane's full platform run, which was still going.

**The colleague's lesson: the one change.** `questionSaveRefusal` answers "Only a teacher of one of this lesson's classes can change it" to anyone who teaches none of the lesson's classes. For two kinds of person that is false:

- **An administrator.** The rules let them change any lesson, so their refusal was for another reason, and a live repair also writes students' records. That is the case the lane wanted kept in its own words.
- **Any teacher saving a Library lesson.** It has no class, and the rules let any teacher change it.

I ran the function for both and got that sentence. The original error should stay for an administrator and for a lesson with no class. The same words already stand on main for Edit Setup and Dates & Classes, through `lessonSaveRefusal`; I ask for no change there.

The rest is right. By keyboard at 1366 light and 390 dark, a colleague's lesson reads "Open" and names the class, for a teacher with classes and for one with none. The colleague class journey, C1 to C12, exit 0.

**The calendar for each district**

- **It cannot go on main as it stands.** Its own test file does not load there: it needs `setOnlyKnownDistrict`, which came with the "after release" set. On the lane's base it is green. The product code runs on main.
- **`withCalendarSet` is safe.** The call it wraps waits for nothing, so two students' plans cannot mix, and it is put back after a failure. I trapped every look-up during a planned week: the only one outside it is the deliberate question whether to plan at all, which is meant to read the shipped list.
- **Switched off, a student's and the sign-in page's files are the same.** One built file differs, the teacher's Curriculum Pacing, which carries the new sentence unused because it is exported. Not exporting it should bring the file back; optional.
- **Switched on, in my copy:** a district with no calendar reads the owner's sentence, sees no "Module" and no "calendar is active"; the first district reads as today. My Path Journey on the emulator: 54 of 54.
- **One test to add before it is switched on.** Of thirteen planted faults over both patches, one passed: leave `calendarSet` out of the call to `planWeeklySessions` in `loadServerPlannedSessions`, and the server would time another district's week by the first district's dates, with no test red.

**Ran:** all six on `5196b9014a`: 6,641 platform tests in 620 files, 2 red, the test file above and one that is red in this container without these patches; both on the lane's base: 1,298 tests in 121 files, 0 fail; both together add 20 bytes to a student's Home and 27 to a teacher's, inside the budget. **Not run:** the whole platform suite, the other emulator suites, a second district signed in for real.

### Review says it plainly (`claude/lane-demo-school-administrator` at `c63f83cdf`): TAKE

The lane reported its full platform run on all four patches on 29 December (its tree `b00ae3c3b36a`): 25,073 tests, 0 fail, 2 skipped. I did not run it again. The patch is unchanged.

`REVIEW-SAYS-IT-PLAINLY` (`32aad52e748e`), on top of `9ca9a46e6771`. On main `5196b9014a`: tree `5e3c4df70edc` with that one, `2ed105ecd41c` with all four; both match. Ledger 0 from main, lint 0, every hunk read.

**The lane's four questions**

1. **The number is the right one.** 154 lessons made from the repository's files, with none to three faults put in at random places, some with a question marked retired, some with a section without a title: old and new review agree on which may be saved and on every other blocker; the new one names exactly the questions at fault, and the name is the one Create gives. Also right with an empty question, one question standing in two places, a line break in a field name, and a section called "Section 1 Question 1".
2. **The place reaches the AI request and not the screen.** In the browser, 1366 light and 390 dark: the sentence shows, "Repair with AI" opens by keyboard, the copied request holds "question.hints.extra[0]", and the review does not. A field name outside a question appears nowhere.
3. **Swapping one fault for another.** The Repair Center's import refuses it. In the review window the replaced question must have no blocker left, so it holds there. Choosing the Honors items starts only from a lesson with no blocker, so it holds there too.
   **One place does not hold.** Import's check of exam-style questions (`proveImportedCcmrClaims`) does not test on its own whether an item can be stored. With a fault in the written question and another in each item offered, main's way skipped all five items; the new way takes the first. The lesson is blocked either way, with the sentence on that question, so nothing that cannot be stored is saved. It cannot happen with today's items: none of the 1,000 in the bank has such a list. No reason to wait.
4. **None of the five changed tests is weaker.** Four now hold the whole sentence with a question's number, where they held a few words; one of these, the retired question's, holds the right number. The fifth looks for the new words where it looked for the old.

**Ran:** eight planted faults, all red; 2,787 platform tests in 245 files, 0 fail. **Not run:** first load and the builds (the lane reports 0, −1, −1 bytes), the whole platform suite, the emulator suites, the AI's own answer to the new request.

### A lesson that passed review can be saved, recut with plainer words (`claude/lane-demo-school-administrator` at `c95dd0920`): TAKE, in place of `148bcb7eb15d`

`LESSON-SAVES-WITHOUT-EMPTY-FIELDS`, `9ca9a46e6771`. On main `5196b9014a`: tree `a6992a7e5486` alone, `548432fc75af` with the Administration button and the student ID box; both match. Ledger 0, lint 0. I checked the difference from the cut I took before.

**The privacy question: the place that goes to the console shows nothing private. Keep it.**

- It is given only for a fault inside a question, and starts at the word "question". Outside a question there is none, neither on the screen nor in the console.
- 200,000 made-up lessons, with number-like field names outside the questions and a marked text inside them: 100,014 refused, and no place given outside a question, no field name on the screen, no marked text anywhere.
- I searched the website and the shared server code for a question's field that holds a student's ID, name or email, and found none in a lesson's questions.
- One correction to the lane's words, "key names, never values": in the 55 lesson files some field names are the lesson's own text, such as an answer choice. So a place could show a few words of the lesson, to the teacher who is saving it. That is not about a student.
- Nothing in the website replaces or collects the console. The listener for faults hears only uncaught ones, and this one is caught.

**What is refused is the same.** Old and new, side by side on those 200,000: not one difference in what is refused. The name differs in one case only, when a question itself is empty or a list: it now reads "This assignment". Review stops that first.

**The sentence as written out:** "Question 3 (Practice) cannot be saved: part of it is written in a way MathMaster cannot store. Replace that question, then create again." Edit Setup ends "then save again".

**Ran:** six planted faults, all red; 1,488 platform tests, 0 fail, among them the new one that puts all 55 lesson files through; first load with all three patches: sign-in the same, a student's Home 25 bytes more, a teacher's 43, inside the budget. **Not run:** the browser journeys again, the new sentence in a browser, the whole platform suite (the lane reports 25,070 tests, 0 fail, on its base), the emulator suites.

### A student ID box keeps what was typed, recut (`claude/lane-demo-school-administrator` at `30c816ec4`): TAKE, in place of the cut below

`469040f67cf8`. On main `5196b9014a`: tree `f379005914f5` alone, `2eedaf098b67` with the first two; both match. Ledger 0, lint 0. Three files differ from `e833ece274fd`; I read and checked only that difference.

- **The sentence stands directly under the ID box.** Typed by keyboard at 1366 and 820 wide (light) and 390 (dark): the row stays level with the boxes to within a few pixels, the cursor stays in the box, nothing scrolls sideways. On the phone there is a slightly larger gap above the button while the sentence shows.
- **The fault that passed is now red:** with Grade Export's sentence taken away the test fails. So it does with the Create form's sentence away, or the letters dropped again.

**Ran:** 610 platform tests, 0 fail; the administration answers journey, exit 0. **Not run:** the builds and first load again, the whole platform suite (the lane reports 25,069 tests, 0 fail, on its base), the emulator suites.

### A student ID box keeps what was typed (`claude/lane-demo-school-administrator` at `e334ab665`): TAKE

`STUDENT-ID-KEEPS-WHAT-WAS-TYPED` (`e833ece274fd`). On main `5196b9014a`: tree `667cf1f300a1` alone, `7dc95568f281` with the two patches in the next entry; both match. I ran everything on the second. Ledger 0, lint 0, every hunk read. No switch: it changes what an administrator or a teacher sees in three boxes.

**What it does, seen or read**

- **Create student account, typed by keyboard at 1366 wide (light) and 390 wide (dark):** "S-1042" stays as typed, the sentence shows, the button is off. A number of 21 digits is refused, not cut. "1042" and " 1042 " can be sent. The cursor stays in the box and nothing scrolls sideways.
- **Edit district ID:** the lane's browser journey, exit 0.
- **Grade Export, "Save ID":** read only. The same check holds the box, the button and the save.
- **Spaces at the ends are safe:** Create sends them as typed, and the server trims before its own digits check. The other two trim before sending.
- **The server is unchanged** and refuses the same things. No other box drops characters but the sign-in passcode's two.

**Are the three changed tests weaker?** No. Each held "letters are dropped"; each now holds "letters stay and cannot be saved". For the account form that is more than before: the old line only looked for the dropping in the source, the new ones also run the form's check on four bad IDs and hold the button and the submit to it.

**Ten planted faults, nine red.** The one that passed: take away the sentence under Grade Export's box, and no test notices. The button would be off with no reason given. One more line in `studentDistrictIdUiWiring` closes it.

**One thing to look at, not a reason to wait:** on a phone the Create form's sentence stands under the button, four boxes below the ID, where an open keyboard is likely to hide it. A screen reader is told at once. Under its own box, as the lane's page proposed, it would be seen by everyone.

**Ran:** 1,069 platform tests in 93 files, 0 fail; three browser journeys (district ID, the accounts tab, administration answers), exit 0. Four built files differ, all a teacher's or an administrator's; first load no larger (a teacher's Home 35 bytes less).

**Not run:** the whole platform suite (the lane reports 25,069 tests, 0 fail, on its base), the emulator suites, Grade Export's box in a browser.

### A lesson that passed review can be saved, and "Open Administration" only for administrators (`claude/lane-demo-school-administrator` at `16a292306f`): TAKE both

`LESSON-SAVES-WITHOUT-EMPTY-FIELDS` (`148bcb7eb15d`) and `ADMINISTRATION-BUTTON-ONLY-FOR-ADMINISTRATORS` (`6d972fd0b1a9`). On main `f151716d8ab1` the trees match: `e539b9b7fe45` with the first, `476e9b13eb12` with the second, `04d600b5fbd7` with both. Main has moved since: on `5196b9014a` they apply unchanged, to `8e95276b0523`, and that is where I ran the rest. Ledger 0 each way, lint 0; every hunk read. Both wait for the owner's yes: neither has a switch.

**The lesson that could not be saved**

- **The fault first:** the lane's test, put on main without the patch, fails for all four files.
- **Mended for every file, not only those four:** I handed all 55 lesson files, compiled, to Firestore's own browser library. It takes all 55; on main it refused four.
- **Leaving empty fields out of the save is right.** Only `undefined` goes. `null`, zero, an empty text, dates and Firestore's own values stay. An empty place in a list is refused instead, since taking it out would move the rest.
- **A graph question with no family and no line is still refused in review,** in the same words; so is one with only a slope or only an intercept. A slope or an intercept of 0 is kept.
- **Nothing reads the missing line:** I looked for every place in the website and the server that reads a graph question's slope and intercept. The one that needs them is review's own check, which does not hold up a family's question.
- **The message in the open review:** it is announced to a screen reader, keeps its line breaks, scrolls when long, and goes at the next press. Review is the only thing that calls Create, so nothing else meets the new refusal. The words are the same; the place is new for every teacher.

**The button:** an ordinary teacher with no class no longer gets one that does nothing. The other "Open Administration", on a student's Account tab, was already for root administrators only.

**Ran:** nine planted faults, all red; 5,125 platform tests in 478 files, 0 fail; the Honors review journey, with its new twelve-second check, on three devices, exit 0. First load: sign-in 1 byte more, a student's Home 23, a teacher's 60, inside the budget. The built files that differ belong to the teacher's screens, and to nothing a student opens.

**Two small things, not reasons to wait**

- The lane's test holds the four files. Handing it all 55 would meet the next such file in the test.
- Adding questions to a stored lesson and copying a lesson are saved without the clean-up. No question I know of needs it there now that the compiler is mended.

**Not run:** the whole platform suite (the lane reports 25,068 tests, 0 fail, on its base), the emulator suites, a walk against a real database.

### Four lesson files say "Ready to create" and cannot be created: REPRODUCED on main (`f151716d8ab1`)

Asked for by the integrator; the finding is the demo-school administrator lane's (their page `2026-12-29-first-day-in-a-new-district.md`, finding 2).

- **Reproduced:** of the 55 Assignment V5 files in `teacher-import-jsons`, four compile to a question with an empty line (`line: { m: undefined, b: undefined }`): Algebra I, Module 3, Topic 2, Lessons 1 and 4, and the Honors file of each. Each time it is Warm-Up question 2. The review model gives none of the four an error. Firestore's own browser library, handed what Create saves, refuses all four with the lane's message; Lesson 2 and its Honors file, tried beside them, are accepted. I did not repeat the browser walk.
- **Cause, as the lane says:** `authoringIntentV5Core.js:2661`. The question comes from the family `linear.graphFromSlopeIntercept`, whose authors are told not to write the line. The compiler writes the line all the same, with nothing in it, and its last clean-up removes empty values at the top of the question only. The check before the save (`assertFirestoreSafeAssignmentPayload`) looks for a list inside a list and nothing else.
- **On the live site's code:** the last live commit I can find written down is `e281c2f33c48` (22 December). It has the same line, and the same four files fail there. I did not open the live site.
- **Since when:** the compiler has dealt with a family's graph question this way since families came in (`efeb2cdb66`, 1 October). The family exists since `39b0c011b2` (21 October). Lesson 1 has failed since its file was written (`8a42217dbd`, 23 October; on main the same day, `7f554dc946`), its Honors file since `16d237d007` (the same day), Lesson 4 and its Honors file since `5baa95f77c` (3 November).
- **What else can make it:** no other import file does. I compiled 148 student actions with no family and with each of the 73 families: only the graph-a-line question does it, and only this one of the 73 families is for that question. The same question written with no family and no line is stopped by review.
- **The AI ways are open to it.** The authoring guide handed to an AI lists this family and says not to write its line. A pasted, uploaded or built-in AI lesson goes through the same intake and the same compiler. Any lesson that uses this family for a question therefore fails at Create in the same way.

**What the patch should hold:** no `line` at all when none was written; the check before the save refusing any empty value, by question, so the next one is met in review; a test that hands every import file to that check.

**Not checked:** a real AI build (none was called), the notice that leaves by itself.

### Demo district patch 07, cut again with the sentence mended (`claude/lane-demo-district-rehearsal` at `2aebf9d34`): TAKE

On the folder: `5ae0cee07e75`, tree `fb8d1ba5df23`. Alone on `54ecf00dcb`: `4d7583e2f5bc`, tree `88be67952b38`. These two replace the cuts below.

Against the cuts I read, each differs in the one sentence and one test line, and nothing else. The sentence is now true. With its exception taken out the test goes red. Ledger 0 and lint 0 on both; the export, purge, completeness and new tests pass, 56 and 57, 0 fail. The rest of the verdict below stands; I did not run its other checks again.

### Demo district patch 07, a mistyped student ID no longer holds up the emptying (`claude/lane-demo-district-rehearsal` at `9017981e7`): TAKE WITH ONE CHANGE

`07-a-mistyped-id-does-not-hold-up-the-emptying` (`61c878ec4485`), on `4e2e566c76` and 01 to 06 (`701c998225a1`), to tree `23de0072fd9f`. Checksum and trees match; ledger 0, lint 0; every hunk read. Operator scripts and one test; no file of the website or the server.

**The change: one sentence in the export is no longer true.** `ownershipNote` in `districtExport.mjs` still says "Only records whose "district" field names this district are taken. A record with no "district" field is counted and left out." With 07, a sign-in counter with no label that names one of the district's own people is taken, and then deleted. The sentence is printed for the operator and stands in the manifest that is handed back to the district. It needs that exception, and a test line that holds it.

**The two places the lane asked about**

1. **Taking and deleting a counter that names the district's own student: right.** Deleting one student already deletes that student's counter, whatever its label (`accountsFunctions.js`, the step `identityRecords`). The purge deletes by the export's list, with each record's time, so one cut off and resumed loses none of them.
2. **The test for a new unlabelled kind:** a new prefix goes red. I also added a writer that uses none of the three patterns, in `functions/lib/auth.js`: this test misses it, but an older one catches it ("in a wired file every create and set goes through the stamp"), for `authThrottle` and for `presence`.

**Two edges, not reasons to wait**

- The one the lane names: a counter that changes in the moment between the purge's check and its delete stays. That purge says it is not complete and lists it for the operator; the next certificate would say nothing is left. A line in the operator's steps, to delete a listed counter by hand, would close it.
- A roster ID in small letters with no sign-in alias is not recognised, since the counter's ID is in capitals: its counter is left. Every student added today gets an alias, so only an old roster entry could meet it.

**Ran:** ten planted faults (nine in the scripts, one new prefix on the server), each red; 2,926 platform tests in 281 files, the ones that read folders among them, 1 fail (the lesson draft test, which needs a package this container does not have and fails here on main too); emulator tests `district-export-purge` 6 of 6 and `two-district-rehearsal` 28 of 28. On `54ecf00dcb`, 01 to 07 go on with `--3way`, only the ledger record of `AuthProvider.jsx` clashing, as the lane says; the export, purge, completeness and new tests pass there, 40 of 40.

**The same patch alone on `54ecf00dcb`** (`07-alone-on-the-after-release-set`, `440e5cdba186`, tree `734315de7ecf`): every added and removed line is the same, so the same verdict and the same one sentence to change. Ledger 0, lint 0, 40 of 40 of the export, purge, completeness and new tests. The lane reports its whole platform suite there: 24,933 tests, 0 fail; I did not run it.

**Not run:** the whole platform suite, the demo's browser journey, the lane's thirteen-step rehearsal.

### New skills at course level (Q634), and `EV-2` with the owner's sentence (`claude/lane-demo-school-administrator` at `e5ca42582`): TAKE both

**1. `NEW-SKILLS-AT-COURSE-LEVEL-ON-NEXT-MAIN`** (`b1a3ef18f71b`), on `54ecf00dcb` with the My Math Path pair (`ce78330ca70a`), to tree `c53c5e84909f`. Matches; ledger 0, lint 0; every hunk read. No switch: it has the same date as the pair, so release by Saturday 9 January 2027 or move the date first.

- **What moves, in my 6,000 made-up weeks:** 7,583 current-learning sessions, and the ones a student can swap in, go from difficulty 4 to 3. Their reason and their place's key follow. No session changes its skill, its purpose, its depth or its number; no retention check, exam session or Challenge moves.
- **The changed tests are stricter.** The first whole-week comparison used to take whatever difficulty a review had; now it must be 3, for that reason. I planted nine faults: six turned a test red.
- **The three that did not cannot change a week today:** a bridge is never above 3 already; the other two (exam sessions capped too; easier sessions raised to 3) left all 6,000 weeks as they were.
- **One test line proves less than it says:** "Easier than course level already: not raised" uses a student the rule never reaches. Not a reason to wait.
- **Built files:** two chunks differ; a student's Home 18 bytes fewer, a teacher's 24 fewer, sign-in 2 more.
- **Ran:** 5,620 platform tests in 510 files, the ones that read folders among them, 1 fail: the lesson draft test, which needs a package this container does not have and fails here on main too. The My Math Path emulator journey, exit 0.

**2. `EV-2`** (`5b240b4e9a39`), for the fourth set. Against the cut I took, only the one sentence differs, in its file, its test, its note and its ledger key. The patches after it apply in the lane's order with the trees it states, to `ba39faf17684`; ledger 0, lint 0, and the related tests pass.

**Not run:** the whole platform suite (the lane's is going). I have the owner's yes on Q634 and Q628 from the lane's page only.

### The levels fill in, cut a third time (`claude/lane-demo-school-administrator` at `96ec89f4e`): TAKE

`LEVELS-FILL-IN` (`371d44f4b91b`, tree `1a50fbb415dd`) and `REVIEW-NEVER-REPEATS-A-SKILL-TEST` (`e00dd2c10143`, tree `535e42c304af`), on the fourth set as before. Trees match; ledger 0 after each; lint 0. **This replaces my TAKE below, on `0ab5e16d8589`: do not use that cut.**

**What I missed.** That cut turned `profileContract.test.mjs` red, and I had not run that file. It reads whole folders and names no single source file, so my way of choosing tests passed over it. The lane's full run found it. From now on I also run every test that reads a folder.

- **The fix:** the sentence "This student's lessons could not be counted." now travels with the counts, and `instructionalGroups.js` is back to what EV-2 has. Nothing else in the code differs from the cut I read. `profileContract.test.mjs` is red on the old cut and green on this one.
- **The new test is a real one:** it asks for the group's reason. It goes red with the sentence taken out in either of the two places the reason needs it.
- **One small gap, not a reason to wait:** the Learning Profile and the badge read the same sentence from `NOT_COUNTED.whatALevelNeeds`. With that line taken out no test goes red, and the Learning Profile would say "Not enough is counted yet." It was so in the last cut too. One line in the same test would hold it.
- **Switch off:** the built files are the same as before the patch, and no first load changes.
- **Ran:** 4,535 platform tests in 437 files, 1 fail: the lesson draft test, which needs a package this container does not have and fails here on main too.

**Not run again:** the browser and speed checks of the last cut, since only where one sentence is read has changed.

### Four small administrator patches on next main (`claude/lane-demo-school-administrator`, `administrator-small-patches/on-next-main/`): TAKE all four

On `54ecf00dcb` with the two My Math Path patches (tree `ce78330ca70a`): `CLASSES-BEFORE-REPAIRS-2` (`167c16fa13a8`), `MAINTENANCE-BOX` (`adc04cf22c7a`), `DELETE-BEHIND-MORE` (`733b29fec926`), `COVERAGE-TABLE-PLAIN-WORDS` (`0316ec7467ff`). Every tree matches, ending at `56bc367aa616`. Ledger 0 after each, lint 0.

- **Every added and removed line is the same as in the cuts I took,** outside the ledger records, but for one test.
- **That test is no weaker.** `accountFormsKeepTyping.test.mjs` now opens a row's "More…" before "Permanently delete", and also holds that only that row offers it. I put back the fault #1020 mended (the window closes when the list has reloaded), and separately left the window open after the deletion: each turns it red, before the change and after it. A "More…" button that opens no row, or has no name, turns it red too.
- **Built files:** only Administration's and the coverage audit's screens differ, with the list of files and one they share. No first load grows.
- **Ran:** 518 platform tests in 57 files, 0 fail; the browser journeys `adminAnswerInSight`, `privateControls` (438 checks) and `accountsTabNamed`, at the widths they use, exit 0.

**Not run:** the whole platform suite, the emulator suites.

### The course-level rule in My Math Path, without the fourth set (`claude/lane-demo-school-administrator` at `a1daa389c`): TAKE

Two patches on next main `26c1c1a7f` joined with #1022 (`da4814e99`); that tree is `1e62e69579bf`, as stated. Checksums and trees match: `PATH-PURPOSE-ON-ITS-OWN-ON-NEXT-MAIN` (`e5ac6aa1784a`, tree `998d3ddf5852`) and `COURSE-LEVEL-IN-MY-MATH-PATH-ON-NEXT-MAIN` (`900bed5e0f3f`, tree `065a928c913c`). Ledger 0 and lint 0 after each. Every hunk of the first read; the second compared with the patches I took.

- **Release by Saturday 9 January 2027,** or move `COURSE_LEVEL_WEEKS_FROM` to a later Sunday first. There is no switch.
- **The words "course level, until that work holds"** show on a teacher's Learning Profile as soon as this is live. They wait for the owner's yes (Q632).

**Patch 1: the three constants moved word for word,** and `recommendationV2.js` still hands them on. The server's copy of the planner takes the new file with it: I ran the script that makes the copy.

**The two first-load tests are no weaker.** The three files left the list of what Home reaches because Home no longer reaches them, and are now on the list of what must stay out. I planted four ways back in (two imports of the old file, one of each file under it); each turned a test red.

**Patch 2: the same rule.** The planner, the release check and the build check change by the same lines as in the patches I took. The three tests left out are about teacher screens that are not on that main.

- **6,000 made-up weeks, planned on both trees:** the same but for one label in 161 of them, "Establishing Baseline" where the fourth set says "Not enough work yet". That is the base's difference, not this patch's.
- **Against the same tree without the rule:** seven Challenges became review, and 2,519 sessions are asked at difficulty 3 where it was 4. No other session changed its skill or its kind.

**First load, both patches:** a student's Home 5,225 bytes fewer, a teacher's 206 more; inside the budget. **Ran:** 2,916 platform tests in 271 files, 0 fail, 0 skipped; the My Math Path emulator journey, exit 0.

**Not run:** the whole platform suite (the lane has it next).

### The levels fill in, cut again (`claude/lane-demo-school-administrator` at `03f984daf`): TAKE

`LEVELS-FILL-IN` (checksum `0ab5e16d8589`) and the new `REVIEW-NEVER-REPEATS-A-SKILL-TEST` (`d48a0dfb4ee1`), last on the fourth set: trees `c92780f6e78f` and `439a15e1a474`, as stated. Ledger 0, lint 0. The other one-level patches are byte for byte those I took. Every hunk that differs read.

- **Point 1 is closed.** The same browser run as before, now with changed answers: production build, 240 students, the processor slowed six times and at full speed, three writes each on Students, Analytics (twice) and Weekly Path. "Counting" was never said after an answer. A student's last level stands until the new one is counted.
- **Point 2 is closed, by the tests.** A record that cannot be counted reads "Could not be counted", and everyone after it is counted. I tried to see it in the browser too, but the record I spoiled could still be counted, so I have not seen those words on a screen.
- **Point 3 is closed:** the fault I planted now turns a test red.
- **The changed `EV-2` test is no weaker.** It still fails when students are read before a screen asks for them: I planted that.
- **Off:** no built file differs from the last cut's (781 compared). **Ran:** 383 platform tests in 33 files, 0 fail. **Faults:** seven planted, six caught. Not caught: a failed count no longer looked up at once when a screen draws.

**Before the level switch goes on:** the words "Could not be counted" are new and are the owner's to approve, with "Counting…".

**Not run:** the whole platform suite (the lane is running it), the emulator suites.

### The administrator lane's recut (`claude/lane-demo-school-administrator` at `324b346d9`): TAKE, two fixes before the level switch goes on

**The first set, on main `7205e19b49f0`: TAKE.** `TEACHER-RECORDS-READ-ONCE` and `WEEKLY-PLANNER-FROM-TEACHER-KIT-ON-MAIN` apply; tree `67a82589dded`, ledger 0, lint 0. Against the tree I audited this morning only a new test file and a note differ, so that verdict stands. Four faults planted in the planner patch, four caught.

**The rest, on the fourth set** (tree `88e52fb3442d`): all thirteen patches apply in the page's order, every tree matches, ending at `1a41ea93fbbb`. Ledger 0, lint 0. Every hunk that is new since the last cut read, but for the five small patches, which I applied and did not read again.

| Patch | Verdict |
| --- | --- |
| `EV-2`, `ABOVE-LEVEL-NEEDS-COURSE-LEVEL` | TAKE |
| `ABOVE-LEVEL-IN-MY-MATH-PATH` (Q613), `REVIEW-AT-COURSE-LEVEL` (Q619) | TAKE. The first week, 10 January 2027, must still be ahead on the day of release |
| `LEVELS-FILL-IN` | TAKE while the level switch is off; points 1 and 2 before it goes on |

**My earlier points are closed.** Of 3,852 made-up weeks the rule reaches, none loses a retention check (200 did); only Challenges became review, and every week has as many sessions. The Learning Profile tab passes the class's first day. Moving from Home to Students or Analytics no longer stops the page: longest stop 80 ms, where it was about a second.

**1. On a slow computer, every student's answer sends the screen back to "Counting".** Production build, 240 students, the processor slowed six times, three tries on each screen, every time: 42 students on Students went back to "Counting…"; the whole of Analytics was taken away for "Counting this work: 198 of 240 students so far" and put back after 0.2 to 1 second, so anything open or scrolled to there would be lost. At full speed it did not happen. The cause: after each answer every student arrives as a new object, and only as many as fit in one slice are compared at once. A student who has a count should keep showing it until the new one is ready.

**2. One record that cannot be counted stops the counting for everyone after it.** If a student's count throws, `inSlices` neither goes on nor tells anyone. With ten waiting and the fifth failing, four were counted and six waited for good, so the screens would say "Counting…" without end. Tried on `inSlices` alone, not in the browser.

**3. One fault no test catches:** letting the review that replaces a Challenge repeat a skill already in the week.

**Off:** `LEVELS-FILL-IN` changes no built file (781 compared). With every patch, a student's Home is 1,272 bytes fewer and a teacher's 1,193 more; inside the budget.

**Ran:** 3,157 platform tests in 305 files, 0 fail, 0 skipped. Twelve more faults planted, eleven caught. Counting only the lessons a student has answers in gives the same as counting with every lesson: 29 made-up students, 0 differ, though none of them had enough work for a level.

**Not run:** the whole platform suite, the emulator suites, the lane's school of 165 students with up to 60 lessons, the new words at 390 wide or in dark.

### Demo district patches 6 to 11, recut on R2's final commit (`claude/lane-demo-district-rehearsal` at `1eafd117a`): TAKE

The differences only, on R2 `4e2e566c76` (tree `f599d35b223c`). All six checksums match the README, and the tree afterwards is `701c998225a1`, as stated.

- **No line of code, of a test or of a ledger row differs from what I accepted.** I compared each patch with the one I audited, leaving out only line positions and surrounding context. The fifth and sixth are the same files, byte for byte.
- **Off:** 781 built files compared with R2's, 0 real differences. Ledger 0 after each of the six.
- **With the after-release set `30a30e5c89` merged on top:** one clash, in `teachingSettingsStore.test.mjs`. The lane's settling is right: it keeps R2's sign-ins with their district and the after-release set's second name, `writeLessonRules`, and loses no check from either side. Settled that way I get the same tree, `03773a7f516a`; lint 0, ledger 0.
- **Ran:** 4,836 platform tests on the six patches and 4,866 with the after-release set, 0 fail, 0 skipped.

**Not run:** the whole platform suite (the lane is running it), and the demo's browser journey on these trees: it needs files that are only on the lane's branch.

### The teacher's records read once, with the planner from the teacher kit, alone on main (`claude/lane-demo-school-administrator` at `e69e6ac5d`): TAKE, after one small recut

Asked for by name. On main `7205e19b49f0`: `TEACHER-RECORDS-READ-ONCE` applies. `WEEKLY-PLANNER-FROM-TEACHER-KIT` stops on one file, the ledger's record of `teacherKit.js`: its patch carries a row that belongs to another patch of the fourth set (To review's own retests). With that row left out and the planner's own row kept, the tree is `bd73887123cb`, ledger 0, lint 0. No code is in question.

**Does a teacher's screen ever show an old record? I found no case.** I ran the page's own roster code with the real Firestore library and the app's own kind of cache, shared between tabs, against the Firestore emulator. After every reading I compared what it handed the screens with the whole snapshot read afresh, as today's code does. After each reconnection, and at intervals, I also compared it with what the server held.

- **Tried, in random order, from a second client and from the page itself:** answers, a changed class, a student moved to another teacher and back, removed and added again, fields deleted, six records at once, server times, writes the server refuses, the network lost and back, tabs opened and closed (the first one too), leaving the screens and returning. Both as an administrator (every record) and as a teacher (their own).
- **Three runs of 170 steps for each of the two:** 970 readings compared, 0 differ; 175 comparisons with the server, 0 differ. 160 of the readings came from the cache and 400 held writes not yet confirmed.
- **The check can fail:** with a fault planted (a change not yet confirmed is skipped), a run of 40 steps found 18 wrong readings and 3 screens left on old records.
- **While the network is lost, a teacher sees the last records that arrived, as today.**

**On the screens:** 13 teacher screens, with one student's scores changed and one student's class changed on each: the same words as main's.

**Built files:** a student's Home 1,729 bytes fewer, a teacher's 411 more; inside the budget. **Ran:** 309 platform tests in 35 files, 0 fail.

**Not run:** the whole platform suite, the real rules (mine let everything through but one marked write), detail records stored apart from the grades record (that code is unchanged), a real school's Wi-Fi.

### One level on every screen, cut again (`claude/lane-demo-school-administrator` at `3c18623a6`): four TAKE, the My Math Path rule CHANGES

Seven patches on the fourth set (tree `88e52fb3442d`). All seven trees match the page, ending at `8b657feb10e0`. `EV-1` and `EV-1-VITE` are the ones audited before. Ledger 0 after each patch from `EV-1` on and after the first; lint 0. Every hunk that is new since the last cut read.

| Patch | Verdict |
| --- | --- |
| `TEACHER-RECORDS-READ-ONCE` (no switch) | TAKE |
| `EV-2`, `ABOVE-LEVEL-NEEDS-COURSE-LEVEL` | TAKE while the switch is off; point 2 before it goes on |
| `ABOVE-LEVEL-IN-MY-MATH-PATH` | CHANGES: point 1 |
| `WEEKLY-PLANNER-FROM-TEACHER-KIT` | TAKE |

**1. My Math Path: the points on `b58f63789` are still open.** A Standard week of three sessions still loses its only retention check in 200 of the 603 made-up weeks the rule changes, and `StudentsRoster.jsx` still does not pass `weekStartsOn`.

**2. With the switch on, everyone is counted more often than "once each time the page is loaded".** Counts are kept for one list of lessons, and the app makes a new list when a teacher moves between a one-class and an all-classes screen. Production build of the made-up school, 240 students:

| Opened, in order | Students counted | Page blocked, ms (longest stop) |
| --- | --- | --- |
| Students, first | 240, then 240 again | 1,284 (1,040) |
| Analytics, first | 240 | 1,071 (964) |
| Home, then Students | 240, then 240 again | 1,022 (838) |
| Home, then Analytics | 240 | 940 (864) |

The lane's four seconds, for 165 students of up to 60 lessons, would come back in the same way. I did not measure that school.

**The records patch**
- **Nothing changes a shared record.** With every record locked, I opened 13 screens and changed one student's scores on each. No error, and every screen's words were the same as without the patch.
- **Blocked after one student's record is written,** ms, three tries, switch off, before and after: Weekly Path 489, 481, 465 and 242, 267, 271; Grades 620, 573, 674 and 422, 349, 421; Parent Contacts 387, 442, 335 and 104, 194, 114; Students 459, 358, 352 and 196, 100, 98; Analytics 349, 344, 335 and 104, 118, 152.
- **With the switch on,** one answer counts one student (production build), and the times are like those with it off.
- **Built files:** only `App` and the list of files differ. A student's Home +30 bytes, a teacher's +26 (the lane measured 42). With all seven, a student's Home is 1,720 fewer and a teacher's 648 more; inside the budget.

**The level patches, off:** against the records patch alone, only `ToReview` and two lists of files differ, as the lane says.

**Ran:** 2,251 platform tests in 223 files, 0 fail. **Faults:** 11 planted, 9 caught. Not caught: keeping a count without its course, and taking the date check's call out of `release-firebase.mjs`.

**Not run:** the whole platform suite, the emulator suites, the release script itself, the new words at 390 wide or in dark.

### Demo district patch 11, the second student keeps the page (`claude/lane-demo-district-rehearsal` at `17ef13b42`): TAKE

On main `7205e19b49f0` with 6 to 10: checksum `6b1c27f14ead` and tree `9c5a32029131`, as stated. Ledger 0, lint 0. One line and its test.

- **In the browser, with the line and without it:** a second demo student who signs in during the first one's wait stays in; without it they get "MathMaster could not load your account". A student who signs out during the wait stays on the sign-in screen; without it they get the same error page. The lane had not tried the second case.
- **Off:** 779 built files compared with main's, 0 real differences.
- **Ran:** 268 platform tests in 26 files, 0 fail; taking the line out turns the test red; patches 3 to 11 on R2 `2cac729c3`, no conflict.
- **Not touched:** the same gap in a teacher's sign-in, on main today.

**Not run:** the whole platform suite.

### Demo district patch 10, a limit on the student's wait (`claude/lane-demo-district-rehearsal` at `4c206ec90`): TAKE while off, one line before the switch goes on

On main `7205e19b49f0` with 6 to 9: checksum `fb6319ff4061` and tree `749fabca3721`, as stated. Ledger 0, lint 0. Every hunk read.

- **The fault: a second student signs in on the same page during the first one's wait.** Two demo students, the first's answer 4 seconds late, the second in after 1 second. The second student's screen opened, then the first's answer arrived and put the first student's session back over it: "MathMaster could not load your account". With a second student of the current district, the page loaded again under them instead. A teacher's sign-in has the same gap on main; this wait gives it to students, for up to 5 seconds.
- **The fix I tried:** in `AuthProvider.jsx`, after the wait and before `const before`, `if (resolvingRef.current !== firebaseUser.uid) return;`. In the same browser run the second student stayed in, and the sign-in tests pass. By reading, it also covers a student who signs out during the wait.
- **It does not loop.** One page, signing in and out through the form, watched 20 seconds each: no answer, 0 page loads; then an answer, 1; again, 0; too late, 1; too late again, 0; then a student of the current district, 1, with nothing asked.
- **Off:** 779 built files compared with main's, 0 real differences. **On, patches 6 to 10 together:** sign-in +299 bytes, student Home +870, teacher Home +1,029, inside the budget.
- **Ran:** 268 platform tests in 26 files, 0 fail; patches 3 to 10 on R2 `2cac729c3`, no conflict. **Faults:** 4 planted, 4 caught.

**Not run:** the whole platform suite; the lane's own journey unchanged (I ran mine in its place).

### Demo district patch 9, my points on 7 and 8 (`claude/lane-demo-district-rehearsal` at `0881e0e58`): TAKE

On main `7205e19b49f0` with 6, 7 and 8: checksum `d6db132b3ee0` and tree `3daf847ec284`, as stated. Ledger 0, lint 0. Every hunk read.

- The three sentences are fixed, and both faults that stayed green are now caught (a student of an unknown district, the reworded Recovery sentence). Two more faults planted in the new places, both caught.
- **Off:** 779 built files compared with main's, 0 real differences.
- **Ran:** 372 platform tests in 17 files, 0 fail; patches 3 to 9 on R2 `2cac729c3`, no conflict, the two changed test files pass.
- **Still open before the switch goes on:** a student of another district waits at sign-in with no time limit (gap 18 on the lane's page).

**Not run:** the whole platform suite; the browser journey again (only words changed since patch 8).

### Demo district patch 8, a teacher's sentences (`claude/lane-demo-district-rehearsal` at `2d0e479c8`): TAKE, three sentences missed

On main `7205e19b49f0` with 6 and 7: checksum `3579be1518d8` and tree `c0808a5c490d`, as stated. Ledger 0, lint 0.

- **Off:** 779 built files compared with main's, 0 real differences. **On, patches 6 to 8 together:** sign-in +111 bytes, student Home +681, teacher Home +845, inside the budget.
- **The lesson box** (`NotesOnlyBox`, `children.slice(2)`): I rendered it 16 ways (switch, district, notes needed, notes PDF on or off). For the current district it reads the same as the plain box every time. Without Google Classroom only the first two pieces are replaced; the notes line, the warning and the message stay. React reported nothing.
- **Missed, each for a district without the tool:**
  1. `StudentPersistenceRecoveryPanel.jsx:466`: "Only the safety hold on the final Google Classroom passback is released".
  2. `CaseGradebookTab.jsx:39`: "Read as: MathMaster TEAMS upload file", for a file of two columns and no header.
  3. `sisGradebookImport.js:362`: "This is a MathMaster grade export (a TEAMS upload file)", for the same file.
- **Ran:** 2,197 platform tests in 203 files, 0 fail; the demo district's browser journey on the lane's branch, 47 checks, exit 0; patches 3 to 8 on R2 `2cac729c3`, no conflict, 34 tests, 0 fail.
- **Faults:** 6 planted, 5 caught. Not caught: `teacherRecoveryAudit.js` swaps words inside a finished sentence with `.replace(...)`. If that sentence is reworded, the swap stops and Classroom is named again, with every test green.

**Not run:** the whole platform suite (the lane's run is its own).

### The course-level rule in My Math Path, and the planner from the teacher kit (`claude/lane-demo-school-administrator` at `b58f63789`): rule CHANGES, planner TAKE

`ABOVE-LEVEL-IN-MY-MATH-PATH` (`d87db524deca`) and `WEEKLY-PLANNER-FROM-TEACHER-KIT` (`d36a689441d2`), after `ABOVE-LEVEL-NEEDS-COURSE-LEVEL`: trees `159d06794e1c` and `4575b3127eef`, and `a32d11456b09` after all nine, as stated. Ledger 0, lint 0. The rule has no switch: it is live once released.

**Two changes to the rule**

1. **A three-session week in a standard class loses its only retention check.** Such a week never asks for a Challenge, so there is none to replace. The rule still plans it as "Below Level", whose three sessions are current, current, foundation bridge. In 603 made-up three-session weeks the rule moved, 200 lost their only check: 175 got a bridge instead, 25 a review. It repeats each week while the student stays there. Students already "Below Level" get this mix today. Either leave three-session standard weeks as they are (tried: 0 lose the check, 340 tests pass, and the 175 get no bridge), or put it to the owner.
2. **The Learning Profile tab can use the other rule for a day or more.** `StudentsRoster.jsx` calls the planner without the class's first day, so it assumes Monday. Class week from Sunday: on 10 January the student is on the new rule and the tab on the old. From Wednesday: on 11 and 12 January the reverse. Pass `weekStartsOn` there.

**What was asked**

| Question | Answer |
| --- | --- |
| A week begun before the date | Planned the old way, opened or not, for every first day of the week |
| A stored week | Stays: the server returns it before any check (read, not run) |
| A Challenge already given | Stays, as part of the stored week |
| Student's page and teacher's view | The Weekly Path table and the read-only Path show the stored week. The student panel and the Learning Profile tab plan it again and never read the stored one, as on main |
| Only just began | Not moved: no level yet (178 of 6,000) |
| Honors, failing | No Challenge and no exam-transfer slot, as Honors "Below Level" today. Fewer than four answers: keeps both |
| Foundation gaps | Can now get a foundation bridge; never more than half the week |
| Number of sessions | Same in all 3,852 weeks the rule moved |
| Challenge left for a student failing course level | 0 |

The rule moves more than the Challenge: most of the weeks it changed had none, because Challenges are rare in my made-up students.

**The planner.** Teacher, planner 12 seconds late: "Loading your MathMaster workspace…", then the screen. Not arriving: the "MathMaster was just updated" page with its button. Student at 1366: Home does not ask for it; My Math Path shows the same loading line, then the week, or the same page. Nothing drew empty or wrong. Weekly Path table and one student panel read the same before and after. First load: student Home 1,766 bytes less, teacher Home 603 more, inside the budget. It also applies without the rule.

**Ran:** 1,435 platform tests in 139 files, 0 fail; five My Math Path browser jobs, exit 0, and the landmarks check passed at both widths. **Faults:** 10 planted, 6 caught. Not caught: the explainer's level; the guard and the dependency on the kit in `useTeacherLearningPaths.js`; the planner imported again by a teacher hook, which would undo the saving.

**Not run:** the whole platform suite; late or missing planner on My Math Path at 390 (my script did not open the More menu); the freeze on an emulator.

**On release:** the date, 10 January 2027, must still be ahead.

### Demo district patches 6 and 7 (`claude/lane-demo-district-rehearsal`): both TAKE

On main `7205e19b49f0`: checksums `bbd0090cc461` and `2bf2fb147723`, trees `12d6cf4a2fe8` and `bc02eb0f62b9`, as stated. Ledger 0, lint 0.

- **The reload cannot loop.** It needs a list already kept on this page, and a fresh page has none; the check runs when an account signs in, not when its token is renewed. Tried in the browser, one tab: the demo's teacher, the current district's teacher over them, the demo's again, and the same once more. Page loads after each: 0, 2, 1, 0, then still, each with its own menu. The code can ask for one load a switch; I did not trace the second.
- **No teacher module starts before the list is there.** `App.jsx`'s 461 files, fetched behind the sign-in screen, hold none of the three modules that keep it; the teacher's screens are fetched after the session is ready.
- **Off:** 779 built files compared with main's, 0 real differences. **On:** sign-in +110 bytes, student Home +698, teacher Home +756, inside the budget.
- **The server half has no switch.** A teacher or student of the current district is answered as before; a district nobody knows is refused, as on main.
- **Ran:** 2,123 platform tests in the files on districts, rewards, the gradebook, sign-in and switches, 0 fail, testsAffected with full history among them; the demo district's browser journey on the lane's branch, exit 0; patches 3 to 7 on the R2 join `2cac729c3`, no conflict.
- **Faults:** 7 planted, 6 caught. Not caught: a student whose district is unknown losing the `.catch` in `resolveSignedInRole`. Worth one test, not a reason to wait.
- **Good to know, before the switch is on:** a student of another district waits for one more answer at sign-in, with no time limit; if it fails they read the current district's words.

**Not run:** the whole platform suite (the lane's run is its own), other browser jobs, Safari.

### One level on every screen, the "Above Level" rule and the small patches (`claude/lane-demo-school-administrator` at `00e0d1a1c`): seven TAKE, EV-2 and the rule CHANGES before the switch is turned on

Base: the fourth set, tree `88e52fb3442d`. All nine checksums and all nine trees are as stated, to `593c515d0d1b`. Ledger exits 0, lint 0.

| Patch | Verdict |
| --- | --- |
| EV-1, EV-1-VITE | TAKE |
| EV-2 | **CHANGES** 1 and 2 below. Safe to merge as it is while `LESSON_WORK_ON_TEACHER_SCREENS` is off |
| ABOVE-LEVEL-NEEDS-COURSE-LEVEL | **CHANGES** 3 and 4 below. The same: safe while off |
| CLASSES-BEFORE-REPAIRS-2, MAINTENANCE-BOX, DELETE-BEHIND-MORE, COVERAGE-TABLE-PLAIN-WORDS, ON-TRACK-NOTHING-DONE-5-AFTER-EV | TAKE |

**Changes, worst first**

1. **With the switch on, each student's answer makes the teacher's page stand still longer.** Every grades snapshot builds every student again as a new object, and the counted levels are remembered by object, so all students are counted again for one answer. Demo school (240 students), time the page is blocked after one student's record is written, three tries, off then on: Weekly Path 421 to 708 ms, then 1219 to 1504; Grades 598 to 892, then 1374 to 1706; Parent Contacts, which shows no level, 335 to 387, then 1072 to 1176. In node, 165 students with 60 lessons of 15 questions: 3.2 s for one count (20 lessons: 1.1 s). Fix: keep the student object of a record that did not change (`docChanges()`), or remember by the record's content; count only on tabs that show a level; count the class on the screen, not the whole school.
2. **"To review" in the new teacher view still reads the uncounted levels.** It is on the Action Center's tab, which loads full records. One class of 22: Weekly Path and Analytics say 8 are below level; To review says "No repeated academic pattern is large enough for a suggested group." The note and a comment in `lessonWorkOneLevel.test.mjs` say no such screen is left. Fix, tried here, after which it says "Course-access support, 8 students": hand To review `counted.learning`, and make its academic findings there with `academicFindingsFor` from those profiles. A test that reads `toReview`.
3. **"Below Level" can stand beside "My Math Path: Enrichment / CCMR"** in the student panel. Not in the demo, whose lessons are all in today's format. In my data, 72 of 600, all with older-format lessons, which the Path does count; 12 the other way round ("Scaffold / repair" beside On Level). Each line is true; together they read as a contradiction. Fix: say on that line that My Math Path does not count these lessons. The words are the owner's.
4. **Two sentences the rule makes untrue or unexplained.** (a) "On Level" from fewer than four course-level answers is grouped with "Grade-level work is holding. Nothing specific is in the way.": say there are too few course-level answers. (b) "Below Level" beside "Working difficulty: Band 4, the hardest questions they get right most of the time" (96 of 600 with band 3 or more; before the rule this could not happen without a foundation gap): give both counts, hard and course-level.
5. Small: a test that Analytics hands its groups the counted profiles. With that broken the 50 tests stay green.

**What I ran**

- **Off:** built files the same as the fourth set's after EV-1, EV-1-VITE, EV-2 and the rule (781 compared, 0 real differences).
- **On, first load:** student Home +34 bytes compressed on the end tree (+43 without the small patches): file names in a prefetch list and one export; no student file names the reader. Teacher Home +238 (+280). Both inside the budget. My gzip gives totals a few KB from the lane's.
- **On, levels, my own data:** 600 students (older-format lessons, today's, both, modified questions, a student listed in two classes, one lesson only, excused work and a pass, nothing done). Students, the workspace's levels, Demand & Complexity, CCMR's course mastery and the panel: **0 differ**. With EV-1 alone 255 would. Panel opened from Home with the answers' detail stored apart: 9 of the 75 with modified questions differ, which is the lane's admitted exception. The students and lessons handed in are not changed.
- **Reads:** Weekly Path, Grades, Analytics, Students in turn: 134 calls to the database off, 134 on. Three small code files more.
- **Grades, weeks, questions:** `functions/` and `masteryEngine.js` untouched; plans, worksheets and the Path keep App's own profiles. No calculator, held grade or secure test is touched.
- **Full platform suite on the end tree, in four parts:** 24,981 tests, 24,973 pass, 2 skipped, 6 fail, all six for a package this container lacks (red on main here too).
- **Browser, end tree:** adminAnswerInSight, weeklyPathUnknown, privateControls (438 checks), lessonWorkProfile, dark mode (200 surfaces), accessibility (students, gradebook, weekly path, analytics, administration; 2 sizes): all exit 0.
- **Maintenance box** by keyboard at 1366 light and 390 dark: closed on opening, attention said outside it, nothing inside reachable while closed, Space opens, Enter closes, no sideways scroll.
- **Faults planted:** 12, 11 caught (the twelfth is point 5).
- **My earlier points:** closed. Patch 10 counts questions, says the true rule, has its test and its note; patch 2 and the records name the owner's yes; the guide's untrue sentence, the names and the private matters are gone.

**Not run:** other browser jobs, Safari, a real Chromebook, the emulators (no rule or function changes).

### Demo patch 2 on the R2 join (`claude/lane-district-r2-join` at `7aaf620ee9d1`, tree `5575355f0954`): TAKE

- **It is the patch I took.** Every line added or removed in `functions/` is the same as in patch 2 (`358a0fb1842a`). The join adds one paragraph to the note, one test, and two ledger boxes.
- **Added test (an administrator, and a student in no class or with no label):** right, and it can fail. Refusing unlabelled records, never refusing, or not reading `studentId` each turn the related tests red.
- **`studentDeletion`:** every check that was there is still there. New: the other district's administrator is refused with the exact words and nothing changed, then the student's own district's administrator deletes them. One combination is no longer tried, a deletion where the request and the student are in different districts, because the server now refuses it.
- **`liveChallengeDistricts`:** stricter. The refusal is now asserted, and "nothing recorded" and the control still are. The callable's own inner check is now behind that refusal, so this file no longer reaches it: with it removed, all 9 tests here still pass. `districtWrappedLiveChallenge` goes red, so it is still held.
- **The refusal is the right one:** `permission-denied`, "That record belongs to another district.", before the callable runs. An administrator sees one district (Q40).
- **With one district, nothing is refused:** 252 made requests (each of the 21 keys that name a record, singly and in lists, at the top and one level down, with the district's label, none, or null): 0 refused. As R2 already has it, a class with no district is left out of the class lists until the backfill.

**Ran:** 670 platform tests in the district files, 0 fail; on the emulators `liveChallengeDistricts` 9 of 9 and the student deletion suite 78 of 78; ledger 0, lint 0. **Not run:** the full platform suite, the other emulator suites. **Not read:** the join's other commits.

### The demo district's patch 5, cut again (`160d01559`): TAKE

Replaces my TAKE on patch 5 in `9f8a19c47`, which had a fault I missed: its new log action, `demo_settings_written`, was on neither side of the list that says whether an entry is about a student, and `studentAuditTargets.test.mjs` was red. I had not run that file.

- sha256 `32a360900e0b...` and tree `e6fba96d1e9d` match, on main `7205e19b4` with patches 3 and 4 (both unchanged). One word differs from the old cut: the action is now `school_settings_written`, which the list's `school` prefix covers. Nothing reads the old name.
- `studentAuditTargets` and the demo platform tests: 34 pass, 0 fail. With the old name put back, `studentAuditTargets` is red. Ledger 0, lint 0.
- Patch 4 stays TAKE. Its undo entry, `demo_people_add_undone`, is on neither side either and the test cannot see it, but its target is a class id, `mathmaster-demo-class-<n>`, which no student has. Harmless.
- **Not run by me:** the emulator suite on this cut (the lane reports 27 of 27) and the full platform suite, which the lane has running.

### The demo administrator (`bfcce7edf`): patches 2, 5 and 7 TAKE, patch 10 and the guide CHANGES

Patches from `slice-patches/administrator-small-patches/`, on the fourth set's tree `88e52fb3442d`. Each sha256 and each tree alone matches the lane's page. The four without patch 13 give tree `95725a7853293e78d3a6089d003a70e6f02ff469`. The switch ledger exits 0 alone and together; lint exits 0.

| Patch | Verdict | What is owed |
| --- | --- | --- |
| 2 CLASSES-BEFORE-REPAIRS-2 (`f025ed3adaeb`) | TAKE | Records only: its note and 11 ledger lines still say the owner's yes is awaited; Q347 gave it. |
| 5 ON-TRACK-NOTHING-DONE-5 (`479e060da257`) | TAKE | Nothing. One sentence is not in the owner's answers: the one shown when the week's progress could not be loaded. |
| 7 DELETE-BEHIND-MORE (`7e3c8443df4e`) | TAKE, with the owner's yes | Nothing. |
| 10 COVERAGE-TABLE-PLAIN-WORDS (`238c372cb054`) | **CHANGES**, then the owner's yes | "N questions published" prints a count of question families. Several questions can share a family, so it can be too low. |
| 13 LIBRARY-VERSION-WHEN-TWO | Left out, as asked | Not audited. |
| The demo and its guide | Demo TAKE, guide **CHANGES** | One untrue sentence, one to soften, and some that do not belong on a public page. Sent to the lane. |

**What I ran**
- Patch 5's fingerprint is honest: with the old label put back in the code, the digest is `d05b4b69c197...`, the value before the patch, to the last digit.
- Patch 5 changes no stored week: the server's frozen week (`freezeWeeklyPathGoalProposal`) keeps no profile and no engagement label. The files that show the label are teacher screens.
- 276 platform test files that read the changed code, on the four together: 3,220 tests, 3,214 pass, 6 fail. The same 6 fail without the patches: my container lacks one package they need.
- `adminAnswerInSightJourneys` (1366, 820, 390 wide) and `weeklyPathUnknownJourneys`: exit 0. The changed presses are no looser: one check is added, that no row offers a deletion at once.
- "More..." by keyboard, 1366 light and 390 dark: Enter opens it, Tab reaches the deletion, Space closes it, the focus ring shows, nothing scrolls sideways, and it is announced with the student's name and as open or closed. The deletion stays disabled for a bare ID and for another student's, and opens only for `DELETE <ID>`. After Escape the focus is lost to the page; it is so without the patch too.
- 7 faults planted in patches 2, 5 and 7: all 7 caught.
- On the bare main `7205e19b4`, patches 2, 7 and 10 apply; 5 needs the fourth set.
- The demo, development server: 1,263 requests over Home and three Administration tabs, all to 127.0.0.1. Its four Firebase imports are replaced, and `src` imports no other. Nothing under `src`, `functions` or `public` differs from main, so none of it enters the product's build. Its browser walk passes all 18 steps and its 22 platform tests pass. The coverage counts in the guide are right for all five courses.

**What I did not run:** the full platform suite, a comparison of built files, faults in patch 10, a real screen reader, the demo's `--production` and `--your-school` forms, patch 13.

### The demo district's recuts (`9f8a19c47`): patches 2, 3, 4 and 5 all TAKE (patch 5 since cut again, above)

These replace the verdicts below. Every sha256 and tree matches; ledger 0 and lint 0 on each. Order on main: 3, 4, 5. Patch 2 goes on the R2 join (`5ae623dc732d`).

| Patch | Tree | What changed since my last reading |
|---|---|---|
| 2 | `ec51e3feff78` | tests only; the code is the same |
| 3 | `c0faf49c8f47` | nothing |
| 4 | `e2ae6c9e8aee` | my five points, all answered |
| 5 | `17b3558efabc` | one closing note, no test holds it (harmless) |

- **Patch 2:** the 39 red tests are green, and the promise is not loosened: the tests now say exactly which one read happens before a refusal, and that nobody else causes one. Two faults of mine were caught (the check asked of everyone: 3 red; the whole record read: 1 red).
- **Patch 4:** I read the changes. A run that was taken back, or whose records are gone, is not resumed; the plan file must be as the run wrote it; an account made meanwhile is counted and said; the two shared documents are in the emulator test.

**Ran:** patch 2, 699 platform tests in the files that name what it changes: 698 pass. The one red, `lessonDraftFunction` ("the real client"), is red on main here too: this container's installed packages lack `@anthropic-ai/sdk`, which `functions/package.json` lists. That is my container, not the patch. Patches 3, 4 and 5 together: 692 platform tests, 0 fail; people-writer suite on the emulators, 27 of 27. **Not run:** callable isolation, the sweep, the rehearsal, any full suite. The lane reports 20,470 pass and 0 fail in parts 1 to 5 of 6 on R2 with patch 2, with part 6 still running; I did not repeat that.

**Patch 2, closed (27 December):** the lane's part 6 ended with 4,313 pass and 1 fail, `testsAffected` ("over past pull requests"), which needs at least 100 past changes and found 28 in the lane's shallow clone. This clone has the full history: the file passes 5 of 5 on `5ae623dc732d` and 5 of 5 with patch 2. Nothing is open on patch 2.

### The demo district's patch 5, its own settings: TAKE

`585441a71`, on patch 4 (tree `613c71496301`). The sha256 and the tree given, `9a3bdc587d55`, both match. It goes in after patches 3 and 4. Patch 4 still needs its changes, so if its recut touches the same lines, patch 5 is cut again and I look at the difference only.

- **What it writes:** seven documents, all under `districts/mathmaster-demo/settings/`, created and never overwritten. Nothing goes to the shared `settings`, and `--add` writes none.
- **The way back:** the existing suite writes, exports, purges, then writes and purges again, and passes with the settings in. In my own probe the export takes all seven and the purge's path check refuses none.
- **Not a fault, a choice for the lane:** a class added later with `--add` gets no pacing, so it starts at part 1 of 8 while the first classes stand at part 5. A new course added that way gets no folders. A demo teacher can set both on the screens; one line in the tool's closing note would do.

**Ran:** 649 platform tests in the files that touch this, 0 fail; the whole people-writer suite on the emulators, 27 of 27; ledger 0, lint 0; five faults of my own, all caught (overlapping bells, settings written on `--add`, Friday left open, a shared path, settings already there not reported). **Not run:** the rehearsal, the browser journey, the rules, any full suite. On main the rules let no browser read a district's own settings yet, so the screens need the rules lane's change; I did not check that.

### The demo district's cuts: patches 2, 3 and 4

Cuts from `4d890c940`. All three sha256 match, all apply on their stated bases, and the two trees stated (patches 2 and 4) match. Ledger 0 and lint exit 0 on each. Patches 3 and 4 also apply on top of patch 2 on the R2 join.

- **Patch 2 (on R2 `5ae623dc732d`): CHANGES**, in the tests. The code is right.
- **Patch 3 (on main `7205e19b4`): TAKE.**
- **Patch 4 (on main `7205e19b4`): CHANGES**, and it must land after patch 3.

**Patch 2: 39 platform tests go red that pass on its base.** I ran the platform test files that name the changed files: 687 of 688 pass on `5ae623dc732d`, 658 of 698 with the patch. By file: `studentDeactivationTruth` 27, `districtFeatureGate` 5, `studentDistrictIdCorrection` 4, and one each in `districtStampDeclaredBeforeUse`, `districtStamping` and `latePassFinish`. The fortieth, `lessonDraftFunction` ("the real client"), is red on the base here too.
- Most fail because R2 has `requestDistrictFromAccount` on, so the new check opens the real database, which these tests do not have. Give their harnesses `standInDistrictsReaderForTest`, as `wrappedFunctionsHarness` has. `serverCallableHarness` also needs `inAnotherDistrictFor`.
- `districtFeatureGate` ("refuses before the database is touched") and `latePassFinish` ("before anything is read") promise something the patch changes: an administrator, and anyone at the five callables asked of everyone, now has the named records' district read first. That is harmless, but do not loosen the promise: assert that this one read, of the district field alone, is all that happens, and that everyone else still causes none.
- My earlier points 1, 2, 3 and 5 are answered in the code. Making the sign-in list drop unlabelled records again turns 2 tests red. No `claimRequired` branch is needed.

**Patch 3.** Point 4 is answered, and the separate reason is better than my version. 70 export and purge tests, 0 fail.

**Patch 4.** The core is sound. Deletion is only at the version read, and it refuses when a record changed, when another labelled record of the demo names someone, or when someone has a sign-in account. Probed on the emulators:
1. **`--resume` after an undo writes half a run and calls it done.** An --add run of two classes for one new teacher was cut off after the first class, taken back, then resumed. The resume skipped the first class, wrote the second, and its receipt says 2 batches written; the teacher has no staff record and the first class is not there. Fix: on `--add --resume`, refuse when the log holds an `undo-demo-people-<this plan>-` entry; and in `writePlan`, check that a batch the journal calls committed is still there.
2. **Without patch 3 the undo always refuses** once the shared settings exist (`settings/classSchedule`, `disciplineStatus/form`), as they do in a real project. With patch 3 it goes through. State the order, and seed those two documents in the emulator test: it has none, so it cannot see this.
3. **A sign-in made during the undo is not reported.** An account created between the check and the delete is left with no records, and the receipt says nothing. Fix: ask for the accounts again afterwards, as is done for the records, and put the count in the receipt and the closing note.
4. **The plan file is trusted.** With a first-run student's two records added to `demo-people-plan.json`, the undo deleted them, although that run never wrote them. It takes a hand edit, and the student was unused, so this is small. Fix: keep the plan file's sha256 in the journal and refuse when it differs.
5. **One guard has no test.** With "not every record could be judged" removed from the undo, all 6 tests stay green. Add a case: an unlabelled record that names an added student must stop it. Two other faults of mine (delete at any version; accounts not asked) were caught.

**Ran:** the platform files above, 59 more for patch 4 (0 fail), the adding suite on the emulators (6 of 6), my probes. **Not run:** the rest of the people-writer suite, callable isolation, the sweep, the rehearsal, any full suite.

### The demo district's patches 2 and 3 (`claude/lane-demo-district-rehearsal`)

Patch 2 (`functions/lib/administratorDistrict.js` and its uses): **CHANGES**, three to make before the demo's record is written; the first already matters with R2. Patch 3 (`scripts/lib/districtExport.mjs`): **CHANGES**, one small. Read at `25e05bf034a7`, on main `7205e19b4`.

**Does district one's administrator lose anything of their own?** I asked as the root administrator on the emulator, same records with and without a label.
- Every switch off: no. The same answers either way.
- With R2 only (R2's two switches on), everything labelled: no.
- With R2 only, records with no label: **yes, 1 below.** The refusal itself is right: a record with no label is not refused (deactivating an unlabelled student went through).
- All on: I did not try unlabelled records there. The administrator's own unlabelled staff record is the page's gap 8.

**1. `listSignInAccess` leaves out every record with no label (patch 2).** It now asks `where district ==`. With R2 only, unlabelled records gave students 0, classes 0, teachers 0; on main's switches 1, 1 and 2. R2 still lets such a student sign in when their class has a label, so a teacher could not find them to reset a PIN. New ones will come: a browser may write a roster row with no label, and a staff record first written at sign-in is left with none on purpose (`storedDecides`). Fix: until `claimRequired` is on, read the grades, credentials, directory, aliases and staff collections whole and leave out only another district's: add `"district"` to the roster's `select`, and filter each `docs` with `!inAnotherDistrict(doc)`, as `listClassJoinCodes` does. Ask by `where` only once `claimRequired` is on. Classes may stay by `where`, as `listClasses` is. (Written out, not tried by me.)

**2. `updateTestCycleAudience` is still open (patch 2).** The sweep sends another district's Test, so it is refused for that. With their OWN Test and another district's student in `addStudentIds`, the administrator was accepted and wrote to that student's records; with another's class in `addClassIds`, that class was put on the Test. A plain teacher writes nothing, but gets an answer that depends on the other district's student: the code returns the student's name with "You are not the teacher of record". Fix: add `addClassIds: "classes"`, `sitsWithClassId: "classes"`, `addStudentIds: "grades"` to `NAMED_RECORDS`, and `updateTestCycleAudience` to `ASKED_OF_EVERYONE`. Tried with a foreign student: administrator and teacher are both refused and nothing is written.

**3. The 300 cap lets the rest through (patch 2).** Names after the 300th are not checked, and a Test bulk action takes 400. Fix: no `slice`; read them all, 300 at a time, and refuse at the first other district's. Tried with the unit tests only. Two of your tests then need new numbers: the "four" callables become five, and the cap test should expect all 900.

**Another way in?** I sent the 32 callables whose request still named the other district after every listed key was swapped for the caller's own. One real crossing, number 2. Three more were flagged (`publishAssignmentToClassrooms`, `forceRepublishAssignmentToClassrooms`, `saveClassroomCourseMapping`): from the code I read these as my made-up Google course id coming back, not a record of the other district. `setTeacherAccess` was not in that run.

**4. The export (patch 3).** On your two questions:
- Take: yes, in one case. A shared document that carries the demo's label is exported as the demo's, and the purge's own path check allows `settings/classSchedule` and `disciplineStatus/form`. The rules (`noDistrictKey`) and the server's stamp should keep such a label off, so this needs a mistake first; but the loss would be district one's bells. That was so before the patch too.
- Leave behind: yes, new with the patch. Any document in `disciplineStatus`, also one nobody has classified, and a demo record sitting under a shared document now count as "complete".
Fix: match the documents by path (the places in `SHARED_SETTINGS_DOCS`), not by collection; never take one for the demo, whatever its label; and call the export complete only when it has no label and nothing under it. Tried: plain shared settings complete, all three cases above incomplete with nothing taken, the demo's own copies still taken; the export and purge tests pass.

**The re-pinned tests are honest.** They pin the new read as strictly as the old, and one now also forbids any other read of the roster. If 1 is taken, they change again. `callableIsolation`'s recorded baseline is not touched; its runner gained options whose defaults are the old ones, and a wait when the emulator answers 409.

**Not held by a platform test:** I took out, one at a time, the class scope in `listSignInAccess`, the filter in `listClassJoinCodes`, and the filter and the paging loop in `listAdminAuditLog`. All the platform tests I ran stayed green. Your sweep may catch the first three; I did not run it against them. The paging loop deserves a test of its own.

**Ran:** 57 platform test files that read the changed files, 540 tests, 0 fail; the switch ledger, 0; seven faults of my own (three caught, four not, as above); the emulator probes. **Not run:** your whole sweep, the rehearsal, the rules tests, lint, a build, any full suite. Patch 1 was not asked and not judged. I will look at the cuts when they come.

The changes I tried, as a diff on `25e05bf034a7` (2, 3 and 4):

```diff
diff --git a/functions/lib/administratorDistrict.js b/functions/lib/administratorDistrict.js
index aaee0a42d..816042a1c 100644
--- a/functions/lib/administratorDistrict.js
+++ b/functions/lib/administratorDistrict.js
@@ -24,8 +24,11 @@ const NAMED_RECORDS = Object.freeze({
   classId: "classes",
   classIds: "classes",
   targetClassId: "classes",
+  addClassIds: "classes",
+  sitsWithClassId: "classes",
   studentId: "grades",
   studentIds: "grades",
+  addStudentIds: "grades",
   keepStudentId: "grades",
   retireStudentId: "grades",
   assignmentId: "assignments",
@@ -43,9 +46,10 @@ const NAMED_RECORDS = Object.freeze({
 /** Callables whose own check lets any teacher name an assignment, and answer with its title: asked of everyone. */
 const ASKED_OF_EVERYONE = Object.freeze([
   "publishAssignmentToClassrooms", "forceRepublishAssignmentToClassrooms", "repairClassroomAssignmentPublications", "updateAssignmentClassroomPublications",
+  "updateTestCycleAudience",
 ]);
-/** A request that names more than this is not an ordinary one; the rest are left to the callable. */
-const MOST_READ = 300;
+/** Every record named is read, this many at a time. */
+const READ_AT_ONCE = 300;
 const ANOTHER_DISTRICTS_RECORD = "That record belongs to another district.";
 
 const isAdministrator = (auth) => auth?.token?.rootAdmin === true || auth?.token?.admin === true;
@@ -67,7 +71,7 @@ function recordsNamed(data) {
     } else if (deeper && isRecord(value)) take(value, false);
   });
   if (isRecord(data)) take(data, true);
-  return [...paths].slice(0, MOST_READ);
+  return [...paths];
 }
 
 /** The districts of the records at `paths`: read with nothing but the field. */
@@ -83,9 +87,12 @@ async function refuseAnotherDistrictsRecords({ data, district }) {
   if (typeof district !== "string" || !district) return;
   const paths = recordsNamed(data);
   if (!paths.length) return;
-  const districts = await readDistricts(paths);
-  if (districts.some((found) => found !== undefined && found !== null && found !== district)) {
-    throw new HttpsError("permission-denied", ANOTHER_DISTRICTS_RECORD);
+  for (let from = 0; from < paths.length; from += READ_AT_ONCE) {
+    // eslint-disable-next-line no-await-in-loop
+    const districts = await readDistricts(paths.slice(from, from + READ_AT_ONCE));
+    if (districts.some((found) => found !== undefined && found !== null && found !== district)) {
+      throw new HttpsError("permission-denied", ANOTHER_DISTRICTS_RECORD);
+    }
   }
 }
 
diff --git a/scripts/lib/districtExport.mjs b/scripts/lib/districtExport.mjs
index 03eece90a..845340a59 100644
--- a/scripts/lib/districtExport.mjs
+++ b/scripts/lib/districtExport.mjs
@@ -56,7 +56,7 @@ import { DISTRICT_FIELD, DISTRICT_MATCH, districtMatch } from '../../functions/s
 import {
   DISTRICT_SETTINGS_DOCS, PLATFORM_COLLECTION_REASONS, PLATFORM_SETTINGS_DOCS, TENANCY_COLLECTIONS, TENANCY_SCOPES,
 } from '../../tests/platform/tenancy/tenancyInventory.mjs';
-import { COLLECTIONS_NOT_STAMPED } from '../../functions/shared/districtTenancy.mjs';
+import { SHARED_SETTINGS_DOCS } from '../../functions/shared/sharedSettingsDocs.mjs';
 import { decideBackend } from './districtDataCli.mjs';
 import { DEMO_DISTRICT_ID, DISTRICT_RECORDS_COLLECTION, DISTRICT_SETTINGS_DOC, DISTRICT_SETTINGS_SUBCOLLECTION } from './districtRecordWriter.mjs';
 
@@ -110,7 +110,8 @@ const INCOMPLETE_ALWAYS = Object.freeze([
  * the answer stays "not known": its own settings may be in there, until each district has its own
  * (readDistrictSettings and the browser's half of it).
  */
-const isSharedForTheDemo = (district, collectionPath) => district === DEMO_DISTRICT_ID && COLLECTIONS_NOT_STAMPED[collectionPath] === 'singleton';
+const SHARED_PATHS = new Set(Object.values(SHARED_SETTINGS_DOCS).map((place) => place.join('/')));
+const isSharedForTheDemo = (district, documentPath) => district === DEMO_DISTRICT_ID && SHARED_PATHS.has(documentPath);
 
 /**
  * What a Firestore export of this kind does NOT hold, whatever it is run on.
@@ -307,6 +308,11 @@ export const walkDistrictData = async ({ db, district, assumeSingleDistrict = fa
         const data = exists ? snapshot.data() : null;
         const match = districtMatch(data, district);
         let childMode = 'OWNED';
+        // Never the demo's to take, whatever it says; and complete only when it says no district and holds nothing under it.
+        if (exists && isSharedForTheDemo(district, ref.path)) {
+          skip(collectionPath, match === DISTRICT_MATCH.UNSTAMPED && !subcollections[index].length ? SKIP_REASONS.SHARED_DOCUMENT : SKIP_REASONS.UNSTAMPED);
+          continue;
+        }
         if (match === DISTRICT_MATCH.OTHER) {
           // Never taken, whatever was assumed, and nothing under it is looked at.
           skip(collectionPath, SKIP_REASONS.OTHER_DISTRICT);
@@ -316,8 +322,7 @@ export const walkDistrictData = async ({ db, district, assumeSingleDistrict = fa
           // No document here, only subcollections under where one was.
           childMode = mode === 'OWNED' || assumeSingleDistrict ? 'OWNED' : 'DECIDE';
         } else if (match === DISTRICT_MATCH.UNSTAMPED && mode !== 'OWNED' && !assumeSingleDistrict) {
-          if (isSharedForTheDemo(district, collectionPath)) skip(collectionPath, SKIP_REASONS.SHARED_DOCUMENT);
-          else skip(collectionPath, collectionPath.includes('/') ? SKIP_REASONS.PARENT_MISSING_UNSTAMPED : SKIP_REASONS.UNSTAMPED);
+          skip(collectionPath, collectionPath.includes('/') ? SKIP_REASONS.PARENT_MISSING_UNSTAMPED : SKIP_REASONS.UNSTAMPED);
           continue;
         }
         if (exists) await visit({ collectionPath, path: ref.path, id: ref.id, data, createTime: snapshot.createTime ?? null, updateTime: snapshot.updateTime ?? null });
```

### R2's release prompt (`slice-patches/R2-RELEASE-PROMPT.md`, the integrator's own ask)

**CHANGES, seven places** (26 December). Page sha256 `cbf0911602f6` at `69e7376f773b`, read against the join branch at `6460e5ea7`.

What holds:
- Step 4 can write only the ten paths under districts/tx-desoto/. In the code the only writes are a create or a set on the copy's path; the shared document is only read. On the emulator: a differing copy overwritten, a missing one made, and every other document (shared ones, `policy`, `serverGrading`) unchanged, value and update time. The page's grep counted 10, and the fingerprint covers all twenty documents.
- The 17 jobs are the 17 in the code, with the schedules as written. Every log phrase quoted in part three is in the code.
- night.sh prints NO RUN for a missing job and STOPs when a log read fails.

**Corrected on 27 December:** my replacement for row 6 said to set the late cutoff to the same minute. The app refuses equal dates, so the late box is left EMPTY. The finding itself stands.

**1. Row 6 breaks the night's own proof.** The job turns an unsubmitted answer in at the FINAL cutoff, not at the due time. I ran the code's own close rule: due tonight with late work to 5 January closes on 5 January; with no late time, or late = due, tonight. "Late work included" would leave both answers waiting, the bold line missing, and by hand 1 and 2 answered no. An unfinished answer is not turned in either. Replace rows 6 and 9:
| 6 | As the teacher I assign a small lesson to `R2 check` and post it to the TEST course. It is due **tonight at 11:59 PM, and the late cutoff is the same minute, not a later day**. (If part two will not be done by 11 PM: another evening) | Both students see it |
| 9 | Student one, and student two on another question, **type a whole answer and do not submit it**, wait until it is saved, and close the window | Nothing more. The night turns these in after 11:59 PM |

**2. Row 8 cannot pass as written.** A grade goes to Classroom only through a roster link (`classroomRosterLinks`). Signing in with Google and the class code does not make one; without it the sync writes `skipped-unlinked` and logs no word. Student one has no Google account, so theirs never goes. Row 3 also needs what the code refuses without: digits-only IDs, a teacher of record, and a class code somebody asked for. Replace row 3, and add 3b:
| 3 | In Administration I make a class called `R2 check` with **me as its teacher**, and add two made-up students with made-up IDs, **digits only**. Then I make its class code | The class, both students, and a class code |
| 3b | On the Google Classroom page (if it says so, `Connect Google Classroom` first) I map the TEST course to `R2 check`. Under `Link the Google roster, so grades can be sent` I press `Import Roster` and link my second account to student two's ID | It says the account is linked to that ID |
Row 8, last cell: `Student two's grade is in MathMaster, and in Classroom`. By hand 2: `Did student two's grade in the TEST course change with the answer turned in overnight? (Student one has no Google account: theirs stays in MathMaster.)` And "all nine rows" becomes "all ten rows"; "rows 1 to 9" in the report too.

**3. night.sh shows a job that stopped half-way exactly like a good one.** With a job that ran 120 times and then stopped at 03:00 UTC it prints `120 … 200`, and a healthy one prints `760 … 200`. The reader must do the sum for each job. In the script, on the night-requests line, `value(resource.labels.service_name,httpRequest.status)` becomes `value(resource.labels.service_name,httpRequest.status,timestamp)`, and the two RUNS lines become:
```
MIN="$(node -p "Math.floor((Date.parse('$END') - Date.parse('$START')) / 60000)")"
least() { case "$1" in closeoverdue*|drainclassroom*|finalizestudent*) echo $((MIN * 9 / 10));; retrylive*) echo $((MIN * 9 / 150));; expireask*|purgeexpired*|pruneplatform*|reducestudent*|publishteams*|submitdiscipline*) echo 1;; publishweekly*) echo 0;; *) echo $((MIN * 9 / 50));; esac; }
echo "== RUNS over $MIN minutes: how many, which job, the answer, the last one"
for J in $JOBS; do awk -v j="$J" -v least="$(least "$J")" '$1 == j {a = ($2 ~ /^[0-9]+$/) ? $2 : "NO ANSWER"; t = $NF; n[a]++; if (t > last[a]) last[a] = t; if (a == "200") good++; all++} END {if (!all) printf "%6d  %s  NO RUN\n", 0, j; for (s in n) printf "%6d  %s  %s  %s\n", n[s], j, s, substr(last[s], 1, 16); if (all && good < least) printf "        %s  TOO FEW: at least %d expected\n", j, least}' night-requests.txt; done
```
Tried on a good night (no TOO FEW) and a bad one (the stopped job, one with no answer, one missing: all three named). Part three, RUNS, add: `**`TOO FEW` or `NO ANSWER`: STOP.** The last run (UTC) of a job that runs every 1, 5 or 15 minutes is within the last 20 minutes.` The evening run may say it; it is judged in the morning only.
Say also what 200 does not prove: a job whose feature is switched off answers 200 and does nothing. The bold words cover that, as the page says.

**4. Step 4 misses one case.** A shared document that is gone while its copy is still there is printed as `no source`, not `DIFFERS` (emulator: an old `skillOverrides` copy stayed, the tool ended `0 to copy, 0 differ`, and readiness line 4 said READY). Harmless until `readDistrictSettings`. Add after the third command:
```
. ~/mathmaster-r2/names.sh && grep -A2 -E '^  no source ' "$NOTES/copy-plan.txt" | grep -E '^ +copy +[0-9a-f]{64}'
```
`- The fourth prints nothing. A line means an old copy whose shared document is gone. This tool leaves it. Write it down for the integrator and go on: nothing reads it yet.`

**5. The way back stands only after part two.** Replace its first two sentences with:
`**The way back**, by where we are. Before step 7: nothing to undo; labels and copies are read by nothing that refuses. During step 7: finish as step 7 says; a mix of old and new functions works, because both know the label. After it, evening or morning: if people are refused or the site is broken, STOP and tell the integrator at once. On a new yes the integrator prepares a release with R2's two switches off and the older two on, through `main` and its checks. That takes hours, so do part one on an evening before a day without classes if there is one.`
And at the end of part three's step 2: `A STOP here: the way back is at the end of part two.`

**6. What of the made-up class stays behind.** Replace the last paragraph's first "What to do with…" sentence with:
`` `R2 check` is removed on the integrator's word, in this order: the Classroom post; both students (`permanently delete`); the lesson, which is refused while a student has work on it; then the class, which is refused while it has students. These stay: its class code (refused once the class is gone), the course's mapping, and lines in the admin audit log. The TEST course is mine to delete in Google. ``

**7. Small.** `hide` lets a short student number through in `Synced … for student 90001 to course …`: `s/student [^ ,]+,/student [id],/g` becomes `s/student [^ ,]+/student [id]/g`. And only the first 60 warnings are printed while the page asks for every line: add `If it counts more than 60, the rest is in night-errors.txt.`

Not run: anything against the real project; the app itself with the made-up class (I read its code); no full suite. The join branch may still move; blanks were not judged. With these seven in, my verdict is TAKE; you can compare them yourself.

### The next release's prompt (`slice-patches/NEXT-RELEASE-PROMPT.md`, the integrator's own ask)

**Second look, sha256 `d2c70741d5c5` at `f14fb8bc06`, the difference only; main `7205e19b49`, tree `3e2cb4993522`. CHANGES: two sentences, both in part two.** Every earlier point is in, and right. The release commit adds five test files to the tree I measured, nothing else.

- **Lessons are not the only thing a browser writes without a district.** So do lesson drafts, lab definitions, review screenshots, contact logs, support notes and others: the last count could stop for nothing.
- **The settings copy goes out of date too, and the page does not say so.** Only the server writes both copies. The browser saves seven of the ten itself (bell schedule, course levels, folders, grading periods, pacing, weekly goals, skill overrides), to the shared document alone. My first look called the copy right "because both copies are then written": true of the server's saves only. Nothing reads the copies yet, so nothing is wrong on the day; they must be compared again before anything does.
- **Run:** the answer-history check on the emulator (no document, all false, one true: right each time); `labels.sh` with a stand-in tool (runs in the checkout, stops at the first collection left). Not run: the live project, the full suite.

What follows is the first look.

sha256 `60c7b61402d9` at `6c3a10d2ce`, read against tree `aaff82028b58`. **CHANGES: nothing found that would break production; six places where a right release stops or a stop has no way on, and three of the owner's ten lines.**

- **Holds:** the order (indexes and rules, the one function, then all functions, the website last); the three plans, run here with the network blocked: 286 functions, 39 groups, no Path admin; the four added functions; the 20 pull requests in order; the switches; 30 rules lines, none removed; the one rule that allows is `evidenceEvents` without the student; one index; 17 scheduled jobs; 121 collections to label, the nine refused by the tool itself; the Anthropic key is not asked for while its switch is off; the way back by the console needs no override; the first-load sizes, built from both commits.
- **False stops:** line 218, "Live site started cleanly." cannot print, because Playwright is not in this repository's packages: the tool says the check was skipped. Lines 131 and 349, readiness lines 11 and 12 read NOTED, not READY, when an old record has no district or a grade is in no class. Line 207, stage 2 names the four functions not deployed yet as unreachable.
- **No way on:** line 219, a failed website, rules or index step prints no `Finish with:`. Line 220, the newest report may have no `resumeCommand`.
- **The owner's lines:** 3 (a drawing is lost on a reload), 5 (the Test saves again by itself) and 9 (late answers on Home and the lists are the student's screens).
- **Run:** 120 tests of the release plan, labelling and readiness, 0 fail; failed steps driven through the tool's own code. Not run: anything on the live project, `gcloud`, the emulators, the full suite; the old website against the new functions was read in the notes only.

### The Warm-Up follow-up (`02-follow-up-needs-the-owners-yes`, no switch)

**Recut on main `407ea33669e1`, sha256 `f21d9e7f2c45`: tree `ad62c9cc72ec`, as stated. TAKE, nothing owed; it waits for the owner's yes.** Compared by script, every line of `src` and `tests` it changes is the one I took below; only switch records differ, and the clash with file 44 is gone. Ledger from main 0, lint 0, 1,448 related platform tests, 0 fail. The two lines I had not seen in a browser are in the lane's picture, laptop and phone: "The Warm-Up opens as class starts." and "It opens as Algebra II — Period 3 starts." I looked at the picture and did not run it myself. Not run on this base: the build and its bytes, the full suite. What follows is about the cut before it, `ca58905a5b12`.

sha256 `ca58905a5b12`, after the Warm-Up fix and teacher settings (tree `850446ed32b8`): tree `4c201dc95e51`, as stated. **TAKE, nothing owed in the patch. It needs the owner's yes: teachers and students would notice it.**

- **What changes:** a new lesson saved with the "Open before class" box empty opens 7 minutes before and not at 0; a lesson given to one more class opens its review with its own number; and 0 reads "as class starts" in four places.
- **For whoever lands it: it does not go on beside the places lane's file 44 as cut.** Both add a record at the same spot of one switch list, `docs/plans/switch-ledger/src/app/student/assignmentWorkspaceView.jsx.json`; 45 to 47 then stop too. No code clashes. With both records kept: tree `1cb36b6b25f8`, ledger 0 from `07714767a9ef`. Whichever lands second is cut again in that one file.
- **In a browser, laptop and phone:** Assignment Review says 7, 0, empty (7) and 12 rightly as they are typed. A student who opens the lesson before class sees the clock time: "Warm-Up opens at 11:00 AM" with 0, "10:53 AM" with 7. The student's new sentence did not come up in the two states I tried, so I read it only in the code; the same for the teacher's notice.
- **First load, exact bytes:** sign-in 137,462 to 137,459, student Home 665,669 to 665,722 (+53), teacher Home 784,136 to 784,220 (+84), as stated. Five built files differ, all of them with the new words or numbers.
- **Grades:** no server code and no stored lesson changes.
- **Run:** 1,432 related platform tests, 0 fail; three faults of mine, each red; lint 0; ledger 0 from `07714767a9ef` over all three patches. Not run: the full suite (the lane's: 0 fail), the joined tree's tests.

### A Warm-Up that opens 0 minutes before class stays at 0 (no switch)

`01-warmup-opens-at-zero.patch`, sha256 `ae5d13f6f916`, on `07714767a9ef`: tree `dacec77c59e2`, as stated. **TAKE, nothing owed.** A teacher would notice it: today, editing a lesson set to 0 quietly makes it 7.

- **Every reader keeps a 0** (searched `src` and `functions`, read each): the student's timer and its words (`src/assignmentLifecycle.js`), the server's deadlines, and Close and Reopen (`functions/shared/sectionDeadline.mjs`), the review's box and its sentence, Edit Setup, the class controls. Each asks "is there a number", none "is it more than 0". No `|| 7` is left. Creating a lesson keeps 0 already.
- **Grades:** no server code and no stored lesson changes. An edited lesson set to 0 now opens as class starts, as its teacher chose, and not 7 minutes earlier.
- **First load, exact bytes, same stamp:** sign-in 137,460 to 137,462, student Home 665,664 to 665,669, teacher Home 784,119 to 784,136: +2, +5 and +17, as stated. **All of it is file names.** With the names made alike each is +0, and no first load holds the changed file. One built file differs, the teacher's assignment actions, 70 bytes longer before gzip.
- **Run:** 293 related platform tests, 0 fail; three faults of mine, each red; ledger 0 (box d); lint 0. Not run: the full suite, a browser.
- **Joins:** files 21 to 47 of the places lane go on after it, plain. Teacher settings step 1 meets it in one place, the edited lesson's Warm-Up; both lines are kept, as its page says.
- **Raised, not of this patch:** at 0 the screens say "opens 0 minutes before your class begins"; "opens when class starts" reads better. A new lesson saved with the box empty stores 0, where an edited one stores 7 (the lane says so too).

### Teacher settings, step 1 (`TEACHING_SETTINGS`, off; the owner's Q562)

**The recut, sha256 `3014b74f2a00`, on the Warm-Up fix (tree `dacec77c59e2`): tree `850446ed32b8`. TAKE, both in one pull request.** What follows it is about the first cut, `02bb0bd3cf09`, which is void.

- **One thing for whoever lands it: the switch ledger.** Measured from `07714767a9ef`, with both patches, it is 0. Measured from the Warm-Up fix's end it is 1: the line beside that fix has no record of its own. So land the two together, or cut that one record again if the Warm-Up fix goes first.
- **Tests, mended:** a lesson with a Test section, or a Test Cycle, opens with today's dates and minutes whatever was chosen, and the review and the settings page say so. Create and Assign's own Test settings (on, questions, version) stay; they set no date.
- **No sections, mended:** a save or an undo is judged on both levels, for each of the teacher's classes still going, and names the class. Where it is stored anyway, a new lesson has the usual four, the page says so, and other changes still save.
- **Warm-Up may open at 0**, "as class starts".
- **Run:** 1,397 related platform tests, 0 fail; callable isolation on the emulator 5 of 5; the browser journey with the switch on, 102 of 102; off build the base's (825 files); lint 0; workflow jobs 98 of 98, one step more; no test name removed. Six faults of mine in the new parts, each red. Not run: the full suite (the lane's: 0 fail), the rules tests again (no rule changed since), the joined tree's tests, first load with the switch on.
- **Join:** files 21 to 47 of the places lane go on after both, plain: tree `5e5ba6fafe81`, ledger 0 for all of it from `07714767a9ef`.

`01-teacher-settings-step-1.patch`, sha256 `02bb0bd3cf09a5f1`, on `8c0fd06e`: tree `59f7cba6a988`, as stated. **TAKE WITH CHANGES: two things owed before the switch goes on.** Off, neither can reach anyone.

**Owed**

1. **"No late work" shortens a new Test's Corrections and Retest.** Their window ends at the lesson's late date, or at the due date when there is none (`defaultFollowUpClose`, `functions/shared/testCycleAvailability.mjs`). A Test made 7 October and given on the 8th: today they stay open to 14 October. With "Late work is taken for: 0" they close on the 8th at 11:59 pm, and the next day the window is closed. With 180 days they stay open to 5 April. The box is on the review and can be changed, but nothing there or on the settings page speaks of Corrections. Either a lesson with a Test keeps MathMaster's usual late date, or both places say it. A test should hold whichever is chosen.
2. **Two levels can leave a new lesson with no sections.** Class: Classwork off (saved). Then all classes: Warm-Up, Practice and Exit ticket off (saved). Each save is checked without the other level's later change, and `resolveTeachingSettings` mends the dates but not this. Create and Assign then starts with every section off and refuses ("Turn on at least one assignment section."), and the class's page refuses every other change until a section is on. A class that changes teacher can get there with nobody choosing it. No broken lesson can be made.

**What was asked**

- **Who can read or write:** only the callable; the rules close all four paths to every browser. A class's settings: its teacher of record. All my classes: the caller's own verified email. Tried in the store: another teacher (refused, and a class they ask to open is left out), a former teacher of the class (refused; the new teacher sees the changes without the old one's address), text for a number, unknown settings, `__proto__`, a path as a class id. A student and the main administrator are refused; another district's teacher is refused with nothing read (the isolation check, on the emulator).
- **What a setting can touch:** 28 settings, all of them starting values. None for accommodations, the calculator or a stored grade; the server refuses any other name. Secure Tests: only item 1. A lesson being updated is never filled.
- **Off build:** the same 825 files as the base.
- **Bad or missing stored values:** 13 kinds tried; every one gives today's own object back.
- **Deletion, export, merge, purge:** the four paths are in the inventory, the data map and the deletion list. Export and purge 6 of 6, account merge 16 of 16, on the emulator. A merge joins students, and these records hold none.

**Joins:** on `07714767a9ef` it applies plainly, tree `41ab3a8da607`, ledger 0. With files 21 to 47 of the places lane, plain in both orders and the same tree, `59e4ddd275b3`, ledger 0 each way. One file is in both, a generated page, and it merges.

**Run:** 1,310 related platform tests, 0 fail; rules 21 of 21; callable isolation 5 of 5; the lane's browser journey with the switch on, laptop and phone, all pass; lint 0; ledger 0; workflow jobs 98 of 98, one step more; no test name removed. Nine faults of mine, each red. **Not run:** the full suite, the rest of the rules tests, the joined tree's tests, first load with the switch on.

### New student view: the strip's status is whole (`48-05-J`, question frame lane, switch off)

**The second cut, `03c02fbcd403` (tree `ae5b6218933c`, same base): TAKE, nothing owed.** What follows it is about the first cut, `a7d476b460c7`, which is void.

- **In full screen the row wraps now.** At 1366, 1280 and 1200, with and without larger text, with four statuses (the reopened words with " +1" among them): the status is whole, every control is in the window, nothing overlaps, and "Exit full screen" stays at the same place at the right. Seen in pictures too. Nothing leaves the window at 1024, 768, 390 or 320.
- **The lane's own two lines are right:** without the button's margin it jumps to the left of the second line.
- **The new check catches both faults I planted:** no wrap, and no margin; 3 of 3 red each time.
- **Run:** the frame checks, 160 of 160 on this machine's Chromium and again on CI's 140; the switched-off build is main's (813 files); ledger from file 68 0; lint 0. Not run: the other parts of the question script, and `newStudentViewFrame`.
- **Raised, not of this patch:** on an upright phone the reopened status is still cut at its end, where the date is: at 390 with larger text, and at 320. Pressing it opens a panel with the whole line in its title (read in the code).

sha256 `a7d476b460c7`, on main `c87620a6588f` with the places lane's landing files up to 68 (tree `a2f216469837`): tree `8effa3f4d90a`. **TAKE WITH CHANGES: one thing is owed, in full screen.**

- **The fault:** in full screen the strip is one row that does not wrap. The status can no longer shrink, so a long one pushes "Exit full screen" out of the window. A reopened lesson has such a status, in the app's own words: "Reopened: earn up to 85 until Fri, Jan 16, 11:59 PM".

| Window, student | Exit button, before | With the patch |
| --- | --- | --- |
| 1366, larger text | 1178 to 1343 | 1225 to 1390, cut |
| 1280, larger text | 1092 to 1257 | 1225 to 1390, cut |
| 1200, larger text | 1012 to 1177 | 1225 to 1390, **wholly outside** |
| 1200, no supports | 1033 to 1177 | 1123 to 1267, cut |

  With " +1" after it, 1280 without supports is cut too (1141 to 1286). "Challenge lobby open +2" does it at 1200 with larger text. The page does not scroll sideways, so the button cannot be reached by scrolling. The question's place, "Question 1 of 9", is also covered by Previous.
- **A cure I tried:** let the strip's row wrap in full screen (`flex-wrap: wrap` on `.mathmaster-assignment-unified-top` under `[data-question-full][data-question-layout='columns']`). Then the button is in the window and the status whole in every case above. The row grows from 52 to 84 px, or from 64 to 87 (111 once).
- **Owed:** that or as good, and a check in full screen with the reopened words, at 1200 and 1366, with larger text.
- **Good:** out of full screen the strip wraps, and nothing leaves the window at 1366, 1280 or 1200. At 1024, 768, 390 and 320 the patch changes nothing I measured. The new check passes on this machine's Chromium and on CI's 140, 6 of 6, and is red at 1200 without the line.
- **How:** I wrote the words into the status on the page; the lesson itself was not reopened. The browser's own full screen was refused, so the frame gave the question the whole window.
- **Run:** ledger from file 68 0; lint 0. From main it is 1, with 23 hunks without a box: the same 23 without this patch. That is expected: the set lands one pull request a group, and each group's records are cut against the group before. Group 6 (files 61 to 68) measured from group 5's end tree `53c989196f05` exits 0 here. **Not run:** the rest of `newStudentViewQuestion` and `newStudentViewFrame`, and the switched-off build.

### Grades 6 to 8, the set recut on main `6542e0864` (25 December)

From `claude/lane-grades-6-8-tools` at `3a10995f5`. **TAKE for all seven,** with one condition before the drafts of patches 3 and 7 are switched on. The earlier cuts are void. Patch 8 still waits for a person's fact check (Q363).

| Patch | sha256 | Tree |
| --- | --- | --- |
| 1, first batch (live) | `3ee36f27c280` | `c711f0ead5cd` |
| 2, data displays (off) | `42710ac1d540` | `b51a22d64a1d` |
| 3, place a point (off) | `a65d5acb25dc` | `b266589f5ed1` |
| 5, circle graphs (off) | `bf0ec32511e6` | `0d348dd3f4e9` |
| 6, drawn pictures (drafts) | `389a752144a5` | `a939f87ab16a` |
| 7, pictures (off) | `024271ce325a` | `bff728084ae3` |
| 8, money (drafts) | `c38ea3eea1fd` | `6d63752b1b67` |

- **What changed since I took them is what the lane says.** The 27 drafts have a new version number and nothing else, but for the one sentence about the poster. That sentence was wrong before: it called the mode a sport. The code is the same, but for counts and the release id.
- **Patch 1, the only one students get now:** 17 new and 8 rewritten. The other 24 are as I took them, and main had moved none of the 8. The tank story differs from what I took only in its id and version. No question of main's is lost, and main's own repair of 8.8C `table-check` stays.
- **Built from patch 1 and from patch 8:** the same 812 files, no real difference, so patches 2 to 8 change nothing in the app while off.
- **27 drafts against main's new questions.** 25 are still better: main can now describe a picture well, but these show it. Two should be a **new question beside main's**, not a replacement:
  - 6.2C `ordered-three`. Main took out the words that gave the answer away, so it is a fair ordering question now, and the only one in 6.2C. The draft asks for placing, which three other 6.2C drafts ask for too.
  - 8.2A `rational-decimal`. Main asks why a decimal is rational, with the common mistake ("it has a decimal point") as a choice. The draft only asks for a region, like the other two drafts beside it.
- **Suggested, not owed:** the two ratio drafts in 7.6G ask for a fraction and mark `6:8` wrong. Main's bar graph question now takes `a:b` and `a to b`.
- **Run:** ledger from main 0 after every patch; lint 0; the set's own tests, 431 of 431; the same 98 jobs; no test name lost but for changed counts.
- **Not run:** the full suite, the browser checks, the screens by eye.

### #1005's F3 again: the cure that holds on CI's own Chrome

Bundle `00ce09d5d1b0`, commit `9021f5f255f5`, tree `873c357fd4b3`, on the join `e519719ca7ba`. **TAKE.**

- **My TAKE on the first cure (`dd1330cc29cf`) was wrong.** I had only an imitation of CI's Chrome, and it was wrong about `scrollIntoView`. On the real one (Chrome for Testing 140.0.7339.16) that cure changes nothing: "Not yet. Try again." is still 78% hidden at 633 high.
- **The new cure measures.** After the same focus, if the "Check my answer" button covers the result, the window scrolls by just that much. It never pushes the top of the result off the screen.
- **On the real 140,** six window sizes with a short, a middling and a very long result, 18 places: only the two covered ones change, 22% and 89% seen to 100%. The four not wholly seen are results taller than the room there is, as before. The Chromium of this machine gives the same 18 lines.
- **All 65 accessibility cases pass on the real 140.** F3 passes on both. With the first cure put back, F3 is red on both, so the new imitation in the test is right.
- **Also run:** 1,063 related platform tests in 112 files, 0 fail; `showTheStep` on both; ledger from main `ec2d0ec5700a` in one step 0; lint 0.
- **Not run:** `polish-screens`, the build, the full suite (the lane has them running).
- **From now on** a check of where something lands on the screen is run on CI's Chrome too, not only on this machine's.

### `SECURE-ONE-SLIP-TEST`, for #978 (question frame lane)

sha256 `f86399c50070`. #978 (`0bbef6a25`) merged with main `ec2d0ec5700a`: tree `1f8016102b5e`; with this, `802b647c421d`; with `SECURE-ONE-SLIP-2` (`0fedc7699972`), `e7bb9f158f44`. **TAKE.**

- **It does not loosen the test.** It asks for the same three slips and the same pause. The old 300 ms was the fault: under the owner's 750 ms rule (Q403) those are one slip.
- **It still catches faults:** on the end tree the script is red with the old timing, with a sandbox that pauses at four, and with a logger that counts nothing for 5 seconds.
- **No other browser script sends leaving events too close together and expects a count.** The only other one that leaves and counts is `secureExamNavigation.mjs`, which waits 900 ms or more between.
- **Run on the end tree:** the whole script, 192 of 192; ledger from main in one step 0; lint 0.
- **Not run:** `secureExamNavigation` and the lane's other checks on this tree, the full suite. **Not looked into:** the lane's one chance failure on main's own logger, one more integrity event in one view before the changed step.

### #1005 joined with #1003 (with #1006) and #1009

Bundle `99c7011f65a9`, commit `e519719ca7ba`, tree `78e30907634a`; it holds #1005's `1cea3328f2d0`, #1003's `4aef67535806` and #1009's `efb3dbd13526`. **TAKE for the two files joined by hand**, nothing owed.

- **`StudentLearningPath.jsx` and `WeeklyPathGoalPanel.jsx`:** against #1003 they differ only by #1005's marks and its one split sentence; against #1005, only by #1003's words for a teacher and its missing Start.
- **The frame "What the student reads" is never left empty by a hidden sentence:** a page is decluttered only for a signed-in student, and the frame is drawn only for a teacher.
- **Files git joined without asking** (`App.css`, `TeacherWorkspace.jsx`, `MyMathPathTopicBrowser.jsx`): #1005's lines are carried whole.
- **Drawn at 1366 and 390 wide** as a student, a decluttered student and a teacher (`teacherView` set by hand on the lane's scenes): every mark hides, no frame is empty, no Start for a teacher, nothing scrolls sideways, no page errors.
- **Run:** 1,841 related platform tests in 176 files, 0 fail; ledger from main `bbd2fce5a` in one step 0; lint 0.
- Seen, and as the owner chose on 22 December: a decluttered student's Path shows no topic cards, only "Browse all topics". #1005 alone does the same.
- **Not run:** `polish-screens`, the accessibility cases on this tree (the lane has both running), the full suite.

### The CI fix for #1005 (`PLACE-6-CI-FIX`, accessibility lane)

sha256 `dd1330cc29cf`, on #1005's head `99e1cc2f1e27`: tree `1e240998fee4`; merged with main `bbd2fce5a` (with #961): tree `82836429c21b`, no conflict. **TAKE, withdrawn for F3 the same day:** this cure does nothing on CI's own Chrome; see "#1005's F3 again" above. The other two parts stand. The first cut, `deb80628f8d8`, is **not** to be taken: it turned `chromebookLayout.test.mjs` red here, as it did for the lane.

- **I missed the first fault.** I had passed F3 on the Chromium of this machine, which is newer than CI's. In CI's, focus does not scroll to words that are already in the window, even with the button over them, so at 633 high 78% of "Not yet. Try again." stayed hidden. A browser check here is one browser version only.
- **The cure:** after the same focus, `scrollIntoView` to the nearest edge. I measured where the result lands at six window sizes, with a short, a middling and a very long result, under both rules: 36 places. Only two change, and they are the two where the button lay over the words: 22% seen becomes 100%, and 89% becomes 100%.
- **The answer box's edge:** the blue now has a name set where the box is drawn. High contrast still puts its own on the field inside.
- **The list journey's student:** no check changed. The student used before has a decluttered screen, which has no number buttons.
- **Run by me on the merged tree:** the accessibility cases, 65 of 65; `showTheStep`; 1,202 related tests, 0 fail; ledger 0 on both trees; lint 0; the same 98 jobs. On the first cut, whose files for these are the same: the dark mode certification passes and the list journey gives 77. The F3 case is red without the cure.
- **Not run:** CI's own Chromium, and the full suite. CI on #1005 is the proof for the first.

### The accessibility set on main `d2dd8fd1da66`

From `claude/lane-accessibility-fixes` at `5b96b62412aa`. All three **TAKE**s stand; these replace the earlier cuts.

| Patch | sha256 | Tree |
| --- | --- | --- |
| Group 2, student screens | `81132b7973c3` | `70dc87e98a7f` |
| Group 3, plan supports | `be67c36ac7d3` | `abac1df446a6` |
| `TOOLS-CLEAR-OF-FRACTION`, on W and the class choice (audit nine's, tree `ec6839da7693`) | `f34c8ab0158a` | `296e466caef2` |

- Every tree is as stated, and no added or removed line outside the ledger's records differs from the cuts I took.
- On the last tree: 65 of 65 accessibility cases, ledger 0 from main in one step, lint 0, the same 98 jobs.
- The merges since the firm base put nothing inside a part Q hides, and no new student text has a fixed size. The new line "MathMaster can't be reached right now" stays on a decluttered screen. Main has not changed the files of the Language tools fix.
- Not run: `readAloudTranslate`, related platform tests, the full suite.

### #961 and its step check on main `2c5031b6b`

Both **TAKE**s stand. I rebuilt both trees with the frame lane's steps and got what it stated: #961 with `JOIN-961-after-set-A.patch` (`b4270192d265`, read here for the first time: three ledger entries and nothing else), tree `42987e660e8a`; then `CORRECTIONS-STEP-CHECK` (`d17b47ad33e8`, the file I took), tree `9d21a04da739`. Every line outside the ledger's records is #961's own. Ledger 0 at each step, lint 0, the same 98 jobs, `showTheStep` passes, 21 step tests pass. `secureExamNavigation` and `secureResults` are the lane's to run on this tree: main changed `SecureMathAnswerField.jsx` and `SecureExamContainer.jsx` since my own runs.

### New student view: the Tools sheet closes first, and the way on is whole (question frame lane, switch off)

On the firm base with the places lane's files 21 to 45 (tree `1a39e4fe77a2`, rebuilt here). **TAKE both.**

| Patch | sha256 | Tree |
| --- | --- | --- |
| `46-TOOLS-SHEET-CLOSES-FIRST` | `76288d78a549` | `56df60d1bf38` |
| `47-05-I-way-on-is-whole` | `082d27eb3ba8` | `9d543f05f046` |

- **The fault and the fix (46).** On a phone, Escape from the calculator left focus nowhere. The sheet now closes as the press goes down to the tool, before the tool hears it.
- **Can a tool lose its press that way?** No. I opened every tool of two questions in the phone's sheet by Enter, by finger, and most by Space and with Enter held down, before and after: 34 presses each. The only change is the calculator's focus, now on Tools in all four ways. More's menu closes on a press elsewhere or Escape, not when it loses focus, so its item is still there for the press.
- **Faults of mine:** the old handler turns both calculator checks red; 05-I's rule taken out turns its check red. `flushSync` taken out turns nothing red: between a real press's two listeners the browser already lets React draw. It is a safeguard for a press made by a script, and harmless. Not owed.
- **47 against the cut audit eleven took** (`6fe081a065a1`): every line outside the ledger is the same.
- **Run here:** `newStudentViewQuestion` 287 of 287; `newStudentViewFrame`, 100 checks; off build identical, 805 files; 274 tests in 23 related files, 0 fail; ledger 0 after each; lint 0; the same 97 jobs. No full suite, as the integrator asked.
- **Raised, there before 46:** a key held down goes on into what opens next. Enter held on Calculator in the sheet can end in the Scratchpad.
- **The join with the accessibility groups** clashes in ledger records and in `tests/browser/newStudentViewBarText.mjs`. Whichever lands second is cut again.

### #971, the state test wording, joined on the firm base

`STAAR-WORDS-join-firm.patch`, sha256 `142b3d43e71f`, on `0ebb7031917e`, tree `4d06c4e72454`. **TAKE.** All 28 changed lines outside the hunk records are the same as in the pull request, and the same nine files change; the records kept both sides. No new use of the old words has come onto the base in `src` or `functions`. 543 related tests, 0 fail; lint 0; ledger 0; the same 97 jobs; workflow files parse. The owner's yes to the words is Q353. The full suite is the lane's: 23,269 pass, 0 fail.

### The accessibility groups on the firm base, with two browser cases made steady

Base `0ebb7031917e` (tree `62ee00308b54`). Both **TAKE**; these replace every earlier cut.

| Patch | sha256 | Tree |
| --- | --- | --- |
| Group 2, student screens | `3713db813b64` | `6d1deff789f4` |
| Group 3, plan supports, on group 2 | `e24ada3aaa0e` | `98a0776913a0` |

- **What differs from the cuts I took:** four lines in two browser test files. No product line and no ledger line.
- **None of the four loosens a check.** F3 waits for the question's Language tools row, and F41-more for the tries left, where each waited a set time; what they check is the same. F41 now also looks for the reason for a skill, which I had raised.
- **Run on both groups:** 57 of 57 cases; ledger 0 on each; lint 0. F41 goes red when the reason is shown, and F3 when the result's scroll margin is taken out. F3 and F41-more passed three runs of three with five busy programs beside them on four cores.
- **Raised by the lane, not built:** in My Math Path the Language tools row can arrive after a student has answered, and then moves the page down by 52 px. It was there before these patches.
- **Full suite, the lane's report, not run by me:** on the earlier cuts at `c8c7f3daa0b0`, group 2 alone 23,248 pass, both groups 23,252 pass, 0 fail and 2 skipped in each, each run in two parts. None on the firm base.

### New courses: the grid's numbers on a phone (`PRECALCULUS-F4B-GRID-ON-A-PHONE`, behind `NEW_COURSES`, off)

sha256 `b8c6e0b7818a`, on PRECALCULUS-F4-WAVES (tree `cb3c5e562299`), tree `94e07d079bbe`, 5 commits. **TAKE. One test is owed before the courses are turned on.** It settles both things I raised on F4.

**The final cut is `2393a480533e`, tree `47a6247cc809`: TAKE, and the owed test is in it.** It adds tests only: one question with numbers in the thousands to each browser check, and what each sent to its platform test. Both browser checks pass at five sizes, and the four faults that stayed green below now go red, with a fifth, the piecewise graph's frame. Lint 0, ledger 0. What follows was read on `b8c6e0b7818a`.

- **Off:** the build is the same as the base's, 784 files.
- **Numbers, measured by me** at 1366, 768, 390, 360 and 320 wide, on seven questions, two of them mine with numbers in the thousands: 11.9 or 12.0 px on every phone width, none touching another, none outside the drawing. Turned sideways, the same. On a crowded axis fewer numbers stand, counted from zero.
- **Pressing the grid:** the drawing's frame now moves to make room for wide numbers, so I pressed 72 places on each question at each width. All 2,520 landed on the right point.
- **Owed: a browser question with numbers in the thousands.** Leave the new room out of the press in `WaveGraph.jsx` and, on such a graph at 320 wide, 64 of 72 presses land a whole square off. A student would be marked on that point. The code is right today; every test and both browser checks stay green when it is broken, because no stock question has numbers that wide. The same goes for `PieceGraph.jsx`.
- **Ten faults of mine:** six red. The four green ones are the room in each tool's press, the wave's frame, and the foot in the wave's press.
- **Run:** `waveGraph` and `pieceGraph`, five sizes each, in GitHub's font; the 38 printed questions; 329 tests in 34 related files, 0 fail; lint 0; ledger 0 against main's merge base; the same 99 jobs. The full suite is the lane's: 22,351 of 22,353 pass, 0 fail, 2 skipped.
- **Test names removed:** 0; added: 3. The two entries that left the list in `pxFontSizeRatchet.test.mjs` make that test stricter.
- **Not checked:** the join with today's main, a real phone, Safari, a screen reader. The numbers do not grow with larger text, as on the platform's other graphs.

### The accessibility groups on main after set A, `e583a335b045`

`3641bbfb520f` is dead: LATE-ANSWERS-ON-RESULTS was cut again (`770f174d30e3`). I built the new main and got the stated tree. It differs from the old one in four files, one plan page and three test files, and my two cuts touch none of them.

| Patch | Applies | Tree | Verdict |
| --- | --- | --- | --- |
| Group 2, `a5d3027cc1f9` | unchanged | `9a3cbcf6471d` | **TAKE** stands |
| Group 3, `fb148c0fe2df`, on group 2 | unchanged | `e9ca59d3a5e4` | **TAKE** stands |

Ledger 0 for both together; the 36 platform tests of the changed files pass. The rules test in it was not run, and the browser checks below were not run again. #993 adds a test file after #992, so these trees change once it is in.

**With #993 in** (main `6bb850097`, set A then gives `62ee00308b54`, as stated): both cuts still apply unchanged and both verdicts stand. Trees: group 2 `8fe9a47148b8`, group 3 `a625bd6f51cc`. Ledger 0. The only difference from the base above is one integration test, `studentMovedTest.test.mjs`, which I did not run.

### The accessibility groups on the new main after set A, `3641bbfb520f`

The integrator put #992 and LATE-ANSWERS-ON-RESULTS (`11ef2f871f7b`) in after #991. I built that main from its parts; #992, the late answers patch and set A gave the stated trees. My two cuts for `c8c7f3daa0b0`:

| Patch | On `3641bbfb520f` | Tree | Verdict |
| --- | --- | --- | --- |
| Group 2, `a5d3027cc1f9` | applies unchanged | `fdbfc6a8c428` | **TAKE** stands |
| Group 3, `112062bee0e0`, on group 2 | **needs a join by hand** | `a0546c52dff4` with my join | **TAKE** once the lane cuts it to that tree |
| Group 3, cut again, `fb148c0fe2df`, on group 2 | applies | `a0546c52dff4`, the same as my join | **TAKE** |

- **What clashes:** two switch ledger records and no code, `StudentAssignmentResult.jsx.json` and `StudentGradeCenter.jsx.json` under `docs/plans/switch-ledger/src/components/student/`. Keep every entry of both sides, in key order: 14 and 16 entries. `git apply --3way` joins the second by itself.
- **The join loses nothing:** outside the ledger all 839 changed lines of group 3 are the same, and so is every changed line of the late answers patch in `src` and `functions`.
- **Run on the joined tree:** 57 of 57 accessibility cases; `reviewMyWork` and `studentResultUpNext`, which hold the late answer scenes, pass; 1,271 related tests, 0 fail; ledger 0; lint 0; the same 97 jobs. No full suite, as the integrator asked.
- **The late answer text with larger text and a decluttered screen on:** measured on the joined tree at 1366, 390 and 320 wide, in the review of answers, the result page and Grades. The sentences, buttons and labels grow by 20%, nothing is cut off or runs off the side, and none is inside a hidden part. The heading "Waiting for your teacher" takes the size the grade had there, partly from the screen's width; the test page does not start the app's text size watcher (`src/main.jsx`), so its full growth was read in the code, not measured.
- **Test names removed** (the new count): group 2, 0 of 25,196; group 3, 0, with 5 added. No test file is deleted. Counted by the text of each `test(` and `it(` line under `tests/`.

### Accessibility groups 2 and 3 for main after polish set A

From `claude/lane-accessibility-fixes`, for the main whose tree is `c8c7f3daa0b0`. That main does not exist yet. I built it from its parts (main `8397800f1`, #990, #991, #955, #960, #962, set A) and got the same tree.

| Patch | sha256 | Tree | Verdict |
| --- | --- | --- | --- |
| Group 2, student screens | `a5d3027cc1f9` | `f11c885eca22` | **TAKE** |
| Group 3, plan supports, on group 2 | `112062bee0e0` | `4c770121009f` | **TAKE** |

- **What differs from the cuts I confirmed:** group 2, no line outside the ledger's records. Group 3, only `WeeklyPathGoalPanel.jsx`, its browser case and one sentence of the note.
- **The join by hand is right.** Set A shows "Practice for this skill is being prepared" in the place of a session's reason, with no Start button. A decluttered screen hides the reason and keeps that sentence. Without it the card would give no way on and no cause.
- **What is new on that main, against Q and M:** nothing set A or the five pull requests add sits inside a part that Q hides. The new "Correct" on a right answer a student comes back to is outside those parts. No new text on a student's screen has a fixed size. Of the other twelve open pull requests I looked at, one changes a file Q marks (#934, held) and none adds a word with a fixed size; Grab the Graph's two names inside the drawing follow the drawing, as every graph does.
- **Run by me on both groups:** 57 of 57 cases; 3,951 related tests pass, 0 fail, 2 skipped; ledger 0 on each; lint 0; the same 97 workflow jobs. The case goes red when the sentence is hidden.
- **Raised, not owed:** no case notices if a session's reason line stops being hidden. F41 looks for "Recommended for you" and "and says why", not for the reason itself.
- **Not run:** the full suite. The lane's was still going on these trees.

### Accessibility groups 2 and 3 on main `45f9341d7`, and larger text on its own

From `claude/lane-accessibility-fixes`. Every sha256 and tree matches the lane's. **The three verdicts stand on these bytes; use these, not the cut below.** The owner's yes is needed as before.

| Patch | sha256 | Tree | Verdict |
| --- | --- | --- | --- |
| Group 2, student screens | `56185882ee3f` | `eff513fbc4b7` | **TAKE** |
| Group 3, plan supports, on group 2 | `80609b81dd52` | `f57dfe9b6a0d` | **TAKE** |
| Larger text alone, M with N, on main | `26052c613b56` | `ffed40eb3b7b` | **TAKE** |

- **What differs from the cut I took,** compared by my own script: in groups 2 and 3, no added or removed line outside the ledger's records. In the third file, the lines of M and N are the same ones, with one block in another place because the two are now one file.
- **Larger text alone was new to me without group 2,** so I ran it: the lane's cases, 30 of 30; related tests, no failure in 647 files. Holding M and N in one file also settles the rule that they go out together.
- **Groups 2 and 3 together on the new main:** 57 of 57 cases; 6,445 related tests pass, 0 fail, 2 skipped.
- Ledger 0 on each of the three; lint 0; the same 97 workflow jobs. The full suites are the lane's: 23,004 and 23,001 pass, 0 fail. Its run of group 2 alone was still going.
- **Landing:** group 3 holds M and N too. If larger text goes first, group 3 has to be cut again without them.

### Accessibility groups 2 and 3, cut again on #928 `6dd58cbca` (main `df50a21a8`)

From `claude/lane-accessibility-fixes` at `339629474904`. Both files, all 17 single patches and every tree match the lane's.

| Patch | Verdict | What is owed |
| --- | --- | --- |
| `A11Y-GROUP-2-STUDENT-SCREENS` (`955894485553`, tree `6e1f6130b9e4`) | **TAKE**, with the owner's yes | Nothing. |
| `A11Y-GROUP-3-PLAN-SUPPORTS` (`09f4b5986494`, tree `c66e076e03df`) | **TAKE**, with the owner's yes, N and R included | Nothing. |
| M, larger text, alone (`9e4887f6378c`, tree `f711f7b75b9a`) | **TAKE**, with the owner's yes; the audit of M is finished | Nothing in the patch. M and N go out in one release: without N, a true record of larger text would later be shown as "Buttons were larger; the question was not". |

- **What differs from the cut I took:** outside the ledger pages, every added and removed line of group 2 is the same. In group 3 only `WeeklyPathGoalPanel.jsx` differs, the join the lane named.
- **What a teacher sees there:** with the three supports on for the student, and with none, the same page: main's sentence for a teacher and all three "Recommended" lines, at 1366 and 390. Only a signed-in student's page can hide or grow anything.
- **N and R read:** nothing stored is changed. The three sentences on earlier records are the ones on Q184, and are added when a record is read. A new record says the text is larger only when the page really is. Audit six took these same bytes. I did not run the rules tests.
- **Run by me on both groups:** the lane's browser cases, 57 of 57 in one run. The six larger text cases on M alone, 6 of 6. 6,681 pass, 0 fail, 2 skipped in the 669 test files that touch these screens. Ledger 0 on group 2, on M alone and on both; lint 0; the same 97 workflow jobs, one more step. Full suites are the lane's: 22,895 and 22,899 pass, 0 fail.
- **My walk:** Home, Assignments, a question, Grades and My Math Path, light and dark, 1366 and 390, with all three supports: nothing scrolls sideways, no page errors, and the page goes back exactly when they are taken away. My Rewards was not walked.
- **Faults of mine:** 4 of 5 red. The green one gives a wrapper on My Math Path its old extra size again; I saw no words there that take their size from it.
- **Built files that differ from #928:** group 2, eleven files besides the manifest: the question engine, the App script and stylesheet, the STAAR section, step algebra, My Math Path and its player, the Live Challenge student screen, the tool shell stylesheet, the main stylesheet and the test cycles model. Group 3, eighteen besides the manifest, and one new, `largerText`: the student screens named above, the support report, the case review and the stylesheets.
- It joins cleanly with #978 and `SECURE-ONE-SLIP-2`, `STEP-BOX-CURSOR` and Grab the Graph.

**Raised, not caused by these patches:**

1. **On a phone the "Language tools" button touches the bottom of a fraction in the task** (corrected: I first wrote that it covers it). At 390 and 360 wide there is no space between it and the 8 of "Write 6/8 in lowest terms". `TOOLS-CLEAR-OF-FRACTION`, above, puts it right. It is so on main today, for a student with no support too. It needs its own fix.
2. **The new student view would grow text twice.** Its switch is off, so nobody sees it. Its stylesheets write their own larger sizes (14 becomes 17), and M grows the page by a fifth on top: 20.4 where 16.8 is meant. Those rules must go before that view is turned on.

### Grab the Graph, cut again on main `df50a21a8` (five patches, switch `GRAB_THE_GRAPH` off)

From `claude/lane-build-grab-the-graph` at `bb3ca6b7e`: 01 `66e413fc7cf4`, 02 `10d44b485a0c`, 03 `75ce6a2a3659`, 04 `c47b180284d1`, 05 `0efda4d7e61a`. End tree `037d5bb1bd40`; all five trees are the lane's. **TAKE, all five, in order, switch off.**

- **Who accepted what.** I had taken only 05. Audits two and ten read 01 to 03 and audit eleven the screens of 01, 03 and 04, on older cuts (`b5f1e00a8a3e`, `35f2d278e973`, `2350efb2d4fc`). So I compared with those, not with the cut just before this one.
- **The difference from those cuts:** in 01 and 03, one record in one ledger page (its place in the list). In 02, no added line at all. **The app's code, its tests and its browser check are line for line what they took.** 04 and 05 are the same files.
- Audit two asked for the message after Submit and the hints to be put back: that is patch 03, and it is here.
- **On the joined tree:** the switch-off build is the same as main's, 793 files. Grab the Graph's own browser check passes with the switch on. 3,286 of 3,286 tests in the 298 files that touch it, the lab, the workflows or the build settings. Ledger 0, lint 0. The workflow files parse: the same 97 jobs, one more step. The full suite is the lane's: 22,911 pass, 0 fail, 2 skipped.
- **Not checked:** touch dragging, a real device, a screen reader. Turning the switch on is a separate question for the owner.

### Found on main: on a secure Test, typing in "First, show the step" can change the graded answer

**A fault on main `60a4f37aa`, not in any patch here. It can turn a right answer into a wrong one.** Found by following the one failure of the secure driver ("rise -2" recorded as "-1") that the question frame lane saw once, and that is in my own earlier log too. That check is not flaky: it was seeing this.

- **What happens.** The answer box opens as soon as the step is complete, and takes the cursor at that moment, even while the student is still typing in Rise or Run. What they type next goes into the answer box. If the step becomes incomplete (a number cleared, or only "-" typed) the box closes, and it takes the cursor again when it reopens.
- **Seen, 4 of 4 times:** the student has answered slope -2, which is right. They go back to Rise, clear it and type -12. The step is saved with rise -1, and **the answer is saved as -22.**
- **Seen in 23 of 24 runs:** a first Run of 12 is saved as run 1, and the 2 goes into the empty answer box. With 40, 150 and 400 ms between keys, at 1366 and at 390 wide.
- **Where.** `RichQuestionRuntime.jsx:494`: `autoFocus` is true for the open part while `walk.focus === 0`, and the box is mounted new each time the step opens it. A box that opens because of the step should not take the cursor.
- **Who can meet it.** A secure Test question whose part has a `checkpoint`. A teacher's imported lesson may carry them. In the repository, only one question in a teacher import file does. Whether any class has one in a Test, I cannot see from here.
- **The question frame lane found the same fault by itself.** With its steps (Rise -20, Run 10, real keys at 180 ms) I saw it 6 of 6 times: Run keeps 1 and the 0 is saved as the answer. Its fix is in its full run. The lane reports that on main the pair of numbers and the table row also lose their last digit into the answer; I have not tried those two yet.
- **By reading only:** the pair of numbers and the table row steps open the box the same way. The DOL screen (`MultiAnswerGrader.jsx`) moves the cursor only when the student changes part, so it should be safe. My Math Path opens the box from the "Check my step" button. The steps and My Math Path were tried later; see the fix, below. The DOL I have still only read; the lane typed it and reports it keeps every key.

### The follow-up: resuming a Test while the student is away (`SECURE-ONE-SLIP-2`)

sha256 `62ff6d40b65a`, on `SECURE-ONE-SLIP`, tree `217d5f1a1e6e`. **TAKE, nothing owed.** One line of code, and the tests I asked for.

**Cut again, words only: `0fedc7699972`. The TAKE stands. The lane's full suite, with #978 on `df50a21a8`: 22,902 pass, 0 fail, 2 skipped.** The ledger's record and one line of its note now name the owner's yes (Q447); the code and the test are the same. On main `df50a21a8`, after #978's patch, the tree is `30825102b2a8`, as the lane says; ledger 0, its 7 tests pass.

- **Real keys, a paused Test resumed by the teacher while the student is in a new tab, then the student comes back:** without the patch, 2 of 3 runs counted a new slip and paused again at once. With it, 0 of 3.
- My fault from last time (a copy from the menu close to a slip not counted) now goes red: eight of eleven. The other three change next to nothing a student could do.
- 1,699 tests in the 145 files about secure Tests pass; ledger 0, lint 0, workflow files parse. The full suite is the lane's: 22,562 pass, 0 fail, 2 skipped. I did not run the whole secure driver on this one.
- The 750 ms rule stays as it is, by the owner's answer (Q424).

### One slip in a secure Test is one warning (`SECURE-ONE-SLIP`, no switch)

sha256 `cc273bb1642f`, on main `60a4f37aa`, tree `5cdca29054b5`. The owner's yes: Q403. **TAKE.** One test line is asked for, and does not hold the merge.

Real keys in Chromium on a virtual screen, warnings counted on main, then with the patch:

| What the student does | Main | Patch |
|---|---|---|
| One new tab, back after 0.2, 1, 3 or 8 seconds | 3, paused | 1 |
| One new tab, not back yet | 2 | 1 |
| Escape, then a new tab | 3, paused | 2 |
| Two new tabs | 3, paused | 2 |
| Three new tabs | 3, paused | 3, paused |
| Another program and back; twice | 1; 2 | 1; 2 |
| A new tab, then Ctrl+C 0.4 s after coming back | 3, paused | 2 |
| Five new tabs, each 0.3 s after the last | 3, paused | **1** |

- **The late full-screen message.** The lane had it only in its unit tests. Here it came on the way back in several runs, up to 8 seconds after leaving, and was still the same slip.
- **Leaving again at once.** The last row is the price, and the owner has accepted it (Q403). If it should ever be closed: after a return, let a hidden tab always count, and join only the lost focus and the full-screen message. A hidden tab is never an echo of coming back.
- **One send for each slip, where there were three.** A failed send is not tried again, on main or here. The three went within 30 ms of each other, so they would mostly have failed together.
- **Other checks:** secure driver 637 of 637; 1,698 tests in the 145 files about secure Tests; ledger 0, lint 0, workflow files parse. In the build, one chunk and the manifest differ. The full suite is the lane's: 22,561 pass, 0 fail, 2 skipped.
- **Eleven faults of mine, seven red.** Of the four that stay green, three change next to nothing a student could do. **The fourth is the line asked for:** if a copy, cut or paste from the menu stops counting near a slip, no test sees it. The test presses only the keyboard shortcut. The code is right today.
- **Raised, the same on main:** if the teacher lets a student continue while the student is still in another window, what the browser says on the way back counts as a new slip, and at the limit that pauses the Test again. Shown with made-up events only. Starting the logger as "away" when the page is hidden or has no focus would fix it.
- **Not checked:** a real Chromebook, Safari, Firefox.

### Escape closes the graphing calculator from its own button (`GRAPHING-CALCULATOR-ESCAPE-FROM-ITS-BUTTON`, no switch)

`85092c2c0569`, on main `498674247`, tree `5382b2d6fa30`. **TAKE.** The owner's yes is in (Q370). Nothing is owed.

- **What a student sees:** on a question, pressing Escape right after opening the graphing calculator closes it, even before the keyboard has moved into it. Today that first Escape is lost.
- **The two things I was asked to look at hardest:**
  - *It opens in the same drawing as the press.* With that put back as it was, the lane's check goes red.
  - *A secure Test behaves exactly as before.* Its new checks pass on the patch and on main's calculator alike, 649 of 649 on each, at laptop and phone size. With the line that keeps the new listener out of secure Tests removed, they go red.
- **Planted faults:** 5 of 5 red, the two above and three more: no listener, the page behind also hearing the key, and the listener never taken away.
- **Its browser check** passes in GitHub's font. 926 of 926 related platform tests pass. Lint 0, ledger 0, workflow files parse, 97 of 97 jobs and no step lost.
- **Build:** 789 files; only the calculator's own file and the file list differ. Nothing is added to the first load.
- **With the other two Escape patches** (the four-function calculator, and the secure Test prototype): all three apply together, ledger 0, lint 0, 702 of 702 related tests, and both calculators' browser checks pass.
- It touches no answer, no grade and no rule about who has a calculator.
- Not run by me: the full platform suite, a real Chromebook.

### Grades 6 to 8, patch 8: 60 money questions (drafts, all inactive)

`GRADES-6-8-8-money`, second cut `13e573d591da`, tree `1aefcc2a4b06`, on patch 7's second cut. Drafts and one test, no app or server code.

**The fifth cut (`733cf3021dbf`, tree `2e7858f10164`): TAKE.** The lane's full run is clean: 22,502 of 22,504 pass, 0 fail, 2 skipped. One condition is left, before any of it is switched on: a person checks the facts. A fact check by the legal research lane made some statements more careful. I read every changed question again: each has one fair answer, and no key or number moved in a question that was kept. Taking Scholarship out of the two questions about need is better than what I had passed. The hardest sentence is now "By law, which one must be off most credit reports by now?"; a grade 6 teacher may want a look at it. Ledger 0, lint 0, 187 of 187 tests in its own file. I read the words only and did not draw this cut on a screen; its tables are the ones I drew before.

**The fourth cut (`5acdfd42939f`, tree `9b2522e9be0d`): TAKE,** once the lane's full suite is clean and a person has checked the facts. All three points below are fixed. I read the six questions that changed. The debit statement now says the money leaves right away, which is not so of a check. Three questions in 7.13D were rebuilt to use the hours in a month, 120 or 160, so they can be done by hand; each is plain and has one answer. Ledger 0, lint 0, 370 of 370 tests in the money, picture and display files.

What follows is about the second cut: **TAKE WITH CHANGES: three questions need their words fixed.** The answer keys are audit ten's, and the facts are for the person the owner named (Q363).

- **Owed 1, two fair answers:** `8.12E good-and-bad`, the version about paying by check. "You owe nothing later. But you need enough money in the account now." is keyed for the debit card, and is just as true of a check. The hint "Each statement is true of one way to pay" is then not so. Name something only a debit card does, such as the money leaving right away.
- **Owed 2, a hint that points the wrong way:** `6.14A feature-match`. Its table has the banks across the top and the features down the side. Both hints tell the student to find the *column* about what the student does. It is a row. "New card" also needs a word in the note: it is the fee for a new card.
- **Owed 3, "often" is not "every month":** `6.14A fee-waived` says the balance "often gets that low", and the answer charges all 12 months. Say that it gets that low every month.
- **The three standards the lane asked about:** I read all 11 statements in 6.14B, all 11 in 6.14G and all 10 in 8.12E's sorting question. Each has one fair answer. The two grant statements say the money comes from the government for need, which is enough to rule out a scholarship.
- **Wording:** a grade 6 student can follow almost all of it. Hardest: "How many years of the new job until the extra pay covers the training?" (6.14H). Try "How many years of extra pay will cover the cost of the training?" In 7.13B, "on some months" should be "in some months".
- **Tables:** I drew 180 questions at 1366, 390, 360 and 320 wide with 100%, 150% and 200% text. At normal text every table fits at 390 and 360. With larger text, or at 320, the wide ones scroll inside their own box and the page never scrolls sideways.
- **Raised, not owed:** grades 6 and 7 have no calculator. `7.13D` asks for sums such as a year of costs divided by 2,080 hours, by hand; someone who teaches grade 7 should say if that is fair. Some tables write 27,000 and others 1400.
- Ledger 0, lint 0, workflow files parse, 393 of 393 tests in the picture, display and money files. Not run: the full suite.

**The third cut (`f74ba7afb5df`, tree `3dce3ba9c847`):** `6.14A feature-match` is a new question, so owed 2 is gone. It now gives the balance and the ATM visits and asks which bank can be used for the lowest fees. It has one fair answer, its table fits at 390, and "Must keep" is explained under it. It takes more steps than any other in the set, but each is plain. Owed 1 and 3 are still open in this cut, which was made before they reached the lane.

### A tap of Escape stays in a secure Test (`EXAM-ESCAPE-KEY-PROTOTYPE`, a prototype, not for merge)

`e51148274bc2` from the accessibility lane, on main `498674247`, tree `ac2dd3cac6cb`. The question it answers: can a tap of Escape close the calculator without leaving full screen, with no new way to leave a Test uncounted? **Yes, in Chromium on Linux. TAKE as a prototype to try on a Chromebook, with two changes to its check page first.** A merge would need the owner's yes.

- **How I pressed the keys.** Playwright's own key presses never leave full screen, so I sent real ones from outside the browser, to a normal Chromium window.
- **Stays in, nothing counted:** a tap, ten quick taps, four holds of one second each, and a tap with the review or the question list open.
- **Leaves, and counted, the same as main:** a 3-second hold, F11, a new tab, Escape held while pressing F11 or opening a tab, and another program taking the keyboard (the lane had not tried this one). I found no way to leave that is not counted.
- **The code:** the counting is untouched. The page asks for the Escape key only, and gives it back when full screen ends.
- **The three Chromebook steps** in its README, followed exactly in the made-up school: each does what it says, and the 3-second hold shows "Stay in the test window. That counted" with "(1 of 3)".
- **Its own numbers:** 1,692 related platform tests pass. Its browser check passes, and fails on main's code as it should. Lint 0, ledger 0, workflow files parse, 97 of 97 jobs and two steps more. One built file and the file list differ.
- **The longer secure Test check** (`secureExamNavigation.mjs`): three runs on the prototype, one with a failure (636 of 637: the points kept beside a slope answer were not the ones expected), then two clean runs of 637. One run on main, clean. It is about dragging points, which this patch does not touch, but I have not found its cause.
- **Owed on the check page, 1:** if the Chromebook keeps Escape for itself, the page never hears the key and stays in full screen. It then waits at "Now tap Esc once, quickly." for ever, and the README's table has no row for it. After about ten seconds it should say that no key arrived, and what that means. This is the case a Chromebook is most likely to add.
- **Owed on the check page, 2:** a short press that leaves full screen at the hold step is reported as "Both worked: a tap stays, and holding leaves.", beside "left full screen after 0.0 seconds". It should ask for a hold of a second or more before it says so.
- **Both fixed in the lane's next cut of the page** (`963001aa1227`). I drove it with real key presses: with the key kept from the page it says so after ten seconds and offers Finish, and a short press that leaves is reported as a short press. The normal run, no lock, a refused lock and a permission question still end as they should.
- **The longer check again:** a second clean run on main, so two of two there and two of three on the prototype.
- **Not tested by anyone yet:** a Chromebook, a managed one, or kiosk mode.

### Grades 6 to 8, patches 6 and 7: questions that now have their picture (off, or drafts)

On main `d542afea7b2f` with patches 1, 2, 3 and 5. Both sha256s (`b9c68b8ad7f2`, `1e732d3dc485`) and trees (`af7808b964df`, `abe3b92dc572`) match. Ledger 0 and lint 0 on each, workflow files parse. Off build: 783 of 783 files the same as patch 5's. All 180 tests in the picture and display files pass. The answer keys are audit ten's.

The lane's full run on patch 6: 22,207 of 22,209 pass, 0 fail, 2 skipped. On patch 7's third cut: 22,315 of 22,317 pass, 0 fail, 2 skipped. **So both are a plain TAKE.**

**Both are now TAKE, together with patch 7's third cut (`0a67ab4b7f89`, tree `f502911ad4b8`), once the lane's full suite is clean.** All three things below are fixed there. Patch 6 is unchanged (`b9c68b8ad7f2`) and may land first: nothing shows until the switch is on, and the switch waits for all of them.

- I drew 210 cases again at the same widths and text sizes, now with patch 2's displays too: 1,908 drawings. The two titles and the last label are whole. Both of my screen reader faults are now red, and so are the other nine I ran again. Off build: 783 of 783 files the same as patch 5's. 418 of 418 tests, ledger 0, lint 0.
- **Raised, not owed:** at 200% text on a 360 or 320 screen, in GitHub's wide font, "Drama" in `7.6G fraction-of-total` still reaches a little past the right edge, and "Comics" in `bar-total` comes against the 0 beside the axis. The code guesses a letter's width as 0.62 of its height; words with a "m" are wider. Every letter can still be read.

What follows is about the first cuts: **TAKE WITH CHANGES** for both, three small things, none in a question's answer.

- **Owed 1 (patch 6, words cut off with large text).** The title under the two box plots in `7.12C overlap-interpretation`, "Minutes to get to school", loses its first and last letters: at 320 wide with 150% text, and at 360 and 320 with 200%. In the histogram of `6.12B shape-symmetric` the last label, "40–49", is cut at the right edge: at 320 with 150%, and at 390, 360 and 320 with 200%. Wrap the title as the graph titles already are, and keep the last label inside. The drawing code is patch 2's; these are the first questions I saw reach it.
- **Owed 2 (patch 7, a test for what a screen reader is told).** I made the hidden table say a point was one mark further on than it is, and then made it name the wrong box in the set diagram. Its tests stayed green both times. A student who cannot see the picture has only that table, so the test should work out the answer from it too.
- **Owed 3 (patch 7, one rule).** The server says it refuses points that touch, but it lets two lettered points stand half a mark apart. On a line with 21 marks the letters print on top of each other at every width but a laptop's, and there too at 150%. No draft question does this. Refuse lettered points closer than the letters are wide, or raise the limit.
- **What reads well:** I drew 126 questions, three draws of each, and eleven pictures at the limits, at 1366, 390, 360 and 320 wide with 100%, 150% and 200% text: 1,152 drawings measured. Apart from the above, no word leaves its picture or touches another, except a made-up name of eighteen W's. I also looked at them on a phone screen in light, and at one of each new kind in dark and in a contrast theme. Shaded parts, plus and minus chips and points can all be told apart without color.
- **Every question needs its picture,** with one exception that was so before: `8.11A causation-error` can be answered by knowing the rule. The right answer moves from draw to draw in the set diagrams, the shapes and the scatterplots.
- **Raised, not owed:** in `8.11A association-description` "Nonlinear association" is offered and is never right. In `7.4C ratio-must-hold-everywhere` and `7.4A check-every-step` the last row is always the one that breaks, so a student who meets either twice can answer without the table.
- **Planted faults in patch 7:** 10 of 12 red; the two green ones are owed 2.
- Not run by me: the full suite (the lane's was still running), a real screen reader.

### Written opinion: the design "an unfinished answer uses no try" (Q364, no code yet)

`docs/plans/2026-12-24-unfinished-answer-uses-no-try.md` at `4665179d2`. **Good to build once four things in it change.** The main rule is right: name a missing part only from the question the student has, never from the key.

1. **One line lets the answer out again.** "Work that is right as it stands is never refused. Where the server finds it right, it counts." So an empty excluded-values box is accepted when there are none and refused when there are some. The refusal tells the student there are some, and costs no try. The corners of a region work the same way. **Whether an answer is finished must not depend on whether it is right.** An empty "Excluded x-value(s)" box is always unfinished, even when the rest is right. Test 4 ("right work is never refused") should then mean work with every needed part filled.
2. **The graders' "complete" is used elsewhere.** When an assignment closes, `responseCheckpointFinalizer.mjs` marks saved work only if the grader says it is complete. If "complete" changes to match the new rule, a student whose saved work is all right, with that box empty, is marked at the close today and would not be then. Keep the new rule as its own function and leave the graders' "complete" alone until the owner chooses, or say plainly that the close changes too. Test 2 ("the two always agree") cannot hold for those two graders without this change.
3. **Partial credit: I advise B, not A.** A student who cannot do one part of five would never use a try, so would never see the worked solution or move on as someone who tried. A only helps at the close, and today the close does not mark unfinished work on purpose ("a deadline never invents an attempt from work the student had not finished"). B lets the student decide: "Submit it unfinished — uses a try". It keeps the owner's rule, because no try is used without the student saying so. It is the owner's choice.
4. **Test 3 needs a harder case.** Use two keys that differ in how many things there are: excluded values or none, three corners or four, two arrows or five. Compare the whole reply each time: the words, the tries, and whether it was accepted.

**The next version (`756148481`): the first, second and fourth points are answered, and the owner chose A (Q374), marking unfinished work at the close.** My B stays as a question for the owner. The new section "When the assignment closes" is right that nothing is marked twice, a blank stays blank and a submitted try stands. It needs three more lines before it is built:

- **What else a mark at the close does.** Today unfinished work leaves no trace. Marked, it also becomes evidence for the student's mastery and for common mistakes, and it counts toward finishing the classwork. One box filled out of five would then read as a wrong answer to a skill the student hardly tried. Say whether only the grade gets it, or all of these.
- **"Assignments that are already closed do not change" needs a date.** A saved draft the job has not reached yet is still waiting when the switch goes on, though its assignment closed earlier. Compare the closing time with the time the switch went on, and test it.
- **Finished work after a try.** Today the close also marks finished work saved after a first try. "If one was, its result stands" must be about unfinished work only, or those students lose that second mark.

**All three are answered in the version at `05d879367`,** each with a case of its own in test 9. Only the grade gets the mark, if the owner confirms it. The second button is with the owner (Q380). Nothing more is owed before it is built.

Two smaller points. The button's words tell a student what to do, but they still press it, so a screen reader must not hear it as switched off. And the names read aloud ("a₁") need words. The blank-answer patch must be on main first, with its own yes.

### The state test wording, product patch, recut (`STAAR-WORDS-product-main`, words only)

sha256 `db513b90dab2`, on main `498674247`, tree `82ba9e7a64aa`. **TAKE.** Nothing is owed. The words are approved (Q353); the merge is a separate yes, not yet asked.

- Against the patch I took before (`a9cb500749f5`), one line of the app differs. It now says "readiness and supporting labels not shown for this course", the words the owner asked for, and it keeps main's condition for the new teacher view. The rest is ledger records and their note.
- The sha256 and tree match. Lint 0, ledger 0, workflow files parse. 74 platform test files that touch these words: 919 tests, 919 pass.
- No grading, calculator rule or stored value changes. Not run by me: the full suite (the lane's: 22,547 of 22,549 pass, 0 fail, 2 skipped), or the page in a browser.
- Build: 789 files. Three files with the words, and the file list, differ from main's.

### The approved part of the landing files (`slice-patches/landing-approved/`, no switch)

Six files at `7c2f331ac` on `claude/lane-polish-fixes`, on base tree `70fba0babe18`, ending at `45c5951881a7`. **TAKE all six, once the rest of the queue has landed.** Six more in `landing-waiting/` go on top and end at `aee02a257dd3`, the tree I took before.

- Every sha256 and all twelve trees match the README. Files 1 to 4 are the very files I took. File 5 is the one I took without the My Math Path name fix, and nothing else is missing from it. File 6 is the one I took, moved up.
- **The owner's yes covers them.** The Q347 entry in `owner-decisions.md` approves the eight groups. Every row in the six files is on that list, and none is one of the five rows held back. The list itself says row 444 (the name fix) needs a new yes, and it is in the waiting folder.
- The tree in the middle, which will stand by itself: 29 browser checks pass in GitHub's font; 660 related platform test files, 6,758 tests, 6,758 pass; lint 0; ledger 0 after each file; workflow files parse; all 97 jobs kept, 23 steps added. First load is within its limit: student Home 690.9 KB, teacher Home 803.8 KB.
- Not run by me: the lane's full run on this tree.
- Main is now `498674247`: it has taken #964, #925 and #926, the first three of the queue. The others must land first, as the README says.

### The no-tracking test lists the maths files (`NO-TRACKING-TEST-LISTS-THE-MATHS-FILES`, one test file)

sha256 `de7dbcb41773`, on main `5083a3cd6aac`, tree `1b4ad1e129ed`. It replaces the draft below. **Written opinion: it is no weaker for its real purpose, and for packages it is stronger. TAKE, with the owner's yes.**

**Now cut on main `498674247` (`b225eccd240a`, tree `b5e6119c5e2d`): the same verdict, TAKE. The owner's yes is in (Q407).** Every added and removed line is the same as in the patch I read. One test file changes. Its 8 tests pass, ledger 0, lint 0, workflow files parse. It also applies to today's main, `60a4f37aa`, and passes there. The lane's full run: 22,551 of 22,553 pass, 0 fail, 2 skipped. The written opinion asked for in Q331 stands: no weaker for its purpose.

- **Why it cannot be weaker.** Today's patterns are kept word for word, "amplitude" among them, and the list of maths files is empty. Every shipped file is held to exactly what it is held to today. The four package files are held to more.
- I ran 56 traces, the 40 from before and 16 new. Today's test refuses 51, and this one refuses the same 51.
- Planted in the app and red: the self-hosted snippet, the `window` line, and the bare word in the server code. Faults in the test and red: a listed file that does not exist, a listed file that does not fit, the word taken out of the patterns, every file treated as listed.
- It also applies to today's main `498674247`, and passes there. Lint 0, ledger 0. Not run by me: the full suite.
- **What a listed file could still hide.** In a listed file, 22 of the 56 traces pass, such as `new Worker(u)`, `new Image().src`, `(0,eval)('x')` and `axios.post(...)`. That does not matter while the list is empty. When the wave files are added, each needs reading in full. Four more patterns (`Worker`, `Image`, `location`, `eval` in any form) would be cheap to add then.

### New courses: the two fixes to the piecewise graphs (`PRECALCULUS-F5B-PIECEWISE-FIXES`, switch off)

sha256 `bf65128a150d`, on `PRECALCULUS-F5-PIECEWISE`, tree `2f469011e69a`. **TAKE.** Nothing is owed; both things I asked for are done.

- **The sentence is now true.** I wrote a judge of my own that reads the student's points directly, and gave it 60,000 random graphs. Of the 53,456 with two heights, the old code named a wrong x in 22,486, and the new code in none. No graph with two heights was missed. The assertion the lane corrected was wrong before, and is right now.
- **The keyboard stays on the grid** after "Add a piece" and after "Remove piece 1", at both sizes, and all of the grid can be seen.
- `pieceGraph.mjs` passes four ways; 489 related tests pass; five faults of mine are all red. Off build the same, all 784 files. Lint 0, ledger 0. Not run by me: the full suite.

### Written opinion: may the no-tracking test allow the word "amplitude"? (`NO-TRACKING-TEST-ALLOWS-THE-MATHS-WORD`, a draft)

sha256 `bd5c87af4212`, on main `5083a3cd6aac`, tree `bd70cbaf6e3f`. One test file.

**Opinion: yes, in our own code it is weaker for its real purpose. DO NOT TAKE this draft.** The need is real, and a narrower change meets it.

**Where it is as strong or stronger.** The usual way in is an npm package, and there it is stronger: the bare name is refused in both `package.json` files and both lockfiles. A plain import, the company's hosts, its script tag and an ordinary call are still refused. I read seven of its published packages as text. Six ship ready-to-use code, and there the new test misses one file, a type file, that the old one catches. In the seventh, its inner core package, it misses 52 of 110.

**Where it is weaker.** I wrote 40 short traces that the old test refuses. The new one lets 31 through. The ones that matter most:

- the start of the company's own page snippet, `e.amplitude||{_q:[]}`, when its script is served from our own site;
- `const { amplitude } = window`;
- `import.meta.env.VITE_AMPLITUDE` and `process.env.AMPLITUDE`;
- `onClick={amplitude.track}` and `amplitude.init.apply(...)`;
- `<AmplitudeProvider>` and `useAmplitude()`;
- `{ provider: 'amplitude', id: '...' }` handed to a general analytics helper;
- a host put together from parts.

I planted two in `src/main.jsx`: a self-hosted snippet with a key and a collecting address, and the `window` line with `amplitude.track` handed to a timer. **Both pass the new test and fail today's.**

The note's own account of the weakness is too mild. It says code passes if it hides the company under another name. These traces name it openly.

**What I would take instead.** Keep the bare word refused everywhere, as today, except in a short written list of the maths files that need it. The lane counts six wave files. In those files, use this draft's patterns. The test should also check that every listed file exists and uses the word, so the list cannot go stale. Keep the new check on the four package files. Then nothing is weaker outside the listed files, and a new file that needs the word has to be added by hand, where a reviewer sees it. More patterns alone would not settle it: each one only catches what somebody thought of.

- I ran: the test on the patch (7 of 7), lint 0, ledger 0, the 40 traces and the two planted faults.
- Not run by me: the full suite, or the draft against the wave files, which are not published yet.
- Same before and after, so not held against the draft: `.json` files, folders named `vendor` and file names are not scanned.

The owner asked for the draft and decides on it.

### Escape on the calculator's own button closes it (`CALCULATOR-ESCAPE-FROM-ITS-BUTTON`, no switch)

sha256 `0613ca3df469`, on main `5083a3cd6aac`, tree `87778f602c43`. A plain diff: `git apply`, not `git am`. **TAKE, with the owner's yes.** Nothing is owed.

- **One built program file differs,** the one that holds the calculator (`StandardBadge`), and the build manifest. The other files are the same.
- **My Math Path and a secure test, which the lane had not checked.** I gave each real screen a question with the keypad calculator, at 1366x768 and 390x844, and held focus back. Escape closes the calculator and focus stays on its button. On main it stays open.
- On both screens: a typed answer is kept; the calculator still calculates; Enter and Space on its button work as before; Escape in the answer box leaves the calculator open; with the calculator closed, Escape is the page's again. The secure test stays in progress, with no warning and no window opened.
- The listener is on one button, only while the calculator is open, and is taken away when it closes.
- Its own check passes in GitHub's font. Five faults of mine, all red: the page hears that Escape too; it listens while closed; it is never taken away; it answers from any button; focus is dropped.
- 160 platform test files that mention the calculator: 1,904 tests, 1,904 pass. Ledger 0, lint 0, workflow files parse, all 96 jobs kept.
- Not run by me: the full suite (the lane's: 22,483 pass, 0 fail, 2 skipped), a real phone, Safari or a screen reader.

### The keyboard gate names the panel that stayed open (`KEYBOARD-GATE-NAMES-THE-OPEN-PANEL`, tests only)

sha256 `4b21ea2627eb`, on main `5083a3cd6aac`, tree `0e68cf50ad37`. A plain diff: `git apply`, not `git am`. **TAKE.** Nothing is owed. No file of the app changes.

- **The same scenes pass and fail.** I ran all six shards twice, with the patch and with main's own sweep and gate: 12 runs, 114 scenes each way, all pass. In the reports, everything measured on the 857 panels and every figure the gate reads is the same; only element numbers and clock times differ.
- **It fails where main fails, and says why.** With the calculator's Escape taken out, both fail `literal:typed` once; the patch adds that "Calculator" stayed open, with its times and where focus was. With every dialog's Escape taken out, both fail it twice, and the patch names "Open Work View" and "Scratchpad".
- The 159 platform tests that read the sweep, its gate or its shards pass. Ledger 0, lint 0, workflow files parse.
- Not run by me: the full platform suite, which the lane has not run either. The patch touches only the sweep, its gate and its test.

### The landing files, cut at the end of the queue, second cut (no switch)

Eleven files in `slice-patches/landing-end-of-queue/` on `claude/lane-polish-fixes` (`6f051fa3f`), on base tree `312020a39693`. **TAKE all eleven, with the owner's yes, once the queue has landed.** This replaces the first cut below, which is void. On today's main use the fourth cut instead.

- Every sha256 and all eleven trees match the README; the end tree is `4733ba9462f7`. `git am` takes each file.
- **Against the first cut only the three findings changed.** The one program change is that the lane's second "no classes" message is gone from `GradeTransferCenter.jsx`. The rest is two browser checks that now look for the queue's words, one that looks for the queue's message once, and the notes.
- **All 47 browser checks pass** in GitHub's font, the three that were owed among them.
- 711 related platform test files: 7,233 tests, 7,233 pass. Lint 0. Ledger 0 after each file and on the whole.
- The workflow files parse after each file. All 97 jobs kept, no step lost, 43 added, every script is there.
- First load is within its limit: sign-in the same, student Home 690.9 KB (691.0 before), teacher Home 803.8 KB (803.4 before).
- Not run by me: the full platform run and the five walks. The lane had them running on `22ebf5423143`, one line of one browser check away.

**The queue has moved since this cut, and the set still holds.** #954 is now at `19680aa779e2`: it took the repair of two Honors browser checks, and no program code. With that, the base tree is `70fba0babe18` and the same eleven files end at `aee02a257dd3`, as the README says they would. There I ran the ledger, lint, the workflow check, the two repaired checks and the three that were owed: all pass. The lane has since updated its README for this base (`0c7a4443e`): the files are the same, and all eleven trees match my rebuild. It reports its full platform run on `22ebf5423143`: 22,758 tests, 22,756 pass, 0 fail, 2 skipped; four of the five walks were still running.

If anything else joins the queue, the trees change again and the joins need another look.

### The landing files, cut at the end of the queue (no switch)

`slice-patches/landing-end-of-queue/` on `claude/lane-polish-fixes` (`c44d380f3`): eleven files, for the main that #964, #925, #926, #958, #954, #934, #960, #962 and row 405 will leave (tree `312020a39693`). End tree `7db5d14b0eff`. **DO NOT TAKE this cut.** Three things are owed, and a new cut settles them.

1. **A silent merge.** In `GradeTransferCenter.jsx` (file 03) both sides fixed the same blank TEAMS tab, on different lines, so git kept both. A teacher with no class now reads "You have no classes yet." and under it "No classes to show. If you should have one, reload this page. If it is still not here, ask your administrator." on every TEAMS tab but Files. The queue chose its sentence on purpose (its commit `88eb62a27`: "say to reload, not that none exist"). Both sides' browser checks pass, because each looks only for its own sentence. The set's line should go.
2. **`pathGreetsByNameJourneys` is red.** The queue made a teacher's heading on My Math Path the student's name alone; the check and the note the owner reads still say "Welcome back, Oakley Garza!".
3. **`publishedComesFirstJourneys` is red.** The join in the program is right: "Published" first, then the queue's new notice. The check still looks for the old notice, "Classroom needs a mapping".

What is right:

- **The base,** rebuilt from the lanes' own recipes: every tree on the way matches. All eleven sha256s and trees match.
- Ledger 0 after each file and on the whole; lint 0. Every workflow file parses after each; all 97 jobs kept, no step lost, 43 added, and every script is there.
- **Line by line** against the cuts I approved, only the lines the lane names differ. Its joins in `LessonPreflightModal.jsx`, `NewTeacherHome.jsx`, `ClassesAdmin.jsx` and the two attendance panels read right.
- I read both sides' changes in all 21 shared files, and compared the subjects of the two sides' fixes for others that meet. The TEAMS tab is the only doubled one I found.
- **Browser checks, in GitHub's font:** the set's 43 and four more, 47 in all: 45 exit 0, and 2 exit 1 (items 2 and 3).
- Not run by me on this cut: platform tests, build and first load. I will run them on the next one.

### Two small fixes for a teacher's Home and class bar (no switch)

Each is cut alone on main `5083a3cd6aac`. **TAKE for both, with the owner's yes.** Nothing is owed.

| Patch | sha256 | Tree | What a teacher sees |
| --- | --- | --- | --- |
| `NO-CLASS-TO-CHOOSE` | `42db73ba0675` | `a625635b3bc2` | On Home, a teacher who teaches none of the school's classes is no longer told to "Choose a class above", where there is none |
| `NO-ROSTER-NOTICE-SPACE` | `2bbef1563b2c` | `54dfdaf30c5f` | A space between two sentences in the class bar's notice about a student on no roster |

- The two together give the tree the lane states, `77d02bbc640a`. Two built files differ from main, `TeacherHome` and `ClassContextBar`, and Vite's own list.
- **What the lane asked me to weigh:** the first patch also adds "or overdue path work" to the sentence that says nothing needs attention, once full records are loaded. For a teacher with no students that is true, and it is not asked of anyone else.
- In GitHub's font, `noClassToChooseJourneys` and `colleagueClassJourneys` exit 0. Each is red, at laptop and phone or for both kinds of teacher, with its old line back. The first is also red if the sentence is taken from every teacher.
- The 43 platform test files that read what they touch: 619 tests, 619 pass. Ledger 0, lint 0. The workflow files parse; all 96 jobs are kept, no step is lost, one is added.
- The lane's full run on the two together: 22,486 tests, 22,484 pass, 0 fail, 2 skipped. Neither of us ran the shared walks on them.
- **Order:** they clash with the fourth cut of the landing files in no program line, only in the workflow file, its test and one ledger record. Whichever lands second needs those joined.

### The landing files for polish batches five to twelve, fourth cut (no switch)

`slice-patches/landing-five-to-twelve/` on `claude/lane-polish-fixes` (`2af7145c8`), cut on main `5083a3cd6aac`, which has #901. **TAKE for all eight, in order, with the owner's yes.** Nothing is owed. It holds for that main only: the lane finds that file 01 clashes in `LessonPreflightModal.jsx` once #926, #958 and #954 are in, and a fifth cut would then be needed. This is the cut to land; every earlier one is void.

| File | sha256 | Tree after it |
| --- | --- | --- |
| `01-BATCH-FIVE` | `226392b17d0f` | `62cb2a9c60bb` |
| `02-BATCH-SIX` | `5c71efa8bd62` | `acc196f826de` |
| `03-BATCH-SEVEN` | `d9de767639b9` | `57c3f4cea91a` |
| `04-BATCH-EIGHT` | `c22b167b0448` | `a180bb7c624d` |
| `05-BATCH-NINE` | `88bba10bbde1` | `a27bccca5014` |
| `06-BATCH-TEN` | `f088a1223396` | `8b9b3e59086f` |
| `07-BATCH-ELEVEN` | `c087e482aa2f` | `0f3d70606498` |
| `08-BATCH-TWELVE` | `b0a8ab5d3bda` | `99ec65708efb` |

- **A fault I missed in the third cut, found by the lane.** File 07 named a workflow step "Sessions per week: each button says its own number". A colon and a space there is not valid YAML, so `student-teacher-journeys.yml` could not be read and none of its jobs would have run. I had approved it in the single patch, in the landing files and on two later mains. My runs could not show it: they start each browser check by hand, and no platform test reads the file as YAML. Main never had it.
- **What I do about it from now on,** for every patch: read every workflow file with a YAML parser, compare the jobs and steps with main, and check that each script a new step runs is there. The other patch trees I still have pass the parse; only those with this patch fail it.
- **Workflows in this cut:** every file parses after each of the eight. All 96 jobs of main are there, no step is lost, 41 are added, and every script they run exists.
- **Against the third cut,** line by line: the step's name, three lines in `TeacherHome.jsx` and one longer browser check. Everything else but ledger records is the same.
- **The join with #901** keeps both sides. A teacher who teaches none of the school's classes is still told who to ask. They no longer see an empty live room below it, which could only say "0 of 0 present students working". That is right, and it is part of what the owner is asked to approve.
- Ledger 0 after each file and on the whole; lint 0.
- **Browser checks, in GitHub's font:** 44 of 44 exit 0 on the first run: the set's 41, and `colleagueClassJourneys` (#901's), `setupGuardJourneys` and `practicePassSwitchJourneys`.
- **Platform tests:** the 560 files that name a file changed by the set or by main since `6cfea1a5890e`, or that read the workflows: 5,689 tests, 5,689 pass.
- **The lane's runs,** on this cut with batches thirteen to seventeen and row 525 on top (`ca140d18f088`): platform suite 22,567 tests, 22,565 pass, 0 fail, 2 skipped; tool tests 2,031 of 2,031; 66 of 66 browser checks in GitHub's font. All five shared walks exit 0 there too: accessibility sweep, certification, large text for teachers and for students, and forced colours.
- **Not run by me:** the full platform suite on this cut, and the five walks.

### The landing files for polish batches five to twelve, third cut (no switch)

**Withdrawn, on every main: file 07 makes a workflow file invalid (see the fourth cut, above).** What follows is the record of what I ran.

`slice-patches/landing-five-to-twelve/` on `claude/lane-polish-fixes` (`1e9160c00`), cut on main `0d0883f236ff`. My verdict then was TAKE for all eight.

| File | sha256 | Tree after it | Verdict |
| --- | --- | --- | --- |
| `01-BATCH-FIVE` | `6787c4fdecea` | `9ac518298ed2` | **TAKE** |
| `02-BATCH-SIX` | `e7cdeb87697a` | `541562147511` | **TAKE** |
| `03-BATCH-SEVEN` | `999b68700b6c` | `d55c26068426` | **TAKE** |
| `04-BATCH-EIGHT` | `6304fa157d0c` | `03045539fdd1` | **TAKE** |
| `05-BATCH-NINE` | `e8853793267e` | `7bbabddbc920` | **TAKE** |
| `06-BATCH-TEN` | `9a80f4a2c4fa` | `b7d84d4cf443` | **TAKE** |
| `07-BATCH-ELEVEN` | `2228e9246d1f` | `802219a6b9e6` | **TAKE** |
| `08-BATCH-TWELVE` | `a08ab23b18cf` | `37d0dbd9c2b1` | **TAKE** |

- Every sha256 and tree matches. Ledger 0 after each file, lint 0.
- **Two lines differ from the second cut:** the attribute moved as I asked, and that hunk's ledger key. #944's test passes, and it was not touched.
- **Full platform suite, mine: 22,344 tests, 22,342 pass, 0 fail, 2 skipped.** Parts 4, 11 and 12 of 12 ran on this cut. The other nine ran on the second cut. All 754 tests in the files that read the changed screen or its neighbours ran on this cut.
- What I ran on the second cut, in the next section, holds for this one. The lane ran three of the browser checks again on this cut: all exit 0.
- **On the newest main, `c31cb695c453`** (after #936, #941, #946 and #948): all eight still apply in order, tree `dd4ac61f770a`, and main has changed none of the files they change. Ledger 0, lint 0. The 1,184 platform test files that name a file changed on either side: 12,881 tests, 12,879 pass, 0 fail, 2 skipped.
- The lane's full run on main `0d0883f236ff`, with batches thirteen to seventeen and `HOME-LEVEL-ONLY-WHEN-KNOWN` on top (tree `fe1fadceb08c`): 22,367 tests, 22,365 pass, 0 fail, 2 skipped.
- **On main `6cfea1a5890e`** (after #952): the same eight files, no clash, and all eight trees are the ones the lane states, the last `a54c599f8698`. Ledger 0 after each file and on the whole, lint 0. That main changes none of their files; the 17 platform test files that read what it changed: 148 tests, 148 pass. **TAKE stands on this main for all eight, in order, with the owner's yes.**
- **A correction on fonts.** The polish lane found that its browser checks were drawn in Inter, not in the wider DejaVu Sans that GitHub's checks draw. Mine had the same fault, so my earlier browser runs do not count for layout, here or in the older sections of this page. Again on `a54c599f8698` with `tests/browser/support/ciFonts.conf`, and Chromium seen drawing DejaVu Sans: **41 of the set's 41 browser checks exit 0 on the first run**, and so does `setupGuardJourneys`. My own look at 390x844 and 683x384 gives the same result as before: a notice is clear of the buttons and of the "Nothing was saved" message. From now on I run browser checks with that file.
- **#901 has landed (main `5083a3cd6`), so the set needs a new cut and this TAKE does not carry over to that main.** File 01 no longer applies: it meets #901 in `src/TeacherHome.jsx` and `src/app/teacher/TeacherWorkspace.jsx`, and in four ledger records. The seven files after it stand on 01, so I could not judge them there.
- **The five shared walks:** the lane has withdrawn the exit codes it sent earlier, for the same reason, and is running all five again on this main with batches five to seventeen. **The accessibility sweep, certification and teacher large text now exit 0; student large text and forced colours have no result yet.** I ran none of them.

### The landing files for polish batches five to twelve, second cut: void (no switch)

`slice-patches/landing-five-to-twelve/` on `claude/lane-polish-fixes` (`224dadffb`), cut on main `0d0883f236ff`, which has #944. **Not ready to land. File 1: TAKE WITH CHANGES. Files 2 to 8: TAKE, but they stand on file 1, so they need cutting again with it.** I first wrote TAKE for all eight, once my full run was clean. The run found a failure.

**Owed on file 1:** #944's test in `setupEditGuard.test.mjs` ("a refused save is said in the review, which stays open") fails, on file 1 alone and on all eight. Main passes it. The test looks for `<div role="alert" data-preflight-save-problem`, and file 1 puts `ref` in the middle of that. Nothing is wrong on the screen. Putting `ref={noticesAboveFooter}` after `data-preflight-save-problem` ends it, and the test stays as it is: I tried it on all eight, and 754 of 754 tests in the files that read these screens pass.

This cut replaces the first one, in the next section.

| File | sha256 | Tree after it | Verdict |
| --- | --- | --- | --- |
| `01-BATCH-FIVE` | `2184d88da97f` | `1738ff40e34a` | **TAKE WITH CHANGES** |
| `02-BATCH-SIX` | `e7cdeb87697a` | `7ba350e4fdb3` | **TAKE** |
| `03-BATCH-SEVEN` | `999b68700b6c` | `16de684d71c5` | **TAKE** |
| `04-BATCH-EIGHT` | `6304fa157d0c` | `a9fdc0e75366` | **TAKE** |
| `05-BATCH-NINE` | `e8853793267e` | `2652f76e0b4c` | **TAKE** |
| `06-BATCH-TEN` | `9a80f4a2c4fa` | `7f1de05124ed` | **TAKE** |
| `07-BATCH-ELEVEN` | `cfde377440f1` | `aaa1d48b7e02` | **TAKE** |
| `08-BATCH-TWELVE` | `a08ab23b18cf` | `7bc9ed74ba9d` | **TAKE** |

- Every sha256 and tree matches. Ledger 0 after each file, lint 0 on the last. First load is within its limits after file 1 and after file 8.
- **Files 2 to 8 are the first cut,** line for line, outside the ledger records. So is file 1, but for its new part, its check and its note.
- **The new part of file 1:** #944 says why nothing was saved, just above the Pre-Flight buttons, and a notice covered it. Now a notice stands above that message while it shows, and above the buttons the rest of the time. I read it and tried it at 1366 by 768, 390 by 844 and 683 by 384 (the page at 200%): the message appearing, a second refusal, a longer message, and a save that goes through. The notice clears the message each time, and once the window closes the corner is back as it was. At the two small sizes I put a notice there myself, because a real one had closed by then.
- **Faults of mine:** with the lift taken off the message, the lane's check fails at all three sizes. With the lift left on the buttons as well, it passes, because the message's own lift still wins; nothing is owed.
- **Browser checks:** the set's 41 all pass on this cut, and so do #944's own two on the same tree.
- **Full platform suite, mine, on `7bc9ed74ba9d`:** 10 of 12 parts done, 1 failure, the one above. The rest ran on the third cut. The shared walks have not been run on this cut.

### The landing files for polish batches five to twelve, first cut: void

**Void since #944 landed. Kept for what I ran on the patches and the joins.**

`slice-patches/landing-five-to-twelve/` on `claude/lane-polish-fixes` (`ab3914ee2559`). **TAKE for all eight, in order, with the owner's yes.** They still apply on main `480698680928`.

| File | sha256 | Verdict | Patches, and who audited them | Tree on main `480698680928` | A program file clashes if this lands first |
| --- | --- | --- | --- | --- | --- |
| `01-BATCH-FIVE` | `95ea0af2ee84` | **TAKE** | 6, audit nine | `e3253b35ffea` | #944, #901 |
| `02-BATCH-SIX` | `93ca3c10f044` | **TAKE** | 4, audit nine | `23ca65506860` | none |
| `03-BATCH-SEVEN` | `bb98aca68acd` | **TAKE** | 3, mine | `a4ad440019da` | none |
| `04-BATCH-EIGHT` | `b80bb3edc4d1` | **TAKE** | 4, audit nine | `0095e1b32def` | #926, #901 |
| `05-BATCH-NINE` | `6c2f20d72c40` | **TAKE** | 6, mine | `885a9cd67b59` | none |
| `06-BATCH-TEN` | `8b2fa3b3d890` | **TAKE** | 6, audit nine | `e50f10696a1d` | #926 |
| `07-BATCH-ELEVEN` | `5cbaa0976bd8` | **TAKE** | 6, mine | `daeaca3bf6c4` | none |
| `08-BATCH-TWELVE` | `3443b89619e9` | **TAKE** | 6, audit nine | `93928ec137bf` | none |

- **Unchanged:** all 41 sha256 are the ones audit nine and I gave a TAKE to, second cuts included. File by file, the lines added and taken away are the patches' own, except commas and brackets in switch-ledger records.
- **The joins lose nothing:** I joined the 41 patches again myself, from the separate files. Every file came out the same as in the lane's tree `40ed712c5f5b`, but for the ledger records, which I compared line by line.
- **On today's main:** the three pull requests since `c9734b4b6bbe` touch none of the set's files. The change is the same, line for line.
- **After each of the eight files:** ledger 0, lint 0, the build works, first load within its limits, and the file's own platform tests pass. After all eight, Home is 686.0 KB for a student and 797.8 for a teacher.
- **The set's 41 browser checks** all pass on today's main, on the first run.
- No function, rule, package or build setting changes.
- **Full platform suite:** the lane's, on `40ed712c5f5b`: 22,273 pass, 0 fail, 2 skipped. Mine, on `93928ec137bf`, was stopped after 3 of 12 parts, all clean, when #944 landed; I will run it on the new cut. Not run by me: the shared walks. The lane's all exit 0, on the older main.

**#944 has landed (main `0d0883f236ff`), so file 1 needs a new cut before the set can land.** Files 2 to 8 meet main only at ledger records. The lane's list leaves #944 out. Both change the bottom of the Pre-Flight window (`LessonPreflightModal.jsx`): #944 puts its "could not save" message just above the buttons, and file 1 lifts notices to just above the buttons. Keep both, then check that a notice does not cover #944's message.

**Other open pull requests:** #925 and #934 meet it only at the workflow file, its test and ledger records. #928 and #947 meet it only at ledger records. Tried as a merge against all 28 that are open; those not named here meet it nowhere, or clash with main already.

### Home: a level only when it is known (`HOME-LEVEL-ONLY-WHEN-KNOWN`, no switch)

`54bafdab6622` (tree `b478824d1299`), on main `c9734b4b6bbe`. sha256, base and tree match. **TAKE, with the owner's yes.** Nothing is owed. The lane's full platform run that holds it, the condition I had set, is clean: 22,365 pass, 0 fail, 2 skipped (tree `fe1fadceb08c`).

A teacher's Home and live room no longer say "Establishing Baseline" beside every student. Those screens never load the levels, so it was true of nobody.

- One built file differs: `TeacherHome`. Ledger 0, both hunks box (a). Lint 0.
- I compared all the words and controls on the page, before and after: today's Home and the new view's live room, 1366 by 768 and 390 wide, light and dark. In all eight, the one difference is that line, gone from 8 students. No sideways scroll, no page error.
- The lane's browser check passes with the patch and fails in 4 places without it. The 410 platform tests in the files that name this screen or the badge pass. The full suite is not run by me.
- Raised: the check says Students "still shows a level", but every student in the test school reads "Establishing Baseline" there too. One student with a known level would prove more.
- Raised: Home never has a level to show, even after Students has loaded them. The badge's code on Home can no longer be reached. Harmless.

**Batches five to twelve, the lane's results:** the shared walks I asked for on batch eleven and `CLOSED-RECOVERY-NOT-READY` all exit 0 on the landing tree `40ed712c5f5b`, with a full run of 22,275 tests, 22,273 pass, 0 fail, 2 skipped. I have not audited that joined tree.

### New courses: Home's first load (`COURSES-FIRST-LOAD`, `NEW_COURSES`, off)

`1d1901d2a59b` (tree `2c17d6a0d669`), on `PRECALCULUS-E3-ENDINGS`. sha256, base and tree match. **TAKE.** Two things are owed before the switch goes on, neither before this lands.

With the courses on, Home no longer carries the sentences of the 106 Geometry and Precalculus standards. A student's browser fetches them when one is first read.

| Home, gzip (limit 693.0 KB) | Off | On, before | On, now |
| --- | --- | --- | --- |
| This patch's own base | 692.6 | 697.8 | 694.8, **over** |
| Joined with main `c9734b4b6bbe` | 688.3 | not measured | **690.4** |

- **Land it on a main that has #937** (`9354c60a3`), as today's has. #937 made Home smaller. Without it, this patch's own CI step fails.
- The off build is the same as its base, all 784 files. Ledger 0, lint 0. No baseline is raised.
- `newCourseStandards`, `exactAnswers` and `planeFigures` pass on this exact head, as the lane asked.
- The real app, courses on: an Algebra student's Home and My Math Path never ask for the sentences, at 1366 and 390 wide. A teacher's Home brings them.
- The sentences arriving while a student is on My Math Path: 177 of 177 elements stay, and the focus stays.
- The Pre-Flight worker is built with the full standards, so it needs no fetch.
- CI: 24 of main's last 300 changes touch the job's files, as the lane says. Another 48 change CI itself, which runs every job.
- Ten faults of mine, nine red.
- Full suite, the lane's, on this tree: 22,289 tests, 22,287 pass, 0 fail, 2 skipped. Joined with main `c9734b4b6bbe`, the lane's: 22,391 tests, 22,389 pass, 0 fail, 2 skipped. My own on this tree, in 12 parts: 22,289 tests, 22,287 pass, 0 fail, 2 skipped, the same count.

**Owed before `NEW_COURSES` goes on.** The lane has built both, as `NEW-COURSES-LIVE-TITLES`, not delivered yet:

1. **A skill's title can stay blank.** `getSkillGraph` (`functions/shared/pathSkillGraph.mjs:76`) copies the sentence into a list kept for the life of the page. Built before the sentences arrive, its titles are empty and stay empty after. I reproduced it in Node with the browser's version of the standards. Only teacher screens print that title (the Path simulator, Curriculum Pacing), and they wait for the sentences, so it needs a student's page to build the list first and a teacher to sign in without a reload. Reading the title when it is asked for would end it.
2. **A test that App is never remounted.** Giving App a new key when the sentences arrive replaces 174 of 177 elements and loses the focus, and every check stays green: the lane's browser check opens a question page of its own, not App. The code is right today.

### Geometry on paper, and the proof fixes (switch off)

From `claude/lane-new-courses-geometry-precalc-calculus`. Both sha256 and trees match, on GEOMETRY-A6 (tree `328b87835be3`). The marking under `functions/shared` is audit ten's.

| Patch | Verdict |
| --- | --- |
| `GEOMETRY-A7-PRINT` `99d77211a4a6` (tree `06c806b6f93e`) | **TAKE, together with `GEOMETRY-A8`,** which makes the change owed |
| `GEOMETRY-A8-AUDIT-FIXES` `9d47aefdf10d` (tree `cd7e9ddcbd1e`), on `NEW-COURSES-BROWSER-CHECKS` | **TAKE** |
| `GEOMETRY-B3-AUDIT-FIXES` `09db71c6c847` (tree `e5f112cc9ec4`), on A7 | **TAKE** |

**A8 pays what I owed A7, and the tests I asked for.** I printed ten figures of my own in all three copies and had every number read on the laid-out pages: small, far from the origin, wide, tall, all negative, on half units, and reaching 1,200. All whole, none over another. I also looked at the key's ten pages.

- Ledger 0 against main, lint 0, 95 of 95 related tests, `newCourseWorksheet.mjs` and `proofBuilder.mjs` pass. The off build is the same as its base, all files, on this exact head.
- Six faults of mine, four red. Green: the two axes' ranges swapped, and the numbers starting one step too low, outside the grid. The code is right in both. Raised: a test that each number stands inside the grid would hold them.
- Raised: a corner's name can cover a number on an axis, when the corner is beside it. And the lane's own note: a figure moved by 1 unit prints its corner names over each other.
- Full suite, the lane's: 22,285 tests, 22,283 pass, 0 fail, 2 skipped. Not run by me.

**Was owed on A7: some printed grids cannot be read.** When a figure reaches 8, 9 or 10 from the origin, the paper's x-axis says "-12.864107", "-10.720089" and so on, one number printed over the next, and its lines are not on whole numbers. A student cannot read a corner from it. It is on the student's copy and the key.

- **Cause:** the grid is asked for a line at every unit, then widened to the paper's shape. A window of -8 to 8 becomes 25.3 wide. Over 24 lines, the printer gives up on the step and cuts the width in twelve.
- **How often:** question 9 of the 10 in the Shapes on the Plane lesson, and 3,000 of 3,000 figures I made with the item maker, 1,000 in each tier.
- The lane's browser check prints one such question and passes: it looks for corners outside the grid, not at the numbers. A test that every number on the axis is whole is owed with the fix.

The rest of A7 is right. I looked at the pages. The proofs, their tables and the pictures are clear, and no student copy holds an answer. My faults, 7 of 8 red. The green one makes the number of empty lines equal to the length of the proof, which tells a student how long it is: one test asked.

**B3 does what I asked for on GEOMETRY-B and C.** ↑ takes the keyboard with the line, Remove and Add leave it on a Statement, and proof 2 is described with its marks.

- I moved the keyboard 252 times, 108 of them on a browser slowed six times: it was where it should be every time.
- In short windows Given and Prove can be read now. At 1280x585 they were under the bottom bar for most of the page.
- **Asked: two things in its browser check.** It stays green when the fix for short windows is taken out. And it failed 3 of my first 10 runs, on where the keyboard is, while a full suite ran beside it; 14 later runs of that part passed. It reads the page the moment after the key. Let it wait for the answer.
- Raised: at 1366x625, a common Chromebook window, the picture now scrolls away on the test page.
- For both: 77 of 77 of their platform tests, ledger 0 against main, lint 0, both browser checks pass. Not run by me: the off build and a full suite. The lane's: 22,250 tests, 22,248 pass, 0 fail, 2 skipped.

### Lesson and My Math Path content, patches 6 to 15 (no switch)

From `claude/lane-content-fixes`, on the exam patches. All need the owner's yes. Changes to answer keys and marking are audit ten's.

**I passed a wrong worked answer.** `CONTENT-FIXES-4-EXPLANATIONS` (`fe6c079eb7ba`) must not land: my TAKE on it is withdrawn. In Absolute Value Transformations Bridge, practice question 8 gives each student their own numbers, but the worked answer said "The maximum is 6" to everyone. Audit two found it. I checked that each sum was true, not that it was about the student's numbers.

**The eight files for pull requests (`PR-1` to `PR-8`), read 23 December.** They replace the patches in this section and the exam ones, on `main` `06dfdc163` with #931.

- **All eight: TAKE, with the owner's yes.** The lane's full run on the last tree: 22,560 tests, 22,558 pass, 0 fail, 2 skipped.
- All eight trees match, the last `3068b8144`; ledger 0 after each, lint 0.
- I merged main into the tree I had audited and compared. Besides the ledger and the rebuilt release identity, only two files differ: the lesson above, and its new test. So the verdicts below hold for the eight files.
- **`PR-3-WORDING-AND-EXPLANATIONS` (`be117d605e63`): TAKE,** with the owner's yes. The answer now names the student's own endpoints and maximum.
- My own check of every lesson question that draws its numbers: 413 questions, 30 versions each, 12,390 in all. No worked answer is the same for two different answers, all 7,260 sums I could read are true, and no blank is left unfilled. On the old text the same check finds the fault.

| Patch | Verdict |
| --- | --- |
| `6-OWN-POINT` `e163e8e30a12` with `15-MARKED-POINT` `b17f68882a36` | **TAKE, together.** The lane's full run with 15: 22,493 tests, 22,491 pass, 0 fail, 2 skipped |
| `7-AXIS-STEPS` `7636f45679b1`, `8-ROW-ORDER` `15c990d873d0` | TAKE |
| `9-HINTS-ALGEBRA` `fe41a86407b3`, `10-HINTS-ACT-TSIA2` `a208902aa63f` | TAKE |
| `11-HINTS-SAT-1` `01c1708596c0`, `11-HINTS-SAT-2` `fa018c109685` | **TAKE, only together with 16** |
| `11-HINTS-SAT-3` `1e028b0f60e2`, `-4` `e2e21190bdd4`, `-5` `551ab87b8dbf` | TAKE |
| `12-NUMBERS` `805410aeafb7`, `13-EMPTY-BOXES` `5f488a4d4872`, `14-TOOL-TESTS` `5fd4ec307bad` | TAKE |
| `16-HINT-WORDS` `67dce39eb362`, on 15, tree `fcce8f2f513e` | **TAKE.** The full run on `PR-8` holds it |

**16 pays what I owed.** The three hints below now fit every number drawn, and so do two I had only raised. Five hints change and nothing else in the questions. The test I asked for is in. Ledger 0.

**Owed until 16: three hints that do not fit all the numbers drawn.**

- SAT-1, `sat:A.11B:product-exponent-law`: "Write out what each power means. How many x's are multiplied in all?" The exponents run from -8 to 8, and nobody can write out a negative number of x's.
- SAT-1, `sat:A.11B:quotient-exponent-law`: "Each x on the bottom cancels one on the top. How many are left?" The same.
- SAT-2, `sat:A.3B:ccmr-challenge-reverse-rate-from-change`: "How much did the output grow…" The rate runs from -8 to 8, so in about half the draws it falls. "Change" fits both.

What I ran:

- **All 836 hints**, read beside their question and answer. None is over 20 words or two sentences, and none gives the answer. The hint patches change only the hints and the version number of each family.
- **In the browser,** two of the changed lesson questions, given to a class and opened as a student, by keyboard, at 1366 light and 390 dark. The marked point is refused as already tested. A point outside the region is refused with the reason. A right one is accepted. On the graph that counts by 1 and 5, the arrows reach every point asked for. No page errors.
- On a secure Test the two new sentences never show: they come after the line that holds the verdict back.
- **6 changes marking in lessons already given out,** and says so: a student must now place a point of their own.
- Ledger 0 for each patch, lint 0, build 0, 447 of 447 of the changed tests.
- Faults: thirteen planted, two of them badly, so they count for nothing. Ten of the other eleven are red. **Asked: a test for the green one,** the sentence on screen that says a point is not a solution.
- Not run by me: a full suite on 6 to 15, a list of the built files that differ, and `8-ROW-ORDER` in a browser. The lane's full run on 2 to 13: 22,460 tests, 22,458 pass, 0 fail, 2 skipped.

Raised, not owed: once a point is placed, the instruction in the enlarged view no longer says it must be a solution. `sat:A.3B:psda-greatest-interval-rate` says "how much y rises" where y can fall. One TSIA2 hint says "car" for the question's "vehicle". The ASVAB option "added, not multiplied" still has the error tag for a ratio turned over.

### Batch eleven of polish fixes, six patches (no switch)

From `claude/lane-polish-fixes` (`0218925d5`), each alone on main `2e9ff54b9`. All six are visible, so each needs the owner's yes. **The full run is clean, theirs and mine: 22,206 tests, 22,204 pass, 0 fail, 2 skipped.** Theirs is on tree `43d47ba90ebd`. I could not fetch that tree, so I joined the 25 published patches of batches seven to eleven myself (each sha256 as published, my tree `a7e98bcf0b55`) and ran on that: the full suite, ledger 0, lint 0, and all 25 browser checks, each at both sizes. When the patches land one by one, five switch-ledger files need both sides' records kept: `ClassesWorkspace`, `SignInAccess`, `AttendanceHistoryPanel`, `LiveAttendancePanel`, `StudentsRoster`. Batches eight and ten are not mine to give a verdict on.

| Patch | Verdict |
|---|---|
| `SESSIONS-PER-WEEK-NAMED` `17cf9bfd0aa0` | **Withdrawn** (23 December): it makes a workflow file invalid. Cut again as `d39c6ecd2c2c` |
| `BELL-TIMES-FOLLOW-THE-DAY`, second cut `08e235ba3fb2` | **TAKE**. The first cut (`4d94343c80f1`) is void |
| `AWARD-BUTTON-SAYS-AWARD` `a6dbbea1e9be` | **TAKE** |
| `CONVERSATION-NAMES-THE-STUDENT` `d2e0e45f45be` | **TAKE** |
| `STATUS-UNDER-ITS-HEADING` `5fb38ff024f3` | **TAKE** |
| `PREVIEW-SECTION-NAMED` `f7a3e1b3a1fa` | **TAKE** |

**The second cut pays what I owed.** Tree `f43560115dd3`, ledger 0, lint 0, one built file differs. Its browser check now presses Clear and passes at 1366 and 390; with the first cut's line put back it is red at both. The lane had not tried other days, so I did, on the laptop: Thursday, Friday, and a Saturday, which has no A or B day. After each press the times are for the day the page names; where it names none, they stay.

**Owed until then: "Clear Today Override".** On a Wednesday, an A Day, I pressed "Use B Day Today" and then "Clear Today Override". The page says "Wednesday, Dec 16: A Day", and the times below are B Day's. Before this patch those two presses ended on A Day, so the patch makes this one new. It is the fault its own note describes: times for one day typed into the other. Clearing must move the times to the day the pattern gives. On a Friday that gives none, they can stay. The browser check should press Clear too.

- All six shas and trees match; ledger 0 and lint 0 on each, and on the six joined. The join needs both sides kept in the shared CI files. On the join all six browser checks pass at 1366 and 390, and 925 of 925 related tests.
- Files that differ in the build: one screen's own file for each patch. `CONVERSATION-NAMES-THE-STUDENT` also changes `teacherPanels`.
- Nine faults of mine, eight red. Green: once a send has failed, "Retry" can stick on the button when the teacher then removes the reason. The code is right; no check holds it. Raised, not owed.
- The lane could not make the bell page open on the wrong day, and nor could I: after saving B Day and reloading, it opened on B Day.
- Not run: the full suite, the new teacher view, dark, a real award (the test school has no server for it).

### Batch nine of polish fixes, six patches (no switch)

From `claude/lane-polish-fixes` (`fcf79b5ce`), each alone on main `2e9ff54b9`. **TAKE for all six, with the owner's yes.** Nothing is owed. The lane's full run on batches seven, eight and nine together (tree `d3d7c27cdc2d`): 22,194 tests, 22,192 pass, 0 fail, 2 skipped. It holds the void first cut of `CLOSED-RECOVERY-NOT-READY`, not the second.

| Patch | Built file that differs, besides the list of files |
| --- | --- |
| `LABEL-BESIDE-ITS-BOX` `7cef6ad5f5bb` | the question screen |
| `NEEDS-REVIEW-AGREES` `bea0ca7c4cf4` | grade transfer history |
| `PATH-GREETS-BY-NAME` `747a3a769da1` | the students list |
| `CLASS-PAGE-FOLLOWS-THE-BAR` `0ba8571d9c2e` | the Classes page |
| `NO-SEARCH-NO-MATCH` `98bc248c2ffa` | sign-in access |
| `FIND-WITH-AND` `f5154e7e89d1` | the new view's list of places |

- sha256 and trees match; ledger 0 and lint 0 for each. Read in full: no score, rule, export or stored value changes.
- All six joined by hand: ledger 0, and all six browser checks pass. **They do not go on top of each other as they are:** each adds a line at the same place in the CI workflow and in its test. Keep every line.
- "y =" beside its box: at 1366, 820, 390 and 320 wide, and at 1366 with text twice as large, the answer box has the same place and size as before. Only the label moves. Dark. The question I opened was already answered, so I did not see a long answer in the box.
- The Classes page: a teacher whose classes have no records of their own keeps today's behavior, by reading.
- Six faults of mine, five red. **Asked, not owed:** a test that Find still looks for a word with a mark inside it, such as "warm-up". With such words dropped, every test stays green. The code is right.
- Not run by me: a full suite; Administration's Accounts & sign-in, which shares the code of `NO-SEARCH-NO-MATCH`. The lane did not open it either.

### New courses: their browser checks in CI (CI and tests only)

`NEW-COURSES-BROWSER-CHECKS` (`064eaaf7f5fd`), on `BLANK-SUBMIT-NEW-COURSES` and then `GEOMETRY-C2`: **TAKE.** This is the CI workflow I asked for. No file under `src/` or `functions/` changes, so no build can differ.

- Both trees match: `1e8f26185474`, then `350b374a9b8e`. Ledger 0 against main, lint 0, 116 of 116 of the CI tests.
- All five checks pass here, in about 8 minutes in all, one after another. Its 14 runner minutes is a fair estimate. **The workflow itself has not run on GitHub,** for the lane or for me.
- `diagramLooks.mjs` now sees faint lines: with mine at 35% it stops at once and says "a line is 2.14 to 1".
- Seven faults of mine, six red. The green one lets a step fail quietly (`continue-on-error`). No test forbids that in any workflow here, so it is raised, not owed.
- **The lane asked me to judge what does not start it on a pull request.** I agree with leaving out `QuestionEngine.jsx` and `vite.config.js` while the courses are off: no student or teacher can meet the fault, and the push to main runs everything. By my count of main's last 300 changes it would have run on 17, and on 42 with those two.
- **Said now, in `PRECALCULUS-E3-ENDINGS`** (`b4b601e85956`, tree `90b27bf9daf6`, on `GEOMETRY-A8`): **TAKE for my part,** one paragraph of `docs/ci.md`. It names all six files left out and says to add the four answer screens before the switches go on. No screen changes. The rest is marking, audit ten's. The lane's full suite: 22,285 tests, 22,283 pass, 0 fail, 2 skipped.
- **Was asked, not owed: the note names two files, and there are more.** The exact answers are typed on `MultiAnswerGrader.jsx`, `PathSessionPlayer.jsx`, `PathResponseFields.jsx` and `secureAnswerEntry.js`, and none of them starts it either. With those four it would have run on 28 of 300. Say so in `docs/ci.md`, and add them before the switch is turned on.
- The lane's full suite: 22,282 tests, 22,280 pass, 0 fail, 2 skipped. Not run by me: a full suite.

### New courses: a blank Submit (`NEW_COURSES`, `SHAPES_TOOL`, off)

`BLANK-SUBMIT-NEW-COURSES` (`adaa36ace8ab`): **TAKE,** after `BLANK-SUBMIT-SPENDS-NO-TRY`. The one line it takes out under `functions/` is a comment.

- I built its base myself from PRECALCULUS-E2 and the two blank-submit patches. Four ledger files need joining, as the note says. Both trees match: `be5b235f05fe`, then `a6afba7cd9ef`.
- Off build: 784 of 784 files the same as its base. Ledger 0 against main, lint 0, 88 of 88 of the tools' tests.
- **My finding is fixed.** An unfinished rule pasted into the empty box leaves Submit closed, and it now says so.
- **The Proof Builder's lost keyboard was partly a real fault,** not only a busy machine as I had put it: "Add a line" could leave the keyboard on nothing. It is fixed, with a test that is red on the old timing.
- Browser checks for shapes, proofs (twice) and exact answers pass, by keyboard, at 1366 and 390.
- Six faults of mine, five red. The green one is the line moved up in "put in order"; the lane says itself that this half has no test.
- The lane's full suite: 22,280 tests, 22,278 pass, 0 fail, 2 skipped. Not run by me: a full suite, the emulator, a screen reader.

### Batch seven of polish fixes, three patches (no switch)

From `claude/lane-polish-fixes` (`ae46d04b6`), each alone on main `e9327740c`. All need the owner's yes. The lane's full run is still to come.

| Patch | Verdict |
| --- | --- |
| `RECOVERY-SAYS-THE-CAP` `2388f236dbd7` | **TAKE.** Full run clean (batch nine below) |
| `TEAMS-TAB-WITHOUT-CLASSES` `4647690e3357` | **TAKE.** Full run clean (batch nine below) |
| `CLOSED-RECOVERY-NOT-READY`, second cut `04d653f0c27a`, on main `2e9ff54b9` | **TAKE.** Full run clean (see batch eleven). The first cut (`3c2cfda8d2c9`) is void |

**The second cut pays what I owed.** For the class the box now says "The final submission date has passed, so Recovery is closed.", which students already read. Beside one closed student the old sentence stays. Tree `8e6578b9dc1d`, ledger 0, lint 0, 687 of 687 tests. Its browser check now also opens a lesson with a finished Recovery, and passes at 1366 and 390. Two more faults of mine, both red. Two built files differ: assignment details and the box; Pre-Flight's own file no longer does. The lane's full run now going holds the first cut, so it does not count for this one.

**Owed until then: one sentence that could be untrue.** On a closed lesson it says for the whole class "The final submission date passed; the original stands." If a student finished a Recovery in time, their original does not stand. In the test school the first patch then says, a few lines below, "Recovery 100% recorded at the 90% recovery cap". A Recovery held for the teacher's decision is not settled either. Beside one student for whom it closed, the sentence is right. For the class, say only that no student can start or finish a Recovery now, and test it on a lesson with a finished one.

What I ran:

- Trees and sha256 match, and the ledger is 0 for each. **They do not go on together as they are:** all three change the same lines of the CI workflow and its test, and the first and third the same ledger file. I joined them by hand, keeping every line: ledger 0, lint 0, 691 of 691 tests, and all three browser checks pass on the join, on a laptop and a phone.
- Built files that differ, besides the list of files: one for the first (assignment details), one for the second (grade export), three for the third (assignment details, Pre-Flight and the box they share).
- **The numbers in the first patch are the student's own:** the same rule, the same limit saved when they started, the same original as on the student's panel. No score changes.
- The closed box on a lesson with two finished Recoveries, and on one with a held one, opened by keyboard, dark, at 1366 and 390.
- TEAMS for a teacher with classes: the "no classes" line never appears while the screen opens.
- Nine faults of mine, eight red. The green one changes nothing a teacher can see.

Raised, not owed: a student given more time is seen only after "Show who can recover" is pressed. Until then the box says "Closed" for them too. Also, if a reduced workload leaves the original without a score, the first patch would write "(original null%)". That text is the server's own, and I did not find a student it happens to.

### Accessibility: the gaps found while writing the report (no switch)

From `claude/lane-accessibility-fixes` (`cdf48eefc`), three patches on main `2e9ff54b9`. Together they give tree `1ba53f0976e3`, as the note says. Ledger 0 for each, lint 0, 33 of 33 of the changed platform tests. **The last two were cut again** (`64bbd598f`, tree `65f6ee1f9c93`) with the three tests I asked for; only three test files differ, and 34 of 34 pass. The lane's full run on the three is still to come.

| Patch | Verdict |
| --- | --- |
| `A11Y-CERTIFY-SIGN-IN`, second cut `c549086bb10b` (tests only) | **TAKE.** The lane's full suite on the three (tree `73d1e44c145d`, which I get too): 22,165 pass, 0 fail, 2 skipped |
| `A11Y-LESSON-NOTES-PDF-TEXT`, fourth cut `bd630bf6358f` | **TAKE,** with the owner's yes. Full suite clean. The third cut (`cb65c1e72ae1`) is void: the lane's full suite found it fails `outboundServices.test.mjs`, which I had not run. The one change since adds `purl.org` to the names that are never contacted. `reference` is the right kind: it appears once, as the XML namespace of the PDF's title record. Alone it is tree `0109c881c310` on the lane's base `e9327740c`, and `a7e38158fa1c` on main `2e9ff54b9`, where all three together are `375a38cb4f9f`; ledger 0 on both, 136 of 136 related tests on the join |
| `A11Y-REPORT-GAPS`, second cut `465365946652` | **TAKE,** with the owner's yes. Full suite clean. The three also go on newer mains: `c9734b4b6` (tree `3ec101158824`) and `5e709c6d2`; no full suite there yet |
| `STAAR-WALK-WAITS-FOR-ITS-QUESTION` `0fae14defaa9`, on main `c9734b4b6` (tests only, one line) | **TAKE.** The STAAR walk could take question 3's plane for question 4's. Five walks side by side: on main 2 of 5 failed for me, with it 0 of 5. It can still fail: with a question 4 that draws no plane it is red. Ledger 0, lint 0; it goes on `5e709c6d2` too |

**Certify sign-in.** The first cut (`da0a73f7a9cc`) is void: one platform test started a browser run by importing its driver, so it could never pass in CI. The second cut reads the driver as text. The certification of the sign-in screen, run by me: 6 states, desktop and phone, 0 violations.

**Lesson notes as a PDF with text.**

- The first cut (`fafba95c3dce`) is void: its text font was not in the file, and its map from codes to characters was not valid. The second cut holds a small font of blanks and a valid map.
- I gave it awkward notes: Spanish, Chinese, an emoji, brackets, backslashes, a system of equations, an empty bullet and more than 230 different characters. Title, language, order and text all come out right.
- The PDF/UA-1 checker now reports one thing: the file does not say that it is PDF/UA. The lane left that out on purpose. **The report must not claim PDF/UA.**
- The first cut's text also read correctly in Chrome's own PDF engine and two other readers. I read the second cut in Chrome's engine again. Nobody has tried Acrobat or a real screen reader on it.
- Seven faults of mine, five red. The two green ones are text placed upside down on the page, and a page whose marks point at another page's parts. The third cut has a test for each.

**The report's gaps.**

- Marks that pulsed without end now stop. All eight are done in under five seconds, by my own sum. The low clocks keep one class for their last ten seconds, so by the code the pulse does not start again each second. I did not watch one in a Live Challenge.
- The area model names its wrong cells in words. **The lane asked if this gives anything away. It does not:** the words use the same list as the red edges and show only when they do.
- Its browser check passes, 3 of 3. Six faults of mine, five red. The green one, the short sentence shown when every cell is wrong, has a test in the second cut.
- Raised: when every cell is right and only the product is wrong, the message still opens "Multiply the signs and the numbers".
- Not run by me: a full suite, a list of the built files that differ, and the area model in dark or on a phone.

### Precalculus: what E and B2 owed (`NEW_COURSES`, off)

`PRECALCULUS-E2-AUDIT-FIXES` (`6095c64cbea3`), on GEOMETRY-B3 (tree `e5f112cc9ec4`), gives tree `2ee79ff58285`. **TAKE** for its screens and the switched-off build. The marking is audit ten's.

- **All I owed is paid, on both patches.** My Math Path, a Live Challenge round and a Test's Corrections now take their keys from the question's words. A test holds that an import keeps the setting for naming lines. The sentence that said the tick "cannot change" is gone, and the tick is grey where Pre-Flight knows a student has work.
- **Seen on a phone:** sin θ made with the keys alone, on My Math Path and in Corrections, with the line about how to write the answer under each.
- Off build: 783 of 783 files the same as its base. Ledger 0 against main, lint 0. The seven changed test files, 56 of 56. The browser checks for exact answers and for the worksheet pass.
- Nine faults of mine on the screens, eight red. Asked, not owed: in Corrections, a hint sent by the server should win over the general line. That code is right, but nothing tests it.
- The lane's full suite: 22,261 tests, 22,259 pass, 0 fail, 2 skipped. Not run by me: a full suite, and the Live Challenge box in a browser, which the lane has not run either.

### Fourth batch of polish fixes, eleven patches (no switch)

From `claude/lane-polish-fixes`. Every hash and tree matches; each patch's ledger exits 0 on its own base. All eleven are marked as visible changes, so all need the owner's yes.

| Patch | Verdict |
| --- | --- |
| `LIVE-TILE-MATH` second cut `5726c7b2cbe4` (tree `dcab0ae0a46d`) | **TAKE** |
| `NO-STAMP-OVER-ANSWER` `59c3babfa76a` | TAKE |
| `REVIEW-FILLED-EXAMPLE` `dbdd30f679a1`, after `COMBINED-FOURTEEN` | TAKE |
| `WEEKLY-PATH-WEEK` `c0412f64e661` | TAKE |
| `PLAIN-HOME-WORDS` second cut `97a2faaba1da` (tree `f58fb566498f`) | TAKE |
| `GAME-OVER-PRIZE-LINE` `13d29cf32939` | TAKE |
| `SIGN-CHART-WORDS` `7b59f650e0d6` | TAKE |
| `REGRESSION-HEADER` `571af19472cd` | TAKE |
| `INTEGRITY-BOX-AFTER-WORK` `38f7f453e619` | TAKE |
| `WEEKLY-PATH-READY` `073c3d9efe22` | TAKE |
| `PRINT-FROM-DARK-THEME` `2b35d3573a92` | TAKE |

**`LIVE-TILE-MATH`, second cut: what I owed it is done.** Over 6,294 prompts in the lesson files and banks, whole and at 80 characters, no price is lost. Lines that still show code fall from 617 to 346, and a fraction with a root or a power reads as one. Its browser check, tests, ledger and lint pass. Raised: a template not yet filled in, with an odd number of blank prices, still loses its end. `PLAIN-HOME-WORDS` changes only its browser check, which passes and now names the old heading.

**The first cut (`1d9591b26ca5`), now void: a price cuts the question off.** A tile drops everything from an unpaired "$", taking it for half a formula. "Diego and Isabella each have $40 left. Diego still saves" reads "Diego and Isabella each have…", on screen too. Main shows the whole line. By my count 25 of the 2,239 questions in the lesson files do this. An amount of money must stay; a rule that leaves a "$" followed by a plain number alone passes the patch's own five tests and kept the prices I looked at. A test with one price is owed with it.

Raised on that first cut: a fraction with a root or power inside it reads wrongly ("\frac√2x²"), and 90 of the 2,239 still show some code. Main shows code there too.

- **Together** on main `5f52032a5` with the fourteen: the source joins by itself; only the ledger's records, the workflow and one test's list needed joining. Lint 0, build 0, their unit tests 332 of 332. After the join two hunks of `adaptivePreview.js` need new ledger records, because two patches change the same lines.
- On main `e9327740c`, `COMBINED-FOURTEEN` itself no longer applies: `docs/plans/switch-ledger/src/App.jsx.json` is there already.
- All eleven browser checks pass on the joined tree. First load is within the baseline, with none raised. 22 built files differ and one is new, each a screen named above, a file that loads one, or the shared style sheet.
- Fifteen faults of mine, at least one for each of the eleven patches: fourteen red. The green one put back the old heading "Live classroom ready" on Home. Asked, not owed: one line that holds the new heading.
- Weekly Path does not flash "could not be read" while it loads. A session already opened loses its Resume button if its practice is not published; the app refused to open it before as well.
- Nothing graded changes in any of them.
- Not run by me: a full suite on this batch. The lane's: 22,161 tests, 22,159 pass, 0 fail, 2 skipped, with batch three.

### Honors: Save Setup stays grey on an existing lesson (reproduced for the integrator)

- **It reproduces, and #918 did not cause it.** Same result on main `e9327740c` with #918's switch off, on it with the switch on, and on `0ea178906a32`, before #918: "1 thing still to fix", before and after a new due date.
- #918 takes away the AI button, so the ways left are writing the questions or using an outside AI.
- It needs a lesson that lacks Honors depth in an Honors class. Two such lessons were blocked. Three that have the depth could be saved, and so could one of the two in a Standard class.
- Create refuses such a lesson for an Honors class, so I put it there by editing the made-up school's data. How a real one gets there I did not find.
- Way round today: Dates & Classes, on the same menu, saves the new date.
- **For the fix:** with `setup-edit-guard` in, a lesson with student work cannot change its questions, so this review could never be saved. A review of an existing lesson should block only on what the teacher changes.

### Geometry diagrams in every theme and on paper (tests only)

`GEOMETRY-C2-DRAWING-LOOKS` (`62787c03604e`), on GEOMETRY-C (tree `d3e06851cab7`), gives tree `d99d98965b0d`. **TAKE.** No product file changes.

- Its check passes here: ten looks on screen and four printed copies, with the lane's numbers. Ledger 0, lint 0.
- Two faults of mine, both red: a fixed grey for angle marks, and every line at quarter strength. The second is caught only on the printed copy, because the check on the screen reads color and not opacity. Raised, not owed.
- No workflow runs it yet, nor the two other drivers of the new courses. They should be added before the switch is turned on.
- Not run by me: the full suite. The lane's: 22,152 pass, 0 fail, 2 skipped.

### Geometry: naming the earlier lines of a proof (`NEW_COURSES`, off)

`GEOMETRY-B2-PROOF-LINES` (`03cce235b997`), on PRECALCULUS-E (tree `4a4930af868e`), gives tree `fc8101acbe5c`. **TAKE WITH CHANGES** for the screens; the marking is audit ten's.

- **Owed: a sentence that is not true.** The tick says "This cannot change once a student has started." It can: a student submitted, I put the tick back on, and it saved. The cause is the fault on main above. Either that is fixed first, or the sentence goes. It matters here, because a proof written without line numbers is marked wrong once they are asked for again.
- **Asked: one test** that the setting is kept through an import. With `nameLines` taken out of `proofFields`, all 28 Proof Builder tests stay green.
- **Raised:** the sentence that tells students they need not name lines is inside the closed "How to do this (3 steps)". The numbers are simply gone, so nothing is lost; but Pre-Flight says "Students are told".
- **In the real Pre-Flight window, which the lane had not driven,** at 1366 light and 390 dark: the tick shows for a lesson with a proof to write and not for one without. Tab reaches it with a clear ring, Space changes it, it holds when you leave the step and come back, and nothing scrolls sideways. Assigned, the setting is stored on both written proofs and not on the ordering one. A student then wrote the proof with no line named and got "Correct".
- The lane's keyboard check passes at both sizes, authored and issued. Ledger 0, lint 0. With the switch off the build is the same as its base, 783 of 783 files.
- Planted faults, 4 of 5 red: the order rule dropped, the issued question without the setting, the tick leaving its value behind, the setting put on other question types. The fifth is the test I ask for.
- Not run by me: the full suite. The lane's: 22,220 pass, 0 fail, 2 skipped.

### The Transformations Lab's graph with equal units

From `claude/lane-build-grab-the-graph` at `1af62c3ce`, on main `06dfdc163`.

**A. `LAB-EQUAL-UNITS` (`e709a99d7d26`), gives tree `69b4c19d3250`. No switch. TAKE**, marked as needing the owner's yes. The graph is narrower on a Chromebook, and on an upright phone it is taller, so Submit is further down.

- Measured by me in the real student view, all six modes and two authored windows, at 1366 by 768 and 390 wide: one unit up is one unit across, to the pixel. Two of the modes also at 1366 by 633, 1920 by 1080 and a phone on its side. Before, up was 54% of across.
- Today's view and the new one, light and dark: no sideways scroll, no page errors. In Work View, which the lane's page does not measure, the graph is drawn larger than on the page and the whole grid is on a 768 px screen.
- A click at 1366 and a tap at 390, each a third of a square off, land on the right grid points, and the answer is marked "Correct".
- In the build only the lab's own file differs. Lint 0, ledger 0, tools suite 2,032 of 2,032.
- Planted faults, 4 of 5 red. The fifth, a misspelt bar name in the height limit, was green. `LAB-EQUAL-UNITS-bar-names-test` (`53ebc31ea676`, tests only, tree `de6550bd2795` on A) closes it: **TAKE.** Each of the three names misspelt is red now.

**B. `05-grab-the-graph-equal-units` (`0efda4d7e61a`), switch off. TAKE**, after the four Grab the Graph patches and A. All six in the lane's order give tree `ae215adec271`. With the switch off the build is the same as A's, file for file. Grab the Graph's own browser check with the switch on: 83 of 83. Lint 0, ledger 0. A's code is the same in both of its files.

- Order: if A merges first, Grab the Graph's first patch must be cut again, as the lane says.
- With GREYED-SUBMIT-IS-REACHABLE: the code of A applies on top of it cleanly, but both start the same ledger record (`TransformationsLab.jsx.json`), so the second to land needs that record joined. INSPECT-A-RIGHT-ANSWER and A apply together on main `44403d0d1` as they are.
- I did not audit the four Grab the Graph patches here; I only applied them.
- Not run by me: the full platform suite. The lane's, with all six applied: 22,166 pass, 0 fail, 2 skipped. I did not look into the 18 keyboard-sweep scenes the lane could not open; both of this lab's passed there.

### Shapes on the Plane has its own switch (`SHAPES_TOOL`, off)

`GEOMETRY-A6-SHAPES-SWITCH` (`5fc176f828f8`), on GEOMETRY-B2 (tree `fc8101acbe5c`), gives tree `328b87835be3`. **TAKE** for the screens and the switch. The marking (the typed-rule guard, what the server holds) is audit ten's. It sits on GEOMETRY-B2, so it waits for that.

- With both switches off the build is the same as its base, all 783 files. Ledger 0 measured from main, lint 0.
- With the tool alone, in the real import and Pre-Flight: ten 8.10C questions open as a grade 8 lesson at 1366 light, and as another course's at 390 dark, with nothing to fix and no side scroll. A lesson of proofs is still refused ("4 to fix"), and the proof tick is not shown.
- The lane's keyboard journey passes with the tool alone, 1366 and 390, authored and issued. An unfinished rule is not sent, the box says why, and no try is used.
- Planted faults, 4 of 5 red in the platform tests: proof wording told to the teacher's AI, "Geometry" in the catalog, an exact-answer box let through, the switch shipped on. The fifth, an unfinished rule that is sent, is checked only by the browser journey; I read that check and did not run the fault through it.
- **For whichever of this and BLANK-SUBMIT-SPENDS-NO-TRY lands second (small):** both set "unavailable" on the same Submit. Put together, an answer pasted into the empty box as `x+` leaves Submit faded and doing nothing, but not announced as unavailable. The blank rule's clean-up removes the mark the tool has just set. Typing it one key at a time is fine. No try is used either way.
- Raised: the faded Submit still reads "uses 1 of 3 tries" beside a notice that says no try is used.
- Not run by me: the full suite. The lane's: 22,234 pass, 0 fail, 2 skipped.

### Today's student view: a greyed Submit can be reached

`GREYED-SUBMIT-IS-REACHABLE` (`6547ac985199`), on BLANK-SUBMIT-SPENDS-NO-TRY (`c4c01f4a84a8`, tree `8be7a00bddab`), gives tree `cdbef033ce78`. **TAKE**, marked as needing the owner's yes; it cannot go without the patch under it, which I did not audit.

- Thirteen tools greyed their own Submit while nothing was entered, so Tab skipped it. Now Tab reaches it and a press is answered aloud, once. Once work is begun but not complete, Submit is greyed as it is today.
- **I ran the views the lane had not:** all thirteen in the new student view and in the teacher's preview at 1366 (221 checks), and in today's and the new view at 390 (221 checks). The lane's own run, 201 checks. All pass: nothing is recorded, no verdict is given, no page errors. One tool in dark: the words are readable.
- Five planted faults, all caught: three by the platform tests (one tool put back, incomplete work let through, a label left out), two only by the browser check (the press not stopped, the words faded).
- Ledger 0, lint 0, the build passes. The two older source checks it edits look for the same marks as before.
- As the lane says, the copy of Submit in Work View's side list stays disabled in some tools. I read that and did not drive it.
- Not run by me: the full suite. The lane's: 22,134 pass, 0 fail, 2 skipped.

### Recut and follow-up patches, read 23 December (no switch)

| Patch | Verdict | What is owed |
| --- | --- | --- |
| PROJECTOR-EQUATION, second cut (`5c5bdfb8ba3c`, tree on `5f52032a5` `0e69bb2e58ff`) | TAKE, with the owner's yes. My full run is clean | Nothing. `8cba2b135831` is void: DO NOT TAKE. |
| CONTENT-FIXES-3-TO-5-EXAM, second cut (`d12a05502937`, tree on the content stack `c1050888569b`) | TAKE, with the owner's yes, **only together with** CONTENT-FIXES-2-EXAM (`55da3012f078`), and and the lane's full run is clean: 22,460 tests, 22,458 pass, 0 fail, 2 skipped, both exam patches on it | Nothing. Keys are audit ten's. |
| CONTENT-FIXES-2-EXAM (`55da3012f078`) | TAKE, **only together with** the patch above | Nothing: its question with two right answers is put right there. |
| CONTENT-FIXES-5-TAGS, third cut (`9f0936baad55`, tree `4cf852f9c4dd`) | TAKE for wording and tags | Nothing. One test file is all that is new. |
| A11Y-GROUP-1-FIX-NEW-VIEW-SCREENS (`c2e94947adae`, on the third join, tree `d83ed845e38f`) | TAKE, with the owner's yes. The lane's full suite on it: 22,148 pass, 0 fail, 2 skipped | Nothing. |

- **Batch three is final.** My full run on the seven polish patches together (tree `7bdb2962a6ee`): 22,131 tests, 22,129 pass, 0 fail, 2 skipped. PLANES-FIT, VIEW-STUDENT-WORK, ASSIGNMENT-ROWS and TEACHER-NOT-ADDED-YET wait for nothing more from me.
- **The projector.** I measured 7,406 different equations from the server's own maker: none is wider than its room (209 of 2,357 were before). The lane's check passes at all five sizes, 299 of 299, and I looked at the long one at 1024: "- 42" shows whole. Its check now measures the drawn signs: with a shorter count planted it goes red. Rounds of other games get no empty space. Ledger 0 alone and with the other six, lint 0.
- **The exam content.** I compared every changed question with the cut I read before: 13 families differ, and nothing else in the banks. All that I asked for is done, and the "1x" draws and the option about similar triangles too. I worked through the sums and options of the nine whose choices, numbers or hints changed: one right answer each. No key changed. Ledger 0 for each patch, lint 0, and the built site is the same, 783 of 783 files. The bank, explanation, author script, SAT and ASVAB tests: 263 of 263. Planted faults, 3 of 3 red: the bracket lost again, two options alike, a draft that no longer matches its script.
- **The new view's screens.** One line: a class chosen on Points & passes or Attendance while another screen opens is now that screen's class. With the line, 29 of 29 accessibility cases pass; without it, the new case shows all four classes. The lane asked about callers that set a class and then open a screen. While TEAMS was opening, I pressed all four of Home's class cards, Pacing in Class settings and Outlook in Failure notices: the last press won each time, on the right class. Home's class filter and Attendance's class button put TEAMS on that class. Two built files differ, the teacher workspace and the list of files. **Not driven:** "Outlook for this class" on a student's page, which needs a class linked to TEAMS; by reading, the last press wins there too.

### Two small faults from the polish walk (no switch)

From `claude/lane-build-grab-the-graph` (`f3dfb7950`), on main `5f52032a5`. Both change what people see as soon as they merge.

| Patch | Verdict | What is owed |
| --- | --- | --- |
| INSPECT-A-RIGHT-ANSWER (`5eb2a379b7df`) | TAKE, with the owner's yes | Nothing. |
| ONLY-THE-CHOSEN-OPTION (`2fb149127bda`) | TAKE, with the owner's yes | Nothing. Withdrawn on 22 December and live again: the integrator gave row 336 back to this lane. The file is the one checked below; it applies to main `e9327740c` and gives tree `4be11607864a`, ledger 0. |

- sha256s and all three trees match. Ledger 0 for each patch alone, all boxed (a). Lint 0. Every hunk read. Each also applies on top of the seven polish patches cut again.
- **Built files that differ from main:** the response inspector, the question screen and the list of files. Nothing else, and nothing in the first load by name.
- **The outline, on the student's screen at 1366 light and 390 dark.** After a miss only the chosen option is red; after a right answer only the chosen option is green. In a question with two choice boxes, the wrong box has its red on the chosen option alone. Before a mark the chosen option is blue, as on main. Main shows the fault: both options not chosen red, the chosen one blue.
- Marks, tries, the tick, "Check this" and what a screen reader is told come from code the patch leaves alone. The outline appears only when there is a mark to show, as before.
- The other tools that colour a marked box (graph comparison, slope and intercept, point meaning) colour the whole box, so they do not have this fault.
- **The inspector:** its browser journeys pass, 4 of 4, at 1440 and 390. The heading follows the platform's own mark, and the lesson's id is still in the technical details. The changed browser check asks for more than the old one did.
- **Planted faults, 5 of 5 red:** the chosen option left blue, red and green swapped, the heading following the teacher's grade, the id left out of the details, the id back beside the title. The new tests and the inspector's own: 72 of 72.
- The lane's full suite on both: 22,132 of 22,134 pass, 0 fail, 2 skipped. The ledger records and notes came after it.
- Not run by me: a full suite, forced colours, large text, and a second try in the browser (every question in the made-up lesson gave one try). On a new answer the page clears the mark by code this patch does not touch.

### Third batch of polish fixes, cut again (no switch)

From `claude/lane-polish-fixes` (`744ef9674`). Every sha256 and tree matches, and ledger is 0 for each alone. All need the owner's yes. The table further down is for the first cuts.

| Patch | Verdict |
| --- | --- |
| `PROJECTOR-EQUATION` `8cba2b135831` | **DO NOT TAKE this cut: the class can read a wrong equation** |
| `ASSIGNMENT-ROWS` `50b0d10f3342` | TAKE |
| `PLANES-FIT` `cdc860c34469` | TAKE |
| `TEACHER-NOT-ADDED-YET` `faa10d35b51c` | TAKE |
| `VIEW-STUDENT-WORK` `c3270de89f9c` | TAKE; for main `5f52032a5` |
| `GRADEBOOK-TABLE` `633aae768acb`, `AI-NOT-SET-UP` `f1264da670ec` | TAKE, unchanged |

- **`PROJECTOR-EQUATION`: the end of a long equation is still out of sight, and now it does not look cut.** At 1024x768 the projector shows "5(x − 5) − 2 = 2(x + 3) − 4". The equation ends in 42. The first cut lost half of the equation, which anyone would notice; this one loses the last digit.
  - The lane's own check fails here, on the patch alone and with the others: 92 of 99 whole at 1024, 48 of 50 at 1280 and at 1366, 42 of 50 at 390, 50 of 50 at 1920.
  - **Why:** the size comes from a guess at the width, 0.62 em for each character. A minus sign with its spaces is about 1.2 em. I measured 2,357 different equations from the server's own maker, and 209 are wider than the guess, by up to 6%.
  - **Owed:** measure the drawn equation and fit it, or guess with real room to spare, and have the check compare the ink of the last character with the box.
- **`ASSIGNMENT-ROWS`:** paused, archived and Library rows no longer say OPEN. I took out the paused rule and the archived rule in turn, and each time the check goes red on a laptop and a phone.
- **`PLANES-FIT`:** at ten window sizes, light and dark, axis names are 11.9 px or more and plane names 10.4 or more. No plane is cut and no name leaves the frame in 24 turns by arrow key. With the letters put back to their old size the check goes red. Raised, not owed: with browser text at 150% or 200%, P1 and P3 lie on each other as the question opens.
- **`TEACHER-NOT-ADDED-YET`:** the new check goes red without the line it is for.
- **`VIEW-STUDENT-WORK`:** the same as the cut I read, but for main's own sentence about a scratchpad.
- **All seven together on `5f52032a5`:** lint 0, build 0. Six of the seven browser checks pass, and the projector's fails. They meet only in two lists of tests: keep every line. First load grows by 77 bytes. My full suite on them is queued; until it is clean, each TAKE waits for it.

### Third batch of polish fixes (no switch)

From `claude/lane-polish-fixes` (`922199798`), each alone on main `32a5b9bb4`. All seven match on sha256 and tree, ledger 0 and lint 0 each, and each also applies to today's main `870b3d781`. All need the owner's yes. My full suite on the seven together is clean: 22,107 tests, 22,105 pass, 0 fail, 2 skipped. The lane's: 22,114 pass, 0 fail, 2 skipped. The three owed below are still owed.

| Patch | Verdict | Built files that differ from main |
| --- | --- | --- |
| `TEACHER-NOT-ADDED-YET` `3102c67cd3c2` | TAKE | the first page's file |
| `AI-NOT-SET-UP` `f1264da670ec` | TAKE; needs a functions deploy | the content update window, the AI service |
| `ASSIGNMENT-ROWS` `ce6bf7d3736d` | TAKE WITH CHANGES | the assignments list |
| `GRADEBOOK-TABLE` `633aae768acb` | TAKE | the gradebook |
| `PROJECTOR-EQUATION` `1c35a43b4a50` | TAKE WITH CHANGES | the live challenge's teacher file |
| `VIEW-STUDENT-WORK` `7bf7af2d31ca` | TAKE | nine files of the teacher's side and the shared app file, and one new file |
| `PLANES-FIT` `2bc69d41f681` | TAKE WITH CHANGES | the systems tool and its styles |

- **Owed on `PROJECTOR-EQUATION`: long equations are cut off.** At 1024x768 the class sees "5(x − 5) − 2 = 2(x +" and no more: 173 px are out of sight. At 1280x800 it is 132 px, at 1366x768 50 px. At 1920x1080 and on phones all fit. The lane's own check fails here, four runs of four, on this fault. The size has to follow the equation's length.
- **What is right there:** I drew 14,483 different equations from the server's own maker, and every one says the same mathematics on the projector. None of the 36 graph questions in the bank carries an equation, so no answer is given away today.
- **Owed on `ASSIGNMENT-ROWS`: a paused assignment says "OPEN" beside "PAUSED · HIDDEN FROM STUDENTS".** It should not say OPEN when it is paused or archived. Its check should also cover an assignment in the library: with that rule taken out, it stays green.
- **Owed on `PLANES-FIT`: the letters in the model get too small.** On a 1366x768 laptop the axis letters go from 11.0 to 8.1 px and the plane names from 9.6 to 7.1; in a 625 px high window the names are 6.0. Keep them at least as large as today. Otherwise it is much better: no plane is cut at ten window sizes, where today all three are, and at 1366x768 the whole model is in view. The planes themselves draw at about half today's width.
- **Asked on `TEACHER-NOT-ADDED-YET`, not holding it:** a test for the line that remembers which button was pressed. Without that line the check stays green. Only the root administrator can add a teacher, so the new words are right.
- **What I ran:** the seven browser checks on the seven together (six pass; the projector's fails as above). For six I ran the check on the old product code, and each fails there; the projector's I did not. Sign-in at 320, 390 and 1366, dark, 200% text and keyboard. Five planted faults, three red.
- **Together:** they meet only in two lists of tests, where each adds its own lines. Keep them all.
- Raised, not owed: on a phone the result column of "View Student Work" needs a sideways swipe; its table's hidden caption does not mention the "Expected" column. The projector ignores a question's own `showEquation: false`, which would matter if the bank ever held one. At 200% text a long email runs just past the sign-in card.

### Lesson and My Math Path content, patches 3 and 4 (no switch)

**My full suite on patches 3, 4 and 5-TAGS together is clean** (tree `4cf852f9c4dd`, in twelve parts, every exit 0): 22,286 tests, 22,284 pass, 0 fail, 2 skipped. The three verdicts are final, with the owner's yes.

**Cut again on 23 December (`24b207e00`).** I read every line that changed since the first cuts, and this is the verdict that counts. All need the owner's yes.

| Patch | Verdict |
| --- | --- |
| `CONTENT-FIXES-3-WORDING` `e6867112f622` (tree `f03cd40c3`) | **TAKE** |
| `CONTENT-FIXES-4-EXPLANATIONS` `fe6c079eb7ba` (tree `b45030837`) | **WITHDRAWN on 23 December:** one wrong worked answer. `PR-3` replaces it; see "patches 6 to 15" |
| `CONTENT-FIXES-5-TAGS` `1adaa33aafc0` (tree `6139c1f56`) | **TAKE for wording and tags, once my full run is clean**; its keys are audit ten's |

- **What I owed them is done.** The inverse question takes a typed right answer for every h and k from -3 to 3, and refuses three wrong ones each time. No question shows two signs in a row. "0-(-7)" now makes 7.
- **I drew the 11 families that changed**, 2,250 questions, and looked for new faults the lane's tests do not: none. Then I drew all 617 question families the three patches change, 122,700 questions. "+0" and "1x" still show in some, as before; raised, not owed.
- **The new tests do their work.** `pathQuestionWriting` fails on the first cut of patch 3, and `pathExplanationArithmetic` on the first cut of patch 4. Both pass now, with the 1,116 tests about paths and banks.
- Ledger 0 for each patch on the one before it, lint 0, build 0. One built file differs, the Path coverage screen, besides the list of files.
- **For the integrator:** against `main` itself the ledger exits 1 on the stack, because later patches replace lines that earlier ones recorded. Whoever joins them must run it with `--write-pending --prune`.
- `CONTENT-FIXES-3-TO-5-EXAM` came again (`cb8cab550dcc`) on top of these. One ASVAB explanation is better. The two faults I listed for it below are still owed, and so is the one in `CONTENT-FIXES-2-EXAM`.

**The first cuts:**

From `claude/lane-content-fixes` (`c0db0c5ee`), on its patches 1 and 2. Every sha256 and tree matches; ledger 0 and lint 0 for each. All need the owner's yes. Students meet the My Math Path part only after the owner publishes a release. Audit ten has the answer keys.

| Patch | Verdict |
| --- | --- |
| `CONTENT-FIXES-3-WORDING` `fcf3825ec402` (497 question families) | **DO NOT TAKE this cut: it marks a right answer wrong** |
| `CONTENT-FIXES-4-EXPLANATIONS` `7080f2d4ed80` (221 families, and lessons) | TAKE WITH CHANGES; it sits on patch 3 |
| `SYSTEMS-3X3-LESSON-TEST` `f93f0a3a6134` (one test file) | TAKE |

- **Patch 3, a right answer marked wrong.** `mm_A2_2B_v2_restricted-quadratic-inverse`, version 1. Its key is now written `sqrt{{k|xshift}}`. When k is 0 that comes out as `sqrtx+3`, which no answer matches. I sent right answers to the server's own grader: all 17 draws with k = 0 were marked wrong, and all 17 were right before the patch. k is drawn from -3 to 3, so this is about one in seven of that version. Put the brackets back, and test k = 0.
- **Patch 3, new double signs.** Six families that had none now sometimes show one, when a coefficient is -1. In 300 draws each: `A_8A solve-by-factoring` 7 ("x^2--x=0", in the question itself), `A_10C reverse-quotient-structure` 6 ("4x^2+-x^2-2", in the question), `A_12D nonconsecutive-terms-to-formula` 12 ("f(n)=-8+-n", in the question), `A2_7B subtraction-sign-error-full-repair` 40, `A_10B linear-times-quadratic` 9, `A2_7F sum-rational-degree-variants` 4. Three others that had them are fixed.
- **Patch 4, a wrong line of working.** `mm_A2_7B_v2_subtract-sparse-quartic` tells the student "0-(-7)=-6". It fills in `e` where it needs `f`. The line it replaced was right.
- **What is right.** I drew each changed family 30 times or more for each of its versions (24,330 questions): every one is complete, and each one I tried on the server's check can be given to a student. No family is added or removed, and each has a new version number. I compared 118,203 answer-box keys, old against new. 284 are written differently, and the only ones that no longer match are three where the old key had the computer's stray digits (3.1399999999999997).
- I worked out 12,649 equations in the explanations by machine. The one above is wrong; the others it stopped at are meant to be false, or are rounded. I read every explanation patch 4 rewrites, one draw of each version, and all 135 changes in the lessons. The lesson changes are right.
- `SYSTEMS-3X3-LESSON-TEST`: tree `c7aefb062`, 12 of 12 pass, and three wrong lines of my own each turn it red. This is the test I asked for.
- **Not run by me:** a full suite on 3 and 4, as both will be cut again. The lane's, with patch 5: 22,267 pass, 0 fail, 2 skipped. So the suite does not see the three faults above.
- Raised, not owed: "1i", "1x" and "+0" are still shown in some families the patch touches (`A2_7A`, `A2_6A cube-root-negative-b-point-map`, `7_7_7_compare-representations`, `8_8_5I_from-table`). `8_8_8C_balance-workspace` can say "x=8, so x=8". `7_7_13E_compound-balance` writes = before a rounded amount.

### Test prep content (`CONTENT-FIXES-3-TO-5-EXAM`, no switch)

`3fdced84e4c9`, on `CONTENT-FIXES-2-EXAM`. 585 SAT, ACT, TSIA2 and ASVAB question families. **TAKE WITH CHANGES**, for wording and screens, with the owner's yes. The answer keys are audit ten's.

- **Owed: a question with a missing bracket.** `mm_sat_A_10A_challenge_2_equivalent-sum-parameter_v21` now reads "(7x + 7) + 4x + 5) = kx + 12" in all 40 draws. The second opening bracket is gone. The old text was right.
- **Owed: a hint that makes no sense.** `mm_asvab_mk_A_12A_a_relation_described_in_words`: "Which distance around is the relation being read?" It was "Which way round", caught by a replacement meant for circles.
- **Asked: one test** that every drawn question has matching brackets. The lane's suite is clean with the first fault in it.
- **Asked: "So there are 1."** in three SAT explanations about how many solutions there are (`A2_3D`).
- sha256 and tree match (`51f801c67`). Ledger 0, lint 0. Both copies of the four banks are equal, no question id is added or lost, and every changed family has a higher version.
- I read a drawn example of every changed line, then drew each family 40 times, old and new, 23,400 in all. No draw failed, no option is shown twice, no blank is left unfilled, and every choice question has its right option on the page. 20,733 sums written out in the text all work out.
- The right option changed its meaning in the three SAT questions the note lists, and nowhere else. The others are the same answer in better words.
- Not run by me: the full suite. The lane's: 22,358 pass, 0 fail, 2 skipped, shared with 2-EXAM. The build and first load are the lane's too.

### Test prep and tags, wording (`CONTENT-FIXES-2-EXAM`, `CONTENT-FIXES-5-TAGS`, no switch)

Read at the integrator's request. The answer keys are audit ten's. Both need the owner's yes.

- **`CONTENT-FIXES-2-EXAM` (`55da3012f078`, tree `4f769cc8e`; 86 families): TAKE WITH CHANGES.**
  - **Owed: a question with two right answers.** `mm_asvab_mk_8_5F_is_this_situation_proportional`: a printer charges $5 for setup and $3 a copy. "No: the cost per copy changes as more are printed" is marked wrong, but it is true: 2 copies cost $5.50 each and 4 cost $4.25 each. The option was there before. This patch rewrote the right answer beside it to give each question one right answer, and it is still there after 3-TO-5-EXAM.
  - Raised, not owed: `8_8A_inequality_from_a_balance` can show "1x" in an option (1 draw in 40; so could the old one). `8_8D_why_the_angles_total_180` offers "The triangle is similar to itself, so its angles are fixed", which is true but does not answer the question.
  - I read all 86 questions, and the options of every one that has them.
- **`CONTENT-FIXES-5-TAGS` (`8adae35af667`, tree `ba618da98`): TAKE for its wording and tags.** I read the ten course questions that change, seven of them new Grade 8 questions, and 32 lesson questions with a new tag. Each new tag fits what its question asks. Nothing owed.
- **Both:** each family drawn 40 times, old and new. No draw failed, no option is shown twice, no blank is left unfilled, brackets match, and 1,968 written sums work out. Ledger 0 and lint 0 each. Not run by me: the full suite.

### Accessibility group 1: a fault, and its fix (no switch)

**#928 should not merge without a fix.** In #928, a class chosen while a screen is still opening stops that screen from ever opening, and the page redraws without end. This is so in today's view and in the new one. I ran the lane's cases on #928 alone: two of three fail.

**My audit of group 1 missed this.** I checked opening screens by keyboard, but I never pressed anything else while one was opening. For any patch that leaves the page live during a wait, I now press the other controls during it.

- **`A11Y-GROUP-1-FIX` (`05fb6f86ae81`, on #928 `14ba2d47c`, tree `9f0ea4428a5e`): TAKE WITH CHANGES, with the owner's yes.** The endless redraw is gone in both views, and TEAMS opens on the chosen class in the new view.
  - **Owed: today's view can open Grade Export on the wrong class.** Class: Algebra II, Period 3. Press Grade Export, and choose Algebra I, Period 5 while it opens. Grade Export opens with Period 3 ticked. Chosen before the press, it opens on Period 5. The patch's note says a class chosen while a screen opens is that screen's class; in today's view it is not. The class bar there calls `setActiveClass` alone, while the sidebar's press carries the old class. Please add a case for it.
  - **Owed: the wrong screen can open after a change of view.** Today's sidebar does not record which screen is opening. Open TEAMS in the new view, go to today's view, then Home, press Analytics, switch to the new view and choose a class while it opens. TEAMS opens instead of Analytics. It takes many steps, but it has the same cause: today's sidebar should record the screen it opens.
  - **Owed: say what else changes, for the owner.** Today, when a student has nothing saved yet in a lesson, the clock on the question goes back to 0 each time the page redraws, which typing causes. In a 16 second visit it read 8, then 1, 2, 3, 1, 2, 3, 1. With the fix it runs on to 18. That is better, but it changes the time saved with a first answer, and so the "unusually fast" signal teachers see. Students with saved work see no change. I found no grade that uses the time.
  - **What I tried that held:** two class changes in a row; a second place pressed, then a class; Home again; browser Back; quick search opened and closed; All classes in the Gradebook; the class list by arrow keys, which keeps its focus; a change to today's view; and Grades in today's view, which opens on the chosen class.
  - **The shared empty tracker is safe.** I froze it, and nothing tried to write to it: 41 "Ask my teacher" checks (raised hand included), the save line, saved drafts and the Practice Pass journeys all pass at 1366. At 390 only the drafts and Practice Pass journeys ran.
  - **Planted faults:** a new tracker on every draw, two of three cases red; the class chooser's new line taken out, the TEAMS case red.
  - Ledger 0, lint 0, build 0. Two built files differ from #928, the shared app file and the teacher workspace, besides the list of files. First load grows by 8 bytes.
  - **Not run by me:** the full suite on it. I will run it on the next cut.
- **Second cut (`53fee54df475`, tree `04838c54180d`): TAKE WITH CHANGES. The same three things are owed.** It was cut before the lane had my findings.
  - Grade Export in today's view still opens on the class before.
  - The second fault is worse: the same steps now leave an empty page that says Home, because today's sidebar passes no screen name.
  - The lane's three cases pass on it. Lint, the build and a full suite are not run by me on this cut.
- **Third cut (`caef2a3e43ea`, tree `fa9939dbbca8`): TAKE, with the owner's yes. Final:** the lane's full run on this tree has 22,107 pass, 0 fail, 2 skipped; on main `5f52032a5` with #928 (tree `0c52ad0ed09a`), 22,123 pass, 0 fail. All three things I asked for are done.
  - Grade Export in today's view opens on the class chosen while it opens. After a change of view, the screen that was pressed is the one that opens.
  - A student's clock is exactly as before: I got the same readings as on #928. The clock fault itself is real and older than this patch; the lane has listed it for a lane of its own.
  - All 8 of the lane's navigation cases pass, and so do my own 13. The student's screens draw as they did.
  - **Planted faults, all red:** a new tracker on every draw (4 of 5 cases), the class bar left out, the sidebar keeping its first class, the screen opened again on the old class.
  - Ledger 0, lint 0, build 0. Two built files differ from #928, the shared app file and the teacher workspace, besides the list of files.
  - **Asked, not holding it:** the new view's Points & passes has its own class buttons, and they still set the class alone. By keyboard only, with All classes chosen: press TEAMS, then choose a class there while it opens. The bar says that class and TEAMS shows all of them.
- **The third join (`c272fbcd840d`, tree `4d9b05fb27a0`): final.** Audit nine's full run on it has 22,148 pass, 0 fail, 2 skipped. W still waits for its own.
- **The third join with patch W (`d06748929048`, tree `dc606cab3940`):** trees match, ledger 0, lint 0. The join's lines are the fix's own, but for two that keep #926's wording. **Browser checks pass on both sides.**
  - All 28 accessibility cases pass on the two together. #926's journeys: 24 of 24 at 1366 light and 24 of 24 at 390 dark. The first join failed 3 at 1366. Nine of my own attempts from the fix also pass.
  - Build 0. Ten built files differ from #926 alone, all of them files that group 1 or W changes or that carry them, besides the list of files.
  - **`A11Y-W-ASSIGN-FROM-LIBRARY` (`d06748929048`): no longer goes on main, since #922 changed the same screen. The lane will cut it again, and I will audit that cut. What follows is on the old one: TAKE, with the owner's yes.** The lane's full suite on this tree is clean: 22,148 pass, 0 fail, 2 skipped. Its product code is the code I took before. With the line that moves the keyboard to the form taken out, and then the line that brings it back, its cases go red.
  - **The join: TAKE as the right way to put group 1, its fix and #926 together,** once a full suite on it is clean. It is for reading, not for merging as it is.
  - Not run by me: the journeys at 1366 dark and 390 light, and a full suite on either.

### Accessibility patch W: "Assign to class" (no switch)

- `A11Y-W-ASSIGN-FROM-LIBRARY` (`f35ad108cdfb`): **TAKE, once the lane's full suite is clean, with the owner's yes.** It does not need the join: it also goes on #926 alone, where its two checks pass. The lane is cutting it again on the corrected group 1. This verdict is for this cut only, and the new one gets its own checks.
- `JOIN-GROUP-1-ON-926` (`01db67b06477`): **my TAKE is withdrawn.** On 23 December the lane's own teacher journeys found a fault in the two together: the class chooser stays live while a screen opens, so the new screen can open on the old class. I ran #926's journeys myself, at 1366 in light: 24 of 24 pass on #926 alone, and 21 with 3 failures on the join. The cause was in group 1 itself: see above.
- **Why I passed the join:** I read its three lines and saw that each kept both changes. I ran the ledger, lint, the build and W's own two checks. I did not run #926's journeys (`newTeacherViewParityJourneys.mjs`) on it, and I did not say so. Reading showed that both changes were there, not that they work together. From now on, a join gets both sides' browser checks before a verdict.

What I found on the two together:

- Both trees match (`e0815b3d8f70`, then `a3f0ad2f3ec1`). Ledger 0, lint 0. One built file differs, the assignments list, besides the list of files.
- Its two checks pass, in today's view and the new view, and both fail with the old code.
- By keyboard at 1366 and 390: from the Library the keyboard goes to the form, and Cancel leaves it on the folded list's heading. From a lesson's own menu it stays on the menu button after Cancel and after **Save Dates**, which the lane had not tried.
- Not seen: saving a Library lesson to a class. The test school's sample lesson lacks its standards, so the app refuses it with a message, with or without this patch. The keyboard stays on Save Dates.

### Lesson content fixes (no switch; lesson files only)

On main `32a5b9bb4`, plain diffs, from `claude/lane-content-fixes` (`d59fd05a1`). Both also apply on the newest main (`3c11bfcef`), in either order.

| Patch | Verdict | What is owed |
| --- | --- | --- |
| SYSTEMS-3X3-LESSON (`968f4b89dca5`) | TAKE, with the owner's yes to import it again | Nothing that holds it. One test is weaker than its name: see below. |
| LESSON-FILES-NO-DISTRICT-NAME (`33f5b29051bc`) | TAKE, with the owner's yes to import it again | Nothing. |

- sha256 and both trees match, ledger 0, lint 0. **The build is the same as main's, 783 of 783 files:** no student or teacher sees a change until a teacher imports a lesson again. Every hunk read.
- **The math, by hand:** the new exit question is right: (5, -3, 1) gives 3 and 16 in equations 1 and 2, and -10, not -1, in equation 3. Every line of both worked examples is right. Each hint fits its own equations, and none gives an answer. The first three plane questions keep the same choices and key; only the order changed.
- **On the real screens:** imported, assigned, and opened as three students at 1366 and 390, light and dark. The new prompts and hints show. The worked example opens by itself on Classwork question 2, plays all eight steps by keyboard alone, fits both sizes and closes with Escape. I put the new exit question in a Classwork place to answer it: the right choice is marked right at both sizes. Nothing scrolls sideways; no page errors.
- Six test files that cover these: 62 of 62. The changed counts are the eight new hints and the one new key; no test was loosened. The builder still writes the review exactly.
- **Planted faults:** 6 of 9 red: a wrong key, a point on all three planes, a hint that gives the answer, an author's note, a school district's name, and one wrong line. **Three wrong lines in the worked examples stay green** (z = 9 for 8, y = 6 for 7, 4x = 32 for 28). The test is named "line by line" but holds three lines of the first example and none of the second. The lines are right today; the lane should check them all or rename the test.
- The answer key change is audit ten's. The lane's own full run on both together: 22,105 pass, 0 fail, 2 skipped. **My own full run on both together is clean:** exit 0, 22,107 tests, 22,105 pass, 0 fail, 2 skipped.

### Accessibility fixes, in three groups (no switch)

From `claude/lane-accessibility-fixes` (`cb5a31137`), on main `32a5b9bb4`, plain diffs. Group 1 `b40feb248622`, group 2 `ec142de0728d`, group 3 `0abfbafa1759`. All 23 patches and the three groups give the trees the lane states (last tree `a458a7adaa5f`); ledger 0 after each one, lint 0. The groups also apply on the newest main (`3c11bfcef`), with the content and STAAR wording patches after them.

**All TAKE, with the owner's yes.** My full run on the last tree is clean: 22,103 pass, 0 fail, 2 skipped. Group 3 was then cut again (`3b8f8619434a`, last tree `d6df4a8a4fcf`) for one comment in `src/index.css` and its ledger row; I compared the trees and nothing else differs. All six of its trees match and each ledger exits 0. N and R change what a support's record says, so their verdict is audit six's; I checked only that they apply and that their browser cases pass.

| Group | Patches | Verdict | What is owed |
| --- | --- | --- | --- |
| 1, teachers and sign-in | tests, K, E, D, F, A | TAKE, with the owner's yes | Nothing. D was TAKE WITH CHANGES for one untrue sentence; put right. |
| 2, student screens | B, C, G, H, I, J, L, P, S, T, U | TAKE, with the owner's yes | Nothing. G was TAKE WITH CHANGES: "Comeback!" and "Second chance" were no longer read aloud. They are now. |
| 3, supports in a student's plan | M, O, Q, V (N and R: audit six) | TAKE, with the owner's yes | Nothing. O was TAKE WITH CHANGES: the math answer box had been left out. It is in now. |

- **For the owner:** inclusion turns on larger text, high contrast and decluttered interface. So M, O and Q change the screens of every inclusion student.
- **The lane's browser cases, run by me on the last tree: 51 of 51.**
- **Planted faults:** in the teacher and sign-in patches 11 of 12 red; in the student patches 17 browser cases went red. Two faults stay green: the count of tries in A (it matters only when two PINs differ twice; I checked that by hand and it works), and one line in Q whose loss changes nothing a student meets. On the new cut, taking the math box out of O, or "Second chance" out of G, goes red. No faults planted in T, U, R and V.
- **What differs in the build from main, besides Vite's manifest:** E the teacher sidebar, workspace and its stylesheet; D the gradebook tab and its assignment bar; F Pre-Flight; A sign-in; I and L the question engine and main stylesheet; B and J `App`; H the test cycles, STAAR and question files; C and S the My Math Path player; G the Live Challenge student screen; P the question engine and step-by-step algebra. Measured on the first cut, whose product code is the same but for G and O. M, N, O, Q, R, T, U and V were not compared file by file.
- **My own walks,** at 1366 and 390, light and dark, on the first cut:
  - Teacher: the gradebook, Pre-Flight and sign-in look the same as main until something goes wrong. Then the box is marked with its reason, and the mark clears when it is put right. Five quick presses in the navigation end on the last.
  - Student: larger text, declutter and high contrast, alone and all three together, on a question, Home and My Math Path: nothing scrolls sideways, no page errors.
  - A student with no support: Home is the same as main; on a question only the edges of the boxes and the keyboard outline are clearer. A secure test keeps the same buttons. A small area of My Math Path also differed; I did not find out why.
- Nothing a student is graded on changes.

### STAAR and T-TESS wording (words only)

From `claude/lane-staar-ttess-wording` (`c7629662c`).

| Patch | Verdict | What is owed |
| --- | --- | --- |
| STAAR-WORDS product (`a9cb500749f5`, on main `32a5b9bb4`) | TAKE, with the owner's yes | Nothing. |
| STAAR-WORDS pages, on main (`180e3e41206e`, on `32a5b9bb4`) | TAKE | Nothing. |
| STAAR-WORDS pages, on the spine (`7e6ca3405d6f`, on `4cf7b6329`) | TAKE | Nothing. |

- sha256 and all three trees match; the product patch's ledger is 0 and lint is 0. Only words change.
- **True of the screen:** Algebra I shows the readiness and supporting labels. Algebra II and grades 6 to 8 have none, and the new sentence says so.
- **True to the state's documents:** all nine quotations are there word for word, and all 49 Algebra I labels and categories match the published list.
- Built files that differ from main: `TexasStandardsDashboard`, `externalAiJson`, `masteryEngine`. None is part of the first load of sign-in or a student's Home; I did not weigh the first load separately.
- Related tests 531 of 531. The lane's full run: 22,098 pass, 1 fail, 2 skipped. The one failure came from its shallow copy of the repository; that test passes here. I did not run the full suite on it.

### Accessibility patch K: My Math Path's letters (no switch)

The first cut; the one to take is in group 1 above, with the same lines. `A11Y-K-PATH-LETTERS` (`c70977194f88`), on main `4d3a1e29f` with `A11Y-0-TESTS` (`48c37c6a7b58`, tests only) before it. **TAKE, with the owner's yes.** Nothing owed.

- sha256 and both trees match, ledger 0, lint 0, theme colors 0. Both also go on main `32a5b9bb4`. They are plain diffs: `git apply`, not `git am`.
- One line of product code. In the build, only `PathSessionPlayer` and Vite's manifest differ from main.
- My own reading at 1366 and 390: the letters on choices not picked are 16.1:1 in light (1:1 on main) and 15.28:1 in dark. The picked letter is white on blue as before, 4.51:1.
- Its browser check passes, and goes red when I put the white back. 818 of 818 in the platform test files that read this screen or the accessibility checks.
- Not run: my own full suite on K alone. The lane's, on all its patches together, has 22,094 pass, 0 fail, 2 skipped.

### Precalculus: exact answers (`NEW_COURSES`, off)

`PRECALCULUS-E-EXACT-ANSWERS` (`be561ffd8fba`), on GEOMETRY-C and three patches from other lanes. **TAKE WITH CHANGES** for its screens; what it owes is in `PRECALCULUS-E2`, below. The marking is audit ten's.

- **Owed: on a phone, some questions cannot be answered.** On My Math Path and in the Live Challenge, the keys take their letters from the box's label only, never from the question. A question in θ or t whose box is labelled "Answer" gets x and y keys and no θ. A phone opens no other keyboard there. In a lesson the same question has its θ. Give both places the question's words too. The other way is for Pre-Flight to refuse a box whose label leaves out a letter the answer needs.
- **Asked: two tests.** With the lesson's pad taking its keys from the answer again, all 27 tests stay green, and that could give an answer away. With the hint taken off My Math Path's box, they stay green too. Seven other planted faults are red.
- sha256 and tree match (`4a4930af868e`), on the exact base the note names. Two of the three patches under it have been cut again since; it also goes on with the new cuts. Ledger 0 against main, lint 0.
- Off build: 783 of 783 files the same as its base. With the switch off nothing a student sees or is graded on changes.
- Its browser check passes: 21 answers typed, 4 tapped on a phone, 6 held back. I drew six of the ten questions in a lesson and on My Math Path, at 1366, 390 and 320, light and dark, with text up to 200%. There is no sideways scroll, every key is at least 44 px and has a name, and key contrast is at least 6.8 to 1. By keyboard alone the sine key works and the cursor returns to the box.
- An answer that cannot be read is held at the box with a reason and no try is used. The sentence reads the student's entry only, so it does not say whether the value is right. An equal answer in the wrong form is said only after the try.
- The lane's full suite: 22,213 pass, 0 fail, 2 skipped. Mine, run in 12 parts, gives the same numbers. Not driven by me: the Live Challenge in a browser; I read its code and called the same key list.
- Raised, not owed: My Math Path's pad shows a logₐ key even for a question that asks for a plain number.

### Geometry: diagrams (`NEW_COURSES`, off)

`GEOMETRY-C-DRAWINGS` (`0d6834dfb957`), on the Proof Builder. **TAKE WITH CHANGES.** It is a picture only; nothing marked changes.

- sha256 and tree (`d3e06851cab7`) match, ledger 0, lint 0. Off build: 783 of 783 files the same as main. Related tests 220 of 220. The lane's keyboard run passes at both sizes, authored and issued.
- **The drawings:** I looked at all 15 (nine shapes from the tests, six proofs). Every letter is clear of the lines, and every mark agrees with what is given.
- **What the lane had not looked at:** dark, 150% and 200% text, a contrast theme, 320 to 1366 wide: clear, nothing sideways, no page errors. A typed-answer question with a diagram imports, assigns and shows to a student. A diagram whose marks disagree with it is stopped, with the reason. On a printed worksheet the picture is clean.
- **Owed 1: in a short window the pinned picture hides its own words.** At 1024x560 the bottom of the picture, "Given" and "Prove" sit under the bottom toolbar until the last lines of the proof. At 1280x585 "Prove" does. From 1366x625 up all is well. It should be pinned only when it fits.
- **Owed 2: a proof prints with nothing to work on** (this belongs to the Proof Builder patch). "Put the lines of this proof in an order" prints the picture and an empty box: no lines, no Given or Prove, and no answer on the teacher's copy. The print check gives no error or warning. Print the lines, or have the check say so.
- **Owed 3, words:** proof 2's description leaves out its matching marks and right angle, and says line PM crosses AB, where the picture stops at M. The patch's own rule asks for every mark.
- **Planted faults:** 6 of 9 red. Green: lengths 20% apart accepted as matching (the rule is 4%); a side's label with no room not reported; a line that stops short of its last named point. Tests owed for the first two.
- Raised, not owed here: a figure's letters do not grow with the student's text size, as with today's figures.
- Not run: my own full suite. The lane's: 22,152 pass, 0 fail, 2 skipped.

### Geometry: the Proof Builder (`NEW_COURSES`, off)

`GEOMETRY-B-PROOF-BUILDER` (`0db07ae4ef65`), on the second Geometry patch. **TAKE WITH CHANGES,** for its screens. What is marked right is the grading audit's.

- sha256 and tree (`43408d81afad`) match, ledger 0, lint 0. Off build: 783 of 783 files the same as main. Seven related test files: 83 of 83. The lane's keyboard run passes at both sizes, authored and issued.
- **The six example proofs:** I checked every step, and each follows from the lines it names. They still need a teacher's check of the names of the reasons.
- **My own walk, which the lane had not done:** mouse at 1366 and touch at 390, light and dark, normal and 150% text, and a 200% zoom window. All three screens work, nothing scrolls sideways, no page errors. A chosen line is plain in a contrast theme.
- **The teacher's side:** the six proofs import and assign. A file with a broken step is stopped, with the question and the step named. I answered three as a student at 390; a wrong line was named on the screen, and mending it was marked right. The gradebook shows each line's mark, with its statement, reason and the lines it uses.
- **Owed 1: in "write it", pressing ↑ twice puts the line back where it was.** The keyboard stays on the place, not on the line it moved. "Put it in order" does this right.
- **Owed 2: the keyboard loses its place** when the last line is removed, and when "Add a line" goes because every line is used. It lands on the page itself.
- **Owed 3, a test:** when a line moves above one it uses, that use is dropped. With this taken out every test stays green, and a student could be marked wrong for a use the screen no longer shows.
- **Small:** one used line reads "(lines 2)" to the teacher; it should be "(line 2)".
- **Planted faults:** 7 of 9 red. The two that stay green: owed 3, and one line that keeps the keyboard on a moved card, whose loss changes nothing today.
- Not run: my own full suite. The lane's: 22,145 pass, 0 fail, 2 skipped.

### Geometry: shapes issued by the server, and the standards (`NEW_COURSES`, off)

`GEOMETRY-A2-ISSUED-AND-STANDARDS` (`ec2dcc41375c`), on Shapes on the plane, second cut. **TAKE.** My own full run on it is clean: 22,126 tests, 22,124 pass, 0 fail, 2 skipped. Nothing owed to me. The files under `functions/` are also for the grading audit.

- sha256 and tree match, lint 0, ledger 0 against main. Off build: 783 of 783 files identical to main. Related tests: 143 of 143.
- **Standards:** all 106 (49 Geometry, 57 Precalculus) compared with the published rule text (Cornell's copy of 19 TAC 111.41 and 111.42): the same words, under the same letters, in the same order. In P.2L only the infinity sign is written differently.
- **Items and marking:** 2,100 made items, 700 at each level, against moves I wrote myself: every right answer accepted; one corner off by one, and the first figure left where it was, both refused; by the item's own grader and by My Math Path's. No item sent to a browser holds the moves as data. The same seed gives the same item.
- **On the screen:** the lane's keyboard run passes at both sizes, authored and issued. Mouse at 1366 and touch at 390, in light and dark, which the lane had not checked: placing, a stray press, dragging a corner and Check all work, nothing scrolls sideways, no page errors.
- **The teacher's view, which the lane had not checked:** I assigned the ten questions, answered one as a student at 390, and opened the gradebook. It shows the answer as correct, each corner with its own mark, and the coordinates the student placed.
- **Planted faults:** 7 of 8 red. Changing one standard's code (P.5N to P.5O) stays green: the tests do not hold every code.
- **The new plugin in `vite.config.js` made no difference here.** Without it my off build is still 783 of 783 identical. The lane may want to drop it: that file is where the lanes clash.

Limits the lane states, all while the switch is off: with it on, a student's first load would be 2.4 KB over its limit, and the public page's count of standards needs new words.

### Second batch of polish fixes (no switch)

Thirteen patches on base `4d3a1e29f`, and one file with those thirteen plus the calculator keys and the sample names. Every patch needs the owner's own yes. My full run on the combined tree is clean: 22,103 tests, 22,101 pass, 0 fail, 2 skipped.

| Patch | Verdict | What is owed |
| --- | --- | --- |
| OPEN-FULL-STUDENT-RECORD, second cut (`649f843370f2`) | TAKE, with the owner's yes | Nothing. |
| SUPPORT-REPORT-PRINTS (`d4486cd230b2`) | TAKE, with the owner's yes | Nothing. |
| STAAR-QUESTION-MENU (`44728bc401b2`) | TAKE, with the owner's yes | Nothing. |
| TIMED-NOTICES-CLOSE (`8aa705ab16f3`) | TAKE, with the owner's yes | Nothing. |
| DIFFERENT-VERSIONS-SAID (`c92d52d3bf86`) | TAKE, with the owner's yes | Nothing. |
| WARMUP-BAND-COVERS-NOTHING (`934aead72d7d`) | TAKE, with the owner's yes | Nothing. |
| PINNED-BARS-CLEAN-EDGES (`26cca1babb41`) | TAKE, with the owner's yes | Nothing. |
| START-TEST-CALM (`a2151dfda1f3`) | TAKE, with the owner's yes | Nothing. |
| ACCOUNT-ERROR-TITLE (`34be0e5cd299`) | TAKE, with the owner's yes | Nothing. |
| CREATE-AND-ASSIGN-PLAIN-WORDS, second cut (`20dfc5f45386`) | TAKE, with the owner's yes | Nothing. The first cut (`a7e5c411207d`) was TAKE WITH CHANGES. |
| TEST-TOOL-DIRECTIONS-NAMED (`ffff51ce74b3`) | TAKE, with the owner's yes | Nothing. |
| CLASSROOM-STEPS-IN-ORDER (`85f34bfe8d4b`) | TAKE, with the owner's yes | Nothing. |
| GRADE-EXPORT-WITHOUT-TEAMS (`fbcb7b50a0db`) | TAKE, with the owner's yes | Nothing. The lane says the integrator is holding it, because the teacher view work carries the same fix. COMBINED-FIFTEEN still contains it. |
| COMBINED-FIFTEEN, second cut (`26f58cb60910`) | TAKE, with the owner's yes | Nothing. The first cut (`17890b38f21e`) held the first cut above. |

**COMBINED-FOURTEEN (`33d0cc628c16`, base main `32a5b9bb4`, tree `63a1f35add8d`): TAKE, with the owner's yes.** It is the file the integrator asked for, without the grade export fix. sha256 and tree match, ledger 0, lint 0, it builds. Under `src` and `functions` it is exactly the second combined cut on that main, less the grade export lines in `TeacherWorkspace.jsx`; no test or workflow still names that fix. My full run was not repeated on this tree; the lane's is going.

**CREATE-AND-ASSIGN-PLAIN-WORDS, second cut: fixed.** sha256 and trees match, ledger 0, lint 0. Only `src/AssignmentIntakeBase.jsx`, its ledger record and its browser check differ from the first cut. My curly-quoted file now gets "Something in this assignment is missing or cannot be read", the line and column, and the fix request. The lane's check passes at both sizes, 18 of 18, and goes red when I put the old test back. 50 platform test files that read this screen or the ledger: 684 of 684. In the build, only `AssignmentIntake` and Vite's manifest differ from the first combined cut. My full run is on the first combined cut, so it covers everything but this change.

**What was owed in the first cut.** Word, some phones and some chat apps turn straight quotes into curly ones. A finished assignment with curly quotes has no `"` before a colon, so `acceptJson` (`src/AssignmentIntakeBase.jsx`) takes it for a lesson's words. I uploaded one in the real app: "This is ordinary writing, not an assignment an AI has built", and the teacher is told to paste it into the topic box. Main refuses the same file too, but gives the line and column of the fault. Call text ordinary writing only when it cannot be an attempt at an assignment, for example when it has no `{` either, with a check for curly quotes.

What I ran:

- **All fourteen:** sha256 and tree match, ledger 0, lint 0, every product hunk read. Each applies alone on `4d3a1e29f` and on main `32a5b9bb4`. The combined file is line for line the thirteen plus the other two. It also takes both guides patches after it, and the guides' tests pass there, 22 of 22.
- **Builds:** 783 files each. With file-name hashes evened out, these differ from main, besides Vite's manifest:

| Patch | Built files that differ |
| --- | --- |
| Full student record | `TeacherWorkspace`, `StudentsRoster`; `App`, which students download, no longer changes |
| Support report prints | the stylesheet `studentScreenPrefetch` |
| STAAR question menu | the stylesheet `StaarSection` |
| Timed notices | `App` |
| Different versions | `LessonPreflightModal` |
| Warm-Up band | `App`, script and stylesheet |
| Pinned bars | the stylesheets `App` and `index` |
| Create and Assign | `assignmentsTabView`, `AssignmentIntake` |
| Test tool directions | `QuestionEngine`, `assignedTestCyclesModel` |
| Classroom steps | `ClassroomManagerV2` |
| Grade export | `TeacherWorkspace` |

- **The lane's browser checks, all on the combined tree:** every one passes, with two notes. The Warm-Up set needs a second test server for its last part; with it, the whole set passes. In the secure test set, 589 pass and 2 fail: "backtrackJourney", at both sizes, because the test browser refuses to change its window size here. The same 2 fail the same way on plain main.
- **My own drives, old against new, in dark and light:** in Classwork with the Warm-Up open, scrolled, at 1366, 1180 and 820 wide, six controls of the question bar were covered on main and none is now. At 390 the band is still hidden. Nothing scrolls sideways and there are no page errors. The full student record opens by keyboard at 390 in both teacher views, with the keyboard on the student's name; on main it does not open.
- **Planted faults:** 18 of my own, at least one for each of the thirteen, all red.
- **Tests changed on purpose:** none is loosened. The Classroom page's test still names every heading in order, with the last one now by its words instead of "8.". The high contrast test gains the new lock and loses nothing.
- **Grades and secure tests:** no file under `functions/` changes and no marking code. In a secure test only looks and one button's name change: Start Test is blue, "Secure" has a lock, and Notes is called "How to use this tool".

One side effect to know: opening the record of a student in another class also changes the class bar to that class.

Not run: a printer (the report was checked as a PDF); a screen reader; a real Google Classroom or TEAMS; first-load sizes with the lane's own measure (compressed, `App` grows by 165 bytes and `index` shrinks by 9 in the combined build).

### Three polish fixes (no switch)

All three: every hunk read; each user-visible hunk is in box (a). Any order gives the tree `15b2407337cd`; I tried first to last and last to first. They also apply with both guides patches on main `53cb8403c`. Of 783 built files, these differ from main in content; the rest differ only in the hashed names they point to:

| Patch | Built files that differ | Why |
| --- | --- | --- |
| Calculator keys | `calculatorPolicy`, `editorPreflightWorker` | the key order, which both hold |
| Full student record | `App`, `TeacherWorkspace`, `StudentsRoster` | the student to open is passed down to the list |
| Sample names | `ClassroomManagerV2`, `SignInAccess`, `PastedRosterDialog`, `FamilyMessageCreator` | the example words |

- **Calculator keys.** I compared the old and new lists in every mode: the same keys each time, and only the scientific, graphing and square root orders change. No grading file changes. The lane's browser test passes at 1366 and 390 in My Math Path, an assignment and STAAR practice. My 2 planted faults: both red.
- **Full student record.** The lane's browser test passes at 1366 in both teacher views. It cannot run at 390, where its sidebar button does not exist, so I drove 390 myself, by keyboard: classic view, and new view in light and dark, plus 1366 dark. The record opens each time, the keyboard lands on the student's name, nothing scrolls sideways, no window is left open and there are no page errors. My 2 planted faults: both red. By the lane's figures it adds 86 bytes as written to the student's first load. One side effect, which its note states: the button no longer sets the Gradebook's student filter.
- **Sample names.** On the five changed lines, only the example words change. None of the removed full names is in any built file. No removed word can be read in the patch, the lane's branch or its messages. My 3 planted faults: all red.

Related platform tests on all three together: 377 of 377. My own full run and the lane's agree: 22,083 pass, 0 fail, 2 skipped.

### Teacher guides (`TEACHER_GUIDES`, off)

Ran: off build, B1 and B2 each 783 of 783 files identical to main. The lane's walk, new and classic view, all 10 guides, 0 problems; its panel check, 0 problems. My own drive: "Take me there" for all 10; the panel by keyboard at 1366 and 390; Find; the "If it does not work" lines, which the walk does not cover. All 52 pictures looked at: everything in them is made up. My own 28 new questions to the search: 26 right. The lane's tests, 19 of 19. My planted faults: 7 of 8 red.

Owed in the first cut of B1, all three now fixed:
1. `bell-times`, a short day: opening "Special bell schedule for today (optional)" shows no time boxes until "Create Today's Special Times" is pressed. The guide does not say so. The test app starts with special times already made, which hides it.
2. `reset-pin`, "Reset PIN is grey": it is not. The button that cannot be pressed has the same colour, border, opacity and cursor as the one that can.
3. `first-sign-in` step 5 and `reset-pin` step 5: the page has a second box, "Type your PIN again", that neither names.

Not owed, now fixed too: removing the "Draft" mark left the node tests green; renaming a tab updated the words but not the pictures.

**Second cut, checked again:** sha256 and trees match; ledger 0; lint 0; both off builds 783 of 783 identical; the lane's tests 22 of 22; the panel check, 0 problems; the owner's page has the new words; all 52 new pictures looked at, everything in them made up. My 28 questions now give 28, but the two it had missed were taught to it, so that is not a new score. My 4 new faults: 3 red (Draft mark, a renamed tab, the renamed special-times button); taking out one search phrase stayed green because others cover it. The walk: 0 problems in the new view. In the classic view, 1 failure in my first run, with two walks running at once (`dol-open-close` step 5, waiting for "DOL reopened"), then 0 in three runs of that guide and one of all 10.

Not run: Outlook and TEAMS themselves; the bytes with the switch on; a screen reader.

### Grades 6 to 8, patch 5: circle graphs (`PATH_DATA_DISPLAYS`, off)

`GRADES-6-8-5-circle-graphs` (`ed29b266ca7d`), on main `d542afea7b2f` with patches 1 to 3. **TAKE WITH CHANGES.** The answer keys and the server's part are audit ten's.

- **The third cut (`b8d54e3ab7b5`, tree `dc6b31b8e093`): TAKE.** The lane's full suite on this cut: 22,168 pass, 0 fail, 2 skipped. Names in the list start inside the picture, and a long one takes another line. I drew 100 cases, with text up to 200% at 320 to 1366 wide. Only seven, with made-up names of ten W's or M's, still run past the edge. Off build 783 of 783 the same, 38 of 38 tests, ledger 0, lint 0. With the new line-wrapping taken out, its test goes red.
- **The second cut, now void (`1907600ffb59`, tree `27b3d8623c2c`): TAKE WITH CHANGES, one line, once the lane's full suite is clean.** The three points below are fixed: the words are the size the student asked for (14 px, 21 px at 150%), titles wrap, and 9% is refused. Ledger 0, lint 0, off build 783 of 783 the same, 38 of 38 tests, 5 of 5 new planted faults red. I drew 100 cases, 320 to 1366 wide, up to 200% text.
- **Still owed:** where the names are listed under the circle, a part with a ten-letter name (the most allowed) loses the start of its line, such as "A: Basketball, 20%", at 390 with 200% text and at 360 with 150%. The list's left edge goes below zero; keep it at 4 or more. No draft question reaches this.
- What follows is about the first cut.
- sha256 and tree of the first cut (`235e268e4f25`) match, ledger 0, lint 0. Off build: 783 of 783 files the same as patch 3's. Its test file: 36 of 36.
- **What reads well:** at normal text on a laptop and at 390 wide, light, dark and in a contrast theme. I measured every part's arc in the drawing, for the five questions and five harder graphs of my own: each matches its number. No name touches another or the circle. A screen reader's table has the same numbers.
- **Owed 1: on a phone, larger text makes the graph's words smaller.** In `circle-part` and `circle-two-parts` at 390 wide they are 13.3 px at normal text, 12.5 at 150% and 12.0 at 200%. In the bar graph, histogram, dot plot and box plot they go from 13 to 19.5 and 23.4. At normal text they are 10.3 px at 360 wide and 6.3 at 320, too small to read.
- **Owed 2: a title is cut off.** "How students get to school" runs off both sides of the picture at 150% and 200% on a 390 phone, and at 150% on a 360 one.
- **Planted faults:** 5 of 6 red. Letting a part as thin as a twentieth of the circle through stays green; the rule is a tenth, so a test just under a tenth is owed too.
- **Raised, not owed here:** if the text size changes while a question is open, no display's drawing follows until the page is resized or opened again. Patch 2 has the same.
- Not run: my own full suite.

### Grades 6 to 8, the latest cuts (22 December, evening)

The lane's own full runs failed three standing tests, so it recut all three. Every hunk that changed since my last look read. Ledger 0 and lint 0 on all three; patches 2 and 3 still build byte for byte the same as patch 1 (783 of 783). Nine test files that cover the changes, 134 of 134.

- **Patch 2, high contrast (new):** I looked at bar graph, histogram, box plot (one and two) and dot plot (one and two) with forced colors, dark and light. Every bar, box, median, dot, grid line and number shows in the theme's colors. The stem-and-leaf plot is a table with no drawing.
- **Patch 1:** the 7.11A Step by Step question is again exactly main's. The ticket story is a new question: 60 of my own checks through the real grader, 0 unexpected; answered right by keyboard at 1366 light and 390 dark. The point-snapping words are the same.
- The counts go to 1,177 course questions. The public site may say so only once the new Path release is published; the site claims ledger states this.

- **Patch 3, corrected after audit ten's full run on an earlier cut:** that run had four failures from these patches. On the latest cut I ran all four files: `specialCaseEquationPreflight`, `workViewHelpAndMethod` and `forcedColorsStylesheet` pass; `toolDraftRestoreSweep` still fails (3 of 4). I had not run it before, so my earlier TAKE missed it. On my own copy I added one scene and the `PLACE_A_POINT` line in `toolDraftRender.mjs`: 4 of 4, so the tool brings saved points back safely and only the scene is owed.
- **Patch 3, fifth cut:** three test files differ from the fourth, no product code. The scene is in, and a new test reads the points back off the line after a reload. Those four files and the two place-a-point files: 72 of 72. Ledger 0, lint 0. With the restore broken on purpose, the new test goes red.
- **Patch 3, sixth cut:** six added lines in one test file, nothing else. Ledger 0, lint 0, build still patch 1's, 783 of 783. Its tests and the saved-work sweep, 36 of 36.
- The lane's own full run on patch 1: 22,111 pass, 0 fail, 2 skipped. Mine, on all three patches together: 22,161 pass, 0 fail, 2 skipped.

The next section is about the cuts before.

### Grades 6 to 8, the recut patches

Every changed hunk in the screens, tools, drafts and tests read; ledger 0 and lint 0 on all three. With their switches off, patches 2 and 3 build byte for byte the same as patch 1 (783 of 783). Patch 1 against main: `Graphing2`, `pathToolContracts`, `editorPreflightWorker`, `PathCoverageAudit` and Vite's manifest differ.

- **Patch 1, the hint:** fixed. On all 7 story graphs, at 1366 light and 390 dark, I opened every hint, note and direction I could reach before an answer: none states the equation, the slope, or a rise and run. I read the last of the three hints in the code, not on the screen. All 7 answered right by keyboard alone at both sizes, no sideways scroll. The drafts differ from the first cut only by the new field on those 7.
- **Patch 2, the drawing:** fixed. The new test reads each mark against the printed axis. The histogram check is in.
- **Faults:** 6 planted (median at the lower quartile, a short whisker, half-height bars, the histogram check removed, a hint naming the slope, the new field not sent to the student): all red. The lane's tests for all three, 79 of 79.

- **Patch 3, third cut:** only `placePoint.mjs` (audit ten's part), its ledger row and its tests differ from the second. Ledger 0, lint 0, the switched-off build is still patch 1's, 783 of 783, and its tests pass, 18 of 18.

Not run: my own full suite, held until the lane sends its results. The sections below are about the first cut.

### Grades 6 to 8, patch 1 (no switch; content)

Ran: 25 questions, 10 changed and 15 new, both bank copies equal. My own answers through the real server grader, 6 draws of each: 1,014 on the 18 questions with answer boxes, 0 unexpected (keys, wrong options, wrong numbers, blanks, and an equation with its sides swapped, spaces, capitals, `×`, `·` or `*`). All 25 answered right by keyboard alone at 1366 light, and 6 of them at 390 dark, no sideways scroll. Grades 6 and 7 show the calculator as unavailable. Its tests, 31 of 31. My planted faults: 8 of 8 red, one of them (a wrong worked solution) only because the drafts copy differs.

Build: with file-name hashes evened out, only `PathCoverageAudit` and Vite's manifest differ from main; first load within baseline.

At a deploy: I rebuilt the release and got the committed identity (`course-path-v2-99d6e17fa2e52ee6`). Hosting alone gives the administrator "Deployment mismatch" with publishing off; `deploy:path-admin` gives "activation required". Read from the code, not deployed.

Owed: "Stuck? Show a hint" in the Graphing tool, open before any try, ends with, for example, "slope 15 over 2 means use a run of 2 and a rise of 15". On 8.4B graph the unit rate, 7.4A graph from one pair and the grade 6 and 7 graphs, finding that rate is the question (`src/tools/graphing2/Graphing2.jsx`, `hintsForMode`). Older questions give the equation in the prompt, so it told them nothing new.

Not run: wrong graphs by my own hand (the lane's test sends four for each graph question); all 25 at 390 and in dark.

### Grades 6 to 8, patches 2 and 3 (off)

Ran: both off builds byte for byte patch 1's. I worked out one draw of each of the 21 display questions by hand: every key right. With the switches on, 7 displays at 1366 or 390, some dark: the box plots and bars I measured back from the drawing match their numbers. Two place-a-point questions answered by keyboard alone and marked right, with visible focus. The lanes' tests, 31 and 16, pass.

Owed in patch 2:
1. Nothing tests the drawing. With the median line drawn at the lower quartile, with a whisker wrong, or with bars at half height, all 31 tests stay green, and a student reading that picture correctly would be marked wrong. A stem-and-leaf key saying "2 | 3 means 203" stays green too.
2. A histogram with a count of 7 on a scale of 5s is accepted; the same bar graph is refused. No draft has one today.

Patch 3, not owed: with every point placed, a stray click moves the last point.

### Shapes on the plane, second cut (`NEW_COURSES`, off)

Every changed hunk read. Ledger 0, lint 0, off build 783 of 783 identical to main.

- **The three changes I asked for are in.** 15 typed numbers and 17 typed rules of my own: `1 1/2` is one and a half, `3 4` is refused. The only two read wrongly are mixed numbers in LaTeX, which these plain text boxes do not produce. A stray press moves nothing and says what to do. Pre-Flight stops the tool on a DOL, quiz or test.
- **Given to a class in the real app, switch on, which my first audit did not do.** The lane's ten questions imported, and Pre-Flight let them through. I assigned them to a class, opened them as a student at 1366 and at 390, and answered question 1 by keyboard alone: marked correct both times, no sideways scroll, no page errors. The same file as a DOL cannot be saved: "4 things still to fix".
- The lane's keyboard run passes at both sizes, all three kinds of question. My 8 planted faults: all red. Its tests, 18 of 18. My full run: 22,097 pass, 0 fail, 2 skipped.
- It applies on main `53cb8403c` after the polish fixes and both guides patches, and grades 6 to 8 patch 1 applies after it.

Known limits, stated by the lane: the moves can be read in the browser's copy of the question, and it cannot be done without sight.

Not run: the other nine questions inside the assigned lesson; the teacher's view of a student's work on one; mouse or touch on the second cut.

The section below is about the first cut.

### Shapes on the plane (`NEW_COURSES`, off)

Ran: off build 783 of 783 identical. The moves against my own formulas on 4,000 random lists, with undoing and the written rule: 0 disagreements. The lane's browser run at both sizes: pass. axe on five screens, light and dark, 1366 and 390: 0 problems. Its tests, 13 of 13. My planted faults: 10 of 12 red. The server grader is also for audit six to read.

Owed:
1. `readNumber` drops spaces, so "1 1/2" is read as 11/2 and "3 4" as 34. A scale factor of 3/2 typed "1 1/2" is marked wrong. Read it as a mixed number, or refuse it.
2. With every vertex placed, one stray click or Enter on the grid moves vertex A, though the steps say to choose a vertex first.
3. `supportsAssessmentMode: false` is read by nothing in the app, and the question sends the browser its moves, which are the answer in two modes. It needs a check that refuses the tool on a DOL, quiz or test before the switch is turned on, and a test.

Not owed: a scale factor below 0 is refused, but no test holds it. The screen reader is told the figure's letters but not where its vertices are, so the question cannot be done without sight.

### Together, on main `32a5b9bb4`

Both guides patches, the second combined polish cut, Shapes, the second Geometry patch and grades 6 to 8 patch 1 apply in that order. Grades 6 to 8 patches 2 and 3 then clash: in `vite.config.js`, one plan document, and for patch 3 also `pathToolContracts.mjs` and `pathQuestionQuality.mjs`. All three grades 6 to 8 patches apply first; Shapes then clashes in two test helpers. Whichever goes second needs a recut. No tests run on these trees.

### Together, on main `53cb8403c`

TG-B1, TG-B2, grades 6 to 8 patch 1 and Shapes apply in that order. Grades 6 to 8 patches 2 and 3 then clash in `vite.config.js`, where each lane adds a line at the same place; patch 3 also clashed because patch 2 had not gone on. No tests run on the combined tree.

## Polish notes

- **Secure Test, on main today:** opening one new tab counts as two or three warnings, and coming back always makes three, so the Test pauses at the first slip. The notice says "(1 of 3)", which tells the student they have two left. Seen with real keys on `498674247`. One slip should count once, or the notice should say what happened. **Fixed by `SECURE-ONE-SLIP`, above.**

Raised only; none of these holds a patch unless its row says so.

- New teacher view, a class's attendance (`next/ClassAttendance.jsx`, in the queue): the mark buttons switch themselves off while one saves, so the keyboard loses its place. The polish set mends the same on the other two attendance lists.
- Setup, Accounts: a "Reset PIN" that cannot be pressed looks the same as one that can (main).
- Library, "Assign to class" with one class chosen: the teacher lands on Assignments with a small message and no form when the lesson is not that class's (main).
- My Math Path graphs: the screen reader hears the marked point in the graph's name, then "Positions are not read out while this question can be answered" (main).
- Gradebook, one student's answers: each question is headed by its internal type name, such as "planeFigures"; the response window asks "Why was this marked wrong?" on a right answer; and "View Student Work" opens only the scratchpad (main).
- My Math Path, a week with a skill whose practice is not published: the card still says "Finish 4 more sessions to earn at least 80", and the week's grade still counts the session nobody can start (main; `WEEKLY-PATH-READY` makes it easier to see).

## The base I compare against

- Main `d542afea7b2f` built twice with the same stamp: 783 files, all 783 the same byte for byte, so any file that differs under a patch differs because of the patch.
- **The polish faults on main, reproduced by my own driver** on the real app (in-memory Firebase), a student in an open Warm-Up:

| Fault | What I measured on main |
| --- | --- |
| The Warm-Up band covers the question bar (1366 x 768) | Scrolled 400 px or more: Back, Previous, the question list, Next, Overview and Show progress are all under the band. The band is pinned at 39 to 88 px and the bar at 45 to 97 px. |
| The Warm-Up pop-up is in the way | On a laptop it lies over Hide task and Open Work View. On a phone it lies over the whole question bar, and over a Spotlight request's two buttons. |
| The bottom tool bar covers the question (1366 x 768) | The bar is 900 x 133 px in a page 1,084 px wide, and answer cards lie under it. |
| A Spotlight request is out of sight | A student scrolled into the question gets it 513 px above the top of the screen, with focus unmoved. |
| Calculator keys (scientific) | The number keys are out of order, in rows of four. |
| "Open full student record" (both widths) | The panel closes, no record opens, and the teacher is back in the list with focus on the student's name. The "Open" button beside the name does open the record. |

Not checked on screen by me yet: the sample name (it is in the code of the create-student form) and the ranked list.
