# The coordinator's first hour: rows 10, 13 and 6

Base: main `df50a21a8c9c`. **Held drafts. Each waits for the owner's yes.** Rows are those of `docs/handoffs/lanes/coordinator-first-hour-walk/WALK.md`. Made-up people only. Browser results: rig `ea9fbd901`, proved sealed at each start, CI's fonts.

| Row | Patch | sha256 | Tree after |
| --- | --- | --- | --- |
| 10 | `gradebook-keeps-its-lesson.patch` | `e97be90828d13467bdc4139e2157b4dff38e6eaa2add2288fc7d697cc6f8332c` | `0b1416bf4f53768772f9c65e1ec214c721d77083` |
| 6 | `take-off-the-follow-up-list.patch` | `00dd47f07df9458f7aa3f0887ec40d976abd8af5762b7f0edc7d9d30a1a509a8` | `f9514c34085cdfee8e09d4dbb04a0555f4454bf6` |
| 10 and 6, either order | both | | `943657c6869147ee9a2583a7b0ff9ad3c5559c43` |
| 13 | **none: #928 already mends it** | | |

Server functions touched: none. New reads: none. Row 6 saves one more record when its button is pressed.

## Row 10: the Gradebook keeps the lesson a teacher chose

**Question for the owner:** *A teacher chooses a lesson in the Gradebook, looks at another screen and comes back. Today the Gradebook is on a different lesson and does not say so. May it stay on the lesson they were on? Yes or no.*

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
| The same on #928, polish fixes' `after-928/1` and `2`, and both patches together | all green, row 13 too |
| Own tests, 4 and 5 | green; five and six breaks, each red |
| Switch ledger, each and both; `switchLedger.test.mjs`, each | exit 0 |
| First load by content, names still: sign-in, student home, teacher home | row 10: 0, 0, 0. Row 6: 0, 0, -8. Budget exit 0 |
| Full platform suite on both together | running; the status page has it |

**Existing checks edited: none.** Not run: CI's browser jobs on these patches; the emulator suites.

**Overlap:** `gradebookTabView.jsx` is also changed by #928, polish fixes' later set, and recovery's cuts 2 and 4. Row 10's code goes on each unchanged; the ledger record `gradebookTabView.jsx.json` must be joined. `StudentSupportDashboard.jsx` is also changed by the teacher view lane's `teacher-home-truth` 01 and 02: row 6's code goes on unchanged.

Pictures, before and after: `pictures/row-10-*`, `pictures/row-6-*`.
