# MathMaster teacher side: UX audit with real data (2026-12-07)

This is a read-only walkthrough of the live teacher workspace at https://mathmaster-aleks.web.app/teacher, signed in as the teacher with the real classes loaded. It was done on Monday 2026-12-07 between 14:05 and 14:35 local time. Period 8 started at 14:18, so both states were seen: "no class in session" and "class in session".

Nothing was saved, sent, synced, graded or changed. The only things used were sidebar links, tabs, the CLASS chooser, disclosures and panel toggles, the Find palette (opened and closed), "Show progress" (a read), and the Administration/Teacher View switch.

Screenshots (108) stay on the owner's machine only. They show real students and are not in this repository.

**Privacy:** this file has no student or teacher names, emails, IDs, individual grades, school or district names, or TEAMS section numbers. Only counts are given.

**How things were measured** (Chrome 154, CDP, viewport 1366×768 unless noted):
- **Screens** = `scrollHeight / 768`.
- **Words** = rendered text in the content column. Option text of an open `<select>` is included, so a 200-name dropdown inflates Parent Contacts.
- **Prose** = text blocks of 8 or more words with at least 5 lowercase words (paragraphs and helper text). Labels, tables and buttons are not counted.
- **Buttons** = visible `button`, `summary`, tab and role=button elements.
- **Disclosures** = `<details>` open/total and `aria-expanded` true/total.
- **Ready** = time from the sidebar click until the text stopped changing for 1.5 s with no "Loading…" showing. Cold loads are full page navigations with cached assets.
- **Class context:** most screens were measured with the CLASS bar on Period 8 (30 students, the class in session). Home was also measured on "All classes" before class.

---

## 1. Scale of the real data

| What | Count |
|---|---|
| Classes on the Classes grid | 11: 8 real periods plus 3 "AI QA" test classes |
| Students in real periods | 167 (per period: 17, 15, 22, 2, 28, 26, 27, 30) |
| Student records on Students (All classes) | 200: 167 real, 8 QA test accounts, 25 "Unassigned" |
| Home Live Class tiles, All classes, no class in session | 191 tiles, "191 need a look", 9 absent |
| Assignments (All classes) | 109 total, 11 "Current"; Library shows 104 |
| Assignments, Period 8 | 18 total, 3 current; the Grades chooser lists 24 assignments |
| Classes linked to TEAMS sync | 7; 4 cards say "Not linked to TEAMS"; 2 classes "need your decision" |
| TEAMS audit grid, one class (P1) | 37 TEAMS columns, 17 students, "41 differences in 15 columns" |
| TEAMS Routing, one class | 7.1 screens, about 7,800 words |
| TEAMS gradebook mirror, one class | 17.7 screens, about 13,200 words, two tables of 36–39 columns, 35 "Send this one now" buttons |
| Action Center open items | 152, of which 149 are grade-export bookkeeping (96 "Upload grade package", 53 "Prepare grade export"), dated Sep 53, Oct 32, Nov 54, Dec 12 |
| Secure Exams | 5 test cycles plus 3 archived; one cycle has 37 students assigned |
| Home support queues | Integrity Review 1, Productivity Review 8, Questions from students 4 |
| Parent Contacts history | "No contacts recorded yet" |
| Discipline today | 0 violations |
| Support profiles | 2 of 200 students show an active support |
| Mastery and Math Path status on Students | 200 of 200 "Establishing Baseline" / "Establishing baseline" |
| TEKS & Mastery, Period 8 | "0 Algebra I question records · 0% TEKS + DOK metadata coverage"; 32 "Insufficient" cells |
| Administration → Accounts & sign-in | 50.6 screens, about 26,000 words, 1,214 buttons, 207 inputs |

---

## 2. Navigation inventory

### Global header (every teacher screen, 142 px tall at 1366×768)
"Instructor Dashboard" title, then a 13-word subtitle on three lines ("Assignments, eight class periods, DOL schedules, inclusion supports, and evidence reports"), then:
- 🔍 Find… ⌘K: searches students, classes, assignments and standards only, not screens or features.
- Teacher View | Administration switch
- Log Out

The header is not sticky.

### Sidebar (in order; 212 px wide)

| # | Group | Label | Route | Visible at 768 without scrolling the sidebar? |
|---|---|---|---|---|
| – | – | « (collapse) | – | yes |
| 1 | TEACH | Home | /teacher | yes |
| 2 | TEACH | Assignments | /teacher/assignments | yes |
| 3 | TEACH | Library | /teacher/library | yes |
| 4 | CLASSES | Classes | /teacher/classes-workspace | yes |
| 5 | CLASSES | Students | /teacher/students | yes |
| 6 | CLASSES | Weekly Path | /teacher/weekly-path | yes |
| 7 | CLASSES | Curriculum Pacing | /teacher/pacing | yes, label cut off ("Curriculum Pac…") |
| 8 | STUDENT SUPPORT | Action Center (152) | /teacher/action-center | yes, but the count is cut off ("Action Center (…") |
| 9 | STUDENT SUPPORT | Attendance History | /teacher/attendance-history | yes, cut off |
| 10 | STUDENT SUPPORT | Parent Contacts | /teacher/parent-contacts | yes |
| 11 | STUDENT SUPPORT | Discipline Tracker | /teacher/discipline | yes |
| 12 | EVIDENCE | Grades | /teacher/grades | yes (last one) |
| 13 | EVIDENCE | Grade Export | /teacher/grade-transfer | **no** |
| 14 | EVIDENCE | TEKS & Mastery | /teacher/standards | no |
| 15 | EVIDENCE | Analytics | /teacher/analytics | no |
| 16 | EVIDENCE | Secure Exams | /teacher/exams | no |
| 17 | EXPLORE | Live Challenge | /teacher/live-challenge | no |
| 18 | EXPLORE | Math Tools Lab | /teacher/math-tools | no |
| 19 | EXPLORE | Path Simulator | /teacher/simulator | no |
| 20 | EXPLORE | Demo Experience | /teacher/demo | no |
| 21 | SETUP | Class & Bell Schedule | /teacher/classes | no, cut off |
| 22 | SETUP | Google Classroom | /teacher/classroom | no, cut off |
| 23 | SETUP | Student Access | /teacher/access | no |

