# Audit seven: verdicts

Independent audit lane for the integrator: the new student view. Audit six keeps everything else; audit nine has the teacher view.
Every number below is this lane's own unless it says otherwise. Product code and tests are never changed here; what is owed is listed for the lane that made the patch.

**22 December.** The student lanes cut their patches again during this audit. The verdicts are for the hashes in this table, on main `53cb8403c`. A later cut needs its difference read.

**Every student view TAKE below SV-0 and TV-1 is on hold** (the integrator, 22 December) until those two are in.

| Patch | sha256 | Verdict |
| --- | --- | --- |
| SV-0 a secure Test takes the frame away | `52fde61b8780` | **TAKE** |
| TV-1 no navigation over a practice test | `6a615e9457ff` | **TAKE**, right after SV-0, with the owner's yes |
| T-1 secure navigation check | `8ae4454d87a8` | **TAKE** (a test only) |
| SV-3-1, 3-2, 3-3, 3-4 Assignments | `3623197e666b`, `196ebec0a674`, `f4905ae2d725`, `3780581b15c4` | **TAKE**, the four together, with 1c |
| SV-4-1, 4-2, 4-2b Home | `615ba8089487`, `d0ad905ecb47`, `13806370ef96` | **TAKE**, after SV-3, with 1c |
| 05-A question frame | `6148989e9753`; for the landing order `83cf6c717284` | **TAKE**, with 05-C, 1c and 05-D |
| 05-C the Up place | `45c92eba8a83` | **TAKE**, with 05-A |
| 05-A, 05-C, cut again on `32a5b9bb4` | `c0525b2d3c26`, `bcf4b1defd47` | Read and run; nothing owed. Their lane's gate is still running |
| 05-D one full screen | `66bbe350fa56` | Read and run; land it with 05-E (below). Its lane's gate is still running |
| 05-E, 05-F, 05-G | | With audit eleven |
| SV-1c frame, top bar, More, full screen | `d1007a094655` | **TAKE**, with 05-D |
| 2a to 2d, the Hide join | being cut again | Read on the earlier cuts; nothing blocking found |
| SV-4-3, and the places lane's slice 6 | | With audit eleven |

**One full platform suite is still owed, on the final stack** with 05-D, 05-E and 2a to 2d.

## SV-1c, on main `32a5b9bb4`

Under it: SV-0, TV-1, T-1, SV-3, SV-4, 05-A, 05-C. **Nothing owed.**

- Trees `35261e67ff3b` before it and `9d224385d6fd` after, as stated. Ledger and lint exit 0. Switch off, the build is identical to main with SV-0 and TV-1.
- Full platform suite: 22,183 tests, 22,181 pass, 0 fail, 2 skipped.
- Browser, switch on: frame 100 of 100, leaving a secure Test 193, the question 193, Assignments and Home 70, bar text 12. In one busy run the frame gave 98 of 100, both in "every place opens at its top". That scene alone then passed three times, and the whole file passed again.
- **Four of my planted faults are caught by nothing.** The code is right today; these are tests to add, not to wait for:
  - A phone hides a save problem in the top bar.
  - Log Out forgets the full-screen choice.
  - Log Out leaves the page in full screen.
  - Full screen can be asked for during a secure Test. SV-0 takes the button away then, so this is a second lock.

**Landing slices 3 to 5 on SV-0, TV-1 and T-1.** Plain `git apply` refuses SV-3-2, SV-4-2, 05-A and 05-C there. Only lists clash (`ciAreas.mjs`, the browser-gate workflow, three ledger records). Keep both sides, ours first; that gives `35261e67ff3b`. The frame lane has joined copies in `slice-patches/base-under-1c/`. The ledger's order test is red between SV-3 and 1c.

## 05-A, 05-C and 05-D, cut again

- Trees as stated, to `5860ba17b64d` with 05-D. A and C change one style rule, one browser check and two tests from the cuts I took. With 05-D on top: switch-off build unchanged, ledger and lint 0, 191 related node tests pass, leaving a secure Test 193 of 193, frame 100 of 100.
- **05-D fixes both gaps** (the forgotten full-screen choice, two ways out). Five faults of mine in it are all caught in the browser.
- **Land 05-D with 05-E.** On 05-D alone, in a 683 by 384 window, Log Out in the strip's More starts at the bottom edge and must be scrolled to, so 05-D's own browser check fails (82 pass, 1 fail). The account menu in the top bar still has Log Out. With 05-E it is on the screen and the whole part passes.
- No full platform suite of mine on 05-D yet.

