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

- Moving examples: three, all in `movingExplanationsOff.test.mjs`.
- Notes: one, in `classworkNotes.test.mjs`.

Found by running the platform suite with both on. I stopped that run a little over half way (12,795 passed, those four failed) to start the clean runs below, which cover everything.

### Checks run with the switches on

`classworkNotes.mjs` 23 of 23, `stepAlgebraReplayMoving.mjs` 29, `planeReplayMoving.mjs` 41, `movingNotesInNewView.mjs` 76. All passed.

**Not tried:** a real phone or Chromebook, a real screen reader (names and focus were checked, not listened to), Safari or Firefox, and a real class.

## Part 2. "Watch it" on a note card: `01-WATCH-IT.patch`

**Built, off behind its own switch `NOTES_WATCH_IT`, not yet audited.** With it off, every built file is the same as the base's, byte for byte. The same is true with only this switch on: it needs both others.

- **Teacher:** under the cards in Pre-Flight, each card has a list: "No Watch it button", or one of the lesson's questions, by name and by the problem it plays. Only questions whose example moves are listed. No card has one until the teacher picks. "Match n cards for me" fills in cards made from tips where the standard matches. A lesson with none says so.
- **Student:** "▶ Watch it" under the card. The example takes the card's place and starts to play, with Pause, watch again, Slower and No movement. "Back to the note" or Close brings the card back as it was. It is behind the Notes button too.
- **Never** an item on the assignment. Never on a DOL, quiz or test, nor anywhere hints are withheld.
- **Nothing** is graded, recorded or kept, and nothing is fetched before the press (checked). The press then loads about 11.5 KB.
- **Its numbers differ** from the example that opens before the first question, so a student does not watch the same one twice.
- **Its limit:** of the 56 cards the tips make, only 9 match a moving example by question or standard. For most cards the teacher picks by hand, and 40 of 55 lessons have nothing to pick.

Checks: `tests/platform/notesWatchIt.test.mjs` 9 of 9; `tests/browser/notesWatchIt.mjs` 27 of 27 (keyboard only, reduced motion, 360 px phone, 200% text, dark).

**Second cut.** Recording the clips showed two faults, now fixed: "This card is done." stayed under the player, and on a short screen the
step's sentence was below the fold. The first cut (`f8dd5dff…`) is withdrawn.

### Two clips for the owner (made-up school, 1920x1080, no sound)

- [`clips/watch-it-student.mp4`](clips/watch-it-student.mp4), 26 seconds: a student fills in the word, presses Watch it, and the example plays to its answer.
- [`clips/watch-it-teacher.mp4`](clips/watch-it-teacher.mp4), 22 seconds: a teacher ticks the notes, types two cards and picks an example. The recorder cannot
  film a browser's own drop-down, so the list is shown opened out on the page; in use it drops down as any list does.

## Who finished the notes (`02-WHO-FINISHED.patch`, on top of 01)

**Built, off, owner-gated:** Q729 (build it) and Q730 (Show me is shown to the teacher; the words on the cards). Its switch is `NOTES_PROGRESS`. It does nothing
unless `CLASSWORK_NOTES` is on too.

- **The teacher** presses "See who finished the notes" on an assignment's details page: "1 of 12 finished. 1 started. 10 not started yet.", then each name.
- **The student** reads on each card: "Your teacher can see when you finish."
- **The server answers with counts only.** One new call, `getClassNotesProgress`, reads the student's own work backup. Teachers still cannot read that backup.
- **Who may ask:** the class's own teacher, and that district's administrator. Refused, each with a test: a teacher of another class, a teacher of another
  district (even if the class names them), a student, a signed-out caller, and an assignment not given to the class.
- **No answer text comes back.** A test puts an unfinished answer in the backup and checks that neither it nor any word of the notes is in the reply.
- **Off:** the call refuses everyone before it reads anything, and the built files are identical (0 files differ).
- **Turning it on** needs the server's release first, then the website's. The switch-on patch is not cut yet.