- **Size:** 23 entries in 6 groups. The sidebar is 1,372 px tall inside a 768 px window and scrolls on its own. 11 of 23 entries, including the daily **Grade Export**, are hidden until the sidebar is scrolled.
- **Not sticky:** the sidebar is `position: static` and scrolls away with the page. On the 36-screen Home it disappears after the first screen.
- **Icons:** they are emoji only. On this Linux machine they render as empty boxes, because there is no emoji font. In collapsed mode the emoji is all that is shown.

### Administration surface (header switch; it has no sidebar)
Tabs and routes:
- Classes & rosters (/teacher/admin/classes)
- Accounts & sign-in (/teacher/admin/accounts)
- Path content coverage (/teacher/admin/coverage)
- Assignment AI health (/teacher/admin/ai)
- Pre-production reset (/teacher/admin/reset)

### Screens and panels reached from inside screens
| Panel | How you reach it | Clicks from Home |
|---|---|---|
| Class page | Classes → class card | 2 |
| Assignment hub (680 px drawer) | Assignments → title; also "Details" on a lesson. Route /teacher/assignments/assignments/<id> | 2 |
| Hub "More…" menu | Dates & classes, Print / answer key, Review / edit setup, Edit questions | 3 |
| Student page (in-page) | Students → Open. 7 tabs: Overview, Learning Profile, Progress, Assignments, My Math Path, Supports, Account | 2; each tab 3 |
| Gradebook student detail | Grades → (pick assignment) → Details | 2–3 |
| Live attendance panel | Home (class in session) → Attendance toggle | 2 |
| Class Points history panel | Home (class in session) → Class Points toggle | 2 |
| Home Live Class tabs | Room / Walkthrough · N / Attention · N | 2 |
| Failure notices | Parent Contacts → Failure notices tab | 2 |
| TEKS sub-tabs | Student Matrix, Demand & Complexity, CCMR Readiness, Item Analysis, TEKS Registry, TEKS Pathway | 2 |
| Path Simulator tabs | Student experience / Weekly Path / Question bench | 2 |
| Demo tabs | Overview / Students / Assignments / Student Paths | 2 |
| TEAMS sync class card | Grade Export → "Automatic TEAMS sync". The card holds 6 disclosures: Outlook, Audit grid, Routing, TEAMS gradebook, Match lessons, Remove lessons | 2; each panel 3 |
| Grade Export disclosures | "Check or correct district student IDs"; per-lesson "Held back, excused or needing review (n)" | 2 |

### Navigation map (outbound links found on each screen)
- **Home:** lesson "Details" → hub. "Live Teaching / Teach This Lesson" starts a live lesson. Per-tile actions (Watch Practice, Adjust Path, Small-group candidate, Parent follow-up, + Points) act in place. No links to Grades, Grade Export or Attendance History.
- **Assignments:** title → hub. Hub → Grades, Live view (= Home), Export grades (= Grade Export), View as student, More….
- **Library:** "View 104 in Assignments →" goes to Assignments; there is also "Repair Center".
- **Classes → class page:** Live view (Home), Export grades (Grade Export filtered to the class), View Full Gradebook → (Grades), assignment titles → hub, 30 × "View Grades" (Grades), lesson Details → hub.
- **Students → student page:** "Support evidence report" only. There are no links to the student's grades, TEAMS average, attendance, parent contacts, discipline, Class Points or Late Passes.
- **Grades:** Assignment details (hub), Live view (Home), Export grades (Grade Export), Details (in-page student detail), Check delivered rigor.
- **Grade Export:** "Open grades" per lesson (Grades). Inside TEAMS: Outlook → "View as student".
- **Action Center:**
  - 149 × "Open Grade Transfer" (Grade Export)
  - "Open retest workflow"
  - "Open Discipline Tracker"
  - "Open AttendanceResolve check-in"
- **No outbound links at all:** Weekly Path, Curriculum Pacing (its "Open now" buttons are skill overrides), Attendance History, Parent Contacts, Discipline Tracker, TEKS & Mastery, Analytics, Secure Exams, Live Challenge, Path Simulator, Demo, Class & Bell Schedule, Google Classroom, Student Access. That is 14 of 23 sidebar screens with dead ends.

---

## 3. Per-screen measurements (1366×768)

Column key: **Scr** = screens tall. **Words (prose)** = all words, with prose words in brackets. **Btn / inputs** = buttons / form inputs. **Discl.** = disclosures open/total. **Ready** = in-app (cold). **Next move** = what a teacher most likely wants next, and whether it is linked.

