# Audit seven: verdicts

Independent audit lane for the integrator: the new student view. Audit six keeps everything else; audit nine has the teacher view.
Every number below is this lane's own unless it says otherwise. Product code and tests are never changed here; what is owed is listed for the lane that made the patch.

**22 December.** The student lanes cut their patches again during this audit. The verdicts are for the hashes in this table, on main `53cb8403c`. A later cut needs its difference read.

**Every student view TAKE below is on hold** (the integrator, 22 December) until SV-0 and TV-1 are in.

| Patch | sha256 | Verdict |
| --- | --- | --- |
| SV-0 a secure Test takes the frame away | `52fde61b8780` | **TAKE** |
| TV-1 no navigation over a practice test | `6a615e9457ff` | **TAKE**, right after SV-0, with the owner's yes |
| SV-3-1, SV-3-2, SV-3-3 Assignments | `3623197e666b`, `196ebec0a674`, `f4905ae2d725` | **TAKE WITH CHANGES** |
| SV-4-1, SV-4-2 Home | `615ba8089487`, `d0ad905ecb47` | **TAKE**, after SV-3 and with 1c |
| 05-A question frame | `72d3f394c639` | **TAKE WITH CHANGES** |
| 05-C the Up place | `45c92eba8a83` | TAKE, with 05-A |
| 05-D one full screen | `f81613a6466f` | Does what it says; must land with 1c. Not gated by its lane |
| 05-E short window | `075a8518cda6` | **DO NOT TAKE this cut:** it does not apply |
| SV-1c frame, SV-2a, SV-2c, SV-2d | `e5616351c6e3`, `10fc7e224b00`, `874df9658d3c`, `c794b803616b` | Nothing blocking found; no verdict until the lane sends them as gated |
| SV-2b Grades | `6b6a68deb7bd` | No verdict yet; two tests will be owed |
| SV-2b-join "Hide grade" | `20f3a7acab87` | Works; must land with 2b. No verdict until gated |
| SV-4-3 Home on demand | `3049886fa1c1` | Not audited |

**One full platform suite is still owed, on the final stack.** Mine ran on the earlier cuts. The stack is not final: it holds an older 05-A.

## Leaving a secure Test (SV-0 and TV-1, on main `4d3a1e29f206`)

**The fault is on main today, in both views.** I pressed every place during a practice test, on a laptop and a phone.

| | New view | Today's view |
| --- | --- | --- |
| Main | The rail, the phone's bar and the older navigation all leave the test | The navigation leaves the test |
| With SV-0 | The older navigation still leaves it | The same |
| With SV-0 and TV-1 | Nothing left to press | Nothing left to press |

Each time a student left, nothing was asked, no integrity event was recorded and the test stayed in progress. In today's view this is every student, now. A course Test opened from its card never had the older navigation.

- Both trees match (`5557e42eefdd`, `cffb636a9802`). Ledger and lint exit 0. SV-0's switch-off build is identical to main's. TV-1 changes one built file, five bytes more for a student as written.
- The lane's browser check, at 1366 and 390 wide: 34 checks fail on main; SV-0 passes 156 of 156; with TV-1, 192 of 192. It covers what can be pressed, the Tab order, Back and Forward, a typed address, both kinds of pause, and integrity events counted against today's view.
- My planted faults: the old check put back turns the node test red; TV-1's condition removed turns 8 of 24 browser checks red.
- Full platform suite on the two together: 22,093 tests, 22,091 pass, 0 fail, 2 skipped. Both also apply on the newer main, `32a5b9bb4`, ledger exit 0; nothing else was rerun there.
- TV-1 is seen by today's students, so it needs the owner's yes. The lane says it was given (Q189).

**This check is now part of every student view gate.**
- SV-3 and SV-4 do not mount the frame and add no way out of a Test.
- 1c, 05-A and 05-C change the frame or sit in it. The thirteen-patch stack below, with TV-1, passes 192 of 192. A new cut needs it again.

**SV-3 and SV-4 must land with 1c.** Without it, a phone's Home and Assignments have no way to Tests or Rewards: the older navigation is gone and "More" is not there yet.

## All of them together

Order: SV-3, SV-4, 05-A, 05-C, 1c, 2a, 2b, the Hide join, 2c, 2d. All thirteen patches apply, and every tree matches the one stated (last: `51049540110f`).

**My first joined tree did clash, and the lanes have fixed it.** On the earlier cuts the full suite gave 22,209 tests, 22,189 pass, 18 fail, 2 skipped. None of the 18 came from the teacher patches. Ten were two lanes' different ways to put a new screen in today's place. The new stack has one way.

**On the new stack:**
- **Switch off:** every built file is main's own except My Rewards, which is 2a's stated move. First load is the same to the byte as written, and compressed with file names held still.
- Ledger, lint and exact build exit 0.
- 467 student-area test files: 4,698 tests, 4,696 pass, 2 fail (`staarShell`, `workViewOpenerCover`). Both come from the older 05-A in the stack and pass on the newest one.
- **Browser, switch on:** frame 70 checks, Grades 87, Assignments and Home 73, all pass. Laptop and phone, light and dark, by keyboard, with the accessibility audit. A grade hidden once is hidden on Home, Assignments and Grades.

## SV-3, Assignments and the assignment page

**Owed**
1. **One sentence is untrue** (`StudentNextAssignment.jsx`, line 222): "Counts what you have answered. Unfinished sections count when the assignment closes." The grade already divides by every required question. On the same screen a student with 100% on the only section they answered sees 17%. The words come from mock-up 03, so tell the owner they were wrong there.
2. **Tests for two held grades.** Showing Classroom's grade, or the Test Cycle breakdown, while the teacher holds feedback left every test green. The code is right today.

