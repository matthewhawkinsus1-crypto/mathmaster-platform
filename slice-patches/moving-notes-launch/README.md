# Moving examples and Classwork notes: the walk, and "Watch it"

Base: `77a0767025f4` (tree `89678273d9ab`). Walked in the made-up school on 30 December. **Both features are off, and nothing here turns them on.**

## Part 1. The walk: the short answer

- **Moving examples: ready to switch on.** They work on a phone, a Chromebook, by keyboard and with reduced motion. They cover little: **83 of the 1,664 questions in the lesson files, in 15 of 55 lessons.**
- **Classwork notes: work, but are only the first slice of what was designed.** One kind of card exists: fill in the word. No grading choice exists, and the teacher sees nothing afterwards.
- **"Do we have animated tools in the notes, like the promo video?" Not today.** The two features do not touch each other. Part 2 below joins them.
- Turning either on needs a **website release**. No server, rule or data change.

### What a student has with moving examples on

- The example opens as it does today. Now each step moves: the tile lands on both sides, terms are crossed out, the new line appears. On a graph the rise, run, point, line and shading arrive one at a time.
- Play, Pause, "Watch this step again", Slower, and No movement all work. With reduced motion on the device, nothing moves and Play is not shown.
- Where there is no moving example, the student sees what they see today: 20 questions are played by the tool but stand still, 765 have the steps in words, 666 have no example. 130 are on a DOL, quiz or test and have none by rule.

| Moving, by tool | Questions | | Moving, by standard | Questions |
| --- | --- | --- | --- | --- |
| Systems of inequalities | 40 | | A.3D, A.3H | 20 each |
| Draw a line | 17 | | A.3C, A.5A | 11 each |
| Systems of equations, by graph | 14 | | A.3F | 9 |
| Equations on the balance | 12 | | A.3G, A.2G | 5, 4 |
| **Algebra II, any tool** | **0** | | A.2F, 7.11A | 2, 1 |

### What works with notes on

- The teacher ticks "Open Classwork with fill-in-the-word notes" in Review / Edit Setup, types one card on each line or adds cards from the lesson's tips, and sees a preview. Saved, closed and opened again, it is all there.
- The student meets the cards before the first Classwork question, one at a time, and can go to Classwork from the first card. After two misses, Show me gives the word. After a reload the words are still there.
- The cards stay behind the Notes button in Classwork and Practice. They were not there on the Warm-Up or the exit ticket.
- Tips make cards in 27 of 55 lessons, 56 cards in all. Elsewhere the teacher types them.

### Unfinished, or not good enough yet

1. **The teacher cannot see who filled in the notes.** Nothing about them is on the assignment's details page.
2. **Not built from the design:** finish-the-example cards, sketch cards, a grading choice, a printed copy, a copy for a student whose plan asks for one.
3. The bar still says "Question 1 of 2" while the notes are open.
4. After "Start Classwork" the worked example opens at once, so a student passes two doors before the first question.
5. A miss says "Not yet. Look at the board, then try another word." At home there is no board.
6. Two whys are not simple, and simple was the owner's word: "Collect the numbers on the other side", and "Put the value back into the first equation" where there is only one equation.
7. The last slide has a long dash in it: "Your question uses different numbers — use the same steps on it."
8. Typing `[[ ]]` around a word works, but it reads like code, not like a finished product.

No page error, no sideways scroll and no button under 44 px was seen in the walk.

### Bytes a student or teacher loads first (compressed)

| Build | Sign in | Student Home | Teacher Home |
| --- | --- | --- | --- |
| Off | 138,273 | 663,035 | 789,202 |
| Moving examples on | 0 | 0 | −2 |
| Notes on (the same with both on) | +15 | +1,732 | +1,747 |
| Both, and Watch it | +71 | +2,753 | +2,929 |

All four are within the first-load budget. The example player itself grows from 6.9 to 9.5 KB and loads only when an example opens.

### Tests that pin "off"