| Screen | Route | Clicks | Scr | Words (prose) | Btn / inputs | Discl. | Ready in-app (cold) | Next move → linked? |
|---|---|---|---|---|---|---|---|---|
| Home, All classes, no class in session | /teacher | 0 | **36.5** | **8,686 (3,782)** | **1,177** / 8 | 0/6 | – (cold **13.3 s**) | Today's class → chip on page; Grades → sidebar only |
| Home, class in session (Period 8) | /teacher | 0 | 8.9–10.9 | 1,905–2,034 (794–907) | 244–260 / 3 | 0/5 | 0.6 s | Attendance → toggle on page; who is stuck → Attention tab; integrity → 8 screens down |
| Assignments (Period 8) | /teacher/assignments | 1 | 1.6 (All classes 3.6) | 233 (171) | 14 / 5 | 0/4 | 0.05–0.6 s (5.4 s) | Open lesson → hub (yes) |
| Assignment hub drawer | …/assignments/<id> | 2 | 1.6 inside the drawer | 350 (92) | 24 / 1 | 0/1 | instant; progress loads on click | Grades / Export / Live (yes) |
| Library | /teacher/library | 1 | 18.2 | 2,891 (39) | 150 / 3 | – | 0.3 s | Assign → via Assignments link |
| Classes grid | /teacher/classes-workspace | 1 | 1.1 | 154 (11) | 16 / 0 | – | 0.3 s (4.6 s) | Class page (yes) |
| Class page (Period 8) | same route | 2 | 7.0 | 940 (319) | 66 / 5 | 1/6 | 4.4 s | Gradebook, Export, Live (yes) |
| Students (Period 8) | /teacher/students | 1 | 3.6 (All classes 21.7) | 515 (22) | 65 / 2 | – | 0.5 s (5.1 s) | Student page (yes) |
| Student page, 7 tabs | same route | 2–3 | 1.1–2.7 per tab | 151–391 per tab | 14–76 | – | ≤0.3 s; My Math Path 3.0 s | Grades, contacts, TEAMS card (no) |
| Weekly Path | /teacher/weekly-path | 1 | 3.1 | 536 (109) | 39 / 4 | – | **2.2–8.5 s** | Student → drawer; Grades weekly grade (no) |
| Curriculum Pacing | /teacher/pacing | 1 | 2.0 | 1,297 (**787**) | 202 / 4 | – | 0.4 s | – (no links) |
| Action Center | /teacher/action-center | 1 | **17.9** | 3,157 (25) | 155 / 3 | – | **3.5–7.4 s** (9.2 s ready, 12.1 s settled) | Grade Export (old name "Grade Transfer") |
| Attendance History | /teacher/attendance-history | 1 | 1.1 (QA class) / 4.0 (30 students) | 460 (36) | 154 / 32 | – | 1.1 s (6.2 s) | Today's live attendance (no) |
| Parent Contacts | /teacher/parent-contacts | 1 | 1.3 | 910* (20) | 9 / 7 | – | 1.9 s | Student page (no) |
| ↳ Failure notices tab | same route | 2 | 1.1 | 144 (49) | 8 / 1 | – | 5.1 s, plus a 403 | TEAMS Outlook (no) |
| Discipline Tracker | /teacher/discipline | 1 | 3.6 | 576 (69) | 140 / 4 | 0/2 | 0.6–0.8 s | Parent contact (no) |
| Grades (Period 8, 1 assignment) | /teacher/grades | 1 | 5.5–5.9 | 1,006–1,060 (123–143) | 72–77 / 1 | 0/3 | 0.5 s (5.1 s) | Export / TEAMS (Export yes; TEAMS no) |
| ↳ student Details | same route | 2–3 | 4.8 | 965 (141) | 49 / 6 | 0/3 | 0.6 s | Integrity, Recovery, DOL attempt (in place) |
| Grade Export (Period 8) | /teacher/grade-transfer | 1 | 2.9 (All classes 12.5 at 1080) | 642 (280) | 57 / 12 | 0/9 | **13–28 s** to a populated list (cold 9.9 s) | TEAMS sync → collapsed below |
| ↳ Automatic TEAMS sync expanded | same route | 2 | +6,117 px (8 screens) for 7 class cards | 969 (568); longest paragraph **137 words** | 72 / 13 | 1/15 | – | 6 sub-panels (3 clicks each) |
| ↳ Outlook | same route | 3 | 2.2 | 375 | 11 | – | **~24 s** | View as student |
| ↳ Audit grid | same route | 3 | 1.0, nested scroll in 2 axes | 1,631 | 631 (cells) | – | ~8.8 s | – |
| ↳ Routing | same route | 3 | 7.1 | 7,835 | 2 | – | ~3.0 s | – |
| ↳ TEAMS gradebook | same route | 3 | 17.7 | 13,217 | 57 | – | ~4.1 s | – |
| TEKS & Mastery | /teacher/standards | 1 | 3.8; sub-tabs 1.1–8.0 | 440 (53); Registry 1,417 (700) | 50 / 2 | – | <0.5 s | – (no links) |
| Analytics | /teacher/analytics | 1 | 6.7 | 995 (**794**) | 35 / 0 | – | <0.4 s | – |
| Secure Exams | /teacher/exams | 1 | **17.8** | 3,228 (363) | 196 / 44 | 1/44 expanded | 1.3 s | – |
| Live Challenge | /teacher/live-challenge | 1 | 2.8 | 830 (192) | 9 / 22 | 0/1 | <0.8 s | – |
| Math Tools Lab | /teacher/math-tools | 1 | 2.4 | 405 (221) | 44 / 0 | – | 0.5 s | **opens as a full-window overlay that covers the sidebar** |
| Path Simulator | /teacher/simulator | 1 | 1.4 | 787 (71) | 12 / 5 | – | 0.3 s | – |
| Demo Experience | /teacher/demo | 1 | 1.1 | 99 (23) | 14 / 0 | – | 0.5 s | – |
| Class & Bell Schedule | /teacher/classes | 1 | 2.5 | 325 (82) | 11 / 40 | 0/1 | 0.3 s | – |
| Google Classroom | /teacher/classroom | 1 | 1.1 | 99 (64) | 7 / 0 | – | 0.3 s | – ("Not connected · ACTION NEEDED") |
| Student Access | /teacher/access | 1 | **35.5** | 5,614 (414) | 618 / 1 | 0/400 collapsed | 0.8–5.0 s | – |
| Admin · Classes & rosters | /teacher/admin/classes | 2 | 9.5 | 2,710 (834) | 98 / 32 | 0/2 | 6.7 s | – |
| Admin · Accounts & sign-in | /teacher/admin/accounts | 2 | **50.6** | **26,079** (455) | 1,214 / 207 | – | 4.7 s | – |
| Admin · Path content coverage | /teacher/admin/coverage | 2 | 11.8 | 2,314 (553) | 77 / 3 | 0/3 | 4.7 s | – |
| Admin · Assignment AI health | /teacher/admin/ai | 2 | 1.1 | 92 (55) | 10 | – | 0.3 s | – |
| Admin · Pre-production reset | /teacher/admin/reset | 2 | 1.7 | 194 (92) | 12 / 4 | – | – | – (destructive tool, still present) |
| Find palette | dialog | 1 | 620×113 px | 1 helper line | 0 | – | instant | Students, classes, assignments, standards only |

\* Parent Contacts' 910 words are mostly the option text of a 200-name student dropdown. About 150 words are visible.

### Notes per screen

**Home, no class in session (All classes)**
- It renders a "Live Class" section with **191 student tiles**.
- Each tile is about 420–460 px tall and carries the same items:
  - a red border and "Not started"
  - an "Establishing Baseline" badge
  - a 19-word "Has not started… Check the device and the sign-in…" coaching block
  - a "Use this move" button
  - 4–5 action buttons
- The header line reads "0 of 191 present students working · 9 absent · **191 need a look**".
- "Questions from students (4)" is a collapsed row near the top.
- A 48-word "Live classroom ready" explanation box says Home is lightweight and to use other screens for history.