## Slices 3, 4 and 5 in landing order

SV-3-1 to 3-4, SV-4-1, 4-2, 4-2b, 05-A, 05-C on main `53cb8403c`, last tree `004cd7c1f6f6`, all as stated.

- Full platform suite: 22,146 tests, 22,144 pass, 0 fail, 2 skipped.
- Switch off, the build is main's, file for file. Ledger and lint exit 0.
- Browser, switch on: the question frame 193 of 193, Assignments and Home 70 of 70.
- Leaving a secure Test, with SV-0 and TV-1 added: 150 checks pass. One run could not start: a practice test on a phone, because without 1c a phone has no way to Tests.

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

**T-1, the older check of moving inside a secure Test** (`secureExamNavigation.mjs`). Tree `27fb767f80d0` matches. On main it stops early, twice: 562 pass, 2 fail, because this Chromium refuses to resize a full-screen window. With T-1, 610 pass, 0 fail, and every check main passes is still there. The old focus fault put back in the app: 2 red. No platform suite was run for it.

**The check of leaving a secure Test is now part of every student view gate.**
- SV-3 and SV-4 do not mount the frame and add no way out of a Test.
- 1c, 05-A and 05-C change the frame or sit in it. The thirteen-patch stack below, with TV-1, passes 192 of 192. A new cut needs it again.

**SV-3 and SV-4 must land with 1c.** Without it, a phone's Home and Assignments have no way to Tests or Rewards: the older navigation is gone and "More" is not there yet.

## All of them together, on the earlier cuts

Order: SV-3, SV-4, 05-A, 05-C, 1c, 2a, 2b, the Hide join, 2c, 2d. All thirteen patches apply, and every tree matches the one stated (last: `51049540110f`).

**My first joined tree did clash, and the lanes have fixed it.** On the earlier cuts the full suite gave 22,209 tests, 22,189 pass, 18 fail, 2 skipped. None of the 18 came from the teacher patches. Ten were two lanes' different ways to put a new screen in today's place. The new stack has one way.

**On that thirteen-patch stack** (the frame lane's `776ada462`):
- **Switch off:** every built file is main's own except My Rewards, which is 2a's stated move. First load is the same to the byte as written, and compressed with file names held still.
- Ledger, lint and exact build exit 0.
- 467 student-area test files: 4,698 tests, 4,696 pass, 2 fail (`staarShell`, `workViewOpenerCover`). Both come from the older 05-A in the stack and pass on the newest one.
- **Browser, switch on:** frame 70 checks, Grades 87, Assignments and Home 73, all pass. Laptop and phone, light and dark, by keyboard, with the accessibility audit. A grade hidden once is hidden on Home, Assignments and Grades.

## SV-3, Assignments and the assignment page

**Nothing owed.** SV-3-4 answers both findings. The untrue sentence now reads "Questions you have not answered yet count as 0 for now", which is how the grade is figured, and shows only while some are unanswered. Ten faults of mine, all red; five were green before.

**Reads, counted:** Assignments asks for two things today's view does not, the student's own Late Pass uses and the class's Late Pass policy. The lane says so.

## SV-4, Home

**Nothing owed.** SV-4-2b puts the word "estimate" beside the projected TEAMS grade on every size.

- **Reads, counted:** one more than today, the student's own Late Pass uses, after Home has painted.
- **Suggested tests** (green faults; the lane plans them for its next Home patch): a hidden projected grade shown; the Class Points celebration missing on a phone; the Live Challenge invite never drawn.

## 05-A, the question frame

**Nothing owed on 05-A itself.** Its tests now catch Classroom's grade shown while held, or while Classroom hides it.

- **05-D must land with 1c.** Without it, leaving a question forgets a student's full-screen choice, and two ways out show whenever the top bar's file arrives after the question's. I made both happen, and the earlier 05-D fixed both. The lane lists both.
- **The new source for a frame that arrives late:** two faults of mine. The browser check catches both, the platform tests neither.
- **Suggested test:** the lesson handing the frame the wrong Next is caught only in the browser.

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