- Moving examples: five. Three in `movingExplanationsOff.test.mjs` and two in `stepAlgebraReplayOnce.test.mjs`, which compare every worked example byte for byte.
  The words have not changed: with the moving parts left out, every example matches. The switch-on patches now check that both ways.
- Notes: one, in `classworkNotes.test.mjs`.

I first reported three. Audit four found the other two, in the part of the suite I had stopped before reaching.

### Checks run with the switches on

`classworkNotes.mjs` 23 of 23, `stepAlgebraReplayMoving.mjs` 29, `planeReplayMoving.mjs` 41, `movingNotesInNewView.mjs` 76. All passed.

**Not tried:** a real phone or Chromebook, a real screen reader (names and focus were checked, not listened to), Safari or Firefox, and a real class.

## Part 2. "Watch it" on a note card: `01-WATCH-IT.patch`

**Built, off behind its own switch `NOTES_WATCH_IT`.** Audit four: take, nothing owed. With it off, every built file is the same as the base's, byte for byte. The same is true with only this switch on: it needs both others.

- **Teacher:** under the cards in Pre-Flight, each card has a list: "No Watch it button", or one of the lesson's questions, by name and by the problem it plays. Only questions whose example moves are listed. No card has one until the teacher picks. "Match n cards for me" fills in cards made from tips where the standard matches. A lesson with none says so. If a picked question is later edited, moved to the DOL or
  removed, Pre-Flight drops the pick and names the card that lost it, and the student gets no button once it is out of Classwork and Practice.
- **Student:** "▶ Watch it" under the card. The example takes the card's place and starts to play, with Pause, watch again, Slower and No movement. "Back to the note" or Close brings the card back as it was. It is behind the Notes button too.
- **Never** an item on the assignment. Never on a DOL, quiz or test, nor anywhere hints are withheld.
- **Nothing** is graded, recorded or kept, and nothing is fetched before the press (checked). The press then loads about 11.5 KB.
- **Its numbers usually differ** from the question's own example. Not where the lesson wrote that example itself: then there is only the one. Audit four counted
  9 such questions among the 86 then on offer.
- **Only questions with the same numbers for every student are offered:** 67 of the 86 whose example moves, in 12 lessons. This is the integrator's ruling, the safe
  side. For the other 19, audit four made 5,700 students' versions: none was the card's own problem, but 9% would have been refused by the check that runs on the
  question itself. Offering them later is new work.
- **Its limit:** of the 56 cards the tips make, only 9 match a moving example by question or standard. For most cards the teacher picks by hand, and 43 of 55 lessons have nothing to pick.

Checks: `tests/platform/notesWatchIt.test.mjs` 14 of 14; `tests/browser/notesWatchIt.mjs`, all passed (keyboard only, reduced motion, 360 px phone, 200% text, dark).

**Second cut.** Recording the clips showed two faults, now fixed: "This card is done." stayed under the player, and on a short screen the
step's sentence was below the fold. The first cut (`f8dd5dff…`) is withdrawn.

**Third cut, from audit four.** A pick that had gone stale is dropped and said. Three claims that no test held now have one: an assignment item is never the example,
the numbers differ from the question's own generated example, and only Classwork and Practice are offered. I broke the code four ways and each turned a test red.
One test that pinned the player's old source line follows the new one. The second cut (`622f3752…`) is withdrawn.

**Fourth cut.** Only questions with the same numbers for every student can be picked, with a test. The third cut (`f8e54872…`) is withdrawn.

**Fifth cut.** The whole suite found one more red test: the guard that looks for listeners left open reads any function named `watch…` as one. Three plain helpers
have new names; nothing else changed. The fourth cut (`6820c7e3…`) is withdrawn.

### Two clips for the owner (made-up school, 1920x1080, no sound)