**Home, class in session (Period 8)**
- **Lesson control block:** Warm-Up open/close with a timer, Classwork, Practice, DOL "Open today / Change day / +1 attempt", "Still open this week (2)", "Earlier lessons (15)".
- **Live Class:** Room / Walkthrough · 30 / Attention · 30, a "Live Teaching" lesson chooser, and toolbar toggles (Large room tiles, Attendance, Class Points).
- **Tiles:** 30 tiles of about 460 px each, 3 across, about 6 screens. The same 19-word advice repeats on all 30 tiles (570 repeated words, 28% of the page). At the bell the header says "**30 need a look**" with 0 of 30 working.
- **"Questions from students (4)"** now reads "shown here when no class is in session and the room tiles are off". During class the teacher cannot see them unless the tiles are turned off.
- **Bottom section (starts at about 6,000 px, roughly 8 screens down): "Student Support & Intervention"**
  - three empty-state cards: Watch Practice, Suggested Small Groups, Parent Follow-Up
  - **Integrity Review** (1 item) and **Productivity Review** (8 items, mostly sessions on a Thanksgiving packet from 2 weeks earlier). Each is squeezed into a 264 px column 1,681 px tall, while the third column is empty.
  - "Add teacher note / intervention" and "Recent support history" disclosures.

**Assignments**
- Each card is 160–190 px for 3 cards per screen.
- Internal badges appear on every card: "Content V1", "SECTION VERSIONS", "ONTIME", "PRACTICE".
- The same tail, "progress, grades and live activity in its details", repeats on every card.
- "Create and Assign" is collapsed (good). "Select all 109 (including folded groups)" is shown.

**Assignment hub (drawer)**
- 680 px wide over a dimmed page, with its own scroll area (body 597 px of 1,500).
- Sections:
  - **Right now in <class>:** the same Warm-Up, Classwork, Practice and DOL controls as Home and the class page
  - **Students · live now:** 4 stat tiles
  - **Progress & grades:** hidden behind "Show progress for <class>"
  - **Supports & evidence:** support chips, "Show support evidence"
  - **Warm-Up & DOL Recovery:** readiness lists and "Show who can recover"
- Late Pass per-assignment settings live only in assignment review (from earlier notes), not here.

**Library**
- Opens with a **"Library Repair Center"** panel (a select plus a "Repair Center" button) above the list.
- 104 lessons in 111–163 px rows, 18 screens.
- A folders column with "…" icon buttons.
- Filter chips duplicate the Assignments filters: Today, Upcoming, Active, Late Window, Scheduled, Closed, DOL Today, Archived.

**Classes grid / class page**
- **Grid:** 11 cards. The QA test classes come first. The helper reads "Showing the class across all classes".
- **Class page, top to bottom:**
  - "Live class mode" explanation
  - 5 stat tiles
  - today's schedule
  - today's lessons, the same as Home
  - assignments
  - roster: 30 full-width rows with "NOT ACTIVE" and "View Grades"
  - then, about 5 screens down: Class reward requests, 🎁 Class rewards with a 499 px "Suggestions" list open by default, Practice Passes, ⏰ Late Passes settings
- **Bug:** after choosing Period 8 in the CLASS bar, the class page still showed the previously opened test class (title, "Period 1", 4 students), while the CLASS bar said "Period 8 · 30 students" and the rewards sections below said Period 8. Two different classes were on one screen (screenshot `class-page-p8-1366-top.jpg`).

**Students**
- A table with Student, Class, Mastery, Supports, Math Path and Open.
- 30 rows for Period 8; 200 rows and 21.7 screens for All classes.
- All 200 read "Establishing Baseline".
- The student page opens in place, with 7 tabs.
- The **My Math Path tab** renders the student's own dashboard and fires student-only calls that fail with **403**:
  - `getMyMathPathSkillProgress`
  - `resolveWeeklyPathGoalSnapshot`
  - console "Could not freeze Weekly Path goal", which is an attempted write that was refused

**Weekly Path**
- A goal form for one class: sessions per week, due day, who selects, CCMR, intervention mode. Each control has 1–3 lines of helper text.
- Then a "This week" progress table.
- The separate "Weekly learning path grade" lives in Grades, as a collapsed row.

**Curriculum Pacing**
- Has the CLASS bar **and** its own "Class (set above)" select.
- Two green status banners.
- 49 skills × 4 buttons (Open now / Recommend / Make priority / Hide) in a **nested 420 px scroll box**.
- A "what a student would be offered" preview.
- 787 of 1,297 words are prose.

**Action Center**
- Older visual style: a centered table and unstyled selects.
- 152 open rows, 149 of them "Upload grade package / Prepare grade export" from September onward, each with "Open Grade Transfer".
- The few real items (retest follow-up, return-and-extension check-in, principal report) are mixed in.
- One button exposes an internal name: "Open **AttendanceResolve** check-in".
- Uses its own class select (not the CLASS bar).

**Attendance History**
- Own class select. It defaults to a QA test class.
- A date picker, then one row per student with Reason plus **Present / Late / Excused / Unexcused** and "Show history".
- The live attendance panel on Home uses **Present / Late / Absent**, a different vocabulary.

**Parent Contacts**
- Two tabs: Contacts and Failure notices.
- **Contacts:**
  - A yellow "Return-from-absence follow-up" banner.
  - A centered "Record contact" form with Student (200-name dropdown), date, method, reason and notes.
  - "History by student: No contacts recorded yet."
  - An "Export all contact history (CSV)" button.
- **Failure notices:**
  - Own class select, defaulting to a QA class, which shows "Only the class's teacher of record can send…".
  - A 403 in the console.
  - Takes 5 s to settle.

**Discipline Tracker**
- Its own class chips (11).
- A day picker, student search, and "0 violations · 0 sent · 0 waiting · Send now".
- Then a roster with Tardy / Dress Code / ID Violation / Device Collected per student.

**Grades**
- "Gradebook and Evidence" shows **one assignment at a time**: a dropdown of 24 for Period 8, plus Assignment details / Live view / Export grades.
- Then 5 stat tiles, a "RIGOR UNKNOWN" strip with "Check delivered rigor", and a 7-column table.
- Table rows are 112 px each, so 30 students = about 4.4 screens. The "Warm-Up" header wraps.
- Then "Worked examples, by skill", which is always visible, with the empty state "No worked example was opened".
- "Weekly learning path grade" and "Marking periods" are collapsed.
- **Student Details** opens in place and shows the **"Academic integrity consequence" form already expanded**: scope, incident pre-filled with "Prohibited cellphone use", role, confirm, note, "Apply 0%…", "Restore". After it come "Grant +1 DOL attempt" and the question cards, which are labelled with internal types such as "stepAlgebra" and "multiAnswer".

