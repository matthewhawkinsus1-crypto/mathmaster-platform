# The new teacher view as the standard: parity with Classic

Lane: `claude/lane-teacher-view-standard`. Read against main `c874fbe1d87f`. This is the list that decides when the default can flip.

## Headline

**The new view lacks 10 things Classic has. Three of them should block the flip.** Everything else a teacher can do in Classic is in the new view, in the same component or in a new one.

| # | Classic has | In the new view | Blocks the flip? | Where it is fixed |
|---|---|---|---|---|
| 1 | Productivity Review: recent sessions a teacher should look at, with **Observed off-task** and **Dismiss** | Grading → To review draws it, but always says "No recent session meets the productivity-review threshold". The session summaries are not read on that tab (`TEACHER_SESSION_SUMMARY_TABS`, `src/app/screenScopes.js`), so it is a "none" nobody checked. The parent follow-up suggestions beside it lose their session evidence too | **Yes** | patch 1 |
| 2 | **Resolve check-in** for a student back from an absence, on the Action Center row | To review and Families say how many are back and open Class → Attendance, which has no such button. It is only in the Live room | **Yes** | patch 2 (Attendance) |
| 3 | "N students are not on any class roster", with what to do (class bar, on 9 screens) | Nowhere. Those students are on no roster, so nothing else shows them | **Yes** | patch 1, on Home |
| 4 | Who needs attention and why, by name, on Home outside class | A count ("3 students to check on") that opens Students | No: the reasons are on the Live room and the student page | patch 9 (after a press: Home is often on the projector) |
| 5 | Completed actions (Action Center, Status: Completed) | Nowhere as a list | No | patch 1 |
| 6 | Filter the actions by type and by class | By class (top bar). By type: the types are separate sections | No | not planned: the sections replace it |
| 7 | How many actions are open, beside "Action Center" in the navigation | The rail can draw a count (`counts` in `TeacherRail.jsx`); nothing passes one. Home's cards show counts | No | open |
| 8 | The live room for every class at once, with a period picker, when no class is in session | One class at a time: Class page → **Live view** | No | open |
| 9 | Beside the class chooser: number of students, course, Honors | The class name only. Each is on the Class page | No | open |
| 10 | Which build this browser is running (foot of the sidebar) | Nowhere | No, but support asks for it | patch 1 |

"Open" means this lane has no patch for it yet. The patches are in `slice-patches/` (see its README): with patches 1 and 2 applied, **none of the three blockers is left**.

## How this was checked

- **In the browser harness** (`tests/browser/teacherWorkflow`, invented students): every control, heading and alert on every screen of both views was listed with all folds opened, and the two lists were compared. Four states: a class in session or not, a class chosen or "All classes". 1366 × 768. No page error in either view.
- **In the code**: each difference was then followed to the component that draws it. Row 1 was found this way; the harness data has no session summaries in the plain school, so the browser could not show it. The harness has them now (`&parity=1`), and a journey does the row in the browser.
- **Not checked**: a real Chromebook, a live account, real TEAMS, and any control that only appears after a press (dialogs, menus, second steps) unless it belongs to a component both views share.

## Screen by screen

"Same" means the same component with the same data and handlers (`TeacherWorkspace.jsx`), inside the new frame.

| Classic screen | New view | Verdict |
|---|---|---|
| Home | Home | **Different.** See below |
| Assignments | Plan → Assignments | Same. Patch 4: the Library's folders and views are a filter here, and internal badges are gone |
| Library | Plan → Library | Same. Patch 4: one filter shared with Assignments, and the Repair Center is a button |
| Classes | Class → Class page | Same, with the four reward sections; also in Families → Points & passes |
| Students | Students | Same roster. A name opens a page, not a drawer: the same parts, plus TEAMS average, what is open, family contacts and conduct |
| Weekly Path | Plan → Weekly Path | Same. With no class chosen it opens on a real class, not a test class |
| Curriculum Pacing | Plan → Pacing | Same, as above |
| Action Center | Grading → To review | **Different.** See below |
| Attendance History | Class → Attendance | Same. Patch 2: one screen in one vocabulary, with **Resolve check-in** |
| Parent Contacts | Families → Contact, Families → Failure notices | Same, with the follow-ups owed listed above it |
| Discipline Tracker | Class → Conduct | Same |
| Grades | Grading → Gradebook | Same. Class grid is new |
| Grade Export | TEAMS → six tabs | **Different.** See below |
| TEKS & Mastery | Grading → Mastery | Same |
| Analytics | Grading → Readiness | Same |
| Secure Exams | Grading → Tests | Same |
| Live Challenge | Class → Live Challenge | Same |
| Math Tools Lab, Path Simulator, Demo | Setup | Same |
| Class & Bell Schedule | Setup → Schedule | Same. Patch 3 adds Setup → Class settings, a list of every per-class setting |
| Google Classroom | Setup → Google Classroom | Same |
| Student Access | Setup → Accounts | Same |
| Administration | Account menu | Same |
| Find | Top bar | Same, and it finds screens and features by name |
| Log Out | Account menu | Same, one more press |

### Home