- [`clips/watch-it-student.mp4`](clips/watch-it-student.mp4), 26 seconds: a student fills in the word, presses Watch it, and the example plays to its answer.
- [`clips/watch-it-teacher.mp4`](clips/watch-it-teacher.mp4), 22 seconds: a teacher ticks the notes, types two cards and picks an example. The recorder cannot
  film a browser's own drop-down, so the list is shown opened out on the page; in use it drops down as any list does.

## Who finished the notes (`02-WHO-FINISHED.patch`, on top of 01)

**Built and off.** The owner said yes on 30 December to building it (Q729), and to Show me being shown to the teacher and said on the cards (Q730). Its switch is `NOTES_PROGRESS`. It does nothing
unless `CLASSWORK_NOTES` is on too.

- **The teacher** presses "See who finished the notes" on an assignment's details page: "1 of 12 finished. 1 started. 10 not started yet.", then each name.
- **The student** reads on each card: "Your teacher can see when you finish and how often you use Show me."
- **The server answers with counts only.** One new call, `getClassNotesProgress`, reads the student's own work backup. Teachers still cannot read that backup.
- **Who may ask:** the class's own teacher, and the platform's one administrator in that account's own district. No district has an administrator of its own here. Refused, each with a test: a teacher of another class, a teacher of another
  district (even if the class names them), a student, a signed-out caller, and an assignment not given to the class.
- **No answer text comes back.** A test puts an unfinished answer in the backup and checks that neither it nor any word of the notes is in the reply.
- **A student who finished is never told as "not started".** A student's backup holds the newest 120 entries, or 400 KB, and drops the oldest; the notes come first,
  so they went first (audit four). With the switch on, the backup now keeps the notes beside that limit, and no other work loses its place. If an older page dropped
  them all the same, the teacher reads "Not known", with what that means.
- **Off:** the call refuses everyone before it reads anything, and the built files are identical (0 files differ).
- **Turning it on** needs the server's release first, then the website's. The switch-on patch is not cut yet.

**Two changes from the design note.** "Not opened" became "Not started yet", because reading the cards without filling a blank is not saved. And "used Show me" is
counted by blank.

**Checked:** new tests 11 of 11; browser check 20 of 20 on laptop and phone sizes; the made-up school from a student's phone to the teacher's page, finished and
half done; the two-district emulator suite 5 of 5 (on the cut before this one). I broke the code 15 ways, audit four's ten among them, and each turned a test red. **Not tried:** a real server, a real class, a real phone. Whole suites: see the end of this page.

Pictures: [`clips/who-finished-teacher.jpg`](clips/who-finished-teacher.jpg), [`clips/who-finished-phone.jpg`](clips/who-finished-phone.jpg).

## Does watching count as help? (`03-WATCH-COUNTS-AS-HELP.patch`, on top of 02)

The owner's yes to Q726, built and off with the rest.

- **At the start of Classwork:** watching is not marked.
- **From the Notes button on a question:** the next try on that question is marked as helped, exactly as when a student asks for an example there.
- Pre-Flight tells the teacher both.

Checked in a browser by submitting a real try three ways: nothing watched, watched at the start, watched from the question. Only the third is marked, and the check
fails when I take the mark out. It also adds the small test audit four suggested: an example that does not move is never played. Off, the built files are identical.

## Finish the example (`04-FINISH-THE-EXAMPLE.patch`, on top of 03)

**Built, off behind its own switch `NOTES_EXAMPLES`.** Off, every built file is the same as the base's, byte for byte. Pictures: `clips/finish-example-teacher.jpg`, `clips/finish-example-phone.jpg`.

