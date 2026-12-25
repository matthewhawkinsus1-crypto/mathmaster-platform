# Lane: empty-loading-error-states

Branch `claude/lane-empty-loading-error-states`. Audit: audit one. What every screen of the new teacher view and the new student view says when there is nothing, when a read is slow, refused, or has no connection, and when a save fails. Newest entry on top.

## 25 December 2026, 16:18 UTC: three patches cut, in their browser checks, NOT READY yet

Base: `main` `bbd2fce5a9fd5a16d15ecfcb3fb7b024e7cf42f9`. They apply in this order.

| Patch | sha256 | Tree after |
| --- | --- | --- |
| `slice-patches/NOT-READ-IS-NOT-NONE.patch` (teacher's screens) | `ca2638017901228a2d3fc390757d5bc9d871b8735332ea645f9d67ae6e999066` | `3ae45d12e093bd63d1172b55d9ccd1d41a7cec0e` |
| `slice-patches/STUDENT-NOT-READ-IS-NOT-NONE.patch` (student's screens, sign-in) | `fea1b79b3ba15e53f5b8e8de323142c6c12be2b210f013a75f5285b7fbf7d9d5` | `7820d8e9eb664a11c88f55f0666b54daeb66f063` |
| `slice-patches/SETTINGS-NOT-SAVED-OVER.patch` (**lost settings**) | `743dee266c09d6bc0b0864e0fdf0d773f197fa0f47202577e51334c370d45cc9` | `89ca288c3d25022c6d0daaf656ff33b0f205a6b5` |

**What ran on the end tree:** the three applied in order on `main`'s tip give exactly that tree. Switch ledger over the whole set in one step: exit 0, 185 hunks, none unexplained; `switchLedger.test.mjs` 14 of 14. Lint 0. Theme colours audit passed. First-load budget within its baseline.

**First load, against `main` built the same way (rounded, not the by-content measure):** sign-in 134.0 to 134.2 KB, student Home 649.9 to 650.7 KB, teacher Home 763.6 to 765.9 KB.

**Still running or owed:** CI's jobs `polish-screens`, `teacher-new-view`, `live-challenge-option-b/browser` and `pass3-secure-screens` on the end tree; the near platform tests on the end tree; the audit's word; the by-content first-load measure.

**One check edited (named up front):** `tests/platform/teamsSyncPanel.test.mjs` line 121. Old: `ready={stateLoaded}`. New: `ready={stateLoaded && recordsRead}`. Stricter: nothing is sent to TEAMS before the students' grades are read, as well as the export history. `main`'s own copy of that check is red on the patched app at that one line.

**No server function, rule or index is touched.** Files other open work also changes: `TeacherWorkspace.jsx` (#1003, #1005), `App.jsx`, `StudentDashboardView.jsx`, `StudentIdentityBar.jsx` and `StudentRewardsCenter.jsx` (#1005). The lines are different ones, but a join is likely if they land first.

### Questions for the owner (all three patches are OWNER-GATED)

| # | Question | Recommendation |
| --- | --- | --- |
| E1 | When something could not be read, may the teacher's screens say so, with Try again, in place of "0", "none" or a wait with no end? | Yes |
| E2 | The same for the student's My Rewards and Tests & Exams, and may a student in no class be told that? | Yes |
| E3 | After a failed account load, may "Try again" stand before "Return to sign in", and may a sign-in that takes over 12 seconds say so? | Yes |
| E4 | May a school setting that could not be read be shown as unread and refused a save, so nobody replaces the school's bell times or course levels by accident? | Yes, first of the four |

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