**Two changes from the design note.** "Not opened" became "Not started yet", because reading the cards without filling a blank is not saved. And "used Show me" is
counted by blank.

**Say this to the owner with Q730:** the line on the cards says the teacher can see when a student finishes. It does not say the teacher sees Show me.

**Checked:** new tests 8 of 8; browser check 18 of 18 on laptop and phone sizes; the made-up school from a student's phone to the teacher's page, finished and
half done; the two-district emulator suite 5 of 5. **Not tried:** a real server, a real class, a real phone. Whole suites: not run yet on this patch.

Pictures: [`clips/who-finished-teacher.jpg`](clips/who-finished-teacher.jpg), [`clips/who-finished-phone.jpg`](clips/who-finished-phone.jpg).

## Files, hashes and trees

| Patch | Goes on | sha256 | Tree after it |
| --- | --- | --- | --- |
| `01-WATCH-IT.patch` | the base | `622f3752e24438278b4b1a5f745d1ec9847c7b394e8ff70e6826a04d36d33a04` | `43843ec816f1fcd647863755ece8e091fba645d9` |
| `02-WHO-FINISHED` | `01-WATCH-IT` | `3fbc3fe7625910046251de0a758262a4fcddc3e5bcf0c8762587525b5e7464de` | `9a8e6baf28f661ca79bf5896327ac895817f6499` |
| `not-applied/MOVING-ON.patch` | the base | `5fb2bafbabc38ac90d1cc87581630749943566e780a453561956c9527f0059b4` | `eada5cfadb34e537aa14fff604c8d80e2a88c9e4` |
| `not-applied/NOTES-ON.patch` | the base | `e66884bc58cd436dfa964253aa96373b04615189ec2910062158ba026cbd91ee` | `50aad5003cbc9d01c44bfd43c9a4ce8484cd74dc` |
| `not-applied/BOTH-ON.patch` | the base | `921e8aed78ef31c8aa2d9108aac2333cdc791247985849998ef68fbb86906d1e` | `21808b28b1ddadeb0294fdc5bff03ff430afddd0` |
| `not-applied/ALL-THREE-ON.patch` | `01-WATCH-IT` | `eb4b4985f1c25a5790933b4314a405555ad27289ea99cf05b16c6e9d0b070183` | `6441bc94b74f92b43078fa2a9468b0b75415ec5f` |

**The four in `not-applied/` are for the owner's yes only. Take one of them, not several:** they change neighbouring lines. None loosens a test. What pinned "off" now pins "on", and what off means is still checked, with the switch stood off by name.

**Whole suites:** running now on `01-WATCH-IT`, then `BOTH-ON`, then `ALL-THREE-ON`. No result yet.

## For the owner: seven choices

1. **Turn moving examples on for launch?** Recommended: yes. They cost nothing at first load and are off wherever help is off.
2. **Turn notes on for launch?** Recommended: yes, offered as optional and ungraded. No lesson gets notes until its teacher ticks them. The honest cost: the teacher cannot yet see who did them.
3. **Should watching from the Notes button on a question count as help?** Today, opening an example on a question marks that try as helped. As built, watching from Notes marks nothing, because notes never touch grades. Recommended: leave it unmarked at the start of Classwork, but mark it like any example when opened from Notes on a question. Otherwise it is a way round the mark. That is a small further change, not built.
4. **Who picks the cards that get "Watch it"?** Recommended: the teacher, as built, with "Match for me".
5. **After the notes, should the example still open by itself before question 1?** Recommended: yes for now, as it uses other numbers.
6. **Simpler words** for items 5, 6 and 7 above. Recommended: "Not yet. Try another word."; "Move the plain numbers to the other side."; "Put your answer back into the equation. Both sides must match."; "Your question has different numbers. Use the same steps."
7. **What next?** Recommended, in this order: a "who finished the notes" view for the teacher, then finish-the-example cards, then a grading choice. Moving examples for Algebra II are a separate, larger piece.