**Suggested tests** (each fault stayed green): paused work can be continued; "Try again" on a row opens the graded work; the last student's Late Pass uses are kept on a shared Chromebook.

**Reads, counted:** Assignments asks for two things today's view does not, the student's own Late Pass uses and the class's Late Pass policy. The lane says so.

## SV-4, Home

- **Reads, counted:** one more than today, the student's own Late Pass uses, after Home has painted.
- **For the owner:** on a phone, Home shows the projected TEAMS number without the sentence that says it is an estimate. The laptop and Grades keep it. The lane lists this.
- **Suggested tests** (green faults): a hidden projected grade shown; the Class Points celebration missing on a phone; the Live Challenge invite never drawn.

## 05-A, the question frame

Tree `533d7b6f65f0` matches. Switch off, the build is main's, file for file. Its whole browser check passes: 193 checks.

**Owed**
1. **A test for Google Classroom's grade**, held by the teacher or hidden by Classroom. I removed each rule in this cut and its platform tests stayed green. The code is right today.
2. **05-D must land with 1c.** Without it, leaving a question forgets a student's full-screen choice, and two ways out show whenever the top bar's file arrives after the question's. I made both happen, and 05-D fixes both. The lane lists both.
3. The full platform suite, which the lane says has still to run.

**Suggested tests** (green faults): the frame's Next goes back (the browser check catches it); what the frame holds is cleared when a question closes.

**05-E:** `git apply` refuses it on the newest A and C (the ledger record of `StudentQuestionFrame.jsx`). It was cut on the A before. Cut it again.

## 1c to 2d, the frame, Grades and Late Passes

**Will be owed on 2b**
1. **Tests for a held grade.** Showing the Test Cycle breakdown, or the workload receipt's grade, while the teacher holds it is caught by neither the platform tests nor the browser check. The code is right today.
2. **Tests for "Hide grade"** on the projected number, a past marking period's number and what a Late Pass could gain. Each was shown while hidden, and nothing failed.

**Departures from the design that are not on the lane's page**
1. The grade panel has no "Open the assignment", and no Google Classroom number.
2. Work open on a Late Pass is not listed under "Raise my grade", on the side panel or the tab. The design puts it first. On a phone the Late Passes come last.
3. On a phone the sections are a table, not the picture's four cards, and the numbers fill most of the first screen.

**Suggested tests** (green in both): a phone shows a save problem in its bar; "Start" lands on the question it names; a past period offers no Late Pass; the last student's Late Pass uses.

## Teacher view: handed to audit nine

What I had found when it moved, on `c77467689`. Later cuts (P8, P9, the new flip) I have not seen.

All trees match on `c874fbe1d87f` (last: `32bf934d5303`; the held flip `716f8f06dae3`). Ledger, lint and first-load check exit 0. The earlier P3 to P5 and flip are void: P3 turned two platform tests red.

**P7, owed.** A lesson that reached only one of a class's two TEAMS sections is shown as "In TEAMS" and leaves "To export" (`lessonsSynced` in `filesModel.js` drops the section). I ran it: true. The other section's students then have no grade in TEAMS and nothing says so. Every linked section with a grade must have the lesson, with a test.

**P2, owed: two tests, because both write to the record.** I made a correction on a past day save under today, and I made "Shorten it" keep the extension. Every platform test stayed green for both. The code is right today. Also suggested: the reason a teacher types is not checked as saved.

**P1, suggested:** a test that "No recent session meets the threshold" is not drawn while the sessions are still being read.

**P4, two departures the page should name:** the plan says one filter and *one count*, and only the Library shows a count; the plan moves internal labels into the assignment's details, and P4 writes them on the card in words. Read on the earlier cut; the new one differs in two callback lines.

**Ran on the earlier cuts:** `newTeacherViewParityJourneys.mjs`, both sizes, light and dark: 34 journeys pass, 3 findings on the first run (the lesson strip over its height limit at 1366, in light and dark; one message measured while fading in). Both passed when run again in light. The strip's cause is not established.

**P6 and P7, faults that stayed green:** P6, the notice after a save is not drawn; the classic view is given the new list. P7, an exported lesson moves to "In TEAMS"; the classic view is given the new group; the classic view loses "Loading your classes' grades". The flip's two faults were red.

X1 (`4cc822a9ca43`): the build is identical, and both my faults were red.

## Not run

A real Chromebook, a screen reader, a live account. The browser checks used the development build. My faults for 05-A were judged by its own platform tests.

## Polish notes

Raised only; none of these holds a patch.

| Screen | What a person sees | Why it reads unfinished | Who meets it |
| --- | --- | --- | --- |
| The same, sideways order (05-A) | On a browser without the newer focus-order rule, Tab reaches the tools before Submit | The order on screen and by keyboard differ | Keyboard students on older browsers |
| Any new student screen | Tab goes through the rail before "Skip to main content" | The skip link comes too late to skip anything | Keyboard students; on main since 1b |
| Attendance, any press (P2) | "Student support note recorded. The event was added to the append-only student support history." beside "Attendance correction saved" | Two messages for one press, one in a programmer's words | Teachers |
| Attendance on a laptop (P2) | The messages cover "Reason and earlier marks" on the rows under them | The next thing to press is hidden | Teachers |
| Attendance on a phone (P2) | An empty band under "Reason and earlier marks" in every row | Long list for few students | Teachers |
| Grades on a phone (2b) | The three numbers are stacked with a five-line sentence, so the list starts at the bottom of the screen; the picture has them in one row | The list is what the student came for | Students, new view |
