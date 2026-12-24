# The coordinator's first hour: rows 10, 13 and 6

Base: main `df50a21a8c9c`. **Held drafts. Each waits for the owner's yes.** Rows are those of `docs/handoffs/lanes/coordinator-first-hour-walk/WALK.md`. Made-up people only. Browser results: rig `ea9fbd901`, proved sealed at each start, CI's fonts.

| Row | Patch | sha256 | Tree after |
| --- | --- | --- | --- |
| 10 | `gradebook-keeps-its-lesson.patch` | `e97be90828d13467bdc4139e2157b4dff38e6eaa2add2288fc7d697cc6f8332c` | `0b1416bf4f53768772f9c65e1ec214c721d77083` |
| 6 | `take-off-the-follow-up-list.patch` | `a313aa46e03074492973fa6743a983be3ab1bcd47688f95b2c256f19a8283307` | `c8f3c509aa2deff41089a432c3a552743fde9161` |
| 10 and 6, either order | both | | `590aac5778a04fc7c00b4f00b53c4e91e4562ea0` |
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

**Question for the owner:** *One press on a student's tile puts them on the Parent Follow-Up list, with no question and no way back. May the list have a button, "Take off this list", for a student who is there only because of that press? Yes or no.*

| Today, beside the student | Proposed |
| --- | --- |
| Mark contacted | Mark contacted, Take off this list |

- Both views: classic Home under Live Class; in the new view, Grading, To review, "Productivity review and notes". It is the one shared card. No file of the new view is changed.
- Not offered for a day the teacher confirmed, a note, or an integrity incident.
- The history keeps the press and adds "Teacher took the student off the Parent Follow-Up list." The notice after it is today's "Student support note recorded". The Action Center then counts the follow-up as completed.
- **What it saves:** one new document in `studentSupportEvents`, by the function that saves every support event today: `kind` `resolved`, `stage` `actionTaken`, `summary` as above, `evidence.resolvesEventId` (the follow-up it answers), `source` `supportDashboard`, the student and the class; the rest is what that function writes for every event. The patch's own note has the table. **No rule, index or server function changes.**
- **Second cut.** The first (`00dd47f07df9`) saved a kind the new view does not ask the server for. It looked right on the day, because the newest 750 events are read as well. About a week later the follow-up would have come back as owed in Families and on Home. A platform test now holds the kind; the browser check cannot see this fault.
- No dialog. The press itself and its notice are unchanged.
- **Why not an undo on the tile itself:** built and measured first; it adds 278 compressed bytes to teacher Home. This form adds none, and still works after the page is loaded again.
- The card's own sentence, "Requires repeated teacher-confirmed productivity concerns", is still untrue of a student added by one press. Its words are not changed here.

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
| Own tests, 4 and 6 | green; five breaks each, each red |
| Switch ledger, each and both; `switchLedger.test.mjs`, each | exit 0 |
| First load by content, names still: sign-in, student home, teacher home | row 10: 0, 0, 0. Row 6: 0, 0, -8. Budget exit 0 |
| Full platform suite on both together | running; the status page has it |

**Existing checks edited: none.** Not run: CI's browser jobs on these patches; the emulator suites.

**Overlap:** `gradebookTabView.jsx` is also changed by #928, polish fixes' later set, and recovery's cuts 2 and 4. Row 10's code goes on each unchanged; the ledger record `gradebookTabView.jsx.json` must be joined. `StudentSupportDashboard.jsx` is also changed by the teacher view lane's `teacher-home-truth` 01 and 02: row 6's code goes on unchanged.

Pictures, before and after: `pictures/row-10-*`, `pictures/row-6-*`.

## A contact saved for a follow-up leaves the follow-up open

Reproduced on main `df50a21a8c9c`, both views. A teacher opens the follow-up from the Action Center (new view: To review, Open Contact). The form comes filled in: the student, and "Parent contact completed." They press Save contact. The notice says "Student support note recorded". **The follow-up is still there, open and owed:** in the Action Center, in To review and in Families. Saving again does not close it. Pictures: `pictures/contact-saved-still-open-*`.

**Held draft, by the lead's order: `contact-closes-its-follow-up.patch`**, sha256 `d3f19787fe3c4c484abff75c6f8331a325a6ac3085209195bcaf988692adb871`, tree `ca66d3bb45d5557e31c5d941a98b09288b54f1a8`. **It changes one file of the app: `src/app/teacher/TeacherWorkspace.jsx`,** where the contact form's save is. No rule, index or server function. Nothing stored is repaired.

**Question for the owner:** *A teacher opens a parent follow-up, records the contact, and the follow-up stays on the list as if nothing was done. May it be marked completed when the contact is saved? Follow-ups already answered stay as they are. Yes or no.*

- **A second fault in the same place, mended with it:** opened for one student and saved for another chosen in the form, today it writes "Parent follow-up completed by recorded parent contact." in the other student's history. Then the first student's follow-up would have been closed too. Now it does neither.
- Its test runs the page's own save over the real support log: 4 of 4; on main 3 red; without the student check 1 red; without the link 2 red. Ledger exit 0, `switchLedger.test.mjs` 14 of 14.
- Its code goes on #928 with polish fixes' two sets, and on rows 10 and 6, unchanged; the ledger record `TeacherWorkspace.jsx.json` must be joined.
- **Not done yet:** the byte count and the browser check (`contactCloses.mjs`). They wait for the full suite, which runs alone. **Not ready for audit until they are here.**
