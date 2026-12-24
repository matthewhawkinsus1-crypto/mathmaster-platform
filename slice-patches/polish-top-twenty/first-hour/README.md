# The coordinator's first hour: rows 10, 13 and 6

Base: main `df50a21a8c9c`. **Held drafts. Each waits for the owner's yes, but `mark-contacted-once.patch`, a fault on main mended.** Rows are those of `docs/handoffs/lanes/coordinator-first-hour-walk/WALK.md`. Made-up people only. Browser results: rig `ea9fbd901`, proved sealed at each start, CI's fonts.

| Row | Patch | sha256 | Tree after |
| --- | --- | --- | --- |
| 10 | `gradebook-keeps-its-lesson.patch` | `e97be90828d13467bdc4139e2157b4dff38e6eaa2add2288fc7d697cc6f8332c` | `0b1416bf4f53768772f9c65e1ec214c721d77083` |
| on main | `mark-contacted-once.patch` | `3ca14b47114b42ec4c3ef4b4b85f926f5cf010a2d4dc2ae09ea2c77ed8d1e64a` | `085ef92ff7f456b159e73d81b11439085167137f` |
| 6, **on top of `mark-contacted-once`** | `take-off-the-follow-up-list.patch` | `fb8a449a61f5390d621fc7ea9b89cf56c07ea3f763ec98bc0f020e8381312605` | `c04b5e34bff75e44955f4f86331cb40105fdc780` |
| a contact closes its follow-up | `contact-closes-its-follow-up.patch` | `f7fbff3d1e2129c01e9a0e8a369532347dac6b55b9f3e8a03d9f285f9060d4c1` | `51e96e0ae3bccb90750045d961874c72c84dfbf7` |
| all four, in the order once, 6, 10, contact | | | `a9a181a3c50d1862503d11ef0581ca3fcdb6da2e` |
| 13 | **none: #928 already mends it** | | |

Server functions touched: none. New reads: none. Row 6 saves one more record when its button is pressed.

## Row 10: the Gradebook keeps the lesson a teacher chose

**Question for the owner:** *A teacher chooses a lesson in the Gradebook, looks at another screen and comes back. Today the Gradebook is on a different lesson and does not say so. May it stay on the lesson they were on? It also stays on a lesson the Gradebook picked itself or a link opened, so a lesson that opens later that day shows only when the teacher picks it or loads the page again. Yes or no.*

**Audit three, 24 December: TAKE once the owner says yes.** The question's third sentence is theirs.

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

**The same shape, not touched:** "Check-in done" and "Observed, okay" in Watch Practice, and the buttons in the integrity and productivity cards, also stand in rows that may move up. Read, not tried.

## Row 13: already mended

#928 (accessibility fixes, `A11Y-D-GRADEBOOK`) moves the keyboard to the student's heading, and the page goes with it. Position of the name in the window:

| | Main | With #928 (`FINISHED-MERGE-928-ON-MAIN-df50a21a8.patch`, `a357de9205a7`) |
| --- | --- | --- |
| Classic, 1366 / 390 | -667 / -1797 | 371 / 399 |
| New view, 1366 / 390 | -392 / -1292 | 411 / 419 |

## What ran

| Check | Result |
| --- | --- |
| `firstHour.mjs`, both views, on main | rows 10, 6 and 13 red |
| The same with both patches | rows 10 and 6 green; 13 red, as it should be |
| The same on #928, polish fixes' `after-928/1` and `2`, and both patches together | all green, row 13 too (row 6 in its first cut) |
| Own tests: row 10, 4; row 6, 8; once, 3 | green; five, nine and two breaks, each red |
| Switch ledger, each and both; `switchLedger.test.mjs`, each | exit 0 |
| First load by content, names still: sign-in, student home, teacher home | row 10: 0, 0, 0. `mark-contacted-once`: 0, 0, 0. Row 6 on it: 0, 0, -14. All four: 0, 0, -16. Budget exit 0 |
| `doubleClick.mjs`, three students listed, both views | on main 2 wrong: a double click takes two off. With `mark-contacted-once`, and with all four: 0 wrong |
| Full platform suite on all four together, tree `a9a181a3c50d` | running; the status page has it |

**Existing checks edited: none.** Not run: CI's browser jobs on these patches; the emulator suites.

**Overlap:** `gradebookTabView.jsx` is also changed by #928, polish fixes' later set, and recovery's cuts 2 and 4. Row 10's code goes on each unchanged; the ledger record `gradebookTabView.jsx.json` must be joined. `StudentSupportDashboard.jsx` is also changed by the teacher view lane's `teacher-home-truth` 01 and 02: row 6's code goes on unchanged.

Pictures, before and after: `pictures/row-10-*`, `pictures/row-6-*`.

## A contact saved for a follow-up leaves the follow-up open

Reproduced on main `df50a21a8c9c`, both views. A teacher opens the follow-up from the Action Center (new view: To review, Open Contact). The form comes filled in: the student, and "Parent contact completed." They press Save contact. The notice says "Student support note recorded". **The follow-up is still there, open and owed:** in the Action Center, in To review and in Families. Saving again does not close it. Pictures: `pictures/contact-saved-still-open-*`.

**Held draft, by the lead's order: `contact-closes-its-follow-up.patch`.** It changes two files of the app:

- `src/app/teacher/TeacherWorkspace.jsx`: the follow-up is named in `evidence`, the field the support log saves. Two other lines there say the same thing shorter, to pay for it in the first load.
- `src/components/teacher/ParentContactCenter.jsx`, the contact form: the follow-up is named only for the student the form was opened for.

No rule, index or server function. **Nothing stored is repaired.**

**Question for the owner:** *A teacher opens a parent follow-up, records the contact, and the follow-up stays on the list as if nothing was done. May it be marked completed when the contact is saved? Follow-ups already answered stay as they are. Yes or no.*

- **A second fault in the same place, mended with it:** opened for one student and saved for another chosen in the form, today it writes "Parent follow-up completed by recorded parent contact." in the other student's history. With only the first mend, that would also have closed the first student's follow-up. Now it does neither.
- Its test runs the form's hand-over and the page's own save over the real support log: 5 of 5; on main 4 red; with either file's change alone 2 red; not handed over 1 red. Ledger exit 0, `switchLedger.test.mjs` 14 of 14.
- `contactCloses.mjs`, both views: 3 wrong on main, 0 with the patch, 0 with all four.
- First load, names still: 0, 0, -2 bytes.
- With row 6 on as well, a student whose contact is saved also leaves the Parent Follow-Up card.
- Its code goes on #928 with polish fixes' two sets, on those two sets alone, and on `PARENT-CONTACTS-FORM.patch`. The ledger records of `TeacherWorkspace.jsx` and `ParentContactCenter.jsx` may need joining.
- Pictures: `pictures/contact-*-after.png`.
