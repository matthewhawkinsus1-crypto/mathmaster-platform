# The coordinator's first hour: what is enforced, and the checks

**The patches are in `../on-main-26-dec/`. Take no other.** This page keeps the owner's questions, the words and the checks behind them. The owner's yes to build: 25 December, 16:00 UTC, group 3 (O62, O63, O65, O76, O82).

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
- **How it sits on `mark-contacted-once`:** that patch comes first and can land alone. This one moves the card's rows, the guard with them, to a file of their own, and gives its new button the same guard. Its ledger was run against that patch, exit 0. **So they are two pull requests, the second after the first has merged.** Both at once turn the ledger red: record `d0361e322f4e421a` is gone and hunk `a67065f43a50cd5a` has no box (audit two). If the integrator wants them in one, a joining record must be cut and audited.
- The history keeps the press and adds "Teacher took the student off the Parent Follow-Up list." The notice after it is today's "Student support note recorded". The Action Center then counts the follow-up as completed.
- **What it saves:** one new document in `studentSupportEvents`, by the function that saves every support event today: `kind` `resolved`, `stage` `actionTaken`, `summary` as above, `evidence.resolvesEventId` (the follow-up it answers), `source` `supportDashboard`, the student and the class; the rest is what that function writes for every event. The patch's own note has the table. **No rule, index or server function changes.**
- **Fourth cut: take no other.** The second (`a313aa46e030`) could also close an older follow-up, still owed and not on the list (audits two and three), and a double click took the next student off too (audit three). The third (`cfeab1826ad4`) mended the first of these only. The first (`00dd47f07df9`) saved a kind the new view does not ask the server for. It looked right on the day, because the newest 750 events are read as well. About a week later the follow-up would have come back as owed in Families and on Home. A platform test now holds the kind; the browser check cannot see this fault.
- No dialog. The press itself and its notice are unchanged.
- **Why not an undo on the tile itself:** built and measured first; it adds 278 compressed bytes to teacher Home. This form adds none, and still works after the page is loaded again.
- The card's own sentence, "Requires repeated teacher-confirmed productivity concerns", is still untrue of a student added by one press. Its words are not changed here.

## A double click on "Mark contacted": a fault on main, mended

**Audit two, 24 December: TAKE,** once the platform suite and CI's browser jobs are in. Of row 6's fourth cut: CONFIRMED, on the owner's yes and the same runs.

Found by audit three; `mark-contacted-once.patch`, by the lead's order. The student's row goes as the button is pressed, and the next moves up under the pointer. The second press of a double click marked that family contacted too, and kept the student off the list for a week. Nothing said so. Now the second press does nothing; a single press and the keyboard are as before. No new word. One file, `StudentSupportDashboard.jsx`.

**The other buttons there, and "Save contact":** next section.

## The other double clicks: two faults on main, mended

`doubleClickOthers.mjs`, main `96734c77e0d3`: classic Home, and with `VIEW=new` the same cards on To review. Two presses a fifth of a second apart; the stand-in database answers after half a second, as a server does.

| Card | Button | A double click on main |
| --- | --- | --- |
| Integrity Review | **Close review** | **closes the next student's review too.** The card says that while a review is open, TEAMS Sync does not raise a lower grade typed into TEAMS |
| Integrity Review | **Dismiss** | dismisses the next student's pattern too |
| Productivity Review | **Dismiss / legitimate** | dismisses the next student's session too |
| Integrity Review | Log for review | the same review logged twice |
| Watch Practice | Check-in done; Observed, okay | the same record twice (classic; not tried in the new view, where the list was empty) |
| Productivity Review | Observed off-task | twice in the new view; once in classic, only because the page moved from under the pointer |
| Parent Contacts | **Save contact** | two contacts in the family's history |

Nothing on the page says so.

- **`support-cards-one-press.patch`:** one guard on the section that holds the cards takes the first of a run of quick clicks. One file, `StudentSupportDashboard.jsx`. So that the first load does not grow, the note form and "Save group" below say the same things shorter; tests hold what each saves, the same on main and here.
- **`save-contact-once.patch`, second cut:** while a contact is being saved, pressing Save for the same one does nothing; another contact is saved as on main; a failed save can be pressed again. Take not the first cut, `76b731996c83`: with no connection it threw another contact away without a word (audit two). One file, `ParentContactCenter.jsx`.
- **With both:** all eight buttons act once, both views; 0 wrong. Before: 7 wrong in classic, 5 of 5 tried in the new view.
- **Audit two, 24 December: `support-cards-one-press` TAKE.** `save-contact-once`: its changes are in, and this cut is CONFIRMED.
- Own tests: 5 and 4; on main 2 and 2 red; each break red. Ledger exit 0. First load 0, 0, 0 for each.
- **What it costs a teacher:** two quick single presses in one place, one for each of two students, count as one double click, so the second is not taken. They press again.
- **Landing order:** see the next section.

## Row 13: mended by #928

Position of the student's name in the window, on main `df50a21a8c9c` and on `96734c77e0d3`: classic, 1366 / 390, from -667 / -1797 to 371 / 399; new view, from -392 / -1292 to 411 / 419.

## A contact saved for a follow-up leaves the follow-up open

Reproduced on main, both views. A teacher opens the follow-up from the Action Center (new view: To review, Open Contact). The form comes filled in: the student, and "Parent contact completed." They press Save contact. The notice says "Student support note recorded". **The follow-up is still there, open and owed:** in the Action Center, in To review and in Families. Saving again does not close it. Pictures: `pictures/contact-saved-still-open-*`.

**Held draft, by the lead's order: `contact-closes-its-follow-up.patch`.** It changes two files of the app:

- `src/app/teacher/TeacherWorkspace.jsx`: the follow-up is named in `evidence`, the field the support log saves. Two other lines there say the same thing shorter, to pay for it in the first load.
- `src/components/teacher/ParentContactCenter.jsx`, the contact form: the follow-up is named only for the student the form was opened for, and forgotten when the teacher leaves the screen.

No rule, index or server function. **Nothing stored is repaired.**

**Question for the owner:** *A teacher opens a parent follow-up, records the contact, and the follow-up stays on the list as if nothing was done. May it be marked completed when the contact is saved? Follow-ups already answered stay as they are. A teacher who leaves the screen without saving and comes back finds the form empty, not filled in. Yes or no.*

- **A second fault in the same place, mended with it:** opened for one student and saved for another chosen in the form, today it writes "Parent follow-up completed by recorded parent contact." in the other student's history. With only the first mend, that would also have closed the first student's follow-up. Now it does neither.
- **Audit three, 24 December: TAKE once the owner says yes.**
- **Audit three's change is in:** a follow-up opened and walked away from is no longer closed by a later contact about something else, a "Positive contact" for one. It ends only what the form was opened for: a follow-up opened as the teacher leaves is kept.
- Its test runs the form's hand-over and the page's own save over the real support log, and draws the form: 6 of 6; on main 5 red; five breaks, each red.
- With row 6 on as well, a student whose contact is saved also leaves the Parent Follow-Up card.
- Pictures: `pictures/contact-*-after.png`.