- **Teacher:** in Pre-Flight, types an equation. MathMaster works out the steps, and the teacher ticks what students fill in: the amount in a step, or the new line after it. Four is the most. Three are ticked to start in an equation such as 5x + 3 = 2x - 9. Up to four examples, and twelve cards in all.
- **What it takes today:** equations in x, whole numbers, at most one x term and one number on each side, one answer: x + 4 = 9, 2x + 4 = -8, 5x + 3 = 2x - 9. **Refused:** parentheses, fractions, decimals, other letters, powers, inequalities, and like terms still to be added (2x + 3x = 10). The teacher is told this in one paragraph, what they typed stays in the box, and nothing is saved.
- **Student:** a note card with the worked equation, a line for each step. They type into the blank. 3x = -12, 3x=-12 and -12 = 3x all count; another step's line does not. Half a line is told "This blank is a whole line", and is not a miss. After two misses, Show me.
- **Never a problem on the assignment:** refused in Pre-Flight, and checked again when the card is drawn and counted. If a problem is later changed to the same equation, the card goes, and Pre-Flight says so. It is compared as an equation: either way round, a side's terms in any order, any letter for x, typed or LaTeX, wherever the question shows it. Hints and worked answers are not read. **Its limit:** it reads the numbers written in the lesson. A question that gives each student different numbers can still, rarely, give one student the same equation.
- **Twelve cards in all, words first.** When word cards leave no room, Pre-Flight says how many examples are left out.
- **"Who finished"** counts these blanks the same way. The server compares and solves nothing.
- **No grade, attempt or mastery,** and no new collection, rule, index or callable. With `NOTES_PROGRESS` on too, turning this on needs the server's release first.

Checked: 13 new tests. One works more than 300 equations through and checks every line has the same answer; one takes the linear equations of the lesson files and finds each refused in its own lesson as written, turned round, and with its terms swapped. A real browser, laptop and phone size, by keyboard for the main steps: 72 of 72. I broke the code 34 ways: 32 turn a test red, one needed a new test, and one was a line not needed, now removed. The "Watch it" and "who finished" browser checks still pass.
**Audit four on the first cut:** take with changes, four owed. This second cut makes them: the check above (it had missed swapped terms and problems outside four fields), the left-out warning, and the missing tests. Audit four then asked for one more: an equation beside a number, a lone letter or a bracket was missed ("Question 4", "1.", "for $x$."). This third cut finds those too. Still missed: brackets around one side or the letter, as in (2x + 4) = -8, and an equation with no $ around it followed by a number in brackets, as in 2x + 4 = -8 (5 points). Audit four: take, nothing owed.
**Not tried:** a real phone, a real screen reader, Safari or Firefox, a real server or class, and the whole Pre-Flight window with this switch on (its notes panel was driven by itself).

## Files, hashes and trees

| Patch | Goes on | sha256 | Tree after it |
| --- | --- | --- | --- |
| `01-WATCH-IT.patch` | the base | `59dae7994b94d98613e6b03a670f4ccd14f9a4ba42121f9cf96e87ea34892b15` | `56e9fc2199d9f76f74aba2ac641375731d75147f` |
| `02-WHO-FINISHED` | `01-WATCH-IT` | `53ed41c4d7a2e83f677b94673814763ba108866bccefa4e5c636714958935244` | `e0cfb97d72c92815bd44745e617ee522400a8500` |
| `03-WATCH-COUNTS-AS-HELP.patch` | `02-WHO-FINISHED` | `d650b38f5285c84923f46819da95b9a85a4e6ad82ec7f755933d947a43afb524` | `e78f063072b8bb7de03cb69f849882b1e73c6b47` |
| `04-FINISH-THE-EXAMPLE.patch` | `03-WATCH-COUNTS-AS-HELP` | `95b8856afa4839d8520a0e47f630e6c0bcfcc7692ffb3696f99b3d992a301b1c` | `42ec6d63227149aee78ce0ebed5c30bf12751f19` |
| `05-FOUR-SIMPLER-LINES.patch` | `04-FINISH-THE-EXAMPLE` | `40e71ce6a1ca9ed82fd2eda5c4207999125d1e0ac95816bee383ab289d6f0e9f` | `8f81cde5f97989e1110e0a97adb063f210dc3099` |
| `not-applied/MOVING-ON.patch` | the base | `4aeb9ce3e4861b9a11566b5d799a9896c7f47086020517c8fb3767085e9ef8ae` | `f1f9966e64be3a626de1f6a85744b7dda6e02e19` |
| `not-applied/NOTES-ON.patch` | the base | `e66884bc58cd436dfa964253aa96373b04615189ec2910062158ba026cbd91ee` | `50aad5003cbc9d01c44bfd43c9a4ce8484cd74dc` |
| `not-applied/BOTH-ON.patch` | the base | `9c2fd3a93f45037119572cdd4633008246b62cf43499b61f02881e8a1f4f82aa` | `808125542fecf366e50346e7be6ebed67254c409` |
| `not-applied/ALL-THREE-ON.patch` | `03-WATCH-COUNTS-AS-HELP` | `9bc3928ed91c806ff096942a11260d9fa370719a2e239a16786e673910428943` | `290249286748ff1f53a175587e090442e5912332` |

