# The coordinator's first hour: what is enforced, and the checks

**The patches are in `../on-fourth-set/`. Take no other.** This page keeps the owner's questions, the words and the checks behind them. The owner's yes to build: 25 December, 16:00 UTC, group 3 (O62, O63, O65, O76, O82).

## The contact form (O76)

A parent contact is saved with its own words only, and what is being written is never emptied by an earlier answer. The form empties when Save is pressed. A save that fails gives the words back; if the form has gone on by then: "The contact for (name) was not saved. (reason)" and "Put it back in the form". Save pressed twice saves one contact. Detail with the lanes lead.

## A contact the server refuses (O82)

The teacher is told where they are, by a notice that names no student and gives no reason: "A parent contact was not saved." and "What you wrote is beside the contact form until this page is closed or loaded again." Beside the form are the name, the reason and what was written; it can be put back when it can be saved. The page does not load itself again while such words are kept. Checks: `failureElsewhere.mjs`; `really-offline/`, on the emulator with the repository's own rules.

## Row 10: the Gradebook keeps the lesson a teacher chose

**Question for the owner:** *A teacher chooses a lesson in the Gradebook, looks at another screen and comes back. Today the Gradebook is on a different lesson and does not say so. May it stay on the lesson they were on? It also stays on a lesson the Gradebook picked itself or a link opened, so a lesson that opens later that day shows only when the teacher picks it or loads the page again. Yes or no.*

**Audits two and three, 24 December: TAKE once the owner says yes;** this cut CONFIRMED by audit three. The question's third sentence is theirs.

- Both views. No word, button or grade changes.
- Each class keeps its own lesson until the page is loaded again. The first time a class is opened, the Gradebook picks the lesson as today. A student who was open is closed, as today.
- Two things follow: pressing Grades while already on it, and choosing "Choose an assignment…", leave the lesson as it is. Today both go to the lesson the Gradebook picks.
- A page left open overnight still shows yesterday's lesson.
- Not covered: opening a student's Gradebook from their own page closes the lesson, as today; "Back to class list" then opens the lesson last shown.

## Row 6: a parent follow-up pressed by mistake can be taken back

**Question for the owner:** *One press on a student's tile puts them on the Parent Follow-Up list, with no question and no way back. May the list have a button, "Take off this list", for a student who is there only because of that press? And, if the device goes offline before the list has come: "This device is offline. The list shows when it is back online." If the student was pressed twice in the last two weeks, once on purpose, the button takes both off. Yes or no.*

**Every new word:** "Take off this list" (the button); "Teacher took the student off the Parent Follow-Up list." (the student's history); "This device is offline. The list shows when it is back online." (in place of the students, only if the device goes offline before the list's code has come).

| Today, beside the student | Proposed |
| --- | --- |
| Mark contacted | Mark contacted, Take off this list |

- Both views: classic Home under Live Class; in the new view, Grading, To review, "Productivity review and notes". It is the one shared card. No file of the new view is changed.
- Not offered for a day the teacher confirmed, a note, or an integrity incident. It answers that student's presses of the last 14 days, which is what the list counts, and nothing else.
- The history keeps the press and adds "Teacher took the student off the Parent Follow-Up list." The notice after it is today's "Student support note recorded". The Action Center then counts the follow-up as completed.
- **What it saves:** one new document in `studentSupportEvents`, by the function that saves every support event today: `kind` `resolved`, `stage` `actionTaken`, `summary` as above, `evidence.resolvesEventId` (the follow-up it answers), `source` `supportDashboard`, the student and the class; the rest is what that function writes for every event. The patch's own note has the table. **No rule, index or server function changes.**
- No dialog. The press itself and its notice are unchanged.
- **Why not an undo on the tile itself:** built and measured first; it adds 278 compressed bytes to teacher Home. This form adds none, and still works after the page is loaded again.
- The card's own sentence, "Requires repeated teacher-confirmed productivity concerns", is still untrue of a student added by one press. Its words are not changed here.

## One press, one student

- On the Student Support cards, of a run of quick clicks in one place the first is taken and no other. A single press and the keyboard are as before. No new word. One file, `StudentSupportDashboard.jsx`.
- "Save contact" saves one contact. Another contact is saved meanwhile, also with no connection; a save that failed can be pressed again. One file, `ParentContactCenter.jsx`.
- **What it costs a teacher:** two quick single presses in one place, one for each of two students, count as one double click, so the second is not taken. They press again.
- Checks: `doubleClick.mjs`, `doubleClickOthers.mjs`, both views, 0 wrong.

## Row 13: mended by #928

Position of the student's name in the window, on main `df50a21a8c9c` and on `96734c77e0d3`: classic, 1366 / 390, from -667 / -1797 to 371 / 399; new view, from -392 / -1292 to 411 / 419.

## A contact saved for a parent follow-up completes it (O65)

- Parent Contacts, opened from a follow-up: when the contact is saved, that follow-up is completed and leaves the lists. The form names it only for the student it was opened for, and forgets it when the teacher leaves the screen.
- A follow-up opened as the teacher leaves is kept. With row 6 on as well, a student whose contact is saved also leaves the Parent Follow-Up card.
- Two files: `TeacherWorkspace.jsx`, `ParentContactCenter.jsx`. No rule, index or server function. **Nothing stored is changed:** follow-ups already answered stay as they are.
- Check: `contactCloses.mjs`. Pictures: `pictures/contact-*-after.png`.
