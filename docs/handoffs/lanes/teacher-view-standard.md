# The new teacher view as the standard: parity with Classic

Lane: `claude/lane-teacher-view-standard`. Read against main `c874fbe1d87f`. This is the list that decides when the default can flip.


## 30 December 2026: four things on the launch line

Patches, trees and checksums: [slice-patches/on-the-launch-line](../../../slice-patches/on-the-launch-line/README.md). They replace this lane's older cuts of the same work: joining date 2b, the sign-in-off screen, their two rules patches, row 48, row 33 and `HELD-default-flip`.

**Also here, with audit nine:** [Log Out waits for the last answer](../../../slice-patches/on-the-launch-line/log-out-saves/README.md) (Q777, Q791) and [the integrity mark is not projected](../../../slice-patches/on-the-launch-line/integrity-mark-not-projected/README.md) (Q790). Found on main, no patch: [a second tab signs out a kept sign-in](../../../slice-patches/on-the-launch-line/kept-sign-in-two-tabs/WHAT-WAS-FOUND.md).

**Questions for the owner, with what I recommend (the integrator asks them):**

1. May the rules patch go out in a rules release? Patch 1 has its yes (Q719) and should merge once the rules are live. Recommended: yes. The rules lane has read it and says take.
2. May the new teacher view become the standard, with Classic one press away? Recommended: yes, as its own release after the others. A teacher who tried it and went back would start on it once more.

3. The Log Out wait now adds 537 bytes to Home (278 downloaded), where Q791's yes was for 384 (204). The rest keeps a reload during the wait from bringing the student back. Recommended: yes.
4. While the large tiles are on, may Home leave out the "Student Support & Intervention" panel under them? It names the student the integrity mark is about. Recommended: yes.
5. A second tab signs out someone who ticked "Keep me signed in". May this lane mend it? Recommended: yes.

## Headline

**30 December: none of the three blockers below is left.** Read in the code of the launch line `4be36a3b6`: rows 1, 2 and 3 are all in the new view. The table is how it stood when first written.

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
- **More to download for Home.** Compressed, on top of what every signed-in student already has: classic Home today 109,967 bytes; Home in the new view 127,435 with patch 14 (155,536 before it). So the flip costs a teacher **17,468 bytes more than classic Home does today**. The aim was no more than classic, and it is not met. What is left: the TEAMS counts on Home (about 10,500), the new view's stylesheet (5,400) and the lists behind the counts. Fetching those after Home has drawn would hide the wait but not remove the bytes.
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

## Added since the first cut

