# Lane: empty-loading-error-states

Branch `claude/lane-empty-loading-error-states`. Audit: audit one. What every screen of the new teacher view and the new student view says when there is nothing, when a read is slow, refused, or has no connection, and when a save fails. Newest entry on top.

## 25 December 2026, 16:45 UTC: five patches cut, in their checks, NOT READY yet

**Patch 3 was cut again and patch 4 is new.** Patch 3 as first pushed (sha256 `743dee26…`) was red on `appSplitForbiddenPatterns.test.mjs`: a control may not import from the controls folder. The small file it adds now lives one folder up; nothing else in it changed. Use only the hashes below.

**A fault on `main` found on the way (row 24):** on Weekly Path one class's goal was shown for the next class chosen, and the next press saved it over that class's own. Patch 4 stops it.

Base: `main` `ec2d0ec5700ad47fd8972fba3ffc81d9eded20b2`. They apply in this order.

| Patch | sha256 | Tree after |
| --- | --- | --- |
| `slice-patches/NOT-READ-IS-NOT-NONE.patch` (teacher's screens) | `ca2638017901228a2d3fc390757d5bc9d871b8735332ea645f9d67ae6e999066` | `96a22cee66c2d1dca7114351e68b507473d2f508` |
| `slice-patches/STUDENT-NOT-READ-IS-NOT-NONE.patch` (student's screens, sign-in) | `fea1b79b3ba15e53f5b8e8de323142c6c12be2b210f013a75f5285b7fbf7d9d5` | `af5fbbc340bba71b7b4bf177aab30a1c06a5f89b` |
| `slice-patches/SETTINGS-NOT-SAVED-OVER.patch` (**lost settings**) | `97a80955d83307f513db2f1af14d5904ceccffa82fb70a03c95c37c317511b7f` | `48e1c8fbb7fad5256525a04418047f098e75f778` |
| `slice-patches/REFUSED-SAVES-SAID-PLAINLY.patch` (**one class's goal saved over another's**, refused saves, no connection) | `aee99a2a455be6a8240949ea4976eade7acbcdb63afd9214c4738264dd8ef8a6` | `6900b9e1ad33c76fc30a4ee82483b47c3ddaa348` |
| `slice-patches/EMPTY-SCHOOL-SENTENCES.patch` (empty Library and Gradebook) | `50a51e6a2fccc18024a149b3f485d6737c8c306a7e3f9ff581856a7e2aa99b6d` | `683dd5acaab11ecc4a6941ee4c751eb99fb8b1a1` |

**What ran:** the five applied in order on `main`'s tip give exactly those trees. Switch ledger over the whole set in one step: exit 0, 332 hunks in 74 files, none unexplained; `switchLedger.test.mjs` 14 of 14. Lint 0. Theme colours audit passed. The new browser journeys `savesRefused` and `presenceUnread` passed at 1366 and 390. The new unit tests of the first four patches, 16 of them, are all red on `main`.

**First load, `npm run budget:exact`, `main` then the end tree of the first four:** sign-in 134.0, 134.2 KB; student Home 649.8, 650.8 KB; teacher Home 763.6, 766.2 KB. Within the baseline.

**Still running or owed:** the near platform tests and CI's jobs `polish-screens`, `teacher-new-view`, `live-challenge-option-b/browser`, `pass3-secure-screens`, `teacher-case-review`, `district-id` and `teams-family-emails`, all on the end tree; the audit's word. On the end tree of the first three patches, before patch 3 was cut again, `live-challenge-option-b/browser` and `pass3-secure-screens` passed and `polish-screens` had 19 commands at exit 0 when it was stopped for this cut.

**One check edited (named up front):** `tests/platform/teamsSyncPanel.test.mjs` line 121. Old: `ready={stateLoaded}`. New: `ready={stateLoaded && recordsRead}`. Stricter: nothing is sent to TEAMS before the students' grades are read, as well as the export history. `main`'s own copy of that check is red on the patched app at that one line.

**No server function, rule or index is touched.** Files other open work also changes: `TeacherWorkspace.jsx` (#1003, #1005), `App.jsx`, `StudentDashboardView.jsx`, `StudentIdentityBar.jsx` and `StudentRewardsCenter.jsx` (#1005). The lines are different ones, but a join is likely if they land first.

### Questions for the owner (all five patches are OWNER-GATED)

| # | Question | Recommendation |
| --- | --- | --- |
| E1 | When something could not be read, may the teacher's screens say so, with Try again, in place of "0", "none" or a wait with no end? | Yes |
| E2 | The same for the student's My Rewards and Tests & Exams, and may a student in no class be told that? | Yes |
| E3 | After a failed account load, may "Try again" stand before "Return to sign in", and may a sign-in that takes over 12 seconds say so? | Yes |
| E4 | May a school setting that could not be read be shown as unread and refused a save, so nobody replaces the school's bell times or course levels by accident? | Yes, first of the five |
| E5 | When a save is refused, may the screen say what was not saved in plain words and go back to what is stored, and may a line say when there is no internet connection? | Yes |
| E6 | With no assignments, may the Library and the Gradebook say "No assignments yet", not that none match a filter? | Yes |

### The exact new words

| Where | Words |
| --- | --- |
| Gradebook, Class grid, Mastery, Readiness, Weekly Path, TEAMS, To review | "Reading students' grades…", after 12 seconds "Still reading students' grades…", "This device is offline. Students' grades show here when it is back online.", "Students' grades could not be read, so they are not shown here. Try again" |
| Class grid with all periods shown | "No assignments for this class." |
| To review | "Retest and Recovery follow-ups could not be read. Try again" |
| Home in class, Live room, Class page | "Who is working right now could not be read. Try again" |
| Tests | "Reading the tests in progress…", "The tests in progress could not be read." |
| Accounts | "Loading your classes…", "Your classes and their codes could not be read. Press Refresh below to try again.", "The roster could not be read. Press Refresh to try again." |
| Google Classroom | "Checking the connection…", "The connection could not be checked", "Checking the grades sent…", "The grades sent could not be read.", "Could not be read: (the parts). (why) Try again" |
| Conduct | "Reading…", "Not read", "This day's violations could not be read, so none are shown. (why) Try again", "The newest violations could not be read, so this list may be out of date.", "after this day's violations are read" |
| Contact | "Reading the contact history…", "The contact history could not be read. Reload this page to try again." |
| My Rewards | "Reading your passes…", "Your passes could not be read right now. Nothing is lost.", "Passes belong to a class. You are not in a class yet.", "Reading your points…", "Class Points belong to a class. You are not in a class yet." |
| Student's Tests & Exams | "Your tests could not be read. (why) Try again", "This list may be out of date." |
| Student's Home, in no class | "You are not in a class yet, so there is no work to show. Ask your teacher to add you to their class." |
| Sign-in | "MathMaster is still loading. Check the Wi-Fi. If this stays, reload the page." Reload. "Something went wrong while loading your account. Try again, or return to sign in." |
| Setup, Weekly Path, Pacing | "The course settings / The bell schedule / The weekly goals / The pacing settings could not be read, so they are not shown and cannot be changed here yet. Try again" |
| Home | "The bell schedule could not be read, so today's classes are not shown. Try again", "The bell schedule could not be read" |
| A save refused | "Not saved. The saved settings could not be read, so saving now could replace them. Nothing was changed. They are being read again: check them, then save.", "The bell schedule was not saved", "The folder was not added / renamed / removed" |
| A save refused, everywhere on the teacher's side | "Something went wrong on our side. Try again in a moment." (already on `main`), in place of the database's own words. "Pacing is / The weekly goal is what it was. Try again.", "The skill overrides are what they were. Try again." |
| Contact, a save | "Saving…", "The contact was not saved. What you typed is still here; try again.", "The contact history could not be read, so no file was made. Try again.", "(The contact was recorded.) The earlier follow-up was not marked complete. (why) Press Mark complete on it in the history." |
| Conduct, a save | "The violation was not undone. It is still on the record; try again.", "The detail was not saved. Try again.", "Nothing was sent to the district form. Try again.", "No message was queued. Try again.", "That was not saved. Try again.", "The SchoolStatus switch was not saved. It is what it was.", "This was not logged in Parent Contacts. Try again.", "The principal report was not marked sent. Try again.", "The settings were not saved. Try again." |
| Files and TEAMS, a save | "The grade files could not be made. Try again.", "The upload was not marked. Try again.", "The district ID was not saved. Try again.", "The TEAMS link was not saved. Try again.", "The grades were not made ready for TEAMS. Try again.", "The choice of lessons was not saved. Try again." |
| Under the new view's top bar | "No internet connection. What you see may be out of date, and a change is not saved until the connection is back." |
| Home and Live room, statuses on their way | "Checking who is working…", after 12 seconds "Still loading who is working…" |
| Library and Gradebook, nothing in them | "No assignments yet. Create one under Assignments and it shows here.", "No assignments yet", "This class has no students yet." |

## Polish notes

Pictures: `docs/handoffs/lanes/empty-loading-error-states/pictures/`. All on `main` `bbd2fce5a`, the teacher and student test school with every read refused, held, or answered by an empty cache; drawn in CI's fonts. Nothing left the machine: the shared rig's sealed network.

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| 1. Grading, Gradebook, the grades refused or still on their way (`01`) | "0/6 ANSWERED" beside every student, and a dash for every grade. **Fixed** in the first patch | yes | teacher | src/app/teacher/useTeacherRosterData.js, gradebookTabView.jsx | Algebra II, Period 3 |
| 2. Grading, Mastery and Readiness, the same (`02`) | "0 question records", "Insufficient", "Band 3", "No students in this group right now". **Fixed**, first | yes | teacher | TeacherWorkspace.jsx | the same |
| 3. Grading, Class grid, the grades refused | "Getting this class's grades…" for ever. With no connection: "No students in this class." **Fixed**, first | yes | teacher | next/GradebookGrid.jsx | the same |
| 4. TEAMS, Files (CSV) (`03`) | Refused: a lesson "Needs review: No finalized grade could be produced". With no connection: "To export 1 · 0 finalized grades · Final grades are ready to export". "..Nothing is exported" with two full stops. **Fixed**, first | yes | teacher | GradeTransferCenter.jsx | the same |
| 5. Plan, Weekly Path (`04`) | 0 done, 0% and "On Track" for every student whose work was not read. **Fixed**, first | yes | teacher | WeeklyPathControls.jsx | the same |
| 6. Grading, To review (`05`) | "Checking Recoveries…" and "Retest and Recovery follow-ups (0) Checking follow-ups…" for ever; a failed Retest read leaves the section out. **Fixed**, first | yes | teacher | next/ToReview.jsx, useTeacherActionCenterData.js | the same |
| 7. Home, "could not be read. Try again" | The press asked for all but the Retests and the students' questions, so the line stayed. **Fixed**, first | yes | teacher | next/NewTeacherHome.jsx, useRetestFollowUps.js | the same |
| 8. Home in class, and the Class page, nobody's status read (`06`) | "0 working, 8 not started", "Nobody needs you yet", "NOT ACTIVE" on each student. **Fixed**, first | yes | teacher | useTeacherPresence.js, ClassesWorkspace.jsx | the same |
| 9. Class, Attendance, no connection (`10`) | "8 not marked", though three were marked. **Fixed**, first | yes | teacher | studentSupportStore.js | the same |
| 10. Class, Attendance, a mark that was refused | A corner notice only. The screen took it for saved and cleared the reason typed for it. **Fixed**, first | no | teacher | next/ClassAttendance.jsx | Avery Adler |
| 11. Setup, Accounts (`07`) | "0 students on the roster · 0 still to set a PIN", and no class under Class join codes. **Fixed**, first | yes | teacher | SignInAccess.jsx | the whole school |
| 12. Setup, Google Classroom (`08`) | "Connection status: … \| Saved course mappings: … \| Published assignments: …" on one line, "Not connected · ACTION NEEDED", "No grades have been sent yet." **Fixed**, first | yes | teacher | ClassroomManagerV2.jsx | the test teacher |
| 13. Class, Conduct (`09`) | "0 violations · 0 sent to the form", "0 repeat offenders", under its own error. **Fixed**, first | yes | teacher | DisciplineTracker.jsx | Algebra II, Period 3 |
| 14. Grading, Tests; Families, Contact | "No secure exam sessions yet." and "No contacts recorded yet." of lists that were not read. **Fixed**, first | yes | teacher | ProctorLiveMonitor.jsx, ParentContactCenter.jsx | the same |
| 15. Setup, Schedule, after one failed read at sign-in (`11`) | The app's defaults, as if they were the school's. **Save writes them over the school's settings.** Home says "no bell times yet" with a button to set them. **Fixed** in the third patch | yes | teacher | App.jsx, classSettingsControls.js | Honors Algebra I, Period 5 |
| 16. The bell schedule or a Library folder, a save that is refused | Nothing at all. **Fixed**, third | yes | teacher | classSettingsControls.js, assignmentLibraryControls.js | the same |
| 17. Student, Rewards, not read (`13`) | "0 available", "100 more to go", and "Temporarily unavailable" while it is only slow. **Fixed** in the second patch | yes | student | StudentRewardsCenter.jsx | Oakley Garza |
| 18. Student, Tests, not read (`14`) | "Nothing here yet." twice, under an error line that can be a programmer's. **Fixed**, second | yes | student | StudentSecureExamDashboard.jsx | the same |
| 19. Student in no class (`15`, `16`) | "No assignments have been given to your class yet", "Period Unassigned", Class Points "Temporarily unavailable… check back soon" for good. **Fixed**, second | yes | student | StudentDashboardView.jsx, StudentIdentityBar.jsx | the same |
| 20. Sign-in, the account slow or failed (`18`) | "Loading your MathMaster workspace…" for ever. Failed: only "Return to sign in", which signs out a student who then has no connection to sign in with. **Fixed**, second | yes | student, teacher | app/shell/SessionGate.jsx | the same |
| 21. Students, a teacher with classes and no student (`17`) | "No students match that search." Nobody searched. Not fixed: `StudentsRoster.jsx` is #1003's until it lands | yes | teacher | StudentsRoster.jsx | an emptied school |
| 22. Students, the grades refused or on their way | "Establishing Baseline" beside every student. Not fixed, for the same reason | yes | teacher | StudentsRoster.jsx | Algebra II, Period 3 |
| 23. Student, My Path, no connection | "0 of 48 skills mastered" under "Can't reach MathMaster right now". Not touched: #1003 and #1006 hold those files | yes | student | MyMathPathApp.jsx | Oakley Garza |
| 24. **On `main`: Plan, Weekly Path; change one class's goal, choose another class (`19`)** | The next class shows the first class's goal, and pressing anything there saves it over that class's own. Classic view too. **Fixed**, fourth | yes | teacher | WeeklyPathControls.jsx 81 | Algebra II Period 3, then Algebra I Period 1 |
| 25. Attendance, support notes, Contact, a save refused (`20`, `22`) | "Missing or insufficient permissions." The same could show on some 30 other teacher screens. **Fixed**, fourth, with a test that lists the seven files that still print an error's own text and why | yes | teacher | attendanceExtensionControls.js, ParentContactCenter.jsx and others | every write refused |
| 26. Weekly Path, Pacing, a save refused (`21`) | "The change is showing locally but did not reach the server", and the new value stays on screen as if saved. **Fixed**, fourth | yes | teacher | pathPacingControls.js | the same |
| 27. Contact, Save contact with no answer yet (`23`) | Nothing says it is being saved, and nothing stops a second press, which writes a second contact (read in the code, not pressed). **Fixed**, fourth | yes | teacher | ParentContactCenter.jsx | writes held |
| 28. Any teacher screen with no internet connection (`23`) | "Saving…" for as long as it lasts, or nothing; no word that the connection is gone. **Fixed**, fourth, new view only | yes | teacher | next/TeacherTopBar.jsx | the browser set offline |
| 29. Home in class, the statuses only slow (`24`; refused, `25`) | "0 working, 8 not started" of students at work. **Fixed**, fourth | yes | teacher | next/NewTeacherHome.jsx | the class in session, reads held |
| 30. Student, no connection, work not sent yet | "Offline, your work is saved on this device and will send when you reconnect" (as `main` says it). True; not changed | no | student | saveStatusModel.js | read in the code, not walked |
| 31. Plan, Library, a school with no assignments (`26`) | "No assignments match this filter." No filter is on. The Gradebook's chooser asks for an assignment when there is none. **Fixed**, fifth | yes | teacher | AssignmentLibraryBase.jsx 371, GradebookAssignmentBar.jsx 121, 152 | the test school with its assignments taken out |
| 32. Home, the class list refused at sign-in | "No classes yet… Only an administrator can create one." of a teacher who has four. It does add "If you should have a class, reload this page." Not touched: that screen is the first-hour lane's | yes | teacher | next/NewTeacherHome.jsx | the classes read refused |