**Grade Export**
- The intro describes the legacy flow: "Final grades as Frontline TEAMS files: one folder per lesson with separate two-column CSVs…".
- Then class chips (11), a marking-period select, search, and status chips (All / To export / Needs fixing / Exported / Not ready yet).
- Disclosures: "Check or correct district student IDs" and "**Automatic TEAMS sync**". The automatic sync is the daily workflow, and it is collapsed.
- Then the per-lesson CSV list with Export / Open grades / "Held back, excused or needing review (n)".
- **Two truths:** lessons in this list read **"Not exported"** in a class whose TEAMS card says **"TEAMS matches MathMaster"**.
- **Three freshness readings on one screen:** "Last sync 48 min ago", "last checked 16 min ago", and in Outlook "TEAMS was last read 6 hours ago".
- **Inside a TEAMS class card:** a dense paragraph (up to 137 words), a TEAMS sections field, "Save sections" and "Send now", then **six disclosures styled as large link-headings**:
  - Outlook
  - Audit grid
  - Routing
  - TEAMS gradebook
  - Match lessons (32 matched)
  - Remove lessons
- **The panels themselves:**
  - **Outlook:** a 10-column table in 749 px. "Semester & year" wraps to about 8 lines, so each student row is about 225 px.
  - **Audit grid:** 37 columns, about 3,900 px wide inside a 732 px box. About 5.5 columns are visible, with scrolling in two directions inside a page that also scrolls.
  - **TEAMS gradebook:** two tables of 36–39 columns, about 3,566 px inside a 747 px box.

**TEKS & Mastery**
- Has the CLASS bar **and** its own "All classes" select.
- 4 gray export buttons (Export TEKS CSV, Export Matrix, Export Items, Full JSON) come before any data.
- A course registry chooser for Grade 6–8 and Algebra I/II, then 6 sub-tabs.
- For a 30-student class: "0 Algebra I question records", every cell "Insufficient".

**Analytics**
- 5 stat cards (SAT/ACT/TSIA2 "—", "n=0 evidence-qualified").
- A strand table that is all "Not enough evidence".
- 794 of 995 words are prose.

**Secure Exams**
- Three names for one thing: sidebar "Secure Exams", page title "My Course Tests", cards "Test Cycle ·".
- The first cycle is expanded by default, with a 37-row roster table. The page is 17.8 screens.
- The primary blue button is "Open secure Test sessions for all assigned classes".
- Before the full roster data loads, the same card shows "**Who is assigned · 0**" and "No students are assigned this Test Cycle yet". That empty state is wrong.

**Live Challenge**
- A big "Create a challenge" form with 22 inputs. It includes a "Run as a Warm-Up" option, which overlaps with the Warm-Up controls.
- Own class select, which defaults to a QA class.

**Math Tools Lab**
- At 1366×768 the lab opens the "Transformations Lab" in a **fixed full-window overlay** (`position: fixed`, 1366×768). It covers the sidebar and header. The only exit is "Close full screen ✕".

**Path Simulator / Demo Experience**
- **Path Simulator:** a purple "Teacher Simulation — no student data is affected" banner, with simulated-student tools.
- **Demo Experience:** a "DEMO MODE" banner, a synthetic demo account with 4 demo classes, and a "Reset Demo Classroom" button.
- Neither touches real students, yet both sit in the main sidebar.

**Class & Bell Schedule**
- A course & rigor table per period (select ×2 per row) with "Save Course Settings".
- Then the bell schedule. 40 inputs in all.

**Google Classroom**
- "Google Classroom Manager". Step "1. Classroom connection: Not connected · ACTION NEEDED", then "8. Grade passback monitor: No grade-sync events yet".
- Steps 2–7 do not render.
- The footer prints the signed-in teacher's email.

**Student Access**
- 4 paragraphs of intro (about 110 words), "Class join codes" for all 11 classes with "Generate new code" each, then the student list: 400 collapsed rows.
- 35.5 screens and 618 buttons.
- It is the same component as Administration → Accounts & sign-in, which is 50.6 screens.

**Administration**
- No sidebar. It has a "Failures, last # days" panel and "Crash reporting: Off".
- "Accounts & sign-in" is 26k words.
- The **Pre-production reset** tab ("What will be permanently deleted", "Confirm permanent reset") is still present and reachable with real students live.

---

## 4. Cross-screen overlaps and merge candidates