- **Patch 12, a district without TEAMS.** The TEAMS screen fell back to a Sync tab such a district does not have, so no grade file could be downloaded. It now opens on the files. A walk of every tab of both views with every district feature off (72 screens) finds nothing empty, mistitled or naming TEAMS, except five sentences both views share: the Practice Pass limit, two in Student Access, Math Tools Lab and Path Simulator. Asking the district there adds a few bytes to every student's first load, so they were listed, not changed. Patch 25 changes them.
- **Patch 13, a class with two TEAMS sections.** A lesson counts as "in TEAMS" only when both sections have it.
- **Patch 14, Home without the undrawn classic Home.** See the bytes above.
- **Patch 15, CI.** The new view's journeys run in a job of their own. The tablet widths journey is in `T1-tablet`; a step for it is added when T1 lands.
- **Patch 16, a teacher's first clicks.** From the polish walks, the rows about the new view that this lane takes: 3 (blank pages with "All classes"), 6 (Home shows another class than the one at the top), 14 (cut titles in Class grid), 46 (blank while loading), 47 ("No classes meet today" to a teacher with no class) and 72 (menus on paper). Row 5 is patch 12; row 152 is T1.
- **Patches 17 to 20.** From the first-hour review and audit nine. 17: a teacher with no class is told so (rows 37, 38, part of 41) and a class with no bell times is named on Home (44). 18: Math Tools opens on its list (40). 19: four missing rows in Class settings, a Grading card that claims only what Home read, "not started" counted by its label (45), and no red for work not due yet (47). 20: pages titled as their tabs.
- **Patch 21.** From audit nine: a screen left open while the teacher switches view took the other view's title, and Math Tools in Classic could show no tool. It goes in with 18 and 20. Also the test that an exported lesson keeps its own words.
- **Patch 22, the TEKS of each question.** Asked for by the lead for a visiting coordinator. A closed list at the top of the review's Check step, and the code beside the question previewed. All 67 lesson files in the repository have a TEKS on every question: [the list](lesson-teks-count.md).
- **Patch 23.** Patch 16's "Opening…" waited by an animation and said nothing about people who ask for less motion; the full suite caught it. It goes in with 16.
- **Patch 24.** When the classes cannot be read they arrive as none, and four screens said no class exists. They now say to reload, then to ask the administrator. With it, checks audit nine asked for.
- **Patch 25, no other product's name.** The owner's yes. The five shared sentences now say the same without a name, so no district check and no added bytes: students and sign-in 0, teacher Home 2 bytes fewer. Three had named TEAMS and two Google Classroom (patch 12's line said TEAMS for all five). Classic changes too, in these five sentences only.

**Asked for and not done here:** the "goals" results in Find, Back skipping Mastery and Mastery not answering while Goals is open. The Goals page is not on main, so these belong on top of the patch that adds it. Help, contact, privacy and terms: their place is the account menu, above Log out, once the pages exist.

## Polish walk rows this lane holds

Numbers are the "No." column of `polish-walk.md` on `claude/lane-polish-walk`. Reproduced on main `3c11bfcef` in the made-up school. Each is one small patch, **visible to every teacher in the usual view**, so each needs the owner's yes by number.

**Cut:** one patch for each row and one with all six, in [slice-patches/polish](../../../slice-patches/polish/README.md). On all six together: 22,122 tests, 22,120 pass, 0 fail, 2 skipped. The 16 teacher browser journeys and the accessibility sweep pass. With audit nine; each row needs the owner's yes. Before and after pictures are in the same folder.

| Row | What | State | New view today | Plan |
|---|---|---|---|---|
| 7 | Every page headed "Instructor Dashboard…" | **Closed 30 December, no patch** | Already right | The heading names the page |
| 20 | Side menu: emoji, centred group names, a cut name | **Closed 30 December, no patch** | Already right | Names on the left, whole, no emoji beside them |
| 22 | "Final Podium" over an almost empty screen | **Held here**, the look only | Same screen in both | The rule that nobody is shown as last stays |
| 33 | Blank strips down both sides | **Held here** for the usual teacher view and sign-in. **Not held** for student pages | Already right | The page fills the window |
| 46 | Home during class about eight screens long | **Held here** | Already short | A second lesson folds to one line |
| 48 | Attention: a wall of red "Not started" | **Held here** | Home waits five minutes; its Live room has the same red wall | Calm for five minutes; "Not started" said once |

## For the owner: failure notices through TEAMS

**What they are.** On Families → Failure notices (Parent Contacts in Classic) a teacher picks failing students and queues an email to their families. A browser extension then sends each one through TEAMS's own Email Parents screen, with the student's TEAMS progress report attached. MathMaster records a parent contact for each student sent to.

**What a teacher loses without them.** Only the older extension, MathMaster TEAMS Sync, can send. The combined extension cannot, and its instructions say to turn TEAMS Sync off. A teacher who does that can still queue notices, but nothing sends them, and the screen points to an extension that is off. Emailing from TEAMS by hand still works; the parent contact is then recorded by hand. This is so today, in both views. A teacher who sends notices should keep TEAMS Sync.

**What the copy would touch.** Five files of the older extension (934 lines) copied unchanged into the combined one, the tab helper they use, a "Send queued emails" button on its page, its background script, its README and version, and tests that hold the two copies equal. Nothing in MathMaster itself. No new site permission is expected; that is to be confirmed when it is cut.

**The live check.** The extension's README says nothing has yet been sent through it. TEAMS has no test recipients, so a first send reaches a real family. It needs one supervised send for one student whose family email in TEAMS belongs to someone who agreed to it: read what arrives, see that TEAMS says "Email was sent!", that MathMaster shows it sent once, and that one parent contact is written.

**Recommendation.** Do the check with the older extension first. Copy the sender only once it has passed, and before the older extension is retired.

## Polish notes

Raised, not changed. Seen in the new view at 1366 and 390 wide, light and dark, with invented data.

| Screen | What is seen | Why it reads as unfinished | Who |
|---|---|---|---|
| Find, account menu | "help" finds nothing | The first thing someone stuck tries. Waits for the guides lane's page | New teachers |
| Class → Class page, a class chosen | The class cards stay, then reward settings; not the students or today's lesson | The page called Class does not show the class | Every teacher |
| Class → Attendance, press a mark | Two messages for one press, one saying "append-only student support history" | One press, one message, in plain words | Every teacher |
| Home, in class, first second or two | Every student is listed as not started until their live status arrives; the list then shrinks from 30 names | It jumps, and is briefly wrong | Every teacher |
| Home, no class in session | The right half is empty | Half the page is unused | Every teacher |
| Grading, Families, Plan | Older pages, centred, with older buttons, in the new frame | Old rooms, new frame | Every teacher |
| Families → Contact | Two titles, and a second row of tabs that repeats Failure notices | An old page inside a new one | Some teachers |
| TEAMS, a class not linked yet | Five tabs each say to link it, with no link to press | Five dead ends | New teachers |
| Setup, a district without TEAMS | The five shared sentences above | They name a system the district does not have | Teachers there |
| Plan → Library, in Classic | The chosen filter is under the contrast minimum in light; the Repair Center hands over a lesson nothing opens | Hard to read; the lesson must be found again | Classic teachers |
| Setup → Schedule | Titled "Class & Bell Schedule Settings" | The one page whose title still differs from its tab; the line is in a file another lane is changing | Every teacher |
| Home, on a school holiday | A class is "Now" by the bells, while Attendance says the class did not meet | Two calendars. Hiding the class would also hide its controls on a day the calendar has wrong, so it needs a decision | Every teacher |
| Setup → Math Tools | Two titles and two introductions above the list | An old page inside a new one | Every teacher |
| Class → Class page, no classes | Eight cards, "Period 1" to "Period 8", with 0 students | Classes that do not exist | New teachers |
| Home, in class | A student who answered and then left the lesson reads "Not started" | Their own page says in progress. The label is shared with the classic Home | Every teacher |
| Any screen, 1366 wide at 200% zoom | The bars leave 206 of 384 px | Little room to work | Low-vision teachers |
| Class → Attendance | Keyboard focus is lost after each press (Classic too) | The next press starts from the top | Keyboard users |
| Live room | A question's unfilled code is printed | Code on the teacher's screen | Every teacher |
| Lesson review, the student preview | The "Section" menu has no name for a screen reader (Classic too) | Its label is beside it but not tied to it | Blind teachers |

## 2026-12-23: two faults the preview lane saw

1. "Open full student record" only closes the panel: true on main `5e709c6d28ac`, mended by #925. No patch.
2. A teacher reads the student's own words in My Math Path: true on main. One held patch, `slice-patches/teacher-reads-the-week/`, on top of the goals lane's given-week and greeting patches. **Needs the owner's yes.**

## Polish row N1: the old pages still inside Grading, Families and Plan

**This lane takes it** (24 December 2026). The [polish walk](https://github.com/matthewhawkinsus1-crypto/mathmaster-platform/blob/claude/lane-polish-walk/docs/handoffs/lanes/polish-walk/remainders-2026-12-24.md) asked. Nothing is built yet. Seen in the browser harness on the code that #964, #925, #926 and #958 give together, 1366 × 768, light, one class chosen. Phone and dark were not looked at.

Other lanes already hold much of it, so this lane takes only the last column. Their patches were read for Readiness, Contact and Mastery; the rest is from the polish walk's list.

| Screen | What is still old | Held by | Left for this lane |
|---|---|---|---|
| Grading → Readiness | Everything is centred; Algebra I strands for an Algebra II class | Teacher data lane: `ANALYTICS-FITS-THE-CLASS`, `ANALYTICS-WORDS` | Nothing |
| Families → Contact | Centred form, a date box wider than its card, "canonical student ID" | Teacher data lane: `PARENT-CONTACTS-FORM`, `PARENT-CONTACTS-WORDS` | The second heading, "Parent Contact Center", and the second row of buttons |
| Grading → Gradebook | The heading "Gradebook and Evidence"; the table on a phone | Polish fixes (`GRADEBOOK-TABLE`). Nobody has the heading: the teacher data lane withdrew it | The heading, in the new view only; the alarm-clock emoji; the solid blue "Details" on every row, if `GRADEBOOK-TABLE` leaves it |
| Grading → Mastery | Buttons, a second class list, "Full JSON" | Teacher data lane: `TEKS-ROW-4-BOTH`, `TEKS-WORDS` | The heading. Why Mastery and Readiness disagree waits for the owner |
| Families → Points & passes | Emoji in a heading and a line; purple buttons of another size | Nobody found | All of it |
| Plan → Assignments | "Select all 40" in the middle of the page; an emoji in the search box | Nobody found | All of it |
| Plan → Library, Weekly Path, Pacing; Grading → Tests | Buttons of the older kind, but level and in place | Nobody found | Look again, perhaps nothing |
| Families → Failure notices | The title, the "not read" line | Polish fixes, teacher data lane | Nothing |
| Grading → Class grid, To review | Already new | | Nothing |

**Row N3, the same titles:** four pages still open under another name than their tab: "Gradebook and Evidence", "Texas Math TEKS & Mastery", "Parent Contact Center", "Class & Bell Schedule Settings". No patch on either polish fixes branch changes one of them (searched 24 December). This lane takes all four.

**When:** on main once #926 and #958 are there, because both change these files. Seen in the new view only, wherever the page is shared with Classic. Each patch is box (a) and needs the owner's yes.

## 30 December 2026: what a visitor meets first

Five patches (the fifth is tests only) in [`slice-patches/on-the-launch-line/visitor/`](../../../slice-patches/on-the-launch-line/visitor/README.md), new view only. Audit nine: TAKE on all five, in both cuts, nothing owed. They touch `administrationView.jsx`, the TEAMS panel and card, four files in `components/teacher/next/`, and six screens' words.

**Q739: the owner said yes on 30 December, with the TEAMS words as built.** Handed to the after-release lane the same day.

**For the track 3 lane** (`claude/lane-polish-fixes-assignments-library`; a message to its session could not be delivered): the integrator ruled on 30 December, 15:37 UTC, that track 3 comes after the launch list and joins onto this set, in place of an earlier ruling. `visitor/after-track-3/` is cut on its full end `aa114ec44e07`. Its button "Add it on the Sync tab" on each unlinked class's card becomes one card for all of them, so patch C changes its journey `unlinked` to ask the same of that card. If track 3 is cut again, these are too.

Two polish rows from audit nine, not done here: keyboard focus falls to the page body after "Link a class on the Sync tab", and Families still says "canonical student ID" (track 3 has that line's new words).

Not done, and why: "Pre-production reset" is not moved, because the live school does not offer it. "Google Classroom Manager" keeps its name, because other messages send teachers to it.

**The held patch that makes the new view the standard** (`7f9f89c876b2`): audit nine's word is TAKE. Q736, 30 December: the owner's yes to it going on the line after the visitor set, as its own step. **"Yes to 769, patch first": a small patch that saves the Classic choice goes first, on the third step. The switch is released last, not before the tenth school day after that patch went live.** The rule, the steps and the date to fill in: [the visitor set's page](../../../slice-patches/on-the-launch-line/visitor/README.md#when-patch-2-may-be-released). Its release is still the owner's own yes, by number.
