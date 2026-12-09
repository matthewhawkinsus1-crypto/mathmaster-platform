# The new teacher view: redesign plan (2026-12-07)

This plan answers the real-data audit in `docs/plans/2026-12-07-teacher-ux-audit.md` (same PR). It says what the new teacher view is, why each part exists, how it ships without touching what the teacher relies on today, and how we will prove it is better.

Screenshots in this plan come from the local in-memory harness with invented students (`tests/browser/teacherWorkflow`). No real student data is in this file or its images.

## 0. The short version

- **It ships behind a switch.** "Try the new teacher view" is a per-teacher choice, off by default. The classic screens stay as they are, at the same addresses, until the owner says the new view is ready. Switching back is one click and keeps your place.
- **8 places instead of 23.** Home, Class, Grading, TEAMS, Families, Students, Plan, Setup. Every one is visible at 1366×768 without scrolling the navigation. The four daily jobs are each one click from Home.
- **One class chooser, in the top bar, on every screen.** Test classes sort last.
- **Home is a cockpit, not a wall.** Outside class: today's periods, four job cards with live counts, and a short "Needs you" list. In class: the lesson strip, four counters, and a compact roster sorted by who needs you.
- **Related things link to each other.** An integrity item opens the consequence form for that student and assignment. A student opens one page with grades, TEAMS, attendance, contacts, conduct, points and passes. Outlook links to failure notices.
- **Help starts hidden.** Long explanations move behind a small "How this works" disclosure.
- **Nothing on the server changes** except one small, separately labelled addition (a log of refused Late Pass tries, needed for the owner's deferred idea).

## 1. How it is built (so nothing breaks before Dec 18)

The new view is a second shell around the same screens, not a second app.

1. `TeacherWorkspace.jsx` keeps every classic screen and every handler. The new view swaps only the frame (navigation, header, class chooser) and, phase by phase, replaces one screen at a time with a new one. A screen that has not been rebuilt yet shows the classic screen inside the new frame.
2. The address of a screen (`/teacher/grades`, …) and the Back button work the same in both views, because both read the same `teacherTab`.
3. The new view's code is in its own lazy chunks. A student never downloads it. A teacher with the switch off never downloads it either.
4. It reads the same data through the same hooks and callables. It does not change grading, TEAMS Sync, Firestore rules or any student screen.
5. The switch is stored per teacher account on the device (`localStorage`, keyed by the teacher's uid). **ASSUMED**: see question 1.

## 2. Purpose map

Each row: what exists today → why it was built (with the source) → where it lives in the new view and how the new view serves that purpose better.

### Running class

| Today | Built for (source) | New view |
|---|---|---|
| Home | "Current instruction should dominate the default interface" (`CLAUDE_TEACHER_WORKFLOW_TASK.md` §3; `src/TeacherHome.jsx`) | **Home.** In class it shows only the class in session. Outside class it shows the day and what needs the teacher, not 191 tiles. |
| Live Class monitor (Room / Walkthrough / Attention) | What the teacher needs "in the next 30 seconds": not started, working, stuck, done (`CLAUDE_TEACHER_WORKFLOW_TASK.md` §4) | Home's compact roster answers the 30-second question in one screen. The full room (tiles, Walkthrough, Spotlight, projector tiles) is one click away as **Live room** and is unchanged. Projector privacy rules are untouched. |
| Lesson controls (Warm-Up, Classwork, Practice, DOL) | "Automation must NOT trap teachers": show the schedule, the real state and any override (`ClassLessonControls.jsx`; `docs/TEACHER_UX_AUDIT.md` §3) | One **lesson strip**, the same component, on Home in class and on the class page. The assignment's details link to it instead of drawing a third copy. |
| Live Teaching | Teach an assignment live, the room follows (`useLiveTeachingPreviewSync.js`) | Stays in Live room. One label: "Teach live". |
| Live attendance, Attendance History, TEAMS attendance mirror | Teacher takes attendance once, in TEAMS; MathMaster mirrors it; corrections are added events (plan `2026-11-27-teams-attendance-mirror.md`; `AttendanceHistoryPanel.jsx`) | **Class → Attendance**: today and past days on one screen, one vocabulary (Present, Late, Absent; "Excused" is a kind of absent), marks from TEAMS labelled. Return check-ins show here and in Home's "Needs you". |
| Student questions ("Ask my teacher") | Questions left outside class, folded, never on the projector (`StudentQuestionsPanel.jsx`, D6) | A row in Home's "Needs you" with the count. In class only the count shows, as today. |
| Discipline Tracker | Four taps (Tardy, Dress Code, ID Violation, Device Collected); the backend files the form and drafts the family message (plan `2026-11-27-discipline-tracker.md`) | **Class → Conduct**. Same four names. Follows the top-bar class. A student's conduct also shows on their page. |
| Live Challenge | Teacher-led class competition; can run as the Warm-Up (`LIVE_CHALLENGE_IMPLEMENTATION_2026-08-13.md`) | **Class → Live Challenge**. Follows the top-bar class (today it defaults to a test class). |

### Grading and feedback

| Today | Built for (source) | New view |
|---|---|---|
| Grades (one assignment at a time) | Class → assignment → student → per-question work (`GradebookAssignmentBar.jsx`; brief §5 "Do NOT silently alter grading logic") | **Grading → Gradebook.** Same grading, same table, denser rows. Adds a class × assignment grid (read-only, from data already loaded) so a teacher can see a class at once and click into any cell. |
| Integrity Review, Productivity Review (bottom of Home) | Teacher confirms or closes a concern raised by signals; "speed alone never produces" one (`StudentSupportDashboard.jsx`) | **Grading → To review.** One queue: integrity, productivity, held Recovery, retest follow-ups. Each item opens the exact student and assignment, with the consequence form one click away and closed by default. |
| Integrity consequence form | Teacher-confirmed 0% and restore (`AssignmentGradeOverrideControls.jsx`; plan `2026-11-27-frontline-teams-sync.md`) | Same form and callable. Starts closed. Opens from a To review item or from the student's work. Never pre-filled until opened. |
| Recovery, +1 DOL attempt | Second try on fresh questions; raises only; caps 85/90 (`docs/RECOVERY_V2_TEACHER_GUIDE.md`) | Unchanged controls, reached from the lesson strip, the gradebook row and To review. |
| Submission recovery (fold on Home) | Restore a student's saved work (`StudentPersistenceRecoveryPanel.jsx`) | **Grading → To review → Restore work** (a tool, not a daily item). |
| Worked examples, rigor strip, marking periods, Weekly Path grade | WE-G; `gradeEvidence.js`; `MarkingPeriodSettings.jsx`; `WeeklyPathGradePanel.jsx` | In Gradebook behind "More about this assignment". Marking periods also in Setup. Empty states do not take space. |
| Secure Exams / "My Course Tests" / Test Cycle | Assign, watch, release Test Cycles and simulations (`TeacherSecureExamDashboard.jsx`; plan `2026-10-04-district-dol2-retest.md`) | **Grading → Tests.** One name: "Tests" for the place, "Test Cycle" for the thing. Cycles start folded. |
| TEKS & Mastery, Analytics | Mastery by TEKS; teachable groups (`TEXAS_STANDARDS_MASTERY_ENGINE.md`; `TeacherAnalyticsDashboard.jsx`) | **Grading → Mastery** (one place, two tabs). Says "Not enough work yet" once instead of 200 times. Exports move behind "Export". |

### TEAMS and Grade Export

| Today | Built for (source) | New view |
|---|---|---|
| Automatic TEAMS sync (class card, sections, Send now) | Replaces typing grades into TEAMS; the extension writes through TEAMS's own Import; no district password stored (plan `2026-11-27-frontline-teams-sync.md`, decision E) | **TEAMS → Sync** is the first thing on the screen: one row per class with one status and one freshness line ("TEAMS read 16 min ago"), and Send now. |
| Audit grid | TEAMS's value vs what MathMaster would send, per cell (plan `2026-12-03-teams-make-up-rules.md` §5a) | **TEAMS → Differences.** Opens filtered to differences, full width, frozen name column. |
| Routing, make-up rules, extra credit, Daily/Test | Route per class: Counted / #Count 0 / Not sent / Extra credit; make-ups raise only, cap 70 (same plan §1, §2, §8) | **TEAMS → Routes & make-ups.** One row per lesson, filters, the long text behind "How this works". |
| Match lessons, Remove lessons | Pair with the teacher's own TEAMS assignment; remove from TEAMS only (same plans) | **TEAMS → Routes & make-ups → Match / Remove**, as actions on the lesson row. |
| TEAMS gradebook mirror | A copy of TEAMS as last read (plan `2026-12-02-teams-gradebook-and-student-average.md`) | **TEAMS → TEAMS gradebook**, full width, always says when it was read. |
| Outlook | Who can still reach 70; long-game columns; View as student (plans `2026-12-04-student-teams-gradebook-next.md`, `2026-12-05-long-game-grades.md`) | **TEAMS → Outlook**, with a link "Send failure notices for this class" and each name opening the student page. |
| Grade Export CSV | One export engine, any scope, repeatable (`GradeTransferCenter.jsx`; brief "EXPORTING GRADES SHOULD BE NON-DESTRUCTIVE") | **TEAMS → Files (CSV)**. Still there, still repeatable, no longer the first thing. A class that syncs shows "Synced to TEAMS" instead of "Not exported". |
| District ID check | CSV rows and sync both need the district ID (`DistrictIdEditor.jsx`) | Stays where the problem shows (TEAMS), and on the student page. |

### Families and rewards

| Today | Built for (source) | New view |
|---|---|---|
| Parent Contacts | Log of family contacts per student (`ParentContactCenter.jsx`) | **Families → Contact.** A to-do list first (return from absence, follow-ups owed, discipline messages), then the log. Recording a contact starts from a student, not a 200-name dropdown. |
| Failure notices | One message per class to families of students below 70, through TEAMS Email Parents (plan `2026-12-04-teams-failure-notices.md`) | **Families → Failure notices.** Follows the top-bar class (no more 403 on a test class). Linked from Outlook. Teacher-of-record rule unchanged. |
| Class Points | Awarded in the room; 100 buys a Practice Pass; no grade effect (`docs/architecture/rewards.md` §1) | "+ Points" stays on the Home roster. Balances and history in **Families → Points & passes** and on the student page. |
| Class rewards catalog and requests | Non-academic rewards priced in points (`rewards.md` §12) | **Families → Points & passes.** Requests waiting show first and count in Home's card. Suggestions start folded. |
| Practice Passes | Excuses one Practice; limit per marking period (plan `2026-12-04-student-teams-gradebook-next.md`) | Same page, one setting row. |
| Late Passes | 24-hour self-serve extension for Classwork and Practice (plan `2026-12-04-late-pass.md`) | Same page: class settings, uses this marking period, **and the new list of assignments where Late Passes are not allowed, grouped by reason, with refused tries** (section 6). |
| Action Center | Read-only queue of what needs the teacher (`teacherActionCenter.js`) | Folded into Home's "Needs you" and each area's own to-do. Grade-export chores for classes that sync to TEAMS are not listed. The classic Action Center stays reachable in the classic view. |

### Students

| Today | Built for (source) | New view |
|---|---|---|
| Students roster, student page (7 tabs), drawer | One student's detail; "names are primary, IDs secondary" (`StudentsRoster.jsx`; plan `2026-09-06-classroom-section-passback.md`) | **Students** and **one student page**: a header with class, TEAMS average and flags; then Work & grades, Attendance, Family, Conduct, Points & passes, Supports, Path, Account. Every name anywhere opens it. |
| Support profiles, IEP evidence, Case Review | Versioned supports and a printable evidence report (`docs/IEP_SUPPORT_EVIDENCE_DESIGN.md`) | Unchanged, under Supports on the student page. |
| My Math Path tab (teacher viewing) | See the student's Path | Read-only. The student-only calls it fires today are a bug (section 9). |

### Planning and setup

| Today | Built for (source) | New view |
|---|---|---|
| Assignments, Assignment hub | "Wherever a teacher encounters an assignment, the teacher should be able to click into that assignment's world" (`AssignmentHub.jsx`) | **Plan → Assignments.** Hub unchanged. Internal badges ("Content V1", "SECTION VERSIONS") move into the hub's details. |
| Library, Repair Center | Stored assignments and folders; repair a broken paste (plan `2026-09-07-question-review-repair-workspace.md`) | **Plan → Assignments → Library** as a view of the same list (one filter set, one count). Repair Center becomes a button, not the first panel. |
| Weekly Path, Curriculum Pacing | Weekly commitment and optional pacing overrides (`TEACHER_EXPERIENCE_V2_FINAL_HANDOFF_2026-08-23.md`; `PacingControls.jsx`) | **Plan → Weekly Path**, **Plan → Pacing**. Helper text behind "How this works". One class chooser. |
| Class & Bell Schedule, Student Access, Google Classroom | Configuration "set in August" (`TeacherSidebar.jsx`); sign-in help (`SignInAccess.jsx`); Classroom passback (`docs/google-classroom-sync.md`) | **Setup**: Schedule, Accounts, Google Classroom, plus per-class settings in one list. |
| Math Tools Lab, Path Simulator, Demo | Try a tool; see the engine; present the platform | **Setup → Try it**. They touch no real student, so they leave the daily navigation. |
| Administration | Root admin only (`administrationView.jsx`) | Account menu → Administration, unchanged. Pre-production reset: see section 9. |
| Find (⌘K) | One box for a student, class, assignment or TEKS (`TeacherQuickSearch.jsx`) | Also finds screens and features by name ("late pass", "audit grid", "bell schedule"). |

## 3. The new information architecture

### 3.1 The frame

```
┌────┬──────────────────────────────────────────────────────────────┐
│ MM │ [Period 3 · Algebra II ▾]   Grading: Gradebook | To review 3 │  ← top bar, 52 px, stays on screen
│    │                                   | Tests | Mastery   Find ⌘K  (me ▾)
│Home├──────────────────────────────────────────────────────────────┤
│Clas│                                                              │
│Grad│                      the screen                              │
│TEAM│                                                              │
│Fam │                                                              │
│Stud│                                                              │
│Plan│                                                              │
│    │                                                              │
│Set │                                                              │
└────┴──────────────────────────────────────────────────────────────┘
```

- **Rail** (left, 76 px, stays on screen): 7 places plus Setup at the bottom. Drawn icons with a text label under each, not emoji. A count badge only where something waits for the teacher.
- **Top bar** (52 px, stays on screen; content starts 73 px down): the class chooser, the tabs of the current place, Find, and the account menu (Classic view, Administration, Log out).
- **Frame cost:** 52 px of height, against 217 px today. The content uses the full width of the window (today a fixed 1126 px root leaves 240 px unused at 1366 and half the screen at 1920).
- **Phone (390 px):** the rail becomes a bottom bar: Home, Class, Grading, TEAMS, More. The class chooser and tabs stay at the top; tabs scroll sideways.
- **Keyboard:** skip link first; rail and tabs are plain buttons in reading order with `aria-current`; ⌘K / Ctrl+K opens Find; Escape closes menus and returns focus.

### 3.2 Places and what merges

| Place | Tabs | Merges |
|---|---|---|
| **Home** | (none) | Home, Action Center's real items, the top of Student Support |
| **Class** | Class page · Attendance · Conduct · Live Challenge (and Live room from Home) | Classes, Attendance History + live attendance, Discipline Tracker, Live Challenge |
| **Grading** | Gradebook · To review · Tests · Mastery | Grades, Integrity + Productivity Review, Secure Exams, TEKS & Mastery + Analytics |
| **TEAMS** | Sync · Differences · Routes & make-ups · Outlook · TEAMS gradebook · Files (CSV) | Grade Export and its six nested panels |
| **Families** | Contact · Failure notices · Points & passes | Parent Contacts, Failure notices, the class page's four reward sections |
| **Students** | (roster → student page) | Students, the drawer, per-student parts of 8 screens |
| **Plan** | Assignments · Weekly Path · Pacing | Assignments + Library, Weekly Path, Curriculum Pacing |
| **Setup** | Schedule · Accounts · Google Classroom · Try it | Class & Bell Schedule, Student Access, Google Classroom, Math Tools Lab, Path Simulator, Demo |

### 3.3 One name per thing

| Thing | The one name | Retired names |
|---|---|---|
| Sending grades to TEAMS | **TEAMS** (place), **Sync** (action) | Grade Export, Grade Transfer, Export grades |
| The CSV download | **Files (CSV)** | Grade package, Upload grade package |
| Course tests | **Tests** (place), **Test Cycle** (one test) | Secure Exams, My Course Tests |
| A class's own screen | **Class page** | Classes, Classes workspace, Live class mode |
| Bells and courses | **Schedule** | Class & Bell Schedule |
| Watching the room | **Live room** | Live view, Live Class, Live classroom, Live class mode |
| Teaching from the board | **Teach live** | Live Teaching, Teach This Lesson |
| An assignment's drawer | **Assignment details** | Details, hub |
| A student's screen | **Student page** | Details, Open, full record |
| Things waiting for the teacher | **Needs you** | Action Center, need a look, Attention |
| Family log | **Contact** | Parent Contacts, Parent follow-up |
| Rule slips | **Conduct** | Discipline Tracker |
| Attendance marks | **Present, Late, Absent** (Absent can be marked excused) | Unexcused as a separate top-level mark |

Names the owner chose stay exactly: Late Pass, Practice Pass, Class Points, Tardy / Dress Code / ID Violation / Device Collected, Warm-Up, Classwork, Practice, DOL, Recovery, "MU: ".

### 3.4 What starts hidden, and how it is shown

| Hidden by default | Shown by |
|---|---|
| Explanations longer than one line | A small "How this works" disclosure beside the heading |
| Students who are fine, in class | "Show all 30" under the roster (those who need the teacher are always shown) |
| The full live room (tiles, Walkthrough, Spotlight) | "Live room" button on Home |
| Earlier lessons, lessons still open this week | The existing folds of the lesson strip |
| Integrity consequence form | "Apply or restore a 0" on the item |
| Empty states (no worked example opened, no evidence yet) | Not drawn; one line at most |
| Reward suggestions, Practice/Late Pass settings | "Settings" fold on Points & passes |
| CSV export | Its own tab |
| Test classes | Last in the class chooser, under "Test classes" |
| Internal labels (Content V1, stepAlgebra, AttendanceResolve) | Never shown in the new view; plain words instead |

### 3.5 How related areas link

| From | To | How |
|---|---|---|
| Home job card | its place | 1 click |
| Home "Needs you" row | the exact student, assignment or class | 1 click |
| To review → integrity item | that student's work on that assignment, consequence form ready | 1 click |
| Gradebook (class X) | TEAMS → Differences for class X | "TEAMS" link in the gradebook header |
| TEAMS → Outlook | Families → Failure notices for that class | link above the table |
| Any student name | Student page | 1 click |
| Student page | grades, TEAMS card, attendance, contacts, conduct, points and passes | sections of the same page |
| Class page | Points & passes for that class | link in the header |
| Attendance today | a past day | date control on the same screen |
| Any screen | any feature by name | Find |

Every screen in the new view has at least one way onward (today 14 of 23 have none).

### 3.6 The student page

One page, reached from every name:

```
Avery Adler · Algebra II, Period 3              TEAMS 78 · MP3      [Contact family] [+ Points]
Flags: 1 integrity review · 2 absences this week · support plan
──────────────────────────────────────────────────────────────────────────────
Work & grades | Attendance | Family | Conduct | Points & passes | Supports | Path | Account
```

- **Work & grades:** every assignment for this student in one table (grade, status, late, Recovery), newest first; click opens their work. The TEAMS card (average, missing work, "can still reach 70") from `getStudentTeamsGrades`, loaded when the section opens.
- **Attendance:** this marking period's marks and extensions.
- **Family:** contact log and "Record a contact" already filled with this student.
- **Conduct:** slips and messages (from `loadStudentConductEvidence`).
- **Points & passes:** Class Points balance and history, Practice and Late Passes held and used, Undo.
- **Supports, Path, Account:** today's tabs, unchanged. Path is read-only.

Each section loads when opened, so the page itself is fast.

### 3.7 Home

**Outside class** (target: one screen):

```
Good afternoon                                   Monday, December 7
[P1 7:30] [P2 8:40] [P3 10:19] [P5 1:00 · next, in 12 min] [P6] [P7] [P8]

┌ Run class ────────┐ ┌ Grading ──────────┐ ┌ TEAMS ────────────┐ ┌ Families ─────────┐
│ Next: Period 5    │ │ 3 to review       │ │ 6 classes in sync │ │ 2 follow-ups      │
│ 1:00 PM · 28      │ │ 2 lessons closed  │ │ 1 needs you       │ │ 3 reward requests │
└───────────────────┘ └───────────────────┘ └───────────────────┘ └───────────────────┘

Needs you (5)
  4 questions from students                                   Answer →
  Integrity review · Period 8 · Lesson 3                      Review →
  2 students back from an absence · Period 2                  Check in →
  …                                                           Show all →
```

**In class** (target: two screens for 30 students):

```
Period 3 · Algebra II · 22 min left                [Attendance] [Live room] [Teach live]
Lesson 3: Elimination   [Warm-Up open · 4:10 · Close] [Classwork open] [Practice open] [DOL 11:20]

[ 3 need you ] [ 18 working ] [ 5 not started ] [ 2 absent ]        ← each filters the list

Jordan Khan      Asked for help · Q4            [+]
Reese Ortiz      Stuck on Q2 · 4 tries          [+]
Devon Castillo   Away 6 min                     [+]
────────────────────────────────────────────────
18 working · show all
```

A row is one line (36 px). The advice sentence that repeats on every tile today is gone; the status says what is wrong. "Not started" in the first five minutes of a period is shown as a count, not as 30 alerts.

## 4. Screenshots of the prototype

The prototype is the phase 1 code itself, run on the harness with the scale data (8 periods, about 170 invented students). Images are in `docs/plans/assets/2026-12-07-teacher-view/`.

Home outside class, new view (1 screen, 78 words, 7 buttons). The classic Home on the same data is 30 screens, 7,149 words, 896 buttons:

![New Home, no class in session](assets/2026-12-07-teacher-view/home-no-class-new-desktop-light.png)

The classic Home on the same data, first screen of 30:

![Classic Home, no class in session](assets/2026-12-07-teacher-view/home-no-class-classic-desktop-light.png)

Home in class, new view, light and dark:

![New Home, class in session](assets/2026-12-07-teacher-view/home-in-class-new-desktop-light.png)

![New Home, class in session, dark](assets/2026-12-07-teacher-view/home-in-class-new-desktop-dark.png)

Home outside class, dark:

![New Home, no class, dark](assets/2026-12-07-teacher-view/home-no-class-new-desktop-dark.png)

Phone (390×844): outside class, and in class light and dark:

![New Home on a phone, no class](assets/2026-12-07-teacher-view/home-no-class-new-phone-light.png)
![New Home on a phone, in class](assets/2026-12-07-teacher-view/home-in-class-new-phone-light.png)
![New Home on a phone, in class, dark](assets/2026-12-07-teacher-view/home-in-class-new-phone-dark.png)

A classic screen inside the new frame (Grading → Gradebook, before phase 2 rebuilds it), and TEAMS (before phase 3):

![Gradebook in the new frame](assets/2026-12-07-teacher-view/grading-new-desktop-light.png)
![TEAMS in the new frame](assets/2026-12-07-teacher-view/teams-new-desktop-light.png)

### Measured on the prototype (phase 1)

Harness, synthetic school at `gradeExport=scale&fullClass=1`: 7 classes, 165 students, 36 lessons a class. That is a little under the brief's scale (8 periods, 170 students, 110 assignments); a fuller data set is listed under phase 2.

| Screen | Device | View | Screens | Words | Buttons | Content starts at | Ready |
|---|---|---|---|---|---|---|---|
| Home, no class | 1366×768 | classic | 30 | 7,149 | 896 | 162 px | 0.96 s |
| Home, no class | 1366×768 | **new** | **1** | **78** | **7** | 73 px | 0.08 s |
| Home, no class | 390×844 | classic | 68.7 | 7,149 | 896 | 305 px | 0.95 s |
| Home, no class | 390×844 | **new** | **1** | **78** | **7** | 59 px | 0.04 s |
| Home, in class | 1366×768 | classic | 7.9 | 1,757 | 169 | 162 px | 1.09 s |
| Home, in class | 1366×768 | **new** | **2.4** | **392** | **53** | 73 px | 0.84 s |
| Home, in class | 390×844 | classic | 16.3 | 1,757 | 169 | 305 px | 0.99 s |
| Home, in class | 390×844 | **new** | **3.8** | **392** | **53** | 59 px | 0.97 s |

"Ready" is the time until the text stopped changing after the screen was asked for, on the harness (no network). It compares the two views; it is not the live site's load time.

Against the targets in section 7: Home outside class meets all three. Home in class meets words (392 ≤ 500) and misses screens (2.4 against 2) with a class of 30: the lesson strip is the classic component and is tall. Phase 6 makes the strip compact.


## 5. How each audit finding is resolved

| # | Finding | Resolution | Phase |
|---|---|---|---|
| 1 | Home is a wall | New Home (3.7). No tiles outside class. In class one-line rows, advice removed, questions counted, reviews moved to Grading → To review. | 1, 2 |
| 2 | Grade Export hides the daily sync | TEAMS → Sync is first; CSV is its own tab; one freshness line per class; synced classes do not say "Not exported"; the lesson list is not built until Files is opened. | 3 |
| 3 | Action Center is 98% stale chores | Home "Needs you" lists only items a person must act on; export chores for synced classes are dropped; counts come from data already on hand. | 1, 3 |
| 4 | The frame costs space and clicks | Rail of 8 that stays on screen, 52 px top bar, full-width content, bottom bar on a phone. | 1 |
| 5 | Class context is not one thing | One chooser in the top bar. Each rebuilt screen reads it and drops its own select. Test classes last. The class page shows the chosen class. | 1, then each phase |
| 6 | No single student view | The student page (3.6). | 5 |
| 7 | TEAMS tools sprawl | Six tabs instead of six nested folds per class card; full-width tables with a frozen name column; long text behind "How this works". | 3 |
| 8 | Grades is one assignment at a time | Class × assignment grid; 44 px rows; consequence form closed; plain question-type names. | 2 |
| 9 | Integrity split from its action | To review item → that student's work with the form one click away. | 2 |
| 10 | Attendance in four places, two vocabularies | Class → Attendance (today + history), one vocabulary, plain words for the return check-in. | 6 |
| 11 | Family contact has six entry points | Families → Contact with a to-do list; "Contact family" on the student page; Outlook → Failure notices link. | 4 |
| 12 | Rewards and passes scattered | Families → Points & passes per class; balances on the student page. | 4, 5 |
| 13 | Evidence screens are empty | Mastery says so once; the baseline badge and column are hidden until there is evidence. | 2 |
| 14 | Lesson controls in three places; six "Live…" labels | One lesson strip (Home in class, class page); two names: Live room, Teach live. | 1, 6 |
| 15 | Naming drift | The table in 3.3, applied to labels and titles in the new view. Addresses stay as they are while the classic view exists. | every phase |
| 16 | Too much prose | "How this works" disclosures; targets in section 7. | every phase |
| 17 | 14 dead ends; Find cannot find a feature | Links in 3.5; Find indexes screens and features. | 1, then each phase |
| 18 | Duplicate screens and settings | Library is a view of Assignments; Accounts is one screen; per-class settings listed in Setup. | 6 |
| 19 | Occasional tools take daily space | Setup → Try it; Google Classroom in Setup; Pre-production reset fix (section 9). | 1, bug PR |
| 20 | Performance and robustness | Home draws no roster outside class; lists over 60 rows draw in pages; TEAMS panels load when their tab opens and keep their answer for the visit; the two bugs fixed (section 9). Measured as in section 7. | 1, 3, bug PRs |

## 6. Late Pass: assignments where a pass is not allowed, and refused tries

Owner's deferred idea, built in phase 4 on Families → Points & passes.

**The list.** For the chosen class, every assignment of the current marking period where a Late Pass cannot be used, grouped by the rule that refuses it (`functions/shared/latePass.mjs`, `evaluateLatePassEligibility`):

| Group | Rule | Can the teacher change it? |
|---|---|---|
| Tests | quiz, test, Test Cycle, retest, corrections (`test-assignment`) | No. Never. |
| Make-ups | a make-up in a TEAMS make-up rule (`makeup-assignment`) | Yes: "Allow" stores `rewardPolicy.latePassEligible: true` |
| Turned off by you | `rewardPolicy.latePassEligible === false` (`reward-policy-disabled`) | Yes: "Allow again" |
| Whole class | Late Passes off for the class (`class-disabled`) | Yes: the class setting above the list |

The list is computed in the browser from assignments and the class's make-up rules already loaded, using the same shared policy code, so it needs no server change.

**Refused tries.** Today a refused try is not stored anywhere (`useLatePass` throws before any write). Counting them needs one small server addition, in its own PR labelled **server change**:

- `useLatePass` writes one document per refused try to a new collection `latePassRefusals` (student, class, assignment, reason code, time). Written only by the function; no Firestore rule changes (the default denies clients).
- `getLatePassClassSummary` also returns counts by reason and by assignment for the current marking period.
- The page shows "Refused tries: 14" with the reasons ("Still open: 6 · Test: 5 · Solutions opened: 3") and, per assignment in the list, how many students tried.

Counting starts when that PR ships; earlier tries cannot be recovered. Until then the page shows the list without counts.

**As built (phase 4, first part).** The list is on Families → Points & passes. "Allow" and "Allow again" open the assignment's setup, where the switch already is, so the page itself writes nothing. Make-up rules come from the read the TEAMS gradebook already makes (`getTeamsSyncMirror`); until it answers, tests and switched-off assignments show and the page says it is checking make-ups.

![Points & passes](assets/2026-12-07-teacher-view/points-passes-1366-light.png)
![Points & passes, dark](assets/2026-12-07-teacher-view/points-passes-1366-dark.png)
![Points & passes on a phone](assets/2026-12-07-teacher-view/points-passes-390-light.png)
![Points & passes on a phone, dark](assets/2026-12-07-teacher-view/points-passes-390-dark.png)

## 7. Targets and how they are proved

Measured the audit's way (1366×768, screens = scroll height / 768, words = rendered text), on the harness with the scale data: 8 periods, about 170 students, about 110 assignments, 37 TEAMS columns a class, about 150 action items.

| Measure | Today (audit, real data) | Target |
|---|---|---|
| Places in the navigation | 23 (11 below the fold) | 8, all visible |
| Frame height before content | 217 px | ≤ 75 px (52 px bar) |
| Home, no class: screens / words / buttons | 36.5 / 8,686 / 1,177 | ≤ 1.5 / ≤ 250 / ≤ 45 |
| Home, in class (30 students): screens / words | 8.9–10.9 / 1,905–2,034 | ≤ 2 / ≤ 500 |
| Clicks from Home to each daily job | 1 to 3 plus scrolling | 1 each |
| Clicks from an integrity item to its consequence form | 3 plus a search | 2 |
| Clicks from a student to their TEAMS card | 3, a sidebar scroll, about 24 s | 1 (a section of the page) |
| TEAMS first screen: words of prose | 280–568 | ≤ 60 |
| Any new screen: words of prose shown by default | up to 794 | ≤ 60 |
| Screens with no way onward | 14 of 23 | 0 |
| Home ready, in-app, scale data | 13.3 s cold (live) | ≤ 1.5 s on the harness; live to be measured by the owner |
| Phone: navigation items reachable without swiping | about 2.5 | 5 |
| Tap targets under 32 px on Home (phone) | 221 | 0 |
| Student first load | budget | unchanged (budget tests pass) |

**Proof.** `tests/browser/teacherViewMeasure.mjs` opens each screen on the harness in both views and prints these numbers; each PR pastes its before/after table. Pure models have unit tests in `tests/platform`. The first-load budget tests guard the student page. Live-site load times cannot be measured from here and are listed as "not verified".

## 8. Build plan

Each phase is its own PR, stacked on the one before. Every PR: unit tests, oxlint clean, before/after numbers, screenshots light and dark at 1366×768 and 390×844.

| Phase | PR | What |
|---|---|---|
| 0 | this one | Plan + audit |
| 1 | Switch, frame, Home | The switch; rail, top bar, class chooser, account menu; Home (both states); Find for screens; the measuring script. Every other place shows its classic screen inside the new frame. |
| 2 | Grading | Harness data at the brief's full scale (8 periods, 170 students, 110 assignments, 37 TEAMS columns, 150 action items). To review queue; gradebook grid and denser rows; consequence form closed; Tests and Mastery tidied. |
| 3 | TEAMS | Six tabs; Sync first; one freshness line; Files (CSV) apart; Home's TEAMS card gets live status. |
| 4 | Families & rewards | Contact to-do; Failure notices on the top-bar class; Points & passes with the Late Pass list. Separate **server change** PR for refused tries. |
| 5 | Student page | One page per student (3.6). |
| 6 | The rest | Class → Attendance with one vocabulary; Assignments + Library; Setup; phone polish; names. |
| B1–B3 | Bug fixes on the classic screens | Section 9, one small PR each. |

When the owner says the new view is ready: flip the default, keep "Classic view" for a marking period, then remove the classic frame.

## 9. Bugs found by the audit in today's screens

Each is fixed in its own small PR against the classic screens.

1. **A teacher opening a student's My Math Path tab triggers a refused Weekly Path save (403).** The tab renders the student's own dashboard, which calls `getMyMathPathSkillProgress` and `resolveWeeklyPathGoalSnapshot` as if the teacher were the student. Fix: in the teacher's view the dashboard is read-only and does not make the student-only calls.
2. **Secure Exams shows "Who is assigned · 0" until the roster loads.** Fix: show "Loading…" until the data is in; only then say nobody is assigned.
3. **Administration → Pre-production reset is reachable while real students are live.** Recommended and safest: take it out of the live build's Administration tabs. It is drawn only where the app runs against an emulator or a non-production project, and only at an explicit address (`/teacher/admin/reset`), with the typed confirmation it already has. The server already has `lockPreproductionResetForProduction`; the PR does not change the server.

## 10. Questions for the owner

Work proceeds on the recommended answer for each. All are **ASSUMED** until you say otherwise.

| # | Question | Recommended answer (ASSUMED) |
|---|---|---|
| 1 | Where is the switch remembered? | On the device, per teacher account. It needs no rule or server change. If you want it to follow you between the Chromebook and the phone, a later small PR can store it on your account. |
| 2 | Where does the switch sit in the classic view? | A quiet "Try the new teacher view" button in the header beside Log Out. In the new view: account menu → "Classic view". |
| 3 | Are the eight place names right (Home, Class, Grading, TEAMS, Families, Students, Plan, Setup)? | Yes. |
| 4 | May "Discipline Tracker" be called "Conduct" and "Parent Contacts" "Contact" in the new view? | Yes; the four button names do not change. |
| 5 | Attendance: one vocabulary, Present / Late / Absent, with "excused" as a detail of Absent? | Yes, in the new view only; stored marks do not change. |
| 6 | Should grade-export chores for classes that sync to TEAMS still be listed as things to do? | No. They are bookkeeping for the CSV flow. They stay visible in Files (CSV). |
| 7 | In the first five minutes of a period, should "Not started" count as "needs you"? | No. Show the count; alert after five minutes. |
| 8 | May the new view call `getTeamsSyncState` for your linked classes when Home opens (to show "6 in sync, 1 needs you")? | Yes. It is the read the TEAMS screen already makes, about 7 calls, after Home has drawn. |
| 9 | Refused Late Pass tries need a new server log (section 6). OK to add? | Yes, as its own labelled PR; it stores student, assignment, reason and time, read only by the class's teacher. |
| 10 | Pre-production reset: remove from the live build (recommended) or keep behind a typed admin-only path? | Remove from the live build. |
| 11 | Math Tools Lab, Path Simulator, Demo and Google Classroom move to Setup. OK? | Yes. |
| 12 | Should test classes be hidden from the class chooser entirely? | No: last, under "Test classes". |
| 13 | When is the new view the default? | After winter break, when you say so. Nothing in these PRs flips it. |

## 11. What this plan could not verify

- Load times and memory on the live site with real data (no production access from here; by design).
- The TEAMS extension end to end (the harness fakes its messages).
- How the new view looks on the teacher's actual Chromebook fonts.

## 12. What changed while building (kept current by each phase's PR)

### Phase 2, Grading (2026-12-08)

- **A screen can be a view inside a tab.** The plan said the new view adds no address. Phase 4's Points & passes did add one (`/teacher/rewards`, a word the address list already had). New sub-screens from here on are *views* of an existing tab (`teacherPlaces.js`, `screenKey`): they show as tabs in the top bar, Find reaches them, a place reopens on the one last used, and they have no address of their own. This avoids adding route words, which are mirrored in a server-shared list (`functions/shared/crashReport.mjs`).
- **To review lives at the Action Center's address.** The queue reads the teacher's support history, which the workspace streams only on some screens; the Action Center's is one of them, and "what waits for the teacher" is what that address has always meant. In the new view the classic Action Center's items are placed, none dropped: retest and Recovery follow-ups are listed in To review; family follow-ups, returns from absence and conduct items show as a count with a link to their place; grade-export bookkeeping is counted, not listed (question 6, ASSUMED). The classic Action Center is unchanged in the classic view.
- **The class grid is its own tab (Grading → Class grid)**, not a panel above the gradebook: the gradebook always has an assignment selected, so there was no empty state to put it in. It shows no average: an average is a grading decision (categories, weights) the grid must not make; TEAMS has it.
- **Not built in this phase** (still to do): Tests and Mastery tidied; denser gradebook rows; held-Recovery items in To review; the harness's 8-period, 110-assignment data set (numbers so far are on the existing owner-sized set: 7 classes, 165 students, 36 lessons a class).

### Phase 3, TEAMS (2026-12-08)

- **The six tabs are views of the one Grade Export screen**, not six new screens. Grade Export, the sync panel and each class's sync card take an optional "which part" and draw that part; with none (the classic view) they draw exactly as before. Every tool of the classic card is on exactly one tab. No sync code, callable or file format changed.
- **Sync is one row a class**: name, status, Send now. The sections field and the detail lines are one press away, and open already for a class not linked yet.
- **A tool tab opens its tool at once when one class is chosen** in the top bar. With "All classes" it lists the classes and each opens on a press, so seven audit grids are not built together.
- **Home's TEAMS card is live** (question 8, ASSUMED yes): one `getTeamsSyncState` read per real class after Home has drawn. A class whose state could not be read is counted as "could not be read", never as in sync.
- **Not built in this phase** (still to do): Routes & make-ups is still the classic routing screen (34.6 screens, 9,275 words for one class at scale); one row a lesson with filters is its own piece of work. Outlook's link to failure notices comes with Families. The Files tab still builds its lesson list when TEAMS opens, not only when Files does. A synced class still reads "Not exported" on the Files tab.

## 13. Other districts: what is in one place, and what is not yet

The new view's own labels read the district's words from `src/platform/teacher/nextView/districtWords.js`: the gradebook's name ("TEAMS"), the word for a grading term, the pass mark. Changing them there changes the navigation, Home's card and the tab names.

Still spread through the code, to become per-district settings later (none changed here):

| What | Where it is today |
|---|---|
| The gradebook's name inside the classic screens and the sync's own messages | text in `TeamsSync*`, `TeamsAuditGrid`, `TeamsRoutingScreen`, `teamsSyncPanelModel.js` and others |
| Grading categories (Daily / Test) and their weights | TEAMS sync category code, `functions/shared/teamsSync*` |
| Marking periods (how many, their names and dates) | `gradingPeriods.js` and the teacher's own settings (already data, per teacher) |
| The pass mark (70) and make-up caps (70, 85, 90) | constants in Outlook, Recovery and make-up rule code |
| Contact channels (TEAMS Email Parents, SchoolStatus, Outlook) | failure notices and the family message creator |
| Section number format ("15001/05") | `normalizeTeamsSections` |
| Conduct categories (Tardy, Dress Code, ID Violation, Device Collected) and the form they file | Discipline Tracker |
| Bell schedule shape and non-instructional days | schedule settings (already data) |
| Attendance words and codes | attendance mirror |

### Phase 4, the rest of Families (2026-12-08)

- **Contact is a to-do above today's Parent Contact screen, not a rebuilt screen.** The family message creator (plan `2026-12-08-family-message-creator.md`, PRs #758 to #760) adds its "Message a family" view inside Parent Contact, so Families → Contact draws Parent Contact unchanged and the creator appears there when #760 merges. The to-do is the classic Action Center's own open "Parent follow-up" items, built from the two lists the Contact screen already streams: one rule for what is owed.
- **Failure notices is a view of Parent Contact's tab**, on the top bar's class. With no class chosen it opens on a real class, not a test class.
- **Mount points for the creator** are in `familiesModel.js`: `FAMILY_MESSAGE_CREATOR_READY` (false until #760 merges) and `messageFamilyAction` (the source action #760's Parent Contact reads). The PR lists what to wire.
- **Per-district:** the creator keeps its own district settings on the server (`functions/shared/familyOutreachDistrict.mjs`, PR #759). When settings become per-district, that file and `districtWords.js` (section 13) should be one source.
- **Not built in this phase** (still to do): recording a contact still starts from Parent Contact's student dropdown unless a to-do row or a student page hands it the student; discipline family messages are counted on To review and handled on Conduct, not listed here.

### Phase 5, the student page (2026-12-08)

- **The page is today's student profile drawn wide, not a new screen.** In the new view every student name already opened the profile drawer; it now opens as a page (the same component with `page`), so Work & grades, Points & passes, supports and history are the parts teachers already know, and nothing about them is re-made. Closing it returns to the screen you were on, in place.
- **Added on top:** the student's TEAMS average (the read the class Outlook makes for a student's card), what is open about them (integrity reviews, family follow-ups owed), a "Family contacts and conduct" section read when opened (the Case Review's own callable and reading of it), and two buttons: Contact family and + Points.
- **Not built in this phase** (still to do): the plan's separate Attendance section (attendance marks show in the profile's history, not as their own list); Supports, Path and Account are still on the "full student record" screen, one button away; the page has no address of its own.

### The review of the whole stack (2026-12-08), and first-load sizes after it

An independent review of phases 1 to 5 found 5 things that reached the classic view (A to E) and 27 in the new view. Each is fixed on the branch it belongs to, with a test that fails without the fix; each pull request's description lists its own. What changed in how the new view is built:

- **The way back.** `?classic=1` turns the new view off and clears the saved choice, and every piece of the new view is drawn inside an error boundary that offers "Back to the classic view" (`app/teacher/NewViewBoundary.js`).
- **Where the new view's wiring lives.** The workspace (`TeacherWorkspace.jsx`, in every teacher's first load) draws three pieces: the navigation, the top bar, and `<NewViewScreens w={nv} />`. `nv` names what the new view's screens read, and is null with the switch off. Which screen is drawn, and what each is given, is `app/teacher/newViewScreens.jsx`, fetched with the switch. The new Home and To review are given the classic Home's own props (`classicHome.props`): the list is written once.
- **Hand-offs.** App's hand-offs into a tab that holds several views (`openGradebookFor`, `openGradeExport`) are called only through `handOffsInto` (`useNewTeacherView.js` HAND_OFF_VIEWS names the view each lands on). A change of view inside the open tab keeps the tab's scope (`keepsScope`).
- **"None" is a claim.** The support history and the Parent Contact log each say whether they were read, could not be read, and came back whole (`supportEventsStatus.js`, `parentContactsStatus.js`). A screen says "none" only from lists read whole; To review reads every integrity-review event of any age.
- **Late Passes.** The not-allowed list is decided by the server's own `evaluateLatePassEligibility`, fed facts read the way the server reads them, so it holds all six assignment-level refusals.
- **Reads kept for the visit.** A class's TEAMS sync state and make-up rules are asked once and shared (`platform/gradeTransfer/teamsVisitReads.js`); a write drops them.

Measured on a production build of each branch with `node scripts/check-first-load-budget.mjs` (bytes, gzip; the test's limit for a teacher is 828,676):

| Branch | Teacher's first load | Room left |
|---|---|---|
| main | 825,930 | 2,746 |
| #750 frame and Home | 827,563 | 1,113 |
| #754 Points & passes | 827,808 | 868 |
| #762 Grading | 828,284 | 392 |
| #763 TEAMS | 828,371 | 305 |
| #764 Families | 828,320 | 356 |
| #765 student page | 828,412 | 264 |

- **Every branch passes on its own**, so the pull requests can merge one at a time. The student's first load holds the same 192 files as on main on every branch.
- **A trap worth knowing:** a module fetched with the switch that imports a module of the first load (the routes, the screen scopes, the open-review list) can make the build split that module into a file of its own in every first load, students' included. Three such imports were removed; the tests name each.
- **Main itself is 5,446 bytes over the baseline** (of 8,192 allowed), from other work. The new view adds 2,482 at the top of the stack. Phase 6 has 264 bytes: its screens must be wired in `newViewScreens.jsx`, adding at most a few names to `nv`.

### The re-review with the switch on (2026-12-08), and first-load sizes after it

A second review found 16 things in the new view (nothing with the switch off). Each is fixed on the branch it came from, with a behaviour test run against the code before the fix; each pull request lists its own. What changed in how the new view is built, replacing three points of the list above:

- **What waits is read with its own queries** (`platform/teacher/nextView/waitingReads.js`), not counted from the live support history (the newest 750 events of every kind, about a week): the events that open or close an integrity review or a family follow-up, newest first, at most 1,000; the Parent Contact records with a follow-up date, at most 500; the records that complete one, at most 1,000. Home, To review and Families → Contact share it; the student page reads one student the same way. A read cut at its limit says "N+", never "none".
- **"None" needs the server's answer.** Every one of these reads is `getDocsFromServer`; a first snapshot from the device's cache is not an answer, and the questions panel's count is said only once the server has confirmed it. A read still out after 12 seconds says "Still loading…"; "could not be read" is said only of an error.
- **One rule per count.** A family follow-up is owed by the Action Center's rule (`waitingModel.js openFollowUps`) on Home, Families and the student page; a Retest or Recovery follow-up by To review's (`toReviewModel.js retestFollowUps`) on Home's card and To review; a class's TEAMS standing by the Sync tab's (`teamsSyncPanelModel.js teamsSyncStanding`) on Home's card and the Sync tab.
- **Make-up rules are not kept for the visit.** Points & passes asks the server each time its list is opened or refreshed.
- **New composite indexes** (`firestore.indexes.json`), to deploy (`firestore:indexes`) before the Hosting deploy that carries this code: `studentSupportEvents` (authorizedTeacherEmails, kind, createdAt desc); `parentContactLogs` (authorizedTeacherEmails, followUpDate desc), (authorizedTeacherEmails, recordType) and (authorizedTeacherEmails, studentId).

First loads after the fixes (same measure as above; the limit for a teacher is 828,676):

| Branch | Teacher's first load | Room left |
|---|---|---|
| #750 frame and Home | 827,486 | 1,190 |
| #754 Points & passes | 827,660 | 1,016 |
| #762 Grading | 828,499 | 177 |
| #763 TEAMS | 828,587 | 89 |
| #764 Families | 828,546 | 130 |
| #765 student page | 828,662 | 14 |
| #766 Setup (part 1) | 828,633 | 43 |

The student's first load holds the same 192 files as on main on every branch. Phase 6's remaining room is a few dozen bytes: anything more it adds must be fetched with the switch, or the room must be made first (the support store's "was it read" bookkeeping, `supportEventsStatus.js`, is in every teacher's first load and no longer read by any screen of the new view).