| Classic | New view |
|---|---|
| Today's classes, each opening its page | Has it |
| In class: lesson controls (Warm-Up, Classwork, Practice, DOL: open, close, extend, move, extra attempt) | Has it, the same component |
| In class: Room, Walkthrough, Attention, Spotlight, large tiles, live attendance, Class Points, Teach live | Has it, one press away: **Live room** draws the classic Home whole. "+ Points" is also on each row |
| Class in session chosen when two share a period | Has it |
| Outside class: the same live room for every class | Lacks it (row 8) |
| Needs attention, with reasons and filters | Outside class a count (row 4); in class, in the Live room |
| Questions from students | Has it |
| Watch Practice, suggested small groups, parent follow-ups, integrity signals, teacher note, support history | Has it: To review → "Productivity review and notes", for the class in the top bar; also in the Live room |
| Productivity Review | In the Live room only (row 1) |
| Submission recovery | Has it: To review → Restore a student's saved work |

### Action Center

| Classic | New view |
|---|---|
| Retest and Recovery follow-ups | Listed in To review |
| Parent follow-ups | Counted in To review, listed in Families → Contact, with **Record contact** and **Mark complete** |
| Returns from an absence, extension reviews | Counted, with a link to Attendance. Extension reviews can be decided there; a return cannot (row 2) |
| Discipline form, family message, principal report | Counted, with a link to Conduct |
| Grade export rows | Counted as bookkeeping, with a link to TEAMS (question 6 of the plan, assumed) |
| Open integrity reviews | New: listed across every class |
| Completed; filter by type | Lacks them (rows 5, 6) |

### Grade Export → TEAMS

| Classic | New view |
|---|---|
| Status, sections, Send now, what needs a decision, notes, for each class | TEAMS → Sync |
| Audit grid | Differences |
| Routing, match lessons, remove lessons | Routes & make-ups (one line a lesson, patch 6) |
| Outlook | Outlook, with a link to Failure notices |
| TEAMS gradebook, choose lessons | TEAMS gradebook |
| District ID list and problems | Sync and Files (CSV) |
| Files: class, marking period, search, status, export, export again, mark uploaded, download again | Files (CSV) |
| Two or more classes chosen at once for the TEAMS tools | One class or all: the top bar chooses one. Files keeps the class buttons |

## Different, and worth knowing before the flip

- **Back and reload do not know a tab's view.** The six TEAMS tabs, Class grid and Failure notices have no address (plan section 12, a decision). A reload on "Differences" opens "Sync"; Back leaves TEAMS.
- **The choice is per device.** Flipping the default reaches every device; a teacher who then chooses Classic chooses it again on each one.
- **`?classic=1` clears the choice.** With Classic as the default, "cleared" and "Classic" are the same thing. Once the new view is the default they are not, so the flip must store Classic as a choice. The flip patch does this. A teacher who had gone back to Classic before the flip starts on the new view once, because that choice was never stored.
- **More to download for Home.** A teacher on the new view fetches its own files on top of the counted first load: 143,046 bytes, 50,787 compressed. The classic Home it does not draw (112,767; 29,628) is still fetched. Teachers on the new view pay this today; after the flip every teacher does.
- **The browser extension** keeps working; some of its messages use Classic names. See [teacher-view-extensions.md](teacher-view-extensions.md).

## Phase 6: what was found

The branch `claude/teacher-view-6-setup-20261208` holds one part: Setup → Class settings (two commits; the other four are merges). Attendance with one vocabulary, Assignments + Library, and phone polish were never built, there or on main. They are new work, from sections 2, 3.3 and 5 of the plan: patches 2 to 5.

Phone polish, measured on every screen at 390 × 844 with invented data: controls under 32 px went from 176 to 40 (the rest are bare checkboxes, 24 px, and narrow icon buttons that are 32 high). No screen scrolls sideways. Home in class with 30 students is 1.96 laptop screens (was 2.43; the plan's target is 2) and 3.36 phone screens (was 3.87).

## Classic faults seen on the way

Not changed, because nothing may change in Classic without the owner's yes.

- The Library's Repair Center hands Assignments the lesson and the action to open, and nothing in Classic reads either, so the teacher has to find the lesson again. Patch 4 reads them in the new view.
- The Library's chosen filter and folder are blue on pale blue, under the contrast minimum in the light theme. Patch 4 corrects it in the new view.

## At the plan's full load

8 classes, 170 students, 110 lessons (`teacherViewMeasure.mjs --full-load`, patch 11). Screens tall, Classic then the new view:

| Screen | 1366 wide | 390 wide |
|---|---|---|
| Home, no class in session | 30.8 → 1 | 70.8 → 1 |
| Home, in class | 8 → 2 | 16.4 → 3.4 |
| TEAMS | 37.2 → 2.5 | 66.3 → 3.3 |
| Families | 1.4 → 1.4 | 1.7 → 1.8 |
| Students | 17.8 → 17.4 | 16.4 → 17 |

Invented students in a browser on one machine, so read the shape, not the milliseconds.

## Plan section 12: what is still not built

None of these is something Classic has and the new view lacks.

- **Recording a contact** starts from a student on the student page and on a to-do row. Families → Contact itself still offers the student dropdown.
- **The student page** lists attendance marks in the student's history, not as a section of their own. Supports, Path and Account are on the full student record, one button away. The page has no address.