| Same thing | Where it appears | Merge idea |
|---|---|---|
| **Lesson controls** (Warm-Up / Classwork / Practice / DOL open, close, change day, +1 attempt; Still open this week; Earlier lessons) | Home (class in session), Class page "Today's lessons", Assignment hub "Right now in…" | One "Today's lesson" strip. Show it on the class page and Home; the hub links to it. |
| **"Live" monitoring** | Home Live Class (Room / Walkthrough / Attention); "Live view" buttons on the Class page, Grades and hub all go to Home; hub "Students · live now" tiles; "Live class mode" box on the class page; "Live classroom ready" box on Home; Live Teaching chooser | One live class view per period. Drop the explanation boxes. |
| **Class identity / chooser** | Global CLASS bar (9 screens). Own selects or chips on Attendance History, Parent Contacts → Failure notices, Discipline, Grade Export, Action Center, Live Challenge, Secure Exams. Both a bar and a select on Pacing and TEKS. Period chips on Home. | One class context that every screen honors. Test classes go last or hidden. |
| **Student information** | Students page (7 tabs); Grades → Details; Home tiles; Attendance History rows; Parent Contacts history; Discipline rows; Class Points history (Home toggle); TEAMS Outlook "student's own TEAMS card" (Grade Export, 3 clicks); Weekly Path table; Support evidence report; Integrity/Productivity review cards | One student page that links or embeds grades + TEAMS average, attendance, contacts, discipline, points/passes, supports, integrity. |
| **Grades / export / TEAMS** | Grades (MathMaster view, one assignment); Grade Export CSV list ("Not exported"); TEAMS sync cards (sync state); TEAMS gradebook mirror (every grade); Audit grid (differences); Routing; Outlook (projections); Action Center (149 export chores); hub "Export grades"; class page "Export grades" | "Grades & TEAMS" as one area: a class grid, per-cell TEAMS status, differences flagged in place, and sync state in one line. Retire CSV bookkeeping from the default view and from Action Center. |
| **Attendance** | Home Live Class → Attendance (Present/Late/Absent); Attendance History (Present/Late/Excused/Unexcused); "9 absent" in the Home header; Parent Contacts "Return-from-absence follow-up" banner; Action Center "Return and extension check-in" ("AttendanceResolve") | One attendance surface: today plus history plus follow-ups, with one vocabulary. |
| **Family contact** | Parent Contacts (record + history); Failure notices tab; "Parent follow-up" button on every Home tile; "Parent Follow-Up" card in Home support; Action Center "Parent follow-up" and "Family message" types; Discipline "family message" drafts | One family queue, reachable from the student page. |
| **Rewards / passes** | Home tiles "+ Points" and the Class Points history toggle; Class page bottom (reward requests, reward catalog, Practice Pass limit, Late Pass settings); Grades "Late Passes this marking period" line; per-assignment Late Pass switch in assignment review; Live Challenge reward settings | One "Points & passes" panel per class; per-student balances on the student page. |
| **Assignment lists** | Assignments (109; current, folded groups, filters); Library (104; folders, the same filter chips); class page assignment list; student page Assignments tab; Grades dropdown (24); Grade Export lesson list | Library = Assignments with a folder view. Reconcile the 104 vs 109 counts. |
| **Integrity** | Home bottom "Integrity Review" (Log for review / Dismiss); Grades → student Details "Academic integrity consequence" form; "Productivity Review" (off-task) | One integrity queue whose item opens the consequence form for that student and assignment. |
| **Evidence / mastery** | Students "Mastery" column; TEKS & Mastery (6 sub-tabs); Analytics; Home tile baseline badge; student Learning Profile / Progress tabs | All show "Establishing Baseline / Insufficient / Not enough evidence" today. Merge into one "Mastery" area, or hide until there is data. |
| **Accounts / IDs** | Student Access (join codes, accounts, "Edit district ID"); Administration → Accounts & sign-in (same component); Grade Export → "Check or correct district student IDs" | One Accounts screen. Keep the district-ID fix where the export problem shows. |
| **Settings** | Class & Bell Schedule (course, rigor, bells); Weekly Path (goal settings); Curriculum Pacing (overrides); Grades → Marking periods; Class page → Practice/Late Pass settings; Grade Export → TEAMS sections; Student Access → join codes; Administration → Classes & rosters | A per-class Settings page with sections. |
| **Names for the same thing** | Grade Export = /grade-transfer = "Open Grade Transfer" = "Export grades". Secure Exams = "My Course Tests" = "Test Cycle". Classes (/classes-workspace) vs Class & Bell Schedule (/classes) vs Admin "Classes & rosters" (/admin/classes). Weekly Path vs My Math Path vs Path Simulator vs "Weekly learning path grade" vs "Adjust Path". "Details" means three different things. Action Center vs Home "Attention · N" vs "need a look". | One name per concept, matched in label, title and URL. |

### Looks abandoned, empty or occasional (but in the main sidebar)
- **Google Classroom:** not connected, "ACTION NEEDED", "No grade-sync events yet". TEAMS is the real channel now.
- **Demo Experience, Path Simulator, Math Tools Lab, Live Challenge:** grouped as "Explore", 4 of 23 entries. Math Tools Lab hijacks the window as an overlay.
- **TEKS & Mastery, Analytics:** no evidence for real classes.
- **Parent Contacts history:** 0 contacts recorded.
- **Action Center:** 98% stale export chores.
- **Admin → Pre-production reset:** still present after go-live.
- **Library Repair Center:** a maintenance tool placed first on the Library.

---

## 5. Navigation gaps (A → B)

| From | To | Today |
|---|---|---|
| Home (any scroll position) | any other screen | Scroll back to the top first: the sidebar and header are not sticky. Home is 9–36 screens. |
| Home | Grade Export | 1 click, but only after scrolling the sidebar: Grade Export is below its fold at 768. |
| Home live attendance panel | Attendance History (correct a past day) | Sidebar, 1 click. Then change the class select, which defaults to a test class: 3 interactions. No link. |
| Home Integrity Review item (about 8 screens down) | Applying the consequence | Sidebar Grades (1) → pick the assignment in a dropdown of 24 (2) → "Details" on the student row (3) → scroll to the form. No link. |
| Student page | That student's grades | Sidebar Grades (1) + pick assignment (2) + find row; repeat per assignment. No cross-assignment view in MathMaster. |
| Student page | That student's TEAMS average / card | Sidebar Grade Export (1, below the sidebar fold) → expand "Automatic TEAMS sync" (2) → find the class card → expand Outlook (3) → wait about 24 s → find the row. |
| Student page | Parent contact history / record a contact | Sidebar Parent Contacts (1) → pick from a 200-name dropdown (2). No link. |
| Student page | Attendance, discipline, Class Points, Late Passes | Each is its own screen: 1 + class pick + find student. No link. |
| Grades (class X) | TEAMS audit grid for class X | Export grades (1) → expand Automatic TEAMS sync (2) → find class X card → Audit grid (3), about 9 s load. |
| Grade Export TEAMS Outlook ("can reach 70") | Failure notices for those students | Sidebar Parent Contacts (1) → Failure notices tab (2) → class select (3). No link. |
| Action Center row | The specific item | 149 rows open "Grade Transfer" generically, not the lesson. |
| Classes → class page | Late Pass / Practice Pass settings for that class | Same page, but about 5 screens down below the roster. |
| Any screen | A feature by name (e.g. "Late Pass", "audit grid") | Find ⌘K searches only students, classes, assignments and standards. |
| Weekly Path, Pacing, Attendance History, Parent Contacts, Discipline, TEKS, Analytics, Secure Exams, Live Challenge, Simulator, Demo, Class & Bell, Google Classroom, Student Access | anything related | No outbound links (dead ends). |
| Phone (390 px) | any screen | The sidebar becomes a horizontal strip showing about 2.5 of 23 items, with no group labels. Swipe to find the entry. |

---

## 6. Default-visible content that could start hidden