**The four in `not-applied/` are for the owner's yes only. Take one of them, not several:** they change neighbouring lines. None loosens a test. What pinned "off" now pins "on", and what off means is still checked, with the switch stood off by name.

**`ALL-THREE-ON` must not go on without `03`.** Without it, watching from Notes on a question would not be marked as help, against the owner's yes to Q726. It is now cut on top of 03 and does not apply below it. It leaves "who finished the notes" off. Before it goes on: a whole run on its tree, and `tests/browser/notesWatchIt.mjs`, which alone holds two of the ways the mark could be lost.

**Whole suites: `03`, which holds 01 and 02, is clean** on the tree in the table: 25,446 passed, 0 failed, 2 skipped (they need the emulators, and are skipped without them); tools 2,165 of 2,165. Audit four: take 01, 02 and 03, nothing owed. **These three can be placed.**
**`04` is clean** on the tree in the table: 25,459 passed, 0 failed, 2 skipped (the same two); tools 2,165 of 2,165. Audit four's TAKE waited only on this. **It can be placed, after 03.**
**`ALL-THREE-ON` is clean** on the tree in the table: 25,447 passed, 0 failed, 2 skipped; tools 2,165 of 2,165. Audit four's TAKE on it still waits for the owner's yes to turn things on. **It does not go on before that.** Its whole run was on 03, without 04.
**`05` is new** (the owner's yes, Q749). It changes only words: choice 6 below. **Three of its four lines are in worked examples students have today, so they show as soon as it is released.** The fourth is in notes, which are off. No stored test value was changed: the test puts the two new sentences back to the old words and gets the same 922 examples. 1,110 related tests, none failed; both browser checks passed (notes; the worked-example player, 454 checks). It goes on after 57 of the after-release list too, tree `7c78d52d5d7add8064aa6994b499d6372614fe43`. Audit four: take 05 with 05b (below), always together, nothing owed. Without 05b one test fails. Whoever places them runs `npm run check:writing` once on the final tree.
**The four in `not-applied/` are replaced.** They were cut below 04 and do not go on after it. Use the ones in `after-release-list/`.

**`after-release-list/`: on the end of that list** (after its 60, tree `2772bcc7a2f4`, list at `225bf1b91`). In this order:

| Patch | What it does | sha256 | Tree after it |
| --- | --- | --- | --- |
| `05-FOUR-SIMPLER-LINES.patch` (the one above, as it is) | words | `40e71ce6a1ca9ed82fd2eda5c4207999125d1e0ac95816bee383ab289d6f0e9f` | `11432871d072559b7bdc768fef0484deabf315fa` |
| `05b-LIST-OF-LONG-TEXTS.patch` | **goes with 05, never apart**: a list a test checks; no words change | `e5301002ad68fc4401738f2b624b7e9e89e9ddc1382cf71ab60677bfce0ef70e` | `09cdbda2abbde8f3d686fc8f3f6c574d83bd7618` |
| `06-MOVING-EXAMPLES-AND-NOTES-ON.patch` | turns on moving examples and notes (yes: Q747, Q748) | `0499b7f68edd505a2c45f0247399a2ead468dc4dc77e603786d5cd5143c742a5` | `2acb046b8493c00f3d3d0b1f84b2ab23f0ee7503` |
| `07-WATCH-IT-ON.patch` | turns on "Watch it" (yes: Q765) | `35501f71ad52fa32a6d4e6397f15cb981e1e08781f590bad081a4bccb09b4c94` | `dc643cd66196e2c51c55fcd6f39a7df9ff4b3fe8` |
| `08-GRADED-NOTES-1-THE-RECORD.patch` | graded notes, step 1 of 4: off, and no grade reads it | `5c7d43ce506eaf1b051e44a997a57ad3c096eb84c4c0a97407fb1de8bc211ed1` | `8ad61890804a2bb9a3bf5596fe21ebdcf5cd962e` |
| `09-GRADED-NOTES-2-THE-GRADE.patch` | step 2: one Classwork grade in all four places, off | `12a735d2bdcb2c7a9052ef16580cd2f99e330ccad34fa8785c330ab49f074581` | `756746938f911d902e8bf357ef0bd3c52fd1aae0` |
| `10-GRADED-NOTES-3-THE-COUNT.patch` | step 3: the server counts the notes, off | `160299355140edf27bc39f9b4940150bb55a7b81b3e73b35d134f4b6016077bf` | `bb3174c6df365de71790586af67d1fbe08d90df1` |
| `11-GRADED-NOTES-4-THE-CHOICE.patch` | step 4: the teacher's choice in Pre-Flight, and what each side is told, off | `a357513519d358973287394b5525f0cc29f0f25a1a0119c8dfffc2663bc85da8` | `deb8e5c695c6b7de8154a0fa47ae37be7a5d379f` |
| `12-GRADED-NOTES-5-WHAT-THE-AUDIT-ASKED.patch` | step 5: what audit four asked for, off | `44baf0c86d9074fa439e8c742460b46b484a07c787a4592d35858ec9729be617` | `39f47c88d4e4082098798896b0bb4668d9e44b58` |
| `13-HELP-AFTER-TWO-MISSES.patch` | help after two misses, in Practice (yes: Q813 to Q819), off | `b9164f7d0c9c0224f18e8c8bc52205db562b64eb8b29ffbd930f3776b1461453` | `112713078836f1d3b9f286ad248e899d4dda3779` |

"Who finished" and finish-the-example stay off. 

**The whole run on 05, 06 and 07: one real failure, now fixed by 05b.** 26,133 tests: 26,129 passed, 2 failed, 2 skipped (they need the emulators). Tools: 2,174 of 2,174.
- **The real one:** 05 made some long worked examples shorter, and the list of texts that are too long was not brought up to date, so `writingStandard.test.mjs` failed. 05b is what `npm run check:writing -- --shrink` writes: 14 lines gone, 44 changed, none longer. With it, all 31 tests that read the list pass.
- **The other:** the machine ran out of memory and stopped `districtWrappedMathPath.test.mjs`. Run by itself on the same tree, 6 of 6 pass.
- The whole run was not done again after 05b. The whole run on the tree after 11, with the first cuts of 06, 07 and 08, holds all of these and is clean: 26,188 tests, 26,186 passed, 0 failed, 2 skipped.
- Only `notesWatchIt.test.mjs` differs between the tree with 06 alone and the tree with 07 too.

**Audit four read 06, 07 and 08 on 30 December, and all three were cut again.** The first cuts are withdrawn (06 `4588f129…`, 07 `764277b9…`, 08 `0dd497fd…`). No product code changed, only comments in it.
- **06: two browser checks would have gone red.** `stepAlgebraReplay.mjs` and `planeReplay.mjs` check the still picture, and with the switch on the picture moves. `npm test` does not run them, so the whole run could not show it. They now run on a server where the switch stands off by name. The two moving checks run on the plain server, on the shipped value. No check was loosened. `ALL-THREE-ON` above has the same gap: do not use it.
- **07:** its note now says the owner said yes.
- **08: two tests added.** One holds that a check stored before notes could be graded still matches, by two values worked out with the old code. The other holds that the three choices are not offered without the rules on a lesson. Each goes red when its line is broken.
- **The switch ledger** is clean from 05b. From the list's own base, audit four and the built-in AI lane both found records to join. That small patch is cut when these are placed, because it depends on what sits under them.
- **08 changes `firestore.rules`**, so it must go with a rules release.

**Audit four: take the new 06, 07 and 08, nothing owed.** The whole run on 05 to 07 stands for the new cuts, which change only comments in the product. **06 and 07 can be placed when the integrator asks, and not before.** The final tree still needs its own whole run. 08 to 12 are graded notes, built and off. **Audit four: take 08 to 12, nothing owed, only together, once the whole run that holds 12 is clean. It is clean:** 26,205 tests, 26,203 passed, 0 failed, 2 skipped; tools 2,174 of 2,174. It ran on the first cut of 12 (tree `21e5a7f03a34`); the second changes only a notes page and ledger words. They wait for the integrator's word and a place on the list. 08 needs a rules release first.

**Graded notes, in short.** In Pre-Flight a teacher picks "Not graded" (where every lesson starts) or "Graded for finishing". Each blank filled in earns its part, and Show me takes nothing off. All the notes together count as one Classwork question, and never more than 10% of Classwork unless the teacher changes that. The gradebook, the Grades page, Google Classroom and TEAMS show the same grade. It cannot be turned on or off once a student has started the lesson. The server counts, from the notes the student saved; the page sends no count. Notes for a student whose plan fills them in are not built.

**Checked:** new tests for each step; every rules test on the emulator (616 of 616, on step 1); a browser check on laptop, phone, large text and dark; 31 deliberate breaks, each red in the end; first load within its limit. **The first cuts of 09 and 10 are withdrawn** (`6b7cd39a…`, `50f7dff1…`): the wider tests found that 10 left out its line in `firestore.indexes.json`, and that three tests which hold exact lines of the student page had not been told of 09's. **Not tried:** a real server, a real Classroom or TEAMS, a real class or phone.

**Help after two misses (13), in short.** A student who misses the same Practice question twice, with a try left, sees a card: "Want to see one like this?" The example's last screen offers "Back to mine" and "Try a new one": the same kind of question, new numbers, every try back. The best score is always kept. A right answer to the new one counts for the grade like any other, and as with help for the skill level. The design is [here](../../docs/plans/2026-12-30-help-after-two-misses-design.md), and the patch carries a short note for teachers.

- **It is off,** and it is not released. No switch-on patch is cut.
- **The switch adds a teacher setting, "Help after two misses".** It shows only when `TEACHING_SETTINGS` and `LESSON_RULES` are on too. Turned on without them, no teacher could turn it off.
- **To turn it on:** the server's release first, then the website's. To turn it off, the website first, then wait some days before the server: a tab still open, or a device that was offline, would otherwise be refused, and its answers held for a teacher. No rules or index change.
- **A lesson with unlimited tries gets the offer too,** after two misses.
- **Bytes at first load:** off, 0.1 KB more for a student and for a teacher. On, 0.6 KB more for each. Sign-in does not change. All within the limit.
- **Checked:** 11 new tests, 9 deliberate breaks that each go red, and a browser check of the real question screen on a laptop and a phone size. The switch ledger is clean on top of 12.
- **Audit four: take it, nothing owed.** It also ran the real server code on the emulator with the switch on, and found no way to gain credit.
- **In a lesson with unlimited tries** the card comes back after every later miss, also after "Keep trying mine".
- **The bytes:** yes from the owner (Q822).
- **Cut again on 30 December.** The first cut (`37d1925056dd`) is withdrawn. Its whole run had one failure: a CI list did not name a lesson file that the new browser check reads. This cut adds that line, and the one test audit four asked for: an ordinary "Request New Question", after the last miss, is not marked as with help. No product code changed. The rest of that run was clean: 26,216 tests, 26,213 passed, 1 failed, 2 skipped; tools 2,174 of 2,174.
- **The whole run on this cut is clean:** 26,216 tests, 26,214 passed, 0 failed, 2 skipped; tools 2,174 of 2,174. Audit four's "take" holds for this cut. It goes after 08 to 12 on the launch list, when the integrator places it.
- **Not tried:** a live server, the whole lesson page (the browser check uses the real question screen in a small test page), a real class, a real phone, a screen reader.
- **My Math Path is not touched.** That is a later step.

Turning graded notes on needs `firestore.rules` and the indexes first, then the server's release, then the website's. No switch-on patch is cut.

**The list has since grown by one, 61** (tree `20f132861af7`). All of these go on after it with no clash. No test was run there.
**`MOVING-ON` is clean** on the tree in the table: 25,417 passed, 0 failed, 2 skipped; tools 2,165 of 2,165. **It does not go on before the owner's yes.**
`NOTES-ON` and `BOTH-ON` have had no whole run that finished.

## For the owner: seven choices

**Answered on 30 December (yes to Q725 to Q730):** choices 3, 4, 5 and 7 below, as recommended. The designs for what comes next are in
[`NEXT-TWO-DESIGNS.md`](NEXT-TWO-DESIGNS.md). Choices 1, 2 and 6 are still to be asked.

1. **Turn moving examples on for launch?** Recommended: yes. They cost nothing at first load and are off wherever help is off.
2. **Turn notes on for launch?** Recommended: yes, offered as optional and ungraded. No lesson gets notes until its teacher ticks them. The honest cost: the teacher cannot yet see who did them.
3. **Should watching from the Notes button on a question count as help?** Today, opening an example on a question marks that try as helped. As built, watching from Notes marks nothing, because notes never touch grades. Recommended: leave it unmarked at the start of Classwork, but mark it like any example when opened from Notes on a question. Otherwise it is a way round the mark. That is a small further change, not built.
4. **Who picks the cards that get "Watch it"?** Recommended: the teacher, as built, with "Match for me".
5. **After the notes, should the example still open by itself before question 1?** Recommended: yes for now, as it uses other numbers.
6. **Simpler words** for items 5, 6 and 7 above. Recommended: "Not yet. Try another word."; "Move the plain numbers to the other side."; "Put your answer back into the equation. Both sides must match."; "Your question has different numbers. Use the same steps."
7. **What next?** Recommended, in this order: a "who finished the notes" view for the teacher, then finish-the-example cards, then a grading choice. Moving examples for Algebra II are a separate, larger piece.

## The fifth step of the launch list: 06, 07, 07b

The integrator put 06 and 07 on the launch list as their own step, after the fourth. The after-release lane names the exact place. Cut and checked right after its 61, tree `87e0dc717b2a` (its page at `0de022c30`). **06 and 07 go on unchanged.**

| Patch | sha256 | Tree after |
| --- | --- | --- |
| `06-MOVING-EXAMPLES-AND-NOTES-ON.patch` | `0499b7f68edd` | `b6a2c694a7bf` |
| `07-WATCH-IT-ON.patch` | `35501f71ad52` | `55a28a0ae69d` |
| `07b-LEDGER-JOINED-RECORD-FOR-06-AND-07.patch`, records only | `5d4cee81728bb07bcd80d969a25cf87fe1d22e37ce728144a6d6909f90dd02f5` | `00ebca3beae8` |

- 07b is one record. With it the switch ledger passes from main `23f5bdcca`, as the list does at 61. Without it, it does not.
- **07b is for that main only.** If the list's second step reaches main before this step, leave 07b out: then 06 and 07 pass by their own records, and 07b would turn the check red.
- The list of long texts passes on the last tree. **The place has moved since: the list grew, and the after-release lane has proposed that this step goes on after track 3.** Once the place is fixed, 07b is cut again for it and the whole run is done there, once. No whole run was done on the tree above.
- A website release only: no server and no rules change.