| Screen | Shown by default | Size |
|---|---|---|
| Every screen | Header title + 13-word subtitle on 3 lines (142 px); CLASS bar with a helper sentence (75 px) | 217 px = 28% of a 768 screen before content |
| Home, no class | 191 tiles, each with the coaching block and 4–5 buttons; "Live classroom ready" box (48 words) | 36.5 screens, 3,782 prose words |
| Home, in class | Same 19-word advice on all 30 tiles; 3 empty support cards; Productivity Review list of old sessions | 570 repeated words; bottom section about 2,000 px |
| Class page | "Live class mode" explanation; reward "Suggestions you can add in one click" list (open, 499 px); Practice/Late Pass settings | 319 prose words |
| Library | Repair Center panel | 167 px at the top |
| Grades | "Worked examples, by skill" empty-state card; "RIGOR UNKNOWN" strip; integrity consequence form expanded in every student Details | about 350 px plus a 300 px form |
| Grade Export | CSV explanation intro; TEAMS card paragraphs (up to 137 words); 6 sub-panel links styled as large headings | 280–568 prose words |
| Curriculum Pacing | 2 status banners, 3 explanation paragraphs, 49 skill rows × 4 buttons | 787 prose words, 202 buttons |
| Weekly Path | 1–3 lines of helper text under every control | 109 prose words |
| Analytics | Explanations under every card; strand table of "Not enough evidence" | 794 of 995 words are prose |
| TEKS & Mastery | 4 export buttons and the course-registry chooser before the data | – |
| Secure Exams | First Test Cycle expanded with its 37-row roster | 17.8 screens |
| Student Access | 4 intro paragraphs, join codes for 11 classes, then 400 rows | 35.5 screens |
| Live Challenge | 2 intro paragraphs plus helper text under options | 192 prose words |
| Admin → Accounts | Full student + teacher account lists and audit log | 50.6 screens |

The things already hidden by default work well and could be a model: "Create and Assign", "Questions from students", "Earlier lessons", the hub's "Show progress", and the TEAMS sub-panels.

---

## 7. Performance, errors and layout

### Timing (cached assets; machine about 1 GB free)

| Measure | Result |
|---|---|
| Cold load /teacher until the Live Class is drawn | **13.3 s** (DOMContentLoaded 3.0 s) |
| Cold load of other screens until the shell is drawn | 4.4–6.2 s |
| Cold load, Grade Export ready | 9.9 s |
| Cold load, Action Center | 9.2 s ready, 12.1 s settled |
| Scripts per load | about 228 JS files, about 0.68 MB encoded |

In-app tab switches are mostly under 0.6 s. The slow ones:

| Screen or panel | Time |
|---|---|
| Grade Export until the lesson list is populated | **13.2 s** on a repeat visit, about **28 s** on the first visit of the session ("Loading your classes' grades…") |
| Weekly Path | 2.2–8.5 s |
| Action Center | 3.5–7.4 s |
| Class page | 4.4 s |
| Failure notices | 5.1 s |
| Admin Accounts / Coverage | 4.7 s each |
| Student page My Math Path tab | 3.0 s |
| TEAMS panels, first open | Outlook about **24 s**, Audit grid about 8.8 s, TEAMS gradebook about 4.1 s, Routing about 3.0 s |

### Memory

| Measure | Result |
|---|---|
| Live JS heap after a forced GC | Home 129 MB, Grade Export 284 MB, **Action Center 363 MB**, Classes 119 MB, Student Access 84 MB |
| Heap between collections | Repeatedly reads **0.8–1.2 GB**, a sign of heavy allocation churn; a risk on a 4 GB Chromebook |

### DOM size

| Screen | Elements | Buttons |
|---|---|---|
| Home, no class, All classes | 4,122 | 1,177 |
| Admin Accounts | – | 1,214 |
| Student Access | about 2,900 | – |

### Console
- Firestore `Listen/channel` **404** plus "WebChannelConnection RPC 'Listen' stream … transport errored". Seen once; the app recovered.
- **403** from `getMyMathPathSkillProgress` and `resolveWeeklyPathGoalSnapshot` when a teacher opens a student's My Math Path tab, plus the console error "Could not freeze Weekly Path goal" (an attempted write by the page, refused).
- **403** on Parent Contacts → Failure notices for the default test class.
- No uncaught exceptions on tab switches. Cold loads logged 0 errors.

### Layout at 1366×768
- `#root` is fixed at 1126 px, so the content column is 812–872 px. 120 px is unused on each side.
- Header plus CLASS bar use 28–33% of the first screen.
- The sidebar is 1,372 px in a 768 px window, and 11 of 23 entries are below its fold.
- 5 sidebar labels are cut off: "Curriculum Pac…", "Attendance His…", "Action Center (…" (which hides the count), "Class & Bell Sch…", "Google Classr…".
- Tables are cramped or overflow:
  - Grades: header wraps, 112 px rows
  - TEAMS Outlook: 225 px rows
  - Audit grid: 37 columns in 732 px with a two-axis nested scroll
  - TEAMS gradebook: 3,566 px in 747 px
  - Home's integrity and productivity lists: in 264 px columns
- Nested scroll areas: the sidebar itself, the Pacing skill list (420 px box), TEKS Student Matrix and Pathway, the hub drawer body, the Audit grid, the TEAMS gradebook tables.
- The Math Tools Lab covers the whole window.
- Emoji are used as icons and in headings ("🎁 Class rewards", "⏰ Late Passes", ☎️). They render as empty boxes on machines without an emoji font.

### Layout at 1920×1080
- The same 872 px column sits at x = 622. About 54% of the width is unused.
- Grade Export (All classes) is 12.5 screens even at 1080 tall.
- The sidebar becomes as tall as the page (13,495 px on Grade Export) but still scrolls away with it.

### Layout at 390×844 (phone)
- The sidebar becomes a 59 px horizontal strip showing about 2.5 of 23 entries, with no group labels.
- The header block, with title, subtitle and three buttons stacked, takes 345 px of 844 before any content.
- Screen lengths: Home 20.2 screens, Grade Export 30.6, Students 18.5. Students' table runs off the right edge (804 elements past the viewport).
- 221 tap targets under 32 px on Home.

---

## 8. The 20 most important findings, ranked by daily cost to the teacher

1. **Home is a wall, not a cockpit.**
   - Outside class it renders 191 identical red "Not started" tiles: 36.5 screens, 8,686 words, 1,177 buttons, "191 need a look".
   - In class it is 9–11 screens. The same 19-word advice repeats on all 30 tiles (28% of the words), and at the bell it reports "30 need a look".
   - Student questions are hidden while tiles are on. Integrity and productivity reviews sit about 8 screens down in 264 px columns.

2. **Grade Export leads with the legacy CSV flow and hides the daily TEAMS sync.**
   - "Automatic TEAMS sync" is a collapsed section below the CSV intro.
   - The CSV list shows "Not exported" for classes whose TEAMS card says "TEAMS matches MathMaster".
   - One screen gives three freshness numbers (48 min, 16 min, 6 h).
   - The lesson list takes 13–28 s to appear.

3. **Action Center is drowned by stale export chores.** 152 open items; 149 (98%) are "Upload grade package / Prepare grade export" going back to September, all linking to "Open Grade Transfer". The three real follow-ups (retest, return check-in, principal report) are buried. The sidebar label cuts off its own count.

4. **The navigation frame costs space and clicks on every screen.**
   - 23 sidebar entries in 6 groups, 11 of them (including Grade Export) below the sidebar's fold at 768.
   - The sidebar and header are not sticky, so on long screens you must scroll up to go anywhere.
   - Header plus class bar take 28–33% of the first screen.
   - `#root` is fixed at 1126 px, which wastes 240 px at 1366 and 54% of the width at 1920.
   - On a phone the nav shows about 2.5 items.

5. **The class context is not one thing.**
   - Only 9 screens honor the CLASS bar. Seven use their own chips or selects, and Pacing and TEKS show both.
   - Test classes sort first and become the default on Attendance History, Failure notices, Live Challenge and others.
   - On the Classes page the bar said Period 8 while the page body showed a different class (4 vs 30 students).

6. **There is no single student view.** The student page has 7 tabs but no grades or TEAMS average, attendance, contacts, discipline, Class Points or Late Passes, and no links to them. Reaching a student's TEAMS card takes 3 clicks, a sidebar scroll and about 24 s.

7. **The TEAMS tools are powerful but sprawling.**
   - Each of 7 class cards carries six disclosures styled as large link-headings. Expanded, the section is 8 screens.
   - Outlook rows are about 225 px.
   - The Audit grid fits about 5 of 37 columns into a two-axis nested scroller.
   - The TEAMS gradebook mirror is 17.7 screens and 13k words for one class.
   - Routing is 7,800 words.

8. **Grades is one assignment at a time.**
   - 112 px rows (30 students = 4.4 screens), a cramped header, and no class × assignment grid inside MathMaster.
   - The integrity consequence form opens expanded, pre-filled with an incident type, in every student Details.
   - Question cards use internal type names.

9. **Integrity work is split from its action.** Integrity and Productivity reviews are at the bottom of Home. Applying a consequence is in Grades → pick assignment → Details. Nothing links them (3 interactions plus a search).

10. **Attendance is split across four places with two vocabularies.**
    - Home live panel: Present / Late / Absent.
    - Attendance History: Present / Late / Excused / Unexcused, with its own select defaulting to a test class.
    - Parent Contacts return-from-absence banner.
    - Action Center "Open AttendanceResolve check-in", which exposes an internal name.

11. **Family contact has six entry points and no queue.**
    - Parent Contacts (0 contacts recorded) and the Failure notices tab (403 on the default class).
    - Per-tile "Parent follow-up" on Home and the Home "Parent Follow-Up" card.
    - Action Center types and Discipline family messages.
    - Failure notices are not linked to the Outlook list of who can still reach 70.

12. **Rewards and passes are scattered.**
    - Class Points: Home tiles and a Home toggle.
    - Reward catalog, requests, Practice Pass limit and Late Pass settings: about 5 screens down the class page.
    - Late Pass usage line: Grades.
    - Per-assignment Late Pass switch: only in assignment review.
    - Reward settings: Live Challenge.
    - None of this is on the student page.

13. **The evidence screens are empty for real classes.** Students: 200/200 "Establishing Baseline". TEKS & Mastery: 0 question records. Analytics: "Not enough evidence" and n=0 everywhere. Three sidebar entries, a roster column and a tile badge carry no information today.

14. **The same lesson controls appear in three places** (Home in session, class page, assignment hub). Six different "Live…" labels are used, and every "Live view" button simply goes to Home.

15. **Naming drift.**
    - Grade Export = /grade-transfer = "Open Grade Transfer".
    - Secure Exams = "My Course Tests" = "Test Cycle".
    - "Classes" (/classes-workspace) vs "Class & Bell Schedule" (/classes) vs Admin "Classes & rosters".
    - "Details" means three different destinations.
    - Internal badges show on every card ("Content V1", "SECTION VERSIONS").

16. **Too much prose by default.**
    - Pacing: 787 of 1,297 words. Analytics: 794 of 995.
    - Home outside class: 3,782 prose words.
    - TEAMS card paragraphs: up to 137 words. Helper text under every Weekly Path control.
    - A 13-word subtitle on every screen.

17. **14 of 23 sidebar screens are dead ends** with no outbound links to related work. Find ⌘K cannot jump to a feature or screen, only to students, classes, assignments and standards.

18. **Duplicate screens and settings.**
    - Library (104) vs Assignments (109) list the same lessons with the same filters, and the Library opens on a Repair Center.
    - Student Access is the same component as Admin → Accounts & sign-in (35.5 and 50.6 screens).
    - District IDs are editable in two places.
    - Per-class settings are spread over 8 screens.

19. **Occasional and abandoned tools take daily nav space.**
    - Google Classroom ("Not connected · ACTION NEEDED"), Demo Experience, Path Simulator, Live Challenge.
    - The Math Tools Lab opens as a full-window overlay that hides the sidebar.
    - Admin "Pre-production reset" is still one click from a live gradebook.

20. **Performance and robustness.**
    - Cold load of Home: 13.3 s. Action Center: 9–12 s. Grade Export: 10–28 s. TEAMS Outlook: about 24 s.
    - The JS heap repeatedly swings to 0.8–1.2 GB between collections (live set up to 363 MB).
    - Opening a student's My Math Path tab fires student-only calls (403) and an attempted Weekly Path write.
    - Secure Exams shows "Who is assigned · 0 / No students are assigned" until data loads (actually 37).
